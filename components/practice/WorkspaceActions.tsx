import type { ReactNode, RefObject } from "react";
import type { CodeEditorHandle } from "@/components/practice/CodeEditor";
import { TopIcon } from "@/components/practice/TopIcon";
import { Dropdown } from "@/components/ui/select";
import type { LanguageKey } from "@/lib/codeLanguages";
import { templatesFor } from "@/lib/playgroundTemplates";
import { canDebug, runsLive } from "@/lib/practice/languages";
import { shareLabel, type ShareState } from "@/lib/practice/projectOps";
import styles from "./workbench.module.css";

type Ask = (title: string, body: ReactNode, label: string, run: () => void) => void;

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {on ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
    </svg>
  );
}

function KeysIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10" />
    </svg>
  );
}

function TemplatePicker({
  lang,
  editorRef,
  ask,
}: {
  lang: LanguageKey;
  editorRef: RefObject<CodeEditorHandle | null>;
  ask: Ask;
}) {
  const templates = templatesFor(lang);
  if (templates.length <= 1) return null;

  function loadTemplate(name: string) {
    const t = templates.find((x) => x.name === name);
    const editor = editorRef.current;
    if (!t || !editor) return;
    const current = editor.getValue();
    const untouched = !current.trim() || templates.some((x) => x.code === current);
    const load = () => {
      editor.setValue(t.code);
      editor.focus();
    };
    if (untouched) return load();
    ask(`Load “${t.name}”?`, <p>It replaces what is in the editor now.</p>, "Replace code", load);
  }

  return (
    <span className={styles.examples}>
      <Dropdown
        items={templates.map((t) => ({ value: t.name, label: t.name }))}
        value=""
        placeholder="Examples"
        onChange={loadTemplate}
        ariaLabel="Load an example"
        compact
      />
    </span>
  );
}

export function WorkspaceActions({
  playground,
  interview,
  isFree,
  isComponent,
  currentLang,
  hasSubmit,
  showsTestButton,
  live,
  shareState,
  soundOn,
  editorRef,
  ask,
  onToggleLive,
  onShare,
  onRun,
  onDebug,
  onSubmit,
  onToggleSound,
  onShortcuts,
}: {
  playground: boolean;
  interview: boolean;
  isFree: boolean;
  isComponent: boolean;
  currentLang: LanguageKey;
  hasSubmit: boolean;
  showsTestButton: boolean;
  live: boolean;
  shareState: ShareState;
  soundOn: boolean;
  editorRef: RefObject<CodeEditorHandle | null>;
  ask: Ask;
  onToggleLive: () => void;
  onShare: () => void;
  onRun: () => void;
  onDebug: () => void;
  onSubmit: () => void;
  onToggleSound: () => void;
  onShortcuts: () => void;
}) {
  const soundLabel = soundOn ? "Mute the solved sound" : "Unmute the solved sound";
  return (
    <>
      {playground && runsLive(currentLang) && (
        <button
          type="button"
          className={styles.tool}
          aria-label="Live"
          aria-pressed={live}
          data-tip="Run as you type"
          onClick={onToggleLive}
        >
          <TopIcon name="live" size={16} /> <span className={styles.toolLabel}>Live</span>
        </button>
      )}
      {playground && (
        <button
          type="button"
          className={styles.tool}
          data-tip="Copy a link to these files"
          aria-label={shareState === "copied" ? "Link copied" : "Share a link to these files"}
          onClick={onShare}
        >
          <TopIcon name="link" size={16} />{" "}
          <span className={shareState === "idle" ? styles.toolLabel : undefined}>{shareLabel(shareState)}</span>
        </button>
      )}
      {playground && <TemplatePicker lang={currentLang} editorRef={editorRef} ask={ask} />}
      <button
        className={styles.run}
        type="button"
        title="Run the code (⌘/Ctrl + Enter)"
        aria-label="Run the code"
        onClick={onRun}
      >
        <span aria-hidden="true">▶</span> Run
      </button>
      {canDebug(currentLang) && !isComponent && !interview && (
        <button
          className={styles.tool}
          type="button"
          aria-label="Debug"
          data-tip={isFree ? "Step through line by line" : "Step through on the first test"}
          onClick={onDebug}
        >
          <TopIcon name="debug" size={16} /> <span className={styles.toolLabel}>Debug</span>
        </button>
      )}
      {hasSubmit && (
        <button
          className={styles.submit}
          type="button"
          style={{ display: showsTestButton ? undefined : "none" }}
          title="Submit — run every test"
          aria-label="Submit"
          onClick={onSubmit}
        >
          <span aria-hidden="true">☁</span> Submit
        </button>
      )}
      {!playground && (
        <>
          <button
            className={styles.icon}
            type="button"
            data-tip={soundLabel}
            aria-label={soundLabel}
            aria-pressed={!soundOn}
            onClick={onToggleSound}
          >
            <SoundIcon on={soundOn} />
          </button>
          <button
            className={`${styles.icon} ${styles.keys}`}
            type="button"
            data-tip="Keyboard shortcuts — ?"
            aria-label="Keyboard shortcuts"
            onClick={onShortcuts}
          >
            <KeysIcon />
          </button>
        </>
      )}
    </>
  );
}
