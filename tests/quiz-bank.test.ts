import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { gitQuiz } from "@/content/quizzes/git";
import { javascriptQuiz } from "@/content/quizzes/javascript";
import { reactQuiz } from "@/content/quizzes/react";
import { systemDesignQuiz } from "@/content/quizzes/system-design";
import { builtInDeckMeta } from "@/lib/flashcards/builtIn";
import { bankLabel, bankOfItem, QUIZ_BANKS, QUIZ_ITEM_ID } from "@/lib/quizBanks";

const banks = [javascriptQuiz, reactQuiz, systemDesignQuiz, gitQuiz];

describe.each(banks)("$name quiz bank", (bank) => {
  it("has unique ids, four distinct choices and a valid answer", () => {
    const ids = new Set<string>();
    for (const item of bank.items) {
      expect(ids.has(item.id), item.id).toBe(false);
      ids.add(item.id);
      expect(QUIZ_ITEM_ID.test(item.id), item.id).toBe(true);
      expect(bankOfItem(item.id), item.id).toBe(bank.id);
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

describe("the list of quiz banks", () => {
  it("names every bank once with its own id prefix", () => {
    expect(QUIZ_BANKS.map((b) => b.id).sort()).toEqual(banks.map((b) => b.id).sort());
    expect(new Set(QUIZ_BANKS.map((b) => b.prefix)).size).toBe(QUIZ_BANKS.length);
    expect(bankLabel("system-design")).toBe("System Design");
    expect(bankLabel("mixed")).toBe("Mixed");
    expect(bankOfItem("nope-001")).toBeNull();
  });

  it("turns every bank into a flashcard deck", () => {
    const decks = builtInDeckMeta();
    for (const bank of banks) {
      expect(decks.find((d) => d.id === bank.id)?.ids, bank.id).toHaveLength(bank.items.length);
    }
  });

  it("keeps answers short enough to read on a card", () => {
    for (const bank of banks) {
      for (const item of bank.items) expect(item.choices[item.answer].length, item.id).toBeLessThanOrEqual(160);
    }
  });
});

describe.each([systemDesignQuiz, gitQuiz])("$name answer lengths", (bank) => {
  const longest = (choices: string[], answer: number) =>
    Math.max(...choices.filter((_, i) => i !== answer).map((c) => c.length));

  it("does not give the answer away by being the longest choice", () => {
    const giveaways = bank.items.filter((i) => i.choices[i.answer].length > longest(i.choices, i.answer));
    expect(giveaways.length / bank.items.length).toBeLessThanOrEqual(0.4);
  });

  it("never makes the right answer far longer than every wrong one", () => {
    for (const item of bank.items) {
      expect(item.choices[item.answer].length, item.id).toBeLessThanOrEqual(1.3 * longest(item.choices, item.answer));
    }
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
