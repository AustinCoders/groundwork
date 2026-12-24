import { ConfirmDialog, NameDialog } from "@/components/Modal";
import { newId, type El } from "@/lib/whiteboard/model";
import { deleteBoard, listBoards, saveBoard } from "@/lib/whiteboard/storage";
import type { Say } from "./boardState";

export type BoardDialog =
  { kind: "new" } | { kind: "delete"; id: string; name: string; count: number } | { kind: "clear" } | null;

export interface BoardDialogsProps {
  dialog: BoardDialog;
  onClose: () => void;
  boardId: string;
  boardCount: number;
  openBoard: (id: string) => void;
  storeBoard: (els: El[], name: string) => string;
  refreshBoards: () => void;
  clearBoard: () => void;
  say: Say;
}

function deleteBody(count: number) {
  return (
    <p>
      {count
        ? `Its ${count} ${count === 1 ? "item goes" : "items go"} with it. This can't be undone — export it first if you might want it back.`
        : "It's empty, so nothing else is lost."}
    </p>
  );
}

export function BoardDialogs({ dialog, onClose, boardId, openBoard, say, ...rest }: BoardDialogsProps) {
  if (dialog?.kind === "new")
    return (
      <NameDialog
        title="New board"
        label="Name"
        initial={`Board ${rest.boardCount + 1}`}
        confirmLabel="Create board"
        onSubmit={(name) => {
          openBoard(rest.storeBoard([], name));
          say(`“${name}” is ready.`);
        }}
        onClose={onClose}
      />
    );
  if (dialog?.kind === "delete")
    return (
      <ConfirmDialog
        title={`Delete “${dialog.name}”?`}
        body={deleteBody(dialog.count)}
        confirmLabel="Delete board"
        danger
        onConfirm={() => {
          const id = dialog.id;
          deleteBoard(id);
          const remaining = listBoards();
          if (id === boardId) {
            if (remaining[0]) openBoard(remaining[0].id);
            else {
              const next = newId();
              saveBoard(next, [], "My board");
              openBoard(next);
            }
          }
          rest.refreshBoards();
          say(`Deleted “${dialog.name}”.`);
        }}
        onClose={onClose}
      />
    );
  if (dialog?.kind === "clear")
    return (
      <ConfirmDialog
        title="Clear this board?"
        body={<p>Everything on it is removed. Undo (⌘/Ctrl Z) brings it back.</p>}
        confirmLabel="Clear board"
        danger
        onConfirm={rest.clearBoard}
        onClose={onClose}
      />
    );
  return null;
}
