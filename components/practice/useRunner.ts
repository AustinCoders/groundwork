import { useState, type RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import type { RunOutput } from "@/components/practice/useRunOutput";
import type { ExerciseTest } from "@/content/types";
import { canGrade, gradeResults, withHarness } from "@/lib/polyglot/grade";
import type { Polyglot } from "@/lib/polyglot/types";
import { compileErrorText, notRunnableNote, takeCaseRows, type CaseRow } from "@/lib/practice/consoleOutput";
import { isHarnessKind } from "@/lib/practice/languages";
import { solvedBy } from "@/lib/practice/results";
import { runPython } from "@/lib/pythonRunner";
import { runReact } from "@/lib/reactRunner";
import { run as runnerRun, transpileTS, type RunnerOutputEntry, type RunnerTestResult } from "@/lib/runner";
import { runScript } from "@/lib/scriptRunner";
import { playSolvedDing } from "@/lib/sound";
import { runSQL } from "@/lib/sqlRunner";
import { progress } from "@/lib/storage";

const RUN_TIMEOUT_MS = 5000;
const COMPONENT_TIMEOUT_MS = 8000;

export function useRunner({
  editorRef,
  previewRef,
  output,
  renderPreview,
  exercise,
  isFree,
  isComponent,
  stdin,
  polyglot,
}: {
  editorRef: RefObject<CodeEditorHandle | null>;
  previewRef: RefObject<HTMLDivElement | null>;
  output: RunOutput;
  renderPreview: () => boolean;
  exercise: { id: string; tests: ExerciseTest[] };
  isFree: boolean;
  isComponent: boolean;
  stdin: string;
  polyglot: Polyglot | null;
}) {
  const [justSolved, setJustSolved] = useState(false);

  function finishTests(results: RunnerTestResult[]) {
    output.setTestResults(results);
    if (solvedBy(results) && !isFree) {
      progress.setExerciseSolved(exercise.id, true);
      setJustSolved(true);
      playSolvedDing();
    }
  }

  function startRunner(code: string, tests: boolean) {
    output.track(
      runnerRun({
        code,
        stdin: tests ? "" : stdin,
        tests: tests ? exercise.tests : [],
        timeout: RUN_TIMEOUT_MS,
        onConsole: output.append,
        onDone: (payload) => {
          output.release();
          output.markRan();
          if (tests) finishTests(payload.results || []);
        },
      })
    );
  }

  function startHarness(kind: Parameters<typeof withHarness>[0], code: string, withTests: boolean) {
    const grading = withTests && polyglot?.ok && canGrade(kind, polyglot.signature) ? polyglot : null;
    const rows: CaseRow[] = [];
    const options = {
      code: grading ? withHarness(kind, code, grading) : code,
      stdin: grading ? "" : stdin,
      onConsole: (entry: RunnerOutputEntry) => {
        if (!grading) return output.append(entry);
        const taken = takeCaseRows(entry);
        rows.push(...taken.rows);
        if (taken.entry) output.append(taken.entry);
      },
      onDone: () => {
        output.release();
        output.markRan();
        if (grading) finishTests(gradeResults(grading, rows));
      },
    };
    output.track(kind === "python" ? runPython(options) : runScript({ ...options, lang: kind }));
  }

  function runCode(withTests: boolean) {
    const editor = editorRef.current;
    if (!editor) return;
    if (!withTests && renderPreview()) return;
    output.stop();

    const meta = editor.getLanguageMeta();

    editor.showInline([]);
    output.begin();
    output.setActiveTab(withTests ? "tests" : "console");
    if (withTests) output.setTestResults(null);

    if (!meta.runnable) {
      output.markRan();
      output.setLines([notRunnableNote(meta.label)]);
      return;
    }

    if (meta.runnable === "js" && isComponent) {
      const host = previewRef.current;
      if (!host) return;
      output.track(
        runReact({
          code: editor.getValue(),
          tests: withTests ? exercise.tests : [],
          mountApp: !withTests,
          container: host,
          timeout: COMPONENT_TIMEOUT_MS,
          onConsole: output.append,
          onDone: (payload) => {
            output.release();
            output.markRan();
            if (withTests) finishTests(payload.results || []);
          },
        })
      );
      return;
    }

    if (meta.runnable === "js") return startRunner(editor.getValue(), withTests);

    if (isHarnessKind(meta.runnable)) return startHarness(meta.runnable, editor.getValue(), withTests);

    if (meta.runnable === "sql") {
      output.track(
        runSQL({
          code: editor.getValue(),
          onConsole: output.append,
          onDone: () => {
            output.release();
            output.markRan();
          },
        })
      );
      return;
    }

    output.setPhase("compiling");
    transpileTS(editor.getValue())
      .then((jsCode) => {
        output.setLines([]);
        startRunner(jsCode, withTests);
      })
      .catch((err) => {
        output.markRan();
        output.setLines([{ kind: "error", text: compileErrorText(err) }]);
      });
  }

  return { justSolved, runCode };
}
