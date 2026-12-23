import { isResultLine, parseResultLine } from "@/lib/polyglot/grade";
import type { Json } from "@/lib/polyglot/types";
import type { Trace } from "@/lib/debug/view";
import type { RunnerOutputEntry } from "@/lib/runner";

export type ConsolePhase = "idle" | "running" | "compiling" | "ran" | "cleared";

export type OutputTab = "console" | "tests" | "problems" | "preview" | "history" | "input" | "debug";

export interface DebugRun {
  trace: Trace;
  output: RunnerOutputEntry[];
}

export type CaseRow = [number, number, Json, string?];

const MARKS: Record<string, string> = { log: "›", info: "i", warn: "!", error: "✕", system: "·" };

export function lineMark(kind: string): string {
  return MARKS[kind] || "›";
}

export function hasError(lines: readonly RunnerOutputEntry[]): boolean {
  return lines.some((l) => l.kind === "error");
}

export function consoleText(lines: readonly RunnerOutputEntry[]): string {
  return lines
    .map((l) => (l.kind === "table" ? [l.columns.join("\t"), ...l.rows.map((r) => r.join("\t"))].join("\n") : l.text))
    .join("\n");
}

export function runSummary(lines: readonly RunnerOutputEntry[]): string {
  const first = lines.find((l) => l.kind !== "table" && l.kind !== "system");
  return first && first.kind !== "table" ? first.text.split("\n")[0].slice(0, 80) : "no output";
}

export function formatRunTime(ms: number): string {
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
}

export function runStatusState(phase: ConsolePhase, errored: boolean): "error" | "ok" | "running" {
  return phase === "ran" ? (errored ? "error" : "ok") : "running";
}

export function runStatusText(phase: ConsolePhase, errored: boolean, ms: number | null): string {
  if (phase === "ran") return `${errored ? "✕ error" : "✓ ran"}${ms !== null ? ` · ${formatRunTime(ms)}` : ""}`;
  return phase === "compiling" ? "compiling…" : "running…";
}

export function showsRunStatus(phase: ConsolePhase): boolean {
  return phase !== "idle" && phase !== "cleared";
}

export function stdinLineCount(stdin: string): number {
  return stdin ? stdin.replace(/\n$/, "").split("\n").length : 0;
}

export function rowCountLabel(rows: number): string {
  return `${rows} ${rows === 1 ? "row" : "rows"}`;
}

export function sharedFilesNote(count: number): RunnerOutputEntry {
  return {
    kind: "system",
    text: `Opened ${count} shared ${count === 1 ? "file" : "files"} as new tabs — your own files are untouched.`,
  };
}

export function notRunnableNote(label: string): RunnerOutputEntry {
  return {
    kind: "system",
    text: `No ${label} compiler runs in a browser, so this editor can write ${label} but not run it. Run it in your own toolchain, or switch to a language marked “Runs here”.`,
  };
}

export function errorText(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function compileErrorText(err: unknown): string {
  const message = err && typeof err === "object" && "message" in err ? err.message : null;
  return `Compile error: ${message ? message : String(err)}`;
}

export type PreviewMessage = { kind: "ready" } | { kind: "line"; entry: RunnerOutputEntry } | null;

export function readPreviewMessage(data: unknown, source: string): PreviewMessage {
  const message = data as { source?: string; kind?: string; text?: string } | null;
  if (!message || message.source !== source) return null;
  if (message.kind === "ready") return { kind: "ready" };
  const kind =
    message.kind === "warn" || message.kind === "error" || message.kind === "info" ? message.kind : ("log" as const);
  return { kind: "line", entry: { kind, text: String(message.text ?? "") } };
}

export function takeCaseRows(entry: RunnerOutputEntry): { rows: CaseRow[]; entry: RunnerOutputEntry | null } {
  if (entry.kind !== "log" || !isResultLine(entry.text)) return { rows: [], entry };
  const rows = parseResultLine(entry.text);
  const rest = entry.text
    .split("\n")
    .filter((l) => !isResultLine(l))
    .join("\n");
  return { rows, entry: rest.trim() ? { ...entry, text: rest } : null };
}
