import { reorder } from "@/lib/whiteboard/model";
import { BoardDialogs } from "./BoardDialogs";
import { ContextMenu } from "./ContextMenu";
import { contextItems } from "./contextItems";
import { Shortcuts } from "./Shortcuts";
import { StyleDock } from "./StyleDock";
import type { BoardModel } from "./useBoard";
import { ViewControls } from "./ViewControls";
import styles from "./whiteboard.module.css";

function BoardContextMenu({ b, at }: { b: BoardModel; at: { x: number; y: number } }) {
  const { acts, clip, sel, view, doc } = b;
  const { els, hist } = doc;
  const items = contextItems(
    {
      selected: sel.size,
      single: b.single,
      grouped: b.selectedGrouped,
      anyLocked: b.anyLocked,
      canPaste: clip.hasClipboard,
      hasEls: els.length > 0,
      grid: b.prefs.grid,
    },
    {
      copy: clip.copySelection,
      paste: clip.pasteClipboard,
      duplicate: acts.duplicateSelection,
      layer: (to) => doc.apply(reorder(hist.present, sel, to)),
      group: acts.groupSelection,
      lock: acts.toggleLock,
      edit: acts.startEditing,
      copyPng: () => void b.files.copyPng(),
      zoomToSelection: () => view.fitTo(b.selBox),
      remove: acts.deleteSelection,
      selectAll: () => b.setSel(new Set(els.map((e) => e.id))),
      fitContent: b.fitToContent,
      resetZoom: () => view.zoomAt(1 / view.cam.zoom),
      setSnap: (on) => b.prefs.updatePrefs({ snap: on }),
      help: () => b.setHelpOpen(true),
    }
  );
  return <ContextMenu x={at.x} y={at.y} items={items} onClose={() => b.setCtx(null)} />;
}

export function BoardOverlays({ b }: { b: BoardModel }) {
  const { doc, view, acts, sel, small } = b;
  const { hist } = doc;
  return (
    <>
      <ViewControls
        canUndo={hist.past.length > 0}
        canRedo={hist.future.length > 0}
        onUndo={() => {
          b.setSel(new Set());
          doc.dispatch({ type: "undo" });
        }}
        onRedo={() => doc.dispatch({ type: "redo" })}
        zoom={view.cam.zoom}
        zoomAt={view.zoomAt}
        fitToContent={b.fitToContent}
        paper={b.prefs.paper}
        tint={b.prefs.tint}
        grid={b.prefs.grid}
        updatePrefs={b.prefs.updatePrefs}
      />
      <StyleDock
        chip={b.styleUi.chip}
        panel={b.styleUi.panel}
        style={b.style}
        selected={b.selected}
        tool={b.tool}
        count={sel.size}
        locked={b.anyLocked}
        grouped={b.selectedGrouped}
        onOpen={() => b.setStyleOpen(true)}
        onClose={sel.size && !small ? () => b.setSel(new Set()) : () => b.setStyleOpen(false)}
        onStyle={acts.setStyleFor}
        onLayer={acts.layer}
        onAlign={acts.align}
        onDistribute={acts.distribute}
        onGroup={acts.groupSelection}
        onLock={acts.toggleLock}
        onDuplicate={acts.duplicateSelection}
        onDelete={acts.deleteSelection}
      />
      {b.notice && (
        <p className={styles.notice} role="status">
          {b.notice}
        </p>
      )}
      {b.ctx && <BoardContextMenu b={b} at={b.ctx} />}
      {b.helpOpen && <Shortcuts onClose={() => b.setHelpOpen(false)} />}
      <BoardDialogs
        dialog={b.dialog}
        onClose={() => b.setDialog(null)}
        boardId={doc.boardId}
        boardCount={doc.boards.length}
        openBoard={b.openBoard}
        storeBoard={doc.storeBoard}
        refreshBoards={doc.refreshBoards}
        clearBoard={() => {
          doc.apply([]);
          b.setSel(new Set());
        }}
        say={b.say}
      />
    </>
  );
}
