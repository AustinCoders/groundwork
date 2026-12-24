import { useCallback, useState } from "react";
import { DEFAULT_STYLE, type ExtraShape, type Style, type Tool } from "@/lib/whiteboard/model";
import { keepsSelection } from "@/lib/whiteboard/tools";

export function useToolState() {
  const [sel, setSel] = useState<Set<string>>(() => new Set());
  const [tool, setToolState] = useState<Tool>("select");
  const setTool = useCallback((next: Tool) => {
    setToolState(next);
    if (!keepsSelection(next)) setSel(new Set());
  }, []);
  const [extraShape, setExtraShape] = useState<ExtraShape>("triangle");
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);
  return { sel, setSel, tool, setTool, extraShape, setExtraShape, style, setStyle };
}
