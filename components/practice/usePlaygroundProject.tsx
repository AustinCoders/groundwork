import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import type { RunOutput } from "@/components/practice/useRunOutput";
import { LANGUAGES, type LanguageKey } from "@/lib/codeLanguages";
import { loadProject, saveProject, type PgFile, type Project } from "@/lib/playgroundProject";
import { copyText } from "@/lib/practice/clipboard";
import { hasError, runSummary, sharedFilesNote } from "@/lib/practice/consoleOutput";
import {
  activeFileOf,
  CLOSED_UNDO_MS,
  closePrompt,
  createdFile,
  isTouched,
  openLanguageIn,
  reopenedRun,
  reopenLabel,
  SHARE_URL_LIMIT,
  shareLinkFiles,
  withCode,
  withoutFile,
  withoutFiles,
  withRenamed,
  withReopened,
  withShared,
  type Closing,
  type ShareState,
} from "@/lib/practice/projectOps";
import { recordRun } from "@/lib/runHistory";
import { hasShare, readShare, shareUrl } from "@/lib/shareLink";

const SAVE_DELAY_MS = 300;
const SHARE_FLASH_MS = 2500;

type Ask = (title: string, body: ReactNode, label: string, run: () => void) => void;

export function usePlaygroundProject({
  enabled,
  editorRef,
  currentLangRef,
  setLanguage,
  ask,
  onNewFile,
  onRenameFile,
  output,
}: {
  enabled: boolean;
  editorRef: RefObject<CodeEditorHandle | null>;
  currentLangRef: RefObject<LanguageKey>;
  setLanguage: (lang: LanguageKey) => void;
  ask: Ask;
  onNewFile: () => void;
  onRenameFile: (id: string) => void;
  output: RunOutput;
}) {
  const [project, setProject] = useState<Project | null>(() =>
    enabled && typeof window !== "undefined" ? loadProject() : null
  );
  const projectRef = useRef(project);
  const projectSaveRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [closed, setClosed] = useState<PgFile[] | null>(null);
  const closedTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [shareState, setShareState] = useState<ShareState>("idle");

  function commitProject(next: Project) {
    projectRef.current = next;
    setProject(next);
    clearTimeout(projectSaveRef.current);
    saveProject(next);
  }

  function activate(next: Project, file: PgFile) {
    commitProject({ ...next, active: file.id });
    const editor = editorRef.current;
    if (!editor) return;
    editor.setValue(file.code);
    if (editor.getLanguage() !== file.lang) editor.setLanguage(file.lang);
    editor.focus();
  }

  function openLanguage(lang: LanguageKey) {
    const p = projectRef.current!;
    setLanguage(lang);
    const opened = openLanguageIn(p, lang);
    if (opened) activate(opened.project, opened.file);
  }

  async function share() {
    const p = projectRef.current;
    if (!p) return;
    const url = await shareUrl(shareLinkFiles(p));
    const state = url.length > SHARE_URL_LIMIT ? "too-big" : (await copyText(url)) ? "copied" : "failed";
    setShareState(state);
    setTimeout(() => setShareState("idle"), SHARE_FLASH_MS);
  }

  useEffect(() => {
    if (!projectRef.current) return;
    async function openShared() {
      if (!hasShare(location.hash)) return;
      const shared = await readShare(location.hash);
      history.replaceState(null, "", location.pathname + location.search);
      const p = projectRef.current;
      if (!shared || !p) return;
      const opened = withShared(p, shared);
      activate(opened.project, opened.file);
      output.setLines([sharedFilesNote(opened.added.length)]);
    }
    void openShared();
    window.addEventListener("hashchange", openShared);
    return () => window.removeEventListener("hashchange", openShared);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { phase, lines, runMs, claimRun } = output;
  useEffect(() => {
    if (phase !== "ran") return;
    const file = activeFileOf(projectRef.current);
    if (!file || !LANGUAGES[file.lang].runnable || !claimRun()) return;
    recordRun({
      at: Date.now(),
      file: file.name,
      lang: file.lang,
      code: file.code,
      ms: runMs,
      ok: !hasError(lines),
      summary: runSummary(lines),
    });
  }, [phase, lines, runMs, claimRun]);

  function rememberClosed(files: PgFile[]) {
    clearTimeout(closedTimerRef.current);
    setClosed(files.length ? files : null);
    if (files.length) closedTimerRef.current = setTimeout(() => setClosed(null), CLOSED_UNDO_MS);
  }

  function reopenClosed() {
    const p = projectRef.current;
    if (!p || !closed?.length) return;
    const opened = withReopened(p, closed);
    clearTimeout(closedTimerRef.current);
    setClosed(null);
    activate(opened.project, opened.file);
  }

  function applyClosing(closing: Closing | null) {
    if (!closing) return;
    rememberClosed(closing.closed);
    if (closing.kind === "kept") return commitProject(closing.project);
    activate(closing.project, closing.file);
  }

  const closeFile = (id: string) => applyClosing(withoutFile(projectRef.current!, id));
  const closeMany = (ids: string[]) => applyClosing(withoutFiles(projectRef.current!, ids, currentLangRef.current));

  function createFile(name: string, lang: LanguageKey) {
    const opened = createdFile(projectRef.current!, name, lang);
    activate(opened.project, opened.file);
  }

  function renameFile(id: string, name: string) {
    const p = projectRef.current!;
    const renamed = withRenamed(p, id, name);
    if (!renamed) return;
    commitProject(renamed.project);
    if (id === p.active && renamed.languageChanged) editorRef.current?.setLanguage(renamed.file.lang);
  }

  function reopenRun(run: { file: string; lang: LanguageKey; code: string }) {
    const p = projectRef.current;
    if (!p) return;
    const opened = reopenedRun(p, run);
    activate(opened.project, opened.file);
  }

  function rememberCode(value: string) {
    const p = projectRef.current;
    if (!p) return false;
    const next = withCode(p, value);
    projectRef.current = next;
    clearTimeout(projectSaveRef.current);
    projectSaveRef.current = setTimeout(() => saveProject(next), SAVE_DELAY_MS);
    return true;
  }

  function saveNow(value: string) {
    if (!projectRef.current) return false;
    rememberCode(value);
    clearTimeout(projectSaveRef.current);
    saveProject(projectRef.current);
    return true;
  }

  const fileActions = {
    onSelect(id: string) {
      const p = projectRef.current!;
      const file = p.files.find((f) => f.id === id);
      if (file && id !== p.active) activate(p, file);
    },
    onClose(id: string) {
      const file = projectRef.current?.files.find((f) => f.id === id);
      if (!file) return;
      if (!isTouched(file)) return closeFile(id);
      ask(
        `Close ${file.name}?`,
        <p>Its code goes with it. You can bring it back for 10 seconds with Reopen.</p>,
        "Close file",
        () => closeFile(id)
      );
    },
    onCloseMany(ids: string[]) {
      const closing = projectRef.current?.files.filter((f) => ids.includes(f.id)) ?? [];
      const prompt = closePrompt(closing);
      const written = prompt.written;
      if (!written.length) return closeMany(ids);
      ask(
        prompt.title,
        <p>
          {written.length === 1 ? `${written[0].name} has code in it.` : `${written.length} of them have code in them.`}{" "}
          You can bring them back for 10 seconds with Reopen.
        </p>,
        prompt.label,
        () => closeMany(ids)
      );
    },
    onNew: onNewFile,
    onRename: onRenameFile,
  };

  return {
    project,
    projectRef,
    activeFile: activeFileOf(project),
    share,
    shareState,
    openLanguage,
    createFile,
    renameFile,
    reopenRun,
    rememberCode,
    saveNow,
    editorFiles: project?.files.map((f) => ({ id: f.id, name: f.name, active: f.id === project.active })),
    editorFileActions: project
      ? {
          ...fileActions,
          reopen: closed?.length ? { label: reopenLabel(closed), run: reopenClosed } : null,
        }
      : undefined,
  };
}

export type PlaygroundProject = ReturnType<typeof usePlaygroundProject>;
