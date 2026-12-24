import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const ALLOWED = [
  "app/company-questions/coding/[id]/page.tsx",
  "app/company-questions/cs/[topic]/page.tsx",
  "app/company-questions/design/[id]/page.tsx",
  "app/company-questions/lld/[id]/page.tsx",
  "app/git/GitView.tsx",
  "app/interview/InterviewLanding.tsx",
  "app/interview/[chapter]/RoundView.tsx",
  "app/interview/questions/QuestionBank.tsx",
  "app/layout.tsx",
  "app/mock/Room.tsx",
  "app/mock/peer/PeerRoom.tsx",
  "app/questions/[id]/[[...slug]]/page.tsx",
  "components/chapter/ChapterKit.tsx",
  "components/check/CheckRunner.tsx",
  "components/check/ChoiceList.tsx",
  "components/check/OrderList.tsx",
  "components/check/RichHtml.tsx",
  "components/practice/BriefDescription.tsx",
  "components/practice/HintPanel.tsx",
  "components/topic/Journey.tsx",
  "components/topic/LevelPicker.tsx",
  "components/topic/TopicOutlineChapter.tsx",
  "components/topic/shell/LevelChoice.tsx",
];

const MEMBER_TEXT_DIRS = ["app/messages", "app/people", "app/groups", "app/tracker", "app/u", "app/admin"];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const sources = ["app", "components", "lib"].flatMap(walk);
const withRawHtml = sources.filter((f) => readFileSync(f, "utf8").includes("dangerouslySetInnerHTML")).sort();

describe("raw HTML", () => {
  test("only reviewed files inject raw HTML", () => {
    expect(withRawHtml.filter((f) => !ALLOWED.includes(f))).toEqual([]);
  });

  test("pages that show member-written text never inject raw HTML", () => {
    expect(withRawHtml.filter((f) => MEMBER_TEXT_DIRS.some((d) => f.startsWith(`${d}/`)))).toEqual([]);
  });

  test("the Q&A page injects only escaped JSON-LD", () => {
    const page = readFileSync("app/questions/[id]/[[...slug]]/page.tsx", "utf8");
    expect(page).toContain('.replace(/</g, "\\\\u003c")');
    expect(page.match(/dangerouslySetInnerHTML/g)?.length).toBe(1);
  });

  test("custom flashcards render through the safe Markdown component", () => {
    const view = readFileSync("app/flashcards/FlashcardsView.tsx", "utf8");
    expect(view).toMatch(/card\.mine \? \(\s*<Markdown source=\{card\.back\}/);
  });
});
