import { useCallback, useState } from "react";
import { loadPrefs, savePrefs, type BoardPrefs } from "@/lib/whiteboard/storage";
import { paperOf, tintOf } from "./Paper";

export function useBoardPrefs() {
  const [prefs, setPrefs] = useState(loadPrefs);
  const updatePrefs = useCallback((patch: Partial<BoardPrefs>) => {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);
  const paper = paperOf(prefs.paper);
  return { grid: prefs.snap, paper, tint: tintOf(prefs.tint), snapStep: paper.step, updatePrefs };
}
