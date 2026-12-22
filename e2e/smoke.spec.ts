import { expect, test, type ConsoleMessage, type Locator, type Page } from "@playwright/test";
import { pool as poolAdvancedBacktracking } from "../content/dsa/quiz/dsa-advanced-backtracking";
import { pool as poolAdvancedDp } from "../content/dsa/quiz/dsa-advanced-dp";
import { pool as poolAdvancedGraphAlgorithms } from "../content/dsa/quiz/dsa-advanced-graph-algorithms";
import { pool as poolArraysStrings } from "../content/dsa/quiz/dsa-arrays-strings";
import { pool as poolBacktracking } from "../content/dsa/quiz/dsa-backtracking";
import { pool as poolBasicRecursion } from "../content/dsa/quiz/dsa-basic-recursion";
import { pool as poolBinarySearch } from "../content/dsa/quiz/dsa-binary-search";
import { pool as poolBitManipulation } from "../content/dsa/quiz/dsa-bit-manipulation";
import { pool as poolBstOperations } from "../content/dsa/quiz/dsa-bst-operations";
import { pool as poolComplexityAnalysis } from "../content/dsa/quiz/dsa-complexity-analysis";
import { pool as poolDesignProblems } from "../content/dsa/quiz/dsa-design-problems";
import { pool as poolDesignSimulation } from "../content/dsa/quiz/dsa-design-simulation";
import { pool as poolDivideConquer } from "../content/dsa/quiz/dsa-divide-conquer";
import { pool as poolDp1d } from "../content/dsa/quiz/dsa-dp-1d";
import { pool as poolDp2d } from "../content/dsa/quiz/dsa-dp-2d";
import { pool as poolDpStateMachines } from "../content/dsa/quiz/dsa-dp-state-machines";
import { pool as poolGamesProbabilityDp } from "../content/dsa/quiz/dsa-games-probability-dp";
import { pool as poolGraphProblems } from "../content/dsa/quiz/dsa-graph-problems";
import { pool as poolGraphStructure } from "../content/dsa/quiz/dsa-graph-structure";
import { pool as poolGraphsRepresentationTraversal } from "../content/dsa/quiz/dsa-graphs-representation-traversal";
import { pool as poolGreedy } from "../content/dsa/quiz/dsa-greedy";
import { pool as poolGridBfs } from "../content/dsa/quiz/dsa-grid-bfs";
import { pool as poolHashing } from "../content/dsa/quiz/dsa-hashing";
import { pool as poolHeapsPriorityQueues } from "../content/dsa/quiz/dsa-heaps-priority-queues";
import { pool as poolIntervals } from "../content/dsa/quiz/dsa-intervals";
import { pool as poolInterviewStrategy } from "../content/dsa/quiz/dsa-interview-strategy";
import { pool as poolJsToolkit } from "../content/dsa/quiz/dsa-js-toolkit";
import { pool as poolLinkedLists } from "../content/dsa/quiz/dsa-linked-lists";
import { pool as poolMath } from "../content/dsa/quiz/dsa-math";
import { pool as poolMatrixProblems } from "../content/dsa/quiz/dsa-matrix-problems";
import { pool as poolMinimumSpanningTree } from "../content/dsa/quiz/dsa-minimum-spanning-tree";
import { pool as poolMonotonicStackQueue } from "../content/dsa/quiz/dsa-monotonic-stack-queue";
import { pool as poolOrderedStructures } from "../content/dsa/quiz/dsa-ordered-structures";
import { pool as poolPrefixSums } from "../content/dsa/quiz/dsa-prefix-sums";
import { pool as poolRandomizationSampling } from "../content/dsa/quiz/dsa-randomization-sampling";
import { pool as poolSegmentFenwickTrees } from "../content/dsa/quiz/dsa-segment-fenwick-trees";
import { pool as poolSlidingWindow } from "../content/dsa/quiz/dsa-sliding-window";
import { pool as poolSortingAlgorithms } from "../content/dsa/quiz/dsa-sorting-algorithms";
import { pool as poolSparseTable } from "../content/dsa/quiz/dsa-sparse-table";
import { pool as poolStacksQueues } from "../content/dsa/quiz/dsa-stacks-queues";
import { pool as poolStringAlgorithms } from "../content/dsa/quiz/dsa-string-algorithms";
import { pool as poolSweepLineGeometry } from "../content/dsa/quiz/dsa-sweep-line-geometry";
import { pool as poolTopologicalPatterns } from "../content/dsa/quiz/dsa-topological-patterns";
import { pool as poolTreeProblems } from "../content/dsa/quiz/dsa-tree-problems";
import { pool as poolTrees } from "../content/dsa/quiz/dsa-trees";
import { pool as poolTries } from "../content/dsa/quiz/dsa-tries";
import { pool as poolTwoPointers } from "../content/dsa/quiz/dsa-two-pointers";
import { pool as poolUnionFind } from "../content/dsa/quiz/dsa-union-find";
import type { OrderQuestion, Question } from "../content/quiz-types";

