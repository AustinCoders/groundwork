import { describe, expect, it } from "vitest";
import { starterCode, type PgFile, type Project } from "@/lib/playgroundProject";
import {
  activeFileOf,
  CLOSED_UNDO_MS,
  cleanFileName,
  closePrompt,
  createdFile,
  isTouched,
  newPage,
  openLanguageIn,
  reopenedRun,
  reopenLabel,
  SHARE_URL_LIMIT,
  shareLabel,
  shareLinkFiles,
  withCode,
  withFile,
  withoutFile,
  withoutFiles,
  withRenamed,
  withReopened,
  withShared,
} from "@/lib/practice/projectOps";

const file = (id: string, name: string, lang: PgFile["lang"], code = `${id} code`): PgFile => ({
  id,
  name,
  lang,
  code,
});
const project = (active = "a"): Project => ({
  files: [file("a", "scratch.js", "javascript"), file("b", "notes.py", "python"), file("c", "query.sql", "sql")],
  active,
});

describe("active file and code", () => {
  it("finds the active file", () => {
    expect(activeFileOf(project("b"))?.name).toBe("notes.py");
    expect(activeFileOf(null)).toBeNull();
  });

  it("writes code into the active file only", () => {
    const next = withCode(project("b"), "print(2)");
    expect(next.files.map((f) => f.code)).toEqual(["a code", "print(2)", "c code"]);
  });

  it("treats starter code and blank files as untouched", () => {
    expect(isTouched(file("x", "x.js", "javascript", "   "))).toBe(false);
    expect(isTouched(file("x", "x.js", "javascript", starterCode("javascript")))).toBe(false);
    expect(isTouched(file("x", "x.js", "javascript", "console.log(1)"))).toBe(true);
  });
});

describe("openLanguageIn", () => {
  it("does nothing when the active file is already in that language", () => {
    expect(openLanguageIn(project("a"), "javascript")).toBeNull();
  });

  it("switches to an existing file in the language", () => {
    const opened = openLanguageIn(project("a"), "python");
    expect(opened?.file.id).toBe("b");
    expect(opened?.project.files).toHaveLength(3);
  });

  it("adds a scratch file, or a stylesheet for CSS", () => {
    expect(openLanguageIn(project(), "ruby")?.file.name).toBe("scratch.rb");
    expect(openLanguageIn(project(), "css")?.file.name).toBe("style.css");
  });

  it("starts a page with its stylesheet and script for HTML", () => {
    const opened = openLanguageIn(project(), "html")!;
    expect(opened.file.name).toBe("index.html");
    expect(opened.project.active).toBe(opened.file.id);
    expect(opened.project.files.map((f) => f.name)).toEqual([
      "scratch.js",
      "notes.py",
      "query.sql",
      "index.html",
      "style.css",
      "script.js",
    ]);
  });
});

describe("newPage", () => {
  it("reuses an existing stylesheet and script", () => {
    const files = [file("s", "style.css", "css"), file("j", "script.js", "javascript")];
    expect(newPage(files).project.files.map((f) => f.name)).toEqual(["style.css", "script.js", "index.html"]);
  });
});

