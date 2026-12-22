import type { Chapter } from "../types";

export const closures: Chapter = {
  id: "closures",
  num: "B13",
  title: "Closures",
  short: "Closures",
  levels: ["beginner"],
  prerequisites: ["execution-context", "var-let-const", "scope", "functions-basics"],
  practice: ["ex-closure-counter", "ex-private-stack", "ex-once", "ex-partial-apply", "ex-latest-handler"],
  ready: true,
  subtitle: "The function that walked out with its birthplace still attached.",
  body: `<h3>A function value plus the scope it was born in</h3>
<p>
  A closure is not syntax you write. You already have three facts from
  earlier chapters, and a closure is what you get when you put them
  together.
</p>
<ol>
  <li>
    <b>A function is a value.</b> <a href="/notes/functions-basics">Functions
    basics</a> showed you can return one, store one in a variable and pass
    one to another function, to be called much later.
  </li>
  <li>
    <b>Names are found where the function was written.</b>
    <a href="/notes/scope">Scope</a> showed that lookup is lexical: a
    name inside a function resolves by walking outwards through the code
    around it, never through whoever happens to call it.
  </li>
  <li>
    <b>Each call builds a fresh environment.</b>
    <a href="/notes/execution-context">The execution context chapter</a>
    showed that a call creates a new environment for its parameters and
    locals, and that the call's context leaves the stack when it returns.
  </li>
</ol>
<p>
  Now return a function from a call. The returned function is called
  later, from somewhere else entirely, and its body still mentions a
  local of the call that made it. Fact 2 promises that the name resolves
  to the place where the function was written. Fact 3 says that place,
  the call's environment, would normally be gone by now. Something has to
  give, and the language resolves it in the only way that keeps fact 2
  true: <b>the function value carries a reference to the environment it
  was created in</b>. The specification calls that reference the
  function's <code>[[Environment]]</code> slot, and it is filled in
  the moment the function object is created.
</p>

<pre><code>function makeCounter() {
  let count = 0;                  <span class="c">// a local of this call</span>
  return () =&gt; ++count;           <span class="c">// born here, so it keeps a link to this call's environment</span>
}

const next = makeCounter();       <span class="c">// the call has returned...</span>
next();   <span class="c">// 1</span>
next();   <span class="c">// 2: ...and count is still there, still counting</span></code></pre>

<div class="sticky mint">
  <span class="ttl">Definition</span> A <b>closure</b> is a function value
  together with the environment it was created in. Every function you
  write is one. You only notice when the function outlives the call
  that created it, because then the link is the only thing keeping that
  environment alive.
</div>
<p>
  Two words in that definition carry weight. "Created" means when the
  function <em>expression or declaration is evaluated</em>, not when its
  source text was typed: run <code>makeCounter()</code> twice and the
  arrow is created twice, as two separate function objects, each linked
  to a different environment. And "environment" means the whole chain:
  the call's environment links to its own outer environment, which links
  outwards again, all the way to the global one. A closure can reach
  every name along that chain.
</p>

<h3>Watch the environment outlive the call</h3>
<p>
  The flat version of this picture is what causes most confusion, because
  it looks as if <code>count</code> gets copied into the function. It does
  not. Drag the scene or use the sliders, then step through: the call
  frame goes away, the <em>environment</em> stays, because something in
  front of it still holds on.
</p>

<div class="demo">
  <div class="demo__bar">A closure, in three dimensions</div>
  <div class="demo__body">
    <div class="c3d" id="cl-3d">
      <div class="c3d__stage" id="cl-stage">
        <div class="c3d__plane" id="cl-global">
          <div class="c3d__ttl">Global environment</div>
          <div class="c3d__rows" id="cl-global-rows">makeCounter = fn</div>
        </div>
        <div class="c3d__plane" id="cl-env">
          <div class="c3d__ttl" id="cl-env-ttl">makeCounter() environment</div>
          <div class="c3d__rows" id="cl-env-rows">count = 0</div>
          <div class="c3d__badge" id="cl-env-badge" hidden>still reachable</div>
        </div>
        <div class="c3d__plane" id="cl-env2">
          <div class="c3d__ttl">a second environment</div>
          <div class="c3d__rows" id="cl-env2-rows">count = 0</div>
        </div>
        <div class="c3d__plane" id="cl-fn">
          <div class="c3d__ttl" id="cl-fn-ttl">next() — the returned function</div>
          <div class="c3d__rows" id="cl-fn-rows">code + a link back</div>
        </div>
        <div class="c3d__link" id="cl-link"></div>
      </div>
      <div class="c3d__hint">drag to rotate</div>
    </div>
    <div class="c3d-ctl">
      <label>tilt <input type="range" id="cl-rx" min="-10" max="45" value="14" aria-label="Tilt the scene up and down" /></label>
      <label>turn <input type="range" id="cl-ry" min="-65" max="35" value="-28" aria-label="Turn the scene left and right" /></label>
    </div>
    <div class="loop-bar"><i id="cl-bar"></i></div>
    <div class="demo__ctl">
      <button class="btn" id="cl-prev" type="button">&larr; Back</button>
      <button class="btn" id="cl-next" type="button">Next step &rarr;</button>
      <button class="btn" id="cl-play" type="button">Play</button>
      <button class="btn btn--ghost" id="cl-reset" type="button">Reset</button>
    </div>
    <p class="demo__note" id="cl-note"></p>
  </div>
</div>

<script>
(function () {
  var stage = document.getElementById("cl-stage");
  if (!stage) return;
  if (stage.dataset.demoInit) return;
  stage.dataset.demoInit = "1";

  var PLANES = { global: "cl-global", env: "cl-env", env2: "cl-env2", fn: "cl-fn" };
  var POS = {
    global: { x: -34, y: -150, z: -185 },
    env: { x: -6, y: 6, z: 0 },
    env2: { x: 236, y: 6, z: 0 },
    fn: { x: 22, y: 158, z: 185 }
  };

  var STEPS = [
    {
      show: { global: "" },
      note: "Only the global environment exists. makeCounter is a name in it, nothing more.",
      env: null, link: false
    },
    {
      show: { global: "", env: "is-hot" },
      envTtl: "makeCounter() — running",
      envRows: "count = 0",
      note: "makeCounter() is called. A fresh environment is built for this one call, holding its own count.",
      link: false
    },
    {
      show: { global: "", env: "is-hot", fn: "" },
      envTtl: "makeCounter() — running",
      envRows: "count = 0",
      note: "It creates the arrow function and returns it. The function is born here, so it carries a link back to this environment.",
      link: true
    },
    {
      show: { global: "", env: "is-kept", fn: "" },
      envTtl: "makeCounter() environment",
      envRows: "count = 0",
      badge: true,
      note: "THE MOMENT THAT MATTERS. makeCounter has returned, so its call frame is gone from the stack. The environment is not: the returned function still points at it, so the garbage collector cannot touch it.",
      link: true
    },
    {
      show: { global: "", env: "is-kept", fn: "is-hot" },
      envTtl: "makeCounter() environment",
      envRows: "count = 1",
      badge: true,
      note: "next() runs. It follows its link back and increments the same count that has been sitting there the whole time.",
      link: true
    },
    {
      show: { global: "", env: "is-kept", fn: "is-hot" },
      envTtl: "makeCounter() environment",
      envRows: "count = 2",
      badge: true,
      note: "Again. There is no copy anywhere — one box, mutated in place, reachable only through that function.",
      link: true
    },
    {
      show: { global: "", env: "is-kept", fn: "", env2: "" },
      envTtl: "the first environment",
      envRows: "count = 2",
      badge: true,
      note: "Call makeCounter() a second time and you get a SECOND environment, with its own count at 0. The environment comes from the call, not from the function definition.",
      link: true
    }
  ];

  var i = 0, timer = null, rx = 14, ry = -28;
  var noteEl = document.getElementById("cl-note");
  var barEl = document.getElementById("cl-bar");
  var linkEl = document.getElementById("cl-link");
  var badgeEl = document.getElementById("cl-env-badge");
  var envTtl = document.getElementById("cl-env-ttl");
  var envRows = document.getElementById("cl-env-rows");
  var nextBtn = document.getElementById("cl-next");
  var prevBtn = document.getElementById("cl-prev");
  var playBtn = document.getElementById("cl-play");
  var resetBtn = document.getElementById("cl-reset");
  var rxEl = document.getElementById("cl-rx");
  var ryEl = document.getElementById("cl-ry");

  // On a narrow screen the stage is scaled down but the second environment
  // still reaches past the frame, so pull it in.
  if (window.matchMedia && window.matchMedia("(max-width: 620px)").matches) {
    POS.env2.x = 118;
  }

  Object.keys(PLANES).forEach(function (key) {
    var el = document.getElementById(PLANES[key]);
    var p = POS[key];
    el.style.setProperty("--x", p.x + "px");
    el.style.setProperty("--y", p.y + "px");
    el.style.setProperty("--z", p.z + "px");
  });
  linkEl.style.setProperty("--len", (POS.fn.z - POS.env.z) + "px");
  linkEl.style.setProperty("--x", Math.round((POS.fn.x + POS.env.x) / 2) + "px");
  linkEl.style.setProperty("--y", Math.round((POS.fn.y + POS.env.y) / 2) + "px");
  linkEl.style.setProperty("--z", Math.round((POS.fn.z + POS.env.z) / 2) + "px");

  function applyRotation() {
    stage.style.setProperty("--rx", rx + "deg");
    stage.style.setProperty("--ry", ry + "deg");
  }

  function render() {
    var s = STEPS[i];
    Object.keys(PLANES).forEach(function (key) {
      var el = document.getElementById(PLANES[key]);
      var cls = s.show[key];
      el.className = "c3d__plane" + (cls === undefined ? "" : " is-on " + cls);
    });
    if (s.envTtl) envTtl.textContent = s.envTtl;
    if (s.envRows) envRows.textContent = s.envRows;
    badgeEl.hidden = !s.badge;
    linkEl.className = "c3d__link" + (s.link ? " is-on" : "");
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
    }, 1900);
  });

  rxEl.addEventListener("input", function () { rx = Number(rxEl.value); applyRotation(); });
  ryEl.addEventListener("input", function () { ry = Number(ryEl.value); applyRotation(); });

  var dragging = false, lastX = 0, lastY = 0;
  var surface = document.getElementById("cl-3d");
  surface.addEventListener("pointerdown", function (e) {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    ry = Math.max(-65, Math.min(35, ry + (e.clientX - lastX) * 0.4));
    rx = Math.max(-10, Math.min(45, rx - (e.clientY - lastY) * 0.4));
    lastX = e.clientX; lastY = e.clientY;
    rxEl.value = String(Math.round(rx));
    ryEl.value = String(Math.round(ry));
    applyRotation();
  });
  surface.addEventListener("pointerup", function () { dragging = false; });
  surface.addEventListener("pointercancel", function () { dragging = false; });

  applyRotation();
  render();
})();
</script>

<p>
  The 3D scene shows the idea. This player runs the same program the way
  the engine does, one line at a time. Press Next until
  <code>counter()</code> returns: its frame turns dashed because the call
  has ended, yet it is not thrown away.
</p>

<div data-play="closure-counter"></div>

<h3>Why the variable survives</h3>
<p>
  The execution context chapter said a call's context leaves the stack
  when the call finishes. That is still true, of the <b>stack frame</b>.
  The frame is bookkeeping: which code is running, where to return to.
  It pops. The <b>environment</b>, the record holding the actual
  variables, is a separate object, and it follows the same rule as every
  other object in JavaScript:
</p>
<div class="sticky mint">
  <span class="ttl">Rule</span> JavaScript keeps anything that is still
  <b>reachable</b> from the running program, and may free anything that
  is not. A closure's <code>[[Environment]]</code> link is a reference,
  and a reference is reachability. There is no special "keep the closure
  alive" mechanism: the ordinary garbage collector cannot free an
  environment that a reachable function still points at.
</div>

<figure>
  <svg viewBox="0 0 680 380" class="dg" role="img" aria-label="After makeCounter returns, its stack frame is gone, but its environment holding count stays alive on the heap because the function stored in next points at it through its Environment link">
    <g class="rough">
      <rect class="box" x="20" y="290" width="190" height="56" rx="8" />
      <rect class="box dash" x="20" y="210" width="190" height="56" rx="8" />
      <rect class="boxy" x="290" y="290" width="370" height="56" rx="8" />
      <rect class="box" x="290" y="40" width="170" height="70" rx="8" />
      <rect class="boxg" x="290" y="170" width="300" height="64" rx="8" />
    </g>
    <text class="lbl" x="115" y="30" text-anchor="middle">Call stack</text>
    <text class="lbl" x="475" y="30" text-anchor="middle">Heap</text>
    <text class="lbl" x="115" y="323" text-anchor="middle">global code (running)</text>
    <text class="lbl" x="115" y="243" text-anchor="middle">makeCounter() frame</text>
    <text class="sm" x="115" y="200" text-anchor="middle">popped when it returned</text>
    <text class="lbl" x="475" y="315" text-anchor="middle">Global environment</text>
    <text class="sm" x="475" y="334" text-anchor="middle">makeCounter = function, next = function</text>
    <text class="lbl" x="375" y="70" text-anchor="middle">the arrow function</text>
    <text class="sm" x="375" y="92" text-anchor="middle">code + [[Environment]]</text>
    <text class="lbl" x="440" y="197" text-anchor="middle">makeCounter() environment</text>
    <text class="lbl gr" x="440" y="221" text-anchor="middle">count = 2</text>
    <path class="ln" d="M630,290 L630,75 L466,75" marker-end="url(#arrow)" />
    <text class="sm" x="622" y="150" text-anchor="end">next</text>
    <line class="lng" x1="375" y1="110" x2="375" y2="166" marker-end="url(#arrow)" />
    <text class="sm gr" x="383" y="145">[[Environment]]</text>
    <line class="ln dash" x1="420" y1="234" x2="420" y2="286" marker-end="url(#arrow)" />
    <text class="sm" x="428" y="266">outer reference</text>
  </svg>
  <figcaption>After <code>makeCounter()</code> returns, its frame is gone from the stack, but its environment stays on the heap: the global <code>next</code> reaches the function, and the function's <code>[[Environment]]</code> reaches <code>count</code>.</figcaption>
</figure>

<p>
  Follow the arrows from something the program can still use. The global
  environment is always reachable. It holds <code>next</code>, which
  points at the arrow function, whose <code>[[Environment]]</code> points
  at the environment holding <code>count</code>. Every link in that path
  is alive, so <code>count</code> is alive. Set <code>next = null</code>
  and the path breaks: the function and the environment become garbage
  together, and a later collection frees them.
</p>
<p class="sub">
  The specification does not talk about a stack or a heap at all; it only
  describes environments and references. "Frame on the stack, environment
  on the heap" is how engines implement it, and it is the picture that
  explains the behaviour.
</p>

<h3>What is captured: bindings, not values</h3>
<p>
  The link points at an environment, and an environment holds
  <b>bindings</b>, the named boxes from
  <a href="/notes/var-let-const">var, let and const</a>. So when a
  closure reads <code>count</code>, it follows its link and reads the
  box <em>as it is at that moment</em>. Nothing was copied when the
  function was created. Two consequences follow, and between them they
  explain almost every closure puzzle:
</p>
<ul>
  <li>A closure sees every later write to a captured variable, including writes made by other code.</li>
  <li>A write made through a closure is seen by everything else that shares the box.</li>
</ul>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let x = 1;
const read = () =&gt; x;
x = 2;
const first = read();
x = 3;
console.log(first, read());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 1</code></li>
    <li data-choice="b"><code>1 3</code></li>
    <li data-choice="c"><code>2 3</code></li>
    <li data-choice="d"><code>2 2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>read</code> holds the binding <code>x</code>, not the value 1
      it had when <code>read</code> was created. The first call happens
      after <code>x = 2</code>, so it returns 2, and <code>first</code>
      keeps that number. The second call reads the box again after
      <code>x = 3</code>. A snapshot model would print <code>1 1</code>.
    </p>
  </div>
</div>

<p>
  The clearest proof that nothing is copied is two functions born in the
  same call. They link to the same environment, so they share every box
  in it:
</p>
<div class="try">
  <pre><code>function makeBox() {
  let value = "first";
  return {
    read: () =&gt; value,
    write: (v) =&gt; { value = v; },
  };
}

const box = makeBox();
console.log(box.read());     <span class="c">// first</span>
box.write("second");
console.log(box.read());     <span class="c">// second: a copy would still say first</span></code></pre>
</div>
<p class="sub">
  <code>read</code> and <code>write</code> are two different function
  objects with one <code>[[Environment]]</code> between them. If closures
  copied values, <code>write</code> would change its own copy and
  <code>read</code> would never see it.
</p>
<p>
  Here is the same shape with a bank balance. Both methods point at one
  environment, and nothing outside can reach <code>balance</code> except
  through them:
</p>

<div data-play="closure-private-state"></div>

<h4>Born together, or born apart</h4>
<p>
  Sharing follows the call, not the source code. Functions created during
  the <em>same</em> call share an environment; the same function
  expression evaluated in two different calls produces two functions with
  two separate environments.
</p>
<pre><code>function makeCounter() {
  let count = 0;
  return () =&gt; ++count;
}

const a = makeCounter();
const b = makeCounter();
a(); a(); a();
b();
console.log("a:", a(), "b:", b());   <span class="c">// a: 4 b: 2</span></code></pre>

<h4>Dry run: two counters from one factory</h4>
<table>
  <tr><th>Step</th><th>What runs</th><th>Environment touched</th><th><code>count</code> before</th><th><code>count</code> after</th></tr>
  <tr><td>1</td><td><code>a = makeCounter()</code></td><td>E1 created, <code>a</code> linked to it</td><td>none</td><td>0 in E1</td></tr>
  <tr><td>2</td><td><code>b = makeCounter()</code></td><td>E2 created, <code>b</code> linked to it</td><td>none</td><td>0 in E2</td></tr>
  <tr><td>3</td><td><code>a()</code> three times</td><td>E1</td><td>0</td><td>3</td></tr>
  <tr><td>4</td><td><code>b()</code></td><td>E2</td><td>0</td><td>1</td></tr>
  <tr><td>5</td><td><code>a()</code> inside the log</td><td>E1</td><td>3</td><td>4</td></tr>
  <tr><td>6</td><td><code>b()</code> inside the log</td><td>E2</td><td>1</td><td>2</td></tr>
  <tr><td>7</td><td>the log prints</td><td>none</td><td colspan="2"><code>a: 4 b: 2</code></td></tr>
</table>
<p class="sub">
  Two calls, two environments, two boxes that never meet. Both
  environments stay alive after their calls return because
  <code>a</code> and <code>b</code> still point at them. Step through the
  same idea and compare the two kept frames:
</p>

<div data-play="closure-two-counters"></div>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function make() {
  let n = 0;
  return { inc: () =&gt; ++n, get: () =&gt; n };
}

const p = make();
const q = make();
p.inc();
p.inc();
q.inc();
const { get } = p;
console.log(get(), q.get());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3 3</code></li>
    <li data-choice="b"><code>2 1</code></li>
    <li data-choice="c"><code>2 3</code></li>
    <li data-choice="d"><code>TypeError</code>: get lost its object</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>p</code>'s two methods were born in one call and share one
      <code>n</code>, which reaches 2. <code>q</code>'s methods were born
      in a second call with its own <code>n</code>, which reaches 1.
      Pulling <code>get</code> off the object changes nothing: it never
      used <code>this</code>, so it does not care how it is called. Its
      data comes through its <code>[[Environment]]</code>, which travels
      with the function wherever it goes.
    </p>
  </div>
</div>

<h4>Closures nest, and so do their links</h4>
<p>
  A closure created inside another closure links to the inner call's
  environment, which links to the outer call's, and so on. Each level
  keeps exactly one environment per call:
</p>
<pre><code>const add = (a) =&gt; (b) =&gt; (c) =&gt; a + b + c;
const add1 = add(1);          <span class="c">// environment {a: 1}</span>
const add1and2 = add1(2);     <span class="c">// environment {b: 2}, outer link to {a: 1}</span>
add1and2(3);                  <span class="c">// 6: c is local, b is one hop out, a is two hops out</span>
add1(10)(20);                 <span class="c">// 31: a new {b: 10}, sharing the same {a: 1}</span></code></pre>
<p>
  Arrow functions also find <code>this</code> and <code>arguments</code>
  this way. An arrow has neither of its own, so, as
  <a href="/notes/this-keyword">the this chapter</a> showed, it reads the
  ones in the environment it was born in. That is a closure too. One odd
  edge case closes the list: a function made with
  <code>new Function("return x")</code> is always linked to the global
  environment, wherever the call to <code>new Function</code> is written,
  so it cannot see any local variables at all.
</p>

<h3>Private state and the module pattern</h3>
<p>
  If the only code that can name a binding is the code written inside
  the call that made it, then that binding is private in a stronger sense
  than any naming convention. Nothing outside can read it, list it or
  change it: not <code>Object.keys</code>, not
  <code>JSON.stringify</code>, not any other code in your program. (The
  DevTools debugger can show it to you, but your program cannot reach
  it.) The only way in is through the functions you chose to return.
</p>
<pre><code>function createAccount(startingBalance) {
  let balance = startingBalance;              <span class="c">// no property holds this</span>
  return {
    deposit(amount) {
      if (amount &lt;= 0) throw new RangeError("deposit must be positive");
      balance += amount;
      return balance;
    },
    getBalance: () =&gt; balance,
  };
}

const acct = createAccount(100);
acct.deposit(50);       <span class="c">// 150</span>
acct.balance;           <span class="c">// undefined: there is no way in</span>
acct.balance = 1e9;     <span class="c">// adds a useless property; the real balance is untouched</span></code></pre>
<p>
  The privacy is useful because it lets the functions enforce rules. Every
  change to <code>balance</code> goes through <code>deposit</code>, so
  the check for a positive amount cannot be skipped. Classes gained an
  equally strong mechanism in ES2022, <code>#private</code> fields, which
  is the better choice inside a class. A closure needs no syntax at all
  and works on any function.
</p>

<h4>The leak in private state</h4>
<p>
  Privacy covers the <em>binding</em>, not the value inside it. If the
  binding holds an object or array and a function hands that object out,
  the caller now holds a reference to the very same object and can
  change it behind your back:
</p>
<div class="try">
  <pre><code>function makeStack() {
  const items = [];
  return {
    push: (x) =&gt; { items.push(x); },
    size: () =&gt; items.length,
    all: () =&gt; items,              <span class="c">// hands out the private array itself</span>
  };
}

const s = makeStack();
s.push(1);
s.push(2);
s.all().length = 0;                <span class="c">// outside code empties the "private" array</span>
console.log(s.size());             <span class="c">// 0</span></code></pre>
</div>
<p class="sub">
  The fix is to hand out a copy, <code>items.slice()</code>, or a frozen
  copy, never the array itself. The exercise <b>A stack whose items
  cannot leak</b> asks you to build this properly.
</p>

<h4>The module pattern, then and now</h4>
<p>
  Before JavaScript had modules, a whole file was wrapped in one
  function that ran immediately, an IIFE (you met it in
  <a href="/notes/scope">Scope</a>). Its locals were private, and it
  returned an object holding only the public functions. Those functions
  were closures over the IIFE's single environment:
</p>
<pre><code>const settings = (function () {
  const values = new Map();                 <span class="c">// private to the module</span>
  function set(key, value) { values.set(key, value); }
  function get(key) { return values.get(key); }
  return { set, get };                      <span class="c">// the public interface</span>
})();</code></pre>
<p>
  An ES module does the same job without the wrapper. A module's top
  level is one environment, created once however many files import it,
  and every exported function closes over it. A <code>let</code> at the
  top of a module that is not exported is exactly as private as
  <code>values</code> above, and every importer shares the one copy. That
  sharing is why a module is a natural home for a single cache or a
  single connection, and why such state survives between tests unless
  you reset it.
</p>

<h3>Factories: functions that build functions</h3>
<p>
  A factory is a function whose job is to return another function (or an
  object of functions) configured by its arguments. The arguments are
  bindings of the factory's call, so the returned function keeps them:
</p>
<pre><code>function multiplierOf(factor) {
  return (n) =&gt; n * factor;
}
const double = multiplierOf(2);
const triple = multiplierOf(3);
double(5);    <span class="c">// 10</span>
triple(5);    <span class="c">// 15</span>

function makeLogger(prefix, { quiet = false } = {}) {
  return (message) =&gt; { if (!quiet) console.log("[" + prefix + "] " + message); };
}
const logDb = makeLogger("db");
logDb("connected");     <span class="c">// [db] connected</span></code></pre>
<p>
  Configuration is decided once, when the factory runs, and every later
  call is short. This is the same idea as a class constructor storing
  options on <code>this</code>, and the two styles trade off in a
  predictable way:
</p>
<table>
  <tr><th></th><th>Factory returning closures</th><th>Class with methods</th></tr>
  <tr><td>Privacy</td><td>Real, by default, with no syntax</td><td>Real with <code>#private</code> fields</td></tr>
  <tr><td>Detached methods</td><td>Work: no <code>this</code> to lose</td><td>Lose <code>this</code> unless bound or written as arrow fields</td></tr>
  <tr><td>Memory per object</td><td>One new function object per method, per object</td><td>Methods are shared on the prototype; one copy for all objects</td></tr>
  <tr><td>Type checks</td><td>No <code>instanceof</code></td><td><code>instanceof</code> works</td></tr>
</table>
<p class="sub">
  The memory row is the one that matters at scale. A factory with 5
  methods called 100,000 times creates 500,000 function objects; a class
  creates 5. For a handful of objects the difference is invisible. For a
  hot path that creates many objects, prefer a class.
</p>

<h3>Memoization and once</h3>
<p>
  Some closures exist to remember work. The captured variable is a cache
  that only the returned function can see.
</p>
<div class="try">
  <pre><code>function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}

let calls = 0;
const slowSquare = memoize((n) =&gt; { calls++; return n * n; });
slowSquare(5);
slowSquare(5);
slowSquare(6);
console.log("real calls:", calls);   <span class="c">// real calls: 2</span></code></pre>
</div>
<p>
  The underlying function runs once per distinct key. A
  <code>Map</code> lookup takes O(1) time on average, but building the key
  costs O(k), where k is the size of the arguments once turned into text,
  so memoizing only pays when <code>fn</code> costs much more than
  stringifying its input. Three limits come with this version:
</p>
<ul>
  <li>
    <b>The cache never shrinks.</b> It lives as long as the memoized
    function does, so memory grows by one entry per distinct input:
    O(d) for d distinct inputs. For unbounded input, cap the size and
    evict the oldest entry, or key a <code>WeakMap</code> by an object
    argument so entries die with their objects.
  </li>
  <li>
    <b>The key can lie.</b> <code>JSON.stringify([NaN])</code> and
    <code>JSON.stringify([null])</code> are both <code>"[null]"</code>, so
    those two inputs share an entry. Functions and <code>undefined</code>
    inside objects disappear, and <code>{a: 1, b: 2}</code> and
    <code>{b: 2, a: 1}</code> give different keys.
  </li>
  <li>
    <b>It only suits pure functions.</b> If <code>fn</code> reads
    something that changes, the cache returns yesterday's answer.
  </li>
</ul>

<h4>once: a flag and a result</h4>
<p>
  <code>once(fn)</code> is memoization with a single entry: the first
  call runs <code>fn</code>, every later call returns what that first
  call produced. The closure needs two bindings, a flag and the saved
  result.
</p>
<div class="try">
  <pre><code>function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;                 <span class="c">// set first, so a throw is not retried</span>
      result = fn.apply(this, args);
      fn = null;                     <span class="c">// let the original be collected</span>
    }
    return result;
  };
}

let inits = 0;
const init = once(() =&gt; { inits++; return undefined; });
init();
init();
init();
console.log("actual inits:", inits);   <span class="c">// actual inits: 1</span></code></pre>
</div>
<p class="sub">
  Testing the flag, not <code>result === undefined</code>, is what makes
  this correct: <code>fn</code> here really returns
  <code>undefined</code>, and a result-based check would run it three
  times. Setting <code>fn = null</code> works because <code>fn</code> is
  a parameter, which is just another binding in the closure's
  environment, so the wrapper can drop its reference to a large function
  once it is no longer needed.
</p>

<div data-play="closure-once"></div>

<h3>Partial application</h3>
<p>
  Partial application fixes some of a function's arguments now and
  leaves the rest for later. The fixed arguments are a binding of the
  call that did the fixing, so a closure is the natural way to hold
  them:
</p>
<div class="try">
  <pre><code>function partial(fn, ...preset) {
  return function (...later) {
    return fn.apply(this, [...preset, ...later]);
  };
}

const greet = (greeting, name, mark) =&gt; greeting + ", " + name + mark;
const hello = partial(greet, "Hello");
const helloAna = partial(greet, "Hello", "Ana");

console.log(hello("Raj", "!"));      <span class="c">// Hello, Raj!</span>
console.log(helloAna("?"));          <span class="c">// Hello, Ana?</span>
console.log(helloAna("."));          <span class="c">// Hello, Ana.</span></code></pre>
</div>
<p>
  Two details are easy to get wrong. First, build a new array on every
  call, <code>[...preset, ...later]</code>; pushing into
  <code>preset</code> would make each call see the arguments of every call
  before it, because <code>preset</code> is one shared binding. Second,
  the returned function is a function expression, not an arrow, so it
  has its own <code>this</code> to pass along.
</p>
<p>
  The built-in <code>fn.bind(thisArg, ...preset)</code> from
  <a href="/notes/this-keyword">the this chapter</a> is partial
  application with <code>this</code> fixed as well. <b>Currying</b> is a
  related but different idea: it turns <code>f(a, b, c)</code> into
  <code>f(a)(b)(c)</code>, one argument per call, like the
  <code>add</code> example above. Both are closures holding the arguments
  supplied so far.
</p>

<h3>Stale closures</h3>
<p>
  A closure reads the box it is linked to. Usually that box keeps
  changing and the closure sees the changes. But if each run of some code
  makes a <em>fresh</em> <code>const</code> and a function born in that
  run is kept around, the function is linked to a box nobody will ever
  write again. It reads correctly; it is reading the wrong box. That is a
  <b>stale closure</b>, and it is the most common closure bug in UI code.
</p>
<p>
  You do not need a framework to see it. Picture a UI library that calls
  your <code>render</code> function every time the state changes. Each
  call is a new environment with its own <code>const</code> holding that
  moment's state, and each call builds new event handlers born in that
  environment. A handler from render 1 sees render 1's value forever:
</p>

<div data-play="closure-stale-render"></div>

<p>
  Handlers rebuilt on every render are fine, because the library swaps
  in the new ones. The bug appears when a handler is <b>registered
  once</b>, by a timer or an event listener set up on the first render,
  and never replaced:
</p>
<div class="try">
  <pre><code>let count = 0;
function render() {
  const seen = count;              <span class="c">// a fresh const per render, like hook state</span>
  return {
    staleTick: () =&gt; { count = seen + 1; },     <span class="c">// uses this render's value</span>
    freshTick: () =&gt; { count = count + 1; },    <span class="c">// reads the live binding</span>
  };
}

const first = render();            <span class="c">// the timer is set up once, with this render's handler</span>
for (let t = 0; t &lt; 3; t++) setTimeout(first.staleTick, 0);
await new Promise((r) =&gt; setTimeout(r, 20));
console.log("stale:", count);      <span class="c">// stale: 1, not 3</span>

count = 0;
const again = render();
for (let t = 0; t &lt; 3; t++) setTimeout(again.freshTick, 0);
await new Promise((r) =&gt; setTimeout(r, 20));
console.log("fresh:", count);      <span class="c">// fresh: 3</span></code></pre>
</div>
<p>
  Every <code>staleTick</code> computes <code>0 + 1</code>, because
  <code>seen</code> is the render-1 box and it holds 0 for good. In a
  React component this is the interval set up in an effect with an empty
  dependency list that keeps logging the first value of some state. The
  library is a detail; the cause is a closure linked to an environment
  that is no longer the current one.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let state = 0;
const setState = (next) =&gt; {
  state = typeof next === "function" ? next(state) : next;
};

function handleClick() {
  const count = state;          <span class="c">// this render's value</span>
  setState(count + 1);
  setState(count + 1);
  setState((c) =&gt; c + 1);
}

handleClick();
console.log(state);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3</code></li>
    <li data-choice="b"><code>1</code></li>
    <li data-choice="c"><code>2</code></li>
    <li data-choice="d"><code>4</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>count</code> is a <code>const</code> read once, at 0. Both
      <code>setState(count + 1)</code> lines compute
      <code>0 + 1</code> and set 1: the second one does not see the first
      one's update, because it reads the frozen <code>count</code>, not
      <code>state</code>. The updater function is different: it asks
      <code>setState</code> to pass in the current value, 1, and returns
      2. This is exactly why state libraries offer an updater form.
    </p>
  </div>
</div>

<p>Three fixes, each attacking the cause from a different side:</p>
<ol>
  <li>
    <b>Read at call time, not at birth.</b> Point the long-lived
    function at a box that is updated, such as an object property
    (<code>latest.current</code>) or a live variable, instead of a
    per-render <code>const</code>.
  </li>
  <li>
    <b>Let the owner supply the value.</b> An updater function,
    <code>setState((c) =&gt; c + 1)</code>, receives the current state as
    an argument, so it never needs to capture it.
  </li>
  <li>
    <b>Re-register when the value changes.</b> Remove the old handler and
    add the one born in the newest render. Dependency lists in UI
    libraries automate exactly this.
  </li>
</ol>
<p class="sub">
  The exercise <b>A handler you register once that never goes stale</b>
  builds fix 1 as a reusable helper: one stable function, registered
  once, that always runs the newest version.
</p>

<h3>The var loop, seen from the closure side</h3>
<p>
  <a href="/notes/var-let-const">var, let and const</a> traces this loop
  step by step; from the closure side it is one sentence: the closures
  are identical in both loops, and what differs is how many environments
  exist for them to link to (one with <code>var</code>, one per pass with
  <code>let</code>).
</p>

<div data-play="closure-loop-var"></div>

<h3>Memory: what a closure keeps alive</h3>
<p>
  Read literally, the specification makes a closure expensive: the
  <code>[[Environment]]</code> link points at a whole environment record,
  which links to its outer one, all the way to the global. If engines
  kept all of that, every callback would hold every local of every
  enclosing call, used or not.
</p>
<p>
  In practice they do not. As <a href="/notes/scope">Scope</a> showed,
  the engine knows before a function runs which of its locals some inner
  function uses. V8, the engine in Chrome and Node.js, puts only those in
  a <b>context</b>, the small heap object that closures link to; the rest
  live in the call's registers and are dropped when the call returns. So
  a 10 MB array that no inner function mentions becomes garbage as soon
  as the call returns, even while a closure from the same call lives on.
  Nothing can name that array any more, so dropping it changes nothing
  the program relies on.
</p>

<h4>The catch: one context per scope, shared</h4>
<p>
  V8 makes one context for each run of a scope, not one per closure, so
  every closure born during that run links to the same one. A variable
  kept for one closure is therefore kept by all of them:
</p>
<pre><code>function setup() {
  const big = new Array(1_000_000).fill("x");
  const small = 1;
  const report = () =&gt; big.length;     <span class="c">// mentions big, so big goes in the context</span>
  report();
  return () =&gt; small;                   <span class="c">// mentions only small...</span>
}
const keep = setup();   <span class="c">// ...but shares the context, so big stays alive while keep does</span></code></pre>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Two closures born in setup share one context object holding big and small. report is gone, but keep still links to the context, so big stays in memory">
    <g class="rough">
      <rect class="box dash" x="30" y="40" width="200" height="60" rx="8" />
      <rect class="box" x="30" y="190" width="200" height="60" rx="8" />
      <rect class="boxr" x="350" y="110" width="300" height="90" rx="8" />
    </g>
    <text class="lbl" x="130" y="68" text-anchor="middle">report</text>
    <text class="sm" x="130" y="88" text-anchor="middle">gone: nothing points at it</text>
    <text class="lbl" x="130" y="218" text-anchor="middle">keep</text>
    <text class="sm" x="130" y="238" text-anchor="middle">still reachable</text>
    <text class="lbl" x="500" y="140" text-anchor="middle">setup()'s context</text>
    <text class="lbl rd" x="500" y="165" text-anchor="middle">big = [1,000,000 items]</text>
    <text class="lbl" x="500" y="188" text-anchor="middle">small = 1</text>
    <line class="ln dash" x1="230" y1="70" x2="346" y2="135" marker-end="url(#arrow)" />
    <line class="ln" x1="230" y1="220" x2="346" y2="175" marker-end="url(#arrow)" />
    <text class="sm" x="340" y="280" text-anchor="middle">keep only reads small, but the context it links to also holds big</text>
  </svg>
  <figcaption>Closures born in one scope share one context. <code>report</code> put <code>big</code> in it; <code>keep</code> holds the context, so <code>big</code> cannot be freed.</figcaption>
</figure>
<p>
  This exact shape caused a well-known leak in a real framework, where a
  timer kept a chain of these shared contexts alive and memory grew on
  every tick. The fixes are mechanical: set <code>big = null</code> when
  you are done with it (it is a binding in the context, so clearing it
  frees the array), or move the code that needs <code>big</code> into a
  separate function so it gets its own scope. One more thing defeats the
  engine's analysis entirely: a direct <code>eval</code> in the function
  or in any closure inside it can name any variable, so the engine keeps
  all of them. (All three behaviours can be checked in Node 24 with
  <code>node --expose-gc</code> and a <code>WeakRef</code> to the array.)
</p>
<p class="sub">
  You can see what was kept. Put a <code>debugger</code> statement inside
  a returned function and open the Scope pane in DevTools: an entry
  labelled <code>Closure (setup)</code> lists the captured variables. A
  local that no closure mentions is not there.
  <a href="/notes/engine-memory">Engine &amp;
  memory</a> shows how to confirm a leak with heap snapshots.
</p>

<h4>Leaks through timers and listeners</h4>
<p>
  A closure only leaks if something long-lived keeps it reachable. The
  two usual suspects are the browser's timer list and an element's
  listener list. Both are reachable for as long as the page runs, so a
  callback registered there keeps its environment, and everything that
  environment holds, until you take it off:
</p>
<pre><code>function attach(button, hugeDataset) {
  button.addEventListener("click", () =&gt; {
    console.log("rows:", hugeDataset.length);   <span class="c">// keeps hugeDataset alive</span>
  });                                           <span class="c">// never removed</span>
}

const id = setInterval(() =&gt; refresh(panel), 1000);   <span class="c">// never cleared: panel lives forever</span></code></pre>
<ul>
  <li><b>Clear timers</b> with <code>clearInterval(id)</code> and <code>clearTimeout(id)</code> when the thing they serve goes away. An uncleared interval is a closure that never dies.</li>
  <li><b>Remove listeners with the same function</b> you added. An inline arrow cannot be removed later, because no other reference to it exists; keep it in a variable, or use the options below.</li>
  <li><b>Use an AbortSignal</b> to remove many listeners at once, or <code>{ once: true }</code> for a listener that should fire a single time.</li>
  <li><b>Capture only what you need.</b> Copy the one field into a local before creating the callback, <code>const rows = hugeDataset.length</code>, and close over <code>rows</code>. Closing over <code>hugeDataset</code> keeps the whole object.</li>
</ul>
<div class="try">
  <pre><code>const target = new EventTarget();
const controller = new AbortController();
const big = { rows: new Array(1000).fill(0) };
let heard = 0;

target.addEventListener("ping", () =&gt; { heard += big.rows.length; }, {
  signal: controller.signal,
});

target.dispatchEvent(new Event("ping"));
controller.abort();                        <span class="c">// the listener is removed, so its closure can be freed</span>
target.dispatchEvent(new Event("ping"));   <span class="c">// nobody hears this one</span>
console.log(heard);                        <span class="c">// 1000</span></code></pre>
</div>

<h3>What closures cost</h3>
<p>
  Closures are cheap enough that every callback in every program is one,
  but they are not free, and the costs are easy to locate:
</p>
<ul>
  <li>
    <b>Creating one</b> allocates a function object each time the
    function expression is evaluated. The compiled code is shared by
    every closure made from the same source, so the object is small, but
    a loop that creates a closure per item per frame creates garbage the
    collector has to clean up. If a scope has captured variables, the
    call also allocates its context.
  </li>
  <li>
    <b>Reading a captured variable</b> is a fixed couple of pointer hops
    worked out before the code runs, not a search by name, as
    <a href="/notes/scope">Scope</a> showed with V8's bytecode.
  </li>
  <li>
    <b>Memory</b> is whatever the context holds, for as long as any
    closure linked to it is reachable: O(captured data) per live context,
    not per closure.
  </li>
  <li>
    <b>Identity</b> is new on every evaluation. Two closures made from
    the same code are never <code>===</code>, which is why
    <code>removeEventListener</code> needs the original reference and why
    UI libraries see a "changed" handler on every render unless you keep
    the same one.
  </li>
</ul>
<p class="sub">
  The practical rule matches MDN's advice: do not create functions inside
  other functions when you do not need what a closure gives you, and for
  objects created in large numbers, put methods on a prototype (a class)
  instead of building them per object.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Expecting a snapshot.</b> A closure reads the variable when it runs, not when it was created.</li>
  <li><b>Sharing by accident.</b> Functions born in the same call share every variable of that call; calling the factory again gives the new functions variables of their own.</li>
  <li><b>Stale closures.</b> A function born in an earlier run keeps reading that run's <code>const</code>, which never changes again.</li>
  <li><b>Leaking private state.</b> Returning a captured object or array hands out the original, not a copy.</li>
  <li><b>The <code>var</code> loop.</b> Every callback links to the one environment holding the one <code>i</code>.</li>
  <li><b>Leaks through subscriptions.</b> A timer or listener that is never removed keeps its closure, and its closure keeps everything in its context, including variables kept for a sibling closure.</li>
  <li><b>Unbounded caches.</b> A memoized function's cache lives as long as the function does.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Closures are an interview favourite because a few lines of code test
  whether you know where variables live. These four come up constantly,
  usually in this order of difficulty.
</p>

<h4>1. What is a closure? Show one.</h4>
<p>
  <b>Model answer.</b> "A closure is a function together with the
  environment it was created in. Every function you write stores a
  reference to that environment when it is created, so it can use the variables there
  even after the outer function has returned. A counter shows it:
  <code>makeCounter</code> declares <code>let count = 0</code> and returns
  <code>() =&gt; ++count</code>. Each call to the returned function
  increments the same <code>count</code>, and a second
  <code>makeCounter()</code> call makes a separate one. It captures the
  variable, not its value, so it always sees the current contents."
</p>
<p>
  <b>Follow-up: is count copied into the function? Prove it.</b> "No,
  the function holds a reference to the environment, so it reads the
  binding when it runs. Proof: return two functions from one call,
  <code>read</code> returning <code>value</code> and <code>write</code>
  assigning it. After <code>write("second")</code>, <code>read()</code>
  returns <code>"second"</code>; with copies it would still see the old
  value."
</p>

<h4>2. What does this print, and how do you fix it?</h4>
<pre><code>for (var i = 0; i &lt; 3; i++) {
  setTimeout(() =&gt; console.log(i), 0);
}</code></pre>
<p>
  <b>Model answer.</b> "<code>3 3 3</code>. <code>var</code> is
  function-scoped, so there is one <code>i</code> for the whole loop, and
  all three callbacks close over that same binding. The callbacks run
  after the loop has finished, when <code>i</code> is 3. Changing
  <code>var</code> to <code>let</code> prints <code>0 1 2</code>, because
  a <code>let</code> loop creates a fresh binding for each iteration, and
  each callback closes over its own."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying the callbacks "capture <code>i</code> when it is 3" or that
  <code>setTimeout(..., 0)</code> "runs too late to see the right value"
  is half right and sounds unsure. The precise answer is that there is
  only one binding, and closures read bindings when they run. The timing
  only decides <em>which</em> value that one binding holds by then.
</div>
<p>
  <b>Follow-up: fix it without let.</b> "Give each callback its own
  scope. An IIFE per iteration does it:
  <code>(function (j) { setTimeout(() =&gt; console.log(j), 0); })(i)</code>,
  because each call creates an environment with its own <code>j</code>.
  Or skip the closure entirely: <code>setTimeout(console.log, 0, i)</code>
  passes the current value of <code>i</code> as an argument when the timer is
  scheduled, so nothing needs to be captured."
</p>

<h4>3. Implement once</h4>
<p>
  <b>Model answer.</b> Write the <code>once</code> from the section
  above, then say: "The closure holds two variables, a
  <code>called</code> flag and the saved <code>result</code>. The first
  call sets the flag, runs <code>fn</code> and saves what it returns;
  every later call skips straight to returning <code>result</code>. I
  test the flag, not the result, because a function that returns
  <code>undefined</code> would otherwise run every time, and I set the
  flag before calling <code>fn</code> so a throw is not retried."
</p>
<p>
  <b>Follow-up: what about this, and memory?</b> "I return a function
  expression and call <code>fn.apply(this, args)</code>, so
  <code>once</code> works on a method. An arrow would lose the caller's
  <code>this</code>. For memory, I set <code>fn = null</code> after the
  first call: the wrapper never needs it again, and dropping the
  reference lets the original function, and anything its own closure
  holds, be collected."
</p>

<h4>4. Implement debounce</h4>
<p>
  <b>Model answer.</b> "Debounce delays a call until the calls stop for
  <code>wait</code> milliseconds. The closure holds one timer ID. Each
  call cancels the pending timer and starts a new one, so only the last
  call in a burst runs."
</p>
<div class="try">
  <pre><code>function debounce(fn, wait) {
  let timer;                               <span class="c">// private to the returned function</span>
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() =&gt; fn.apply(this, args), wait);
  };
}

const saved = [];
const save = debounce((text) =&gt; saved.push(text), 20);
save("h");
save("he");
save("hel");                               <span class="c">// only this one survives the burst</span>
await new Promise((r) =&gt; setTimeout(r, 50));
save("help");
await new Promise((r) =&gt; setTimeout(r, 50));
console.log(saved);                        <span class="c">// ["hel","help"]</span></code></pre>
</div>
<p>
  <b>Follow-up: add cancel, and say how throttle differs.</b> "I attach a
  <code>cancel</code> method to the returned function that calls
  <code>clearTimeout(timer)</code>; it is a second closure born in the
  same call, so it shares <code>timer</code>. That also matters for
  memory: cancelling on teardown stops a pending callback from keeping
  its arguments alive. Throttle is different: it runs at most once per
  interval, usually the first call at once and then again each time the
  interval passes, so it fires regularly during a long burst, while
  debounce fires once after it."
</p>

<p><b>How to recognise a closure question in the wild:</b></p>
<ul>
  <li>A function that returns a function, or an object of functions, and keeps using a local of the outer call.</li>
  <li>A loop that schedules callbacks with <code>setTimeout</code> or pushes functions into an array.</li>
  <li>"Implement <code>once</code>, <code>memoize</code>, <code>debounce</code>, <code>throttle</code> or a counter with no global variable."</li>
  <li>A timer or listener that keeps showing an old value: a stale closure.</li>
  <li>Memory that grows while a page stays open, with callbacks or listeners in the heap snapshot.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A function keeps a
  link to the environment it was created in. When the function outlives
  the call, that environment stays alive because the function still
  references it. It holds the variables, not copies of their values, so
  the function always sees their current contents, and functions created
  in the same call share them."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Derive what a closure is from three facts: functions are values, lookup is lexical, and every call builds a fresh environment.</li>
    <li>Explain why <code>count</code> survives after <code>makeCounter</code> returns, in terms of what is reachable.</li>
    <li>Show with code that a closure captures a binding, not a value, and that two functions from the same call share it.</li>
    <li>Build private state, a factory, <code>memoize</code>, <code>once</code> and <code>partial</code>, and name one limit of each.</li>
    <li>Explain a stale closure without mentioning a framework, and give three fixes.</li>
    <li>Say what V8 keeps for a closure in practice, and why one closure can keep alive a variable only its sibling used.</li>
    <li>Name two ways closures leak through subscriptions, and the fix for each.</li>
    <li>Write <code>debounce</code> from memory and explain how it differs from <code>throttle</code>.</li>
  </ul>
</div>`,
};
