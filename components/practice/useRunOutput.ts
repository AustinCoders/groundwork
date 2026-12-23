import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import type { LanguageKey } from "@/lib/codeLanguages";
import { groupByLine } from "@/lib/editor/inline";
import type { ConsolePhase, OutputTab } from "@/lib/practice/consoleOutput";
import { showsInlineResults } from "@/lib/practice/languages";
import type { RunnerOutputEntry, RunnerTestResult } from "@/lib/runner";

export interface RunHandle {
  stop: () => void;
}

export function useRunOutput({
  editorRef,
  currentLangRef,
}: {
  editorRef: RefObject<CodeEditorHandle | null>;
  currentLangRef: RefObject<LanguageKey>;
}) {
  const runningRef = useRef<RunHandle | null>(null);
  const runStartRef = useRef(0);
  const recordedRunRef = useRef(0);
  const [lines, setLines] = useState<RunnerOutputEntry[]>([]);
  const [phase, setPhase] = useState<ConsolePhase>("idle");
  const [runMs, setRunMs] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<OutputTab>("console");
  const [testResults, setTestResults] = useState<RunnerTestResult[] | null>(null);

  const append = useCallback((entry: RunnerOutputEntry) => setLines((prev) => [...prev, entry]), []);

  useEffect(() => () => runningRef.current?.stop(), []);

  useEffect(() => {
    if (phase !== "ran") return;
    if (showsInlineResults(currentLangRef.current)) editorRef.current?.showInline(groupByLine(lines));
  }, [phase, lines, runMs, currentLangRef, editorRef]);

  const claimRun = useCallback(() => {
    if (recordedRunRef.current === runStartRef.current) return false;
    recordedRunRef.current = runStartRef.current;
    return true;
  }, []);

  function stop() {
    runningRef.current?.stop();
  }

  function track(handle: RunHandle) {
    runningRef.current = handle;
  }

  function release() {
    runningRef.current = null;
  }

  function begin() {
    setLines([]);
    setPhase("running");
    setRunMs(null);
    runStartRef.current = performance.now();
  }

  function markRan() {
    setPhase("ran");
    setRunMs(Math.round(performance.now() - runStartRef.current));
  }

  function clear() {
    setLines([]);
    setPhase("cleared");
  }

  return {
    lines,
    setLines,
    append,
    phase,
    setPhase,
    runMs,
    activeTab,
    setActiveTab,
    testResults,
    setTestResults,
    claimRun,
    stop,
    track,
    release,
    begin,
    markRan,
    clear,
  };
}

export type RunOutput = ReturnType<typeof useRunOutput>;
