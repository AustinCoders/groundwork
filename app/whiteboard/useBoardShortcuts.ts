import { useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";
import { holdsText, movableIds, moveEls, reorder, unionBounds, type El, type Tool } from "@/lib/whiteboard/model";
import { boardShortcut, type BoardCommand } from "@/lib/whiteboard/shortcuts";
import { clampStep, walkKey } from "@/lib/whiteboard/walk";
import type { BoardStateRef, Say } from "./boardState";
import { ownsKey, typingInField } from "./keyTargets";
import type { Dispatch as HistoryDispatch } from "./useBoardDocument";
import type { WalkState } from "./useBoardLinks";
import type { FitTo, ZoomAt } from "./useViewport";

export interface ShortcutDeps {
  stateRef: BoardStateRef;
  clipboard: RefObject<El[]>;
  fileRef: RefObject<HTMLInputElement | null>;
  dispatch: HistoryDispatch;
  apply: (next: El[]) => void;
  setSel: (ids: Set<string>) => void;
  setTool: (tool: Tool) => void;
  setWalk: Dispatch<SetStateAction<WalkState | null>>;
  setSpaceHeld: (held: boolean) => void;
  setHelpOpen: (open: boolean) => void;
  setShapesOpen: (open: boolean) => void;
  startEditing: (id: string) => void;
  duplicateSelection: () => void;
  deleteSelection: () => void;
  groupSelection: (on: boolean) => void;
  toggleLock: () => void;
  copySelection: (cut: boolean) => void;
  pasteSoon: () => void;
  copyPng: () => Promise<void>;
  zoomAt: ZoomAt;
  fitTo: FitTo;
  fitToContent: () => void;
  toggleSnap: () => void;
  toggleFullscreen: () => void;
  say: Say;
}

function runCommand(command: BoardCommand, e: KeyboardEvent, d: ShortcutDeps) {
  const { sel: current, els: all } = d.stateRef.current;
  switch (command.type) {
    case "holdSpace":
      return d.setSpaceHeld(true);
    case "history":
      if (command.clearSelection) d.setSel(new Set());
      return d.dispatch({ type: command.step });
    case "selectAll":
      return d.setSel(new Set(all.map((el) => el.id)));
    case "duplicate":
      return d.duplicateSelection();
    case "copyPng":
      return void d.copyPng();
    case "copy":
      return d.copySelection(false);
    case "cut":
      return d.copySelection(true);
    case "paste":
      return d.pasteSoon();
    case "group":
      return d.groupSelection(command.on);
    case "lock":
      return d.toggleLock();
    case "zoom":
      return d.zoomAt(command.factor);
    case "resetZoom":
      return d.zoomAt(1 / d.stateRef.current.cam.zoom);
    case "fitContent":
      return d.fitToContent();
    case "fitSelection":
      return d.fitTo(unionBounds(all.filter((el) => current.has(el.id))));
    case "help":
      return d.setHelpOpen(true);
    case "delete":
      return d.deleteSelection();
    case "escape":
      d.setSel(new Set());
      d.setTool("select");
      return d.setShapesOpen(false);
    case "edit": {
      const only = all.find((el) => current.has(el.id));
      if (!only || !holdsText(only) || only.locked) return;
      e.preventDefault();
      return d.startEditing(only.id);
    }
    case "nudge":
      return d.apply(moveEls(all, movableIds(all, current), command.dx, command.dy));
    case "layer":
      return d.apply(reorder(all, current, command.to));
    case "snap":
      return d.toggleSnap();
    case "fullscreen":
      return d.toggleFullscreen();
    case "image":
      return d.fileRef.current?.click();
    case "extraShape":
      return d.setTool(d.stateRef.current.extraShape);
    case "tool":
      return d.setTool(command.tool);
  }
}

export function useBoardShortcuts(d: ShortcutDeps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (typeof e.key !== "string") return;
      if (typingInField(e) || ownsKey(e) || d.stateRef.current.editing) return;
      if ((e.target as HTMLElement | null)?.closest?.("dialog, [data-overlay]")) return;
      if (d.stateRef.current.walking) {
        const move = walkKey(e.key);
        if (move === null) return;
        if (move === "exit") d.setWalk(null);
        else d.setWalk((w) => w && { ...w, step: clampStep(w.data, w.step + move) });
        e.preventDefault();
        return;
      }
      const shortcut = boardShortcut(
        { key: e.key, code: e.code, mod: e.metaKey || e.ctrlKey, shift: e.shiftKey, alt: e.altKey, repeat: e.repeat },
        { selected: d.stateRef.current.sel.size, hasClipboard: d.clipboard.current.length > 0 }
      );
      if (!shortcut) return;
      if (shortcut.prevent) e.preventDefault();
      runCommand(shortcut.command, e, d);
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.key === " ") d.setSpaceHeld(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  });
}
