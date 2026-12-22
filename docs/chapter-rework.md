# Chapter rework

How a written chapter is brought up to `docs/content-standard.md`. The reference chapter is `content/js/this-keyword.ts` (B12): copy its shape, not its words.

## What one reworked chapter contains

- 3,500 to 5,000 words of prose (at most 6,000), plain and specific. Keep what the old chapter does well; rewrite what is thin; fix anything inaccurate.
- An outline of `<h3>` sections that derives the idea, then edge cases, trade-offs and cost.
- One hand-traced worked example: an `<h4>Dry run: ...</h4>` and a table.
- At least one hand-drawn `<figure><svg class="dg">` using the existing classes (`box`, `boxg`, `boxy`, `boxr`, `ln`, `lng`, `lnr`, `dash`, `lbl`, `sm`, `rd`, `gr`, `rough`, `marker-end="url(#arrow)"`), with a `<figcaption>`.
- 2 to 4 predict-the-output blocks:

  ```html
  <div class="predict" data-answer="b">
    <p class="predict__ask">Predict the output</p>
    <pre><code>...</code></pre>
    <ul class="predict__choices">
      <li data-choice="a"><code>...</code></li>
      <li data-choice="b"><code>...</code></li>
      <li data-choice="c"><code>...</code></li>
    </ul>
    <div class="predict__why"><p>...</p></div>
  </div>
  ```

- At least one `<div class="try"><pre><code>...</code></pre></div>` block. Readers can edit and run it. For React, `<div class="try" data-run="react">` renders a component called `App` in a live preview, with `React`, `useState` and the other hooks in scope.
- For TypeScript, add `data-lang="ts"` to a try or predict block: the code is transpiled, then run.
- Put interactive blocks after the first `<h3>`: some topics drop anything before it.
- `<h3>Interview questions</h3>` with 3 to 5 questions: an `<h4>` each, a "Model answer." paragraph, a "Follow-up:" paragraph with a written answer of 3 to 5 lines, one `<div class="warn">` trap, and a short list of recognition cues. Then a `<div class="say">` and the "Before you move on" box.
- Practice: every exercise the chapter lists has 3 hints and 6 or more tests. Weak ones are replaced, not padded.
- A self-check pool of 5 to 8 questions in `content/<topic>/quiz/<chapter-id>.ts`, registered in `lib/topicPool.ts`.
- 2 to 6 sources in `content/sources/<topic>.ts`.

## Rules for the markup

- The body is a template string: no backticks and no `${` anywhere in it.
- Escape `<`, `>` and `&` inside `<pre><code>` as `&lt;`, `&gt;`, `&amp;`. Comments in code use `<span class="c">// ...</span>`.
- Code runs in a strict async function in a Web Worker: top-level `this` is `undefined`, there is no DOM, and `console.log` prints strings plainly.
- Every code claim is run before it is written down. Every number, version and API claim is checked for 2026.

## Working on a batch

Each chapter is prepared in its own folder outside the repository, with:

- `chapter.ts`: the whole chapter file, importing the type from `/home/claude/gw/content/types`.
- `quiz.ts`: the pool, importing the type from `/home/claude/gw/content/quiz-types`.
- `exercises.json`: new or replacement exercises (the `Exercise` shape), or `[]`.
- `sources.json`: the chapter's full source list.

Check a folder with `npx tsx scripts/check-rework.mts <folder>`. It prints every predict and try block's real output, so each stated answer can be compared, and lists any problem. A batch is merged into the repository by `python3 scripts/merge-rework.py <topic> <ids...>`, one script with an explicit list of chapters, then `npm run claims:sync`, `npm run check` and `npm run build`.
