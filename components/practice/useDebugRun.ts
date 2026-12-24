import { useState, type RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import type { RunOutput } from "@/components/practice/useRunOutput";
import type { LanguageKey } from "@/lib/codeLanguages";
import type { Trace } from "@/lib/debug/view";
import { instrumentCode } from "@/lib/editor/tools";
import { errorText, type DebugRun } from "@/lib/practice/consoleOutput";
import { canDebug, withFirstCaseCall } from "@/lib/practice/languages";
import { loadPolyglot } from "@/lib/practice/polyglotCases";
import { runPython } from "@/lib/pythonRunner";
import { run as runnerRun, type RunnerOutputEntry } from "@/lib/runner";

const DEBUG_TIMEOUT_MS = 8000;

export function useDebugRun({
  editorRef,
  currentLangRef,
  output,
  exerciseId,
  isFree,
  isComponent,
  stdin,
}: {
  editorRef: RefObject<CodeEditorHandle | null>;
  currentLangRef: RefObject<LanguageKey>;
  output: RunOutput;
  exerciseId: string;
  isFree: boolean;
  isComponent: boolean;
  stdin: string;
}) {
  const [debugRun, setDebugRun] = useState<DebugRun | null>(null);

  async function debugCode() {
    const editor = editorRef.current;
    const lang = currentLangRef.current;
    if (!editor || !canDebug(lang) || isComponent) return;
    output.stop();
    setDebugRun(null);
    output.setActiveTab("debug");
    output.setPhase("running");
    let code = editor.getValue();
    if (!isFree) code = withFirstCaseCall(code, lang, await loadPolyglot(exerciseId));
    const entries: RunnerOutputEntry[] = [];
    const finish = (trace: Trace | undefined) => {
      output.release();
      output.setPhase("ran");
      output.setLines(entries.map((o) => ({ ...o, line: undefined })));
      setDebugRun({ trace: trace ?? { steps: [], truncated: false }, output: entries });
    };
    if (lang === "python") {
      output.track(
        runPython({
          code,
          stdin,
          trace: true,
          onConsole: (entry) => entries.push(entry),
          onDone: (payload) => finish(payload.trace),
        })
      );
      return;
    }
    let instrumented: string;
    try {
      instrumented = await instrumentCode(code, lang);
    } catch (err) {
      output.setPhase("ran");
      output.setLines([{ kind: "error", text: `Could not debug: ${errorText(err)}` }]);
      output.setActiveTab("console");
      return;
    }
    output.track(
      runnerRun({
        code: instrumented,
        stdin,
        trace: true,
        timeout: DEBUG_TIMEOUT_MS,
        onConsole: (entry) => entries.push(entry),
        onDone: (payload) => finish(payload.trace),
      })
    );
  }

  return { debugRun, debugCode };
}