describe("closing files", () => {
  it("never closes the last file", () => {
    expect(withoutFile({ files: [file("a", "a.js", "javascript")], active: "a" }, "a")).toBeNull();
    expect(withoutFile(project(), "missing")).toBeNull();
  });

  it("keeps the active file when another one closes", () => {
    const closing = withoutFile(project("a"), "c")!;
    expect(closing.kind).toBe("kept");
    expect(closing.project.files.map((f) => f.id)).toEqual(["a", "b"]);
    expect(closing.closed.map((f) => f.id)).toEqual(["c"]);
  });

  it("moves to the next file when the active one closes", () => {
    const closing = withoutFile(project("b"), "b")!;
    expect(closing).toMatchObject({ kind: "moved", file: { id: "c" } });
    const last = withoutFile(project("c"), "c")!;
    expect(last).toMatchObject({ kind: "moved", file: { id: "b" } });
  });

  it("closes several, remembering only files with code", () => {
    const p: Project = { ...project("a"), files: [...project().files, file("d", "empty.js", "javascript", "")] };
    const closing = withoutFiles(p, ["a", "d"], "python")!;
    expect(closing.project.files.map((f) => f.id)).toEqual(["b", "c"]);
    expect(closing).toMatchObject({ kind: "moved", file: { id: "b" } });
    expect(closing.closed.map((f) => f.id)).toEqual(["a"]);
  });

  it("leaves a fresh file in the current language when everything closes", () => {
    const closing = withoutFiles(project(), ["a", "b", "c"], "python")!;
    expect(closing.project.files).toHaveLength(1);
    expect(closing.project.files[0].lang).toBe("python");
    expect(withoutFiles(project(), ["missing"], "python")).toBeNull();
  });

  it("asks about the right files when closing", () => {
    const files = project().files;
    expect(closePrompt([files[0]])).toMatchObject({ title: "Close scratch.js?", label: "Close file" });
    expect(closePrompt(files)).toMatchObject({ title: "Close 3 files?", label: "Close files" });
    expect(closePrompt([file("e", "e.js", "javascript", "")]).written).toEqual([]);
  });

  it("brings closed files back under free names", () => {
    const p = project();
    const back = withReopened(p, [file("z", "scratch.js", "javascript", "old")]);
    expect(back.file.name).toBe("scratch-2.js");
    expect(back.project.files).toHaveLength(4);
    expect(reopenLabel([back.file])).toBe("scratch-2.js");
    expect(reopenLabel(p.files)).toBe("3 files");
  });
});

describe("new, renamed, shared and earlier files", () => {
  it("creates a file under the given name", () => {
    const opened = createdFile(project(), "app.ts", "typescript");
    expect(opened.file).toMatchObject({ name: "app.ts", lang: "typescript" });
    expect(opened.project.files.at(-1)).toBe(opened.file);
  });

  it("cleans and checks a new file name", () => {
    expect(cleanFileName("  a/b\\c.js ")).toBe("abc.js");
    expect(withRenamed(project(), "a", "notes.py")).toBeNull();
    expect(withRenamed(project(), "a", "scratch.js")).toBeNull();
    expect(withRenamed(project(), "a", "   ")).toBeNull();
    expect(withRenamed(project(), "missing", "x.js")).toBeNull();
  });

  it("follows the extension's language on rename", () => {
    const renamed = withRenamed(project(), "a", "main.py")!;
    expect(renamed.file).toMatchObject({ name: "main.py", lang: "python" });
    expect(renamed.languageChanged).toBe(true);
    const same = withRenamed(project(), "a", "main.js")!;
    expect(same.languageChanged).toBe(false);
    const unknown = withRenamed(project(), "a", "README")!;
    expect(unknown.file.lang).toBe("javascript");
  });

  it("opens shared files as new tabs without touching the others", () => {
    const opened = withShared(project(), [
      { name: "scratch.js", lang: "javascript", code: "shared" },
      { name: ".py", lang: "python", code: "x" },
    ]);
    expect(opened.added.map((f) => f.name)).toEqual(["scratch-2.js", "shared.py"]);
    expect(opened.file).toBe(opened.added[0]);
    expect(opened.project.files.slice(0, 3)).toEqual(project().files);
  });

  it("reopens an earlier run as its own file", () => {
    const opened = reopenedRun(project(), { file: "scratch.js", lang: "javascript", code: "old run" });
    expect(opened.file).toMatchObject({ name: "scratch-earlier.js", code: "old run" });
  });

  it("adds a file at the end and opens it, leaving the original project alone", () => {
    const original = project("b");
    const added = file("d", "page.html", "html", "<p></p>");
    const opened = withFile(original, added);
    expect(opened.file).toBe(added);
    expect(opened.project.files.map((f) => f.id)).toEqual(["a", "b", "c", "d"]);
    expect(opened.project.active).toBe("b");
    expect(original.files).toHaveLength(3);
  });

  it("keeps the undo window and the link size the site has always used", () => {
    expect(CLOSED_UNDO_MS).toBe(10_000);
    expect(SHARE_URL_LIMIT).toBe(60_000);
  });

  it("shares only names, languages and code", () => {
    expect(shareLinkFiles(project())[0]).toEqual({ name: "scratch.js", lang: "javascript", code: "a code" });
  });

  it("labels the share button by its state", () => {
    expect(["idle", "copied", "failed", "too-big"].map((s) => shareLabel(s as never))).toEqual([
      "Share",
      "Link copied",
      "Could not copy",
      "Too big for a link",
    ]);
  });
});
