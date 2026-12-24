"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { BriefPanel } from "@/components/practice/BriefPanel";
import { CodeEditor, type CodeEditorHandle } from "@/components/practice/CodeEditor";
import { Confetti } from "@/components/practice/Confetti";
import { EditorStartTools } from "@/components/practice/EditorStartTools";
import { EditorSkeleton } from "@/components/practice/EditorSkeleton";
import { OutputPanel } from "@/components/practice/OutputPanel";
import { ResizeHandle } from "@/components/practice/ResizeHandle";
import { ShortcutHelp } from "@/components/practice/ShortcutHelp";
import {
  useCurrentLanguage,
  useEditorHeight,
  useLiveRun,
  useShortcutKeys,
  useSolvedSound,
  useStdin,
} from "@/components/practice/useWorkspacePrefs";
import { useWorkspaceRun } from "@/components/practice/useWorkspaceRun";
import { WorkspaceActions } from "@/components/practice/WorkspaceActions";
import { WorkspaceDialogs, useWorkspaceDialogs } from "@/components/practice/WorkspaceDialogs";
import { WorkspaceHeader } from "@/components/practice/WorkspaceHeader";
import { SiteDrawer } from "@/components/SiteDrawerShell";
import { LANG_ORDER, LANGUAGES } from "@/lib/codeLanguages";
import type { EditorProblem } from "@/lib/editor/tools";
import { useClientValue, useMounted } from "@/lib/hooks";
import { showsSubmit, skippedIn } from "@/lib/practice/languages";
import type { WorkspaceOutcome } from "@/lib/practice/results";
import type { PracticeExercise } from "@/lib/practiceFree";
import type { ChapterLink, NeighbourLink } from "@/lib/practiceLinks";
import { runsSnapshot, serverRunsSnapshot, subscribeRuns } from "@/lib/runHistory";
import { progress } from "@/lib/storage";
import styles from "./workbench.module.css";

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
  const previewRef = useRef<HTMLDivElement | null>(null);
  const isComponent = exercise.kind === "component";
  const playground = isFree && !interview;
  const mode = playground ? "playground" : interview ? "interview" : "exercise";
  const hasTests = !isFree && exercise.tests.length > 0;

  const mounted = useMounted();
  const language = useCurrentLanguage();
  const { currentLang, currentLangRef } = language;
  const dialogs = useWorkspaceDialogs();
  const { dialog, closeDialog, ask } = dialogs;
  const { soundOn, toggleSound } = useSolvedSound();
  const { shortcutsOpen, setShortcutsOpen } = useShortcutKeys(editorRef);
  const { editorHeight, resize } = useEditorHeight();
  const { stdin, changeStdin } = useStdin(playground);
  const { live, toggleLive, scheduleLive } = useLiveRun(playground);
  const runs = useSyncExternalStore(subscribeRuns, runsSnapshot, serverRunsSnapshot);
  const [problems, setProblems] = useState<EditorProblem[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const showDebugLine = useCallback((line: number | null) => editorRef.current?.showDebugLine(line), []);

  const { output, project, preview, debugRun, debugCode, draft, justSolved, runCode, outcome } = useWorkspaceRun({
    exercise,
    isFree,
    interview,
    playground,
    isComponent,
    mounted,
    stdin,
    editorRef,
    previewRef,
    language,
    dialogs,
    onOutcome,
  });
  const { testResults } = output;
  const alreadySolved = useClientValue(() => !isFree && progress.isExerciseSolved(exercise.id), false);
  const solved = alreadySolved || justSolved;
  const hasPage = mounted && Boolean(project.project?.files.some((f) => f.lang === "html"));

  const actions = (
    <WorkspaceActions
      playground={playground}
      interview={interview}
      isFree={isFree}
      isComponent={isComponent}
      currentLang={currentLang}
      hasSubmit={hasTests}
      showsTestButton={showsSubmit(currentLang, hasTests, draft.polyglot)}
      live={live}
      shareState={project.shareState}
      soundOn={soundOn}
      editorRef={editorRef}
      ask={ask}
      onToggleLive={() => toggleLive(() => runCode(false))}
      onShare={() => void project.share()}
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
        project={project.project}
        currentLang={currentLang}
        onClose={closeDialog}
        onCreate={project.createFile}
        onRename={project.renameFile}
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
            hintsShown={outcome.hintsShown}
            onHint={outcome.revealHint}
            onSolution={() =>
              ask(
                "Show the solution?",
                <p>It replaces what you have written, and your version is not kept.</p>,
                "Show solution",
                () => {
                  editorRef.current?.setValue(exercise.solution!);
                  editorRef.current?.focus();
                  outcome.markSawSolution();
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
              language={draft.initialLanguage}
              value={draft.initialValue}
              height={editorHeight}
              onChange={(value) => {
                draft.keepDraft(value);
                scheduleLive(currentLangRef.current, () => runCode(false));
              }}
              onRun={() => runCode(false)}
              onSave={draft.saveDraft}
              onLanguageChange={draft.changeLanguage}
              onProblems={setProblems}
              onShowProblems={() => output.setActiveTab("problems")}
              files={project.editorFiles}
              fileActions={project.editorFileActions}
              languages={project.project ? LANG_ORDER : undefined}
              showLanguagePicker={!playground}
              toolbarStart={
                <EditorStartTools
                  onReset={() =>
                    ask(
                      "Start again?",
                      <p>Your version is thrown away and the starting code comes back.</p>,
                      "Start again",
                      draft.startAgain
                    )
                  }
                  onCopy={() => editorRef.current?.getValue() ?? ""}
                />
              }
            />
          ) : (
            <EditorSkeleton />
          )}

          {mounted && !playground && <ResizeHandle height={editorHeight} onResize={resize} />}

          {isComponent && (
            <section className="panel preview-panel" aria-label="Preview">
              <div className="preview-panel__bar">Preview</div>
              <div className="preview-panel__host" ref={previewRef}>
                <p className="panel__empty">Run to see your component here.</p>
              </div>
            </section>
          )}

          <OutputPanel
            lines={output.lines}
            phase={output.phase}
            runMs={output.runMs}
            activeTab={output.activeTab}
            onSelectTab={output.setActiveTab}
            onClear={output.clear}
            playground={playground}
            runnable={Boolean(LANGUAGES[currentLang].runnable)}
            hasPage={hasPage}
            previewDoc={preview.previewDoc}
            previewRun={preview.previewRun}
            pageFrameRef={preview.pageFrameRef}
            debugRun={debugRun}
            problems={problems}
            runs={runs}
            stdin={stdin}
            testResults={testResults}
            skipped={skippedIn(currentLang, draft.polyglot)}
            next={next}
            onShowDebugLine={showDebugLine}
            onPreviewTab={() =>
              preview.previewDoc
                ? output.setActiveTab("preview")
                : preview.renderPreview() || output.setActiveTab("preview")
            }
            onReveal={(p) => editorRef.current?.reveal(p.from, p.to)}
            onOpenRun={project.reopenRun}
            onStdin={changeStdin}
          />
        </div>
      </div>
    </>
  );
}
