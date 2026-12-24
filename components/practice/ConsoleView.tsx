import { lineMark, rowCountLabel, type ConsolePhase } from "@/lib/practice/consoleOutput";
import type { RunnerOutputEntry, RunnerTableEntry } from "@/lib/runner";
import styles from "./workbench.module.css";

function EmptyConsole({ phase }: { phase: ConsolePhase }) {
  return (
    <div className={styles.empty} data-phase={phase}>
      <p className={styles.emptyTitle}>
        {phase === "compiling"
          ? "Compiling…"
          : phase === "cleared"
            ? "Cleared."
            : phase === "ran"
              ? "Ran, and nothing was logged."
              : "Nothing yet."}
      </p>
      <p className={styles.emptyText}>
        {phase === "compiling" ? (
          "Turning TypeScript into JavaScript first."
        ) : phase === "cleared" ? (
          "Run something and it lands here."
        ) : phase === "ran" ? (
          <>
            Add a <code>console.log</code> and run again.
          </>
        ) : (
          <>
            Press <b>Run</b> or <kbd>⌘/Ctrl</kbd> + <kbd>Enter</kbd>, and whatever you log shows up here.
          </>
        )}
      </p>
    </div>
  );
}

function QueryResult({ entry }: { entry: RunnerTableEntry }) {
  return (
    <div className="sql-result">
      <div className="sql-result__scroll" data-scroll-region="Query result">
        <table>
          <thead>
            <tr>
              {entry.columns.map((col, c) => (
                <th key={c}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entry.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}>{cell === null ? <em>null</em> : String(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sql-result__count">{rowCountLabel(entry.rows.length)}</p>
    </div>
  );
}

export function ConsoleView({ lines, phase }: { lines: RunnerOutputEntry[]; phase: ConsolePhase }) {
  if (lines.length === 0) return <EmptyConsole phase={phase} />;
  return lines.map((entry, i) =>
    entry.kind === "table" ? (
      <QueryResult entry={entry} key={i} />
    ) : (
      <div className={`line line--${entry.kind}`} key={i}>
        <span className="line__mark">{lineMark(entry.kind)}</span>
        <span>{entry.text}</span>
      </div>
    )
  );
}
