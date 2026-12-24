import type { RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import { useDebugRun } from "@/components/practice/useDebugRun";
import { useExerciseDraft } from "@/components/practice/useExerciseDraft";
import { useOutcome } from "@/components/practice/useOutcome";
import { usePagePreview } from "@/components/practice/usePagePreview";
import { usePlaygroundProject } from "@/components/practice/usePlaygroundProject";
import { useRunner } from "@/components/practice/useRunner";
import { useRunOutput } from "@/components/practice/useRunOutput";
import type { useCurrentLanguage } from "@/components/practice/useWorkspacePrefs";
import type { useWorkspaceDialogs } from "@/components/practice/WorkspaceDialogs";
import type { WorkspaceOutcome } from "@/lib/practice/results";
import type { PracticeExercise } from "@/lib/practiceFree";

export function useWorkspaceRun({
  exercise,
  isFree,
  interview,
  playground,
  isComponent,
  mounted,
  stdin,
  editorRef,
  previewRef,
  language: { currentLangRef, setLanguage },
  dialogs: { ask, openNewFile, openRename },
  onOutcome,
}: {
  exercise: PracticeExercise;
  isFree: boolean;
  interview: boolean;
  playground: boolean;
  isComponent: boolean;
  mounted: boolean;
  stdin: string;
  editorRef: RefObject<CodeEditorHandle | null>;
  previewRef: RefObject<HTMLDivElement | null>;
  language: ReturnType<typeof useCurrentLanguage>;
  dialogs: ReturnType<typeof useWorkspaceDialogs>;
  onOutcome?: (outcome: WorkspaceOutcome) => void;
}) {
  const output = useRunOutput({ editorRef, currentLangRef });
  const project = usePlaygroundProject({
    enabled: playground,
    editorRef,
    currentLangRef,
    setLanguage,
    ask,
    onNewFile: openNewFile,
    onRenameFile: openRename,
    output,
  });
  const preview = usePagePreview(output, project.projectRef);
  const { debugRun, debugCode } = useDebugRun({
    editorRef,
    currentLangRef,
    output,
    exerciseId: exercise.id,
    isFree,
    isComponent,
    stdin,
  });
  const draft = useExerciseDraft({
    exercise,
    isFree,
    interview,
    mounted,
    activeFile: project.activeFile,
    editorRef,
    currentLangRef,
    setLanguage,
    hasProject: () => Boolean(project.projectRef.current),
    openLanguage: project.openLanguage,
    rememberCode: project.rememberCode,
    saveNow: project.saveNow,
    clearResults: () => output.setTestResults(null),
  });
  const { justSolved, runCode } = useRunner({
    editorRef,
    previewRef,
    output,
    renderPreview: preview.renderPreview,
    exercise,
    isFree,
    isComponent,
    stdin,
    polyglot: draft.polyglot,
  });
  const outcome = useOutcome({
    testResults: output.testResults,
    testCount: exercise.tests.length,
    hintCount: exercise.hints.length,
    onOutcome,
  });
  return { output, project, preview, debugRun, debugCode, draft, justSolved, runCode, outcome };
}
