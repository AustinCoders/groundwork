import type { Chapter } from "../types";

export const basicAsync: Chapter = {
  id: "basic-async",
  num: "B15",
  title: "Callbacks, then promises",
  short: "Callbacks & promises",
  levels: ["beginner"],
  prerequisites: ["single-thread", "in-the-browser", "functions-basics", "closures"],
  practice: ["ex-event-loop-order", "ex-delayed-double", "ex-promise-chain", "ex-json-roundtrip"],
  ready: true,
  subtitle: "Ask for the slow thing, keep going, and collect the answer later.",
  body: `<h3>A request takes time, and the thread must not wait</h3>
<p>
  Asking a server for a user's profile takes somewhere between 20 ms and
  a few seconds. Reading a file, waiting for a click, waiting for a
  timer: all of these spend most of their time doing nothing, waiting
  for something outside your program to happen.
</p>
<p>
  Imagine JavaScript handled that the obvious way, with a function that
  simply returns the answer when it has it:
</p>
<pre><code>const user = getUserAndWait(42);   <span class="c">// imaginary: blocks until the server answers</span>
showProfile(user);</code></pre>
<p>
  In many server languages this is normal: while one thread waits,
  others carry on. JavaScript has
  <a href="/notes/single-thread">one thread for your code</a>, and in a
  browser that same thread handles clicks, scrolling and drawing the
  page. If it sat waiting for 800 ms, the page would freeze for 800 ms:
  no clicks, no typing, no animation. <i>One thread, one stack</i> measured
  what that costs in frames.
</p>
<p>
  So slow work is split in two. You <b>start</b> it now and the host
  (the browser, or Node) does the waiting, off your thread. You
  <b>finish</b> it later, when the answer exists. The question is how
  "later" gets back into your code, and the first answer JavaScript had
  was to hand over a function:
</p>
<pre><code>getUser(42, function (user) {    <span class="c">// "when you have it, call this"</span>
  showProfile(user);
});
console.log("asked for the user"); <span class="c">// runs first, long before the answer</span></code></pre>
<p>
  That function is a <b>callback</b>: a function passed to other code
  so that <em>that</em> code can call it. Nothing about a callback is
  asynchronous by itself. You have used synchronous ones since arrays:
</p>
<pre><code>[1, 2, 3].forEach((n) =&gt; console.log(n));   <span class="c">// called three times, right now</span></code></pre>
<p>
  <code>forEach</code> calls its callback before it returns.
  <code>getUser</code> stores its callback and returns at once; the host
  calls it after the answer arrives. Same mechanism, different timing,
  and the timing is what this chapter is about. Callbacks came first,
  promises replaced them for most work, and
  <code>async</code>/<code>await</code> is a nicer way to write
  promises. Underneath all three, a function still gets called later.
</p>

<h3>setTimeout and setInterval: your first parked callbacks</h3>
<p>
  Timers are the simplest async API, so they are the easiest place to
  watch callbacks run later.
</p>
<pre><code>const id = setTimeout(() =&gt; {
  console.log("ran once, after at least 1 second");
}, 1000);                        <span class="c">// the delay is in milliseconds</span>

clearTimeout(id);                <span class="c">// cancel it before it fires</span>

const tick = setInterval(() =&gt; {
  console.log("again, roughly every 500 ms");
}, 500);

clearInterval(tick);             <span class="c">// the only way to make it stop</span></code></pre>
<p>
  Both return an id (a number in browsers, an object in Node) that you
  keep in order to cancel. An interval you never clear runs as long as
  the page or process lives and keeps everything its callback closes
  over alive: one of the <a href="/notes/closures">closure</a> leaks.
</p>
<div class="try">
  <pre><code>let count = 0;
await new Promise((resolve) =&gt; {
  const id = setInterval(() =&gt; {
    count++;
    console.log("tick", count);
    if (count === 3) {
      clearInterval(id);
      resolve();
    }
  }, 50);
});
console.log("stopped after", count);</code></pre>
</div>
<p class="sub">
  Three ticks, then it stops. The <code>await new Promise(...)</code>
  around it only keeps this sandbox waiting until the ticks are done;
  promises and <code>await</code> are explained below.
</p>

<h3>The event loop, built one rule at a time</h3>
<p>
  When the host has the answer, how does your callback get to run? The
  rules are called the <b>event loop</b>, and they follow from one
  constraint you already know: code on the call stack runs to
  completion. Nothing interrupts it.
</p>

<h4>Rule 1: finished work waits in a task queue</h4>
<p>
  <a href="/notes/single-thread">One thread, one stack</a> built this rule: a
  finished callback waits in a <b>task queue</b> (also called the
  macrotask queue), and when the stack is empty the loop takes
  <b>one</b> task and runs it to completion. Your whole script is the
  first task. A timer callback, a click handler and a message from a
  worker are each a task of their own.
</p>
<p>
  A browser actually keeps several task queues (timers, user input,
  networking and others) and may pick from whichever it judges most
  urgent, so the HTML standard only promises order within one queue.
  Timers fire in deadline order, and timers with equal deadlines in the
  order they were set; whether a click handler beats a timer is up to
  the browser.
</p>

<h4>Rule 2: promise reactions jump the queue</h4>
<p>
  Some callbacks should run as soon as the current code is finished, not
  behind every timer and click already waiting. Promise reactions (the
  functions you pass to <code>.then</code>), the rest of an
  <code>async</code> function after an <code>await</code>, and anything
  passed to <code>queueMicrotask</code> go into a separate
  <b>microtask queue</b>. The rule for it is stricter: after every task,
  the loop runs microtasks until that queue is <em>empty</em>, including
  microtasks queued by other microtasks. Only then does it look at the
  task queue again. (Browsers also drain it whenever a callback ends and
  leaves the stack empty, for example between two click listeners on the
  same button, but "after every task" is the picture to keep.)
</p>

<h4>Rule 3: the page is drawn between tasks</h4>
<p>
  In a browser, after a task and its microtasks, the page is drawn if a
  frame is due; <a href="/notes/in-the-browser">Inside the
  browser</a> traced that step. So nothing is drawn in the middle of a
  task or while microtasks are draining. Node and Web Workers have no
  page, so they skip it.
</p>

<figure>
  <svg viewBox="0 0 720 380" class="dg" role="img" aria-label="The event loop: the call stack hands slow work to the host, the host puts finished callbacks in the task queue, then and await put reactions in the microtask queue, and each turn runs one task, then every microtask, then renders if a frame is due">
    <g class="rough">
      <rect class="boxy" x="30" y="70" width="190" height="170" rx="10" />
      <rect class="box" x="265" y="16" width="190" height="84" rx="10" />
      <rect class="box" x="500" y="60" width="200" height="84" rx="10" />
      <rect class="boxg" x="500" y="186" width="200" height="84" rx="10" />
      <rect class="box" x="265" y="290" width="190" height="72" rx="10" />
    </g>
    <text class="lbl" x="46" y="98">CALL STACK</text>
    <text class="sm" x="46" y="122">your code runs here,</text>
    <text class="sm" x="46" y="140">one task at a time,</text>
    <text class="sm" x="46" y="158">each to completion</text>
    <text class="lbl" x="281" y="42">THE HOST</text>
    <text class="sm" x="281" y="64">timers, network, input</text>
    <text class="sm" x="281" y="84">waits off your thread</text>
    <text class="lbl" x="516" y="86">TASK QUEUE</text>
    <text class="sm" x="516" y="108">timer callbacks, events</text>
    <text class="sm" x="516" y="128">one per turn</text>
    <text class="lbl" x="516" y="212">MICROTASK QUEUE</text>
    <text class="sm" x="516" y="234">then, await, queueMicrotask</text>
    <text class="sm" x="516" y="254">drained until empty</text>
    <text class="lbl" x="281" y="316">RENDER</text>
    <text class="sm" x="281" y="336">browsers only,</text>
    <text class="sm" x="281" y="354">when a frame is due</text>
    <line class="ln" x1="220" y1="84" x2="262" y2="62" marker-end="url(#arrow)" />
    <text class="sm" x="196" y="40">hand off</text>
    <line class="ln" x1="455" y1="58" x2="497" y2="84" marker-end="url(#arrow)" />
    <text class="sm" x="458" y="40">done: queue it</text>
    <line class="ln" x1="500" y1="124" x2="224" y2="150" marker-end="url(#arrow)" />
    <text class="sm" x="300" y="128">1. take ONE task</text>
    <line class="lng" x1="220" y1="188" x2="497" y2="206" marker-end="url(#arrow)" />
    <text class="sm gr" x="290" y="184">then / await queues</text>
    <line class="lng" x1="500" y1="250" x2="224" y2="226" marker-end="url(#arrow)" />
    <text class="sm gr" x="290" y="262">2. run EVERY microtask</text>
    <line class="ln" x1="125" y1="240" x2="262" y2="318" marker-end="url(#arrow)" />
    <text class="sm" x="70" y="296">3. maybe paint</text>
    <path class="ln dash" d="M455 326 L712 326 L712 102 L704 102" fill="none" marker-end="url(#arrow)" />
    <text class="sm" x="560" y="346">then step 1 again</text>
  </svg>
  <figcaption>One turn of the loop: one task, then every microtask (including new ones), then a paint if a frame is due. The host does the waiting; your thread only ever runs one thing.</figcaption>
</figure>

<p>
  Put together, one turn of the loop is three steps, repeated forever:
</p>
<ol>
  <li>Take one task from a task queue and run it until the stack is empty.</li>
  <li>Run microtasks until the microtask queue is empty.</li>
  <li>If a frame is due, render. Then go back to step 1.</li>
</ol>
<p>
  That predicts almost any beginner puzzle: synchronous code first (it
  is the current task), then every microtask, then timers, one task per
  turn, each followed by its own microtasks.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log("A");
setTimeout(() =&gt; console.log("B"), 0);
Promise.resolve().then(() =&gt; console.log("C"));
queueMicrotask(() =&gt; console.log("D"));
console.log("E");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A B C D E</code></li>
    <li data-choice="b"><code>A E B C D</code></li>
    <li data-choice="c"><code>A E C D B</code></li>
    <li data-choice="d"><code>A C D E B</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>A</code> and <code>E</code> belong to the running task, so
      they print first. <code>C</code> and <code>D</code> are both
      microtasks, queued in that order, and the queue is drained as
      soon as the task ends. <code>B</code> is a timer callback, a new
      task, so it waits for the next turn of the loop even with a 0 ms
      delay.
    </p>
  </div>
</div>

<h4>Dry run: a timer inside a microtask, and a microtask inside a timer</h4>
<p>
  The classic interview version mixes the two queues. Trace it with the
  three rules before reading the table.
</p>
<pre><code>console.log("1");
setTimeout(() =&gt; {                          <span class="c">// T1</span>
  console.log("2");
  Promise.resolve().then(() =&gt; console.log("3"));   <span class="c">// M2</span>
}, 0);
Promise.resolve().then(() =&gt; {              <span class="c">// M1</span>
  console.log("4");
  setTimeout(() =&gt; console.log("5"), 0);   <span class="c">// T2</span>
});
console.log("6");</code></pre>
<table>
  <tr><th>Step</th><th>What runs</th><th>Task queue after</th><th>Microtask queue after</th><th>Printed so far</th></tr>
  <tr><td>1</td><td>script: <code>log("1")</code></td><td>empty</td><td>empty</td><td>1</td></tr>
  <tr><td>2</td><td>script: <code>setTimeout(T1, 0)</code>; the host queues T1 once 0 ms have passed</td><td>T1</td><td>empty</td><td>1</td></tr>
  <tr><td>3</td><td>script: <code>.then(M1)</code> on a resolved promise</td><td>T1</td><td>M1</td><td>1</td></tr>
  <tr><td>4</td><td>script: <code>log("6")</code>; the script task ends</td><td>T1</td><td>M1</td><td>1 6</td></tr>
  <tr><td>5</td><td>drain microtasks: M1 logs 4 and schedules T2</td><td>T1, T2</td><td>empty</td><td>1 6 4</td></tr>
  <tr><td>6</td><td>next task: T1 logs 2 and queues M2</td><td>T2</td><td>M2</td><td>1 6 4 2</td></tr>
  <tr><td>7</td><td>drain microtasks: M2 logs 3</td><td>T2</td><td>empty</td><td>1 6 4 2 3</td></tr>
  <tr><td>8</td><td>next task: T2 logs 5</td><td>empty</td><td>empty</td><td>1 6 4 2 3 5</td></tr>
</table>
<p class="sub">
  Output: <code>1 6 4 2 3 5</code>. Two details decide it. Step 7: M2
  was queued by a task, so it runs before the next task, which is why
  <code>3</code> beats <code>5</code>. Step 5: T2 was scheduled from a
  microtask, after T1 was already waiting, and two timers with the same
  delay fire in the order they were set.
</p>
<p>
  The "drain until empty" rule has a sharp edge. A microtask that always
  queues another microtask never lets the queue empty, so no task ever
  runs again and nothing is painted: the page freezes exactly as if you
  had written an infinite loop. A chain of timers does not have this
  problem, because each timer is a new task and the loop gets to render
  in between.
</p>

<h3>Why setTimeout(fn, 0) is not 0 ms</h3>
<p>
  <a href="/notes/single-thread">One thread, one stack</a> measured why the delay
  is only a minimum: a busy thread holds the timer back, nested timers
  are raised to 4 ms, and background tabs are throttled. The two queues
  add one more reason. The timer callback is a task, so it also waits
  for <b>every microtask</b>, however many there are, and for any task
  already in line. A long promise chain delays every waiting timer.
</p>
<p>
  So <code>setTimeout(fn, 0)</code> really means "run this as a new task,
  soon, after everything already in line". That is useful: it lets the
  browser handle input and paint before <code>fn</code> runs, which is
  how long work is split into chunks. <code>queueMicrotask(fn)</code>
  means "run this before anything else gets a turn", which keeps the
  page from painting in between. Choose by which of those you want, not
  by which one is faster.
</p>

<h3>Callbacks that can fail: error-first, and the staircase</h3>
<p>
  A synchronous function reports failure by throwing. A parked callback
  cannot do that usefully: by the time the work fails, the function that
  started it has returned, and nobody is left on the stack to catch the
  error. Look at this:
</p>
<pre><code>function later(cb) {
  setTimeout(() =&gt; cb(), 10);
}

try {
  later(() =&gt; {
    throw new Error("thrown inside the callback");
  });
} catch (e) {
  console.log("caught it:", e.message);   <span class="c">// never runs</span>
}
console.log("try/catch finished");        <span class="c">// runs at once</span></code></pre>
<p>
  The <code>try</code> block ends as soon as <code>later</code> returns,
  which is immediately. Ten milliseconds later the callback runs as a
  new task, on an empty stack, and its error is uncaught: the browser
  logs it, and Node crashes the process. A <code>try</code> can only
  catch errors thrown while it is on the stack.
</p>
<p>
  So callback APIs pass the error <em>in</em> instead. Node made one
  shape standard, the <b>error-first callback</b>: the first argument is
  an error or <code>null</code>, and the result comes second.
</p>
<pre><code>fs.readFile("config.json", "utf8", (err, text) =&gt; {
  if (err) {                   <span class="c">// check the error first, every time</span>
    console.error("could not read config:", err.message);
    return;
  }
  console.log(JSON.parse(text));
});</code></pre>
<p>
  That works for one step. The trouble starts when each step needs the
  result of the one before:
</p>
<pre><code>getUser(id, (err, user) =&gt; {
  if (err) return handleError(err);
  getOrders(user.id, (err, orders) =&gt; {
    if (err) return handleError(err);
    getInvoice(orders[0].id, (err, invoice) =&gt; {
      if (err) return handleError(err);
      render(invoice);        <span class="c">// three levels deep and growing sideways</span>
    });
  });
});</code></pre>
<p>
  This staircase is called <b>callback hell</b>, but the indentation is
  only the symptom. The real problems are three:
</p>
<ul>
  <li><b>Error handling repeats at every level.</b> Forget one <code>if (err)</code> and the failure disappears.</li>
  <li><b>You cannot <code>return</code> the result.</b> It can only be passed deeper inwards, so the code does not compose.</li>
  <li><b>You trust someone else to call you correctly.</b> A buggy API might call your callback twice, or never, or both with an error and a result.</li>
</ul>
<p>
  Promises fix all three. A promise settles once and only once, a chain
  of them stays flat, and one <code>.catch</code> covers every step.
</p>

<h3>A promise is a value that settles later</h3>
<p>
  Instead of handing your function <em>in</em>, the slow operation hands
  an object <em>back</em>, straight away. The object stands for the
  result that does not exist yet. You attach reactions to it, and you
  can store it, return it and pass it around like any other value.
</p>
<table>
  <tr><th>State</th><th>Meaning</th><th>Can it change?</th></tr>
  <tr><td><code>pending</code></td><td>no result yet</td><td>yes, once, to fulfilled or rejected</td></tr>
  <tr><td><code>fulfilled</code></td><td>succeeded, and holds a value</td><td class="tone-no">no, permanently</td></tr>
  <tr><td><code>rejected</code></td><td>failed, and holds a reason (usually an <code>Error</code>)</td><td class="tone-no">no, permanently</td></tr>
</table>
<p>
  A promise that is fulfilled or rejected is <b>settled</b>, and a
  settled promise never changes again. Only the first call to
  <code>resolve</code> or <code>reject</code> counts; later calls are
  ignored. That makes a
  promise a <em>record</em> of an outcome rather than an event you can
  miss: attach a <code>.then</code> an hour after it settled and it still
  runs, with the same value.
</p>
<p>
  Two more rules matter for ordering. The function you pass to
  <code>new Promise</code>, the <b>executor</b>, runs immediately and
  synchronously. And a reaction never runs synchronously, not even on a
  promise that is already settled: it is always queued as a microtask.
</p>

<div class="demo">
  <div class="demo__bar">The life of one promise</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="pr-code"></div>
        <div class="loop-bar"><i id="pr-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="pr-prev" type="button">&larr; Back</button>
          <button class="btn" id="pr-next" type="button">Next step &rarr;</button>
          <button class="btn" id="pr-play" type="button">Play</button>
          <button class="btn btn--ghost" id="pr-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Promise state</div>
          <div id="pr-p-state"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Reactions registered on it</div>
          <div id="pr-p-cbs"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Microtask queue</div>
          <div id="pr-p-micro"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Console</div>
          <div id="pr-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="pr-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "pr";
  var CODE = [
    "const p = new Promise((resolve) => {",
    "  setTimeout(() => resolve('data'), 100);",
    "});",
    "",
    "p.then((v) => console.log('got', v));",
    "console.log('after');",
    "",
    "// later, on the same promise:",
    "p.then((v) => console.log('late', v));"
  ];
  var STEPS = [
    {"line":null,"panels":{"state":[],"cbs":[],"micro":[],"out":[]},"note":"One promise, from birth to settled. Watch where the callbacks actually go."},
    {"line":1,"panels":{"state":["pending"],"cbs":[],"micro":[],"out":[]},"note":"new Promise runs its executor function immediately and synchronously. The promise starts pending."},
    {"line":2,"panels":{"state":["pending"],"cbs":[],"micro":[],"out":[]},"note":"The executor hands a timer to the host and returns. Nothing is waiting on your thread."},
    {"line":5,"panels":{"state":["pending"],"cbs":["(v) => log('got', v)"],"micro":[],"out":[]},"note":".then does not run your function. It registers it on the promise, to be used when the promise settles."},
    {"line":6,"panels":{"state":["pending"],"cbs":["(v) => log('got', v)"],"micro":[],"out":["after"]},"note":"Synchronous code keeps going and finishes first, as always."},
    {"line":null,"panels":{"state":["pending"],"cbs":["(v) => log('got', v)"],"micro":[],"out":["after"]},"note":"The stack is empty. The timer is still waiting in the host."},
    {"line":2,"panels":{"state":["FULFILLED  value: 'data'"],"cbs":["(v) => log('got', v)"],"micro":[],"out":["after"]},"note":"The timer task runs and calls resolve('data'). The promise changes state once, permanently."},
    {"line":null,"panels":{"state":["FULFILLED  value: 'data'"],"cbs":[],"micro":["(v) => log('got', v)"],"out":["after"]},"note":"Settling does not run the reactions directly. It moves them to the microtask queue."},
    {"line":null,"panels":{"state":["FULFILLED  value: 'data'"],"cbs":[],"micro":[],"out":["after","got data"]},"note":"The timer task ends, the loop drains the microtask queue, and your reaction runs."},
    {"line":9,"panels":{"state":["FULFILLED  value: 'data'"],"cbs":[],"micro":["(v) => log('late', v)"],"out":["after","got data"]},"note":"A .then attached after the promise settled is queued at once with the stored value. Still a microtask, never synchronous."},
    {"line":null,"panels":{"state":["FULFILLED  value: 'data'"],"cbs":[],"micro":[],"out":["after","got data","late data"]},"note":"Settled is settled. The promise keeps 'data' for good, and any later resolve() or reject() would do nothing."}
  ];
  var codeEl = document.getElementById(ID + "-code");
  if (!codeEl) return;
  if (codeEl.dataset.demoInit) return;
  codeEl.dataset.demoInit = "1";

  var barEl = document.getElementById(ID + "-bar");
  var noteEl = document.getElementById(ID + "-note");
  var nextBtn = document.getElementById(ID + "-next");
  var prevBtn = document.getElementById(ID + "-prev");
  var playBtn = document.getElementById(ID + "-play");
  var resetBtn = document.getElementById(ID + "-reset");
  var i = 0, timer = null;

  CODE.forEach(function (text, idx) {
    var row = document.createElement("div");
    row.dataset.n = String(idx + 1);
    row.textContent = text;
    codeEl.appendChild(row);
  });

  function fill(el, items) {
    if (!el) return;
    el.innerHTML = "";
    if (!items || !items.length) {
      var em = document.createElement("span");
      em.className = "demo__term dim";
      em.style.cssText = "display:inline-block;border:0;padding:0;margin:0;min-height:0";
      em.textContent = "empty";
      el.appendChild(em);
      return;
    }
    items.forEach(function (t) {
      var chip = document.createElement("span");
      chip.className = "loop-frame";
      chip.textContent = t;
      el.appendChild(chip);
    });
  }

  function render() {
    var s = STEPS[i];
    Array.prototype.forEach.call(codeEl.children, function (row) {
      row.classList.toggle("hot", Number(row.dataset.n) === s.line);
    });
    Object.keys(s.panels || {}).forEach(function (k) {
      fill(document.getElementById(ID + "-p-" + k), s.panels[k]);
    });
    noteEl.textContent = s.note;
    barEl.style.width = (i / (STEPS.length - 1)) * 100 + "%";
    nextBtn.disabled = i === STEPS.length - 1;
    prevBtn.disabled = i === 0;
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = "Play"; }
  nextBtn.addEventListener("click", function () { stop(); if (i < STEPS.length - 1) { i++; render(); } });
  prevBtn.addEventListener("click", function () { stop(); if (i > 0) { i--; render(); } });
  resetBtn.addEventListener("click", function () { stop(); i = 0; render(); });
  playBtn.addEventListener("click", function () {
    if (timer) { stop(); return; }
    if (i === STEPS.length - 1) { i = 0; render(); }
    playBtn.textContent = "Pause";
    timer = setInterval(function () {
      if (i >= STEPS.length - 1) { stop(); return; }
      i++; render();
    }, 1400);
  });
  render();
})();
</script>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log("before");
const p = new Promise((resolve) =&gt; {
  console.log("executor");
  resolve("done");
  resolve("again");
  console.log("after resolve");
});
p.then((v) =&gt; console.log("then:", v));
console.log("after");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>before, after, executor, after resolve, then: done</code></li>
    <li data-choice="b"><code>before, executor, after resolve, after, then: done</code></li>
    <li data-choice="c"><code>before, executor, then: done, after resolve, after</code></li>
    <li data-choice="d"><code>before, executor, after resolve, after, then: again</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The executor runs synchronously inside <code>new Promise</code>,
      so <code>executor</code> prints straight after
      <code>before</code>. Calling <code>resolve</code> does not stop
      the executor, so <code>after resolve</code> prints too. The second
      <code>resolve</code> is ignored because the promise is already
      settled with <code>"done"</code>. The reaction is a microtask, so
      it waits until the script prints <code>after</code>.
    </p>
  </div>
</div>

<h3>Making a promise yourself</h3>
<p>
  Most of the time something hands you a promise: <code>fetch</code>,
  a database client, any <code>async</code> function. You write
  <code>new Promise</code> mainly to wrap an older API that still takes
  a callback. The executor receives two functions: call
  <code>resolve(value)</code> on success and <code>reject(error)</code>
  on failure.
</p>
<pre><code>function wait(ms) {
  return new Promise((resolve) =&gt; {
    setTimeout(resolve, ms);      <span class="c">// resolve with undefined once ms have passed</span>
  });
}

wait(500).then(() =&gt; console.log("half a second later"));</code></pre>
<p>
  Wrapping an error-first callback API follows one pattern: the error
  goes to <code>reject</code>, the result to <code>resolve</code>. Node
  ships this as <code>util.promisify</code>, and most Node APIs now come
  with a promise version anyway (<code>fs/promises</code>), but writing
  it once shows there is no magic.
</p>
<div class="try">
  <pre><code><span class="c">// An old-style API: error first, result second</span>
function readLater(name, callback) {
  setTimeout(() =&gt; {
    if (name === "") callback(new Error("no file name"));
    else callback(null, "contents of " + name);
  }, 10);
}

<span class="c">// The same thing as a promise</span>
function readFile(name) {
  return new Promise((resolve, reject) =&gt; {
    readLater(name, (err, data) =&gt; {
      if (err) reject(err);
      else resolve(data);
    });
  });
}

readFile("notes.txt").then((text) =&gt; console.log(text));
readFile("").catch((err) =&gt; console.log("failed:", err.message));
await wait(50);

function wait(ms) {
  return new Promise((resolve) =&gt; setTimeout(resolve, ms));
}</code></pre>
</div>
<p class="sub">
  Two lines print: <code>contents of notes.txt</code> and
  <code>failed: no file name</code>. If the executor itself throws
  while it runs, the promise is rejected with that error. A throw inside
  a callback that runs later, like the timer here, is not caught that
  way: that is exactly what calling <code>reject</code> is for.
</p>
<p>
  One more detail: <code>resolve</code> does not always mean "fulfil".
  If you resolve with another promise, or with any <b>thenable</b> (an
  object with a <code>then</code> method), the new promise
  <em>follows</em> it: it stays pending until that one settles, then
  fulfils or rejects the same way. From then on, further calls to
  <code>resolve</code> or <code>reject</code> are ignored, even though
  it is still pending.
</p>
<div class="warn">
  <span class="ttl">&#9888; Do not wrap a promise in a promise</span>
  <code>new Promise((resolve) =&gt; fetch(url).then(resolve))</code> adds
  nothing and loses every rejection: nobody calls <code>reject</code>,
  so on a failure the outer promise stays pending forever. If you
  already have a promise, return it or chain on it.
</div>

<h3>Chaining: every then returns a new promise</h3>
<p>
  <code>.then(fn)</code> does not change the promise it is called on.
  It returns a <b>new</b> promise, and that new promise settles with
  whatever <code>fn</code> produces. That one rule is what keeps
  dependent steps flat instead of nested:
</p>
<table>
  <tr><th>Your <code>.then</code> callback</th><th>The promise <code>.then</code> returned</th></tr>
  <tr><td>returns a plain value</td><td>fulfils with that value</td></tr>
  <tr><td>returns a promise</td><td>waits for it, then settles the same way, so the next step gets its value</td></tr>
  <tr><td>returns nothing</td><td class="tone-warn">fulfils with <code>undefined</code></td></tr>
  <tr><td>throws</td><td class="tone-bad">rejects with the thrown error</td></tr>
</table>
<div class="try">
  <pre><code>const later = (value, ms) =&gt; new Promise((r) =&gt; setTimeout(() =&gt; r(value), ms));

await Promise.resolve(2)
  .then((n) =&gt; n * 10)                 <span class="c">// a plain value: 20</span>
  .then((n) =&gt; later(n + 5, 20))       <span class="c">// a promise: the chain waits for 25</span>
  .then((n) =&gt; {
    console.log("got", n);             <span class="c">// no return here...</span>
  })
  .then((n) =&gt; console.log("and then " + n));   <span class="c">// ...so this gets undefined</span></code></pre>
</div>
<p class="sub">
  It prints <code>got 25</code>, then <code>and then undefined</code>.
  Returning a promise from <code>.then</code> is what makes the chain
  wait: the second step started a 20 ms timer, and the third step did
  not run until it finished. Forgetting to <code>return</code> is one of
  the most common promise bugs, and it is silent. A step with braces needs an
  explicit <code>return</code>; an arrow without braces returns its
  expression on its own.
</p>
<p>
  The same rule turns the staircase from earlier into a flat list. Each
  step returns the next promise, so each <code>.then</code> receives the
  previous step's result:
</p>
<pre><code>getUser(id)
  .then((user) =&gt; getOrders(user.id))
  .then((orders) =&gt; getInvoice(orders[0].id))
  .then((invoice) =&gt; render(invoice))
  .catch((error) =&gt; showError(error));    <span class="c">// one handler for every step</span></code></pre>
<p>
  If a step needs a value from two steps back, you can nest one
  <code>.then</code> to keep it in scope, or, much more readably, use
  <code>await</code>, which comes next.
</p>

<h3>Errors flow down the chain</h3>
<p>
  A rejection travels down the chain the way a thrown error travels up
  the call stack. Each <code>.then(fn)</code> that sees a rejection
  skips <code>fn</code> and passes the same rejection on, until it
  reaches a <code>.catch</code>. A <code>.catch(fn)</code> is just
  <code>.then(undefined, fn)</code>, and it follows the same table:
</p>
<ul>
  <li>If the catch handler <b>returns</b> a value, the chain is back on the success path with that value.</li>
  <li>If it <b>throws</b> (or rethrows the error), the chain stays rejected and the next <code>.catch</code> gets it.</li>
  <li>A fulfilled value passes straight through a <code>.catch</code> untouched.</li>
</ul>
<p>
  <code>.finally(fn)</code> runs on either path and passes the
  original result through, like a <code>finally</code> block. Its
  callback receives no arguments, which makes it the place for clean-up
  such as hiding a spinner. The one exception: if the callback throws,
  or returns a promise that rejects, that new error replaces the
  original result.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>await Promise.resolve(1)
  .then((n) =&gt; {
    throw new Error("bad " + n);
  })
  .then(() =&gt; console.log("step 2"))
  .catch((e) =&gt; {
    console.log("caught", e.message);
    return 10;
  })
  .then((n) =&gt; console.log("after catch", n))
  .finally(() =&gt; console.log("finally"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>caught bad 1, after catch 10, finally</code></li>
    <li data-choice="b"><code>step 2, caught bad 1, after catch 10, finally</code></li>
    <li data-choice="c"><code>caught bad 1, finally</code></li>
    <li data-choice="d"><code>caught bad 1, after catch undefined, finally</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The throw rejects the promise the first <code>.then</code>
      returned, so <code>step 2</code> is skipped. The catch handler
      logs and <em>returns</em> 10, which puts the chain back on the
      success path, so the next <code>.then</code> runs with 10. The
      <code>finally</code> runs last because it is last in the chain.
    </p>
  </div>
</div>

<p>
  A catch in the middle of a chain is therefore a decision, not just a
  log line. Return a fallback value only when the rest of the chain can
  carry on sensibly. If it cannot, log and rethrow, so that a later
  catch, or the caller, still sees the failure.
</p>

<h3>async and await are promise syntax</h3>
<p>
  <code>async</code>/<code>await</code>, added in 2017, lets you write the
  chain above as ordinary-looking code. It adds no new machinery: every
  piece maps onto something you have just learned.
</p>
<pre><code>async function loadInvoice(id) {
  try {
    const user = await getUser(id);
    const orders = await getOrders(user.id);
    return await getInvoice(orders[0].id);
  } catch (error) {
    console.error("failed:", error.message);
    throw error;                 <span class="c">// rethrow so the caller still knows</span>
  }
}</code></pre>
<ul>
  <li>
    <b>An <code>async</code> function always returns a promise.</b> A
    <code>return 5</code> fulfils it with 5; a <code>throw</code> rejects
    it. Callers use <code>await</code> or <code>.then</code> on it.
  </li>
  <li>
    <b><code>await p</code> pauses the function, not the thread.</b> The
    function is suspended and returns to its caller; the rest of it is
    queued as a microtask when <code>p</code> settles. Meanwhile
    everything else keeps running. <code>await</code> on a value that is
    not a promise still waits one microtask turn.
  </li>
  <li>
    <b>A rejection becomes a throw.</b> If the awaited promise rejects,
    <code>await</code> throws its reason at that line, so an ordinary
    <code>try</code>/<code>catch</code> works again. That is the thing
    callbacks could never do.
  </li>
  <li>
    <b>The body runs synchronously until the first <code>await</code>.</b>
    Calling an <code>async</code> function is not "start it later".
  </li>
</ul>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>async function load() {
  console.log("B");
  await null;
  console.log("D");
  return "F";
}

console.log("A");
load().then((v) =&gt; console.log(v));
setTimeout(() =&gt; console.log("G"), 0);
console.log("C");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A B C D F G</code></li>
    <li data-choice="b"><code>A C B D F G</code></li>
    <li data-choice="c"><code>A B D F C G</code></li>
    <li data-choice="d"><code>A B C G D F</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Calling <code>load()</code> runs its body straight away, so
      <code>B</code> follows <code>A</code>. At <code>await</code> the
      function suspends and the script continues to <code>C</code>.
      Then the microtasks: <code>load</code> resumes and prints
      <code>D</code>, its return fulfils its promise, and that queues
      the <code>.then</code> reaction, which prints <code>F</code>. The
      timer is a task, so <code>G</code> comes last.
    </p>
  </div>
</div>

<p>
  <code>await</code> works inside <code>async</code> functions and at the
  top level of an ES module. The code boxes on this site run inside an
  <code>async</code> function, which is why the examples can use
  <code>await</code> freely. In a classic script or a plain function,
  <code>await</code> is a syntax error.
</p>

<h3>Sequential or parallel: when you await matters</h3>
<p>
  <code>await</code> makes it easy to wait for things one at a time
  when you did not mean to. Three requests that do not depend on each
  other, written with three awaits in a row, take the sum of their
  times, because each request only starts when the previous one has
  finished.
</p>
<p>
  The fix comes from separating <em>starting</em> from
  <em>waiting</em>. Calling the function starts the work and gives you a
  promise; <code>await</code> only waits. Start everything first, then
  wait for all of it with <code>Promise.all</code>, which takes an array
  of promises and returns one promise for an array of their results, in
  the same order as the input.
</p>
<div class="try">
  <pre><code>const wait = (ms, value) =&gt; new Promise((r) =&gt; setTimeout(() =&gt; r(value), ms));
const round = (ms) =&gt; Math.round(ms / 100) * 100;

let t0 = Date.now();
const a = await wait(100, "a");     <span class="c">// starts, then waits</span>
const b = await wait(100, "b");     <span class="c">// only starts now</span>
console.log("one at a time:", a, b, "in about", round(Date.now() - t0), "ms");

t0 = Date.now();
const [c, d] = await Promise.all([wait(100, "c"), wait(100, "d")]);   <span class="c">// both start at once</span>
console.log("together:", c, d, "in about", round(Date.now() - t0), "ms");</code></pre>
</div>
<p class="sub">
  About 200 ms for the first pair and about 100 ms for the second. With
  real requests the saving is the same: sequential awaits cost the
  <em>sum</em> of the times, <code>Promise.all</code> costs roughly the
  <em>longest</em> one.
</p>
<p>
  Sequential is still right when a step needs the previous result, like
  orders that need the user's id, or when you must not hit a server with
  everything at once. The question to ask is: does this line need the
  value of the line above? If not, start both before awaiting either.
</p>
<p>
  <code>Promise.all</code> is all-or-nothing. If any input rejects, the
  combined promise rejects at once with that first reason, and the
  results that did succeed are thrown away. The other operations are
  <em>not</em> cancelled; they keep running, and their results are
  ignored. When you want every outcome, success or failure,
  <code>Promise.allSettled</code> waits for all of them and reports each
  one:
</p>
<div class="try">
  <pre><code>const settle = (ms, value, fail) =&gt;
  new Promise((resolve, reject) =&gt;
    setTimeout(() =&gt; (fail ? reject(new Error(value)) : resolve(value)), ms));

try {
  await Promise.all([settle(30, "a"), settle(10, "b", true), settle(20, "c")]);
} catch (e) {
  console.log("all rejected with:", e.message);
}

const results = await Promise.allSettled([settle(30, "a"), settle(10, "b", true), settle(20, "c")]);
console.log(results.map((r) =&gt; r.status + " " + (r.status === "fulfilled" ? r.value : r.reason.message)).join(", "));</code></pre>
</div>
<p class="sub">
  <code>all rejected with: b</code>, then
  <code>fulfilled a, rejected b, fulfilled c</code>, in input order even
  though <code>b</code> finished first.
</p>
<p>
  There are four of these <b>combinators</b>. All take an array of
  promises and return one promise; they differ in when it settles:
</p>
<table>
  <tr><th>Combinator</th><th>Fulfils when</th><th>Rejects when</th></tr>
  <tr><td><code>Promise.all</code></td><td>every input fulfils (with an array of values)</td><td>the first input rejects</td></tr>
  <tr><td><code>Promise.allSettled</code></td><td>every input settles (with an array of <code>{ status, value }</code> or <code>{ status, reason }</code>)</td><td>never</td></tr>
  <tr><td><code>Promise.any</code></td><td>the first input fulfils</td><td>every input rejects (with an <code>AggregateError</code>)</td></tr>
  <tr><td><code>Promise.race</code></td><td>the first input to settle fulfils</td><td>the first input to settle rejects</td></tr>
</table>
<p>
  <a href="/notes/async-properly">Async, properly</a> puts each one to
  work, along with cancelling with <code>AbortController</code> and
  limiting how many requests run at once.
</p>

<h3>Unhandled rejections</h3>
<p>
  A rejected promise that nobody handles is the promise version of an
  uncaught error. "Handled" means some <code>.catch</code>, a second
  argument to <code>.then</code>, or an <code>await</code> inside a
  <code>try</code> is attached to it. When a promise rejects with no
  handler, the host reports it:
</p>
<ul>
  <li>
    <b>Browsers</b> log an error in the console ("Uncaught (in promise)"
    in Chrome and Firefox) and fire an <code>unhandledrejection</code> event on
    <code>window</code>, which error-reporting tools listen for. The
    page keeps running.
  </li>
  <li>
    <b>Node</b> treats it as a crash by default since version 15: it
    prints the error and exits with a non-zero code. A server can go
    down because of one forgotten <code>.catch</code>.
  </li>
</ul>
<p>
  The usual causes are all the same mistake, a promise that nobody is
  holding on to:
</p>
<pre><code>async function save() {
  sendAnalytics();               <span class="c">// no await, no catch: if it rejects, nobody hears</span>
  const res = await upload();
  return res;
}

button.addEventListener("click", () =&gt; {
  save();                        <span class="c">// the promise save() returned is dropped</span>
});

items.forEach(async (item) =&gt; {
  await store(item);             <span class="c">// forEach ignores the promises these return</span>
});</code></pre>
<p>
  The rule of thumb: every promise is either <b>returned</b> to someone
  who will handle it, <b>awaited</b> inside a <code>try</code>, or ends
  in a <b><code>.catch</code></b>. At the outer edge of your program,
  such as an event handler, a timer callback or a script's top level,
  there is nobody left to return to, so that is where the
  <code>catch</code> goes:
</p>
<pre><code>button.addEventListener("click", () =&gt; {
  save().catch((err) =&gt; showError(err));
});</code></pre>

<h3>fetch, at a basic level</h3>
<p>
  <code>fetch</code> is the browser's built-in function for HTTP
  requests, and Node has it built in as well (on by default since version 18). It returns a
  promise, which makes it a good summary of the whole chapter. The code
  in this section is not runnable here, because the sandbox cannot reach
  real servers.
</p>
<pre><code>async function getUser(id) {
  const response = await fetch("/api/users/" + id);   <span class="c">// 1. wait for the status and headers</span>
  if (!response.ok) {                                  <span class="c">// 2. check the status yourself</span>
    throw new Error("Request failed with status " + response.status);
  }
  return await response.json();                       <span class="c">// 3. wait for the body, parsed as JSON</span>
}

getUser(1)
  .then((user) =&gt; console.log(user.name))
  .catch((err) =&gt; console.error(err.message));</code></pre>
<p>
  There are two awaits because a response arrives in two parts.
  <code>fetch</code> fulfils as soon as the status line and headers are
  in; the body may still be downloading. Reading it with
  <code>response.json()</code> or <code>response.text()</code> returns a
  second promise, and you can read the body only once.
</p>
<p>
  The surprise for beginners is what counts as failure.
  <code>fetch</code> rejects when no usable response arrived: the
  network is down, the domain does not resolve, a CORS rule blocked it,
  or the request was aborted (it also rejects straight away if the
  request itself is invalid, such as a malformed URL). A <code>404</code> or a <code>500</code> is still a
  response, so the promise <em>fulfils</em>. <code>response.ok</code> is
  <code>true</code> for statuses 200 to 299 and <code>false</code>
  otherwise, and checking it is your job. Skip the check and your code
  tries to read an error page as data.
</p>

<h4>JSON in and out</h4>
<p>
  HTTP bodies are text. <b>JSON</b> is the text format most APIs use,
  and two functions convert between it and JavaScript values:
  <code>JSON.stringify(value)</code> produces the text and
  <code>JSON.parse(text)</code> reads it back. Sending data looks like
  this:
</p>
<pre><code>const response = await fetch("/api/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Ana", admin: false }),   <span class="c">// '{"name":"Ana","admin":false}'</span>
});</code></pre>
<p>
  JSON only has strings, numbers, booleans, <code>null</code>, arrays and
  plain objects, so <code>JSON.stringify</code> quietly changes anything
  else:
</p>
<div class="try">
  <pre><code>const data = {
  a: 1,
  b: undefined,
  c: () =&gt; 1,
  d: [1, undefined, 2],
  e: new Date(0),
  f: NaN,
};
const text = JSON.stringify(data);
console.log(text);
console.log(JSON.parse(text).e === data.e, typeof JSON.parse(text).e);</code></pre>
</div>
<p class="sub">
  It prints
  <code>{"a":1,"d":[1,null,2],"e":"1970-01-01T00:00:00.000Z","f":null}</code>,
  then <code>false string</code>. Properties holding
  <code>undefined</code> or a function vanish; in an array they become
  <code>null</code>, so the other positions do not shift. A
  <code>Date</code> becomes a string and does not turn back into a
  <code>Date</code> when parsed, and <code>NaN</code> becomes
  <code>null</code>. A circular reference throws a
  <code>TypeError</code>. Going the other way, <code>JSON.parse</code>
  throws a <code>SyntaxError</code> on text that is not valid JSON, and
  <code>response.json()</code> rejects with one, which is what happens
  when a server answers with an HTML error page.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Expecting <code>setTimeout(fn, 0)</code> to run at once.</b> It runs after the current task, every microtask, and any task already in line.</li>
  <li><b>Wrapping an async call in <code>try</code>/<code>catch</code> without <code>await</code>.</b> The <code>try</code> ends before the failure happens.</li>
  <li><b>Forgetting <code>return</code> inside <code>.then</code>.</b> The next step gets <code>undefined</code>, and the chain no longer waits for the inner promise.</li>
  <li><b>A <code>.catch</code> in the middle that swallows the error.</b> The chain continues as if nothing failed.</li>
  <li><b>Awaiting independent work one at a time.</b> The time adds up; start everything, then <code>Promise.all</code>.</li>
  <li><b>Dropping a promise.</b> No <code>return</code>, no <code>await</code>, no <code>.catch</code>: an unhandled rejection waiting to happen. <code>forEach</code> with an <code>async</code> callback drops every one.</li>
  <li><b>Trusting <code>fetch</code> to reject on a 404.</b> Check <code>response.ok</code>.</li>
  <li><b>A microtask that keeps queueing microtasks.</b> No task or paint can run until the queue empties, so the page freezes.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Async comes up in nearly every front-end and Node interview, usually
  as an ordering puzzle followed by "why".
</p>

<h4>1. Explain the event loop.</h4>
<p>
  <b>Model answer.</b> "JavaScript runs on one thread with one call
  stack. Slow work such as timers and network requests is handed to the
  host, which waits off the thread. When the work finishes, its callback
  goes into a task queue. The event loop takes one task when the stack
  is empty and runs it to completion, then runs every microtask, which
  are promise reactions, the rest of async functions after an await, and
  queueMicrotask callbacks, until that queue is empty. In a browser it
  then renders if a frame is due, and repeats."
</p>
<p>
  <b>Follow-up: what happens if a microtask keeps queueing
  microtasks?</b> "The microtask queue never empties, so the loop never
  gets back to the task queue or to rendering. Timers stop firing,
  clicks are not handled and the page does not repaint, the same as an
  infinite loop. Timers do not have that problem, because each one is a
  separate task and the browser can render between them."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying <code>setTimeout(fn, 0)</code> runs "immediately" or "before
  promises because its delay is zero". The delay is a minimum and the
  callback is a task, so it always waits for the current code and every
  queued microtask. Say "a 0 ms timer is a new task; promise reactions
  are microtasks and run first".
</div>

<h4>2. What does this print, and why?</h4>
<p>
  Interviewers use some version of the dry-run puzzle above: sync logs,
  a timer that queues a promise, and a promise that sets a timer.
</p>
<p>
  <b>Model answer.</b> Name each callback's queue out loud, then apply
  the loop: "Sync logs first, in order. When the script ends, drain
  microtasks; any timer they set gets in line behind the timers already
  waiting. Then
  one timer, then its microtasks, then the next timer." For the dry run
  that gives <code>1 6 4 2 3 5</code>.
</p>
<p>
  <b>Follow-up: where does code after an await go?</b> "It is queued as
  a microtask once the awaited promise settles. Everything before the
  first await runs synchronously, as part of the call, so an async
  function's first log appears before the caller's next line."
</p>

<h4>3. Why did promises replace callbacks?</h4>
<p>
  <b>Model answer.</b> "A callback API needs error handling at every
  level, cannot return a result, and has to be trusted to call you
  exactly once. A promise is a value you get back immediately; it
  settles once, so it cannot call you twice; <code>.then</code> returns a
  new promise, so dependent steps chain flat; and a rejection flows down
  the chain to one <code>.catch</code>. With async/await, a rejection
  becomes a throw, so <code>try</code>/<code>catch</code> works again."
</p>
<p>
  <b>Follow-up: how do you turn a callback API into a promise?</b> "Wrap
  it in <code>new Promise</code>: call the API inside the executor and,
  in its callback, call <code>reject(err)</code> if there was an error
  and <code>resolve(result)</code> otherwise. In Node,
  <code>util.promisify</code> does exactly that for error-first
  functions, and most core modules already have promise versions."
</p>

<h4>4. Three independent requests: how do you await them?</h4>
<p>
  <b>Model answer.</b> "Start all three, then await
  <code>Promise.all</code> on the three promises. Awaiting them one by
  one takes the sum of their times; <code>Promise.all</code> takes about
  as long as the slowest. If any of them may fail and I still want the
  others, I use <code>Promise.allSettled</code> and look at each
  result's status."
</p>
<p>
  <b>Follow-up: if one rejects inside Promise.all, what happens to the
  others?</b> "<code>Promise.all</code> rejects straight away with that
  error, but the other requests are not cancelled. They keep running and
  their results are discarded. To actually stop them I would pass an
  <code>AbortSignal</code> to each <code>fetch</code> and abort it when
  one fails."
</p>

<p><b>How to recognise an async question in the wild:</b></p>
<ul>
  <li>A mix of <code>console.log</code>, <code>setTimeout</code>, <code>.then</code> and <code>await</code>, and the question "in what order?"</li>
  <li>A value that is <code>undefined</code> or a <code>Promise {&lt;pending&gt;}</code> where data was expected: a missing <code>return</code> or <code>await</code>.</li>
  <li>An error that a <code>try</code>/<code>catch</code> "should have caught", from a callback or an unawaited promise.</li>
  <li>A page that loads slowly because requests run one after another in a <code>for</code> loop with <code>await</code>.</li>
  <li>"Uncaught (in promise)" in the console, or a Node process that exits on a rejected promise.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The thread never
  waits. Slow work goes to the host, and its callback comes back through
  a queue. Each turn of the loop runs one task, then every microtask,
  then paints. A promise is a value that settles once; each
  <code>.then</code> returns a new one, so values and errors flow down
  the chain. <code>await</code> is the same thing, written top to
  bottom."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say why a browser cannot simply wait for a network request on the main thread, and what a callback is for.</li>
    <li>State the three steps of one turn of the event loop, and which callbacks are tasks and which are microtasks.</li>
    <li>Trace the dry-run puzzle from memory and get <code>1 6 4 2 3 5</code>.</li>
    <li>Give every reason a <code>setTimeout(fn, 0)</code> runs later than 0 ms.</li>
    <li>Explain why <code>try</code>/<code>catch</code> cannot catch an error thrown inside a timer callback, and why <code>await</code> fixes that.</li>
    <li>Name the three promise states and say what happens on a second <code>resolve</code>.</li>
    <li>For each thing a <code>.then</code> callback can do (return a value, return a promise, return nothing, throw), say what the next step receives.</li>
    <li>Rewrite three dependent callbacks as a promise chain and as <code>async</code>/<code>await</code>.</li>
    <li>Make two independent awaits run in parallel, and say what <code>Promise.all</code> does when one input rejects.</li>
    <li>Say where a <code>.catch</code> belongs so that no rejection goes unhandled.</li>
    <li>Explain why <code>fetch</code> fulfils on a 404 and how <code>response.ok</code> fixes it.</li>
  </ul>
</div>`,
};
