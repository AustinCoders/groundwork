import type { RunnerTestResult } from "@/lib/runner";

export interface WorkspaceOutcome {
  passed: number;
  total: number;
  hintsUsed: number;
  sawSolution: boolean;
}

export type ResultState = "pass" | "fail";

export function passedCount(results: readonly RunnerTestResult[]): number {
  return results.filter((r) => r.ok).length;
}

export function allPassed(results: readonly RunnerTestResult[]): boolean {
  return results.every((r) => r.ok);
}

export function solvedBy(results: readonly RunnerTestResult[]): boolean {
  return results.length > 0 && allPassed(results);
}

export function scoreText(results: readonly RunnerTestResult[]): string {
  return `${passedCount(results)}/${results.length}`;
}

export function resultsState(results: readonly RunnerTestResult[] | null): ResultState | undefined {
  if (!results) return undefined;
  return allPassed(results) ? "pass" : "fail";
}

export function testState(name: string, results: readonly RunnerTestResult[] | null): RunnerTestResult | undefined {
  return results?.find((r) => r.name === name);
}

export function outcomeOf(
  results: readonly RunnerTestResult[] | null,
  testCount: number,
  hintsUsed: number,
  sawSolution: boolean
): WorkspaceOutcome {
  return {
    passed: passedCount(results || []),
    total: results?.length || testCount,
    hintsUsed,
    sawSolution,
  };
}

export function nextHintCount(shown: number, total: number): number {
  return Math.min(total, shown + 1);
}

export function hintButtonLabel(shown: number, total: number): string {
  if (shown >= total) return "That was the last hint";
  if (shown === 0) return "Show a hint";
  return `Another hint (${total - shown} left)`;
}
