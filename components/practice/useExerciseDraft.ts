import { useState, type RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import { isLanguage, type LanguageKey } from "@/lib/codeLanguages";
import type { PgFile } from "@/lib/playgroundProject";
import type { Polyglot } from "@/lib/polyglot/types";
import type { PracticeExercise } from "@/lib/practiceFree";
import { needsCases, needsWarmUp, starterIn } from "@/lib/practice/languages";
import { loadPolyglot } from "@/lib/practice/polyglotCases";
import { languageKey, savedText } from "@/lib/practice/workspaceStore";
import { warmScript } from "@/lib/scriptRunner";
import { code as codeStore, store } from "@/lib/storage";

export function useExerciseDraft({
  exercise,
  isFree,
  interview,
  mounted,
  activeFile,
  editorRef,
  currentLangRef,
  setLanguage,
  hasProject,
  openLanguage,
  rememberCode,
  saveNow,
  clearResults,
}: {
  exercise: PracticeExercise;
  isFree: boolean;
  interview: boolean;
  mounted: boolean;
  activeFile: PgFile | null;
  editorRef: RefObject<CodeEditorHandle | null>;
  currentLangRef: RefObject<LanguageKey>;
  setLanguage: (lang: LanguageKey) => void;
  hasProject: () => boolean;
  openLanguage: (lang: LanguageKey) => void;
  rememberCode: (value: string) => boolean;
  saveNow: (value: string) => boolean;
  clearResults: () => void;
}) {
  const [polyglot, setPolyglot] = useState<Polyglot | null>(null);
  const langKey = languageKey(exercise.id);
  const source = { isFree, title: exercise.title, starter: exercise.starter };

  const storedLanguage = mounted && !interview ? savedText(langKey, "javascript") : "javascript";
  const initialLanguage: LanguageKey = activeFile
    ? activeFile.lang
    : isLanguage(storedLanguage)
      ? storedLanguage
      : "javascript";
  const savedCode = mounted && !interview && !activeFile ? codeStore.load(exercise.id, initialLanguage) : null;
  const initialValue = activeFile ? activeFile.code : savedCode != null ? savedCode : exercise.starter;

  async function changeLanguage(lang: LanguageKey) {
    if (needsWarmUp(lang)) warmScript(lang);
    if (hasProject()) return openLanguage(lang);
    if (!interview) store.set(langKey, lang);
    setLanguage(lang);
    clearResults();
    const saved = interview ? null : codeStore.load(exercise.id, lang);
    if (saved != null) editorRef.current?.setValue(saved);
    if (!needsCases(lang, isFree)) {
      if (saved == null) editorRef.current?.setValue(starterIn(lang, null, source));
      return;
    }
    if (saved == null) editorRef.current?.setValue(starterIn(lang, polyglot, source));
    const poly = await loadPolyglot(exercise.id);
    setPolyglot(poly);
    if (currentLangRef.current === lang && saved == null) editorRef.current?.setValue(starterIn(lang, poly, source));
  }

  function keepDraft(value: string) {
    if (!rememberCode(value) && !interview) codeStore.save(exercise.id, value, currentLangRef.current);
  }

  function saveDraft() {
    const editor = editorRef.current;
    if (!editor) return;
    if (!saveNow(editor.getValue())) codeStore.save(exercise.id, editor.getValue(), currentLangRef.current);
    editor.flashSaved();
  }

  function startAgain() {
    const lang = currentLangRef.current;
    if (!hasProject()) codeStore.clear(exercise.id, lang);
    editorRef.current?.setValue(starterIn(lang, polyglot, source));
    editorRef.current?.focus();
  }

  return { polyglot, initialLanguage, initialValue, changeLanguage, keepDraft, saveDraft, startAgain };
}
