"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { BriefPanel } from "@/components/practice/BriefPanel";
import { CodeEditor, type CodeEditorHandle } from "@/components/practice/CodeEditor";
import { Confetti } from "@/components/practice/Confetti";
import { EditorSkeleton } from "@/components/practice/EditorSkeleton";
import { EditorStartTools } from "@/components/practice/EditorStartTools";
import { OutputPanel } from "@/components/practice/OutputPanel";
import { ResizeHandle } from "@/components/practice/ResizeHandle";
import { ShortcutHelp } from "@/components/practice/ShortcutHelp";
import { WorkspaceActions } from "@/components/practice/WorkspaceActions";
import { WorkspaceDialogs, type WorkspaceDialog } from "@/components/practice/WorkspaceDialogs";
import { WorkspaceHeader } from "@/components/practice/WorkspaceHeader";
import { SiteDrawer } from "@/components/SiteDrawerShell";
import { LANG_ORDER, LANGUAGES, isLanguage, type LanguageKey } from "@/lib/codeLanguages";
import { canGrade, gradeResults, isResultLine, parseResultLine, withHarness } from "@/lib/polyglot/grade";
import { starterFor } from "@/lib/polyglot/starters";
import { instrumentCode, type EditorProblem } from "@/lib/editor/tools";
import type { Trace } from "@/lib/debug/view";
import { groupByLine } from "@/lib/editor/inline";
import { PAGE_SCRIPT, templatesFor } from "@/lib/playgroundTemplates";
import { buildPage, pageFor, PREVIEW_MESSAGE } from "@/lib/webPreview";
import { hasShare, readShare, shareUrl } from "@/lib/shareLink";
import { recordRun, runsSnapshot, serverRunsSnapshot, subscribeRuns, type RunRecord } from "@/lib/runHistory";
import {
  langForName,
  loadProject,
  uniqueName,
  makeFile,
  saveProject,
  starterCode,
  type PgFile,
  type Project,
} from "@/lib/playgroundProject";
import type { Json, Polyglot } from "@/lib/polyglot/types";
import { useClientValue, useMounted } from "@/lib/hooks";
import { copyText } from "@/lib/practice/clipboard";
import type { ConsolePhase, DebugRun, OutputTab } from "@/lib/practice/consoleOutput";
import { loadPolyglot } from "@/lib/practice/polyglotCases";
import type { ShareState } from "@/lib/practice/projectOps";
import { nextHintCount, type WorkspaceOutcome } from "@/lib/practice/results";
import { EDITOR_HEIGHT_KEY, LIVE_KEY, savedHeight, savedText, STDIN_KEY } from "@/lib/practice/workspaceStore";
import type { PracticeExercise } from "@/lib/practiceFree";
import { runPython } from "@/lib/pythonRunner";
import { runScript, warmScript } from "@/lib/scriptRunner";
import { runReact } from "@/lib/reactRunner";
import { run as runnerRun, transpileTS, type RunnerOutputEntry, type RunnerTestResult } from "@/lib/runner";
import { runSQL } from "@/lib/sqlRunner";
import { isSoundEnabled, playSolvedDing, setSoundEnabled } from "@/lib/sound";
import { code as codeStore, progress, store } from "@/lib/storage";
import type { ChapterLink, NeighbourLink } from "@/lib/practiceLinks";
import styles from "./workbench.module.css";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.isContentEditable ||
    Boolean(target.closest(".cm-editor"))
  );
}

export type { WorkspaceOutcome } from "@/lib/practice/results";

