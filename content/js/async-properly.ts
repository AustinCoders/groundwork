import type { Chapter } from "../types";

export const asyncProperly: Chapter = {
  id: "async-properly",
  num: "I4",
  title: "Async, properly",
  short: "Async, properly",
  levels: ["intermediate"],
  prerequisites: ["basic-async", "single-thread", "closures", "this-keyword", "errors-tools"],
  practice: [
    "ex-promise-all",
    "ex-promise-all-settled",
    "ex-promise-any",
    "ex-promise-race",
    "ex-map-limit",
    "ex-pool-timeline",
    "ex-retry-plan",
    "ex-any-signal",
    "ex-search-box",
  ],
  ready: true,
  subtitle: "Cancel it, time it out, retry it, limit it, order it: the control a promise does not give you.",
  body: `<h3>What you already have, and what is missing</h3>
<p>
  <a href="/notes/basic-async">Callbacks, then promises</a> gave you the
  machinery: a task runs to completion, then every queued microtask; a
  promise settles once; <code>await</code> pauses one function, not the
  thread; independent work starts first and is awaited together; and
  every promise ends in a handler. This chapter assumes all of that.
</p>
<p>
  What it does not give you is control. The user left the page: how do
  you stop the requests still running? The server is overloaded: how
  often do you retry without making it worse? You have 500 files to
  upload: how do you run four at a time? Two search responses came back
  in the wrong order: which one wins? Each section derives the pattern
  that answers one question and the edge cases that break the naive
  version.
</p>

<div class="say">
  <span class="ttl">The idea of the chapter &rarr;</span> A promise is a
  value. Control over the work behind it (stopping it, limiting it,
  retrying it, ordering it) is something you build next to the promise,
  not something the promise gives you.
</div>

<h3>Cancellation: a promise is a result, not a job</h3>
<p>
  Why is there no <code>promise.cancel()</code>? Because a promise is
  only a placeholder for a result, and it can have many readers. If
  three components await the same "load the current user" promise and
  one could cancel it, the other two would break. The promise also does
  not know what work produces it, and a timer, a request and a database
  query each stop in a different way.
</p>
<p>
  So cancellation is split into two objects with two different powers.
  An <code>AbortController</code> is the button: whoever holds it can
  cancel. Its <code>signal</code>, an <code>AbortSignal</code>, is the
  wire: whoever receives it can only <em>listen</em> for the
  cancellation. You keep the controller and hand out the signal, so the
  code you call can react to a cancel but can never trigger one.
</p>
<pre><code>const controller = new AbortController();
const { signal } = controller;     <span class="c">// hand this out</span>

signal.aborted;                    <span class="c">// false</span>
controller.abort();                <span class="c">// the only way to fire it</span>
signal.aborted;                    <span class="c">// true</span>
signal.reason;                     <span class="c">// DOMException, name "AbortError"</span>
signal.throwIfAborted();           <span class="c">// throws signal.reason</span></code></pre>
<p>
  <code>abort(reason)</code> sets <code>signal.reason</code>; with no
  argument it is a <code>DOMException</code> named
  <code>"AbortError"</code>. A signal aborts once, and later calls keep
  the first reason. APIs that accept a signal, such as
  <code>fetch</code>, reject with <code>signal.reason</code> when it
  fires.
</p>

<h4>Making your own function abortable</h4>
<p>
  <code>fetch</code> already understands signals. Your own async
  functions do not, until you write the three parts every abortable
  function needs: <b>check</b> before starting (an already-aborted signal
  should not start anything), <b>listen</b> while running (stop the
  underlying work and reject with <code>signal.reason</code>), and
  <b>clean up</b> when finished (remove the listener whichever way the
  work ended). Here is an abortable <code>sleep</code>, passed down
  through every layer.
</p>
<div class="try">
  <pre><code>function sleep(ms, signal) {
  return new Promise((resolve, reject) =&gt; {
    signal?.throwIfAborted();                  <span class="c">// already cancelled: do not start</span>
    const timer = setTimeout(() =&gt; {
      signal?.removeEventListener("abort", onAbort);   <span class="c">// finished: stop listening</span>
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);                     <span class="c">// cancelled: stop the work</span>
      reject(signal.reason);
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function getUser(signal) {
  await sleep(20, signal);
  return { id: 7 };
}
async function getOrders(userId, signal) {
  await sleep(200, signal);
  return ["order for user " + userId];
}
async function loadDashboard(signal) {
  const user = await getUser(signal);          <span class="c">// the same signal goes down</span>
  console.log("got user", user.id);
  return await getOrders(user.id, signal);     <span class="c">// to every step</span>
}

const controller = new AbortController();
setTimeout(() =&gt; controller.abort(), 50);      <span class="c">// the user leaves the page</span>
try {
  await loadDashboard(controller.signal);
} catch (err) {
  console.log("stopped:", err.name);
}

try {
  await loadDashboard(AbortSignal.timeout(100));
} catch (err) {
  console.log("stopped:", err.name);
}</code></pre>
</div>
<p class="sub">
  It prints <code>got user 7</code>, then <code>stopped: AbortError</code>:
  the controller fired 30 ms into the orders request, and the rejection
  travelled up through both awaits. The second run prints <code>got user 7</code> and
  <code>stopped: TimeoutError</code>, because
  <code>AbortSignal.timeout(100)</code> aborts with a different reason.
  <code>loadDashboard</code> only passes the signal along. That is the
  whole convention: every async function takes an optional
  <code>signal</code> and gives it to everything it calls.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function sleep(ms, signal) {
  return new Promise((resolve, reject) =&gt; {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () =&gt; {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

const controller = new AbortController();
controller.signal.addEventListener("abort", () =&gt; console.log("listener"));
const done = sleep(1000, controller.signal).catch((e) =&gt; console.log("caught " + e.name));

console.log("before");
controller.abort();
console.log("after");
await done;</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>before, after, listener, caught AbortError</code></li>
    <li data-choice="b"><code>before, listener, caught AbortError, after</code></li>
    <li data-choice="c"><code>before, listener, after, caught AbortError</code></li>
    <li data-choice="d"><code>before, after, caught AbortError</code>, and the listener never runs</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>abort()</code> fires the <code>abort</code> event
      synchronously, so both listeners run inside the call, before
      <code>after</code> prints: the first one logs
      <code>listener</code>, the second rejects the promise. But a
      rejection only <em>queues</em> the <code>catch</code> handler as a
      microtask, and microtasks wait for the current code to finish. So
      <code>after</code> prints, and only at the <code>await</code> does
      <code>caught AbortError</code> appear.
    </p>
  </div>
</div>

<h4>Cleaning up: the part everyone forgets</h4>
<p>
  The <code>sleep</code> above removes its abort listener when the timer
  wins. Leaving it looks harmless, but signals are often long-lived. A
  page-level signal handed to a thousand small operations collects a
  thousand listeners if none of them clean up, and each listener keeps
  its closure alive: a memory leak built out of correct code.
</p>
<p>
  Signals also clean up <em>other</em> things. <code>addEventListener</code>
  accepts a <code>signal</code> option and removes the listener when it
  aborts, which makes a signal the easiest way to tear down a group of
  listeners, timers and requests together:
</p>
<pre><code>function watchResize(onResize, signal) {
  window.addEventListener("resize", onResize, { signal });   <span class="c">// removed on abort</span>
  const timer = setInterval(() =&gt; onResize(), 5000);
  signal.addEventListener("abort", () =&gt; clearInterval(timer), { once: true });
}

const controller = new AbortController();
watchResize(redraw, controller.signal);
<span class="c">// later, one call tears down the listener and the interval together</span>
controller.abort();</code></pre>
<p>
  A function that adds a listener to a signal removes it when it
  finishes.
</p>

<h4>What an abort does not stop</h4>
<p>
  Aborting rejects your promise and tells everything holding the signal
  to stop. It undoes nothing. Cancellation is <b>cooperative</b>: a loop
  over ten thousand rows that never checks <code>signal.aborted</code>
  finishes all ten thousand, and work that never received the signal
  runs to the end. An aborted <code>fetch</code> closes the connection,
  but a request that already reached the server may have been processed:
  an aborted <code>POST</code> can still have charged the card. Read an
  abort as "I no longer want the answer", never as "it did not happen".
  An abort after the headers arrived still rejects a pending
  <code>res.json()</code>, because reading the body uses the same signal.
</p>

<h3>Timeouts: stop waiting, or stop the work</h3>
<p>
  "Add a timeout" means one of two different things, and mixing them up
  is a classic bug. The first is <b>stop waiting</b>: race the work
  against a timer and give up on the result.
</p>
<pre><code>function timeout(promise, ms) {
  let timer;
  const expired = new Promise((_, reject) =&gt; {
    timer = setTimeout(() =&gt; reject(new Error("timed out after " + ms + " ms")), ms);
  });
  return Promise.race([promise, expired]).finally(() =&gt; clearTimeout(timer));
}</code></pre>
<p>
  This rejects on time, but the work behind <code>promise</code> carries
  on and its result is quietly thrown away. The <code>finally</code>
  matters too: without <code>clearTimeout</code>, every successful call
  leaves a live timer behind, which in Node keeps the process alive
  until it fires.
</p>
<p>
  The second meaning is <b>stop the work</b>, and that needs a signal.
  <code>AbortSignal.timeout(ms)</code> returns a signal that aborts
  itself after <code>ms</code> milliseconds with a
  <code>DOMException</code> named <code>"TimeoutError"</code>, a
  different name from a manual abort on purpose. Usually you want both a
  timeout and a cancel button, and <code>AbortSignal.any</code> combines
  signals into one that aborts as soon as any input does, carrying that
  input's reason:
</p>
<pre><code>async function loadReport(userSignal) {
  const signal = AbortSignal.any([userSignal, AbortSignal.timeout(8000)]);
  try {
    const res = await fetch("/api/report", { signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } catch (err) {
    if (err.name === "TimeoutError") throw new Error("The report took too long", { cause: err });
    throw err;                       <span class="c">// AbortError: the user cancelled; nothing to show</span>
  }
}</code></pre>
<p>
  The two names let the caller react differently: a timeout is worth
  reporting, a cancel should be silent. <code>AbortSignal.any</code> and
  <code>AbortSignal.timeout</code> are available in all current major
  browsers and in Node; for older targets, the
  "Combine abort signals" exercise below has you build
  <code>any</code> yourself.
</p>
<p>
  Timeouts also come in two scopes: a <b>per-attempt</b> timeout limits
  one request, a <b>deadline</b> limits the whole operation, retries
  included. Five attempts with a 5-second timeout each can otherwise take
  25 seconds plus the waits between them. Give each attempt
  <code>AbortSignal.any([deadline, AbortSignal.timeout(perTry)])</code>.
</p>

<h3>Retries: exponential backoff with jitter</h3>
<p>
  A retry is a bet that the failure was temporary. Before writing the
  loop, decide which failures are worth the bet:
</p>
<table>
  <tr><th>Failure</th><th>Retry?</th><th>Why</th></tr>
  <tr><td>Network error (fetch rejected with <code>TypeError</code>)</td><td>Yes</td><td>dropped connections are often transient</td></tr>
  <tr><td><code>429 Too Many Requests</code>, <code>503 Service Unavailable</code></td><td>Yes, after waiting</td><td>the server asks you to slow down; honour its <code>Retry-After</code> header</td></tr>
  <tr><td>Other <code>5xx</code>, <code>408</code></td><td>Usually</td><td>often transient on the server's side</td></tr>
  <tr><td><code>400</code>, <code>401</code>, <code>403</code>, <code>404</code>, <code>422</code></td><td>No</td><td>the request itself is wrong; it will fail again</td></tr>
  <tr><td><code>AbortError</code>, <code>TimeoutError</code> of the overall deadline</td><td>No</td><td>someone decided to stop</td></tr>
</table>
<p>
  Second question: is it <b>safe</b> to send twice? The HTTP spec defines
  <code>GET</code>, <code>PUT</code> and <code>DELETE</code> as
  idempotent: twice leaves the same state as once, if the server follows
  the spec. A <code>POST</code> that charges a
  card is not, and a timeout does not tell you whether the first attempt
  arrived. Payment APIs solve this with an idempotency key, a unique id
  sent with the request so the server can recognise a repeat.
</p>

<h4>Deriving the delay</h4>
<p>
  Why not retry immediately? Because the server usually failed from
  load. If a thousand clients got a <code>503</code> at the same moment
  and each retries at once, the struggling server gets a second wave of
  a thousand requests. A fixed one-second delay only moves the wave.
</p>
<p>
  <b>Exponential backoff</b> doubles the wait after each failure:
  <code>base * 2 ** attempt</code>. The total load spreads out over
  time, and a client that keeps failing backs off quickly instead of
  hammering. A <b>cap</b> stops the waits growing without limit. But
  every client still runs the same arithmetic, so the thousand clients
  still retry together, at 100 ms, then 300 ms, then 700 ms: the waves
  are further apart but just as tall.
</p>
<p>
  <b>Jitter</b> breaks the synchronisation by randomising each wait.
  With <b>full jitter</b>, the delay is random between zero and the
  ceiling, so the thousand retries spread across the whole window
  instead of landing on one instant.
</p>
<table>
  <tr><th>Attempt that failed</th><th>Backoff ceiling (base 100 ms, cap 5,000 ms)</th><th>Full-jitter wait</th></tr>
  <tr><td>0</td><td>100 ms</td><td>random in [0, 100)</td></tr>
  <tr><td>1</td><td>200 ms</td><td>random in [0, 200)</td></tr>
  <tr><td>2</td><td>400 ms</td><td>random in [0, 400)</td></tr>
  <tr><td>3</td><td>800 ms</td><td>random in [0, 800)</td></tr>
  <tr><td>4</td><td>1,600 ms</td><td>random in [0, 1,600)</td></tr>
  <tr><td>5</td><td>3,200 ms</td><td>random in [0, 3,200)</td></tr>
  <tr><td>6 and later</td><td>5,000 ms (capped)</td><td>random in [0, 5,000)</td></tr>
</table>
<div class="try">
  <pre><code>const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

class HttpError extends Error {
  constructor(status) {
    super("HTTP " + status);
    this.name = "HttpError";
    this.status = status;
  }
}

function isRetryable(err) {
  if (err instanceof HttpError) return [408, 429].includes(err.status) || err.status &gt;= 500;
  return err.name !== "AbortError";            <span class="c">// a network failure is worth another try</span>
}

async function retry(task, { retries = 4, base = 5, cap = 100 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await task(attempt);
    } catch (err) {
      if (attempt &gt;= retries || !isRetryable(err)) throw err;
      const ceiling = Math.min(cap, base * 2 ** attempt);
      const delay = Math.random() * ceiling;   <span class="c">// full jitter: anywhere in [0, ceiling)</span>
      console.log("attempt " + attempt + " failed (" + err.message + "), waiting under " + ceiling + " ms");
      await sleep(delay);
    }
  }
}

const replies = [503, 503, 200];               <span class="c">// a server that recovers on the third try</span>
console.log(await retry(async (n) =&gt; {
  if (replies[n] !== 200) throw new HttpError(replies[n]);
  return "ok on attempt " + n;
}));

try {
  await retry(async () =&gt; { throw new HttpError(404); });
} catch (err) {
  console.log("gave up at once:", err.message);
}</code></pre>
</div>
<p class="sub">
  Two failures with growing ceilings, then <code>ok on attempt 2</code>;
  the <code>404</code> gives up at once without waiting. The waits
  themselves are random, which is the point, and which is also why the
  "Plan retries with backoff" exercise below takes
  <code>random</code> as a parameter: a test can pass
  <code>() =&gt; 0.5</code> and know every wait exactly.
</p>
<p>
  A production retry also honours <code>Retry-After</code> when the
  server sends it, and passes its <code>signal</code> to the sleep, so
  cancelling the operation also cancels a retry that is waiting.
</p>

<h3>Concurrency limits: a promise pool</h3>
<p>
  You have 500 images to upload. One at a time takes forever.
  <code>Promise.all(files.map(upload))</code> starts all 500 at once:
  over HTTP/1.1 a browser opens only a handful of connections per host,
  so most requests queue inside the browser holding their files in
  memory, and the server sees a burst and may answer <code>429</code>.
</p>
<p>
  You want a fixed number in flight, say four, with a new one starting
  the moment any finishes. Note that <code>files.map(upload)</code> is
  what starts the work, so no different way of awaiting the array can
  help. The fix has to control <em>when each call happens</em>.
</p>

<h4>First attempt: batches</h4>
<p>
  The obvious version splits the list into chunks of four and awaits
  each chunk with <code>Promise.all</code>. It respects the limit, but
  every batch waits for its slowest member: while one 80 ms upload
  finishes, slots that finished at 20 ms sit idle.
</p>

<h4>The pool: workers pulling from a shared index</h4>
<p>
  The better idea flips it around. Start <code>limit</code> workers.
  Each worker is an async loop: claim the next unclaimed index, await
  that task, store the result at its index, repeat until no indexes are
  left. A slot never waits for a sibling, because as soon as its own
  task ends, its worker claims the next one.
</p>
<div class="try">
  <pre><code>const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const t0 = Date.now();
const log = (text) =&gt; console.log(text);

async function pool(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;                                <span class="c">// the next index nobody has claimed</span>
  async function worker() {
    while (next &lt; items.length) {
      const i = next++;                        <span class="c">// claim it before any await</span>
      results[i] = await fn(items[i], i);
    }
  }
  const workers = [];
  for (let w = 0; w &lt; Math.min(limit, items.length); w++) workers.push(worker());
  await Promise.all(workers);
  return results;
}

const jobs = [["A", 80], ["B", 20], ["C", 50], ["D", 20], ["E", 40]];
const out = await pool(jobs, 2, async ([name, ms]) =&gt; {
  log("start " + name);
  await sleep(ms);
  log("end   " + name);
  return name;
});
console.log(out.join(""), "in about", Math.round((Date.now() - t0) / 10) * 10, "ms");</code></pre>
</div>
<p class="sub">
  The log shows the schedule: A and B start together, C starts the
  moment B ends, D the moment C ends, E the moment A ends, and the whole
  thing takes about 120 ms. The results still come back as
  <code>ABCDE</code>, in input order, because each worker writes to
  <code>results[i]</code> instead of pushing.
</p>
<p>
  Why is the shared <code>next++</code> safe? A worker reads and
  increments <code>next</code> in one synchronous step, before its
  <code>await</code>, and no other worker can run inside that step. The
  safety ends at the <code>await</code>, as a later predict shows.
</p>

<h4>Dry run: five tasks, a pool of two</h4>
<p>
  Durations A = 80, B = 20, C = 50, D = 20, E = 40 ms, limit 2. Each row
  is a moment when something finishes and a worker claims the next index.
</p>
<table>
  <tr><th>Time</th><th>Event</th><th>Worker 1</th><th>Worker 2</th><th><code>next</code> after</th></tr>
  <tr><td>0</td><td>both workers start and claim</td><td>A (0 to 80)</td><td>B (0 to 20)</td><td>2</td></tr>
  <tr><td>20</td><td>B ends; worker 2 claims index 2</td><td>A</td><td>C (20 to 70)</td><td>3</td></tr>
  <tr><td>70</td><td>C ends; worker 2 claims index 3</td><td>A</td><td>D (70 to 90)</td><td>4</td></tr>
  <tr><td>80</td><td>A ends; worker 1 claims index 4</td><td>E (80 to 120)</td><td>D</td><td>5</td></tr>
  <tr><td>90</td><td>D ends; <code>next</code> is 5, the length: worker 2 exits</td><td>E</td><td>done</td><td>5</td></tr>
  <tr><td>120</td><td>E ends; worker 1 exits; <code>Promise.all</code> fulfils</td><td>done</td><td>done</td><td>5</td></tr>
</table>
<figure>
  <svg viewBox="0 0 720 330" class="dg" role="img" aria-label="Timeline of five tasks with a limit of two. In the pool, slot one runs A from 0 to 80 and E from 80 to 120; slot two runs B, C and D back to back until 90; the pool finishes at 120 ms. In batches of two, slot two sits idle while A finishes, and the batches finish at 170 ms.">
    <g class="rough">
      <rect class="boxg" x="110" y="44" width="240" height="30" rx="5" />
      <rect class="boxg" x="350" y="44" width="120" height="30" rx="5" />
      <rect class="boxg" x="110" y="84" width="60" height="30" rx="5" />
      <rect class="boxg" x="170" y="84" width="150" height="30" rx="5" />
      <rect class="boxg" x="320" y="84" width="60" height="30" rx="5" />
      <rect class="boxy" x="110" y="174" width="240" height="30" rx="5" />
      <rect class="boxy" x="350" y="174" width="150" height="30" rx="5" />
      <rect class="boxy" x="500" y="174" width="120" height="30" rx="5" />
      <rect class="boxy" x="110" y="214" width="60" height="30" rx="5" />
      <rect class="boxy" x="350" y="214" width="60" height="30" rx="5" />
    </g>
    <text class="lbl" x="10" y="30">POOL OF 2</text>
    <text class="sm" x="10" y="64">worker 1</text>
    <text class="sm" x="10" y="104">worker 2</text>
    <text class="lbl" x="230" y="64" text-anchor="middle">A 80</text>
    <text class="lbl" x="410" y="64" text-anchor="middle">E 40</text>
    <text class="lbl" x="140" y="104" text-anchor="middle">B</text>
    <text class="lbl" x="245" y="104" text-anchor="middle">C 50</text>
    <text class="lbl" x="350" y="104" text-anchor="middle">D</text>
    <line class="ln dash" x1="380" y1="99" x2="470" y2="99" />
    <text class="lbl" x="10" y="160">BATCHES OF 2</text>
    <text class="sm" x="10" y="194">slot 1</text>
    <text class="sm" x="10" y="234">slot 2</text>
    <text class="lbl" x="230" y="194" text-anchor="middle">A 80</text>
    <text class="lbl" x="425" y="194" text-anchor="middle">C 50</text>
    <text class="lbl" x="560" y="194" text-anchor="middle">E 40</text>
    <text class="lbl" x="140" y="234" text-anchor="middle">B</text>
    <text class="lbl" x="380" y="234" text-anchor="middle">D</text>
    <line class="lnr dash" x1="170" y1="229" x2="350" y2="229" />
    <line class="lnr dash" x1="410" y1="229" x2="500" y2="229" />
    <line class="lnr dash" x1="500" y1="229" x2="620" y2="229" />
    <text class="sm rd" x="260" y="258" text-anchor="middle">idle: waiting for A</text>
    <line class="ln" x1="110" y1="285" x2="650" y2="285" />
    <line class="ln" x1="110" y1="280" x2="110" y2="290" />
    <line class="ln" x1="230" y1="280" x2="230" y2="290" />
    <line class="ln" x1="350" y1="280" x2="350" y2="290" />
    <line class="ln" x1="470" y1="280" x2="470" y2="290" />
    <line class="ln" x1="590" y1="280" x2="590" y2="290" />
    <text class="sm" x="110" y="306" text-anchor="middle">0</text>
    <text class="sm" x="230" y="306" text-anchor="middle">40</text>
    <text class="sm" x="350" y="306" text-anchor="middle">80</text>
    <text class="sm" x="470" y="306" text-anchor="middle">120</text>
    <text class="sm" x="590" y="306" text-anchor="middle">160</text>
    <text class="sm" x="660" y="306">ms</text>
    <line class="lng dash" x1="470" y1="36" x2="470" y2="122" />
    <text class="sm gr" x="478" y="40">done at 120</text>
    <line class="lnr dash" x1="620" y1="166" x2="620" y2="252" />
    <text class="sm rd" x="628" y="170">170</text>
  </svg>
  <figcaption>The same five tasks with at most two running. The pool refills a slot the moment it frees up and finishes at 120 ms; batches wait for each batch's slowest task and finish at 170 ms. Sequential would take 210 ms, and starting everything at once 80 ms, with no limit at all.</figcaption>
</figure>

<h4>How long does a pool take?</h4>
<p>
  With total work <i>S</i> (the sum of durations), limit <i>k</i> and
  longest task <i>L</i>, no schedule can beat the larger of
  <i>S</i>/<i>k</i> (the work divided across the slots) and <i>L</i> (the
  longest task cannot be split). Here that is max(105, 80) = 105 ms. A
  pool never takes more than <i>S</i>/<i>k</i> + <i>L</i>: no slot idles
  before the last task starts, so it starts by <i>S</i>/<i>k</i> and
  runs at most <i>L</i>. Order matters inside that range: the same tasks
  take 130 ms in the order B, C, D, E, A and 110 ms sorted longest first, so start big
  tasks first when you can estimate them.
</p>
<p>
  It also holds at most <i>k</i> operations in flight, not <i>n</i>.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const items = ["a", "b", "c"];
let i = 0;
const seen = [];

async function worker() {
  while (i &lt; items.length) {
    const item = items[i];
    await null;                 <span class="c">// stands in for the real work</span>
    seen.push(item);
    i++;
  }
}

await Promise.all([worker(), worker()]);
console.log(seen.join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a b c</code></li>
    <li data-choice="b"><code>a a b c</code></li>
    <li data-choice="c"><code>a a b b c c</code></li>
    <li data-choice="d"><code>a b c c</code></li>
  </ul>
  <div class="predict__why">
    <p>
      This worker reads <code>items[i]</code> before the
      <code>await</code> but increments <code>i</code> after it. Worker 1
      reads <code>a</code> and pauses; worker 2 runs while
      <code>i</code> is still 0 and reads <code>a</code> too. When they
      resume, each pushes <code>a</code> and bumps <code>i</code>, so the
      next reads are <code>b</code> and then <code>c</code>, and the loop
      ends with <code>i</code> at 4. One item done twice, and with more
      workers, more duplicates. Claim the index with <code>i++</code> in
      the same synchronous step as the read.
    </p>
  </div>
</div>

<h4>When a task fails</h4>
<p>
  A rejection in one worker rejects <code>Promise.all(workers)</code>,
  but the other workers keep starting tasks nobody will look at. Fix it
  with a shared <code>failed</code> flag checked before each claim, plus
  one <code>AbortSignal</code> given to every task and aborted on the
  first failure. To finish everything and report every failure instead,
  catch inside the worker and store <code>allSettled</code>-style
  entries.
</p>

<h3>Race conditions in a UI</h3>
<p>
  One thread means two lines never run at the same instant, but an
  <code>await</code> is a gap in which anything else may run. Read some
  state, await, then act on what you read, and the state may have
  changed in the gap. This <b>check-then-act</b> pattern is the root of
  most async UI bugs.
</p>
<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let balance = 100;

async function withdraw(amount) {
  if (balance &gt;= amount) {
    await null;                 <span class="c">// stands in for a call to the bank</span>
    balance -= amount;
    return "ok";
  }
  return "declined";
}

const results = await Promise.all([withdraw(80), withdraw(80)]);
console.log(results.join(", "), balance);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>ok, declined 20</code></li>
    <li data-choice="b"><code>declined, declined 100</code></li>
    <li data-choice="c"><code>ok, ok 20</code></li>
    <li data-choice="d"><code>ok, ok -60</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both calls check before either subtracts: the first sees 100
      &gt;= 80 and pauses at <code>await</code>, then the second sees the
      same 100 and pauses too. Both resume and subtract. The fix is to
      make the decision and the update one synchronous step (reserve the
      amount before awaiting), serialise the calls, or let the server
      decide.
    </p>
  </div>
</div>

<h4>Out-of-order responses: last request wins</h4>
<p>
  The most common UI race is a search box. The user types
  <code>re</code>, <code>rea</code>, <code>react</code>, and each
  keystroke sends a request. Nothing makes responses arrive in order: if
  the <code>re</code> request is slowest, its stale results land last and
  overwrite the right ones. Tabs, pagination and filters have the same
  bug.
</p>
<p>
  The rule you want is <b>last request wins</b>: only the response to
  the most recent request may touch the screen. There are two ways to
  enforce it, and they are best combined:
</p>
<ul>
  <li><b>Ignore stale responses.</b> Each request keeps an identity (a counter or its controller) and renders only if it is still the latest. This works even for work that cannot be cancelled.</li>
  <li><b>Cancel the previous request.</b> Abort the old controller when a new request starts, which also saves bandwidth and server time.</li>
</ul>
<div class="try">
  <pre><code>function fakeSearch(query, signal) {
  const ms = query === "re" ? 120 : 30;        <span class="c">// the first request is the slow one</span>
  return new Promise((resolve, reject) =&gt; {
    const timer = setTimeout(() =&gt; resolve("results for " + query), ms);
    signal.addEventListener("abort", () =&gt; {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}

let current = null;                             <span class="c">// the controller of the request in flight</span>
const screen = [];

async function onInput(query) {
  current?.abort();                             <span class="c">// a newer query cancels the older request</span>
  const controller = new AbortController();
  current = controller;
  try {
    const results = await fakeSearch(query, controller.signal);
    if (controller !== current) return;         <span class="c">// belt and braces: still the latest?</span>
    screen.push(results);
  } catch (err) {
    if (err.name === "AbortError") {
      console.log("cancelled:", query);
      return;
    }
    throw err;
  }
}

const typing = [onInput("re"), onInput("rea"), onInput("react")];
await Promise.all(typing);
console.log(screen);</code></pre>
</div>
<p class="sub">
  <code>cancelled: re</code>, <code>cancelled: rea</code>, then
  <code>["results for react"]</code>. Each new input aborts the one
  before it; the <code>controller !== current</code> check covers the
  window where a response has already arrived but its code has not run
  yet. An abort is swallowed on purpose: it is not an error.
</p>
<p>
  <b>Debouncing</b> (<a href="/notes/scope-functions">I1</a>: send only after the user pauses) cuts
  the number of requests but does not fix the race: two pauses still
  make two requests that can return out of order. Debounce for cost,
  last-request-wins for correctness. In React, the same idea is an
  effect whose cleanup aborts the request.
</p>
<p>
  The other UI race to know by name is the <b>double submit</b>: a
  second click on "Pay" while the first request is in flight. Disable
  the button, and also keep an in-flight flag in the code, because the
  button is not the only way to trigger the action.
</p>

<h3>Errors across async boundaries</h3>
<p>
  <code>try</code>/<code>catch</code> around an <code>await</code>
  catches that promise's rejection; B15 covered that. The questions here
  are about the edges: what a <code>try</code> covers, where to catch,
  and what to do with several errors at once.
</p>

<h4>return versus return await</h4>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>async function fails() {
  throw new Error("boom");
}

async function a() {
  try {
    return fails();
  } catch {
    return "caught in a";
  }
}

async function b() {
  try {
    return await fails();
  } catch {
    return "caught in b";
  }
}

console.log(await a().catch((e) =&gt; "escaped a: " + e.message));
console.log(await b());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>escaped a: boom, caught in b</code></li>
    <li data-choice="b"><code>caught in a, caught in b</code></li>
    <li data-choice="c"><code>escaped a: boom, escaped b: boom</code></li>
    <li data-choice="d"><code>caught in a</code>, then an unhandled rejection</li>
  </ul>
  <div class="predict__why">
    <p>
      In <code>a</code>, <code>return fails()</code> hands the promise
      back without waiting for it. The <code>try</code> block finishes
      successfully, so the <code>catch</code> never runs, and the
      rejection reaches <code>a</code>'s caller. In <code>b</code>,
      <code>await</code> waits inside the <code>try</code>, the rejection
      becomes a throw at that line, and the <code>catch</code> handles
      it. Outside a <code>try</code> the two spellings give the same
      result; inside one, only <code>return await</code> is covered.
    </p>
  </div>
</div>
<p>
  A second boundary: a function that returns a promise but is not marked
  <code>async</code> can still <em>throw</em> synchronously, and a caller
  using <code>.catch()</code> never sees that throw. (The third, a throw
  inside a timer callback in a promise executor, is in
  <a href="/notes/basic-async">B15</a>: call <code>reject</code> yourself.)
</p>
<pre><code>function load(id) {
  if (!id) throw new TypeError("id is required");   <span class="c">// thrown NOW, not rejected</span>
  return fetch("/api/items/" + id);
}

load(undefined).catch(showError);   <span class="c">// never reached: the throw escapes first</span>

async function loadSafe(id) {       <span class="c">// async turns every throw into a rejection</span>
  if (!id) throw new TypeError("id is required");
  return fetch("/api/items/" + id);
}</code></pre>

<h4>Where to catch, and how to add context</h4>
<p>
  Catch where you can <em>do</em> something: show a message, fall back
  to a cache, retry. That is usually the edge of the program, an event
  handler or a route handler. The layers in between should either let
  errors pass or wrap them to add context, using the
  <code>cause</code> option from <a href="/notes/errors-tools">Errors and
  tools</a>. Across async layers there is one extra rule: never wrap a
  cancellation, or the caller can no longer tell "the user cancelled"
  from "it broke".
</p>
<pre><code>async function loadDashboard(userId, signal) {
  try {
    const user = await getUser(userId, signal);
    return await getWidgets(user.team, signal);
  } catch (err) {
    if (signal.aborted) throw err;   <span class="c">// cancellation passes through untouched</span>
    throw new Error("Could not load dashboard for user " + userId, { cause: err });
  }
}</code></pre>
<p>
  The logged error names the dashboard; its <code>cause</code> keeps the
  original.
</p>

<h4>Many errors at once: AggregateError</h4>
<p>
  <code>Promise.any</code> rejects with an <code>AggregateError</code>
  whose <code>errors</code> array holds every reason in input order. You
  can throw one yourself, which is the clean way to report a batch where
  several items failed: settle everything, wrap each failure with its
  context, and throw them together.
</p>
<div class="try">
  <pre><code>const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function loadAvatar(id) {
  await sleep(5);
  if (id === 2) throw new Error("image server returned 503");
  if (id === 4) throw new Error("image not found");
  return "avatar-" + id + ".png";
}

async function loadAll(ids) {
  const settled = await Promise.allSettled(ids.map(loadAvatar));
  const failures = settled
    .map((s, i) =&gt; s.status === "rejected"
      ? new Error("avatar " + ids[i] + " failed", { cause: s.reason })
      : null)
    .filter(Boolean);
  if (failures.length &gt; 0) {
    throw new AggregateError(failures, failures.length + " of " + ids.length + " avatars failed");
  }
  return settled.map((s) =&gt; s.value);
}

try {
  await loadAll([1, 2, 3, 4]);
} catch (err) {
  console.log(err.name + ": " + err.message);
  for (const e of err.errors) console.log("  " + e.message + " &lt;- " + e.cause.message);
}</code></pre>
</div>
<p class="sub">
  <code>AggregateError: 2 of 4 avatars failed</code>, then one line per
  failure with its cause. The successes are not lost either: a caller
  that wants partial results can return them alongside the errors
  instead of throwing.
</p>

<h3>Promisifying callback APIs</h3>
<p>
  <a href="/notes/basic-async">B15</a> wrapped one error-first function
  by hand. Plenty of APIs still speak in callbacks or events (older Node
  modules, <code>IndexedDB</code>, <code>FileReader</code>), so here is
  the generic version, which is also a common interview task:
</p>
<div class="try">
  <pre><code><span class="c">// an old-style API: error first, result second</span>
function readConfig(name, callback) {
  setTimeout(() =&gt; {
    if (name === "missing") callback(new Error("no config called " + name));
    else callback(null, { name, retries: 3 });
  }, 10);
}

function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) =&gt; {
      fn.call(this, ...args, (err, value) =&gt; {
        if (err) reject(err);
        else resolve(value);
      });
    });
  };
}

const readConfigAsync = promisify(readConfig);
console.log(await readConfigAsync("app"));
try {
  await readConfigAsync("missing");
} catch (err) {
  console.log("rejected:", err.message);
}</code></pre>
</div>
<p class="sub">
  The config object, then <code>rejected: no config called missing</code>.
  Using a plain <code>function</code> and <code>fn.call(this, ...)</code> keeps
  <code>this</code> working for methods.
</p>
<p>
  The edge cases are where hand-written wrappers go wrong:
</p>
<ul>
  <li><b>A callback called twice.</b> The second call is silently ignored, because a promise settles once, which hides a bug in the wrapped API.</li>
  <li><b>More than one result.</b> <code>callback(err, a, b)</code> loses <code>b</code>. Node's <code>util.promisify</code> has a custom hook for this, which is why <code>promisify(exec)</code> resolves to <code>{ stdout, stderr }</code>.</li>
  <li><b>Events.</b> An event can fire many times, so a promise can only mean "the next one". Listen with <code>{ once: true }</code> and accept a signal.</li>
</ul>
<pre><code>function nextEvent(target, type, signal) {
  if (signal?.aborted) return Promise.reject(signal.reason);   <span class="c">// reject, do not throw</span>
  const { promise, resolve, reject } = Promise.withResolvers();
  const onAbort = () =&gt; {
    target.removeEventListener(type, resolve);
    reject(signal.reason);
  };
  target.addEventListener(type, resolve, { once: true });
  signal?.addEventListener("abort", onAbort, { once: true });
  return promise.finally(() =&gt; signal?.removeEventListener("abort", onAbort));
}

const click = await nextEvent(button, "click", AbortSignal.timeout(10000));</code></pre>
<p>
  <code>Promise.withResolvers()</code> returns a promise with its
  <code>resolve</code> and <code>reject</code>, ready to use from event
  listeners far from any executor. Before writing a wrapper, check for a
  built-in one; Node has promise versions of most core modules:
</p>
<pre><code>import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { once } from "node:events";
import { promisify } from "node:util";
import { exec } from "node:child_process";

await sleep(100, undefined, { signal });          <span class="c">// rejects with AbortError on abort</span>
const [data] = await once(stream, "data", { signal });
const text = await readFile("config.json", { encoding: "utf8", signal });
const { stdout } = await promisify(exec)("git status");   <span class="c">// util.promisify, for the rest</span></code></pre>

<h3>Async iteration: for await</h3>
<p>
  Some async data does not arrive as one value but as a sequence: pages
  of an API, lines of a file, chunks of a download. An <b>async
  iterable</b>'s <code>next()</code> returns a promise of
  <code>{ value, done }</code>, and <code>for await...of</code> awaits
  each step. The easiest way to make one is an <b>async generator</b>,
  an <code>async function*</code> that can <code>await</code> and
  <code>yield</code>:
</p>
<div class="try">
  <pre><code>const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

async function* pages() {
  try {
    for (let page = 1; page &lt;= 5; page++) {
      await sleep(10);                          <span class="c">// stands in for one request per page</span>
      console.log("fetched page " + page);
      yield [page * 10, page * 10 + 1];
    }
  } finally {
    console.log("cleanup runs");                <span class="c">// on finish, on error, and on break</span>
  }
}

for await (const rows of pages()) {
  console.log("rows", rows.join(","));
  if (rows[0] === 20) break;                    <span class="c">// stop early: no page 3 is requested</span>
}</code></pre>
</div>
<p class="sub">
  Page 1, its rows, page 2, its rows, then <code>cleanup runs</code>.
  Pages 3 to 5 are never requested: a generator is lazy and only runs
  when the loop asks for the next value. <code>break</code> calls the
  generator's <code>return()</code>, which runs its <code>finally</code>,
  so cleanup such as closing a connection happens on every exit path.
</p>
<p>
  So the consumer sets the pace and can stop early; the price is that it
  is sequential. One trap is worth knowing now:
</p>
<pre><code>const requests = [slow(), failsFast()];   <span class="c">// both start now</span>

for await (const result of requests) {    <span class="c">// waiting on slow() first...</span>
  render(result);
}
<span class="c">// ...while failsFast() has already rejected with no handler attached</span></code></pre>
<p>
  <code>for await</code> also accepts an array of promises, but it
  attaches a handler only to the promise it is currently waiting on. If
  a later one rejects first, it has no handler at that moment, so it is
  reported as an unhandled rejection, which in Node crashes the process
  by default, even though the loop would have caught it a moment later.
  For promises that are already running, use <code>Promise.all</code> or
  <code>allSettled</code>; keep <code>for await</code> for lazy sources.
  Streams, backpressure and writing iterators by hand are in
  <a href="/notes/advanced-async">Advanced async</a>.
</p>

<h3>Testing async code</h3>
<p>
  Async tests fail in a special way: they <em>pass</em> when they should
  not. A runner considers a test finished when its function returns or
  its returned promise settles, so an assertion inside an unreturned
  <code>.then</code> runs after the test is marked green.
</p>
<pre><code>test("loads the user", () =&gt; {
  loadUser(1).then((user) =&gt; {
    expect(user.name).toBe("wrong name");   <span class="c">// runs after the test has already passed</span>
  });
});

test("loads the user", async () =&gt; {
  const user = await loadUser(1);           <span class="c">// the runner waits for this</span>
  expect(user.name).toBe("ana");
});

test("rejects for a missing user", async () =&gt; {
  await expect(loadUser(999)).rejects.toThrow("not found");   <span class="c">// the await matters too</span>
});</code></pre>
<p>
  The first test is marked as passed with a wrong expectation; at best
  the runner reports a stray error later, often against another test. A test must be
  <code>async</code> and await everything, or return the promise; the
  same goes for <code>expect(...).rejects</code> in Jest and Vitest and
  <code>assert.rejects</code> in <code>node:test</code>.
</p>
<p>
  <b>Time</b> is the second problem: real waits make tests slow and
  flaky. Fake timers
  (<code>vi.useFakeTimers()</code> in Vitest, <code>jest.useFakeTimers()</code>
  in Jest) give the test a clock it advances by hand. Cleaner still,
  take <code>sleep</code>, <code>now</code> and <code>random</code> as
  parameters with real defaults, and pass fakes in tests.
</p>
<pre><code><span class="c">// production passes the real things...</span>
retry(task, { sleep: (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms)), random: Math.random });

<span class="c">// ...a test passes fakes it controls</span>
const waits = [];
await retry(task, { sleep: async (ms) =&gt; { waits.push(ms); }, random: () =&gt; 0.5 });
expect(waits).toEqual([50, 100, 200]);    <span class="c">// exact, instant, no flakiness</span></code></pre>
<p>
  <b>Order</b> is the third. To test last-request-wins, you need the
  responses to arrive in a chosen order. Make the fake request return a
  promise the test settles by hand, with
  <code>Promise.withResolvers()</code>:
</p>
<div class="try">
  <pre><code><span class="c">// The code under test: last request wins, with the request function injected.</span>
function createSearch(request, render) {
  let latest = 0;
  return async function search(query) {
    const ticket = ++latest;
    const results = await request(query);
    if (ticket === latest) render(results);
  };
}

<span class="c">// The test: every request returns a promise the test settles by hand.</span>
const pending = {};
const request = (query) =&gt; {
  pending[query] = Promise.withResolvers();
  return pending[query].promise;
};
const rendered = [];
const search = createSearch(request, (r) =&gt; rendered.push(r));

const first = search("re");
const second = search("rea");
pending["rea"].resolve("results for rea");      <span class="c">// the newer answer arrives first</span>
pending["re"].resolve("results for re");        <span class="c">// the stale one arrives last</span>
await Promise.all([first, second]);

console.log(rendered);
console.log(rendered.length === 1 &amp;&amp; rendered[0] === "results for rea" ? "PASS" : "FAIL");</code></pre>
</div>
<p class="sub">
  <code>["results for rea"]</code> and <code>PASS</code>: the stale
  response arrived last, on purpose and instantly. Delete the
  <code>ticket === latest</code> check and it prints <code>FAIL</code>,
  which proves the test tests something.
  <a href="/notes/testing-in-js">Testing in JavaScript</a> covers runners,
  mocks and coverage.
</p>

<h3>fetch past the basics, and CORS</h3>
<p>
  Beyond B15's two awaits and the <code>response.ok</code> check, you
  set a method, headers, a body and a signal, and read headers back:
</p>
<pre><code>const res = await fetch("/api/users", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
  body: JSON.stringify({ name: "Ana" }),
  signal,
});

res.status;                          <span class="c">// 201</span>
res.headers.get("content-type");     <span class="c">// header names are case-insensitive</span>
res.headers.get("retry-after");      <span class="c">// read this on 429 and 503</span></code></pre>
<p>
  <b>CORS</b> (cross-origin resource sharing) explains the most confusing
  fetch failure. A script on <code>app.example</code> may
  <em>send</em> requests to <code>api.other</code>, but the browser will
  not let it <em>read</em> the response unless the server opts in with an
  <code>Access-Control-Allow-Origin</code> header. Only browsers enforce
  this, so "it works in Postman" proves nothing.
</p>
<div class="bx is-prim">
  <span class="ttl">Simple requests and preflighted requests</span>
  <p>
    A <b>simple</b> request is a <code>GET</code>, <code>HEAD</code> or
    <code>POST</code> with only safelisted headers and a
    <code>Content-Type</code> of <code>application/x-www-form-urlencoded</code>,
    <code>multipart/form-data</code> or <code>text/plain</code>. The
    browser sends it at once with an <code>Origin</code> header. The
    server runs it, side effects included, and the browser then
    withholds the response if the server did not allow the origin.
  </p>
  <p>
    Anything else is <b>preflighted</b>: <code>PUT</code>,
    <code>DELETE</code>, an <code>Authorization</code> header, or
    <code>Content-Type: application/json</code>. The browser first sends
    an <code>OPTIONS</code> request asking permission, and sends the real
    request only if the answer allows it.
  </p>
  <pre><code>OPTIONS /api/users              <span class="c">// the preflight</span>
Origin: https://app.example
Access-Control-Request-Method: POST
Access-Control-Request-Headers: authorization, content-type

204 No Content                  <span class="c">// the server's answer</span>
Access-Control-Allow-Origin: https://app.example
Access-Control-Allow-Methods: POST
Access-Control-Allow-Headers: authorization, content-type

POST /api/users                 <span class="c">// sent only now</span></code></pre>
  <p>
    So a blocked JSON <code>POST</code> usually never reaches the server,
    while a blocked form-style <code>POST</code> usually does. In
    JavaScript a CORS failure looks like a network error: fetch rejects
    with a <code>TypeError</code> and the details appear only in the
    console. Even an allowed response shows only a few safelisted
    headers: to read <code>Retry-After</code> cross-origin, the server
    must list it in <code>Access-Control-Expose-Headers</code>.
    <a href="/notes/security">Security</a> covers the server side.
  </p>
</div>
<div class="warn">
  <span class="ttl">&#9888; A CORS error is not a JavaScript bug</span>
  If a request works from curl and fails only in the browser with a
  CORS message, the fix is on the server (the right response headers)
  or in a proxy on your own origin. No client-side option makes a
  browser read a response the server did not allow;
  <code>mode: "no-cors"</code> only gives you an opaque response with an
  empty body.
</div>

<h3>The traps, collected</h3>
<ul>
  <li><b>Expecting a race or <code>Promise.all</code> to stop work</b>: only a signal the work listens to does.</li>
  <li><b>A signal not passed down</b>, or its listeners never removed.</li>
  <li><b>Showing an error for an abort</b>: check <code>err.name</code> and stay silent.</li>
  <li><b>Retrying everything</b>: <code>404</code>s, unsafe <code>POST</code>s, no jitter, no cap.</li>
  <li><b><code>Promise.all(items.map(fn))</code> on a large list</b>: use a pool.</li>
  <li><b>Check-then-act across an <code>await</code></b>, and rendering every response instead of the latest.</li>
  <li><b><code>return promise</code> inside <code>try</code></b>; <b><code>for await</code> over running promises</b>; <b>async tests that do not await</b>.</li>
</ul>

<h3>Interview questions</h3>
<p>
  These are mostly "build it" questions: write each in about ten minutes.
</p>

<h4>1. Implement Promise.all</h4>
<pre><code>function promiseAll(iterable) {
  return new Promise((resolve, reject) =&gt; {
    const items = Array.from(iterable);
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);
    items.forEach((item, i) =&gt; {
      Promise.resolve(item).then((value) =&gt; {
        results[i] = value;            <span class="c">// by index, so order is input order</span>
        if (--remaining === 0) resolve(results);
      }, reject);                      <span class="c">// the first rejection wins; later ones are ignored</span>
    });
  });
}</code></pre>
<p>
  <b>Model answer.</b> "Each input goes through
  <code>Promise.resolve</code>, so plain values and thenables work.
  Results are written by index, so output order is input order. A
  counter tells me when the last one fulfils. Passing
  <code>reject</code> straight through means the first rejection wins;
  a promise settles once, so later ones are ignored."
</p>
<p>
  <b>Follow-up: what happens with an empty array, and why handle it
  separately?</b> "With no inputs, no <code>then</code> callback ever
  runs, so the counter never reaches zero from a decrement and the
  promise would hang forever. The real <code>Promise.all([])</code>
  fulfils with an empty array, so I check for zero up front. I also
  convert the input with <code>Array.from</code>, because the real one
  accepts any iterable, such as a <code>Set</code>."
</p>

<h4>2. Run async tasks with a concurrency limit</h4>
<p>
  <b>Model answer.</b> Write the worker pool from the concurrency
  section: <code>limit</code> workers sharing a <code>next</code> index,
  claimed synchronously, results stored by index, and
  <code>Promise.all</code> over the workers. Mention that batching is
  simpler but slower: 170 ms against 120 ms in the dry run.
</p>
<p>
  <b>Follow-up: what if tasks arrive over time instead of as one
  list?</b> "Then I want a limiter rather than a pool: a function that
  wraps any task, runs it if fewer than <code>limit</code> are active,
  and queues it otherwise. When a task settles it decrements the count
  and starts the next queued one. Callers get a normal promise back."
</p>
<pre><code>function createLimiter(limit) {
  let active = 0;
  const queue = [];
  function pump() {
    while (active &lt; limit &amp;&amp; queue.length &gt; 0) {
      const { task, resolve, reject } = queue.shift();
      active++;
      Promise.resolve()
        .then(task)                    <span class="c">// a sync throw in task becomes a rejection</span>
        .then(resolve, reject)
        .finally(() =&gt; { active--; pump(); });
    }
  }
  return (task) =&gt; new Promise((resolve, reject) =&gt; {
    queue.push({ task, resolve, reject });
    pump();
  });
}

const limit = createLimiter(4);
const pages = await Promise.all(urls.map((url) =&gt; limit(() =&gt; fetch(url))));</code></pre>

<h4>3. Retry with exponential backoff</h4>
<pre><code>async function retry(task, { retries = 5, base = 100, cap = 5000, signal } = {}) {
  for (let attempt = 0; ; attempt++) {
    signal?.throwIfAborted();
    try {
      return await task(signal);
    } catch (err) {
      if (attempt &gt;= retries || signal?.aborted || !isRetryable(err)) throw err;
      const ceiling = Math.min(cap, base * 2 ** attempt);
      await sleep(Math.random() * ceiling, signal);   <span class="c">// full jitter, and abortable</span>
    }
  }
}</code></pre>
<p>
  <b>Model answer.</b> "A loop with <code>try</code>/<code>catch</code>.
  On failure I rethrow if attempts are used up, the caller's signal has
  aborted (a cancel or the overall deadline), or the error is not
  retryable; otherwise I wait an exponential, capped, fully jittered
  time so clients that failed together do not retry together. The
  signal goes to the task and the sleep, so cancelling stops a waiting
  retry too."
</p>
<p>
  <b>Follow-up: which errors do you retry, and is a POST safe to
  retry?</b> "Network errors, <code>408</code>, <code>429</code> and
  <code>5xx</code>; never <code>4xx</code> validation or auth errors, and
  never an abort. For <code>429</code> and <code>503</code> I prefer the
  server's <code>Retry-After</code> over my own delay. A
  <code>POST</code> is only safe if the server deduplicates it, for
  example with an idempotency key; otherwise a timeout could mean it
  already succeeded and a retry would do it twice."
</p>

<h4>4. Build a search box: debounced, cancellable, last result wins</h4>
<pre><code>function createSearch(input, render, { delay = 300 } = {}) {
  let timer = null;
  let controller = null;

  input.addEventListener("input", () =&gt; {
    clearTimeout(timer);                       <span class="c">// debounce: only the last keystroke counts</span>
    timer = setTimeout(() =&gt; run(input.value.trim()), delay);
  });

  async function run(query) {
    controller?.abort();                       <span class="c">// cancel the request still in flight</span>
    if (!query) return render([]);
    const mine = new AbortController();
    controller = mine;
    try {
      const res = await fetch("/api/search?q=" + encodeURIComponent(query), { signal: mine.signal });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const results = await res.json();
      if (mine === controller) render(results);  <span class="c">// last request wins</span>
    } catch (err) {
      if (err.name !== "AbortError" &amp;&amp; mine === controller) renderError(err);
    }
  }
}</code></pre>
<p>
  <b>Model answer.</b> "Three mechanisms. The debounce sends a request
  only after the user pauses. Each new request aborts the previous one.
  And a response renders only if its controller is still the current
  one, which covers a response already on its way. Aborts are expected,
  so they are swallowed; other errors are shown, but only for the latest
  request."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates stop after the debounce and call the race solved. It
  is not: a user who pauses twice still sends two requests, and nothing
  orders their responses. "Debounce is for cost, last-request-wins is
  for correctness" is the line to say.
</div>
<p>
  <b>Follow-up: how would you test it?</b> "I inject the clock and the
  request function. Fake timers check that three letters typed inside
  300 ms send one request. A fake request returning deferred promises
  lets me resolve the newer response first and the stale one last, then
  assert that only the newer one rendered and the older signal was
  aborted."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>"Implement <code>Promise.all</code>" or "without using <code>Promise.all</code>": index-based results and a counter.</li>
  <li>"Upload or crawl N things, at most K at a time": a worker pool or a limiter.</li>
  <li>"The API is flaky" or "rate limited": retry, backoff, jitter, and which errors to retry.</li>
  <li>"Typeahead", "autocomplete", "the results flicker" or "show the wrong results": debounce plus last request wins.</li>
  <li>"The user navigates away" or "cancel": <code>AbortController</code>, and passing the signal down.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A promise is a value,
  not a job, so control lives beside it. Cancellation is a signal passed
  down to every call. Timeouts are signals that abort themselves.
  Retries back off exponentially with jitter and only for errors that
  can go away. Concurrency is a pool of workers pulling from a shared
  index. And in a UI, only the latest request may render."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why a promise has no <code>cancel()</code>, and write an abortable <code>sleep</code> that checks, listens and cleans up.</li>
    <li>Thread one signal through three layers of async calls, and combine it with a timeout using <code>AbortSignal.any</code>.</li>
    <li>List which failures to retry, derive backoff with a cap and full jitter, and say when a retry is unsafe.</li>
    <li>Write a promise pool from memory and dry-run five tasks with a limit of two on a timeline.</li>
    <li>Spot check-then-act across an <code>await</code>, and fix an out-of-order search with last request wins.</li>
    <li>Explain <code>return await</code> inside <code>try</code>, and write an async test that cannot pass by accident.</li>
  </ul>
</div>`,
};
