import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "setup-document-in-node",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "diagnose",
      section: "the-language-and-the-place-it-runs",
      kind: "single",
      prompt:
        "<p>A file works in the browser. Run with <code>node app.js</code>, it prints its first <code>console.log</code> line and then stops with <code>ReferenceError: document is not defined</code>. What is the real cause?</p>",
      choices: [
        {
          id: "a",
          text: "Node uses an older JavaScript engine that does not support document yet.",
          why: "Node uses V8, the same engine as Chrome. document was never part of the language in any engine; a browser adds it.",
        },
        {
          id: "b",
          text: "document is supplied by the browser as host, and Node is a runtime with no page.",
          why: "The ECMAScript language has no document, no network and no output. Each runtime adds its own APIs, and a page's document only exists where there is a page.",
        },
        {
          id: "c",
          text: "The file has a syntax error that Node is stricter about than the browser.",
          why: "A syntax error would stop the file before its first line ran. Here line 1 printed, so the file parsed fine and failed while running.",
        },
        {
          id: "d",
          text: "document must be declared with const before use when the code runs in Node.",
          why: "Declaring your own document variable would hide the error but give you no page to work with. The missing piece is the host, not a declaration.",
        },
      ],
      answer: "b",
    },
    {
      id: "setup-syntax-error-first-line",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "diagnose",
      section: "the-engine-reads-everything-before-it-runs-anything",
      kind: "single",
      prompt:
        '<p>A 300-line script starts with <code>console.log("starting")</code>. After an edit near line 250, the page shows nothing from the script, not even <code>starting</code>, and the console shows one <code>SyntaxError</code>. Why did line 1 not run?</p>',
      choices: [
        {
          id: "a",
          text: "The engine parses the whole script before running it, and the parse failed.",
          why: "Parsing reads and checks all of the text first. A script that does not parse never starts, so even the lines above the mistake never run.",
        },
        {
          id: "b",
          text: "The console only shows the most recent message, so starting was overwritten.",
          why: "The console keeps every message. Nothing was printed, because nothing in that script ran.",
        },
        {
          id: "c",
          text: "The engine ran line 1, then undid its effects when the error was found.",
          why: "Engines do not roll back output. A runtime error leaves earlier lines' effects in place; this one stopped the script before any line ran.",
        },
        {
          id: "d",
          text: "A SyntaxError always stops every script on the page, including this one.",
          why: "Each classic script is parsed on its own. Other scripts on the page still run; only the one that failed to parse is skipped.",
        },
      ],
      answer: "a",
    },
    {
      id: "setup-dynamic-versus-weak",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "concept",
      section: "dynamic-and-weak-how-javascript-treats-types",
      kind: "single",
      prompt:
        '<p>In both Python and JavaScript a variable can hold a number and later a string. Yet <code>"5" + 2</code> raises a <code>TypeError</code> in Python and gives <code>"52"</code> in JavaScript. Which statement describes the difference correctly?</p>',
      choices: [
        {
          id: "a",
          text: "Python checks types before running and JavaScript checks them while running.",
          why: "Both check while running: both are dynamically typed, which is why a variable can change type in each. The difference is what happens at the check.",
        },
        {
          id: "b",
          text: "JavaScript strings are numbers internally, so adding them never needs a check.",
          why: "Strings and numbers are separate types in JavaScript. The + operator sees a string and chooses to convert the other side and join.",
        },
        {
          id: "c",
          text: "Both are dynamic; JavaScript is weak and converts, Python is strong and refuses.",
          why: 'Dynamic answers when types are checked, and weak or strong answers what happens on a mismatch. JavaScript converts 2 to "2" and joins; Python raises an error.',
        },
        {
          id: "d",
          text: "Python is weakly typed and JavaScript is strongly typed, so JavaScript converts.",
          why: "This has the words reversed. A strongly typed language refuses the mismatch; a weakly typed one converts and carries on.",
        },
      ],
      answer: "c",
    },
    {
      id: "setup-busy-loop-timer",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "estimate",
      section: "one-thread-one-thing-at-a-time",
      kind: "single",
      prompt:
        "<p>A click handler calls <code>setTimeout(save, 0)</code> and then runs a loop that takes about 2 seconds. Roughly when does <code>save</code> run, measured from the click?</p>",
      choices: [
        {
          id: "a",
          text: "Almost at once, because a 0 ms timer interrupts the loop to run.",
          why: "Nothing interrupts running JavaScript. The timer's function waits in a queue until the call stack is empty.",
        },
        {
          id: "b",
          text: "Never, because the timer expired while the thread was busy and was dropped.",
          why: "Expired timers are not dropped. Their functions wait in the task queue and run when the thread is free.",
        },
        {
          id: "c",
          text: "At some random point during the loop, chosen by the runtime's scheduler.",
          why: "The order is not random. A task only runs between pieces of JavaScript, never in the middle of one.",
        },
        {
          id: "d",
          text: "About 2 seconds later, once the handler has finished.",
          why: "The delay is a minimum, not a promise. The loop holds the only thread, so save runs once the stack is empty, about 2 seconds after the click.",
        },
      ],
      answer: "d",
    },
    {
      id: "setup-event-loop-order",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "sequence",
      section: "one-thread-one-thing-at-a-time",
      kind: "order",
      prompt:
        '<p>This code runs: <code>console.log("A"); setTimeout(() =&gt; console.log("B"), 0); Promise.resolve().then(() =&gt; console.log("C")); console.log("D");</code>. Put the four lines of output in the order they appear.</p>',
      items: [
        { id: "a", text: "A" },
        { id: "d", text: "D" },
        { id: "c", text: "C" },
        { id: "b", text: "B" },
      ],
      why: "Synchronous code runs to the end first, so A then D. When the stack empties, the microtask queue is emptied completely, so the promise's C comes next. Only then does the event loop take a task, the timer's B, even though its delay was 0 ms.",
    },
    {
      id: "setup-keyword-policy",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "tradeoff",
      section: "variables-const-let-and-var",
      kind: "single",
      prompt:
        "<p>A team is writing its first style guide for new code. One developer proposes <code>var</code> everywhere because it never throws when read early. Which rule gives readers the most help and catches the most bugs?</p>",
      choices: [
        {
          id: "a",
          text: "var everywhere, because a quiet undefined is safer than a thrown error.",
          why: "A quiet undefined is the problem: the bug shows up later, far from the line that caused it. let and const throw on the wrong line.",
        },
        {
          id: "b",
          text: "const by default, let only for names that are reassigned, and no var.",
          why: "const tells the reader the name never changes, let marks the few that do, and both are block-scoped and throw if read too early.",
        },
        {
          id: "c",
          text: "let everywhere, so any name can be reassigned later without editing it.",
          why: "This works, but it throws away information: a reader can no longer tell which names stay fixed, so every one must be tracked.",
        },
        {
          id: "d",
          text: "const everywhere, including counters, so values can never change by accident.",
          why: "A counter must be reassigned, and reassigning a const throws a TypeError. const fits most names, not all of them.",
        },
      ],
      answer: "b",
    },
    {
      id: "setup-strict-silent-failures",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "concept",
      section: "strict-mode-errors-instead-of-silence",
      kind: "multi",
      prompt:
        "<p>Each line below runs on its own, after <code>let total = 0;</code>. Which ones fail silently in sloppy mode but throw in strict mode? Choose every one that does.</p>",
      choices: [
        {
          id: "a",
          text: "<code>totl = 5;</code> (a typo for total)",
          why: "Sloppy mode creates a new global called totl without a word. Strict mode throws a ReferenceError: totl is not defined.",
        },
        {
          id: "b",
          text: '<code>"abc".length = 1;</code>',
          why: "A string's length cannot be changed. Sloppy mode ignores the assignment; strict mode throws a TypeError.",
        },
        {
          id: "c",
          text: '<code>total = "five";</code>',
          why: "Putting a string in a let variable is allowed in both modes. That is dynamic typing, not a mistake strict mode looks for.",
        },
        {
          id: "d",
          text: "<code>console.log(missing);</code> (never declared)",
          why: "Reading an undeclared name throws a ReferenceError in both modes. Strict mode changes writes to undeclared names, not reads.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "setup-module-from-file",
      chapter: "setup-mental-model",
      level: "beginner",
      skill: "diagnose",
      section: "classic-scripts-and-modules",
      kind: "single",
      prompt:
        '<p>You change <code>&lt;script src="app.js"&gt;</code> to <code>&lt;script type="module" src="app.js"&gt;</code> and double-click <code>index.html</code> to open it. Nothing runs, and the console shows a CORS error. What fixes it?</p>',
      choices: [
        {
          id: "a",
          text: 'Add "use strict" at the top of app.js so the browser accepts it as a module.',
          why: "Modules are strict already. The problem is how the page was opened, not the code inside the file.",
        },
        {
          id: "b",
          text: "Rename app.js to app.mjs, because browsers only load modules with that extension.",
          why: 'Browsers ignore the extension; type="module" marks a module. The file still cannot load from a file:// page.',
        },
        {
          id: "c",
          text: "Serve the folder with a local server, such as npx serve, and open its address.",
          why: "Module requests use CORS, and a file:// page is never the same origin as anything. A local server gives the page and the module one origin.",
        },
        {
          id: "d",
          text: "Move the script tag into the head so it loads before the page is parsed.",
          why: "Placement changes timing, not origin rules. The request would still be blocked from a file:// page.",
        },
      ],
      answer: "c",
    },
  ],
};
