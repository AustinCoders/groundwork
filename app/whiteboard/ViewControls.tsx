import { ZOOM_STEP } from "@/lib/whiteboard/camera";
import type { BoardPrefs } from "@/lib/whiteboard/storage";
import { Icon } from "./icons";
import { PagePicker, type PaperDef, type Tint } from "./Paper";
import styles from "./whiteboard.module.css";

export interface ViewControlsProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  zoomAt: (factor: number) => void;
  fitToContent: () => void;
  paper: PaperDef;
  tint: Tint;
  grid: boolean;
  updatePrefs: (patch: Partial<BoardPrefs>) => void;
}

export function ViewControls(p: ViewControlsProps) {
  return (
    <div className={`${styles.island} ${styles.islandBL}`}>
      <button
        type="button"
        className={styles.islandBtn}
        aria-label="Undo"
        data-tip="Undo — ⌘/Ctrl Z"
        disabled={!p.canUndo}
        onClick={p.onUndo}
      >
        <Icon name="undo" />
      </button>
      <button
        type="button"
        className={styles.islandBtn}
        aria-label="Redo"
        data-tip="Redo — ⌘/Ctrl ⇧ Z"
        disabled={!p.canRedo}
        onClick={p.onRedo}
      >
        <Icon name="redo" />
      </button>
      <span className={styles.islandSep} aria-hidden="true" />
      <button
        type="button"
        className={styles.islandBtn}
        aria-label="Zoom out"
        data-tip="Zoom out — ⌘/Ctrl −"
        onClick={() => p.zoomAt(1 / ZOOM_STEP)}
      >
        −
      </button>
      <button
        type="button"
        className={`${styles.islandBtn} ${styles.zoomPct}`}
        aria-label="Reset zoom"
        data-tip="Reset zoom — ⌘/Ctrl 0"
        onClick={() => p.zoomAt(1 / p.zoom)}
      >
        {Math.round(p.zoom * 100)}%
      </button>
      <button
        type="button"
        className={styles.islandBtn}
        aria-label="Zoom in"
        data-tip="Zoom in — ⌘/Ctrl +"
        onClick={() => p.zoomAt(ZOOM_STEP)}
      >
        +
      </button>
      <button
        type="button"
        className={styles.islandBtn}
        aria-label="Fit everything"
        data-tip="Fit everything — ⇧1"
        onClick={p.fitToContent}
      >
        ⤢
      </button>
      <span className={styles.islandSep} aria-hidden="true" />
      <PagePicker
        paper={p.paper}
        tint={p.tint}
        onPaper={(id) => p.updatePrefs({ paper: id })}
        onTint={(id) => p.updatePrefs({ tint: id })}
        snap={p.grid}
        onSnap={(v) => p.updatePrefs({ snap: v })}
      />
    </div>
  );
}
