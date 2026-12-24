import { useCallback, useState, type ReactNode } from "react";
import { NewFileDialog, RenameFileDialog } from "@/components/practice/FileDialogs";
import { ConfirmDialog } from "@/components/Modal";
import type { LanguageKey } from "@/lib/codeLanguages";
import type { PgFile, Project } from "@/lib/playgroundProject";

export type WorkspaceDialog =
  | { kind: "new" }
  | { kind: "rename"; id: string }
  | { kind: "confirm"; title: string; body: ReactNode; label: string; danger?: boolean; run: () => void }
  | null;

export function useWorkspaceDialogs() {
  const [dialog, setDialog] = useState<WorkspaceDialog>(null);
  const closeDialog = useCallback(() => setDialog(null), []);
  const ask = (title: string, body: ReactNode, label: string, run: () => void, danger = true) =>
    setDialog({ kind: "confirm", title, body, label, run, danger });
  const openNewFile = useCallback(() => setDialog({ kind: "new" }), []);
  const openRename = useCallback((id: string) => setDialog({ kind: "rename", id }), []);
  return { dialog, closeDialog, ask, openNewFile, openRename };
}

export function WorkspaceDialogs({
  dialog,
  project,
  currentLang,
  onClose,
  onCreate,
  onRename,
}: {
  dialog: WorkspaceDialog;
  project: Project | null;
  currentLang: LanguageKey;
  onClose: () => void;
  onCreate: (name: string, lang: LanguageKey) => void;
  onRename: (id: string, name: string) => void;
}) {
  const renaming: PgFile | undefined =
    dialog?.kind === "rename" ? project?.files.find((f) => f.id === dialog.id) : undefined;
  return (
    <>
      {dialog?.kind === "confirm" && (
        <ConfirmDialog
          title={dialog.title}
          body={dialog.body}
          confirmLabel={dialog.label}
          danger={dialog.danger}
          onConfirm={dialog.run}
          onClose={onClose}
        />
      )}
      {dialog?.kind === "new" && project && (
        <NewFileDialog files={project.files} initialLang={currentLang} onCreate={onCreate} onClose={onClose} />
      )}
      {renaming && project && (
        <RenameFileDialog
          file={renaming}
          files={project.files}
          onRename={(name) => onRename(renaming.id, name)}
          onClose={onClose}
        />
      )}
    </>
  );
}