const CHAPTER_ID = "dsa-binary-search";
const CHAPTER_PATH = `/dsa/${CHAPTER_ID}`;
const POOLS = [
  poolAdvancedBacktracking,
  poolAdvancedDp,
  poolAdvancedGraphAlgorithms,
  poolArraysStrings,
  poolBacktracking,
  poolBasicRecursion,
  poolBinarySearch,
  poolBitManipulation,
  poolBstOperations,
  poolComplexityAnalysis,
  poolDesignProblems,
  poolDesignSimulation,
  poolDivideConquer,
  poolDp1d,
  poolDp2d,
  poolDpStateMachines,
  poolGamesProbabilityDp,
  poolGraphProblems,
  poolGraphStructure,
  poolGraphsRepresentationTraversal,
  poolGreedy,
  poolGridBfs,
  poolHashing,
  poolHeapsPriorityQueues,
  poolIntervals,
  poolInterviewStrategy,
  poolJsToolkit,
  poolLinkedLists,
  poolMath,
  poolMatrixProblems,
  poolMinimumSpanningTree,
  poolMonotonicStackQueue,
  poolOrderedStructures,
  poolPrefixSums,
  poolRandomizationSampling,
  poolSegmentFenwickTrees,
  poolSlidingWindow,
  poolSortingAlgorithms,
  poolSparseTable,
  poolStacksQueues,
  poolStringAlgorithms,
  poolSweepLineGeometry,
  poolTopologicalPatterns,
  poolTreeProblems,
  poolTrees,
  poolTries,
  poolTwoPointers,
  poolUnionFind,
];
const QUESTIONS = new Map<string, Question>(
  POOLS.flatMap((pool) => pool.questions).map((question) => [question.id, question])
);

const PAGES = [
  { path: "/problems", heading: /problem/i },
  { path: "/certificates", heading: /Finish a track, get a certificate/ },
  { path: "/interview", heading: /From the first call to the offer/i },
  { path: "/mock", heading: /mock interview/i },
  {
    path: "/review",
    heading: /due today|nothing to review|Sign in to open your review queue|Remember it next month too/i,
  },
  { path: "/progress", heading: /Level \d+|Your progress/ },
  { path: "/today", heading: /Good (morning|afternoon|evening)|Still up|Hello|Sign in to see your day/ },
  { path: "/privacy", heading: /Privacy/ },
  { path: "/architecture", heading: /How this site is built/i },
  { path: "/git", heading: /Git/i },
];

const VERCEL_NOISE = /_vercel|vercel-scripts/i;

