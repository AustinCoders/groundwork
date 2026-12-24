"use client";

import type { RefObject } from "react";
import { clampStep } from "@/lib/whiteboard/walk";
import { BoardMenu } from "./BoardMenu";
import { BoardOverlays } from "./BoardOverlays";
import { tintVars } from "./Paper";
import { Stage } from "./Stage";
import { Toolbar } from "./Toolbar";
import { useBoard, type BoardModel } from "./useBoard";
import { WalkBar } from "./WalkBar";
import styles from "./whiteboard.module.css";

function BoardMenuIsland({ b }: { b: BoardModel }) {
  const { boards, boardId, hist } = b.doc;
  return (
    <div className={`${styles.island} ${styles.islandTL}`}>
      <BoardMenu
        boards={boards}
        current={b.current}
        onOpen={b.openBoard}
        onNew={() => b.setDialog({ kind: "new" })}
        onRename={b.doc.rename}
        onDelete={(id) => {
          const meta = boards.find((x) => x.id === id);
          if (meta)
            b.setDialog({
              kind: "delete",
              id,
              name: meta.name,
              count: meta.id === boardId ? hist.present.length : meta.count,
            });
        }}
        onExport={b.files.exportAs}
        onCopyPng={() => void b.files.copyPng()}
        onImport={b.files.importJson}
        onShare={b.files.share}
        onClear={() => {
          if (hist.present.length) b.setDialog({ kind: "clear" });
          else b.say("This board is already empty.");
        }}
      />
    </div>
  );
}

function BoardToolbar({
  b,
  shapesRef,
  fileRef,
}: {
  b: BoardModel;
  shapesRef: RefObject<HTMLDivElement | null>;
  fileRef: RefObject<HTMLInputElement | null>;
}) {
  const { tool, setTool, extraShape, shapes, acts } = b;
  return (
    <Toolbar
      tool={tool}
      setTool={setTool}
      extraShape={extraShape}
      shapesOpen={shapes.shapesOpen}
      toggleShapes={() => {
        if (tool !== extraShape) setTool(extraShape);
        shapes.setShapesOpen((v) => !v);
      }}
      pickExtraShape={(s) => {
        b.setExtraShape(s);
        setTool(s);
        shapes.setShapesOpen(false);
      }}
      shapesRef={shapesRef}
      fileRef={fileRef}
      onImage={(f) => void acts.addImage(f)}
      selection={b.selected}
      onLibrary={(build) => acts.insertTemplate({ build })}
      onTemplate={acts.insertTemplate}
      fullscreen={b.screen.fullscreen}
      toggleFullscreen={b.screen.toggleFullscreen}
      openHelp={() => b.setHelpOpen(true)}
    />
  );
}

export function Board() {
  const { rootRef, fileRef, svgRef, wrapRef, shapesRef, m: b } = useBoard();
  const { walk, setWalk } = b;
  const { tint } = b.prefs;
  return (
    <div
      className={styles.app}
      id="board"
      ref={rootRef}
      style={tintVars(tint)}
      data-fullscreen={b.screen.fullscreen || undefined}
      data-tint={tint.id}
    >
      <Stage b={b} svgRef={svgRef} wrapRef={wrapRef} />
      <BoardMenuIsland b={b} />
      {!walk && <BoardToolbar b={b} shapesRef={shapesRef} fileRef={fileRef} />}
      {walk && (
        <WalkBar
          title={walk.title}
          step={walk.step}
          total={walk.data.captions.length}
          caption={walk.data.captions[walk.step - 1]}
          onStep={(next) => setWalk((w) => w && { ...w, step: clampStep(w.data, next) })}
          onExit={b.exitWalk}
        />
      )}
      <BoardOverlays b={b} />
    </div>
  );
}
