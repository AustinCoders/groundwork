import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Chapter, Exercise } from "../content/types";
import type { DesignPool } from "../content/quiz-types";
import type { ChapterSource } from "../lib/sourceKinds";
import { assert } from "../lib/assertKit";
import { exercises } from "../lib/content";
import { designPoolProblems } from "../lib/designQuiz";
import { withHeadingIds } from "../lib/headingToc";
import { predictBlockProblems } from "../lib/predictBlocks";

const dir = resolve(process.argv[2] ?? "");
const problems: string[] = [];
const notes: string[] = [];

function load<T>(file: string): Promise<Record<string, T>> {
  return import(pathToFileURL(join(dir, file)).href) as Promise<Record<string, T>>;
}

function proseWords(body: string): number {
  return body
    .replace(/<pre[\s\S]*?<\/pre>/g, " ")
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

function decode(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function unbalanced(html: string): string | null {
  const VOID = new Set([
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "source",
    "track",
    "wbr",
  ]);
  const stack: string[] = [];
  const clean = html.replace(/<script\b[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  for (const tag of clean.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g)) {
    const name = tag[2].toLowerCase();
    if (VOID.has(name) || tag[3] === "/") continue;
    if (!tag[1]) stack.push(name);
    else if (stack.pop() !== name)
      return `</${name}> closes something that is not open near "${clean.slice(tag.index! - 60, tag.index).replace(/\s+/g, " ")}"`;
  }
  return stack.length ? `<${stack.at(-1)}> is never closed` : null;
}

async function runCode(code: string): Promise<string[]> {
  const out: string[] = [];
  const fake = {
    log: (...args: unknown[]) => out.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" ")),
    error: (...args: unknown[]) => out.push("error: " + args.map(String).join(" ")),
    warn: (...args: unknown[]) => out.push("warn: " + args.map(String).join(" ")),
    table: () => {},
  };
  try {
    const run = new Function(
      "console",
      "'use strict';\nreturn (async function () {\ntry {\n" + code + "\n} catch (err) {\n  throw err;\n}\n})();"
    );
    await Promise.race([run(fake), new Promise((r) => setTimeout(r, 2000))]);
    await new Promise((r) => setTimeout(r, 50));
  } catch (err) {
    out.push(`THROWS ${(err as Error).name}: ${(err as Error).message}`);
  }
  return out;
}

const chapterModule = await load<Chapter>("chapter.ts");
const chapter = Object.values(chapterModule)[0];
const body = chapter.body;
const words = proseWords(body);
if (words < 3500 || words > 6000) problems.push(`prose words ${words}; need 3,500 to 6,000 (aim for at most 5,000)`);
notes.push(`prose words: ${words}`);
const balance = unbalanced(body);
if (balance) problems.push(`html: ${balance}`);
if (body.includes("`") || body.includes("${"))
  problems.push("the body contains a backtick or ${, which breaks the template string");
problems.push(...predictBlockProblems(body));
const predicts = body.split('<div class="predict"').length - 1;
const tries = (body.match(/<div class="try"[\s>]/g) ?? []).length;
const figures = (body.match(/<svg[\s\S]*?<\/svg>/g) ?? []).length;
if (predicts < 2) problems.push(`only ${predicts} predict blocks; need 2 to 4`);
if (tries < 1) problems.push("no try block");
if (figures < 1) problems.push("no svg figure");
if (!/<h3>Interview questions<\/h3>/.test(body)) problems.push('no "Interview questions" section');
if (!/Before you move on/.test(body)) problems.push('no "Before you move on" box');
if (!/<h4>Dry run/.test(body)) problems.push("no hand-traced dry run (an h4 starting with Dry run)");
notes.push(`predict blocks ${predicts}, try blocks ${tries}, figures ${figures}`);

const toc = withHeadingIds(body).toc;
notes.push("sections: " + toc.map((item) => item.id).join(", "));

const poolModule = await load<DesignPool>("quiz.ts");
const pool = poolModule.pool;
const facts = { id: chapter.id, levels: chapter.levels, sections: toc.map((item) => item.id) };
problems.push(...designPoolProblems(pool, facts, chapter.id));
const singles = pool.questions.filter((question) => question.kind === "single");
const longestRight = singles.filter((question) => {
  const right = question.choices.find((choice) => choice.id === question.answer);
  return right && question.choices.every((choice) => choice.text.length <= right.text.length);
}).length;
if (singles.length > 0 && longestRight > Math.floor(singles.length / 3))
  problems.push(
    `the right answer is the longest choice in ${longestRight} of ${singles.length} questions; keep it to at most a third`
  );

const existing = new Map(exercises().map((ex) => [ex.id, ex]));
const added: Exercise[] = existsSync(join(dir, "exercises.json"))
  ? JSON.parse(readFileSync(join(dir, "exercises.json"), "utf8"))
  : [];
for (const ex of added) {
  const old = existing.get(ex.id);
  if (old && old.chapter !== chapter.id) problems.push(`${ex.id}: id already used by ${old.chapter}`);
  if (ex.chapter !== chapter.id) problems.push(`${ex.id}: chapter is ${ex.chapter}`);
  if (ex.hints.length !== 3) problems.push(`${ex.id}: needs exactly 3 hints`);
  if (ex.tests.length < 6) problems.push(`${ex.id}: needs 6 or more tests`);
  for (const test of ex.tests) {
    try {
      new Function("assert", "'use strict';\n" + ex.solution + "\n{\n" + test.body + "\n}")(assert);
    } catch (err) {
      problems.push(`${ex.id}: solution fails "${test.name}": ${(err as Error).message}`);
    }
  }
}
for (const id of chapter.practice) {
  const ex = added.find((item) => item.id === id) ?? existing.get(id);
  if (!ex) problems.push(`practice names ${id}, which is neither existing nor in exercises.json`);
  else if (ex.tests.length < 6 || ex.hints.length < 3)
    problems.push(
      `${id}: below the bar (${ex.tests.length} tests, ${ex.hints.length} hints); replace it in exercises.json`
    );
}

const sources: ChapterSource[] = JSON.parse(readFileSync(join(dir, "sources.json"), "utf8"));
if (sources.length < 2 || sources.length > 6) problems.push(`${sources.length} sources; need 2 to 6`);
for (const source of sources) {
  if (!source.url.startsWith("https://")) problems.push(`source ${source.label}: not https`);
  if (!["spec", "docs", "paper", "book", "article", "talk", "code"].includes(source.kind))
    problems.push(`source ${source.label}: bad kind`);
  if (source.label.length <= 8) problems.push(`source ${source.label}: the label needs more than 8 characters`);
  if (source.backs.length < 30 || source.backs.length > 220)
    problems.push(`source ${source.label}: backs must be 30 to 220 characters`);
}

const ts = await import("typescript");
const blocks = [...body.matchAll(/<div class="(predict|try)"([^>]*)>[\s\S]*?<pre><code>([\s\S]*?)<\/code><\/pre>/g)];
for (const [index, match] of blocks.entries()) {
  const attrs = match[2];
  if (/data-run="(html|react)"/.test(attrs)) {
    notes.push(`--- ${match[1]} block ${index + 1}: ${attrs.trim()} is previewed in the page, not run here`);
    continue;
  }
  const source = decode(match[3]);
  const isTs = /data-lang="ts"/.test(attrs);
  const code = isTs
    ? ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } })
        .outputText
    : source;
  const output = await runCode(code);
  notes.push(`--- ${match[1]} block ${index + 1} printed:\n${output.join("\n") || "(nothing)"}`);
}

console.log(notes.join("\n"));
console.log(problems.length ? `\nPROBLEMS (${problems.length}):\n- ${problems.join("\n- ")}` : "\nNo problems found.");
process.exit(problems.length ? 1 : 0);