function collectProblems(page: Page): string[] {
  const problems: string[] = [];

  page.on("console", (msg: ConsoleMessage) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (VERCEL_NOISE.test(text) || text.startsWith("Failed to load resource")) return;
    problems.push(`console: ${text.slice(0, 200)}`);
  });

  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message.slice(0, 200)}`));

  page.on("response", (res) => {
    if (res.status() < 400 || VERCEL_NOISE.test(res.url())) return;
    problems.push(`${res.status()}: ${res.url().slice(0, 120)}`);
  });

  page.on("requestfailed", (req) => {
    if (VERCEL_NOISE.test(req.url())) return;
    problems.push(`failed: ${req.url().slice(0, 120)}`);
  });

  return problems;
}

async function hydrated(target: Locator) {
  await expect.poll(() => target.evaluate((el) => Object.keys(el).some((key) => key.startsWith("__react")))).toBe(true);
}

async function sidewaysOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

async function press(page: Page, target: Locator, key = "Enter") {
  await hydrated(target);
  await target.focus();
  await page.keyboard.press(key);
}

async function arrange(page: Page, question: OrderQuestion) {
  const check = page.locator("#check");
  const ids = question.items.map((item) => item.id);
  const rows = check.locator("li[data-item]");
  for (let target = 0; target < ids.length; target++) {
    const order = await rows.evaluateAll((els) => els.map((row) => row.getAttribute("data-item")));
    for (let from = order.indexOf(ids[target]); from > target; from--) {
      await press(page, check.locator(`[data-item="${ids[target]}"]`).getByRole("button", { name: /^Move up/ }));
      await expect(rows.nth(from - 1)).toHaveAttribute("data-item", ids[target]);
    }
  }
}

async function answerRight(page: Page, question: Question) {
  const check = page.locator("#check");
  if (question.kind === "order") return arrange(page, question);
  const right = question.kind === "multi" ? question.answers : [question.answer];
  for (const id of right) {
    const choice = check.locator(`[data-choice="${id}"] input`);
    await press(page, choice, "Space");
    await expect(choice).toBeChecked();
  }
}

async function trailProblems(page: Page, wide: boolean) {
  return page.evaluate((isWide) => {
    const problems: string[] = [];
    const stops = [...document.querySelectorAll<HTMLElement>("#steps > li:not([data-kind])")];
    const legs = [...document.querySelectorAll<HTMLElement>("#steps > li[data-kind]")];
    const lead = document.querySelector("#path-note")!.getBoundingClientRect();
    const hit = (a: DOMRect, b: DOMRect) =>
      a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const cards = stops.map((stop) => stop.querySelector(":scope > div")!.getBoundingClientRect());
    cards.forEach((card, i) => {
      if (hit(card, lead)) problems.push(`card ${i} covers the lead paragraph`);
      for (let k = i + 1; k < cards.length; k++) if (hit(card, cards[k])) problems.push(`card ${i} covers card ${k}`);
    });
    if (!isWide) return problems;
    stops.forEach((stop, i) => {
      const box = stop.getBoundingClientRect();
      const pole = stop.querySelector(":scope > span")!.getBoundingClientRect();
      const inside =
        pole.top >= box.top - 1 &&
        pole.bottom <= box.bottom + 1 &&
        pole.left >= box.left - 1 &&
        pole.right <= box.right + 1;
      if (!inside) problems.push(`flag pole ${i} leaves its stop`);
      const middle = (box.top + box.bottom) / 2;
      const leg = legs[i + 1]?.querySelector("svg")?.getBoundingClientRect();
      if (leg && Math.abs(leg.top - middle) > 2)
        problems.push(`trail after stop ${i} starts ${leg.top - middle}px off its pole`);
    });
    return problems;
  }, wide);
}

test("the home page loads with its heading and the Menu pill", async ({ page }) => {
  const problems = collectProblems(page);
  const response = await page.goto("/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Walk into the interview ready/i);
  await expect(page.getByRole("button", { name: "Menu", exact: true })).toBeVisible();
  expect(problems).toEqual([]);
});

test("the Menu opens and Escape closes it", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const menuButton = page.getByRole("button", { name: "Menu", exact: true });
  await hydrated(menuButton);
  await menuButton.click();
  const menu = page.getByRole("dialog", { name: /menu/ });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
});

test("a topic cover opens and its level picker link works", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("/notes", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/JavaScript/i);
  const pick = page.getByRole("link", { name: "Pick your level" });
  await hydrated(pick);
  await pick.click();
  await expect(page).toHaveURL(/\/level\/js$/);
  await expect(page.getByRole("group", { name: "Pick your level" })).toBeVisible();
  expect(problems).toEqual([]);
});

test("a chapter opens with its title and rail, and does not scroll sideways at 390 wide", async ({ page }) => {
  const problems = collectProblems(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/notes/scope", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Scope");
  const rail = page.getByRole("navigation", { name: "Chapters" });
  await expect(rail.locator("a[aria-current=page]")).toContainText("Scope");

  await page.setViewportSize({ width: 390, height: 844 });
  await hydrated(page.locator(".prose[data-enhanced]"));
  await expect.poll(() => sidewaysOverflow(page)).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

test("the path trail keeps every stop clear of the others with every exercise list open", async ({ page }) => {
  const problems = collectProblems(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/path/dsa/beginner", { waitUntil: "networkidle" });
  const steps = page.locator("#steps");
  await hydrated(
    steps
      .getByRole("button", { name: "Mark as read" })
      .or(steps.getByRole("link", { name: "Mark as read" }))
      .first()
  );
  const lists = steps.locator("details");
  await expect(steps.locator("details[open]")).toHaveCount(1);
  const total = await lists.count();
  expect(total).toBeGreaterThan(3);
  for (let i = 0; i < total; i++) {
    const list = lists.nth(i);
    if ((await list.getAttribute("open")) === null) await list.locator("summary").click();
  }
  await expect(steps.locator("details[open]")).toHaveCount(total);
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => trailProblems(page, true)).toEqual([]);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => trailProblems(page, false)).toEqual([]);
  await expect.poll(() => sidewaysOverflow(page)).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

test("the playground runs a JavaScript snippet and shows the output", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("/practice?id=free", { waitUntil: "networkidle" });
  const editor = page.locator(".cm-content");
  await expect(editor).toBeVisible();
  const run = page.getByRole("button", { name: "Run the code" });
  await hydrated(run);
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("console.log(6 * 7);\n");
  await run.click();
  await expect(page.locator("#view-console .line")).toContainText("42");
  await expect(page.locator(".run-status")).toContainText("ran");
  expect(problems).toEqual([]);
});

test("an exercise page opens, runs its code and grades a submission", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("/problems/ex-tdz-order", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/temporal dead zone/i);
  const editor = page.locator(".cm-content");
  await expect(editor).toContainText("function greetMember(name)");
  const run = page.getByRole("button", { name: "Run the code" });
  await hydrated(run);
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("console.log(1 + 1);\n");
  await run.click();
  await expect(page.locator("#view-console .line")).toContainText("2");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.locator("[data-verdict='fail']")).toBeVisible({ timeout: 30_000 });
  expect(problems).toEqual([]);
});

for (const { path, heading } of PAGES) {
  test(`${path} loads with its heading and no console error`, async ({ page }) => {
    const problems = collectProblems(page);
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status(), `${path} did not return 200`).toBe(200);
    await expect(page.locator("#main h1, #main h2").first()).toContainText(heading);
    expect(problems, `${path} logged problems`).toEqual([]);
  });
}

test("an unknown URL returns a real 404", async ({ page }) => {
  for (const path of ["/no-such-page", "/notes/no-such-chapter"]) {
    const response = await page.goto(path);
    expect(response?.status(), `${path} did not return 404`).toBe(404);
  }
});

test("a DSA chapter switches its code to Python and back to JavaScript", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
  const group = page.getByRole("group", { name: "Code language" });
  const python = group.getByRole("button", { name: "Python", exact: true });
  const javascript = group.getByRole("button", { name: "JavaScript", exact: true });
  const code = page.locator("#chapters [data-code]").first();
  await expect(code).toContainText("function binarySearch");
  await hydrated(python);
  await python.click();
  await expect(python).toHaveAttribute("aria-pressed", "true");
  await expect(code).toContainText("def binary_search");
  await expect(code).not.toContainText("function binarySearch");
  await expect(page.locator("[data-island=play]").getByText("Code · JavaScript only")).toBeVisible();
  await javascript.click();
  await expect(javascript).toHaveAttribute("aria-pressed", "true");
  await expect(code).toContainText("function binarySearch");
  expect(problems).toEqual([]);
});

test("a step-through demo fits a phone and marks the line it is on, and the chapter's headings skip no level", async ({
  page,
}) => {
  const problems = collectProblems(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dsa/dsa-heaps-priority-queues", { waitUntil: "networkidle" });
  const demo = page.locator(".prose .demo");
  await hydrated(page.locator(".prose[data-enhanced]"));
  await expect(demo.locator(".loop-step")).toHaveText("Step 1 of 8");
  await expect(demo.locator(".loop-code .hot")).toHaveText("const min = h[0];");
  await demo.getByRole("button", { name: /Next step/ }).click();
  await expect(demo.locator(".loop-step")).toHaveText("Step 2 of 8");
  await expect(demo.locator(".loop-code .hot")).toHaveText("h[0] = h.pop();");
  const overhang = await demo.evaluate((box) => {
    const edge = box.getBoundingClientRect().right;
    const panels = box.querySelectorAll(".loop-grid, .loop-code, .loop-box, .viz, .demo__ctl, .demo__note");
    return Math.max(0, ...Array.from(panels).map((node) => node.getBoundingClientRect().right - edge));
  });
  expect(overhang).toBeLessThanOrEqual(1);
  const skipped = await page.evaluate(() => {
    const levels = Array.from(document.querySelectorAll("h1, h2, h3, h4")).map((node) => Number(node.tagName[1]));
    return levels.filter((level, i) => i > 0 && level - levels[i - 1] > 1);
  });
  expect(skipped).toEqual([]);
  expect(problems).toEqual([]);
});

test("the binary search player steps forward and back", async ({ page }) => {
  await page.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
  const player = page.getByRole("group", { name: "Binary search player" });
  const next = player.getByRole("button", { name: "Next", exact: true });
  const back = player.getByRole("button", { name: "Back", exact: true });
  const step = player.locator("label");
  const narration = player.getByRole("status");
  await expect(step).toHaveText(/^Step 1 of \d+$/);
  await expect(back).toBeDisabled();
  const first = await narration.textContent();
  await hydrated(next);
  await next.click();
  await expect(step).toHaveText(/^Step 2 of \d+$/);
  await expect(narration).not.toHaveText(first ?? "");
  await expect(player.locator("li[aria-current=step] code")).toContainText("let lo = 0, hi = sorted.length - 1;");
  await back.click();
  await expect(step).toHaveText(/^Step 1 of \d+$/);
});

test("marking a DSA chapter read opens its check, and a keyboard user answers it and finishes", async ({ page }) => {
  await page.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
  const check = page.locator("#check");
  await expect(check.locator("fieldset")).toHaveCount(0);
  await page.getByRole("region", { name: "Finish" }).getByRole("link", { name: "Mark as read" }).click();
  await expect(check.getByRole("group", { name: "Question 1 of 5" })).toBeVisible();
  await expect(page).toHaveURL(/#check$/);

  const fieldset = check.locator("fieldset[data-question]");
  for (let at = 0; at < 5; at++) {
    const id = await fieldset.getAttribute("data-question");
    const question = QUESTIONS.get(id ?? "");
    if (!question) throw new Error(`the page asked "${id}", which is not in binary search's pool`);
    await answerRight(page, question);
    await press(page, check.getByRole("button", { name: "Check answer" }));
    await expect(check.locator("[data-verdict]")).toHaveText("Correct");
    const advance = check.getByRole("button", { name: /^(Next question|See result)$/ });
    const last = at === 4;
    await press(page, advance);
    if (!last) await expect(fieldset).not.toHaveAttribute("data-question", id ?? "");
  }

  await expect(check.getByRole("heading", { name: "Passed" })).toBeVisible();
  await expect(check.getByText("5 of 5", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Finish" }).getByRole("button", { name: "Mark as unread", pressed: true })
  ).toBeVisible();
});

