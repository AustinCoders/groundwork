import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import type { LanguageKey } from "@/lib/codeLanguages";
import { useClientValue } from "@/lib/hooks";
import { runsLive } from "@/lib/practice/languages";
import {
  DEFAULT_EDITOR_HEIGHT,
  EDITOR_HEIGHT_KEY,
  LIVE_KEY,
  savedHeight,
  savedLive,
  savedText,
  STDIN_KEY,
} from "@/lib/practice/workspaceStore";
import { isSoundEnabled, setSoundEnabled } from "@/lib/sound";
import { store } from "@/lib/storage";

const LIVE_DELAY_MS = 700;

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.isContentEditable ||
    Boolean(target.closest(".cm-editor"))
  );
}

export function useCurrentLanguage() {
  const [currentLang, setCurrentLang] = useState<LanguageKey>("javascript");
  const currentLangRef = useRef<LanguageKey>("javascript");
  const setLanguage = useCallback((lang: LanguageKey) => {
    currentLangRef.current = lang;
    setCurrentLang(lang);
  }, []);
  return { currentLang, currentLangRef, setLanguage };
}

export function useSolvedSound() {
  const [soundOn, setSoundOnState] = useState(true);

  useEffect(() => {
    const kick = setTimeout(() => setSoundOnState(isSoundEnabled()), 0);
    return () => clearTimeout(kick);
  }, []);

  function toggleSound() {
    const next = !soundOn;
    setSoundOnState(next);
    setSoundEnabled(next);
  }

  return { soundOn, toggleSound };
}

export function useShortcutKeys(editorRef: RefObject<CodeEditorHandle | null>) {
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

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
    return () => document.removeEventListener("keydown", onKeydown);
  }, [editorRef]);

  return { shortcutsOpen, setShortcutsOpen };
}

export function useEditorHeight() {
  const saved = useClientValue(() => savedHeight(), DEFAULT_EDITOR_HEIGHT);
  const [override, setOverride] = useState<number | null>(null);

  function resize(next: number) {
    setOverride(next);
    store.set(EDITOR_HEIGHT_KEY, next);
  }

  return { editorHeight: override ?? saved, resize };
}

export function useStdin(enabled: boolean) {
  const stored = useClientValue(() => (enabled ? savedText(STDIN_KEY) : ""), "");
  const [override, setOverride] = useState<string | null>(null);

  function changeStdin(value: string) {
    setOverride(value);
    store.set(STDIN_KEY, value);
  }

  return { stdin: override ?? stored, changeStdin };
}

export function useLiveRun(enabled: boolean) {
  const stored = useClientValue(() => enabled && savedLive(), false);
  const [override, setOverride] = useState<boolean | null>(null);
  const live = override ?? stored;
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function toggleLive(run: () => void) {
    const next = !live;
    setOverride(next);
    store.set(LIVE_KEY, next);
    if (next) run();
  }

  function scheduleLive(lang: LanguageKey, run: () => void) {
    if (!live || !runsLive(lang)) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(run, LIVE_DELAY_MS);
  }

  return { live, toggleLive, scheduleLive };
}
