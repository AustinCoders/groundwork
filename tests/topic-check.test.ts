import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { CheckQuestion, DesignPool } from "@/content/quiz-types";
import { chapters, topics } from "@/lib/content";
import { answerBalanceProblems, designPoolProblems } from "@/lib/designQuiz";
import { designPoolChapterIds, loadDesignPool } from "@/lib/designPool";
import { withHeadingIds } from "@/lib/headingToc";
import { predictBlockProblems } from "@/lib/predictBlocks";
import { duplicateIdProblems, type ChapterFacts } from "@/lib/quiz";
import { loadPool, poolChapterIds } from "@/lib/quizPool";
import { loadTopicPool, topicPoolChapterIds } from "@/lib/topicPool";

const POOL_DIRS = ["js", "react", "git", "typescript", "html", "css", "node"].map((dir) =>
  join(process.cwd(), "content", dir, "quiz")
);

const written = topics().flatMap((topic) => chapters(topic.id).filter((chapter) => chapter.ready));

function factsOf(chapterId: string): ChapterFacts | null {
  const found = written.find((chapter) => chapter.id === chapterId);
  if (!found) return null;
  return { id: found.id, levels: found.levels, sections: withHeadingIds(found.body).toc.map((item) => item.id) };
}

const pools: Record<string, DesignPool> = {};
for (const id of topicPoolChapterIds()) {
  const pool = await loadTopicPool(id);
  if (pool) pools[id] = pool;
}

describe("chapter self-checks outside DSA and System Design", () => {
  it("loads every registered pool", () => {
    expect(Object.keys(pools).sort()).toEqual(topicPoolChapterIds().sort());
  });

  it("has a pool file for exactly the chapters the registry lists", () => {
    const files = POOL_DIRS.filter((dir) => existsSync(dir)).flatMap((dir) =>
      readdirSync(dir)
        .filter((name) => name.endsWith(".ts"))
        .map((name) => name.slice(0, -3))
    );
    expect(files.sort()).toEqual(topicPoolChapterIds().sort());
  });

  for (const id of topicPoolChapterIds()) {
    it(`${id} reports no problem`, () => {
      expect(designPoolProblems(pools[id], factsOf(id), id)).toEqual([]);
    });
  }

  it("keeps question ids unique across every check pool", async () => {
    const all: Record<string, { questions: CheckQuestion[] }> = {};
    for (const id of poolChapterIds()) all[id] = (await loadPool(id))!;
    for (const id of designPoolChapterIds()) all[id] = (await loadDesignPool(id))!;
    for (const [id, pool] of Object.entries(pools)) all[id] = pool;
    expect(duplicateIdProblems(all)).toEqual([]);
  });

  it("does not favour one letter or the longest choice for the right answer", () => {
    expect(answerBalanceProblems(Object.values(pools).flatMap((pool) => pool.questions))).toEqual([]);
  });
});

describe("predict-the-output blocks", () => {
  for (const chapter of written.filter((c) => c.body.includes('class="predict"'))) {
    it(`${chapter.id} has well-formed predict blocks`, () => {
      expect(predictBlockProblems(chapter.body)).toEqual([]);
    });
  }

  it("flags a block whose answer is not one of its choices", () => {
    const html =
      '<div class="predict" data-answer="z"><p class="predict__ask">Predict</p><pre><code>1</code></pre><ul class="predict__choices"><li data-choice="a">1</li><li data-choice="b">2</li><li data-choice="c">3</li></ul><div class="predict__why"><p>Because.</p></div></div>';
    expect(predictBlockProblems(html).join("\n")).toMatch(/not a choice/);
  });

  it("flags a block with no explanation", () => {
    const html =
      '<div class="predict" data-answer="a"><p class="predict__ask">Predict</p><pre><code>1</code></pre><ul class="predict__choices"><li data-choice="a">1</li><li data-choice="b">2</li><li data-choice="c">3</li></ul></div>';
    expect(predictBlockProblems(html).join("\n")).toMatch(/no explanation/);
  });
});