test("the DSA home tells a passed chapter's check state in words", async ({ page }) => {
  await page.addInitScript(
    ({ chapterId }) => {
      localStorage.setItem(
        "jsnotes:progress",
        JSON.stringify({ chapters: { [chapterId]: { at: Date.now(), reviews: 0 } }, exercises: {} })
      );
      localStorage.setItem(
        "groundwork:quiz",
        JSON.stringify({
          v: 1,
          chapters: {
            [chapterId]: { attempts: 1, best: 5, lastAt: 5, passedAt: 5, markedAnyway: false, missed: [] },
          },
        })
      );
    },
    { chapterId: CHAPTER_ID }
  );
  await page.goto("/level/dsa", { waitUntil: "networkidle" });
  const entry = page.locator("#chapters li[data-kind]", { has: page.locator(`a[href="${CHAPTER_PATH}"]`) });
  await expect(entry.locator("[data-state]")).toHaveText("checked");
  await expect(page.locator("#beginner > summary")).toContainText("1 / 12 read");
  await expect(page.locator("[data-hero]")).toContainText("Not sure where you stand?");
  await expect(page.locator("#topic-primary")).toHaveCount(1);
});

test("the end-of-chapter popup opens once, Yes opens the check, and a dismissal never comes back", async ({
  page,
  browser,
}) => {
  const asked = (target: Page) => target.getByRole("dialog", { name: "Mark this chapter done?" });
  const finish = (target: Page) =>
    target.getByRole("region", { name: "Finish" }).getByRole("link", { name: "Mark as read" });
  const control = await browser.newContext({ baseURL: test.info().project.use.baseURL });
  const fresh = await control.newPage();

  async function freshReaderIsAsked() {
    await fresh.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
    await fresh.locator("[data-end-card]").scrollIntoViewIfNeeded();
    await fresh.keyboard.press("End");
    await expect(asked(fresh)).toBeVisible();
    await expect(asked(fresh)).toBeFocused();
  }

  async function atTheEnd() {
    await page.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
    await hydrated(finish(page));
    await finish(page).focus();
    await page.keyboard.press("End");
  }

  await page.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
  await expect(asked(page)).toHaveCount(0);

  await atTheEnd();
  const dialog = asked(page);
  await expect(dialog).toBeVisible();
  await expect(dialog).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: /^Yes/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Not yet" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: /^Yes/ })).toBeFocused();
  await page.keyboard.press("n");
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${CHAPTER_PATH}$`));
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(finish(page)).toBeFocused();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("groundwork:quiz") ?? "{}").chapters))
    .toMatchObject({ [CHAPTER_ID]: { popupDismissed: true } });

  await page.evaluate(() => localStorage.removeItem("groundwork:quiz"));
  await atTheEnd();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Not yet" }).click();
  await expect(dialog).toHaveCount(0);

  await atTheEnd();
  await freshReaderIsAsked();
  await expect(dialog).toHaveCount(0);

  await page.evaluate(() => localStorage.removeItem("groundwork:quiz"));
  await page.evaluate(
    (chapterId) =>
      localStorage.setItem(
        "jsnotes:progress",
        JSON.stringify({ chapters: { [chapterId]: { at: Date.now(), reviews: 0 } }, exercises: {} })
      ),
    CHAPTER_ID
  );
  await page.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
  await page.locator("[data-end-card]").scrollIntoViewIfNeeded();
  await page.keyboard.press("End");
  await freshReaderIsAsked();
  await expect(dialog).toHaveCount(0);

  await page.evaluate(() => localStorage.clear());
  await page.goto(`${CHAPTER_PATH}#check`, { waitUntil: "networkidle" });
  await page.keyboard.press("End");
  await freshReaderIsAsked();
  await expect(dialog).toHaveCount(0);

  await page.goto(CHAPTER_PATH, { waitUntil: "networkidle" });
  await atTheEnd();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /^Yes/ }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("#check").getByRole("group", { name: "Question 1 of 5" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("groundwork:quiz") ?? "{}").chapters))
    .toMatchObject({ [CHAPTER_ID]: { popupDismissed: true } });
  await expect(page).toHaveURL(/#check$/);
  await control.close();
});

