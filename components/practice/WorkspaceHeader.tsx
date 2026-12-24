import Link from "next/link";
import type { ReactNode } from "react";
import { FrameHeader } from "@/components/frame/FrameHeader";
import { TopIcon } from "@/components/practice/TopIcon";
import { Dropdown } from "@/components/ui/select";
import { LANG_ORDER, LANGUAGES, type LanguageKey } from "@/lib/codeLanguages";
import { QUICK_LANGS } from "@/lib/practice/languages";
import type { PracticeExercise } from "@/lib/practiceFree";
import type { ChapterLink, NeighbourLink } from "@/lib/practiceLinks";
import { problemHref } from "@/lib/problemHref";
import styles from "./workbench.module.css";

function NeighbourIcon({ link, dir }: { link: NeighbourLink | null; dir: "prev" | "next" }) {
  if (!link)
    return (
      <span className={`${styles.icon} ${styles.off}`} aria-hidden="true">
        <TopIcon name={dir} />
      </span>
    );
  const word = dir === "prev" ? "Previous" : "Next";
  return (
    <Link
      className={styles.icon}
      href={problemHref(link.id)}
      data-tip={`${word}: ${link.title}`}
      aria-label={`${word} problem: ${link.title}`}
    >
      <TopIcon name={dir} />
    </Link>
  );
}

function ExerciseNav({
  exercise,
  isFree,
  prev,
  next,
  solved,
}: {
  exercise: PracticeExercise;
  isFree: boolean;
  prev: NeighbourLink | null;
  next: NeighbourLink | null;
  solved: boolean;
}) {
  return (
    <>
      <span className={styles.nav}>
        <Link className={styles.icon} href="/problems" data-tip="All problems" aria-label="Problem list">
          <TopIcon name="list" />
        </Link>
        <NeighbourIcon link={isFree ? null : prev} dir="prev" />
        <NeighbourIcon link={isFree ? null : next} dir="next" />
      </span>
      <span className={styles.title}>
        <span className={styles.titleText}>{exercise.title}</span>
        <span className={styles.level} data-level={exercise.level}>
          {exercise.level}
        </span>
        {solved && <span className={styles.solvedChip}>solved ✓</span>}
      </span>
    </>
  );
}

function PlaygroundLanguages({
  currentLang,
  onPick,
}: {
  currentLang: LanguageKey;
  onPick: (lang: LanguageKey) => void;
}) {
  return (
    <>
      <h1 className={styles.pgTitle}>
        <span className={styles.pgMark} aria-hidden="true">
          ✎
        </span>
        <span className={styles.pgName}>Playground</span>
      </h1>
      <div className={styles.langs} role="group" aria-label="Quick language">
        <span className={styles.langsScroll}>
          {QUICK_LANGS.map((key) => (
            <button
              key={key}
              type="button"
              className={styles.lang}
              aria-pressed={currentLang === key}
              onClick={() => onPick(key)}
            >
              {LANGUAGES[key].label}
            </button>
          ))}
        </span>
        <span className={`${styles.more}${QUICK_LANGS.includes(currentLang) ? "" : ` ${styles.moreCurrent}`}`}>
          <Dropdown
            items={LANG_ORDER.map((key) => ({
              value: key,
              label: LANGUAGES[key].label,
              short: QUICK_LANGS.includes(key) ? "More" : LANGUAGES[key].label,
              group: LANGUAGES[key].runnable ? "Runs here" : "Write only",
            }))}
            value={currentLang}
            placeholder="More"
            onChange={(key) => onPick(key as LanguageKey)}
            ariaLabel="Language"
            columns={4}
            compact
          />
        </span>
      </div>
    </>
  );
}

export function WorkspaceHeader({
  interview,
  playground,
  exercise,
  isFree,
  chapter,
  prev,
  next,
  solved,
  currentLang,
  menuOpen,
  actions,
  onMenu,
  onPickLanguage,
}: {
  interview: boolean;
  playground: boolean;
  exercise: PracticeExercise;
  isFree: boolean;
  chapter: ChapterLink | null;
  prev: NeighbourLink | null;
  next: NeighbourLink | null;
  solved: boolean;
  currentLang: LanguageKey;
  menuOpen: boolean;
  actions: ReactNode;
  onMenu: () => void;
  onPickLanguage: (lang: LanguageKey) => void;
}) {
  if (interview)
    return (
      <div className={styles.strip}>
        <div className={styles.stripActions}>{actions}</div>
      </div>
    );
  return (
    <FrameHeader
      tool={playground ? "playground" : "exercise"}
      back={
        playground
          ? { href: "/", label: "Home" }
          : chapter
            ? { href: chapter.href, label: `Back to ${chapter.short}` }
            : { href: "/problems", label: "All problems" }
      }
      onMenu={onMenu}
      menuOpen={menuOpen}
      middle={
        playground ? (
          <PlaygroundLanguages currentLang={currentLang} onPick={onPickLanguage} />
        ) : (
          <ExerciseNav exercise={exercise} isFree={isFree} prev={prev} next={next} solved={solved} />
        )
      }
      actions={actions}
    />
  );
}
