import { describe, expect, it } from "vitest";
import { LANGUAGES } from "@/lib/codeLanguages";
import { templatesFor } from "@/lib/playgroundTemplates";
import type { Polyglot } from "@/lib/polyglot/types";
import {
  canDebug,
  gradesIn,
  isHarnessKind,
  needsCases,
  needsWarmUp,
  QUICK_LANGS,
  runsLive,
  showsInlineResults,
  showsSubmit,
  skippedIn,
  starterIn,
  withFirstCaseCall,
} from "@/lib/practice/languages";

const ready: Polyglot = {
  ok: true,
  signature: {
    name: "twoSum",
    params: [
      { name: "nums", type: { k: "list", of: { k: "int" } } },
      { name: "target", type: { k: "int" } },
    ],
    returns: { k: "list", of: { k: "int" } },
  },
  tests: [{ name: "finds the pair", cases: [{ args: [[2, 7, 11], 9], expected: [0, 1] }] }],
  skipped: 2,
};
const failed: Polyglot = { ok: false, reason: "Could not load it." };
const exercise = { isFree: false, title: "Two Sum", starter: "function twoSum(nums, target) {}\n" };
const playground = { ...exercise, isFree: true };

describe("language capabilities", () => {
  it("runs live only in the web-friendly languages", () => {
    expect(["javascript", "typescript", "html", "css"].every((l) => runsLive(l as never))).toBe(true);
    expect(runsLive("python")).toBe(false);
  });

  it("debugs JavaScript, TypeScript and Python", () => {
    expect(canDebug("javascript") && canDebug("typescript") && canDebug("python")).toBe(true);
    expect(canDebug("ruby")).toBe(false);
  });

  it("shows inline results where the runner reports line numbers", () => {
    expect(showsInlineResults("python")).toBe(true);
    expect(showsInlineResults("typescript")).toBe(false);
  });

  it("warms the WebAssembly script runners before first use", () => {
    expect(["c", "cpp", "ruby", "php", "lua"].every((l) => needsWarmUp(l as never))).toBe(true);
    expect(needsWarmUp("python")).toBe(false);
  });

  it("grades through a harness only in the harness languages", () => {
    expect(isHarnessKind("python")).toBe(true);
    expect(isHarnessKind("cpp")).toBe(true);
    expect(isHarnessKind("js")).toBe(false);
    expect(isHarnessKind(null)).toBe(false);
  });

  it("needs test cases for exercises outside JavaScript and SQL", () => {
    expect(needsCases("python", false)).toBe(true);
    expect(needsCases("javascript", false)).toBe(false);
    expect(needsCases("sql", false)).toBe(false);
    expect(needsCases("python", true)).toBe(false);
  });
});

describe("quick languages", () => {
  it("lists the playground's six buttons in order, each a known language", () => {
    expect(QUICK_LANGS).toEqual(["javascript", "typescript", "python", "sql", "html", "css"]);
    for (const lang of QUICK_LANGS) expect(LANGUAGES[lang].label, lang).toBeTruthy();
  });
});

describe("submit and grading", () => {
  it("offers Submit in JavaScript and TypeScript, and where the cases grade", () => {
    expect(showsSubmit("javascript", true, null)).toBe(true);
    expect(showsSubmit("typescript", true, null)).toBe(true);
    expect(showsSubmit("python", true, null)).toBe(false);
    expect(showsSubmit("python", true, ready)).toBe(true);
    expect(showsSubmit("python", true, failed)).toBe(false);
    expect(showsSubmit("javascript", false, ready)).toBe(false);
  });

  it("counts skipped tests only where the language grades", () => {
    expect(gradesIn("python", ready)).toBe(true);
    expect(skippedIn("python", ready)).toBe(2);
    expect(skippedIn("javascript", ready)).toBe(0);
    expect(skippedIn("python", failed)).toBe(0);
  });
});

describe("starterIn", () => {
  it("opens the playground on the language's first template", () => {
    expect(starterIn("python", null, playground)).toBe(templatesFor("python")[0].code);
  });

  it("keeps the exercise starter in JavaScript and TypeScript and leaves SQL, HTML and CSS empty", () => {
    expect(starterIn("javascript", ready, exercise)).toBe(exercise.starter);
    expect(starterIn("typescript", null, exercise)).toBe(exercise.starter);
    expect(starterIn("sql", ready, exercise)).toBe("");
    expect(starterIn("html", ready, exercise)).toBe("");
    expect(starterIn("css", null, exercise)).toBe("");
  });

  it("writes a typed starter from the cases' signature", () => {
    const code = starterIn("python", ready, exercise);
    expect(code).toContain("def twoSum(nums: list[int], target: int) -> list[int]:");
  });

  it("explains why there is no starter while the cases load or after they fail", () => {
    const c = LANGUAGES.python.comment;
    expect(starterIn("python", null, exercise)).toBe(
      `${c} Two Sum\n${c} Loading…\n${c} Switch to JavaScript to solve it with its tests.\n`
    );
    expect(starterIn("python", failed, exercise)).toContain("Could not load it.");
  });
});

describe("withFirstCaseCall", () => {
  it("calls the function on the first case in JavaScript", () => {
    expect(withFirstCaseCall("let a;", "javascript", ready)).toBe("let a;\ntwoSum([2,7,11], 9);\n");
  });

  it("calls the function on the first case in Python through JSON", () => {
    expect(withFirstCaseCall("x = 1", "python", ready)).toBe(
      'x = 1\ntwoSum(*__import__("json").loads("[[2,7,11],9]"))\n'
    );
  });

  it("leaves the code alone without cases", () => {
    expect(withFirstCaseCall("x", "python", failed)).toBe("x");
    expect(withFirstCaseCall("x", "javascript", { ...ready, tests: [] })).toBe("x");
  });
});