const PLACEMENT_KEY = "groundwork:dsa:placement";
const SHARED_KEYS = ["jsnotes:progress", "jsnotes:activity", "jsnotes:level"];

async function seed(page: Page, entries: Record<string, string>) {
  await page.addInitScript((values) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
  }, entries);
}

function stored(page: Page, keys: string[]) {
  return page.evaluate((names) => names.map((name) => localStorage.getItem(name)), keys);
}

test("a first-time reader finds their level, lands on a plan and Continue skips what they tested out", async ({
  page,
}) => {
  const problems = collectProblems(page);
  await seed(page, {
    "jsnotes:activity": JSON.stringify({ days: { "2026-01-01": 1 } }),
    "jsnotes:level": JSON.stringify("advanced"),
  });
  await page.goto("/dsa", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/level\/dsa$/);
  await expect(page.locator("[data-door]")).toHaveCount(3);
  const before = await stored(page, SHARED_KEYS);

  const pick = page.locator('[data-door="pick"]');
  await hydrated(pick);
  await pick.click();
  await expect(page).toHaveURL(/\/level\/dsa#pick-level$/);
  await expect(page.getByRole("group", { name: "Pick your level" })).toBeInViewport();

  const find = page.locator('[data-door="placement"]');
  await hydrated(find);
  await find.click();
  await expect(page).toHaveURL(/\/dsa\/placement$/);
  const begin = page.locator("#placement-begin");
  await expect(begin).toBeEnabled();
  await hydrated(begin);
  await begin.click();

  const asked = page.locator("[data-placement-question]");
  await expect(asked).toBeVisible();
  await expect(asked.getByRole("button", { name: "Next" })).toBeDisabled();
  for (let guard = 0; guard < 18 && (await asked.count()) > 0; guard++) {
    const id = await asked.getAttribute("data-placement-question");
    const question = QUESTIONS.get(id ?? "");
    if (!question || question.kind !== "single") throw new Error(`unexpected placement question ${id}`);
    if (guard === 0) {
      const ids = await asked
        .locator("[data-choice]")
        .evaluateAll((items) => items.map((item) => item.getAttribute("data-choice")));
      await expect(asked.locator("fieldset")).toBeFocused();
      await page.keyboard.press(String(ids.indexOf(question.answer) + 1));
      await expect(asked.locator(`[data-choice="${question.answer}"] input`)).toBeChecked();
      await page.keyboard.press("Enter");
      await expect(asked.or(page.locator("#plan-heading"))).toBeVisible();
      continue;
    }
    await asked.locator(`[data-choice="${question.answer}"] input`).check();
    await asked.getByRole("button", { name: "Next" }).click();
    await expect(asked.or(page.locator("#plan-heading"))).toBeVisible();
  }

  await expect(page.locator("#plan-heading")).toBeFocused();
  await expect(page.locator("body")).not.toContainText(/\d+ of \d+ correct|score/i);
  await expect(page.locator("#plan-list a").first()).toBeVisible();
  const cont = page.locator("#plan-continue");
  const planStart = await cont.getAttribute("href");
  await expect(cont).toHaveAttribute("href", (await page.locator("#plan-list a").first().getAttribute("href")) ?? "");
  await expect(cont).not.toHaveAttribute("href", `/dsa/${CHAPTER_ID}`);
  expect(await stored(page, SHARED_KEYS)).toEqual(before);
  expect(await page.evaluate((key) => localStorage.getItem(key), PLACEMENT_KEY)).toContain('"mode":"quiz"');

  await page.goto("/level/dsa", { waitUntil: "networkidle" });
  await expect(page.locator("#topic-primary")).toHaveAttribute("href", planStart ?? "");
  await expect(page.locator("[data-door]")).toHaveCount(0);
  await expect(page.locator("[data-plan]")).toBeHidden();
  await page.locator("#pick-level-summary").click();
  await expect(page.locator("[data-plan]")).toBeVisible();

  await page.goto("/dsa/placement", { waitUntil: "networkidle" });
  await hydrated(page.locator("#plan-reset"));
  await page.locator("#plan-reset").click();
  await page.locator("#plan-reset-no").click();
  await expect(page.locator("#plan-reset")).toBeFocused();
  await page.locator("#plan-reset").click();
  await page.locator("#plan-reset-yes").click();
  await expect(page.locator("#placement-begin")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), PLACEMENT_KEY)).toBeNull();
  expect(await stored(page, SHARED_KEYS)).toEqual(before);
  expect(problems).toEqual([]);
});

