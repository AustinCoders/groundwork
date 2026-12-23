import type { Box, El } from "@/lib/whiteboard/model";
import { handleCursor, handlePoint, HANDLES } from "@/lib/whiteboard/view";
import styles from "./whiteboard.module.css";

export interface SelectionOverlayProps {
  box: Box;
  zoom: number;
  showHandles: boolean;
  anyLocked: boolean;
  endpointEl: El | null;
}

function EndHandles({ el, size, zoom }: { el: El; size: number; zoom: number }) {
  return (["start", "end"] as const).map((which) => {
    const pts = el.points!;
    const [px, py] = which === "start" ? pts[0] : pts[pts.length - 1];
    return (
      <circle
        key={which}
        data-end={which}
        cx={el.x + px}
        cy={el.y + py}
        r={size * 0.65}
        strokeWidth={1.5 / zoom}
        className={styles.handle}
        style={{ cursor: "move" }}
      />
    );
  });
}

function ResizeHandles({ box, size, zoom }: { box: Box; size: number; zoom: number }) {
  return HANDLES.map((h) => {
    const [hx, hy] = handlePoint(box, h);
    return (
      <rect
        key={h}
        data-handle={h}
        x={hx - size / 2}
        y={hy - size / 2}
        width={size}
        height={size}
        rx={2 / zoom}
        strokeWidth={1.5 / zoom}
        className={styles.handle}
        style={{ cursor: handleCursor(h) }}
      />
    );
  });
}

export function SelectionOverlay({ box, zoom, showHandles, anyLocked, endpointEl }: SelectionOverlayProps) {
  const size = 9 / zoom;
  return (
    <g className={styles.selection}>
      <rect
        x={box.x - 4 / zoom}
        y={box.y - 4 / zoom}
        width={box.w + 8 / zoom}
        height={box.h + 8 / zoom}
        strokeWidth={1.5 / zoom}
        strokeDasharray={`${4 / zoom} ${3 / zoom}`}
      />
      {showHandles &&
        (endpointEl ? (
          <EndHandles el={endpointEl} size={size} zoom={zoom} />
        ) : (
          <ResizeHandles box={box} size={size} zoom={zoom} />
        ))}
      {anyLocked && (
        <g
          transform={`translate(${box.x + box.w + 6 / zoom} ${box.y - 22 / zoom}) scale(${0.8 / zoom})`}
          className={styles.lockBadge}
        >
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 018 0v4" fill="none" />
        </g>
      )}
    </g>
  );
}
