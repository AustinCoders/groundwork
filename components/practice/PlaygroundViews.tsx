import type { RefObject } from "react";
import type { EditorProblem } from "@/lib/editor/tools";
import { clearRuns, type RunRecord } from "@/lib/runHistory";

export function ProblemList({
  problems,
  onReveal,
}: {
  problems: EditorProblem[];
  onReveal: (p: EditorProblem) => void;
}) {
  if (problems.length === 0)
    return (
      <p className="panel__empty">
        No problems. ESLint checks JavaScript and the type checker checks TypeScript as you type.
      </p>
    );
  return (
    <ul className="problems">
      {problems.map((p, i) => (
        <li key={i}>
          <button type="button" className="problem" data-severity={p.severity} onClick={() => onReveal(p)}>
            <span className="problem__mark" aria-label={p.severity}>
              {p.severity === "error" ? "✕" : "⚠"}
            </span>
            <span className="problem__msg">{p.message}</span>
            <span className="problem__src">{p.source}</span>
            <span className="problem__pos">
              Ln {p.line}, Col {p.column}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function PagePreview({
  doc,
  run,
  frameRef,
}: {
  doc: string | null;
  run: number;
  frameRef: RefObject<HTMLIFrameElement | null>;
}) {
  if (!doc)
    return <p className="panel__empty">Run an HTML file, or a stylesheet or script it links, to see the page here.</p>;
  return (
    <iframe
      key={run}
      ref={frameRef}
      className="page-preview"
      title="Preview of your page"
      sandbox="allow-scripts allow-modals allow-forms"
      srcDoc={doc}
    />
  );
}

export function StdinField({ stdin, onChange }: { stdin: string; onChange: (value: string) => void }) {
  return (
    <label className="stdin">
      <span className="stdin__label">
        Each line is one answer to <code>input()</code> in Python, or <code>prompt()</code> / <code>readline()</code> in
        JavaScript.
      </span>
      <textarea
        className="stdin__box"
        value={stdin}
        spellCheck={false}
        rows={8}
        placeholder={"5\nAda\n3 4 7"}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function RunHistory({ runs, onOpen }: { runs: RunRecord[]; onOpen: (run: RunRecord) => void }) {
  if (runs.length === 0)
    return <p className="panel__empty">Every run is kept here: what ran, how long it took, and its code.</p>;
  return (
    <>
      <ol className="runs">
        {runs.map((run) => (
          <li key={run.at} className="run" data-ok={run.ok}>
            <span className="run__mark" aria-label={run.ok ? "ran" : "error"}>
              {run.ok ? "✓" : "✕"}
            </span>
            <span className="run__file">{run.file}</span>
            <span className="run__summary">{run.summary}</span>
            <span className="run__meta">
              {new Date(run.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              {run.ms !== null ? ` · ${run.ms} ms` : ""}
            </span>
            <button type="button" className="run__open" onClick={() => onOpen(run)}>
              Open this code
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn--ghost" onClick={clearRuns}>
        Clear history
      </button>
    </>
  );
}