test("a placed reader sees Revise earlier and can mark one done, and a reader with marks sees Re-check my level", async ({
  page,
}) => {
  await seed(page, {
    [PLACEMENT_KEY]: JSON.stringify({
      v: 1,
      record: {
        mode: "quiz",
        level: "intermediate",
        stages: [{ id: "route", correct: 2, asked: 2 }],
        testedOut: [CHAPTER_ID],
        allotted: [],
        takenAt: 1700000000000,
        seconds: 90,
      },
    }),
  });
  await page.goto("/dsa/placement", { waitUntil: "networkidle" });
  const revise = page.locator("#revise-earlier-list");
  await expect(revise).toBeVisible();
  await expect(page.locator("#plan-list")).not.toContainText("Complexity analysis");
  await expect(page.locator("#plan-continue")).toHaveAttribute(
    "href",
    (await page.locator("#plan-list a").first().getAttribute("href")) ?? ""
  );
  const link = revise.getByRole("link", { name: /Complexity analysis/ });
  await hydrated(link);
  await link.click();
  await expect(page).toHaveURL(/\/dsa\/dsa-complexity-analysis$/);
  const mark = page.getByRole("button", { name: /^Mark as read/ }).first();
  await hydrated(mark);
  await mark.click();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("jsnotes:progress") ?? "{}").chapters))
    .toHaveProperty("dsa-complexity-analysis");

  await page.goto("/level/dsa", { waitUntil: "networkidle" });
  const summary = page.locator("#pick-level-summary");
  await hydrated(summary);
  await summary.click();
  const recheck = page.locator("[data-plan] [data-recheck]");
  await expect(recheck).toHaveText("Re-check my level");
  const marks = await stored(page, ["jsnotes:progress"]);
  await recheck.click();
  await expect(page).toHaveURL(/\/dsa\/placement\?retake=1$/);
  await expect(page.locator("#placement-begin")).toBeVisible();
  expect(await stored(page, ["jsnotes:progress"])).toEqual(marks);
});

async function folded(page: Page, level: string) {
  return page.locator(`#${level}`).evaluate((el) => (el as HTMLDetailsElement).open);
}

