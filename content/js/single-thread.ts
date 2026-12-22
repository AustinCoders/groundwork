import type { Chapter } from "../types";

export const singleThread: Chapter = {
  id: "single-thread",
  num: "B5",
  title: "One thread, one stack",
  short: "Single thread",
  levels: ["beginner"],
  prerequisites: ["execution-context"],
  practice: ["ex-call-stack-trace", "ex-nesting-depth", "ex-thread-timeline", "ex-chunk-work", "ex-deadline-slice"],
  ready: true,
  subtitle: "Why JavaScript does one thing at a time, what that costs, and how a page stays alive anyway.",
  body: `<h3>One thread, one call stack</h3>
<p>
  A <b>thread</b> is one worker following one list of instructions; two
  threads can run two instructions at the same instant on two CPU
  cores. The JavaScript on a page gets one, the <b>main thread</b>, and
  shares it with the browser's own work. (Web Workers, at the end of
  this chapter, each get another.)
</p>
<p>
  The way one thread keeps its place follows from how calls nest.
  Suppose <code>main</code> calls <code>first</code>, and
  <code>first</code> calls <code>second</code>. <code>first</code>
  cannot carry on until <code>second</code> returns, because its next
  line may need the result. So the call that started last must finish
  first. A pile where the last thing in is the first thing out is a
  <b>stack</b>, and this one is the <b>call stack</b>.
</p>
<p>
  Each entry is a <b>frame</b>: the execution context from
  <a href="/notes/execution-context">Execution context</a>, holding the
  call's arguments, its locals, and the place in the caller to return
  to. A call pushes a frame; a return pops it. The frame on top is the
  only code running; every frame under it is paused mid-line, waiting.
</p>

<div class="demo">
  <div class="demo__bar">The call stack: push, push, throw, unwind</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="cs-code"></div>
        <div class="loop-bar"><i id="cs-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="cs-prev" type="button">&larr; Back</button>
          <button class="btn" id="cs-next" type="button">Next step &rarr;</button>
          <button class="btn" id="cs-play" type="button">Play</button>
          <button class="btn btn--ghost" id="cs-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Call stack: the last one listed is on top</div>
          <div id="cs-p-stack"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Console</div>
          <div id="cs-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="cs-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "cs";
  var CODE = [
    "function third()  { throw new Error('boom'); }",
    "function second() { third(); }",
    "function first()  { second(); }",
    "",
    "first();"
  ];
  var STEPS = [
    {"line":null,"panels":{"stack":[],"out":[]},"note":"Three functions, each calling the next. Nothing has run yet."},
    {"line":5,"panels":{"stack":["top-level code"],"out":[]},"note":"The script itself gets the first frame. This is the one thread, starting work."},
    {"line":5,"panels":{"stack":["top-level code","first()"],"out":[]},"note":"first() is called and pushed on top. The top-level code is now stuck mid-line: it cannot continue until first() returns."},
    {"line":3,"panels":{"stack":["top-level code","first()","second()"],"out":[]},"note":"Inside first(), second() is called. Three frames deep."},
    {"line":2,"panels":{"stack":["top-level code","first()","second()","third()"],"out":[]},"note":"And third() on top of that. Only third() is running; the other three frames are all parked mid-line."},
    {"line":1,"panels":{"stack":["top-level code","first()","second()","third()  <- throws"],"out":[]},"note":"new Error('boom') records the stack as it is right now. Then third() throws it, and nothing catches it."},
    {"line":1,"panels":{"stack":[],"out":["Error: boom","    at third (app.js:1:27)","    at second (app.js:2:21)","    at first (app.js:3:21)","    at app.js:5:1"]},"note":"The engine unwinds every frame and reports the error with the stack it recorded. THE STACK TRACE IS THE STACK: top frame first, then who called it. Top-level code has no name, so its line shows only a location."},
    {"line":null,"panels":{"stack":[],"out":["Error: boom","    at third (app.js:1:27)","    at second (app.js:2:21)","    at first (app.js:3:21)","    at app.js:5:1"]},"note":"Stack empty. With nothing left to run, the thread is free again, and that emptiness is exactly what the event loop waits for."}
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
    }, 1300);
  });
  render();
})();
</script>

<h4>Reading a real stack trace</h4>
<p>
  An error records the stack when it is created, top frame first. In
  Chrome, Edge and Node (all V8) a frame reads
  <code>at second (app.js:2:21)</code>; Firefox and Safari print
  <code>second@app.js:2:21</code>. The first frame is where it broke;
  each line below called the one above. Three details help:
</p>
<pre><code>Error: boom
    at load (app.js:1:43)           <span class="c">// running when the error was created</span>
    at async page (app.js:2:25)     <span class="c">// waiting in an await: not really on the stack</span></code></pre>
<ul>
  <li>
    A frame marked <code>async</code> is a function paused at an
    <code>await</code>. Its frame left the stack when it paused, so V8
    rebuilds the chain of waiting callers; otherwise the trace would end
    at <code>load</code> and say nothing about who asked.
  </li>
  <li>
    A constructor prints as <code>at new Widget (...)</code>; code with
    no function name, like a file's top level, prints only a location.
  </li>
  <li>
    V8 keeps the top 10 frames by default
    (<code>Error.stackTraceLimit</code>), so a runaway recursion shows
    one line ten times and cuts off the frame where it began.
  </li>
</ul>

<h3>How deep the stack can go</h3>
<p>
  The call stack is not an array that grows as needed. It is a fixed
  block of memory reserved when the thread starts. V8 reserves 984 KB
  on x64 machines and 864 KB on ARM ones (phones, Apple Silicon Macs):
  just under a megabyte. Every frame takes a slice, so the
  deepest possible recursion is one division:
  <b>maximum depth &asymp; stack size &divide; bytes per frame</b>.
  A frame's size depends on its arguments, the locals still needed
  after the inner call returns, and the engine's bookkeeping. Measure
  it:
</p>
<div class="try">
  <pre><code>let depth = 0;
function lean() { depth++; lean(); }

try { lean(); } catch (err) {
  console.log(err.name);                  <span class="c">// RangeError here; InternalError in Firefox</span>
  console.log("lean frames:", depth);
}

depth = 0;
function heavy(a, b, c) {
  depth++;
  const x = a + 1, y = b + 2, z = c + 3;
  heavy(x, y, z);
  return x + y + z;                       <span class="c">// x, y and z must survive the inner call</span>
}

try { heavy(1, 2, 3); } catch (err) {
  console.log("heavy frames:", depth);    <span class="c">// fewer: each frame holds more</span>
}</code></pre>
</div>
<p class="sub">
  Node 24 on an x64 machine prints about 12,500 lean frames and 6,600
  heavy ones: roughly 80 and 150 bytes each. A Chromium worker, where
  these boxes run, gave us about 10,300 and 5,100 on Linux: a worker's
  stack can be smaller. Engines and platforms differ, so treat any one
  count as rough. Firefox
  throws <code>InternalError</code> ("too much recursion") where Chrome
  and Safari throw <code>RangeError</code> ("Maximum call stack size
  exceeded"), so do not depend on the name.
</p>
<p>
  So what counts as deep? Recursion uses one frame per <em>level</em>,
  not per item. A balanced tree of a million nodes is about 20 levels
  deep, because each level halves what is left and 2<sup>20</sup> is
  about a million. A linked list of a million nodes, or a reply thread
  nested 20,000 deep, needs a frame per node, and hits a ceiling of
  some thousands of levels, set by the engine and the frame size. The
  danger is data whose depth
  you do not control: user-built trees, nested JSON from an API.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function count(n) {
  return n === 0 ? 0 : 1 + count(n - 1);
}

let first;
try {
  first = count(1e6);
} catch (err) {
  first = "overflow";
}
console.log(first);
console.log(count(1000));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1000000</code>, then <code>1000</code></li>
    <li data-choice="b"><code>overflow</code>, then <code>1000</code></li>
    <li data-choice="c"><code>overflow</code>, then a second <code>RangeError</code>: the stack is used up</li>
    <li data-choice="d">Nothing: the page crashes</li>
  </ul>
  <div class="predict__why">
    <p>
      A million levels is far past the limit, so the first call throws.
      An overflow is an ordinary exception: the throw pops every frame
      on its way to the nearest <code>catch</code>, so by the time the
      <code>catch</code> runs the stack is as short as before the call,
      and the second call, 1,000 deep, fits easily. (The
      <code>1 +</code> is why no engine can drop frames here: each level
      has work left when the inner call returns.)
    </p>
  </div>
</div>

<h4>Three ways out of deep recursion</h4>
<ol>
  <li>
    <b>A loop</b>, when each step needs only the one before it: summing
    a list, following <code>next</code> links. No call waits on another,
    so no frames pile up.
  </li>
  <li>
    <b>A stack of your own</b>, when the work branches, as in trees.
    Keep pending items in an ordinary array, which lives on the heap
    and is limited by the machine's memory, not by one megabyte:
<pre><code>function sumTree(root) {           <span class="c">// each node: { value, children: [...] }</span>
  let total = 0;
  const pending = [root];           <span class="c">// the stack, kept as data</span>
  while (pending.length &gt; 0) {
    const node = pending.pop();
    total += node.value;
    for (const child of node.children) pending.push(child);
  }
  return total;
}</code></pre>
  </li>
  <li>
    <b>Tail calls, on paper only.</b> ES2015 says a strict-mode
    <code>return f(x)</code> in tail position must replace the caller's
    frame instead of pushing a new one. Of the browser engines, only
    Safari's JavaScriptCore does this. V8 built it but never shipped it,
    because frames vanishing from traces hurt debugging, and Firefox
    never shipped it either. Elsewhere, code that relies on it
    overflows.
  </li>
</ol>
<p>
  Scheduling each step with <code>setTimeout</code> also avoids the
  overflow, since every callback starts on an empty stack, but each
  step then waits a trip round the event loop. That is the right tool
  for spreading work out, as the chunking section does, and the wrong
  one for deep recursion.
</p>

<h3>Run-to-completion</h3>
<p>
  One stack has a consequence that everything about events rests on.
  The event loop starts a new piece of work (a timer callback, a click
  handler, a network response) by pushing its first frame onto an
  <em>empty</em> stack. There is only one stack, so while any frame of
  the current task is on it, nothing else can start. A task runs to its
  end before anything else gets a turn: <b>run-to-completion</b>.
</p>
<p>
  The payoff: mid-task, nothing else can read or change your data. You
  can break an invariant for a few lines and restore it, and no one
  exists to see it half done:
</p>
<pre><code>function transfer(from, to, amount) {
  from.balance -= amount;   <span class="c">// the money has left one account...</span>
  to.balance += amount;     <span class="c">// ...and arrived in the other</span>
}                           <span class="c">// no handler or timer can run between those two lines</span></code></pre>
<p>
  With two threads, another could read both balances between the lines
  and find money missing, so the pair would need a lock. With one stack,
  the gap does not exist.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let fired = false;
setTimeout(() =&gt; { fired = true; }, 0);

const end = Date.now() + 100;
let checks = 0;
while (Date.now() &lt; end) {
  if (fired) break;
  checks++;
}
console.log(fired, checks &gt; 0);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true true</code>: the timer fires early in the loop, which then breaks</li>
    <li data-choice="b"><code>true false</code>: the timer fires before the loop starts</li>
    <li data-choice="c"><code>false true</code>: the loop never sees the timer run</li>
    <li data-choice="d">It depends on how fast the machine is</li>
  </ul>
  <div class="predict__why">
    <p>
      The deadline passes within a millisecond and the callback joins
      the queue, but it can run only once the stack is empty, and the
      current task holds the stack for the whole 100 ms loop. Every
      check reads <code>false</code>, and the callback runs after the
      log. Machine speed has nothing to do with it.
    </p>
  </div>
</div>

<h4>Where run-to-completion stops: await</h4>
<p>
  The guarantee is per task, not per function. As
  <a href="/notes/setup-mental-model">Setup &amp; mental model</a>
  showed, an <code>async</code> function runs until its first
  <code>await</code>, then leaves the stack, and the rest of it runs
  later as a separate piece. Other code can run in that gap: other
  promise callbacks at least, and, while the awaited value is not
  ready, timers, clicks and anything else.
</p>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let seats = 1;

async function book(name) {
  if (seats &gt; 0) {
    await null;                  <span class="c">// stands in for a request to the server</span>
    seats--;
    console.log(name, "booked, seats left:", seats);
  }
}

book("ana");
book("raj");
await new Promise((resolve) =&gt; setTimeout(resolve, 0));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>ana booked, seats left: 0</code> only</li>
    <li data-choice="b"><code>raj booked, seats left: 0</code>, then <code>ana booked, seats left: -1</code></li>
    <li data-choice="c"><code>ana booked, seats left: 0</code>, then <code>raj booked, seats left: 0</code></li>
    <li data-choice="d"><code>ana booked, seats left: 0</code>, then <code>raj booked, seats left: -1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>book("ana")</code> sees 1 seat and pauses at the
      <code>await</code>, handing control back. <code>book("raj")</code>
      then checks while the seat is still unclaimed, sees 1 too, and
      pauses. Both resume in order and both take the seat. One thread,
      and still a race: the check and the update are in different
      pieces.
    </p>
  </div>
</div>
<p>
  The fix is to check and claim in the same piece, before the
  <code>await</code>, and give the seat back on failure:
</p>
<pre><code>async function book(name) {
  if (seats === 0) return false;
  seats--;                         <span class="c">// claimed before anything can interleave</span>
  try {
    await confirmWithServer(name);
  } catch (err) {
    seats++;                       <span class="c">// the server said no: give it back</span>
    throw err;
  }
  return true;
}</code></pre>
<p class="sub">
  Read every <code>await</code> as "the world may change here": state
  read before it may be stale after it. How the pieces are scheduled is
  the subject of <a href="/notes/basic-async">Callbacks, then promises</a>.
</p>

<h3>Why one thread: the DOM and no locks</h3>
<p>
  One thread looks like a limitation. It is closer to a trade, and the
  reason is the <b>DOM</b>. Imagine two threads running page code at
  once: one appends a row to a table while the other removes the
  table's parent, or one reads <code>element.children</code> while the
  other splices it. Languages that allow this hand you locks and mutexes
  to survive it, and with them deadlocks, races, and state that is right
  only if every writer remembered the lock.
</p>
<p>
  JavaScript was created in 1995 to script web pages, and the DOM and
  the web APIs after it were designed for one thread at a time. What
  that buys you:
</p>
<ul>
  <li>
    <b>No locks in everyday page code.</b> Locks appear when threads
    share memory, which
    <a href="/notes/advanced-async">Advanced async</a> covers.
  </li>
  <li>
    <b>No other code cuts in</b> between two of your lines unless an
    <code>await</code> sits between them.
  </li>
  <li><b>Handlers never overlap.</b> A click mid-task waits for the task to end.</li>
</ul>
<p>
  Only <em>your JavaScript</em> is single-threaded. The browser is not:
  Chromium receives input in a separate browser process, handles
  networking off your thread, and scrolls on a compositor thread.
</p>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "One thread is the
  price of a DOM you can touch without locks. Each task runs to
  completion, so no other code can cut in between two of my lines
  unless there is an await between them."
</div>

<h3>What blocking costs, in frames</h3>
<p>
  The bill for that trade arrives when one task takes too long. Three
  kinds of work take strict turns on the main thread: running
  JavaScript, delivering input to handlers, and rendering each frame
  (styles, layout, paint). While a task is on the stack, the other two
  cannot happen at all.
</p>
<p>
  Rendering is the cost people see. A screen wants a new frame on a
  fixed schedule, and a busy thread misses every one that falls due:
</p>
<table>
  <tr><th>Refresh rate</th><th>Time per frame</th><th>Frames missed during a 200 ms task</th></tr>
  <tr><td>60 Hz</td><td>16.7 ms</td><td>12</td></tr>
  <tr><td>90 Hz</td><td>11.1 ms</td><td>18</td></tr>
  <tr><td>120 Hz</td><td>8.3 ms</td><td>24</td></tr>
</table>
<p>
  The rule behind the last column: a task of <b>T</b> ms on an
  <b>f</b> Hz screen spans about <b>T &times; f &divide; 1000</b> frame
  deadlines and misses every one, so the same code drops twice as many
  frames on a 120 Hz phone as on a 60 Hz laptop. Even a frame you make
  is not all yours: the browser needs a few milliseconds of it, which is
  why the RAIL guidelines aim for about 10 ms of script per frame during
  an animation.
</p>
<p>
  Input is the cost people complain about. A click during a long task
  cannot reach your handler until the stack is empty.
  <b>Interaction to Next Paint</b> (INP), the Core Web Vital for
  responsiveness, adds three parts: the <em>input delay</em> before the
  handler starts, the <em>processing</em> time, and the
  <em>presentation delay</em> until a frame shows the result. 200 ms or
  less is good; over 500 ms is poor.
</p>

<h4>Dry run: a 240 ms task and one click on a 60 Hz screen</h4>
<p>
  A task runs from 0 to 240 ms. The user clicks at 40 ms; the handler
  takes 8 ms. Frames fall due every 16.7 ms. Assume a frame is drawn at
  the first deadline where the thread is free, and ignore drawing time.
</p>
<table>
  <tr><th>Time (ms)</th><th>The thread is</th><th>Waiting in the queue</th><th>On screen</th></tr>
  <tr><td>0</td><td>starting the 240 ms task</td><td>nothing</td><td>the last frame drawn</td></tr>
  <tr><td>16.7</td><td>in the task</td><td>nothing</td><td>frame 1 due: missed</td></tr>
  <tr><td>33.3</td><td>in the task</td><td>nothing</td><td>frame 2 due: missed</td></tr>
  <tr><td>40</td><td>in the task</td><td>the click</td><td>no change: the press got no feedback</td></tr>
  <tr><td>50.0 to 233.3</td><td>in the task</td><td>the click</td><td>frames 3 to 14 due: all missed</td></tr>
  <tr><td>240</td><td>done with the task; the stack is empty, so the loop takes the click</td><td>nothing</td><td>14 frames missed in a row</td></tr>
  <tr><td>240 to 248</td><td>running the click handler</td><td>nothing</td><td>still the frame from 0 ms</td></tr>
  <tr><td>250.0</td><td>free</td><td>nothing</td><td>frame 15 drawn: the first change since 0 ms</td></tr>
</table>
<p class="sub">
  Fourteen frames missed (28 at 120 Hz), and the click took 210 ms to
  show: 200 ms of input delay, 8 of processing, 2 of presentation. Cut
  the work into 10 ms slices and the click waits at most one slice, to
  about 50 ms; its handler finishes near 58 ms and the frame due at
  66.7 ms shows it, under 30 ms after the press.
</p>

<figure>
  <svg viewBox="0 0 720 240" class="dg" role="img" aria-label="Timeline of a 240 millisecond task on a 60 hertz screen: fourteen frames fall due while it runs and none is drawn; a click at 40 milliseconds waits until 240, its handler runs for 8, and the frame at 250 milliseconds is the first to show anything">
    <g class="rough">
      <rect class="boxr" x="80" y="50" width="576" height="36" rx="6" />
      <rect class="boxg" x="656" y="50" width="19" height="36" rx="4" />
    </g>
    <text class="sm" x="8" y="73">main thread</text>
    <text class="lbl" x="268" y="74">one 240 ms task</text>
    <text class="sm gr" x="642" y="42">handler</text>
    <path class="ln" d="M176 12 L176 46" marker-end="url(#arrow)" />
    <text class="sm" x="184" y="24">click at 40 ms</text>
    <path class="lnr dash" d="M176 102 L652 102" marker-end="url(#arrow-red)" />
    <text class="sm rd" x="300" y="120">input delay: 200 ms</text>
    <text class="sm" x="8" y="156">frames due</text>
    <line class="ln" x1="80" y1="150" x2="700" y2="150" />
    <line class="lnr" x1="120" y1="138" x2="120" y2="162" />
    <line class="lnr" x1="160" y1="138" x2="160" y2="162" />
    <line class="lnr" x1="200" y1="138" x2="200" y2="162" />
    <line class="lnr" x1="240" y1="138" x2="240" y2="162" />
    <line class="lnr" x1="280" y1="138" x2="280" y2="162" />
    <line class="lnr" x1="320" y1="138" x2="320" y2="162" />
    <line class="lnr" x1="360" y1="138" x2="360" y2="162" />
    <line class="lnr" x1="400" y1="138" x2="400" y2="162" />
    <line class="lnr" x1="440" y1="138" x2="440" y2="162" />
    <line class="lnr" x1="480" y1="138" x2="480" y2="162" />
    <line class="lnr" x1="520" y1="138" x2="520" y2="162" />
    <line class="lnr" x1="560" y1="138" x2="560" y2="162" />
    <line class="lnr" x1="600" y1="138" x2="600" y2="162" />
    <line class="lnr" x1="640" y1="138" x2="640" y2="162" />
    <line class="lng" x1="680" y1="132" x2="680" y2="168" />
    <text class="sm" x="76" y="180">0</text>
    <text class="sm" x="302" y="180">100 ms</text>
    <text class="sm" x="542" y="180">200 ms</text>
    <text class="sm gr" x="668" y="180">250</text>
    <text class="sm rd" x="80" y="206">14 frames fall due while the task runs, every 16.7 ms: none is drawn</text>
    <text class="sm gr" x="80" y="226">frame 15, at 250 ms, is the first to show the click: 210 ms after the press</text>
  </svg>
  <figcaption>
    The cost of blocking, counted in frames: one long task freezes the
    screen and the click together.
  </figcaption>
</figure>

<h4>Why 50 ms is the line</h4>
<p>
  Performance tools, and the Long Tasks API in Chromium browsers, flag
  any task over 50 ms as a <b>long task</b>, and the number is
  derived. The RAIL model targets a visible response to input
  within 100 ms. Input can arrive at any moment, so if no task exceeds
  50 ms, the worst wait before a handler starts is 50 ms, leaving the
  other 50 for the handler and the frame. One longer task makes the
  target impossible for an unlucky click, whatever the handler does.
</p>

<h4>What keeps moving</h4>
<p>
  Not everything freezes. Chromium's compositor thread can scroll the
  page and run CSS animations of <code>transform</code> and
  <code>opacity</code> (moving, scaling or fading an element) while the
  main thread is blocked, provided no handler on the scrolled
  area must run first. Everything that needs the main thread stops: a
  JavaScript-driven spinner, an animation that changes layout, hover
  styles, typing, every handler.
</p>

<h3>How async works anyway</h3>
<p>
  JavaScript runs on one thread, yet your app loads three APIs while a
  menu animates and a timer counts down. Both are true because the slow
  part of those jobs is <em>waiting</em>, and your thread does not do
  the waiting.
</p>

<div class="sticky mint">
  <span class="ttl">The whole trick</span> <code>setTimeout</code>,
  <code>fetch</code>, file reads and DOM events are not part of the
  language. They are <b>host APIs</b>, provided by the browser or Node.
  Your thread asks for the job, keeps running, and later collects the
  result.
</div>

<p>
  Where does the waiting happen? Not on a thread per job, a common and
  wrong picture. A timer is a deadline the runtime writes down; nothing
  counts down. A network request is handled by the browser's network
  code and the operating system, which can watch thousands of
  connections at once. Some jobs do use threads: Node runs file system
  calls, <code>dns.lookup</code>, and some crypto and compression on a
  pool of helper threads, four by default. None of them runs your
  JavaScript. An async call is a relay:
</p>
<ol>
  <li><b>Hand off.</b> <code>setTimeout(cb, 1000)</code> records the deadline and returns <em>immediately</em>.</li>
  <li><b>Wait, elsewhere.</b> The deadline approaches and the request travels with no help from your thread.</li>
  <li>
    <b>Hand back.</b> Running your callback now would put two things on
    one stack, so the runtime puts it in a <b>queue</b> (the macrotask
    queue from Setup &amp; mental model), and the
    <b>event loop</b> moves it onto the stack once the stack is empty.
  </li>
</ol>

<div class="demo">
  <div class="demo__bar">The handoff: where async work actually goes</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="ho-code"></div>
        <div class="loop-bar"><i id="ho-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="ho-prev" type="button">&larr; Back</button>
          <button class="btn" id="ho-next" type="button">Next step &rarr;</button>
          <button class="btn" id="ho-play" type="button">Play</button>
          <button class="btn btn--ghost" id="ho-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Your thread: the call stack</div>
          <div id="ho-p-stack"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">The runtime, off your thread</div>
          <div id="ho-p-host"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Callback queue: waiting for an empty stack</div>
          <div id="ho-p-queue"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Console</div>
          <div id="ho-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="ho-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "ho";
  var CODE = [
    "console.log('start');",
    "setTimeout(onTimer, 1000);",
    "fetch('/api/user').then(onUser);",
    "console.log('end');"
  ];
  var STEPS = [
    {"line":null,"panels":{"stack":[],"host":[],"queue":[],"out":[]},"note":"A timer and a network call. Watch which column each one actually waits in."},
    {"line":1,"panels":{"stack":["top-level code"],"host":[],"queue":[],"out":["start"]},"note":"Synchronous. Runs on your thread and prints immediately."},
    {"line":2,"panels":{"stack":["top-level code","setTimeout(...)"],"host":[],"queue":[],"out":["start"]},"note":"setTimeout is called. It is not part of the JavaScript language: it is a door into the runtime."},
    {"line":2,"panels":{"stack":["top-level code"],"host":["timer: due at 1000ms"],"queue":[],"out":["start"]},"note":"The runtime writes down a deadline and setTimeout returns at once. Nothing counts down on your thread; your stack did not wait a single millisecond."},
    {"line":3,"panels":{"stack":["top-level code","fetch(...)"],"host":["timer: due at 1000ms"],"queue":[],"out":["start"]},"note":"fetch is the same deal: a host API, not a language feature."},
    {"line":3,"panels":{"stack":["top-level code"],"host":["timer: due at 1000ms","network: GET /api/user"],"queue":[],"out":["start"]},"note":"Now two waits are in progress at once, both outside your thread. The request really is being sent and answered in parallel, by the browser's network code and the operating system."},
    {"line":4,"panels":{"stack":["top-level code","log('end')"],"host":["timer: due at 1000ms","network: GET /api/user"],"queue":[],"out":["start"]},"note":"Meanwhile your thread has moved on to line 4."},
    {"line":4,"panels":{"stack":["top-level code"],"host":["timer: due at 1000ms","network: GET /api/user"],"queue":[],"out":["start","end"]},"note":"'end' prints long before either job is finished. Nothing blocked."},
    {"line":null,"panels":{"stack":[],"host":["timer: due at 1000ms","network: GET /api/user"],"queue":[],"out":["start","end"]},"note":"The script is finished and the stack is EMPTY. Your thread is idle and available."},
    {"line":null,"panels":{"stack":[],"host":["network: GET /api/user"],"queue":["onTimer"],"out":["start","end"]},"note":"The deadline passes. The runtime does NOT run onTimer, because it may not touch your stack. It queues the callback."},
    {"line":null,"panels":{"stack":["onTimer()"],"host":["network: GET /api/user"],"queue":[],"out":["start","end"]},"note":"THE EVENT LOOP: stack empty and something queued, so move it onto the stack. That rule is the heart of the loop."},
    {"line":null,"panels":{"stack":[],"host":["network: GET /api/user"],"queue":[],"out":["start","end","timer done"]},"note":"onTimer runs to completion and pops. Still one thing at a time on your thread, just not in source order."},
    {"line":null,"panels":{"stack":[],"host":[],"queue":["onUser"],"out":["start","end","timer done"]},"note":"The response arrives. Same story: queued, not run."},
    {"line":null,"panels":{"stack":["onUser()"],"host":[],"queue":[],"out":["start","end","timer done"]},"note":"The stack is empty, so the loop lets it in."},
    {"line":null,"panels":{"stack":[],"host":[],"queue":[],"out":["start","end","timer done","user loaded"]},"note":"The two waits overlapped in time, yet your single thread never ran two lines at once."}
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
    }, 1300);
  });
  render();
})();
</script>

<p>
  <b>The event loop, in one sentence:</b> when the call stack is empty,
  take the next waiting callback and push it on. It cannot interrupt a
  task or run two callbacks at once. (Promise callbacks, including the
  rest of a function after an <code>await</code>, wait in the separate
  microtask queue from Setup &amp; mental model, which empties before
  the next callback; the full order is the subject of
  <a href="/notes/basic-async">Callbacks, then promises</a>.)
</p>

<figure>
  <svg
    viewBox="0 0 720 330"
    class="dg"
    role="img"
    aria-label="A loop diagram: the call stack hands waiting to the runtime, finished jobs put their callbacks in a queue, and the event loop moves a callback back onto the stack only when the stack is empty"
  >
    <g class="rough">
      <rect class="boxy" x="30" y="40" width="180" height="120" rx="10" />
      <rect class="boxg" x="500" y="40" width="190" height="120" rx="10" />
      <rect class="box" x="250" y="190" width="240" height="72" rx="10" />
    </g>
    <text class="lbl" x="46" y="68">YOUR THREAD</text>
    <text class="sm" x="46" y="92">the call stack</text>
    <text class="sm" x="46" y="112">one task at a time</text>
    <text class="sm" x="46" y="140">each runs to completion</text>

    <text class="lbl" x="516" y="68">THE RUNTIME</text>
    <text class="sm" x="516" y="92">timer deadlines · sockets</text>
    <text class="sm" x="516" y="112">file reads · input</text>
    <text class="sm" x="516" y="140">waits overlap freely</text>

    <text class="lbl" x="268" y="216">CALLBACK QUEUE</text>
    <text class="sm" x="268" y="240">finished work, waiting its turn</text>

    <path class="lng" d="M214 76 L496 76" marker-end="url(#arrow-green)" />
    <text class="sm gr" x="290" y="66">hand off the waiting</text>

    <path class="ln" d="M596 166 L540 196 L496 218" marker-end="url(#arrow)" />
    <text class="sm" x="582" y="200">done: queue it</text>

    <path class="lnr dash" d="M246 226 L140 226 L120 168" marker-end="url(#arrow-red)" />
    <text class="sm rd" x="150" y="216">event loop</text>
    <text class="sm rd" x="30" y="292">The event loop moves one callback across, and only when the stack is EMPTY.</text>
    <text class="sm" x="30" y="318">Nothing jumps in mid-task. A busy stack delays every callback behind it.</text>
  </svg>
  <figcaption>
    One thread for your code, plus a runtime that waits on many things at
    once.
  </figcaption>
</figure>

<h3>A timer's delay is a minimum</h3>
<p>
  <code>setTimeout(fn, 100)</code> means "not before 100 ms". When the
  deadline passes the callback joins the queue, and if the stack is busy
  it waits. Ask for 0 and you still do not get 0:
</p>
<div class="try">
  <pre><code>const t0 = Date.now();

<span class="c">// The deadline passes almost at once. Record when the callback really runs.</span>
const waited = new Promise((resolve) =&gt; {
  setTimeout(() =&gt; resolve(Date.now() - t0), 0);
});

const stop = Date.now() + 300;
while (Date.now() &lt; stop) {}      <span class="c">// hog the thread for 300 ms</span>

console.log("blocking done");
console.log("asked for 0 ms, actually waited", await waited, "ms");</code></pre>
</div>
<p>A busy thread is one reason a timer runs late. Browsers add others on purpose:</p>
<ul>
  <li>
    <b>Nested timers are clamped.</b> Once a chain of timers, each set
    inside the previous one's callback, is more than five deep, the HTML
    standard raises any delay under 4 ms to 4 ms, in workers too. A loop
    of <code>setTimeout(step, 0)</code> pays at least 4 ms per turn
    after its first five.
  </li>
  <li>
    <b>Background tabs are throttled.</b> Firefox runs timers in an
    inactive tab at most once a second. Chrome checks them about once a
    second in a hidden tab, and once a minute for chains of five or more
    timers once the tab has been hidden for five minutes and silent for
    30 seconds.
  </li>
  <li>
    <b>Huge delays wrap around.</b> The delay is a signed 32-bit
    integer, so anything over 2,147,483,647 ms (about 24.8 days)
    overflows and can fire almost at once.
  </li>
</ul>
<p>
  So never measure time by counting timer callbacks: a clock that adds
  a second per <code>setInterval(tick, 1000)</code> drifts whenever the
  thread is busy. Read <code>Date.now()</code> or
  <code>performance.now()</code> on each tick instead.
</p>

<h3>Chunking long work</h3>
<p>
  Some long work must run on the main thread because it touches the
  DOM: building 20,000 table rows, highlighting a large document. Async
  does not help, because the work is computing, not waiting. Marking
  it <code>async</code> or wrapping it in a promise changes nothing: an
  <code>async</code> function and a promise's executor both start at
  once, on the same thread, and run until the first
  <code>await</code>.
</p>
<p>
  The fix is to cut the work into slices and give the thread back
  between them. Each hand-back is a <b>yield</b>: the stack empties and
  the browser can deliver input and draw a frame before the next slice.
  The slice length controls two things:
</p>
<ul>
  <li><b>Worst input delay &asymp; slice length.</b> A click waits at most for the current slice to finish.</li>
  <li><b>Total time = work + number of yields &times; cost of one yield.</b> Every yield costs at least one trip round the event loop.</li>
</ul>
<p>
  The second line is where naive chunking goes wrong. Yield with
  <code>setTimeout(next, 0)</code> and, after five nested turns, each
  yield costs at least 4 ms. Yield after every one of 24,000 items and
  that is 24,000 &times; 4 ms = 96 seconds of waiting for 240 ms of
  work. Longer slices shrink the overhead:
</p>
<table>
  <tr><th>Slice length</th><th>Worst input delay</th><th>Time spent waiting, with a 4 ms yield</th></tr>
  <tr><td>1 ms</td><td>1 ms</td><td>80%</td></tr>
  <tr><td>5 ms</td><td>5 ms</td><td>44%</td></tr>
  <tr><td>10 ms</td><td>10 ms</td><td>29%</td></tr>
  <tr><td>25 ms</td><td>25 ms</td><td>14%</td></tr>
  <tr><td>50 ms</td><td>50 ms</td><td>7%</td></tr>
</table>
<p>
  No row is free: the waiting share is 4 &divide; (slice + 4), so short
  slices keep input fast and waste time, and long ones the reverse.
  Between 5 and 50 ms is the usual answer: near 10 ms while something
  animates, since a 60 Hz frame is 16.7 ms and the browser needs part
  of it, and up to the 50 ms long-task line when nothing moves. An
  unclamped yield makes short slices cheap, which is part of the point
  of <code>scheduler.yield()</code> below.
</p>

<h4>Slice by time, not by count</h4>
<p>
  "Do 1,000 items, then yield" assumes items cost the same, and they
  rarely do. A <b>deadline</b> adapts: read the clock when the slice
  starts and, after each item, check whether the budget is spent. Here
  a 10 ms heartbeat stands in for the clicks and frames that want a
  turn:
</p>
<div class="try">
  <pre><code>function busy(ms) {                        <span class="c">// stands in for the work on one item</span>
  const end = performance.now() + ms;
  while (performance.now() &lt; end) {}
}
const items = new Array(40).fill(5);       <span class="c">// 40 items of 5 ms: 200 ms of work</span>

let beats = 0;
const heart = setInterval(() =&gt; beats++, 10);

<span class="c">// 1. All of it in one task</span>
for (const ms of items) busy(ms);
console.log("heartbeats during one 200 ms task:", beats);   <span class="c">// 0</span>

<span class="c">// 2. The same work, in slices with a 20 ms deadline</span>
beats = 0;
let i = 0;
let slices = 0;
while (i &lt; items.length) {
  const start = performance.now();
  do {
    busy(items[i++]);
  } while (i &lt; items.length &amp;&amp; performance.now() - start &lt; 20);
  slices++;
  await new Promise((resolve) =&gt; setTimeout(resolve, 0));   <span class="c">// yield</span>
}
clearInterval(heart);
console.log("slices:", slices, "heartbeats between them:", beats);</code></pre>
</div>
<p class="sub">
  During the single task the heartbeat cannot run once; sliced, it gets
  a turn at nearly every yield. The deadline check comes after each
  item, so every slice makes progress even when one item exceeds the
  budget. Try a 5 or 50 ms deadline and watch the slice count change.
</p>

<h4>How to yield</h4>
<ul>
  <li>
    <b><code>await scheduler.yield()</code></b> gives the browser a
    turn, then resumes your work ahead of other tasks of the same
    priority instead of at the back. Chrome and Edge support it from
    129, Firefox from 142;
    Safari does not, so check for it and fall back.
  </li>
  <li>
    <b><code>await new Promise((r) =&gt; setTimeout(r, 0))</code></b>
    works everywhere, but resumes at the back of the queue and pays the
    4 ms clamp once nested.
  </li>
  <li>
    <b><code>requestAnimationFrame</code></b> runs just before the next
    frame: the place for a visual DOM update, not a general yield.
  </li>
  <li>
    <b>Not <code>await null</code> or <code>await Promise.resolve()</code>.</b>
    These resume as a microtask, and microtasks all run before the
    browser renders or delivers input. It looks like a yield and is not.
  </li>
</ul>
<pre><code>function yieldToMain() {
  if (globalThis.scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) =&gt; setTimeout(resolve, 0));
}</code></pre>
<p class="sub">
  <a href="/notes/performance">Performance</a> covers
  <code>scheduler.postTask</code> priorities and how to find long tasks
  in a real page.
</p>

<div class="warn">
  <span class="ttl">&#9888; Chunking gives up run-to-completion for the whole job</span>
  Each slice runs to completion; the job no longer does. Between slices
  a click handler can see half-built state, such as 4,000 of 20,000
  rows. Make the half-done state safe to see (a progress bar, a
  disabled button), or number each run and stop a slice when a newer
  run has started.
</div>

<h3>Where workers fit</h3>
<p>
  Chunking keeps a page responsive, but the work still shares one
  thread and takes longer than in one piece. For heavy computation that
  needs no DOM (parsing a big file, resizing an image, searching an
  index) there is a real second thread: a <b>Web Worker</b>. It has its
  own thread, call stack, memory and event loop, and its code can run
  at the same time as yours, on another core. What keeps that safe is
  what
  it cannot do:
</p>
<ul>
  <li><b>It cannot touch the DOM.</b> No <code>document</code>, no <code>window</code>; only the main thread renders.</li>
  <li>
    <b>It shares no variables with you.</b> The sides talk with
    <code>postMessage</code>, and each message is <em>copied</em> by the
    structured clone algorithm, so neither side can change the other's
    objects.
  </li>
</ul>
<pre><code><span class="c">// main.js: stays responsive the whole time</span>
const worker = new Worker("heavy.js");
worker.postMessage({ rows: 2_000_000 });
worker.onmessage = (event) =&gt; render(event.data);

<span class="c">// heavy.js: a separate thread, with no document and no window</span>
onmessage = (event) =&gt; postMessage(crunch(event.data));</code></pre>
<p>
  Copying is where a worker costs something: sending a 50 MB array
  builds a 50 MB duplicate. For binary data, <b>transfer</b> an
  <code>ArrayBuffer</code> instead, and its memory moves with no copy.
  The sender's buffer is detached, left with length 0, so the two
  threads never share bytes.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const buf = new ArrayBuffer(8);
const sent = structuredClone({ buf }, { transfer: [buf] });

console.log(sent.buf.byteLength, buf.byteLength);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>8 0</code></li>
    <li data-choice="b"><code>8 8</code></li>
    <li data-choice="c"><code>0 8</code></li>
    <li data-choice="d">It throws: buffers can only be transferred to a worker</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>structuredClone</code> runs the algorithm
      <code>postMessage</code> uses, no worker needed. Listing
      <code>buf</code> under <code>transfer</code> moves its memory into
      the clone, so the clone has 8 bytes and the original is detached,
      with length 0. Without <code>transfer</code> you get
      <code>8 8</code>: two copies.
    </p>
  </div>
</div>

<p>
  Two more costs: starting a worker fetches and parses its script, so
  reuse one rather than starting one per job; and an error inside it
  never reaches your <code>try</code>, arriving as an
  <code>error</code> event instead. Sharing memory without copying
  needs <code>SharedArrayBuffer</code> and <code>Atomics</code>, which
  bring back the locks this chapter started without; see
  <a href="/notes/advanced-async">Advanced async</a>. Node has the
  same options: <code>worker_threads</code>, async APIs that run on its
  helper pool, and partitioning work on the one thread. The code boxes
  on this site run
  in a worker too, which is why an endless loop in an exercise is
  stopped after a few seconds instead of freezing this page.
</p>
<table>
  <tr><th>The problem</th><th>Reach for</th><th>Why</th></tr>
  <tr><td>Waiting: network, disk, timers, input</td><td>async: promises, <code>await</code></td><td>The waiting already happens off your thread.</td></tr>
  <tr><td>Heavy computation with no DOM</td><td>a Web Worker</td><td>Parallel on another core; a copy or transfer per message.</td></tr>
  <tr><td>Long work that must touch the DOM</td><td>deadline slices with yields</td><td>Only the main thread can touch the DOM.</td></tr>
  <tr><td>Recursion thousands of levels deep</td><td>a loop or an array stack</td><td>The call stack is small and fixed; the heap is not.</td></tr>
</table>

<h3>The traps, collected</h3>
<ul>
  <li><b>Making slow code <code>async</code></b>: same thread, same time.</li>
  <li><b>Yielding with <code>await null</code></b>: a microtask is not a yield.</li>
  <li><b>Chunking by count</b>: one slow item still makes a long task. Use a deadline.</li>
  <li><b>A <code>setTimeout</code> yield after every item</b>: the 4 ms clamp turns milliseconds into minutes.</li>
  <li><b>Recursing over data you do not control</b>: deep lists and threads overflow after a few thousand levels.</li>
  <li><b>Relying on tail calls</b>: of the browsers, only Safari has them.</li>
  <li><b>Check, await, then act</b>: the check is stale after the <code>await</code>.</li>
  <li><b>Counting timer ticks as time</b>: ticks run late. Read the clock.</li>
  <li><b>Trusting a smooth CSS spinner</b>: the compositor can spin it while every handler is stuck.</li>
  <li><b>Posting big objects to a worker</b>: each is copied. Transfer buffers.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. JavaScript is single-threaded. How can a page fetch data, run a timer and respond to clicks at the same time?</h4>
<p>
  <b>Model answer.</b> "Your JavaScript runs on one thread with one call
  stack, so only one piece of it runs at any moment. But fetch, timers
  and events are host APIs: the browser and the operating system do the
  waiting outside that thread. When a job finishes, its callback is
  queued, and the event loop pushes it onto the stack once the stack is
  empty. The waits overlap; the JavaScript never does."
</p>
<p>
  <b>Follow-up: is Node single-threaded too?</b> "Its JavaScript is: one
  thread runs your code and every callback. Underneath, Node asks the
  operating system to watch its sockets, through epoll, kqueue or IOCP,
  and runs file system calls, <code>dns.lookup</code>, and some crypto
  and zlib work on libuv's thread pool, four threads by default. For
  JavaScript that really runs in parallel, <code>worker_threads</code>
  gives each worker its own thread and event loop."
</p>

<h4>2. What causes "Maximum call stack size exceeded", and how do you fix it?</h4>
<p>
  <b>Model answer.</b> "Every call pushes a frame onto a stack of fixed
  size, just under a megabyte in V8, so recursion that goes too deep
  runs out of room. Usually the base case is missing or never reached.
  Sometimes the recursion is correct but the data is deeper than a few
  thousand levels, like a long linked list. Fix the base case if it
  is wrong; otherwise turn the recursion into a loop, or into an
  explicit stack kept in an array on the heap."
</p>
<p>
  <b>Follow-up: why not rely on tail-call optimisation?</b> "ES2015
  specifies proper tail calls in strict mode, but of the browser
  engines only Safari's JavaScriptCore ships them. V8 built them and
  never shipped them, because frames disappearing from stack traces
  hurt debugging and error reporting. So in Chrome,
  Edge, Node and Firefox a tail-recursive function still uses a frame
  per call and still overflows."
</p>

<h4>3. A button handler processes 50,000 rows and the page freezes. What do you do?</h4>
<p>
  <b>Model answer.</b> "First I measure where the time goes. If it is
  pure computation, like parsing, sorting or aggregating, I move it to a
  Web Worker, transfer buffers instead of copying them, and only render
  the result on the main thread. If it has to touch the DOM, I split it
  into slices with a time budget of around 10 ms and yield between
  them, with <code>scheduler.yield</code> where it exists and
  <code>setTimeout</code> otherwise, and I show progress and guard
  against the user starting it twice."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  "Make it async" or "wrap it in a Promise". A promise's executor runs
  synchronously, and an <code>async</code> function runs synchronously
  up to its first <code>await</code>, so the loop blocks for exactly as
  long as before. Async helps with waiting, not with computing.
</div>
<p>
  <b>Follow-up: how big should each slice be?</b> "Small enough that
  input never waits long, big enough that yields do not dominate. Under
  50 ms keeps tasks out of long-task territory; around 10 ms if
  something animates, since a 60 Hz frame is 16.7 ms. With a 4 ms
  clamped <code>setTimeout</code> yield, 10 ms slices spend about 29% of
  the time waiting. I check the clock rather than counting items."
</p>

<h4>4. With one thread, can JavaScript still have race conditions?</h4>
<p>
  <b>Model answer.</b> "Not mid-task: run-to-completion means nothing
  else runs until the task ends, so nobody sees half-written state. But
  logical races are common, because every <code>await</code> splits a
  function into pieces with other work between them. Checking stock,
  awaiting a request, then decrementing can oversell. Out-of-order
  responses are the other classic: an old search result overwriting a
  newer one."
</p>
<p>
  <b>Follow-up: how do you stop the old search result winning?</b> "Give
  each request an increasing number, and when a response arrives, drop
  it unless its number is the latest. Or cancel the previous request
  with an <code>AbortController</code> before starting the next. Either
  way the rule is that only the newest request may write the result,
  whatever order the responses come back in."
</p>

<p><b>How to recognise a single-thread problem in the wild:</b></p>
<ul>
  <li>A page that ignores clicks while a CSS spinner keeps turning smoothly.</li>
  <li>"Maximum call stack size exceeded" or "too much recursion", often with the same frame repeated down the whole trace.</li>
  <li>Timers, intervals or animations that fire late or in a burst right after something heavy.</li>
  <li>A value checked before an <code>await</code> and used after it.</li>
  <li>Long tasks or a poor INP in a performance report, or a loop over thousands of items inside a click handler.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "JavaScript runs one
  task at a time on one call stack, and each task runs to completion.
  That is why I never lock the DOM, and why one long task freezes both
  input and frames. Waiting goes to the host and comes back through the
  event loop; long DOM work gets sliced with a deadline; heavy
  computation goes to a worker; deep recursion becomes a loop."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why calls form a stack, and read a stack trace as that stack, including <code>async</code> and nameless frames.</li>
    <li>Estimate how deep recursion can go from the stack size and the frame size, and rewrite a recursive walk with a stack of your own.</li>
    <li>Say what run-to-completion guarantees, and show the race an <code>await</code> between a check and an update creates.</li>
    <li>Work out how many frames a task of a given length misses at 60 Hz and at 120 Hz, and why the long-task line sits at 50 ms.</li>
    <li>Explain where the waiting for a timer or a fetch happens, and why a timer's delay is only a minimum.</li>
    <li>Choose a slice length and a way to yield for chunked work, and say why <code>await null</code> is not a yield.</li>
    <li>Decide between async, chunking and a worker for a given job, including what a worker cannot do and what each message costs.</li>
  </ul>
</div>`,
};
