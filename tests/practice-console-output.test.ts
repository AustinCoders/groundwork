import { describe, expect, it } from "vitest";
import { RESULT_MARK } from "@/lib/polyglot/grade";
import {
  compileErrorText,
  consoleText,
  errorText,
  formatRunTime,
  hasError,
  lineMark,
  notRunnableNote,
  readPreviewMessage,
  rowCountLabel,
  runStatusState,
  runStatusText,
  runSummary,
  sharedFilesNote,
  showsRunStatus,
  stdinLineCount,
  takeCaseRows,
} from "@/lib/practice/consoleOutput";
import type { RunnerOutputEntry } from "@/lib/runner";

const table: RunnerOutputEntry = {
  kind: "table",
  columns: ["id", "name"],
  rows: [
    [1, "Ada"],
    [2, null],
  ],
};

describe("console lines", () => {
  it("marks each kind of line", () => {
    expect(["log", "info", "warn", "error", "system"].map(lineMark)).toEqual(["›", "i", "!", "✕", "·"]);
    expect(lineMark("unknown")).toBe("›");
  });

  it("copies lines and tables as plain text", () => {
    expect(consoleText([{ kind: "log", text: "42" }, table])).toBe("42\nid\tname\n1\tAda\n2\t");
  });

  it("spots an error line", () => {
    expect(hasError([{ kind: "log", text: "ok" }])).toBe(false);
    expect(hasError([{ kind: "error", text: "boom" }])).toBe(true);
  });

  it("summarises a run by its first real line", () => {
    expect(runSummary([{ kind: "system", text: "note" }, table, { kind: "log", text: "first\nsecond" }])).toBe("first");
    expect(runSummary([{ kind: "log", text: "x".repeat(100) }])).toHaveLength(80);
    expect(runSummary([table])).toBe("no output");
  });

  it("counts table rows in words", () => {
    expect(rowCountLabel(1)).toBe("1 row");
    expect(rowCountLabel(3)).toBe("3 rows");
  });
});

describe("run status", () => {
  it("prints the run time in ms under a second and seconds after", () => {
    expect(formatRunTime(42)).toBe("42 ms");
    expect(formatRunTime(1530)).toBe("1.5 s");
  });

  it("describes each phase", () => {
    expect(runStatusText("ran", false, 12)).toBe("✓ ran · 12 ms");
    expect(runStatusText("ran", true, null)).toBe("✕ error");
    expect(runStatusText("compiling", false, null)).toBe("compiling…");
    expect(runStatusText("running", false, null)).toBe("running…");
    expect(runStatusState("ran", true)).toBe("error");
    expect(runStatusState("ran", false)).toBe("ok");
    expect(runStatusState("compiling", false)).toBe("running");
  });

  it("hides the status before a run and after Clear", () => {
    expect(showsRunStatus("idle")).toBe(false);
    expect(showsRunStatus("cleared")).toBe(false);
    expect(showsRunStatus("running")).toBe(true);
  });
});

describe("stdin", () => {
  it("counts answer lines, ignoring one trailing newline", () => {
    expect(stdinLineCount("")).toBe(0);
    expect(stdinLineCount("5\nAda\n")).toBe(2);
    expect(stdinLineCount("5\n\n")).toBe(2);
  });
});

describe("notes and errors", () => {
  it("words the system notes", () => {
    expect(sharedFilesNote(1).kind).toBe("system");
    expect(sharedFilesNote(1)).toMatchObject({ text: expect.stringContaining("1 shared file as") });
    expect(sharedFilesNote(3)).toMatchObject({ text: expect.stringContaining("3 shared files as") });
    expect(notRunnableNote("Java")).toMatchObject({ text: expect.stringContaining("No Java compiler runs") });
  });

  it("reads error messages from errors and anything else", () => {
    expect(errorText(new Error("bad"))).toBe("bad");
    expect(errorText("plain")).toBe("plain");
    expect(compileErrorText(new SyntaxError("Unexpected token"))).toBe("Compile error: Unexpected token");
    expect(compileErrorText("broken")).toBe("Compile error: broken");
    expect(compileErrorText({ message: "" })).toBe("Compile error: [object Object]");
  });
});

describe("readPreviewMessage", () => {
  const SOURCE = "groundwork-preview";

  it("ignores messages from anything but the preview", () => {
    expect(readPreviewMessage(null, SOURCE)).toBeNull();
    expect(readPreviewMessage({ source: "other", kind: "log", text: "x" }, SOURCE)).toBeNull();
  });

  it("reads ready and console messages", () => {
    expect(readPreviewMessage({ source: SOURCE, kind: "ready" }, SOURCE)).toEqual({ kind: "ready" });
    expect(readPreviewMessage({ source: SOURCE, kind: "warn", text: "careful" }, SOURCE)).toEqual({
      kind: "line",
      entry: { kind: "warn", text: "careful" },
    });
  });

  it("turns unknown kinds into logs and missing text into an empty line", () => {
    expect(readPreviewMessage({ source: SOURCE, kind: "debug", text: 7 }, SOURCE)).toEqual({
      kind: "line",
      entry: { kind: "log", text: "7" },
    });
    expect(readPreviewMessage({ source: SOURCE, kind: "error" }, SOURCE)).toEqual({
      kind: "line",
      entry: { kind: "error", text: "" },
    });
  });
});

describe("takeCaseRows", () => {
  it("leaves ordinary output alone", () => {
    const entry: RunnerOutputEntry = { kind: "log", text: "hello" };
    expect(takeCaseRows(entry)).toEqual({ rows: [], entry });
    expect(takeCaseRows(table)).toEqual({ rows: [], entry: table });
  });

  it("pulls graded case rows out and keeps the rest of the line", () => {
    const text = `${RESULT_MARK}[0,0,[0,1]]\nprinted\n${RESULT_MARK}[0,1,null,"ValueError: x"]`;
    expect(takeCaseRows({ kind: "log", text })).toEqual({
      rows: [
        [0, 0, [0, 1]],
        [0, 1, null, "ValueError: x"],
      ],
      entry: { kind: "log", text: "printed" },
    });
  });

  it("drops a line that held only case rows", () => {
    expect(takeCaseRows({ kind: "log", text: `${RESULT_MARK}[1,0,true]` })).toEqual({
      rows: [[1, 0, true]],
      entry: null,
    });
  });

  it("only reads case rows from plain logs", () => {
    const entry: RunnerOutputEntry = { kind: "error", text: `${RESULT_MARK}[0,0,1]` };
    expect(takeCaseRows(entry)).toEqual({ rows: [], entry });
  });
});