test("the DSA home leads a first-time reader to check their level, and a placed reader sees their level, progress, up next and one Continue", async ({
  page,
}) => {
  const problems = collectProblems(page);
  await page.goto("/progress", { waitUntil: "networkidle" });
  await page.goto("/level/dsa", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("starting point");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("DSA");
  await expect(page.locator("header .head-back")).toContainText("Home");
  await expect(page.locator("header .head-back")).not.toContainText("Back to");
  await expect(page.locator("#topic-primary")).toHaveCount(1);
  await expect(page.locator("#topic-primary")).toHaveText(/Check my level/);
  await expect(page.locator("#topic-primary")).toHaveAttribute("href", "/dsa/placement");
  await expect(page.locator("[data-door]")).toHaveCount(3);
  await expect(page.locator('[data-door="beginning"]')).toHaveText("Start from the beginning");
  await expect(page.locator('[data-door="pick"]')).toHaveText("I'll pick a level myself");
  await expect(page.locator("[data-hero]")).toContainText(/\d+ questions?.*about \d+ minutes?/);
  await expect(page.locator("[data-teaser]")).toBeVisible();
  await expect(page.locator("[data-teaser]")).toContainText("Beginner");
  await expect(page.locator("[data-teaser]")).toContainText("Advanced");
  await expect(page.locator("[data-hero] [data-ring]")).toHaveCount(0);

  const targets = await page.locator("#chapters li a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(targets.length).toBeGreaterThan(30);
  expect(new Set(targets).size).toBe(targets.length);
  await expect(page.locator("#chapters details")).toHaveCount(3);
  await expect(page.locator("#beginner > summary")).toContainText("0 / 12 read");
  await expect(page.locator("#beginner > summary")).toContainText("not started");
  expect(await folded(page, "beginner")).toBe(true);
  expect(await folded(page, "intermediate")).toBe(false);
  expect(await folded(page, "advanced")).toBe(false);
  await expect(page.locator("#intermediate > summary")).toContainText("Starts with");

  const intermediate = page.locator("#intermediate > summary");
  await hydrated(intermediate);
  await press(page, intermediate);
  await expect.poll(() => folded(page, "intermediate")).toBe(true);
  await press(page, intermediate, "Space");
  await expect.poll(() => folded(page, "intermediate")).toBe(false);

  for (const level of ["intermediate", "advanced"]) {
    await page.goto(`/level/dsa#${level}`, { waitUntil: "networkidle" });
    await expect.poll(() => folded(page, level)).toBe(true);
  }
  await page.goto("/level/dsa#pick-level", { waitUntil: "networkidle" });
  await expect(page.getByRole("group", { name: "Pick your level" })).toBeInViewport();

  await page.setViewportSize({ width: 320, height: 700 });
  await expect.poll(() => sidewaysOverflow(page)).toBeLessThanOrEqual(0);

  await seed(page, {
    [PLACEMENT_KEY]: JSON.stringify({
      v: 1,
      record: {
        mode: "self",
        level: "intermediate",
        stages: [],
        testedOut: [],
        allotted: [],
        takenAt: 1700000000000,
        seconds: 0,
      },
    }),
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/level/dsa", { waitUntil: "networkidle" });
  await expect(page.locator("[data-door]")).toHaveCount(0);
  await expect(page.locator("[data-teaser]")).toHaveCount(0);
  await expect(page.locator("#topic-primary")).toHaveCount(1);
  await expect(page.locator("#topic-primary")).toHaveText(/^Start/);
  await expect(page.locator("#topic-primary")).toHaveAttribute("href", "/dsa/dsa-trees");
  await expect(page.locator("[data-hero]").getByRole("link", { name: /^(Start|Continue)/ })).toHaveCount(1);
  await expect(page.locator("[data-hero]")).toContainText("Intermediate");
  await expect(page.locator("[data-hero]")).toContainText(/Up next/i);
  await expect(page.locator("[data-hero]")).toContainText("Trees");
  await expect(page.locator("[data-hero] [data-ring]")).toHaveAttribute("aria-label", /^0 of \d+ chapters read$/);
  await expect(page.locator('[data-hero] [data-link="recheck"]')).toHaveText("Re-check my level");
  await expect(page.locator("[data-hero]")).not.toContainText("Not sure where you stand?");
  await expect(page.locator("#intermediate > summary")).toContainText("your level");
  expect(await folded(page, "intermediate")).toBe(true);
  expect(await folded(page, "beginner")).toBe(false);
  await expect(page.locator("#beginner > summary")).toContainText("Starts with");
  await expect(page.locator("#chapters li", { has: page.locator('a[href="/dsa/dsa-trees"]') }).last()).toContainText(
    "up next"
  );
  await expect(page.locator("#pick-level")).not.toHaveJSProperty("open", true);
  await expect(page.locator("[data-tool]")).toHaveCount(4);
  expect(problems).toEqual([]);
});

test("a placement run survives a reload and steps back, and only ?retake=1 starts a retake", async ({ page }) => {
  const problems = collectProblems(page);
  await seed(page, {
    [PLACEMENT_KEY]: JSON.stringify({
      v: 1,
      record: {
        mode: "self",
        level: "beginner",
        stages: [],
        testedOut: [],
        allotted: [],
        takenAt: 1700000000000,
        seconds: 0,
      },
    }),
  });
  await page.goto("/dsa/placement?retake=0", { waitUntil: "networkidle" });
  await expect(page.locator("#plan-heading")).toBeVisible();
  await page.goto("/dsa/placement?retake", { waitUntil: "networkidle" });
  await expect(page.locator("#plan-heading")).toBeVisible();

  await page.goto("/dsa/placement?retake=1", { waitUntil: "networkidle" });
  const keep = page.locator("#placement-keep");
  await hydrated(keep);
  await keep.click();
  await expect(page.locator("#plan-heading")).toBeFocused();
  expect(new URL(page.url()).search).toBe("");

  await page.goto("/dsa/placement?retake=1", { waitUntil: "networkidle" });
  const begin = page.locator("#placement-begin");
  await expect(begin).toBeEnabled();
  await hydrated(begin);
  await begin.click();
  const asked = page.locator("[data-placement-question]");
  const firstId = await asked.getAttribute("data-placement-question");
  const question = QUESTIONS.get(firstId ?? "");
  if (!question || question.kind !== "single") throw new Error(`unexpected placement question ${firstId}`);
  await asked.locator(`[data-choice="${question.answer}"] input`).check();
  await asked.getByRole("button", { name: "Next" }).click();
  await expect(asked).not.toHaveAttribute("data-placement-question", firstId ?? "");
  const secondId = await asked.getAttribute("data-placement-question");

  await page.reload({ waitUntil: "networkidle" });
  await expect(asked).toHaveAttribute("data-placement-question", secondId ?? "");
  await expect(page.getByRole("link", { name: /Leave the check/ })).toHaveAttribute("href", "/level/dsa");
  const previous = page.getByRole("button", { name: "Previous question" });
  await hydrated(previous);
  await previous.click();
  await expect(asked).toHaveAttribute("data-placement-question", firstId ?? "");
  await expect(page.getByRole("button", { name: "Previous question" })).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("corrupt saved data never takes a page down, and the bare /path/dsa and /dsa/ addresses land on real pages", async ({
  page,
}) => {
  const problems = collectProblems(page);
  await page.addInitScript(() => {
    localStorage.setItem("jsnotes:activity", "null");
    localStorage.setItem("jsnotes:progress", JSON.stringify({ chapters: { "dsa-trees": null, "dsa-hashing": true } }));
    localStorage.setItem("groundwork:quiz", "[1,2");
  });
  for (const path of ["/", "/progress", "/review"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.getByText("This page hit an error")).toHaveCount(0);
  }
  await expect(page.getByText(/20\d{3} days overdue|[1-9]\d{3,} days overdue/)).toHaveCount(0);

  await page.goto("/path/dsa", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/path\/dsa\/beginner$/);
  await page.goto("/dsa/", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/level\/dsa$/);
  expect(problems).toEqual([]);
});

test("the exercise page header keeps Run, Debug and Submit inside the bar at every desktop and tablet width", async ({
  page,
}) => {
  const problems = collectProblems(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/problems/ex-tdz-order", { waitUntil: "networkidle" });
  await hydrated(page.getByRole("button", { name: "Run the code" }));
  for (const width of [1800, 1440, 1180, 1100, 1024, 1001, 1000, 900, 768, 540, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() => {
      const bar = document.querySelector("header");
      if (!bar) return ["no header"];
      const frame = bar.getBoundingClientRect();
      return [...bar.querySelectorAll("button, a")]
        .map((el) => ({
          label: el.getAttribute("aria-label") ?? el.textContent?.trim() ?? "",
          box: el.getBoundingClientRect(),
        }))
        .filter(({ box }) => box.width > 0 && box.height > 0)
        .filter(
          ({ box }) =>
            box.top < frame.top - 0.5 ||
            box.bottom > frame.bottom + 0.5 ||
            box.left < -0.5 ||
            box.right > window.innerWidth + 0.5
        )
        .map(({ label }) => label);
    });
    expect(clipped, `${width} wide`).toEqual([]);
    await expect(page.getByRole("button", { name: "Run the code" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Submit" })).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test("the site footer is on every reading page once, follows the section, and stays out of the workspaces", async ({
  page,
}) => {
  const problems = collectProblems(page);
  for (const path of ["/", "/dsa/dsa-trees", "/company-questions", "/problems", "/about", "/progress"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const footer = page.getByRole("contentinfo", { name: "Site" });
    await expect(footer, path).toHaveCount(1);
    await expect(footer.getByRole("link", { name: "Privacy" })).toHaveCount(1);
    await expect(footer.getByRole("link", { name: "Accessibility" })).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  await page.goto("/dsa/dsa-trees", { waitUntil: "networkidle" });
  const footer = page.getByRole("contentinfo", { name: "Site" });
  await expect(footer.getByRole("link", { name: "DSA" })).toHaveAttribute("aria-current", "page");
  await expect(footer.getByRole("link", { name: "Company coding questions" })).toHaveCount(1);
  await page.goto("/system-design/sysdes-rate-limiting", { waitUntil: "networkidle" });
  await expect(footer.getByRole("link", { name: "System Design" })).toHaveAttribute("aria-current", "page");
  for (const path of ["/problems/ex-tdz-order", "/practice?id=free", "/whiteboard"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.getByRole("contentinfo", { name: "Site" }), path).toHaveCount(0);
  }
  expect(problems).toEqual([]);
});
