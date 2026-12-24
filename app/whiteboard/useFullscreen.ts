import { useCallback, useEffect, useState, type RefObject } from "react";
import type { Say } from "./boardState";

export function useFullscreen(rootRef: RefObject<HTMLDivElement | null>, say: Say) {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [rootRef]);

  const toggleFullscreen = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (root.requestFullscreen)
      void root.requestFullscreen().catch(() => say("Full screen is not available here."));
    else say("Full screen is not available here.");
  }, [rootRef, say]);

  return { fullscreen, toggleFullscreen };
}
