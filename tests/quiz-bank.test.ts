import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { javascriptQuiz } from "@/content/quizzes/javascript";
import { reactQuiz } from "@/content/quizzes/react";

const banks = [javascriptQuiz, reactQuiz];

describe.each(banks)("$name quiz bank", (bank) => {
  it("has unique ids, four distinct choices and a valid answer", () => {
    const ids = new Set<string>();
    for (const item of bank.items) {
      expect(ids.has(item.id), item.id).toBe(false);
      ids.add(item.id);
      expect(item.id.startsWith(bank.id === "javascript" ? "js-" : "react-"), item.id).toBe(true);
      expect(item.choices, item.id).toHaveLength(4);
      expect(new Set(item.choices).size, item.id).toBe(4);
      expect(item.answer, item.id).toBeGreaterThanOrEqual(0);
      expect(item.answer, item.id).toBeLessThan(4);
      expect(item.why.length, item.id).toBeGreaterThan(40);
      expect(item.prompt.trim().length, item.id).toBeGreaterThan(5);
    }
    expect(bank.items.length).toBeGreaterThanOrEqual(40);
  });

  it("covers every level", () => {
    const levels = new Set(bank.items.map((i) => i.level));
    expect([...levels].sort()).toEqual(["advanced", "beginner", "intermediate"]);
  });
});

describe("JavaScript output questions", () => {
  const runnable = javascriptQuiz.items.filter((i) => i.logs);
  it.each(runnable.map((i) => [i.id, i] as const))("%s prints what its answer says", (_id, item) => {
    const out = execFileSync(process.execPath, ["-e", item.code ?? ""], { encoding: "utf8", timeout: 5000 });
    const lines = out.replace(/\n$/, "").split("\n");
    expect(lines.join(", ")).toBe(item.choices[item.answer]);
  });
});
