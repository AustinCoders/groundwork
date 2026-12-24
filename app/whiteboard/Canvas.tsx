import type { RefObject } from "react";
import type { Camera } from "@/lib/whiteboard/camera";
import type { Box, El } from "@/lib/whiteboard/model";
import { ElementView } from "./ElementView";
import { PaperPattern, paperVisible, type PaperDef } from "./Paper";
import { SelectionOverlay, type SelectionOverlayProps } from "./SelectionOverlay";
import type { usePointerTools } from "./usePointerTools";
import styles from "./whiteboard.module.css";

export interface CanvasProps {
  svgRef: RefObject<SVGSVGElement | null>;
  handlers: ReturnType<typeof usePointerTools>["handlers"];
  cursor: string;
  count: number;
  cam: Camera;
  visible: Box;
  paper: PaperDef;
  boardId: string;
  shown: El[];
  editing: string | null;
  selection: Omit<SelectionOverlayProps, "zoom"> | null;
  marquee: Box | null;
  laserPath: string;
}

export function Canvas({ svgRef, handlers, cursor, count, cam, visible, paper, ...rest }: CanvasProps) {
  const { boardId, shown, editing, selection, marquee, laserPath } = rest;
  return (
    <svg
      ref={svgRef}
      className={styles.svg}
      style={{ cursor }}
      role="application"
      aria-label={`Whiteboard canvas with ${count} ${count === 1 ? "element" : "elements"}`}
      {...handlers}
    >
      <defs>
        <PaperPattern id="wb-paper" paper={paper} zoom={cam.zoom} />
      </defs>
      <g transform={`scale(${cam.zoom}) translate(${cam.x} ${cam.y})`}>
        {paperVisible(paper, cam.zoom) && (
          <rect x={visible.x} y={visible.y} width={visible.w} height={visible.h} fill="url(#wb-paper)" />
        )}
        {paper.margin !== undefined && (
          <path
            d={`M${paper.margin} ${visible.y}V${visible.y + visible.h}`}
            className={styles.paperMargin}
            strokeWidth={1.5 / cam.zoom}
          />
        )}
        <g key={boardId} className={styles.boardFade}>
          {shown.map((el) => (
            <ElementView
              key={el.id}
              el={el.id === editing && el.kind === "arrow" ? { ...el, text: "" } : el}
              hidden={el.id === editing && el.kind === "text"}
            />
          ))}
        </g>
        {selection && <SelectionOverlay {...selection} zoom={cam.zoom} />}
        {marquee && (
          <rect
            className={styles.marquee}
            x={marquee.x}
            y={marquee.y}
            width={marquee.w}
            height={marquee.h}
            strokeWidth={1 / cam.zoom}
          />
        )}
        {laserPath && (
          <>
            <path d={laserPath} className={styles.laserGlow} strokeWidth={10 / cam.zoom} />
            <path d={laserPath} className={styles.laser} strokeWidth={3 / cam.zoom} />
          </>
        )}
      </g>
    </svg>
  );
}
