import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "async-why-not-wait",
      chapter: "basic-async",
      level: "beginner",
      skill: "concept",
      section: "a-request-takes-time-and-the-thread-must-not-wait",
      kind: "single",
      prompt:
        "<p>A beginner asks why the browser does not offer <code>const user = getUserAndWait(42)</code>, a function that simply returns once the server answers, instead of making them pass a callback or use a promise. What is the real reason?</p>",
      choices: [
        {
          id: "a",
          text: "Network code cannot be written in JavaScript, so the answer has to come from somewhere else.",
          why: "Where the network code lives is not the issue; the browser does the networking either way. The issue is what your thread does while it waits.",
        },
        {
          id: "b",
          text: "Your code shares one thread with clicks, typing and painting, so waiting would freeze the page.",
          why: "A blocked main thread cannot handle input or draw frames. Handing the wait to the host and collecting the answer later keeps the page responsive.",
        },
        {
          id: "c",
          text: "Returning a value from a function is slower than calling a callback, so callbacks were chosen for speed.",
          why: "Returning is not slower than calling. Callbacks exist because the answer does not exist yet when the function returns.",
        },
        {
          id: "d",
          text: "Servers answer in pieces, and a single return value could only hold the first piece.",
          why: "A blocking call could wait for every piece and return them together. The objection is the waiting, not the shape of the answer.",
        },
      ],
      answer: "b",
    },
    {
      id: "async-loop-turns",
      chapter: "basic-async",
      level: "beginner",
      skill: "sequence",
      section: "the-event-loop-built-one-rule-at-a-time",
      kind: "order",
      prompt:
        "<p>A browser script calls <code>setTimeout(t, 0)</code> and <code>Promise.resolve().then(m)</code>, and the timer callback <code>t</code> itself queues another <code>.then</code>. Put these events in the order the event loop runs them.</p>",
      items: [
        { id: "script", text: "The rest of the script runs to completion" },
        { id: "micro", text: "The promise reaction m runs" },
        { id: "paint", text: "The browser paints, if a frame is due" },
        { id: "timer", text: "The timer callback t runs as the next task" },
        { id: "timer-micro", text: "The reaction queued inside t runs" },
      ],
      why: "The script is the current task, so it finishes first. Then every microtask runs, then the browser may render, and only then is the next task taken. A task's own microtasks run right after it, before anything else.",
    },
    {
      id: "async-late-timer",
      chapter: "basic-async",
      level: "beginner",
      skill: "diagnose",
      section: "why-settimeout-fn-0-is-not-0-ms",
      kind: "single",
      prompt:
        "<p>A page calls <code>setTimeout(showSpinner, 0)</code> and then starts processing 50,000 records in a long chain of <code>.then</code> callbacks on already-resolved promises. The spinner appears only after all the records are done, about 900 ms later. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The browser raises every 0 ms timer to 4 ms, and 4 ms per record adds up.",
          why: "The 4 ms floor only applies to deeply nested timers, and there is one timer here. The delay is not caused by clamping.",
        },
        {
          id: "b",
          text: "setTimeout cannot run while any promise exists anywhere on the page.",
          why: "Timers and promises coexist freely. What matters is whether there are microtasks waiting when the loop looks for the next task.",
        },
        {
          id: "c",
          text: "The spinner is drawn at once, but the screen is not refreshed until the work ends.",
          why: "showSpinner has not even run yet. It is a task, and it is stuck behind the microtasks.",
        },
        {
          id: "d",
          text: "Promise reactions are microtasks, and every one runs before the timer task.",
          why: "After each task the loop drains the microtask queue completely, including reactions queued by reactions. The timer task, and the paint, wait until the chain ends.",
        },
      ],
      answer: "d",
    },
    {
      id: "async-missing-return",
      chapter: "basic-async",
      level: "beginner",
      skill: "diagnose",
      section: "chaining-every-then-returns-a-new-promise",
      kind: "single",
      prompt:
        "<p>This chain throws <code>TypeError: Cannot read properties of undefined (reading 'length')</code> on the last line, even though <code>getOrders</code> works when called on its own:</p><pre><code>getUser(id)\n  .then((user) =&gt; { getOrders(user.id); })\n  .then((orders) =&gt; orders.length);</code></pre><p>What is wrong?</p>",
      choices: [
        {
          id: "a",
          text: "The arrow has braces and no return, so the next step receives undefined.",
          why: "With braces, an arrow needs an explicit return. Without it the promise from then fulfils with undefined, and the chain also stops waiting for getOrders.",
        },
        {
          id: "b",
          text: "A then callback cannot start another request; getOrders needs its own chain.",
          why: "Starting a request inside then is normal. Returning its promise is what lets the next step receive its result.",
        },
        {
          id: "c",
          text: "getUser rejected, and a rejection passes undefined to the next then.",
          why: "A rejection skips then callbacks entirely; it never calls them with undefined. Here the second step did run.",
        },
        {
          id: "d",
          text: "The second then runs before getOrders is called, because then callbacks run in parallel.",
          why: "Each then waits for the promise before it. The order is right; the value passed along is not.",
        },
      ],
      answer: "a",
    },
    {
      id: "async-catch-recovers",
      chapter: "basic-async",
      level: "beginner",
      skill: "concept",
      section: "errors-flow-down-the-chain",
      kind: "single",
      prompt:
        "<p>A chain reads <code>load().then(parse).catch(() =&gt; []).then((items) =&gt; render(items))</code>. <code>parse</code> throws because the data is malformed. What happens next?</p>",
      choices: [
        {
          id: "a",
          text: "The whole chain stops at the catch, so render never runs.",
          why: "A catch that returns a value ends the rejection. The chain continues on the success path from there.",
        },
        {
          id: "b",
          text: "render runs with the error object, because catch passes it along.",
          why: "The error goes into the catch handler, and the handler returned an empty array. That return value is what moves on.",
        },
        {
          id: "c",
          text: "render runs with [], because the catch returned it and the chain recovered.",
          why: "A catch handler is a then for the failure path: whatever it returns fulfils the next promise, here with [].",
        },
        {
          id: "d",
          text: "The error is reported as unhandled, because catch only handles errors from load.",
          why: "A catch at any point handles a rejection from any step above it, parse included.",
        },
      ],
      answer: "c",
    },
    {
      id: "async-await-estimate",
      chapter: "basic-async",
      level: "beginner",
      skill: "estimate",
      section: "sequential-or-parallel-when-you-await-matters",
      kind: "single",
      prompt:
        "<p>A dashboard loads three independent things that take about 300 ms, 200 ms and 100 ms. Version one writes three <code>await</code>s in a row. Version two starts all three and awaits <code>Promise.all</code>. Roughly how long does each version take?</p>",
      choices: [
        {
          id: "a",
          text: "About 300 ms both ways, because the host waits for the requests in parallel anyway.",
          why: "The host can overlap waits only for requests that have been started. In version one each request starts after the previous await finishes.",
        },
        {
          id: "b",
          text: "About 600 ms for the awaits in a row, and about 300 ms with Promise.all.",
          why: "Sequential awaits cost the sum of the times. Promise.all starts everything first, so it costs about as long as the slowest one.",
        },
        {
          id: "c",
          text: "About 600 ms both ways, because one thread can only wait for one thing at a time.",
          why: "Your thread does not do the waiting. Requests that are all in flight wait at the same time.",
        },
        {
          id: "d",
          text: "About 100 ms with Promise.all, because it resolves when the fastest request finishes.",
          why: "That describes Promise.race or Promise.any. Promise.all waits for every input to fulfil.",
        },
      ],
      answer: "b",
    },
    {
      id: "async-all-or-settled",
      chapter: "basic-async",
      level: "beginner",
      skill: "tradeoff",
      section: "sequential-or-parallel-when-you-await-matters",
      kind: "single",
      prompt:
        "<p>A home page shows three widgets: news, weather and stock prices, each from its own API. The weather API fails a few times a day. Today the page uses <code>Promise.all</code>, and when weather fails the whole page shows an error. What is the better choice?</p>",
      choices: [
        {
          id: "a",
          text: "Keep Promise.all and retry the whole group until every request succeeds.",
          why: "That hammers the two healthy APIs again and still shows nothing while weather is down.",
        },
        {
          id: "b",
          text: "Await the three requests one after another, so one failure cannot affect the others.",
          why: "Sequential awaits do not isolate failures: an uncaught throw still stops the rest, and the page also gets slower.",
        },
        {
          id: "c",
          text: "Wrap the Promise.all in setTimeout so a failure happens after the page has rendered.",
          why: "Delaying the work does not change that Promise.all rejects as soon as one input rejects.",
        },
        {
          id: "d",
          text: "Use Promise.allSettled and render each widget from its own outcome.",
          why: "allSettled waits for every request and reports each outcome, so two widgets render and only weather shows an error box.",
        },
      ],
      answer: "d",
    },
    {
      id: "async-fetch-404",
      chapter: "basic-async",
      level: "beginner",
      skill: "diagnose",
      section: "fetch-at-a-basic-level",
      kind: "multi",
      prompt:
        '<p>This code shows <code>Hello, undefined</code> when the user does not exist, and the <code>.catch</code> never runs:</p><pre><code>fetch("/api/users/" + id)\n  .then((res) =&gt; res.json())\n  .then((user) =&gt; show("Hello, " + user.name))\n  .catch((err) =&gt; show("Error: " + err.message));</code></pre><p>Which statements are true? Choose every one that is.</p>',
      choices: [
        {
          id: "a",
          text: "fetch fulfilled, because a 404 is still a response from the server.",
          why: "fetch rejects when no usable response arrives, such as on a network failure. Any HTTP status, 404 included, fulfils the promise.",
        },
        {
          id: "b",
          text: "The server's JSON error body was parsed and treated as a user, which has no name.",
          why: 'Nothing checked the status, so the error body, something like { "error": "not found" }, flowed into the next step as if it were the user.',
        },
        {
          id: "c",
          text: "Checking res.ok and throwing when it is false would send this case to the catch.",
          why: "res.ok is false for statuses outside 200 to 299. Throwing inside then rejects the chain, and the catch handles it.",
        },
        {
          id: "d",
          text: "The catch never runs because a catch only works on promises from async functions.",
          why: "catch works on any promise chain. It did not run because nothing in the chain rejected.",
        },
      ],
      answers: ["a", "b", "c"],
    },
  ],
};
