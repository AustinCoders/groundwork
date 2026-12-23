import { useEffect, useRef, useState } from "react";
import { clipboardJson, looksLikeBoard, pasteCopies, selectedEls } from "@/lib/whiteboard/edits";
import { parseBoardJson } from "@/lib/whiteboard/exporter";
import type { El } from "@/lib/whiteboard/model";
import type { BoardStateRef } from "./boardState";
import { typingInField } from "./keyTargets";

export interface ClipboardDeps {
  stateRef: BoardStateRef;
  apply: (next: El[]) => void;
  setSel: (ids: Set<string>) => void;
  addImage: (file: File) => Promise<void>;
  deleteSelection: () => void;
}

export function useClipboard(d: ClipboardDeps) {
  const clipboard = useRef<El[]>([]);
  const pasteCount = useRef(0);
  const pastePending = useRef(false);
  const [hasClipboard, setHasClipboard] = useState(false);

  function pasteEls(source: El[]) {
    if (!source.length) return;
    pasteCount.current += 1;
    const { els, created } = pasteCopies(d.stateRef.current.els, source, pasteCount.current);
    d.apply(els);
    d.setSel(new Set(created));
  }

  function copySelection(cut: boolean) {
    const { sel: current, els: all } = d.stateRef.current;
    clipboard.current = selectedEls(all, current);
    setHasClipboard(clipboard.current.length > 0);
    pasteCount.current = 0;
    if (!clipboard.current.length) return;
    void navigator.clipboard?.writeText(clipboardJson(clipboard.current)).catch(() => {});
    if (cut) d.deleteSelection();
  }

  function pasteSoon() {
    pastePending.current = true;
    setTimeout(() => {
      if (!pastePending.current) return;
      pastePending.current = false;
      pasteEls(clipboard.current);
    }, 60);
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      if (typingInField(e)) return;
      pastePending.current = false;
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (file) {
        e.preventDefault();
        void d.addImage(file);
        return;
      }
      const text = e.clipboardData?.getData("text/plain");
      if (looksLikeBoard(text)) {
        const parsed = parseBoardJson(text!);
        if (parsed) {
          e.preventDefault();
          pasteEls(parsed.els);
        }
      } else if (!text && clipboard.current.length) pasteEls(clipboard.current);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  return {
    clipboard,
    hasClipboard,
    copySelection,
    pasteSoon,
    pasteClipboard: () => pasteEls(clipboard.current),
  };
}
