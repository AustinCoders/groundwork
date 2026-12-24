import { hintButtonLabel } from "@/lib/practice/results";
import styles from "./workbench.module.css";

export function HintPanel({
  hints,
  hintsShown,
  canHint,
  hasSolution,
  onHint,
  onSolution,
}: {
  hints: string[];
  hintsShown: number;
  canHint: boolean;
  hasSolution: boolean;
  onHint: () => void;
  onSolution: () => void;
}) {
  return (
    <div className={styles.hints} id="hint-section">
      <h2 className={styles.hintsTitle}>Stuck?</h2>
      <p className={styles.hintsLead}>
        Hints come one at a time, each a little more direct. The solution replaces your code.
      </p>
      <div id="hint-list">
        {hints.slice(0, hintsShown).map((hint, i) => (
          <div className={styles.hint} key={i}>
            <span className={styles.hintTape} aria-hidden="true" />
            <span className={styles.hintNum}>hint {i + 1}</span>
            <span dangerouslySetInnerHTML={{ __html: hint }} />
          </div>
        ))}
      </div>
      <div className={styles.hintActions}>
        {canHint && (
          <button
            className={styles.pill}
            id="hint-btn"
            type="button"
            disabled={hintsShown >= hints.length}
            onClick={onHint}
          >
            {hintButtonLabel(hintsShown, hints.length)}
          </button>
        )}
        {hasSolution && (
          <button className={styles.pill} id="solution-btn" type="button" onClick={onSolution}>
            Show the solution
          </button>
        )}
      </div>
    </div>
  );
}
