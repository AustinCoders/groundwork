import { useState } from "react";
import type { BoardDialog } from "./BoardDialogs";

export function useBoardPanels() {
  const [styleOpen, setStyleOpen] = useState(false);
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [dialog, setDialog] = useState<BoardDialog>(null);
  return { styleOpen, setStyleOpen, ctx, setCtx, helpOpen, setHelpOpen, dialog, setDialog };
}
