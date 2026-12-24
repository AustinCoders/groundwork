import { useEffect, type RefObject } from "react";
import { unionBounds } from "@/lib/whiteboard/model";
import { walkFraming } from "@/lib/whiteboard/walk";
import type { BoardStateRef } from "./boardState";
import type { WalkState } from "./useBoardLinks";
import type { FitTo } from "./useViewport";

export function useWalkCamera(
  walk: WalkState | null,
  fitTo: FitTo,
  svgRef: RefObject<SVGSVGElement | null>,
  stateRef: BoardStateRef
) {
  const walkStep = walk?.step;
  const walkViews = walk?.data.views;
  const walkFocus = walk?.data.focus;
  useEffect(() => {
    if (!walkStep || !walkViews || !walkFocus) return;
    const frame = requestAnimationFrame(() => {
      const r = svgRef.current?.getBoundingClientRect() ?? null;
      const ids = new Set(walkFocus[walkStep - 1]);
      const near = unionBounds(stateRef.current.els.filter((e) => ids.has(e.id)));
      const { box, tight } = walkFraming(walkViews[walkStep - 1], near, r);
      fitTo(box, tight);
    });
    return () => cancelAnimationFrame(frame);
  }, [walkStep, walkViews, walkFocus, fitTo, svgRef, stateRef]);
}
