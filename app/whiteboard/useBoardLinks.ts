import { useEffect, type Dispatch, type SetStateAction } from "react";
import { buildDrillBoard, drillBoard } from "@/lib/whiteboard/drillBoards";
import { hasBoardShare, readBoardShare } from "@/lib/whiteboard/exporter";
import { routeArrows, sanitizeEls, unionBounds, type El } from "@/lib/whiteboard/model";
import { boardPath, isWalk, parseSource, type Walk } from "@/lib/whiteboard/walk";
import type { Say } from "./boardState";
import type { FitTo } from "./useViewport";

export interface WalkState {
  title: string;
  data: Walk;
  step: number;
}

export interface LinkDeps {
  openBoard: (id: string) => void;
  storeBoard: (els: El[], name: string) => string;
  fitTo: FitTo;
  say: Say;
  setWalk: Dispatch<SetStateAction<WalkState | null>>;
}

export function useBoardLinks({ openBoard, storeBoard, fitTo, say, setWalk }: LinkDeps) {
  useEffect(() => {
    async function fromLink() {
      if (!hasBoardShare(location.hash)) return;
      const shared = await readBoardShare(location.hash);
      history.replaceState(null, "", location.pathname + location.search);
      if (!shared) return say("That board link could not be read.");
      openBoard(storeBoard(routeArrows(shared.els), `${shared.name} (shared)`));
      say(`Opened “${shared.name}” as a new board — yours are untouched.`);
    }
    void fromLink();
  }, [openBoard, storeBoard, say]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has("template")) return;
    const frame = requestAnimationFrame(() => {
      history.replaceState(null, "", location.pathname + location.hash);
      const starter = drillBoard(params.get("template") ?? "");
      if (!starter) return;
      const els0 = buildDrillBoard(starter);
      openBoard(storeBoard(els0, starter.title));
      const bounds = unionBounds(els0);
      fitTo(bounds && { ...bounds, y: bounds.y - 90, h: bounds.h + 90 });
      say(`\u201c${starter.title}\u201d is open as a new board \u2014 yours are untouched.`);
    });
    return () => cancelAnimationFrame(frame);
  }, [openBoard, storeBoard, fitTo, say]);

  useEffect(() => {
    const source = parseSource(new URLSearchParams(location.search).get("from"));
    if (!source) return;
    const controller = new AbortController();
    async function open(from: NonNullable<typeof source>) {
      try {
        const res = await fetch(boardPath(from.source, from.id), { signal: controller.signal });
        if (!res.ok) throw new Error("missing");
        const data = (await res.json()) as { title?: unknown; els?: unknown; walk?: unknown };
        const opened = sanitizeEls(data.els, 2000);
        if (!opened.length) throw new Error("empty");
        const title = typeof data.title === "string" && data.title.trim() ? data.title.trim().slice(0, 60) : "Answer";
        history.replaceState(null, "", location.pathname + location.hash);
        openBoard(storeBoard(opened, title));
        if (isWalk(data.walk)) setWalk({ title, data: data.walk, step: 1 });
        else {
          fitTo(unionBounds(opened));
          say(`\u201c${title}\u201d is open as a new board \u2014 yours are untouched.`);
        }
      } catch {
        if (controller.signal.aborted) return;
        history.replaceState(null, "", location.pathname + location.hash);
        say("That answer could not be put on the board.");
      }
    }
    void open(source);
    return () => controller.abort();
  }, [openBoard, storeBoard, fitTo, say, setWalk]);
}
