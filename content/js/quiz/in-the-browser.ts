import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "browser-why-parser-stops",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "concept",
      section: "why-a-script-stops-the-parser",
      kind: "single",
      prompt:
        '<p>The HTML parser reaches <code>&lt;script src="a.js"&gt;&lt;/script&gt;</code>, with no attributes. It could keep building the DOM while <code>a.js</code> downloads, yet it stops until the script has downloaded and run. Why?</p>',
      choices: [
        {
          id: "a",
          text: "The engine can only compile a script while the parser is idle, so the two cannot overlap.",
          why: "The stop is not about the engine at all. It is about what the script might do to the document the parser is building.",
        },
        {
          id: "b",
          text: "The script might write markup where it stands or read the DOM, and only running it tells which.",
          why: "document.write inserts markup right after the tag, and old pages expect a script to see exactly the elements above it. Without running the script the browser cannot know, so it stops.",
        },
        {
          id: "c",
          text: "Downloads are slower than parsing, so the parser pauses to leave the network free for the script.",
          why: "Bandwidth is not the reason: during the stop, the preload scanner starts other downloads anyway.",
        },
        {
          id: "d",
          text: "The DOM is locked while any file downloads, so that two threads never edit it at once.",
          why: "Downloads happen off the main thread and lock nothing. Stylesheets and images download while parsing carries on.",
        },
      ],
      answer: "b",
    },
    {
      id: "browser-async-during-stop",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "sequence",
      section: "four-ways-to-load-a-script",
      kind: "single",
      prompt:
        '<p>A page has <code>&lt;script src="polyfill.js"&gt;&lt;/script&gt;</code>, which finishes downloading at 120 ms, followed by <code>&lt;script src="ads.js" async&gt;&lt;/script&gt;</code>, which finishes at 10 ms. Both downloads start at 0 ms. In what order do the two scripts run?</p>',
      choices: [
        {
          id: "a",
          text: "polyfill.js first: an async script cannot run while the parser is stopped at another script.",
          why: "The parser stops; the event loop does not. While the parser waits, other tasks run, and that includes an async script that has arrived.",
        },
        {
          id: "b",
          text: "polyfill.js first: async scripts always run after the whole document has been parsed.",
          why: "That describes defer. An async script runs whenever its download finishes, which can be mid-parse or during a stop.",
        },
        {
          id: "c",
          text: "ads.js first: it runs on arrival, while the parser still waits for polyfill.js.",
          why: "Nothing makes an async script wait. It lands at 10 ms, during the parser's wait, and runs then, even though it is written later.",
        },
        {
          id: "d",
          text: "It changes from load to load, because async scripts run on a thread of their own.",
          why: "Every script runs on the main thread. With these arrival times the order is fixed: 10 ms comes before 120 ms.",
        },
      ],
      answer: "c",
    },
    {
      id: "browser-css-holds-script",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "diagnose",
      section: "why-a-script-stops-the-parser",
      kind: "single",
      prompt:
        "<p>DevTools shows <code>config.js</code>, a plain script in the head, finished downloading at 30 ms but started running at 40 ms. <code>site.css</code>, linked just above it, finished downloading at exactly 40 ms. Why did the script wait?</p>",
      choices: [
        {
          id: "a",
          text: "A classic script waits for the stylesheets above it, as it may read styles.",
          why: "Running before the CSS arrived could give the script wrong answers for styles and sizes, so it waits, and the parser waits with it.",
        },
        {
          id: "b",
          text: "CSS stops the parser, so it did not reach the script tag until 40 ms.",
          why: "A stylesheet never stops the parser. The parser reached the script tag at once and was waiting there.",
        },
        {
          id: "c",
          text: "Every script is compiled in the background for 10 ms before it is allowed to run.",
          why: "A fixed compile delay would not line up exactly with the stylesheet's arrival. The rule about earlier stylesheets does.",
        },
        {
          id: "d",
          text: "The browser waits for every download on the page before it runs the first script.",
          why: "Then the script would also have waited for images and later scripts. It waited only for the stylesheet above it.",
        },
      ],
      answer: "a",
    },
    {
      id: "browser-pick-loading",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "tradeoff",
      section: "four-ways-to-load-a-script",
      kind: "single",
      prompt:
        "<p>A page loads <code>vendor.js</code>, a library, and <code>app.js</code>, which uses the library and queries elements all over the page. Both are external classic scripts in the head. Which loading gives the fastest first paint without ever breaking <code>app.js</code>?</p>",
      choices: [
        {
          id: "a",
          text: "async on both, so that each one runs the moment it arrives.",
          why: "async keeps no order: on some loads app.js runs before vendor.js, or before the elements it queries have been parsed.",
        },
        {
          id: "b",
          text: "No attributes, with both tags moved to the very top of the head.",
          why: "Plain scripts stop the parser for both downloads, so the page stays blank. Moving them up starts the wait sooner; it does not end it sooner.",
        },
        {
          id: "c",
          text: "async on vendor.js and defer on app.js.",
          why: "On a slow connection the async library can arrive after app.js has already run, and app.js breaks.",
        },
        {
          id: "d",
          text: "defer on both: parallel downloads, run in order after parsing.",
          why: "The parser never stops, both scripts run after parsing in document order, and app.js always finds the library and the whole DOM.",
        },
      ],
      answer: "d",
    },
    {
      id: "browser-saving-never-drawn",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "diagnose",
      section: "where-your-code-fits-in-a-frame",
      kind: "single",
      prompt:
        '<p>A click handler sets <code>status.textContent = "Saving..."</code>, runs a 300 ms synchronous loop, then sets <code>status.textContent = "Saved"</code>. Users say they never see "Saving...". What is going on?</p>',
      choices: [
        {
          id: "a",
          text: "The browser keeps only the last textContent write made in one function.",
          why: 'Both writes happen, and the DOM really holds "Saving..." for 300 ms. What is missing is a frame that draws it.',
        },
        {
          id: "b",
          text: "The handler is one task, and the browser renders only between tasks.",
          why: 'Rendering waits for the task to finish. By then the text is "Saved", so that is the first thing drawn. End the task and let a frame happen before the loop.',
        },
        {
          id: "c",
          text: "It was drawn, but for too short a time for the eye to notice.",
          why: "300 ms is easy to see. The text was never drawn at all, because no frame can be painted in the middle of a task.",
        },
        {
          id: "d",
          text: "Setting textContent forces a layout that takes longer than the loop does.",
          why: "A text write only marks layout stale. Even a forced layout would not hide the text; the missing frame is the problem.",
        },
      ],
      answer: "b",
    },
    {
      id: "browser-frame-steps",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "sequence",
      section: "where-your-code-fits-in-a-frame",
      kind: "order",
      prompt:
        "<p>A click handler runs in a turn of the event loop in which a frame is also due. The handler queues a promise callback and a <code>requestAnimationFrame</code> callback. Put what happens in order.</p>",
      items: [
        { id: "task", text: "The click handler runs to completion" },
        { id: "micro", text: "The promise callback runs" },
        { id: "raf", text: "The requestAnimationFrame callback runs" },
        { id: "layout", text: "Style is recalculated and layout updated" },
        { id: "paint", text: "The frame is painted and handed to the compositor" },
      ],
      why: "A task runs to completion, then every microtask it queued runs. Only then, if a frame is due, does the browser update the rendering: animation callbacks first, so their changes make it into this frame, then style and layout, then paint.",
    },
    {
      id: "browser-slide-without-layout",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "tradeoff",
      section: "from-dom-to-pixels-style-layout-paint-composite",
      kind: "multi",
      prompt:
        "<p>A card slides 300 px to the right over half a second. Which of these ways of animating it avoid running layout on each frame? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "A CSS transition on <code>transform: translateX(300px)</code>",
          why: "transform changes neither geometry nor looks, so the browser moves the layer it already painted. In Chromium the compositor thread can do it even while the main thread is busy.",
        },
        {
          id: "b",
          text: "A CSS transition on <code>left</code> from 0 to 300px",
          why: "left is geometry, so every frame of the animation runs layout and paint on the main thread.",
        },
        {
          id: "c",
          text: "<code>requestAnimationFrame</code> callbacks that set <code>style.transform</code> each frame",
          why: "This skips layout as well. The callbacks themselves run on the main thread, so a busy thread still delays them; that is the cost compared with a CSS transition.",
        },
        {
          id: "d",
          text: "<code>requestAnimationFrame</code> callbacks that set <code>style.marginLeft</code> each frame",
          why: "margin is geometry, so each frame lays out the page again before it can paint.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "browser-thrash-estimate",
      chapter: "in-the-browser",
      level: "beginner",
      skill: "estimate",
      section: "forced-layout-when-reading-is-the-slow-part",
      kind: "single",
      prompt:
        '<p>A loop over 1,000 rows runs <code>row.style.height = row.offsetHeight + 4 + "px"</code> for each row, and every layout touches all 1,000 rows. Roughly how many row visits does layout make, compared with reading every height first and writing them all afterwards?</p>',
      choices: [
        {
          id: "a",
          text: "About 1,000,000, against about 1,000 for the batched version.",
          why: "Each read after a write forces a layout of all 1,000 rows, about 1,000 times. Batched, the reads share one valid layout and the writes are laid out once, in the frame.",
        },
        {
          id: "b",
          text: "About 1,000 either way, because reading a height is free.",
          why: "A read is free only while layout is valid. After a write it forces a whole new layout first.",
        },
        {
          id: "c",
          text: "About 2,000, against about 1,000: one layout per read and one per write.",
          why: "Writes never lay out by themselves, and each forced layout visits all 1,000 rows, not one.",
        },
        {
          id: "d",
          text: "About 1,000,000, against about 500,000: batching halves the work.",
          why: "Batching removes the forced layouts entirely, leaving one layout of 1,000 rows. The gap is a factor of about 1,000, not 2.",
        },
      ],
      answer: "a",
    },
  ],
};