export function PracticeWorkspace({
  exercise,
  isFree,
  chapter,
  prev,
  next,
  interview = false,
  askedAt = [],
  onOutcome,
}: {
  exercise: PracticeExercise;
  isFree: boolean;
  chapter: ChapterLink | null;
  prev: NeighbourLink | null;
  next: NeighbourLink | null;
  interview?: boolean;
  askedAt?: { company: string; href: string; title: string }[];
  onOutcome?: (outcome: WorkspaceOutcome) => void;
}) {
  const editorRef = useRef<CodeEditorHandle | null>(null);
  const runningRef = useRef<{ stop: () => void } | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const isComponent = exercise.kind === "component";
  const currentLangRef = useRef<LanguageKey>("javascript");

  const mounted = useMounted();
  const [currentLang, setCurrentLang] = useState<LanguageKey>("javascript");
  const [debugRun, setDebugRun] = useState<DebugRun | null>(null);
  const showDebugLine = useCallback((line: number | null) => editorRef.current?.showDebugLine(line), []);
  const [activeTab, setActiveTab] = useState<OutputTab>("console");
  const storedStdin = useClientValue(() => (isFree && !interview ? savedText(STDIN_KEY) : ""), "");
  const [stdinOverride, setStdin] = useState<string | null>(null);
  const stdin = stdinOverride ?? storedStdin;
  const runs = useSyncExternalStore(subscribeRuns, runsSnapshot, serverRunsSnapshot);
  const recordedRunRef = useRef(0);
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const [previewRun, setPreviewRun] = useState(0);
  const pageFrameRef = useRef<HTMLIFrameElement | null>(null);
  const [problems, setProblems] = useState<EditorProblem[]>([]);
  const [consoleLines, setConsoleLines] = useState<RunnerOutputEntry[]>([]);
  const [consolePhase, setConsolePhase] = useState<ConsolePhase>("idle");
  const [runMs, setRunMs] = useState<number | null>(null);
  const storedLive = useClientValue(() => isFree && !interview && store.get<unknown>(LIVE_KEY, false) === true, false);
  const [liveOverride, setLive] = useState<boolean | null>(null);
  const live = liveOverride ?? storedLive;
  const liveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const runStartRef = useRef(0);
  const [testResults, setTestResults] = useState<RunnerTestResult[] | null>(null);
  const alreadySolved = useClientValue(() => !isFree && progress.isExerciseSolved(exercise.id), false);
  const [justSolved, setJustSolved] = useState(false);
  const solved = alreadySolved || justSolved;
  const [hintsShown, setHintsShown] = useState(0);
  const [sawSolution, setSawSolution] = useState(false);
  const [polyglot, setPolyglot] = useState<Polyglot | null>(null);

  const reportOutcome = useEffectEvent((outcome: WorkspaceOutcome) => onOutcome?.(outcome));
  useEffect(() => {
    const results = testResults || [];
    reportOutcome({
      passed: results.filter((r) => r.ok).length,
      total: testResults?.length || exercise.tests.length,
      hintsUsed: hintsShown,
      sawSolution,
    });
  }, [testResults, hintsShown, sawSolution, exercise.tests.length]);

  const savedEditorHeight = useClientValue(() => savedHeight(), 430);
  const [editorHeightOverride, setEditorHeightOverride] = useState<number | null>(null);
  const editorHeight = editorHeightOverride ?? savedEditorHeight;

  const [soundOn, setSoundOnState] = useState(true);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<WorkspaceDialog>(null);
  const closeDialog = useCallback(() => setDialog(null), []);
  const ask = (title: string, body: React.ReactNode, label: string, run: () => void, danger = true) =>
    setDialog({ kind: "confirm", title, body, label, run, danger });
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const kick = setTimeout(() => setSoundOnState(isSoundEnabled()), 0);
    return () => clearTimeout(kick);
  }, []);

  function toggleSound() {
    const next = !soundOn;
    setSoundOnState(next);
    setSoundEnabled(next);
  }

  useEffect(() => {
    function onKeydown(e: KeyboardEvent) {
      if (e.key === "?" && !isTypingTarget(e.target)) {
        e.preventDefault();
        setShortcutsOpen((o) => !o);
        return;
      }
      if (e.key === "Escape") setShortcutsOpen((o) => (o ? false : o));
    }
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, []);

  useEffect(() => {
    function onKeydown(e: KeyboardEvent) {
      if (e.key === "Escape" && editorRef.current?.isFullscreen()) {
        editorRef.current.toggleFullscreen(false);
      }
    }
    document.addEventListener("keydown", onKeydown);
    return () => {
      document.removeEventListener("keydown", onKeydown);
      runningRef.current?.stop();
    };
  }, []);

  const langKey = `jsnotes:lang:${exercise.id}`;
  const [project, setProject] = useState<Project | null>(() =>
    isFree && !interview && typeof window !== "undefined" ? loadProject() : null
  );
  const projectRef = useRef(project);
  const projectSaveRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const activeFile = project?.files.find((f) => f.id === project.active) ?? null;

  const storedLanguage = mounted && !interview ? savedText(langKey, "javascript") : "javascript";
  const initialLanguage: LanguageKey = activeFile
    ? activeFile.lang
    : isLanguage(storedLanguage)
      ? storedLanguage
      : "javascript";
  const savedCode = mounted && !interview && !activeFile ? codeStore.load(exercise.id, initialLanguage) : null;
  const initialValue = activeFile ? activeFile.code : savedCode != null ? savedCode : exercise.starter;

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
    currentLangRef.current = lang;
    setCurrentLang(lang);
    const active = p.files.find((f) => f.id === p.active);
    if (active?.lang === lang) return;
    const existing = p.files.find((f) => f.lang === lang);
    if (existing) return activate(p, existing);
    if (lang === "html") return activate(...newPage(p.files));
    const file = makeFile(p.files, lang, undefined, lang === "css" ? "style" : "scratch");
    activate({ ...p, files: [...p.files, file] }, file);
  }

  function newPage(files: PgFile[]): [Project, PgFile] {
    const page = makeFile(files, "html", undefined, "index");
    const next = [...files, page];
    if (!next.some((f) => f.name === "style.css")) next.push(makeFile(next, "css", undefined, "style"));
    if (!next.some((f) => f.name === "script.js")) next.push(makeFile(next, "javascript", PAGE_SCRIPT, "script"));
    return [{ files: next, active: page.id }, page];
  }

  const hasPage = mounted && Boolean(project?.files.some((f) => f.lang === "html"));
  const [shareState, setShareState] = useState<ShareState>("idle");

  async function share() {
    const p = projectRef.current;
    if (!p) return;
    const url = await shareUrl(p.files.map(({ name, lang, code }) => ({ name, lang, code })));
    const state = url.length > 60_000 ? "too-big" : (await copyText(url)) ? "copied" : "failed";
    setShareState(state);
    setTimeout(() => setShareState("idle"), 2500);
  }

  useEffect(() => {
    if (!projectRef.current) return;
    async function openShared() {
      if (!hasShare(location.hash)) return;
      const shared = await readShare(location.hash);
      history.replaceState(null, "", location.pathname + location.search);
      const p = projectRef.current;
      if (!shared || !p) return;
      const files = [...p.files];
      const added = shared.map((f) => {
        const base = f.name.replace(/\.[^.]+$/, "") || "shared";
        const file = { ...makeFile(files, f.lang, f.code, base) };
        files.push(file);
        return file;
      });
      activate({ ...p, files }, added[0]);
      setConsoleLines([
        {
          kind: "system",
          text: `Opened ${added.length} shared ${added.length === 1 ? "file" : "files"} as new tabs — your own files are untouched.`,
        },
      ]);
    }
    void openShared();
    window.addEventListener("hashchange", openShared);
    return () => window.removeEventListener("hashchange", openShared);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function webPage(): PgFile | null {
    const p = projectRef.current;
    if (!p) return null;
    return pageFor(p.files, p.files.find((f) => f.id === p.active) ?? null);
  }

  function renderPreview() {
    const p = projectRef.current;
    const page = webPage();
    if (!p || !page) return false;
    runningRef.current?.stop();
    setConsoleLines([]);
    setConsolePhase("running");
    setRunMs(null);
    runStartRef.current = performance.now();
    setPreviewDoc(buildPage(p.files, page));
    setPreviewRun((n) => n + 1);
    setActiveTab("preview");
    return true;
  }

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data as { source?: string; kind?: string; text?: string } | null;
      if (!data || data.source !== PREVIEW_MESSAGE || event.source !== pageFrameRef.current?.contentWindow) return;
      if (data.kind === "ready") return markRan();
      const kind = data.kind === "warn" || data.kind === "error" || data.kind === "info" ? data.kind : "log";
      setConsoleLines((prev) => [...prev, { kind, text: String(data.text ?? "") }]);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  });

  const [closed, setClosed] = useState<PgFile[] | null>(null);
  const closedTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function rememberClosed(files: PgFile[]) {
    clearTimeout(closedTimerRef.current);
    setClosed(files.length ? files : null);
    if (files.length) closedTimerRef.current = setTimeout(() => setClosed(null), 10_000);
  }

  function reopenClosed() {
    const p = projectRef.current;
    if (!p || !closed?.length) return;
    const files = [...p.files];
    const back = closed.map((f) => {
      const file = { ...f, name: uniqueName(files, f.name.replace(/\.[^.]+$/, ""), LANGUAGES[f.lang].ext) };
      files.push(file);
      return file;
    });
    clearTimeout(closedTimerRef.current);
    setClosed(null);
    activate({ ...p, files }, back[0]);
  }

  const touched = (f: PgFile) => Boolean(f.code.trim()) && !LANG_ORDER.some((l) => starterCode(l) === f.code);

  function closeFile(id: string) {
    const p = projectRef.current!;
    const file = p.files.find((f) => f.id === id);
    if (!file || p.files.length < 2) return;
    rememberClosed([file]);
    const index = p.files.indexOf(file);
    const files = p.files.filter((f) => f.id !== id);
    if (id !== p.active) return commitProject({ ...p, files });
    activate({ ...p, files }, files[Math.min(index, files.length - 1)]);
  }

  function closeMany(ids: string[]) {
    const p = projectRef.current!;
    const closing = p.files.filter((f) => ids.includes(f.id));
    if (!closing.length) return;
    rememberClosed(closing.filter(touched));
    const kept = p.files.filter((f) => !ids.includes(f.id));
    const files = kept.length ? kept : [makeFile([], currentLangRef.current)];
    const active = files.find((f) => f.id === p.active) ?? files[0];
    activate({ ...p, files }, active);
  }

  function createFile(name: string, lang: LanguageKey) {
    const p = projectRef.current!;
    const file = { ...makeFile(p.files, lang), name };
    activate({ ...p, files: [...p.files, file] }, file);
  }

  function renameFile(id: string, name: string) {
    const p = projectRef.current!;
    const file = p.files.find((f) => f.id === id);
    const clean = name.trim().replace(/[\\/]/g, "");
    if (!file || !clean || clean === file.name || p.files.some((f) => f.id !== id && f.name === clean)) return;
    const lang = langForName(clean) ?? file.lang;
    const renamed = { ...file, name: clean, lang };
    commitProject({ ...p, files: p.files.map((f) => (f.id === id ? renamed : f)) });
    if (id === p.active && lang !== file.lang) editorRef.current?.setLanguage(lang);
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
      if (!touched(file)) return closeFile(id);
      ask(
        `Close ${file.name}?`,
        <p>Its code goes with it. You can bring it back for 10 seconds with Reopen.</p>,
        "Close file",
        () => closeFile(id)
      );
    },
    onCloseMany(ids: string[]) {
      const closing = projectRef.current?.files.filter((f) => ids.includes(f.id)) ?? [];
      const written = closing.filter(touched);
      if (!written.length) return closeMany(ids);
      ask(
        closing.length === 1 ? `Close ${closing[0].name}?` : `Close ${closing.length} files?`,
        <p>
          {written.length === 1 ? `${written[0].name} has code in it.` : `${written.length} of them have code in them.`}{" "}
          You can bring them back for 10 seconds with Reopen.
        </p>,
        closing.length === 1 ? "Close file" : "Close files",
        () => closeMany(ids)
      );
    },
    onNew() {
      setDialog({ kind: "new" });
    },
    onRename(id: string) {
      setDialog({ kind: "rename", id });
    },
  };

  function rememberCode(value: string) {
    const p = projectRef.current;
    if (!p) return false;
    const next = { ...p, files: p.files.map((f) => (f.id === p.active ? { ...f, code: value } : f)) };
    projectRef.current = next;
    clearTimeout(projectSaveRef.current);
    projectSaveRef.current = setTimeout(() => saveProject(next), 300);
    return true;
  }

  function starterIn(lang: LanguageKey, poly: Polyglot | null): string {
    if (isFree) return templatesFor(lang)[0]?.code ?? `${LANGUAGES[lang].comment} Playground — write anything.\n`;
    if (lang === "javascript" || lang === "sql") return lang === "sql" ? "" : exercise.starter;
    if (lang === "html" || lang === "css") return "";
    if (poly?.ok) return starterFor(lang, poly.signature, exercise.title);
    if (lang === "typescript") return exercise.starter;
    const c = LANGUAGES[lang].comment;
    return `${c} ${exercise.title}\n${c} ${poly ? poly.reason : "Loading…"}\n${c} Switch to JavaScript to solve it with its tests.\n`;
  }

  async function handleLanguageChange(lang: LanguageKey) {
    if (lang === "c" || lang === "cpp" || lang === "ruby" || lang === "php" || lang === "lua") warmScript(lang);
    if (projectRef.current) return openLanguage(lang);
    if (!interview) store.set(langKey, lang);
    currentLangRef.current = lang;
    setCurrentLang(lang);
    setTestResults(null);
    const saved = interview ? null : codeStore.load(exercise.id, lang);
    if (saved != null) editorRef.current?.setValue(saved);
    const needsCases = !isFree && lang !== "javascript" && lang !== "sql";
    if (!needsCases) {
      if (saved == null) editorRef.current?.setValue(starterIn(lang, null));
      return;
    }
    if (saved == null) editorRef.current?.setValue(starterIn(lang, polyglot));
    const poly = await loadPolyglot(exercise.id);
    setPolyglot(poly);
    if (currentLangRef.current === lang && saved == null) editorRef.current?.setValue(starterIn(lang, poly));
  }

  const hasTests = !isFree && exercise.tests.length > 0;
  const gradesInLanguage = polyglot?.ok === true && canGrade(currentLang, polyglot.signature);
  const showsTestButton =
    hasTests && (currentLang === "javascript" || currentLang === "typescript" || gradesInLanguage);
  const skippedHere = gradesInLanguage && polyglot?.ok ? polyglot.skipped : 0;

  function finishTests(results: RunnerTestResult[]) {
    setTestResults(results);
    if (results.length && results.every((r) => r.ok) && !isFree) {
      progress.setExerciseSolved(exercise.id, true);
      setJustSolved(true);
      playSolvedDing();
    }
  }

  useEffect(() => {
    if (consolePhase !== "ran") return;
    const lang = currentLangRef.current;
    if (["javascript", "python", "ruby", "lua", "c", "cpp"].includes(lang))
      editorRef.current?.showInline(groupByLine(consoleLines));
    const p = projectRef.current;
    const file = p?.files.find((f) => f.id === p.active);
    if (!file || !LANGUAGES[file.lang].runnable || recordedRunRef.current === runStartRef.current) return;
    recordedRunRef.current = runStartRef.current;
    const first = consoleLines.find((l) => l.kind !== "table" && l.kind !== "system");
    recordRun({
      at: Date.now(),
      file: file.name,
      lang: file.lang,
      code: file.code,
      ms: runMs,
      ok: !consoleLines.some((l) => l.kind === "error"),
      summary: first && first.kind !== "table" ? first.text.split("\n")[0].slice(0, 80) : "no output",
    });
  }, [consolePhase, consoleLines, runMs]);

  function reopenRun(run: RunRecord) {
    const p = projectRef.current;
    if (!p) return;
    const base = `${run.file.replace(/\.[^.]+$/, "")}-earlier`;
    const file = makeFile(p.files, run.lang, run.code, base);
    activate({ ...p, files: [...p.files, file] }, file);
  }

  useEffect(() => () => clearTimeout(liveTimerRef.current), []);

  function toggleLive() {
    const next = !live;
    setLive(next);
    store.set(LIVE_KEY, next);
    if (next) runCode(false);
  }

  async function debugCode() {
    const editor = editorRef.current;
    const lang = currentLangRef.current;
    if (!editor || (lang !== "javascript" && lang !== "typescript" && lang !== "python") || isComponent) return;
    runningRef.current?.stop();
    setDebugRun(null);
    setActiveTab("debug");
    setConsolePhase("running");
    let code = editor.getValue();
    if (!isFree) {
      const poly = await loadPolyglot(exercise.id);
      const first = poly.ok ? poly.tests[0]?.cases[0] : undefined;
      if (poly.ok && first && lang === "python")
        code += `\n${poly.signature.name}(*__import__("json").loads(${JSON.stringify(JSON.stringify(first.args))}))\n`;
      else if (poly.ok && first)
        code += `\n${poly.signature.name}(${first.args.map((a) => JSON.stringify(a)).join(", ")});\n`;
    }
    const output: RunnerOutputEntry[] = [];
    const finish = (trace: Trace | undefined) => {
      runningRef.current = null;
      setConsolePhase("ran");
      setConsoleLines(output.map((o) => ({ ...o, line: undefined })));
      setDebugRun({ trace: trace ?? { steps: [], truncated: false }, output });
    };
    if (lang === "python") {
      runningRef.current = runPython({
        code,
        stdin,
        trace: true,
        onConsole: (entry) => output.push(entry),
        onDone: (payload) => finish(payload.trace),
      });
      return;
    }
    let instrumented: string;
    try {
      instrumented = await instrumentCode(code, lang);
    } catch (err) {
      setConsolePhase("ran");
      setConsoleLines([
        { kind: "error", text: `Could not debug: ${err instanceof Error ? err.message : String(err)}` },
      ]);
      setActiveTab("console");
      return;
    }
    runningRef.current = runnerRun({
      code: instrumented,
      stdin,
      trace: true,
      timeout: 8000,
      onConsole: (entry) => output.push(entry),
      onDone: (payload) => finish(payload.trace),
    });
  }

  function markRan() {
    setConsolePhase("ran");
    setRunMs(Math.round(performance.now() - runStartRef.current));
  }

  function runCode(withTests: boolean) {
    const editor = editorRef.current;
    if (!editor) return;
    if (!withTests && renderPreview()) return;
    runningRef.current?.stop();

    const meta = editor.getLanguageMeta();

    editor.showInline([]);
    setConsoleLines([]);
    setConsolePhase("running");
    setRunMs(null);
    runStartRef.current = performance.now();
    setActiveTab(withTests ? "tests" : "console");
    if (withTests) setTestResults(null);

    function startRunner(code: string, tests: boolean) {
      runningRef.current = runnerRun({
        code,
        stdin: tests ? "" : stdin,
        tests: tests ? exercise.tests : [],
        timeout: 5000,
        onConsole: (entry) => setConsoleLines((prev) => [...prev, entry]),
        onDone: (payload) => {
          runningRef.current = null;
          markRan();
          if (tests) finishTests(payload.results || []);
        },
      });
    }

    if (!meta.runnable) {
      markRan();
      setConsoleLines([
        {
          kind: "system",
          text: `No ${meta.label} compiler runs in a browser, so this editor can write ${meta.label} but not run it. Run it in your own toolchain, or switch to a language marked “Runs here”.`,
        },
      ]);
      return;
    }

    if (meta.runnable === "js" && isComponent) {
      const host = previewRef.current;
      if (!host) return;
      runningRef.current = runReact({
        code: editor.getValue(),
        tests: withTests ? exercise.tests : [],
        mountApp: !withTests,
        container: host,
        timeout: 8000,
        onConsole: (entry) => setConsoleLines((prev) => [...prev, entry]),
        onDone: (payload) => {
          runningRef.current = null;
          markRan();
          if (withTests) finishTests(payload.results || []);
        },
      });
      return;
    }

    if (meta.runnable === "js") {
      startRunner(editor.getValue(), withTests);
      return;
    }

    if (
      meta.runnable === "python" ||
      meta.runnable === "ruby" ||
      meta.runnable === "php" ||
      meta.runnable === "lua" ||
      meta.runnable === "c" ||
      meta.runnable === "cpp"
    ) {
      const kind = meta.runnable;
      const grading = withTests && polyglot?.ok && canGrade(kind, polyglot.signature) ? polyglot : null;
      const rows: [number, number, Json, string?][] = [];
      const options = {
        code: grading ? withHarness(kind, editor.getValue(), grading) : editor.getValue(),
        stdin: grading ? "" : stdin,
        onConsole: (entry: RunnerOutputEntry) => {
          if (grading && entry.kind === "log" && isResultLine(entry.text)) {
            rows.push(...parseResultLine(entry.text));
            const rest = entry.text
              .split("\n")
              .filter((l) => !isResultLine(l))
              .join("\n");
            if (!rest.trim()) return;
            entry = { ...entry, text: rest };
          }
          setConsoleLines((prev) => [...prev, entry]);
        },
        onDone: () => {
          runningRef.current = null;
          markRan();
          if (grading) finishTests(gradeResults(grading, rows));
        },
      };
      runningRef.current = kind === "python" ? runPython(options) : runScript({ ...options, lang: kind });
      return;
    }

    if (meta.runnable === "sql") {
      runningRef.current = runSQL({
        code: editor.getValue(),
        onConsole: (entry) => setConsoleLines((prev) => [...prev, entry]),
        onDone: () => {
          runningRef.current = null;
          markRan();
        },
      });
      return;
    }

    setConsolePhase("compiling");
    transpileTS(editor.getValue())
      .then((jsCode) => {
        setConsoleLines([]);
        startRunner(jsCode, withTests);
      })
      .catch((err) => {
        markRan();
        setConsoleLines([{ kind: "error", text: `Compile error: ${err && err.message ? err.message : String(err)}` }]);
      });
  }

  const playground = isFree && !interview;
  const mode = playground ? "playground" : interview ? "interview" : "exercise";
  const runnable = Boolean(LANGUAGES[currentLang].runnable);
  const actions = (
    <WorkspaceActions
      playground={playground}
      interview={interview}
      isFree={isFree}
      isComponent={isComponent}
      currentLang={currentLang}
      hasSubmit={!isFree && exercise.tests.length > 0}
      showsTestButton={showsTestButton}
      live={live}
      shareState={shareState}
      soundOn={soundOn}
      editorRef={editorRef}
      ask={ask}
      onToggleLive={toggleLive}
      onShare={() => void share()}
      onRun={() => runCode(false)}
      onDebug={() => void debugCode()}
      onSubmit={() => runCode(true)}
      onToggleSound={toggleSound}
      onShortcuts={() => setShortcutsOpen(true)}
    />
  );

  return (
    <>
      <Confetti fire={justSolved} />
      <WorkspaceHeader
        interview={interview}
        playground={playground}
        exercise={exercise}
        isFree={isFree}
        chapter={chapter}
        prev={prev}
        next={next}
        solved={solved}
        currentLang={currentLang}
        menuOpen={menuOpen}
        actions={actions}
        onMenu={() => setMenuOpen(true)}
        onPickLanguage={(lang) => editorRef.current?.setLanguage(lang)}
      />

      <ShortcutHelp open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <SiteDrawer open={menuOpen} onClose={closeMenu} />
      <WorkspaceDialogs
        dialog={dialog}
        project={project}
        currentLang={currentLang}
        onClose={closeDialog}
        onCreate={createFile}
        onRename={renameFile}
      />

      <div className={styles.layout} data-mode={mode}>
        {!playground && (
          <BriefPanel
            exercise={exercise}
            isFree={isFree}
            interview={interview}
            chapter={chapter}
            askedAt={askedAt}
            solved={solved}
            testResults={testResults}
            hintsShown={hintsShown}
            onHint={() => setHintsShown((n) => nextHintCount(n, exercise.hints.length))}
            onSolution={() =>
              ask(
                "Show the solution?",
                <p>It replaces what you have written, and your version is not kept.</p>,
                "Show solution",
                () => {
                  editorRef.current?.setValue(exercise.solution!);
                  editorRef.current?.focus();
                  setSawSolution(true);
                }
              )
            }
          />
        )}

        <div
          className={styles.workbench}
          id="editor"
          tabIndex={-1}
          onFocus={(e) => {
            if (e.target === e.currentTarget) editorRef.current?.focus();
          }}
        >
          {mounted ? (
            <CodeEditor
              ref={editorRef}
              filename={isFree ? "playground" : exercise.id}
              language={initialLanguage}
              value={initialValue}
              height={editorHeight}
              onChange={(value) => {
                if (!rememberCode(value) && !interview) codeStore.save(exercise.id, value, currentLangRef.current);
                const lang = currentLangRef.current;
                if (live && (lang === "javascript" || lang === "typescript" || lang === "html" || lang === "css")) {
                  clearTimeout(liveTimerRef.current);
                  liveTimerRef.current = setTimeout(() => runCode(false), 700);
                }
              }}
              onRun={() => runCode(false)}
              onSave={() => {
                const editor = editorRef.current;
                if (!editor) return;
                if (projectRef.current) {
                  rememberCode(editor.getValue());
                  clearTimeout(projectSaveRef.current);
                  saveProject(projectRef.current);
                } else codeStore.save(exercise.id, editor.getValue(), currentLangRef.current);
                editor.flashSaved();
              }}
              onLanguageChange={handleLanguageChange}
              onProblems={setProblems}
              onShowProblems={() => setActiveTab("problems")}
              files={project?.files.map((f) => ({ id: f.id, name: f.name, active: f.id === project.active }))}
              fileActions={
                project
                  ? {
                      ...fileActions,
                      reopen: closed?.length
                        ? { label: closed.length === 1 ? closed[0].name : `${closed.length} files`, run: reopenClosed }
                        : null,
                    }
                  : undefined
              }
              languages={project ? LANG_ORDER : undefined}
              showLanguagePicker={!playground}
              toolbarStart={
                <EditorStartTools
                  onReset={() =>
                    ask(
                      "Start again?",
                      <p>Your version is thrown away and the starting code comes back.</p>,
                      "Start again",
                      () => {
                        const lang = currentLangRef.current;
                        if (!projectRef.current) codeStore.clear(exercise.id, lang);
                        editorRef.current?.setValue(starterIn(lang, polyglot));
                        editorRef.current?.focus();
                      }
                    )
                  }
                  onCopy={() => editorRef.current?.getValue() ?? ""}
                />
              }
            />
          ) : (
            <EditorSkeleton />
          )}

          {mounted && !playground && (
            <ResizeHandle
              height={editorHeight}
              onResize={(next) => {
                setEditorHeightOverride(next);
                store.set(EDITOR_HEIGHT_KEY, next);
              }}
            />
          )}

          {isComponent && (
            <section className="panel preview-panel" aria-label="Preview">
              <div className="preview-panel__bar">Preview</div>
              <div className="preview-panel__host" ref={previewRef}>
                <p className="panel__empty">Run to see your component here.</p>
              </div>
            </section>
          )}

          <OutputPanel
            lines={consoleLines}
            phase={consolePhase}
            runMs={runMs}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onClear={() => {
              setConsoleLines([]);
              setConsolePhase("cleared");
            }}
            playground={playground}
            runnable={runnable}
            hasPage={hasPage}
            previewDoc={previewDoc}
            previewRun={previewRun}
            pageFrameRef={pageFrameRef}
            debugRun={debugRun}
            problems={problems}
            runs={runs}
            stdin={stdin}
            testResults={testResults}
            skipped={skippedHere}
            next={next}
            onShowDebugLine={showDebugLine}
            onPreviewTab={() => (previewDoc ? setActiveTab("preview") : renderPreview() || setActiveTab("preview"))}
            onReveal={(p) => editorRef.current?.reveal(p.from, p.to)}
            onOpenRun={reopenRun}
            onStdin={(value) => {
              setStdin(value);
              store.set(STDIN_KEY, value);
            }}
          />
        </div>
      </div>
    </>
  );
}
