import { useEffect, useEffectEvent, useState } from "react";
import { nextHintCount, outcomeOf, type WorkspaceOutcome } from "@/lib/practice/results";
import type { RunnerTestResult } from "@/lib/runner";

export function useOutcome({
  testResults,
  testCount,
  hintCount,
  onOutcome,
}: {
  testResults: RunnerTestResult[] | null;
  testCount: number;
  hintCount: number;
  onOutcome?: (outcome: WorkspaceOutcome) => void;
}) {
  const [hintsShown, setHintsShown] = useState(0);
  const [sawSolution, setSawSolution] = useState(false);

  const reportOutcome = useEffectEvent((outcome: WorkspaceOutcome) => onOutcome?.(outcome));
  useEffect(() => {
    reportOutcome(outcomeOf(testResults, testCount, hintsShown, sawSolution));
  }, [testResults, hintsShown, sawSolution, testCount]);

  return {
    hintsShown,
    revealHint: () => setHintsShown((n) => nextHintCount(n, hintCount)),
    sawSolution,
    markSawSolution: () => setSawSolution(true),
  };
}
