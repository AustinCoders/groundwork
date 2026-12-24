import { useRef } from "react";
import {
  clampEditorHeight,
  EDITOR_HEIGHT_MAX,
  EDITOR_HEIGHT_MIN,
  EDITOR_HEIGHT_STEP,
} from "@/lib/practice/workspaceStore";
import styles from "./workbench.module.css";

export function ResizeHandle({ height, onResize }: { height: number; onResize: (next: number) => void }) {
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);

  return (
    <div
      className={styles.resize}
      role="separator"
      aria-orientation="horizontal"
      aria-label="Resize the editor"
      aria-valuenow={Math.round(height)}
      aria-valuemin={EDITOR_HEIGHT_MIN}
      aria-valuemax={EDITOR_HEIGHT_MAX}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { startY: e.clientY, startHeight: height };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current) return;
        onResize(clampEditorHeight(dragRef.current.startHeight + (e.clientY - dragRef.current.startY)));
      }}
      onPointerUp={() => {
        dragRef.current = null;
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp") onResize(clampEditorHeight(height - EDITOR_HEIGHT_STEP));
        if (e.key === "ArrowDown") onResize(clampEditorHeight(height + EDITOR_HEIGHT_STEP));
      }}
    >
      <span className={styles.grip} aria-hidden="true" />
    </div>
  );
}
