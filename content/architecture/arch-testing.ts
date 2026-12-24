import type { Chapter } from "../types";

export const archTesting: Chapter = {
  id: "arch-testing",
  num: "A3",
  title: "Tests and hooks",
  short: "Tests",
  levels: ["advanced"],
  practice: [],
  ready: true,
  subtitle: "1630 unit tests, 31 browser tests, and one test that checks what these pages say about the site.",
  body: `<h3>The shape of it</h3>
<p>
  There are three layers of checking, each slower than the one before:
</p>
<ul>
<li><strong>Git hooks</strong> on the author's machine, over staged files only.</li>
<li><strong>Vitest</strong> in Node, over data and pure logic. Most of the weight is here.</li>
<li><strong>Playwright</strong> in a real browser, against a production build: one small smoke spec.</li>
</ul>
<p>
  A GitHub workflow, <code>.github/workflows/check.yml</code>, runs <code>npm audit</code> over the production
  dependencies and <code>npm run check</code> on every pull request and on every push to <code>main</code>,
  <code>develop</code> or a <code>feature/</code>, <code>fix/</code>, <code>chore/</code>, <code>refactor/</code> or
  <code>test/</code> branch, then the production build and the smoke spec described below. An earlier, larger
  workflow ran about 570 browser tests and Lighthouse; it was removed, and the browser suite was cut to the smoke spec.
  Lighthouse still runs only by hand. The test counts in this chapter are counted from the
  working tree of the branch it was last edited on.
</p>

<h3>Unit tests: 144 files</h3>
<p>
  <code>vitest.config.mts</code> collects <code>tests/**/*.test.ts</code> and runs them in a Node
  environment with no DOM. No React component is mounted in a unit test. Two files render to static markup instead:
  <code>topic-shell</code> checks what the topic shell draws for a JavaScript-like and a DSA-like set of props, and
  <code>qa</code> checks the Markdown renderer. That is a decision with a cost. The risk in this codebase sits in
  hand-written content and in a few engines with real logic, so that is where the unit tests go; how components behave
  is left to the smoke spec and to looking.
</p>
<p>
  The heading's file count is checked by <code>tests/claims.test.ts</code>. The test counts below are from one run on
  23 December 2026, when the suite ran 4,907 tests (4,905 passed, 2 skipped) in about 100 seconds. They grow with the
  content, so read them as a snapshot.
</p>
<div class="table-scroll"><table>
<thead><tr><th>Area</th><th>Files</th><th>Tests</th><th>What they hold in place</th></tr></thead>
<tbody>
<tr><td>Mock interview, company questions, resume lab</td><td><code>mock*</code>, <code>company-*</code>, <code>qa</code>, <code>resume-*</code>: 20</td><td>2,344</td><td>How the interviewer adapts, how a session moves through its stages, the readiness score, every company question, round and board, and the resume lab</td></tr>
<tr><td>DSA and placement</td><td><code>dsa-*</code>, <code>placement*</code>, <code>play-*</code>, <code>quiz-*</code>: 18</td><td>522</td><td>The curriculum, the level check and its plan, the step-through players, and the question pools</td></tr>
<tr><td>System Design</td><td><code>system-design-*</code>: 3</td><td>278</td><td>The practice pools, the chapter quality rules and the design drills</td></tr>
<tr><td>Themes</td><td><code>theme-roles</code>, <code>theme-contract</code>, <code>contrast</code>: 3</td><td>540</td><td>Role tokens instead of fixed colours in every stylesheet, a complete block for every theme, and the contrast of text and role colours in all nine</td></tr>
<tr><td>Accounts</td><td><code>account-*</code>, <code>profile-*</code>, <code>backup-codes</code>: 6</td><td>76</td><td>Sign-in, the profile, the sync merge rules and the backup codes</td></tr>
<tr><td>Database</td><td><code>db/*</code>: 4</td><td>87</td><td>Every Supabase migration applied in order to PGlite, row-level security and grants checked in the catalog, and the access rules for accounts, chat and certificates acted out as anon, two users and the service role</td></tr>
<tr><td>Everything else</td><td>73</td><td>1,147</td><td>Content integrity, the site's claims about itself, SEO, the search budget, the privacy page, the playground's runtimes, the comment checker, the push hook and the rest</td></tr>
</tbody>
</table></div>
<p>
  The largest files are <code>company-dsa.test.ts</code> with 530 tests and <code>theme-roles.test.ts</code> with
  505. Both are a handful of checks repeated for every question or every CSS module. The hand-written ones are
  smaller: <code>mock-engine.test.ts</code> has 37, and the content file, <code>content.test.ts</code>, has 22. Its
  checks are mistakes that were really made while writing, such as:
</p>
<ul>
<li>a chapter marked ready with an empty body</li>
<li><code>&lt;pre&gt;</code> and <code>&lt;code&gt;</code> tags that do not balance, which puts half a chapter inside a code block</li>
<li>a diagram with no <code>aria-label</code></li>
<li>an exercise pointing at a chapter that does not exist</li>
</ul>

<h3>The test that keeps these pages honest</h3>
<p>
  <code>tests/claims.test.ts</code> exists because this topic is full of numbers. It works out the
  real figures from <code>lib/content</code>: written chapters, outlines, exercises, interview rounds
  and topics. It builds the exact sentence each figure appears in, reads the source file as plain
  text, and expects to find that sentence.
</p>
<p>
  It checks sentences in the chapters of this topic, the README and a few pages, plus counts it reads from the code
  itself: the smoke spec, the CSS files and the test files. <code>npm run claims:sync</code> rewrites most of those
  sentences when a count changes. One of them is in the scaling chapter. It expects the text <code>Writing the N outlined chapters</code>,
  with N computed from the data. Write one more outline and the test fails until the sentence is
  updated.
</p>
<p>
  The test does not check whether a claim is wise. It only stops a claim from going stale in
  silence, which is how the old versions of these chapters went wrong: they were true when written
  and then drifted.
</p>

<h3>Browser tests: one smoke spec, 31 tests</h3>
<p>
  <code>playwright.config.ts</code> starts <code>npm run start</code> on port 3100. That is the
  production build, not the dev server, because dev mode double-invokes effects and serves
  unminified code, so <code>npm run build</code> comes first. <code>npm run test:e2e</code> then runs the spec in about ten
  seconds on three workers, with no retries unless <code>CI</code> is set, in which case it retries a failed test once and
  fails the run if anyone left a <code>test.only</code> behind.
</p>
<div class="table-scroll"><table>
<thead><tr><th>Spec</th><th>Tests</th><th>Covers</th></tr></thead>
<tbody>
<tr><td><code>smoke.spec.ts</code></td><td>31</td><td>10 pages load with their heading and no console error; 21 flows (the home page with its heading and the Menu pill, the Menu opening and closing on Escape, a topic cover and its level picker link, a chapter with its rail and no sideways scroll at 390 pixels wide, the path trail with every exercise list open and no stop covering another, the playground running a JavaScript snippet, an exercise page running code and grading a submission, unknown URLs returning a real 404, a DSA chapter switching its code to Python and back, the binary search player stepping forward and back, marking a DSA chapter read opening its check that a keyboard user answers and finishes, the DSA home page telling a passed chapter's check state in words, and the end-of-chapter popup opening once, Yes opening the check and a dismissal never coming back, a first-time reader arriving from the old /dsa address, finding their level and landing on a plan that Continue follows past the chapters they tested out with the shared storage keys untouched, and a placed reader opening and marking a Revise earlier chapter while a reader with marks sees Re-check my level, the DSA home leading a first-time reader to Check my level with a three-stop preview and a journey of three stages that fold open and shut by keyboard and open from a link, and a placed reader seeing their level, progress ring, up-next card and one Continue button with the plan inside its closed details, and a placement run that survives a reload and steps back while only ?retake=1 starts a retake)</td></tr>
</tbody>
</table></div>
<p>
  The ten pages are the problems list, certificates, Today, the interview book, the mock interview, review, progress, privacy, this section and
  the Git guide. A test that clicks first waits for the element to be hydrated, by looking for the property React puts on a
  DOM node once it owns it, so it cannot click before the handler exists and nothing in the spec sleeps. It ignores requests
  to <code>/_vercel/</code>. Those scripts exist only on Vercel's edge, so they return 404 locally every time.
</p>
<div class="bx is-ref">
<span class="ttl">What the cut removed</span>
<p>
  The old suite also ran axe over every page and state in all nine themes at two widths, opened every written chapter at 390
  pixels wide, probed the composition of every hero stage in every theme and font, and covered the tour, the interview book,
  the mock room, review, progress, the workbench, the whiteboard and keyboard focus in detail, including checks that nothing
  flashes the wrong state before hydration. None of that is checked in a browser any more. What still guards the colours is
  <code>tests/contrast.test.ts</code> and the theme tests, which read the tokens of all nine themes in Node. Layout, overflow,
  focus and hydration behaviour on those pages are now checked by looking.
</p>
</div>

<h3>Before code leaves the machine</h3>
<p>
  <code>.husky/pre-commit</code> runs <code>lint-staged</code> over the staged files only:
</p>
<ul>
<li>ESLint with fixes, then Prettier, for <code>.ts</code>, <code>.tsx</code> and <code>.mjs</code></li>
<li>Prettier for CSS, Markdown, JSON, HTML, YAML and <code>.mts</code></li>
<li>cspell for every staged file, whatever its type</li>
</ul>
<p>
  <code>.husky/pre-push</code> runs <code>npm run comments</code>, then a script that prunes old Vercel deployments
  only when the push is started with <code>GW_VERCEL_CLEANUP=1</code>. This project keeps its source free
  of comments, and <code>scripts/comments.mjs</code> enforces that:
</p>
<ul>
<li>It parses each tracked <code>.ts</code>, <code>.tsx</code>, <code>.js</code>, <code>.mjs</code>, <code>.cjs</code> and <code>.css</code> file with the TypeScript compiler's own scanner. So a <code>//</code> inside a string, a template, a regular expression or JSX text is correctly left alone.</li>
<li>It skips <code>public/</code>, <code>docs/</code>, <code>node_modules/</code> and <code>.next/</code>.</li>
<li>It keeps the directives that tools read: <code>eslint-disable</code>, <code>@ts-expect-error</code>, <code>webpackIgnore</code>, <code>prettier-ignore</code>, <code>cspell:</code> and a few more.</li>
<li>With <code>--fix</code>, it removes each comment together with the line it sat on, then runs Prettier over the files it changed.</li>
</ul>
<p>
  Five unit tests cover the checker.
</p>
<div class="bx is-ref">
<span class="ttl">The rule has two doors</span>
<p>
  The check runs in the pre-push hook and in <code>npm run check</code>. A push with
  <code>--no-verify</code>, or a commit made in the GitHub web editor, skips the hook; CI still runs
  <code>npm run check</code> on that push, but only after the commit is already on GitHub.
</p>
</div>

<h3>What runs, and when</h3>
<p>
  On the author's machine nothing runs by itself except the two git hooks. On GitHub, <code>check.yml</code> runs the
  first three commands below on every pull request and every push to a working branch, <code>develop</code> or
  <code>main</code>. Lighthouse runs only when someone asks.
</p>
<div class="table-scroll"><table>
<thead><tr><th>Command</th><th>What it runs</th></tr></thead>
<tbody>
<tr><td><code>npm run check</code></td><td>Typecheck, lint, the comment check, formatting, spelling and the unit tests</td></tr>
<tr><td><code>npm run build</code></td><td>The production build, which type-checks again and renders every page; Vercel runs the same command</td></tr>
<tr><td><code>npm run test:e2e</code></td><td>The smoke spec, against the build</td></tr>
<tr><td><code>npm run build</code> then <code>npm run test:perf</code></td><td>The Lighthouse budgets in <code>.lighthouserc.json</code>, three runs on three URLs, started through <code>npx</code></td></tr>
</tbody>
</table></div>
<p>
  Pushing a branch is also a check. Vercel builds a preview of every pushed branch and reports it as a commit status called
  <code>Vercel</code>, with a URL to open. Vercel runs the build but not the linters or the tests.
</p>
<p>
  Lighthouse runs through <code>npx</code> rather than from the project's own dependencies. The CLI pulls in an old
  Lighthouse and Puppeteer, and that was thirteen advisories the lockfile did not need for a tool that only runs when someone asks.
</p>

<h3>What the Dependabot runs showed</h3>
<p>
  The failed runs on Dependabot's pull requests show each layer doing its job. Dependabot version updates were turned
  off on 22 December 2026; dependencies are now updated by hand on a <code>chore/</code> branch, and that branch is
  checked by CI like any other push:
</p>
<ul>
<li>
  <strong>The Pyodide bump</strong> failed in <code>wasm-assets.test.ts</code>: "expected 314.0.6 to
  be 314.0.7". The CDN URL uses a version typed into <code>lib/wasmAssets.ts</code>, and the test
  refuses to let <code>package.json</code> and that constant disagree.
</li>
<li>
  <strong>The dev-tooling group</strong> failed at <code>npm ci</code> in 23 seconds. A newer Vite
  wanted a newer esbuild than the exact 0.25.12 the project pins.
</li>
<li>
  <strong>The Next group</strong> failed on Lighthouse, on a single slow run. That run is why there
  are now three.
</li>
</ul>`,
};
