import type { RefObject } from "react";
import { toolCursor } from "@/lib/whiteboard/tools";
import { Canvas } from "./Canvas";
import { EmptyState } from "./EmptyState";
import { TextEditor } from "./TextEditor";
import type { BoardModel } from "./useBoard";
import styles from "./whiteboard.module.css";

export interface StageProps {
  b: BoardModel;
  svgRef: RefObject<SVGSVGElement | null>;
  wrapRef: RefObject<HTMLDivElement | null>;
}

export function Stage({ b, svgRef, wrapRef }: StageProps) {
  const { doc, view, acts, files, tool, editing, selBox, anyLocked } = b;
  const { els, draft, boardId } = doc;
  const { cam } = view;
  const editingEl = editing ? els.find((e) => e.id === editing) : null;
  return (
    <div
      ref={wrapRef}
      className={styles.stage}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const f = [...e.dataTransfer.files].find((x) => x.type.startsWith("image/"));
        if (f) void acts.addImage(f, view.toWorld(e.clientX, e.clientY));
        else {
          const json = [...e.dataTransfer.files].find((x) => x.name.endsWith(".json"));
          if (json) void json.text().then(files.importJson);
        }
      }}
    >
      <Canvas
        svgRef={svgRef}
        handlers={b.pointer.handlers}
        cursor={toolCursor(tool, b.spaceHeld)}
        count={els.length}
        cam={cam}
        visible={b.visible}
        paper={b.prefs.paper}
        boardId={boardId}
        shown={b.shown}
        editing={editing}
        selection={
          selBox && !editing
            ? {
                box: selBox,
                showHandles: tool === "select" && !draft && !anyLocked,
                anyLocked,
                endpointEl: b.endpointEl,
              }
            : null
        }
        marquee={b.pointer.marquee}
        laserPath={b.laserPath}
      />
      {editingEl && (
        <TextEditor
          key={editingEl.id}
          el={editingEl}
          cam={cam}
          onDone={(text) => acts.commitText(editingEl.id, text)}
        />
      )}
      {!els.length && !draft && <EmptyState onPick={acts.insertTemplate} />}
    </div>
  );
}
