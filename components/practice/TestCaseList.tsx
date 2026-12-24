import type { ExerciseTest } from "@/content/types";
import { testState } from "@/lib/practice/results";
import type { RunnerTestResult } from "@/lib/runner";
import styles from "./workbench.module.css";

export function TestCaseList({ tests, results }: { tests: ExerciseTest[]; results: RunnerTestResult[] | null }) {
  return (
    <ol className={styles.briefTests}>
      {tests.map((t) => {
        const r = testState(t.name, results);
        return (
          <li key={t.name} data-state={r ? (r.ok ? "pass" : "fail") : undefined}>
            <p className={styles.testName}>
              <span className={styles.testMark} aria-hidden="true">
                {r ? (r.ok ? "✓" : "✕") : "○"}
              </span>
              {t.name}
              {r && <span className="visually-hidden">{r.ok ? " (passed)" : " (failed)"}</span>}
            </p>
            {r && !r.ok && r.message && <p className={styles.testWhy}>{r.message}</p>}
            <pre className={styles.testCode} data-scroll-region={`Test: ${t.name}`}>
              <code>{t.body}</code>
            </pre>
          </li>
        );
      })}
    </ol>
  );
}
