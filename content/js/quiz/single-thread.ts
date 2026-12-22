import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "thread-read-the-trace",
      chapter: "single-thread",
      level: "beginner",
      skill: "concept",
      section: "one-thread-one-call-stack",
      kind: "single",
      prompt:
        "<p>An uncaught error prints this trace:</p><pre><code>Error: bad row\n    at parseRow (csv.js:14:11)\n    at parseFile (csv.js:30:5)\n    at onUpload (app.js:8:3)</code></pre><p>What does the trace tell you about the call stack at the moment the error was created?</p>",
      choices: [
        {
          id: "a",
          text: "onUpload was on top of the stack: parseRow had called parseFile, which had called onUpload.",
          why: "That reads the trace upside down. The top line is the top of the stack, the frame that was running; each line below is the caller of the line above, waiting under it.",
        },
        {
          id: "b",
          text: "parseRow was running, called by parseFile, which was called by onUpload.",
          why: "A trace is the stack printed top frame first. parseRow was on top and running; parseFile and onUpload were paused mid-line, each waiting for the call above it to return.",
        },
        {
          id: "c",
          text: "The three functions ran one after another, each finishing before the next began.",
          why: "They did not run one after another. All three frames were on the stack at once: each started the next and was still waiting for it when the error was created.",
        },
        {
          id: "d",
          text: "Only parseRow was on the stack; the other two lines show where it was defined.",
          why: "The locations are call sites, not definitions. parseFile at csv.js:30 is the line in parseFile that called parseRow, and that frame was still on the stack.",
        },
      ],
      answer: "b",
    },
    {
      id: "thread-frames-at-120hz",
      chapter: "single-thread",
      level: "beginner",
      skill: "estimate",
      section: "what-blocking-costs-in-frames",
      kind: "single",
      prompt:
        "<p>A filter button runs a 150 ms synchronous handler. On a phone with a 120 Hz screen, about how many frame deadlines pass while the handler runs, each of them missed?</p>",
      choices: [
        {
          id: "a",
          text: "About 9",
          why: "That is the count for a 60 Hz screen, a frame every 16.7 ms. At 120 Hz a frame is due every 8.3 ms, so twice as many deadlines fall inside the same 150 ms.",
        },
        {
          id: "b",
          text: "About 150",
          why: "That treats every millisecond as a frame. A 120 Hz screen wants 120 frames per second, one every 8.3 ms, not one per millisecond.",
        },
        {
          id: "c",
          text: "None, because the compositor thread draws the frames instead",
          why: "The compositor can keep scrolling and some layer animations going, but every frame that needs the handler's result, or any style and layout work, waits for the main thread.",
        },
        {
          id: "d",
          text: "About 18",
          why: "A task of T ms on an f Hz screen spans about T times f divided by 1000 deadlines: 150 times 120 divided by 1000 is 18. A faster screen loses more frames to the same task.",
        },
      ],
      answer: "d",
    },
    {
      id: "thread-await-race",
      chapter: "single-thread",
      level: "beginner",
      skill: "diagnose",
      section: "run-to-completion",
      kind: "single",
      prompt:
        "<p>A ticket server runs the code below in Node, which runs all of its JavaScript on one thread. Two buyers' requests arrived a few milliseconds apart, both bought the last ticket, and <code>stock</code> ended at -1. Why?</p><pre><code>async function buy(user) {\n  if (stock &gt; 0) {\n    await charge(user);\n    stock--;\n  }\n}</code></pre>",
      choices: [
        {
          id: "a",
          text: "Node ran the two request handlers at the same instant on two threads, so both read stock as 1.",
          why: "Node runs all your JavaScript on one thread, so two handlers never run at the same instant. The interleaving happened at the await, not in parallel.",
        },
        {
          id: "b",
          text: "The second request's check ran during the first one's await, before its stock-- had happened.",
          why: "Run-to-completion holds per task, and an await splits a function into separate pieces. The check ran in the first piece and the update in a later one, with the other request's check in between.",
        },
        {
          id: "c",
          text: "stock-- is not atomic in JavaScript, so one of the two decrements was lost.",
          why: "Both decrements happened; that is why stock ended at -1. A statement with no await in it runs to its end before any other code gets the thread.",
        },
        {
          id: "d",
          text: "charge threw for one buyer, so the stock was never decremented.",
          why: "A throw would sell fewer tickets, not more. The oversell comes from two checks both seeing 1 before either buyer claimed the ticket.",
        },
      ],
      answer: "b",
    },
    {
      id: "thread-deep-replies",
      chapter: "single-thread",
      level: "beginner",
      skill: "diagnose",
      section: "how-deep-the-stack-can-go",
      kind: "single",
      prompt:
        "<p>A function counts the replies in a comment thread by calling itself on each reply's replies. It passes every test, but in production it throws <code>RangeError: Maximum call stack size exceeded</code> on one thread where two bots replied to each other 100,000 times, each reply nested inside the last. What is the right fix?</p>",
      choices: [
        {
          id: "a",
          text: "Walk the replies with a loop and an array of pending replies, not recursion.",
          why: "The recursion is correct but uses one frame per level, and 100,000 levels is far past the stack's room. An array on the heap can hold far more than the fixed call stack, so the same walk succeeds.",
        },
        {
          id: "b",
          text: "Rewrite it so the recursive call is a tail call, letting the engine reuse the frame.",
          why: "Of the browser engines, only Safari's JavaScriptCore implements proper tail calls. In Chrome, Edge, Firefox and Node a tail call still pushes a frame, so the function still overflows.",
        },
        {
          id: "c",
          text: "Wrap the call in try/catch and retry once the stack has cleared.",
          why: "The catch does unwind the stack, but the retry walks the same 100,000 levels and overflows again. The depth is in the data, not in a temporary condition.",
        },
        {
          id: "d",
          text: "Mark the function async so that each level runs on a fresh stack.",
          why: "Marking it async changes nothing by itself: an async function runs synchronously until its first await, so the recursion overflows exactly as before. Adding awaits would dodge the overflow, but turns a simple count into a slow chain of promises that a loop avoids.",
        },
      ],
      answer: "a",
    },
    {
      id: "thread-slice-length",
      chapter: "single-thread",
      level: "beginner",
      skill: "tradeoff",
      section: "chunking-long-work",
      kind: "single",
      prompt:
        "<p>Highlighting syntax in a large file must write to the DOM and takes about 600 ms in total, while a progress bar, updated by the same code, shows how far it has got. Item costs vary a lot. Which plan keeps the page responsive without wasting most of the time?</p>",
      choices: [
        {
          id: "a",
          text: "Yield after every single item with setTimeout(next, 0), so input never waits more than one item.",
          why: "After the first five nested timers each yield costs at least 4 ms. With thousands of items that clamped waiting dwarfs the 600 ms of real work.",
        },
        {
          id: "b",
          text: "Run it as one task, but mark the highlighting function async so that it no longer blocks the thread.",
          why: "An async function runs at once, on the same thread, until its first await. With no await inside, the whole 600 ms is still one long task and the bar cannot redraw.",
        },
        {
          id: "c",
          text: "Work in 10 ms slices timed by the clock, yielding with scheduler.yield, or setTimeout without it.",
          why: "A deadline adapts to uneven items, 10 ms leaves room in each 16.7 ms frame to draw the bar, and the overhead of each yield stays a modest share of the time.",
        },
        {
          id: "d",
          text: "Process 1,000 items per slice, then yield with await Promise.resolve() so the browser gets a turn.",
          why: "This fails twice: a fixed count does not bound the slice when items are slow, and a resolved promise resumes as a microtask, so the browser never gets a turn to render or take input.",
        },
      ],
      answer: "c",
    },
    {
      id: "thread-worker-or-not",
      chapter: "single-thread",
      level: "beginner",
      skill: "tradeoff",
      section: "where-workers-fit",
      kind: "single",
      prompt:
        "<p>An app reads a 40 MB file the user picked into an <code>ArrayBuffer</code> and parses it into numbers, which takes about 900 ms of pure computation. Only a small summary is shown on the page. Where should the parsing go?</p>",
      choices: [
        {
          id: "a",
          text: "In a promise chain on the main thread, so the parse happens asynchronously.",
          why: "Promises schedule when code runs, not where. 900 ms of parsing in a then callback is still 900 ms of blocking the main thread.",
        },
        {
          id: "b",
          text: "In a Web Worker that receives the buffer by transfer and posts back only the summary.",
          why: "The work needs no DOM, so it can run in parallel on another core. Transferring the buffer avoids a 40 MB copy, and posting back a small summary keeps the return copy cheap.",
        },
        {
          id: "c",
          text: "In a Web Worker that receives the buffer as an ordinary copied message and also renders the summary into the page.",
          why: "Copying 40 MB costs time on the sending thread, which a transfer avoids, and a worker has no document, so it cannot render anything into the page.",
        },
        {
          id: "d",
          text: "On the main thread in 10 ms slices, because only the main thread can read files.",
          why: "Slicing would work, but it is the tool for work that must touch the DOM. Pure computation finishes sooner in a worker, and workers can be handed the file's buffer.",
        },
      ],
      answer: "b",
    },
    {
      id: "thread-timer-order",
      chapter: "single-thread",
      level: "beginner",
      skill: "sequence",
      section: "how-async-works-anyway",
      kind: "order",
      prompt:
        "<p>A script calls <code>setTimeout(cb, 100)</code> and then runs a loop that keeps the thread busy for 300 ms. Put what happens in order, from the call to <code>cb</code> running.</p>",
      items: [
        { id: "returns", text: "setTimeout notes the deadline and returns at once" },
        { id: "loop", text: "The busy loop starts on the same task" },
        { id: "queued", text: "The 100 ms deadline passes and cb joins the queue" },
        { id: "empty", text: "The loop and the script finish, and the stack is empty" },
        { id: "push", text: "The event loop pushes cb onto the stack and it runs" },
      ],
      why: "setTimeout only hands the deadline to the runtime, so the script carries straight on into the loop. The deadline passes during the loop, but a queued callback can do nothing until the current task leaves the stack, so cb runs after about 300 ms, not 100.",
    },
  ],
};
