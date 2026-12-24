import { useCallback, type RefObject } from "react";
import { selectedEls } from "@/lib/whiteboard/edits";
import {
  boardShareUrl,
  downloadJson,
  downloadPng,
  downloadSvg,
  parseBoardJson,
  pngBlob,
} from "@/lib/whiteboard/exporter";
import { routeArrows, type El } from "@/lib/whiteboard/model";
import type { BoardStateRef, Say } from "./boardState";

export interface FileDeps {
  stateRef: BoardStateRef;
  wrapRef: RefObject<HTMLDivElement | null>;
  present: El[];
  sel: Set<string>;
  boardName: string | undefined;
  storeBoard: (els: El[], name: string) => string;
  openBoard: (id: string) => void;
  say: Say;
}

export function useBoardFiles(d: FileDeps) {
  const { wrapRef, say, present, sel } = d;

  const palette = useCallback(() => {
    const cs = getComputedStyle(wrapRef.current!);
    return {
      ink: cs.getPropertyValue("--wb-ink").trim() || "#1e1e1e",
      paper: cs.getPropertyValue("--wb-paper").trim() || "#ffffff",
      token: (name: string) => cs.getPropertyValue(`--c-${name}`).trim() || "#888888",
    };
  }, [wrapRef]);

  async function copyPng() {
    const { sel: current, els: all } = d.stateRef.current;
    const target = current.size ? selectedEls(all, current) : all;
    if (!target.length) return say("The board is empty — draw something first.");
    try {
      const p = palette();
      const blob = await pngBlob(target, p, p.paper);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      say(current.size ? "Selection copied as an image." : "Board copied as an image.");
    } catch {
      say("This browser would not copy the image — use Export → PNG instead.");
    }
  }

  async function exportAs(kind: "png" | "svg" | "json") {
    const target = sel.size ? selectedEls(present, sel) : present;
    if (!target.length) return say("The board is empty — draw something first.");
    const name = d.boardName ?? "board";
    const p = palette();
    if (kind === "png") await downloadPng(target, p, p.paper, name);
    else if (kind === "svg") downloadSvg(target, p, p.paper, name);
    else downloadJson(present, name);
  }

  async function share() {
    const name = d.boardName ?? "Board";
    const { url, droppedImages } = await boardShareUrl(present, name);
    if (url.length > 60_000) return say("This board is too big for a link — export it as JSON instead.");
    try {
      await navigator.clipboard.writeText(url);
      say(droppedImages ? `Link copied — images are left out of links (${droppedImages}).` : "Link copied.");
    } catch {
      say("Could not copy the link.");
    }
  }

  function importJson(text: string) {
    const parsed = parseBoardJson(text);
    if (!parsed) return say("That file is not a board.");
    d.openBoard(d.storeBoard(routeArrows(parsed.els), parsed.name));
  }

  return { copyPng, exportAs, share, importJson };
}
