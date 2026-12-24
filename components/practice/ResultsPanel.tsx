import Link from "next/link";
import { allPassed, passedCount } from "@/lib/practice/results";
import type { NeighbourLink } from "@/lib/practiceLinks";
import { problemHref } from "@/lib/problemHref";
import type { RunnerTestResult } from "@/lib/runner";
import styles from "./workbench.module.css";

function Verdict({ results, next }: { results: RunnerTestResult[]; next: NeighbourLink | null }) {
  if (!allPassed(results))
    return (
      <div className={styles.verdict} data-verdict="fail" role="status">
        <div className={styles.verdictText}>
          <p className={styles.verdictTitle}>
            {passedCount(results)} of {results.length} passing. Keep going.
          </p>
        </div>
      </div>
    );
  return (
    <div className={styles.verdict} data-verdict="pass" role="status">
      <span className={styles.stamp} aria-hidden="true">
        <b>Solved</b>
        <small>
          {results.length}/{results.length}
        </small>
      </span>
      <div className={styles.verdictText}>
        <p className={styles.verdictTitle}>All {results.length} tests pass — nicely done.</p>
        <p className={styles.verdictSub}>Saved to your progress.</p>
      </div>
      {next && (
        <Link className={styles.nextPill} href={problemHref(next.id)}>
          Next: {next.title} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

export function ResultsPanel({
  results,
  skipped,
  next,
}: {
  results: RunnerTestResult[] | null;
  skipped: number;
  next: NeighbourLink | null;
}) {
  if (!results)
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>No results yet.</p>
        <p className={styles.emptyText}>
          Press <b>Submit</b> and every test runs against your code.
        </p>
      </div>
    );
  if (results.length === 0)
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>No test results.</p>
        <p className={styles.emptyText}>Did the code crash before it got there? Check the Console.</p>
      </div>
    );
  return (
    <>
      <Verdict results={results} next={next} />
      {skipped > 0 && (
        <p className="test__note">
          {skipped} more {skipped === 1 ? "test checks" : "tests check"} a property of the answer (a range, a pattern,
          an input left alone) that only JavaScript can replay — switch to JavaScript to run{" "}
          {skipped === 1 ? "it" : "them"} too.
        </p>
      )}
      {results.map((result, i) => (
        <div className={`test test--${result.ok ? "pass" : "fail"}`} key={i}>
          <span className="test__mark">{result.ok ? "✓" : "✕"}</span>
          <span>
            {result.name}
            {!result.ok && result.message && <span className="test__why">{result.message}</span>}
          </span>
        </div>
      ))}
    </>
  );
}
