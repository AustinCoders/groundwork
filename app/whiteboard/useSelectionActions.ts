import { useCallback, useRef, type Dispatch, type RefObject, type SetStateAction } from "react";
import { tooBigToSee } from "@/lib/whiteboard/camera";
import { compressImage } from "@/lib/whiteboard/exporter";
import { keptSelection, lockToggle, opacityKey, styledSelection, textCommit } from "@/lib/whiteboard/edits";
import { clearOf } from "@/lib/whiteboard/library";
import {
  alignEls,
  DEFAULT_STYLE,
  distributeEls,
  duplicate,
  groupEls,
  newId,
  removeEls,
  reorder,
  ungroupEls,
  unionBounds,
  type Align,
  type El,
  type Point,
  type Style,
  type Tool,
} from "@/lib/whiteboard/model";
import type { Layer } from "@/lib/whiteboard/shortcuts";
import { placeTemplate, type Template } from "@/lib/whiteboard/templates";
import type { BoardStateRef, Say } from "./boardState";
import type { Dispatch as HistoryDispatch } from "./useBoardDocument";
import type { FitTo } from "./useViewport";

export interface SelectionDeps {
  stateRef: BoardStateRef;
  svgRef: RefObject<SVGSVGElement | null>;
  sel: Set<string>;
  present: El[];
  apply: (next: El[]) => void;
  applyCoalesced: (key: string, next: El[]) => void;
  dispatch: HistoryDispatch;
  setSel: (ids: Set<string>) => void;
  setTool: (tool: Tool) => void;
  setEditing: (id: string | null) => void;
  setStyle: Dispatch<SetStateAction<Style>>;
  viewCentre: () => Point;
  fitTo: FitTo;
  say: Say;
}

export function useSelectionActions(d: SelectionDeps) {
  const { stateRef, apply, setSel, setTool, viewCentre, say, sel, present } = d;
  const fresh = useRef<string | null>(null);
  const markFresh = (id: string) => {
    fresh.current = id;
  };

  const startEditing = (id: string) => {
    setTool("select");
    setSel(new Set([id]));
    d.setEditing(id);
  };

  const addImage = useCallback(
    async (file: File, at?: Point) => {
      try {
        const { src, w, h } = await compressImage(file);
        const k = Math.min(1, 480 / Math.max(w, h));
        const centre = at ?? viewCentre();
        const el: El = {
          id: newId(),
          kind: "image",
          x: centre[0] - (w * k) / 2,
          y: centre[1] - (h * k) / 2,
          w: w * k,
          h: h * k,
          src,
          style: { ...DEFAULT_STYLE },
        };
        apply([...stateRef.current.els, el]);
        setSel(new Set([el.id]));
        setTool("select");
      } catch {
        say("That image could not be read.");
      }
    },
    [apply, say, setTool, viewCentre, stateRef, setSel]
  );

  function duplicateSelection() {
    const { sel: current, els: all } = stateRef.current;
    if (!current.size) return;
    const { els: next, created } = duplicate(all, current);
    apply(next);
    setSel(new Set(created));
  }

  function deleteSelection() {
    const { sel: current, els: all } = stateRef.current;
    if (!current.size) return;
    const next = removeEls(all, current);
    if (next.length === all.length) return say("Locked items stay put — unlock them first.");
    apply(next);
    setSel(keptSelection(current, next));
  }

  function groupSelection(on: boolean) {
    const { sel: current, els: all } = stateRef.current;
    if (on && current.size < 2) return;
    apply(on ? groupEls(all, current) : ungroupEls(all, current));
  }

  function toggleLock() {
    const { sel: current, els: all } = stateRef.current;
    if (!current.size) return;
    const { next, lock } = lockToggle(all, current);
    apply(next);
    say(lock ? "Locked — it can't be moved or deleted until you unlock it." : "Unlocked.");
  }

  function insertTemplate(t: Pick<Template, "build">) {
    const made = clearOf(stateRef.current.els, placeTemplate(t, viewCentre()));
    apply([...stateRef.current.els, ...made]);
    setSel(new Set(made.map((e) => e.id)));
    setTool("select");
    const b = unionBounds(made);
    const r = d.svgRef.current?.getBoundingClientRect();
    if (b && r && tooBigToSee(b, stateRef.current.cam.zoom, r.width, r.height)) d.fitTo(b);
  }

  function commitText(id: string, text: string) {
    d.setEditing(null);
    const isFresh = fresh.current === id;
    fresh.current = null;
    const result = textCommit(stateRef.current.hist.present, id, text, isFresh);
    if (result.kind === "drop") d.dispatch({ type: "dropLast" });
    else if (result.kind === "remove") apply(result.next);
    else if (result.kind === "update" && isFresh) d.dispatch({ type: "replace", next: result.next });
    else if (result.kind === "update") apply(result.next);
    if (result.kind === "drop" || result.kind === "remove") setSel(new Set());
  }

  function setStyleFor(patch: Partial<Style>) {
    d.setStyle((s) => ({ ...s, ...patch }));
    if (!sel.size) return;
    const next = styledSelection(present, sel, patch);
    if (patch.opacity !== undefined) return d.applyCoalesced(opacityKey(sel), next);
    apply(next);
  }

  return {
    startEditing,
    markFresh,
    addImage,
    duplicateSelection,
    deleteSelection,
    groupSelection,
    toggleLock,
    insertTemplate,
    commitText,
    setStyleFor,
    layer: (to: Layer) => apply(reorder(present, sel, to)),
    align: (how: Align) => apply(alignEls(present, sel, how)),
    distribute: (axis: "x" | "y") => apply(distributeEls(present, sel, axis)),
  };
}
