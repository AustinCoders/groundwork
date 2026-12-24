import { useRef, useState } from "react";
import { useScrollRegions } from "@/components/reader/scrollRegions";
import { BriefDescription } from "@/components/practice/BriefDescription";
import { HintPanel } from "@/components/practice/HintPanel";
import { TestCaseList } from "@/components/practice/TestCaseList";
import { resultsState, scoreText } from "@/lib/practice/results";
import type { PracticeExercise } from "@/lib/practiceFree";
import type { AskedAtLink, ChapterLink } from "@/lib/practiceLinks";
import type { RunnerTestResult } from "@/lib/runner";
import styles from "./workbench.module.css";

type BriefTab = "description" | "tests" | "hints";

function briefTabs(
  exercise: PracticeExercise,
  isFree: boolean,
  results: RunnerTestResult[] | null
): [BriefTab, string, string | number | null][] {
  return [
    ["description", "Description", null],
    ...(isFree || !exercise.tests.length
      ? []
      : [
          ["tests", "Tests", results ? scoreText(results) : String(exercise.tests.length)] as [
            BriefTab,
            string,
            string,
          ],
        ]),
    ...(isFree && !exercise.solution
      ? []
      : [["hints", "Hints", exercise.hints.length || null] as [BriefTab, string, number | null]]),
  ];
}

export function BriefPanel({
  exercise,
  isFree,
  interview,
  chapter,
  askedAt,
  solved,
  testResults,
  hintsShown,
  onHint,
  onSolution,
}: {
  exercise: PracticeExercise;
  isFree: boolean;
  interview: boolean;
  chapter: ChapterLink | null;
  askedAt: AskedAtLink[];
  solved: boolean;
  testResults: RunnerTestResult[] | null;
  hintsShown: number;
  onHint: () => void;
  onSolution: () => void;
}) {
  const briefPanel = useRef<HTMLDivElement>(null);
  const [briefTab, setBriefTab] = useState<BriefTab>("description");
  useScrollRegions(briefPanel, `${exercise.id}:${briefTab}`);

  return (
    <aside className={styles.brief} id="brief">
      <div className={styles.briefTabs} role="tablist" aria-label="Problem panel">
        {briefTabs(exercise, isFree, testResults).map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`brief-tab-${id}`}
            aria-selected={briefTab === id}
            aria-controls="brief-panel"
            className={styles.briefTab}
            onClick={() => setBriefTab(id)}
          >
            {label}
            {count !== null && (
              <span className={styles.count} data-state={id === "tests" ? resultsState(testResults) : undefined}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>
      <div
        ref={briefPanel}
        className={styles.briefScroll}
        tabIndex={0}
        key={briefTab}
        role="tabpanel"
        id="brief-panel"
        aria-labelledby={`brief-tab-${briefTab}`}
      >
        {briefTab === "tests" && <TestCaseList tests={exercise.tests} results={testResults} />}
        {briefTab === "description" && (
          <BriefDescription
            exercise={exercise}
            isFree={isFree}
            interview={interview}
            chapter={chapter}
            askedAt={askedAt}
            solved={solved}
          />
        )}
        {briefTab === "hints" && (
          <HintPanel
            hints={exercise.hints}
            hintsShown={hintsShown}
            canHint={!isFree && exercise.hints.length > 0}
            hasSolution={Boolean(exercise.solution)}
            onHint={onHint}
            onSolution={onSolution}
          />
        )}
      </div>
    </aside>
  );
}
