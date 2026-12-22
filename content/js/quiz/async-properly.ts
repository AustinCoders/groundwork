import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "asyncpro-signal-not-controller",
      chapter: "async-properly",
      level: "intermediate",
      skill: "concept",
      section: "cancellation-a-promise-is-a-result-not-a-job",
      kind: "single",
      prompt:
        "<p>A teammate asks why <code>fetch</code> takes <code>{ signal: controller.signal }</code> instead of the whole <code>AbortController</code>. Passing the controller would be shorter. What is the reason for the split?</p>",
      choices: [
        {
          id: "a",
          text: "A signal can be posted to a Web Worker, while a controller has to stay on the main thread.",
          why: "Moving objects between threads is not what the split is for. The split is about who is allowed to do what, inside one thread as much as across them.",
        },
        {
          id: "b",
          text: "A signal can only listen: code you call can react to a cancel but not trigger one.",
          why: "Right. Whoever keeps the controller holds the power to cancel; everything that receives the signal can only observe it. A library you call cannot abort your other requests that share the signal.",
        },
        {
          id: "c",
          text: "fetch needs the timeout setting stored on the signal, which a plain AbortController does not carry.",
          why: "A plain controller's signal has no timeout. AbortSignal.timeout makes a separate signal, and fetch treats both kinds the same way.",
        },
        {
          id: "d",
          text: "A controller can fire only once, but a signal can be reset and reused for the next request.",
          why: "Neither can be reset. Once a signal has aborted it stays aborted with its first reason, so a new operation needs a new controller.",
        },
      ],
      answer: "b",
    },
    {
      id: "asyncpro-abort-not-undo",
      chapter: "async-properly",
      level: "intermediate",
      skill: "concept",
      section: "cancellation-a-promise-is-a-result-not-a-job",
      kind: "single",
      prompt:
        "<p>A checkout sends <code>POST /api/orders</code> with a signal. The user clicks Cancel 3 seconds in, and the fetch rejects with an <code>AbortError</code>. What can the app conclude about the order?</p>",
      choices: [
        {
          id: "a",
          text: "No order was created, because aborting the fetch cancels the request on the server too.",
          why: "Aborting closes the connection on the client side. If the request had already reached the server, the server may have finished it, or may finish it anyway.",
        },
        {
          id: "b",
          text: "It may or may not exist; ask the server, or resend with the same idempotency key.",
          why: "Right. An abort means the client stopped waiting, not that the work did not happen. Check the order's status, or resend with the same idempotency key so the server can recognise a repeat.",
        },
        {
          id: "c",
          text: "The order exists, because a POST cannot be cancelled once the browser has started sending it.",
          why: "An abort can stop a request that has not reached the server yet. The problem is that the client cannot tell which case happened.",
        },
        {
          id: "d",
          text: "The order was rolled back, because an AbortError makes the server undo the work it did.",
          why: "Nothing undoes server work automatically. At most the server sees a closed connection, and it decides what to do about it.",
        },
      ],
      answer: "b",
    },
    {
      id: "asyncpro-race-does-not-stop",
      chapter: "async-properly",
      level: "intermediate",
      skill: "diagnose",
      section: "timeouts-stop-waiting-or-stop-the-work",
      kind: "single",
      prompt:
        '<p>An export button calls <code>timeout(startExport(), 5000)</code>, where <code>timeout</code> races the promise against a timer. Users see "timed out" after 5 seconds, yet the server logs show each export running to completion 40 seconds later, and users who retry start a second export. What is wrong?</p>',
      choices: [
        {
          id: "a",
          text: "The timer is never cleared, so it keeps the export running on the server.",
          why: "A leftover timer wastes a little memory, but it has no connection to the server's work. Clearing it would not change what the logs show.",
        },
        {
          id: "b",
          text: "Promise.race waits for every input to settle before it rejects with the first error.",
          why: "race settles as soon as its first input settles, which is why the user does see the message after 5 seconds.",
        },
        {
          id: "c",
          text: "The race only stops the waiting; nothing ever tells the export itself to stop.",
          why: "Right. A race abandons the result, not the work. Passing AbortSignal.timeout(5000) down to the fetch cancels the request itself. The server stops only if it notices the closed connection, so a long export may also need a server-side cancel.",
        },
        {
          id: "d",
          text: "The timeout should be 40 seconds, so it matches how long the exports actually take.",
          why: "That hides the symptom for this export size only. The problem is that the timeout, whatever its length, does not cancel anything.",
        },
      ],
      answer: "c",
    },
    {
      id: "asyncpro-thundering-herd",
      chapter: "async-properly",
      level: "intermediate",
      skill: "tradeoff",
      section: "retries-exponential-backoff-with-jitter",
      kind: "single",
      prompt:
        "<p>A server restarts and 10,000 app clients get a <code>503</code> at the same moment. Each client retries the request. Which retry policy puts the least strain on the server as it comes back up?</p>",
      choices: [
        {
          id: "a",
          text: "Retry immediately, up to three times, so users get their data back as soon as possible.",
          why: "This sends three waves of 10,000 requests within milliseconds, at the moment the server is weakest.",
        },
        {
          id: "b",
          text: "Wait a fixed 1 second between retries, giving the server a full second to recover each time.",
          why: "Every client waits the same second, so the 10,000 requests still arrive together, one second later each time.",
        },
        {
          id: "c",
          text: "Exponential backoff with no randomness: wait 100, then 200, then 400 ms between tries.",
          why: "The gaps grow, but every client computes the same numbers, so the waves stay synchronised and just as tall.",
        },
        {
          id: "d",
          text: "Capped exponential backoff with full jitter: a random wait up to the ceiling.",
          why: "Right. The ceiling grows so persistent failures back off, and the randomness spreads the 10,000 retries across the window instead of landing at one instant.",
        },
      ],
      answer: "d",
    },
    {
      id: "asyncpro-pool-total",
      chapter: "async-properly",
      level: "intermediate",
      skill: "estimate",
      section: "concurrency-limits-a-promise-pool",
      kind: "single",
      prompt:
        "<p>Five tasks take 60, 30, 30, 30 and 30 ms and are handed out in that order to a worker pool with a limit of 2, where a worker claims the next task the moment it finishes one. Roughly how long does the whole run take?</p>",
      choices: [
        {
          id: "a",
          text: "60 ms: the length of the longest task, since the shorter ones fit around it.",
          why: "That would need all five running at once. With two slots, 180 ms of work needs at least 90 ms.",
        },
        {
          id: "b",
          text: "90 ms: the total work divided between the two slots.",
          why: "Right. Total work divided by slots is only a lower bound, but this schedule reaches it. Worker 1 runs 0 to 60, worker 2 runs 0 to 30 and 30 to 60, and at 60 both take one of the last two tasks, ending at 90. That matches the lower bound of total work divided by slots.",
        },
        {
          id: "c",
          text: "120 ms: three rounds, each as long as its slowest task (60, then 30, then 30).",
          why: "That is the batching approach: 60, then 30, then 30. A pool refills a slot as soon as it frees up, so no slot waits for the 60 ms task.",
        },
        {
          id: "d",
          text: "180 ms: the sum of all five tasks, run one after another.",
          why: "That is a limit of 1, running one task at a time.",
        },
      ],
      answer: "b",
    },
    {
      id: "asyncpro-stale-results",
      chapter: "async-properly",
      level: "intermediate",
      skill: "diagnose",
      section: "race-conditions-in-a-ui",
      kind: "multi",
      prompt:
        '<p>A product search sometimes shows results for an older query: the user typed "lamp", but the list shows "la" results. The team already debounces input by 300 ms and the bug still happens now and then. Which changes actually fix it? Choose all that apply.</p>',
      choices: [
        {
          id: "a",
          text: "Give each request an id and render a response only if its id is still the latest.",
          why: "Right. This enforces last request wins even if a stale response arrives, and it works for work that cannot be cancelled.",
        },
        {
          id: "b",
          text: "Raise the debounce to 800 ms so far fewer requests are sent while the user is still typing.",
          why: "Fewer requests make the bug rarer, not impossible: a user who pauses twice still sends two requests that can return out of order.",
        },
        {
          id: "c",
          text: "Abort the previous request's controller when a new request starts, and ignore the AbortError.",
          why: "Right. The stale request stops, so its response normally never arrives, and the network and server do less work.",
        },
        {
          id: "d",
          text: "Wrap the requests in Promise.all so their responses are handled in the order they were sent.",
          why: "Promise.all returns results in input order, but it waits for all of them and the requests are made at different times. It does not stop an old response from being rendered by its own handler.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "asyncpro-return-await",
      chapter: "async-properly",
      level: "intermediate",
      skill: "diagnose",
      section: "errors-across-async-boundaries",
      kind: "single",
      prompt:
        "<p>A handler reads <code>async function onSave() { try { return save(); } catch (err) { showError(err); } }</code>. When <code>save()</code> rejects, no error message appears, and the browser logs an unhandled rejection. Why?</p>",
      choices: [
        {
          id: "a",
          text: "return save() hands back the promise unawaited, so the rejection skips the catch.",
          why: "Right. The rejection reaches onSave's caller instead, and nobody handles it there. return await save() makes the rejection a throw inside the try.",
        },
        {
          id: "b",
          text: "catch blocks cannot catch errors thrown by async functions; only a .catch() call can.",
          why: "They can, when the rejection is awaited inside the try. That is exactly what the missing await prevents here.",
        },
        {
          id: "c",
          text: "showError does run, but asynchronously, after the page has already re-rendered.",
          why: "The catch block is never entered at all, so showError is never called.",
        },
        {
          id: "d",
          text: "save() throws synchronously, before any promise exists, so nothing can catch it.",
          why: "A synchronous throw from save() would happen inside the try and be caught. The symptom points to a rejection that escapes the try.",
        },
      ],
      answer: "a",
    },
    {
      id: "asyncpro-retry-steps",
      chapter: "async-properly",
      level: "intermediate",
      skill: "sequence",
      section: "retries-exponential-backoff-with-jitter",
      kind: "order",
      prompt:
        "<p>Put the steps of one pass through a retry loop with backoff in the order they run, starting from an attempt.</p>",
      items: [
        { id: "run", text: "Run the attempt and await it" },
        { id: "success", text: "If it succeeded, return the result" },
        { id: "giveup", text: "If the error is not retryable, or no retries are left, rethrow it" },
        { id: "ceiling", text: "Compute the ceiling: the smaller of the cap and base times 2 to the attempt number" },
        { id: "wait", text: "Wait a random time below the ceiling, then start the next attempt" },
      ],
      why: "The attempt has to run before there is anything to judge. Success returns at once. Only a failure that is worth retrying, with retries left, reaches the backoff, and the ceiling must be known before a random wait below it can be drawn.",
    },
  ],
};
