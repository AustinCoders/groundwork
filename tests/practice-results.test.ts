import { describe, expect, it } from "vitest";
import {
  allPassed,
  hintButtonLabel,
  nextHintCount,
  outcomeOf,
  passedCount,
  resultsState,
  scoreText,
  solvedBy,
  testState,
} from "@/lib/practice/results";
import type { RunnerTestResult } from "@/lib/runner";

const result = (index: number, ok: boolean, message?: string): RunnerTestResult => ({
  index,
  name: `test ${index}`,
  ok,
  ...(message ? { message } : {}),
});

const mixed = [result(0, true), result(1, false, "expected 2"), result(2, true)];
const passing = [result(0, true), result(1, true)];

describe("test result shaping", () => {
  it("counts the passing tests and prints a score", () => {
    expect(passedCount(mixed)).toBe(2);
    expect(scoreText(mixed)).toBe("2/3");
    expect(scoreText([])).toBe("0/0");
  });

  it("says pass only when every test passes", () => {
    expect(allPassed(passing)).toBe(true);
    expect(allPassed(mixed)).toBe(false);
    expect(resultsState(passing)).toBe("pass");
    expect(resultsState(mixed)).toBe("fail");
    expect(resultsState(null)).toBeUndefined();
  });

  it("never counts an empty run as solved", () => {
    expect(solvedBy([])).toBe(false);
    expect(solvedBy(mixed)).toBe(false);
    expect(solvedBy(passing)).toBe(true);
  });

  it("finds a test's result by name", () => {
    expect(testState("test 1", mixed)?.message).toBe("expected 2");
    expect(testState("missing", mixed)).toBeUndefined();
    expect(testState("test 1", null)).toBeUndefined();
  });
});

describe("outcomeOf", () => {
  it("reports the exercise's test count before anything ran", () => {
    expect(outcomeOf(null, 9, 0, false)).toEqual({ passed: 0, total: 9, hintsUsed: 0, sawSolution: false });
  });

  it("reports the run's own numbers once it ran", () => {
    expect(outcomeOf(mixed, 9, 2, true)).toEqual({ passed: 2, total: 3, hintsUsed: 2, sawSolution: true });
  });

  it("falls back to the test count when a run produced no results", () => {
    expect(outcomeOf([], 9, 1, false).total).toBe(9);
  });
});

describe("hints", () => {
  it("opens one hint at a time and stops at the last", () => {
    expect(nextHintCount(0, 3)).toBe(1);
    expect(nextHintCount(2, 3)).toBe(3);
    expect(nextHintCount(3, 3)).toBe(3);
  });

  it("labels the hint button by what is left", () => {
    expect(hintButtonLabel(0, 3)).toBe("Show a hint");
    expect(hintButtonLabel(1, 3)).toBe("Another hint (2 left)");
    expect(hintButtonLabel(3, 3)).toBe("That was the last hint");
  });
});
