import type { Chapter } from "../types";

export const executionContext: Chapter = {
  id: "execution-context",
  num: "B2",
  title: "Execution context",
  short: "Execution context",
  levels: ["beginner"],
  prerequisites: ["setup-mental-model"],
  practice: ["ex-hoist-snapshot", "ex-two-phase-run", "ex-call-setup", "ex-scope-lookup"],
  ready: true,
  subtitle: "What JavaScript does with your code before it runs a single line of it.",
  body: `<h3>Your code is read twice</h3>
<p>
  Imagine an engine that reads your file one line at a time and runs
  each line as it reaches it. It is the obvious design, and four small
  facts about JavaScript prove it is not the one you have.
</p>
<ul>
  <li>
    A function declared on line 40 can be called on line 1.
  </li>
  <li>
    A <code>var</code> read before its line gives <code>undefined</code>,
    not "no such variable". The name was already there.
  </li>
  <li>
    A duplicate <code>let</code> on the last line of a file stops the
    <em>first</em> line from running.
  </li>
  <li>
    Inside a function, reading a name that has a <code>let</code> further
    down throws, even when a variable with the same name exists outside
    and would have been perfectly readable.
  </li>
</ul>
<p>
  You met the third one in the first chapter; run it again:
</p>
<div class="try">
  <pre><code>console.log("line 1 ran");
let total = 1;
let total = 2;     <span class="c">// the same name declared twice</span></code></pre>
</div>
<p class="sub">
  You get a <code>SyntaxError</code> and <code>line 1 ran</code> never
  appears: the engine read the whole code and rejected it before running
  any of it. A line-by-line engine would have printed first.
</p>

<h4>Why a language would be built this way</h4>
<p>
  Two problems explain why JavaScript reads first and runs second. The
  first is functions that call each other, in a file written top-down:
  the main code first, the helpers below it. <code>isEven</code> calls
  <code>isOdd</code>, <code>isOdd</code> calls <code>isEven</code>, and
  the line that uses them comes before both. A line-by-line engine would
  reach that call before either function existed. Set up every function
  declaration before any line runs, and the order stops mattering:
</p>
<div class="try">
  <pre><code>console.log(isEven(10), isOdd(7));   <span class="c">// both are used before either is written</span>

function isEven(n) { return n === 0 ? true : isOdd(n - 1); }
function isOdd(n) { return n === 0 ? false : isEven(n - 1); }</code></pre>
</div>
<p>
  The second is deciding what a name means. Take
  <code>console.log(x)</code> inside a function that declares its own
  <code>x</code> two lines later, while another <code>x</code> exists
  outside. A line-by-line engine would say "the outer one until the
  inner line runs, then the inner one", so the same word at the same
  spot would mean two different variables depending on timing.
  JavaScript refuses that: a name declared anywhere in a scope belongs
  to that scope from its first line to its last. To apply the rule, the
  engine must know every declaration before it runs the first line.
</p>
<p>
  Both problems have one fix: look at the whole scope first, then run
  it. So every piece of code goes through two phases, in this order:
</p>
<ul>
  <li>
    <b>Creation phase.</b> Find every declaration in the scope, create
    each name, and give it a starting state. No line runs and no
    <code>=</code> you wrote is evaluated. The specification calls this step <em>declaration
    instantiation</em>; tutorials call it the creation phase.
  </li>
  <li>
    <b>Execution phase.</b> Run the statements from the top. Every
    <code>=</code> in them happens here, in order.
  </li>
</ul>
<p>
  This happens per scope, at the moment the scope is entered: when a
  script or module starts, at the start of every function call, and
  (for <code>let</code>, <code>const</code> and <code>class</code>) each
  time a block is entered. Every confusing result in this area is a fact
  about phase one. Step through it:
</p>

<div class="demo">
  <div class="demo__bar">The two phases, one step at a time</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="ec-code"></div>
        <div class="loop-bar"><i id="ec-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="ec-prev" type="button">&larr; Back</button>
          <button class="btn" id="ec-next" type="button">Next step &rarr;</button>
          <button class="btn" id="ec-play" type="button">Play</button>
          <button class="btn btn--ghost" id="ec-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Phase</div>
          <div id="ec-p-phase"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Memory: this scope's names</div>
          <div id="ec-p-mem"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Console</div>
          <div id="ec-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="ec-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "ec";
  var CODE = [
    "var a = 1;",
    "let b = 2;",
    "function f() { return 3; }",
    "var g = function () { return 4; };",
    "console.log(a, b, f(), g());"
  ];
  var STEPS = [
    {"line":null,"panels":{"phase":["not started"],"mem":[],"out":[]},"note":"Five lines. JS will look at all five before running any of them."},
    {"line":null,"panels":{"phase":["CREATION"],"mem":[],"out":[]},"note":"Creation phase begins. No line is executing: JS is only collecting names."},
    {"line":1,"panels":{"phase":["CREATION"],"mem":["a = undefined"],"out":[]},"note":"Line 1 declares a with var. The name is created AND pre-filled with undefined. The = 1 part is ignored for now."},
    {"line":2,"panels":{"phase":["CREATION"],"mem":["a = undefined","b = <TDZ>"],"out":[]},"note":"Line 2 declares b with let. The name is created but deliberately left uninitialised. Until line 2 runs, b is in its Temporal Dead Zone."},
    {"line":3,"panels":{"phase":["CREATION"],"mem":["a = undefined","b = <TDZ>","f = fn(){...}"],"out":[]},"note":"A function DECLARATION is different: the function object is created and stored right now. That is why you can call f() above the line that defines it."},
    {"line":4,"panels":{"phase":["CREATION"],"mem":["a = undefined","b = <TDZ>","f = fn(){...}","g = undefined"],"out":[]},"note":"g is a function EXPRESSION assigned to a var. JS only sees var g, so g is undefined, not a function. Calling g() up here would be a TypeError."},
    {"line":null,"panels":{"phase":["CREATION done"],"mem":["a = undefined","b = <TDZ>","f = fn(){...}","g = undefined"],"out":[]},"note":"Memory is built. THIS is the state your code actually starts in, before line 1 has run. (The real engine handles each kind of declaration as a group rather than line by line, but this end state is the same.)"},
    {"line":null,"panels":{"phase":["EXECUTION"],"mem":["a = undefined","b = <TDZ>","f = fn(){...}","g = undefined"],"out":[]},"note":"Now back to the top, running statements in order."},
    {"line":1,"panels":{"phase":["EXECUTION"],"mem":["a = 1","b = <TDZ>","f = fn(){...}","g = undefined"],"out":[]},"note":"Line 1 runs the assignment. a stops being undefined."},
    {"line":2,"panels":{"phase":["EXECUTION"],"mem":["a = 1","b = 2","f = fn(){...}","g = undefined"],"out":[]},"note":"b is initialised. Its Temporal Dead Zone ends exactly here, not a line earlier."},
    {"line":3,"panels":{"phase":["EXECUTION"],"mem":["a = 1","b = 2","f = fn(){...}","g = undefined"],"out":[]},"note":"Nothing happens on line 3. The function was already stored during creation."},
    {"line":4,"panels":{"phase":["EXECUTION"],"mem":["a = 1","b = 2","f = fn(){...}","g = fn(){...}"],"out":[]},"note":"NOW g holds a function. One line later than most people assume."},
    {"line":5,"panels":{"phase":["EXECUTION"],"mem":["a = 1","b = 2","f = fn(){...}","g = fn(){...}"],"out":["1 2 3 4"]},"note":"Everything is in place, so the log works. Move any of these calls above their line and the memory at the end of creation tells you exactly what you would get."}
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
    }, 1200);
  });
  render();
})();
</script>

<h3>What a context actually holds</h3>
<p>
  The bundle the engine builds to run one piece of code is an
  <b>execution context</b>. The specification calls it "a specification
  device that is used to track the runtime evaluation of code", and
  "purely a specification mechanism" your program can never observe. It
  is a model: engines may store things however they like, as long as
  your code cannot tell. Four things matter in a context:
</p>

<figure>
  <svg
    viewBox="0 0 720 384"
    class="dg"
    role="img"
    aria-label="An execution context box containing four parts: the environment, which is memory holding every name declared in the scope; an outer reference, fixed by where the function was written; a this binding, set by how the function was called, which arrow functions do not have; and the position in the code"
  >
    <g class="rough">
      <rect class="boxy" x="26" y="26" width="430" height="318" rx="10" />
      <rect class="box" x="50" y="74" width="380" height="96" rx="8" />
      <rect class="box" x="50" y="182" width="380" height="42" rx="8" />
      <rect class="box" x="50" y="236" width="380" height="42" rx="8" />
      <rect class="box" x="50" y="290" width="380" height="42" rx="8" />
      <rect class="boxg" x="500" y="140" width="208" height="82" rx="10" />
      <rect class="boxg" x="500" y="236" width="208" height="82" rx="10" />
    </g>
    <text class="lbl" x="44" y="56" style="font-size: 19px">EXECUTION CONTEXT</text>
    <text class="lbl" x="66" y="98">1 · Environment (the memory)</text>
    <text class="sm" x="66" y="122">every name declared in this scope,</text>
    <text class="sm" x="66" y="142">and what it currently holds</text>
    <text class="sm" x="66" y="162">a = 1 · b = &lt;TDZ&gt; · f = fn</text>
    <text class="lbl" x="66" y="209">2 · Outer reference &rarr; the scope chain</text>
    <text class="lbl" x="66" y="263">3 · this</text>
    <text class="lbl" x="66" y="317">4 · Position in the code</text>
    <path class="ln" d="M434 203 L496 186" marker-end="url(#arrow)" />
    <path class="ln" d="M434 257 L496 272" marker-end="url(#arrow)" />
    <text class="lbl" x="514" y="166">Where it was WRITTEN</text>
    <text class="sm" x="514" y="190">fixed when the function</text>
    <text class="sm" x="514" y="208">object is created</text>
    <text class="lbl" x="514" y="262">How it was CALLED</text>
    <text class="sm" x="514" y="286">arrows have none and</text>
    <text class="sm" x="514" y="304">look outward for it</text>
    <text class="sm" x="26" y="372">One per script or module as it starts, plus a fresh one for every function CALL.</text>
  </svg>
  <figcaption>
    A context is one run of some code: its own memory, a link to the
    memory around the place the code was written, a <code>this</code>,
    and a bookmark for the current line.
  </figcaption>
</figure>

<p>
  <b>The environment</b> is the memory: one entry per declared name,
  holding its current value or marked as not initialised yet. The spec
  calls it an <em>environment record</em>. Each entry is a
  <b>binding</b>, a name tied to a box that can hold a value.
</p>
<p>
  <b>The outer reference</b> links this environment to the one around
  it. When a line uses a name that is not in the local memory, the
  engine follows the link outward and looks again. For a function, the
  link is fixed when the function object is <em>created</em>: the
  function remembers the environment it was created in, and every call
  starts with a fresh environment whose outer reference points there.
  You can read it off the source, without knowing who will call.
</p>
<p>
  <b>this</b> is the opposite. For an ordinary function it is filled in
  on every call, from the shape of that call: <code>user.greet()</code>
  gives <code>user</code>, a bare <code>greet()</code> in strict code
  gives <code>undefined</code>. An arrow function has no
  <code>this</code> of its own. The spec makes that easy to picture: it
  stores <code>this</code> on the environment, and to find it, walks
  outward through the outer references until an environment has one.
  An arrow's never does, so the walk continues to the function around
  it, exactly like a variable lookup. The full rules are in
  <a href="/notes/this-keyword">the this chapter</a>.
</p>
<p>
  <b>The position</b> is the bookmark: which line is running, so a
  paused function can resume. Mixing up the first two arrows in the
  figure is the classic mistake: where a function was written fixes
  what names it can see; how it was called fixes its <code>this</code>.
</p>

<h4>Which contexts exist</h4>
<p>
  A <b>script</b> gets a context when it starts; that is the one the
  demo walked through, usually called the global context. A
  <b>module</b> gets one too. And every <b>function call</b> gets a
  brand-new context: not one per function, one per call.
</p>
<p>
  All classic scripts on a page share one global environment, but each
  runs its own creation phase when the browser reaches it, so while the
  first script runs, a <code>let</code> from a later script does not
  exist yet. A module keeps its top-level names in its own environment,
  whose outer reference is the global one, so other files see only what
  it exports.
</p>
<p>
  The top-level <code>this</code> depends on how the file was loaded:
  <code>window</code> in a classic <code>&lt;script&gt;</code>,
  <code>undefined</code> in an ES module, <code>module.exports</code> in
  a CommonJS file in Node. The code boxes on this site wrap your code in
  a block inside a strict function, so there it is
  <code>undefined</code>, and a top-level <code>var</code> creates no
  global property. When you mean
  the global object, write <code>globalThis</code>.
</p>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A context is not the
  function. It is one <em>run</em> of the function."
</div>

<h3>Hoisting is not code moving upwards</h3>
<p>
  The usual explanation of hoisting is that "declarations get moved to
  the top of the file". It predicts a lone <code>var</code> or function
  declaration correctly, and fails as soon as <code>let</code> is
  involved: moved to the top, <code>let x = 2</code> would read as
  <code>undefined</code> early, and in reality it throws. Nothing moves.
  The creation phase got there first, and it treats each kind of
  declaration differently. "Hoisting" is not even a term the
  specification defines (its grammar only calls function declarations
  "hoistable"); it is shorthand for what the creation phase did to a
  name.
</p>
<p>Here is what the creation phase does, per kind of declaration:</p>

<table>
  <tr>
    <th>You wrote</th>
    <th>Name exists before the line runs?</th>
    <th>Holding what?</th>
    <th>Touching it early gives</th>
  </tr>
  <tr>
    <th><code>var x = 1</code></th>
    <td class="tone-yes">yes</td>
    <td><code>undefined</code></td>
    <td><code>undefined</code>, silently</td>
  </tr>
  <tr>
    <th><code>let x = 1</code></th>
    <td class="tone-yes">yes</td>
    <td>nothing: uninitialised</td>
    <td class="tone-bad">ReferenceError</td>
  </tr>
  <tr>
    <th><code>const x = 1</code></th>
    <td class="tone-yes">yes</td>
    <td>nothing: uninitialised</td>
    <td class="tone-bad">ReferenceError</td>
  </tr>
  <tr>
    <th><code>class C {}</code></th>
    <td class="tone-yes">yes</td>
    <td>nothing: uninitialised</td>
    <td class="tone-bad">ReferenceError</td>
  </tr>
  <tr>
    <th><code>function f() {}</code></th>
    <td class="tone-yes">yes</td>
    <td>the whole function</td>
    <td class="tone-yes">it just works</td>
  </tr>
  <tr>
    <th><code>var f = function () {}</code></th>
    <td class="tone-yes">yes</td>
    <td><code>undefined</code></td>
    <td class="tone-bad"><code>undefined</code>; calling it: TypeError: f is not a function</td>
  </tr>
  <tr>
    <th><code>const f = () =&gt; {}</code></th>
    <td class="tone-yes">yes</td>
    <td>nothing: uninitialised</td>
    <td class="tone-bad">ReferenceError</td>
  </tr>
  <tr>
    <th><code>import { x } from "./m.js"</code></th>
    <td class="tone-yes">yes</td>
    <td>a live link to the other module's <code>x</code></td>
    <td>usually works: the imported module normally runs first (import cycles are the exception)</td>
  </tr>
  <tr>
    <th><code>x = 1</code> (no keyword)</th>
    <td class="tone-no">no</td>
    <td>&mdash;</td>
    <td>creates a global when the line runs in sloppy code; ReferenceError in strict code</td>
  </tr>
</table>

<p class="sub">
  Read the <code>var f</code> row against the <code>const f</code> row.
  <code>ReferenceError</code> means the name cannot be read yet: it is
  uninitialised, or it does not exist. <code>TypeError: f is not a
  function</code> means the name exists and holds
  <code>undefined</code>, which cannot be called. Two errors, two fixes.
  The rest of <code>var</code>, <code>let</code> and <code>const</code>
  (block scope, loops, what <code>const</code> locks) is in
  <a href="/notes/var-let-const">the next chapter</a>.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>try { a(); } catch (e) { console.log("a:", e.name); }
try { b(); } catch (e) { console.log("b:", e.name); }
try { c(); } catch (e) { console.log("c:", e.name); }

function a() { console.log("a ran"); }
var b = function () { console.log("b ran"); };
const c = () =&gt; console.log("c ran");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a ran</code>, <code>b ran</code>, <code>c ran</code></li>
    <li data-choice="b"><code>a ran</code>, <code>b: ReferenceError</code>, <code>c: ReferenceError</code></li>
    <li data-choice="c"><code>a ran</code>, <code>b: TypeError</code>, <code>c: ReferenceError</code></li>
    <li data-choice="d"><code>a ran</code>, <code>b: TypeError</code>, <code>c: TypeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Three ways to write a function, three different states when the
      first line runs. <code>a</code> is a declaration, so the function
      object was stored during creation and the call works.
      <code>b</code> is a <code>var</code>, so it exists and holds
      <code>undefined</code>; calling <code>undefined</code> is a
      <code>TypeError</code>. <code>c</code> is a <code>const</code>, so
      it exists but is uninitialised, and any read of it is a
      <code>ReferenceError</code>. Writing <code>=&gt;</code> instead of
      <code>function</code> makes no difference; the keyword in front of
      the name decides.
    </p>
  </div>
</div>

<h4>When a var and a function share a name</h4>
<p>
  An interview favourite. If one scope has both
  <code>var foo</code> and <code>function foo() {}</code>, they make one
  binding, not two, and two rules decide what it holds.
</p>
<ul>
  <li>
    In the creation phase, a <code>var</code> only makes sure the name
    exists: <code>undefined</code> if nothing has claimed it, nothing at
    all if something has. It never stores a value.
  </li>
  <li>
    A function declaration stores its function object, and nothing in
    the creation phase can replace it with <code>undefined</code>. So the
    name holds the function when line 1 runs, wherever the two sit in the
    file. If two function declarations share a name, the spec keeps the
    last one.
  </li>
</ul>
<p>
  In the execution phase a function declaration does nothing at its
  line, and neither does a bare <code>var foo;</code>. But
  <code>var foo = 1</code> contains an assignment, which runs like any
  other line and replaces the function. The function wins the creation
  phase; any <code>=</code> still wins the execution phase.
</p>
<pre><code>console.log(typeof foo);  <span class="c">// "function": the declaration won creation</span>
var foo;
function foo() {}
console.log(typeof foo);  <span class="c">// "function": a bare var foo assigns nothing</span>
var foo = 1;
console.log(typeof foo);  <span class="c">// "number": the assignment runs in phase two</span></code></pre>
<p class="sub">
  With <code>let foo</code> instead there is no contest: a
  <code>let</code>, <code>const</code> or <code>class</code> may not
  share its name with any other declaration in its scope. That is a
  <code>SyntaxError</code>, so none of the code runs. Inside a
  <em>block</em>, a function declaration belongs to the block and may not
  share its name with a <code>var</code> either; since the code boxes here
  wrap your code in a block, try these lines inside a function. Blocks
  have more legacy rules for functions, covered in
  <a href="/notes/scope-functions">Scope and functions</a>.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function demo() {
  console.log(pick());

  var pick = function () { return "expression"; };
  function pick() { return "first"; }
  function pick() { return "second"; }

  console.log(pick());
}

demo();</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>first</code>, then <code>expression</code></li>
    <li data-choice="b"><code>second</code>, then <code>expression</code></li>
    <li data-choice="c">A <code>TypeError</code>: pick is not a function</li>
    <li data-choice="d"><code>second</code>, then <code>second</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Creation phase of the call: three declarations, one name. The
      <code>var</code> never stores anything, and of the two function
      declarations the last one is kept, so the first call prints
      <code>second</code>. Execution phase: the <code>var</code> line
      contains an <code>=</code>, which replaces the function with the
      expression; the two function lines do nothing. The second call
      prints <code>expression</code>. (The code sits inside a function
      on purpose: at the top of a code box it would be inside a block,
      where this name clash is a <code>SyntaxError</code>.)
    </p>
  </div>
</div>

<h3>The Temporal Dead Zone, precisely</h3>
<p>
  The Temporal Dead Zone, or TDZ, is not "the lines above the
  declaration". It is a span of <em>time</em> between two moments: the
  name being <b>created</b>, when the scope is entered, and the name
  being <b>initialised</b>, when its declaration statement actually runs.
  Any read or write in between throws a <code>ReferenceError</code>.
  Once the declaration has run, the name behaves like any other variable.
  A <code>let</code> with no <code>=</code> is initialised to
  <code>undefined</code> at that moment.
</p>

<figure>
  <svg
    viewBox="0 0 720 250"
    class="dg"
    role="img"
    aria-label="Timeline of two bindings. Before the scope is entered neither exists. From scope entry until its declaration runs, var x holds undefined while let y is uninitialised and throws when touched, which is the temporal dead zone. After the declaration runs, x holds 1 and y holds 2."
  >
    <g class="rough">
      <rect class="boxy" x="200" y="50" width="250" height="56" rx="8" />
      <rect class="boxg" x="450" y="50" width="240" height="56" rx="8" />
      <rect class="boxr" x="200" y="124" width="250" height="56" rx="8" />
      <rect class="boxg" x="450" y="124" width="240" height="56" rx="8" />
    </g>
    <path class="ln dash" d="M200 34 L200 200" />
    <path class="ln dash" d="M450 34 L450 200" />
    <path class="ln" d="M30 214 L690 214" marker-end="url(#arrow)" />
    <text class="sm" x="200" y="26" text-anchor="middle">scope entered: names created</text>
    <text class="sm" x="450" y="26" text-anchor="middle">declaration line runs</text>
    <text class="lbl" x="30" y="83">var x = 1</text>
    <text class="lbl" x="30" y="157">let y = 2</text>
    <text class="sm" x="125" y="83">no binding</text>
    <text class="sm" x="125" y="157">no binding</text>
    <text class="lbl" x="325" y="76" text-anchor="middle">x is undefined</text>
    <text class="sm" x="325" y="96" text-anchor="middle">reads quietly give undefined</text>
    <text class="lbl rd" x="325" y="150" text-anchor="middle">TDZ: uninitialised</text>
    <text class="sm" x="325" y="170" text-anchor="middle">read, write or typeof throws</text>
    <text class="lbl gr" x="570" y="83" text-anchor="middle">x is 1</text>
    <text class="lbl gr" x="570" y="157" text-anchor="middle">y is 2</text>
    <text class="sm" x="360" y="238" text-anchor="middle">time, in the order the code runs (not the order it is written)</text>
  </svg>
  <figcaption>
    Both names are created at the same moment. The only difference is the
    state they start in: <code>var</code> starts readable as
    <code>undefined</code>, <code>let</code> starts unreadable. The red
    span is the Temporal Dead Zone.
  </figcaption>
</figure>

<pre><code>{
  <span class="c">// ---- b's TDZ starts here, at the { ----</span>
  console.log(a);   <span class="c">// undefined: var was pre-filled</span>
  <span class="c">// console.log(b) here would throw:</span>
  <span class="c">// ReferenceError: Cannot access 'b' before initialization</span>

  var a = 1;
  let b = 2;        <span class="c">// ---- b's TDZ ends on THIS line ----</span>

  console.log(b);   <span class="c">// 2: perfectly fine from here on</span>
}</code></pre>

<h4>Proof that let is created early</h4>
<p>
  Some people say <code>let</code> and <code>const</code> "are not
  hoisted". If that were true, the early read inside <code>test</code>
  below would fall through to the outer <code>label</code> and print it.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let label = "outer";

function show() {
  return label;
}

function test() {
  try { console.log(show()); } catch (e) { console.log(e.name); }
  try { console.log(label); } catch (e) { console.log(e.name); }
  let label = "inner";
  console.log(label);
}

test();</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>outer</code>, <code>outer</code>, <code>inner</code></li>
    <li data-choice="b"><code>outer</code>, <code>ReferenceError</code>, <code>inner</code></li>
    <li data-choice="c"><code>ReferenceError</code>, <code>ReferenceError</code>, <code>inner</code></li>
    <li data-choice="d"><code>undefined</code>, <code>undefined</code>, <code>inner</code></li>
  </ul>
  <div class="predict__why">
    <p>
      When <code>test</code> is called, its creation phase creates its own
      <code>label</code>, uninitialised. The second line reads
      <code>label</code> inside <code>test</code>, finds that inner binding
      first and throws, even though an outer <code>label</code> is right
      there. That is the proof the inner name existed before its line.
      <code>show</code> is a different story: it was written at the top
      level, so its outer reference leads to the top-level
      <code>label</code>, and being <em>called</em> from inside
      <code>test</code> changes nothing. It prints <code>outer</code>.
    </p>
  </div>
</div>

<p>
  So <code>let</code>, <code>const</code> and <code>class</code> are
  created at the start of their scope, like <code>var</code>, just in a
  state that cannot be read. Call that "hoisted" or not; the behaviour
  is that a declaration claims its name for the whole scope, including
  the lines above it.
</p>

<div class="warn">
  <span class="ttl">&#9888; typeof does not save you</span>
  <code>typeof someNameThatWasNeverDeclared</code> is famously safe: it
  returns the string <code>"undefined"</code> instead of throwing. That
  exception does <b>not</b> apply inside a TDZ:
  <code>typeof b</code> before <code>let b</code> throws a real
  ReferenceError. A declared but uninitialised name is a stricter thing
  than a name that was never mentioned at all.
</div>

<h4>Time, not position</h4>
<p>
  The "temporal" in the name means the zone is about the order things
  <em>run</em>, not the order they are written. A function written above
  a <code>let</code> may read it, as long as the function is called
  after the <code>let</code> line has run:
</p>
<pre><code>function report() { return limit; }   <span class="c">// written above the let: fine</span>
let limit = 10;
report();                              <span class="c">// 10: called after initialisation</span></code></pre>
<p>
  Call <code>report()</code> one line earlier, before
  <code>let limit</code> has run, and the same function throws. The
  function did not change; the moment did.
</p>

<h4>Why the TDZ exists at all</h4>
<p>
  Starting <code>let</code> as <code>undefined</code> would have been
  simpler. Two reasons it does not. A <code>const</code> readable before
  its line would be seen holding <code>undefined</code> and then its real
  value, so it would not be constant. And reading a variable before
  setting it up is almost always a bug: <code>var</code> hides it behind a
  quiet <code>undefined</code> that surfaces functions later, while the
  TDZ stops the program on the line that made the mistake.
</p>

<h3>A fresh context per call</h3>
<p>
  Call a function and the same two-phase process happens again, in a
  brand-new context with its own memory:
</p>
<pre><code>function counter() {
  var n = 0;        <span class="c">// created fresh on every single call</span>
  n++;
  return n;
}
console.log(counter(), counter(), counter());  <span class="c">// 1 1 1, not 1 2 3</span></code></pre>
<p>
  Three calls, three contexts, three separate <code>n</code> boxes. Step
  through a smaller version: the global names exist before line 1 runs,
  and each call opens its own frame with <code>n</code> starting at
  <code>undefined</code>, then disappears when it returns.
</p>

<div data-play="ctx-fresh-per-call"></div>

<h4>What happens when a function is called</h4>
<p>
  The specification spells out the order, and the order explains every
  tie-break. When an ordinary function is called:
</p>
<ol>
  <li>A new execution context is created and pushed on top of the call stack. The caller's context pauses underneath it.</li>
  <li>A new, empty environment is made for this call. Its outer reference is set to the environment the function was created in.</li>
  <li><code>this</code> is set from the shape of the call (skipped for arrows, which have none).</li>
  <li>The <b>parameters</b> are created, together with an <code>arguments</code> object holding every value that was passed, however many parameters you wrote (arrows get no <code>arguments</code>).</li>
  <li>Each parameter is filled with the argument in its position. A parameter nobody passed gets <code>undefined</code>.</li>
  <li>Each <code>var</code> name that does not exist yet is created as <code>undefined</code>. A <code>var</code> with a parameter's name is skipped, so it keeps the argument.</li>
  <li>Each <code>let</code>, <code>const</code> and <code>class</code> name is created, uninitialised.</li>
  <li>Each <b>function declaration</b> in the body is created and stored, overwriting a parameter or <code>var</code> with the same name.</li>
  <li>Only now does the first line of the body run.</li>
  <li>When the function returns, its context is popped off the stack and the caller carries on.</li>
</ol>
<p>
  The spec sums it up: "Formal parameters and functions are initialized
  as part of FunctionDeclarationInstantiation. All other bindings are
  initialized during evaluation of the function body." Parameters and
  function declarations are ready on line 1; everything else waits for
  its own line.
</p>

<h4>Dry run: one call, creation then execution</h4>
<pre><code>function f(a, b) {
  console.log(a, b, typeof c, typeof g);
  var a = "var";
  var c = 3;
  let d = 4;
  function g() {}
  console.log(a, c, d);
}
f(1);</code></pre>
<table>
  <tr><th>Step</th><th>What happens</th><th><code>a</code></th><th><code>b</code></th><th><code>c</code></th><th><code>d</code></th><th><code>g</code></th></tr>
  <tr><td>1</td><td><code>f(1)</code> is called: new context pushed, new environment whose outer reference is the top level (where <code>f</code> was written), <code>this</code> is <code>undefined</code> (plain call, strict code)</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td></tr>
  <tr><td>2</td><td>parameters filled from the arguments; <code>arguments</code> holds <code>[1]</code></td><td>1</td><td>undefined</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td></tr>
  <tr><td>3</td><td>vars: <code>a</code> already exists as a parameter, so it is skipped; <code>c</code> is created</td><td>1</td><td>undefined</td><td>undefined</td><td>&mdash;</td><td>&mdash;</td></tr>
  <tr><td>4</td><td><code>let d</code> is created, uninitialised</td><td>1</td><td>undefined</td><td>undefined</td><td>TDZ</td><td>&mdash;</td></tr>
  <tr><td>5</td><td>function declaration <code>g</code> is stored. Creation phase over.</td><td>1</td><td>undefined</td><td>undefined</td><td>TDZ</td><td>function</td></tr>
  <tr><td>6</td><td>line 2 prints <code>1 undefined undefined function</code></td><td>1</td><td>undefined</td><td>undefined</td><td>TDZ</td><td>function</td></tr>
  <tr><td>7</td><td><code>var a = "var"</code>: an assignment to the <em>parameter</em>, because they are one binding</td><td>"var"</td><td>undefined</td><td>undefined</td><td>TDZ</td><td>function</td></tr>
  <tr><td>8</td><td><code>var c = 3</code></td><td>"var"</td><td>undefined</td><td>3</td><td>TDZ</td><td>function</td></tr>
  <tr><td>9</td><td><code>let d = 4</code>: the TDZ for <code>d</code> ends here</td><td>"var"</td><td>undefined</td><td>3</td><td>4</td><td>function</td></tr>
  <tr><td>10</td><td><code>function g() {}</code>: nothing happens, it was stored in step 5</td><td>"var"</td><td>undefined</td><td>3</td><td>4</td><td>function</td></tr>
  <tr><td>11</td><td>line 7 prints <code>var 3 4</code></td><td>"var"</td><td>undefined</td><td>3</td><td>4</td><td>function</td></tr>
  <tr><td>12</td><td>return: the context is popped; nothing refers to the environment any more, so it can be freed</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td><td>&mdash;</td></tr>
</table>
<p class="sub">
  Look again at steps 3 and 7. <code>var a</code> made no new variable,
  because the parameter already had the name, so it kept the argument.
  Then the <code>=</code> on that line overwrote the parameter, because
  there was only ever one <code>a</code>. Check the trace by running it:
</p>
<div class="try">
  <pre><code>function f(a, b) {
  console.log(a, b, typeof c, typeof g);
  var a = "var";
  var c = 3;
  let d = 4;
  function g() {}
  console.log(a, c, d);
}
f(1);</code></pre>
</div>
<p class="sub">
  Then add <code>function a() {}</code> to the body: the first line now
  shows the function for <code>a</code> instead of <code>1</code>,
  because step 8 of the list overwrites parameters. (In old sloppy code, <code>arguments[0]</code>
  and <code>a</code> also stay linked, so assigning one changes the
  other. Strict code, including modules and this site's code boxes,
  unlinks them.)
</p>

<h4>Recursion needs one context per call</h4>
<p>
  While a recursive
  function waits for the call it just made, its own context sits paused
  lower on the stack with its memory intact. Predict the six lines, then
  run it:
</p>
<div class="try">
  <pre><code>function countdown(n) {
  console.log("enter n =", n);
  if (n &gt; 0) countdown(n - 1);
  console.log("leave n =", n);
}

countdown(2);</code></pre>
</div>
<p>
  The "leave" lines print <code>0</code>, <code>1</code>, <code>2</code>.
  With one shared memory per function instead of one per call, the inner
  calls would have overwritten <code>n</code> and every "leave" line
  would print <code>0</code>. At the deepest point three contexts are
  alive at once, each with its own <code>n</code>. The stack has a size
  limit: <code>RangeError: Maximum call stack size exceeded</code> in
  Chrome and Node (<code>InternalError: too much recursion</code> in
  Firefox) means too many contexts paused at once, usually from
  recursion with no stopping case. The limit depends on the engine and the frame size, so
  do not rely on a number.
</p>

<h4>What outlives the call</h4>
<p>
  The usual story is "push on call, pop on return, memory thrown away".
  Two things bend it.
</p>
<div class="warn">
  <span class="ttl">&#9888; "Thrown away" has an exception</span>
  The call ends and its context leaves the stack, but the
  <em>environment</em> it built is only freed if nothing still points at
  it. Return an inner function that uses <code>n</code>, and that
  function keeps the environment alive for as long as the function
  exists, because its outer reference points there. That is a closure,
  and it is exactly how <code>makeCounter</code> in
  <a href="/notes/closures">the closures chapter</a> counts up instead
  of printing 1 1 1. What that costs in memory is covered in
  <a href="/notes/engine-memory">Engine &amp; memory</a>.
</div>
<p>
  The second is a context that pauses midway. A generator's context is
  taken off the stack at each <code>yield</code> and pushed back on the
  next <code>next()</code>. An <code>async</code> function's context is
  taken off at each <code>await</code> and resumed when the value is
  ready, with its variables and its place in the code as it left them.
  That is the "position" part doing its job: a context can leave the
  stack before its code has finished, and come back later. More in
  <a href="/notes/single-thread">One thread, one stack</a>.
</p>

<h3>The outer reference: a first look at the scope chain</h3>
<p>
  When a line uses a name that is not in the current environment, the
  engine follows the outer reference one level out and looks again,
  until it finds the name or runs out of environments and throws
  <code>ReferenceError</code>. The first match wins. The search only goes
  outward: there is no link into nested functions, and none sideways to
  sibling functions.
</p>
<pre><code>const level = "global";

function outer() {
  const tool = "hammer";

  function inner() {
    console.log(tool);   <span class="c">// not here -&gt; found one level out</span>
    console.log(level);  <span class="c">// not here, not there -&gt; found at the top level</span>
    console.log(nope);   <span class="c">// nowhere -&gt; ReferenceError</span>
  }

  inner();
}
outer();</code></pre>
<p>
  Step through a version of it: <code>inner</code>'s frame is linked to
  <code>outer</code>'s frame, because <code>inner</code> was created
  inside <code>outer</code>'s call.
</p>

<div data-play="ctx-outer-reference"></div>

<p>
  The chain is built from <b>where the function was written</b>, not
  who called it. That is what <em>lexical</em> means, and
  <code>show</code> in the TDZ prediction proved it: called from inside
  <code>test</code>, it still read the top-level <code>label</code>.
</p>
<p>
  Keep the chain apart from the call stack; interviews test it. The
  <b>call stack</b> records who called whom right now and changes with
  every call and return. The <b>scope chain</b> records which code is
  written inside which and is fixed by the source. Here they look alike,
  because <code>outer</code> both contains and calls <code>inner</code>.
  Pass <code>inner</code> to another function as a callback and the
  stack changes completely while its chain stays the same. Every kind of
  scope, shadowing, and writes to names the chain cannot find are in
  <a href="/notes/scope">Scope</a>, two chapters on.
</p>

<h3>What it costs</h3>
<p>
  Contexts are cheap, not free. The model shows where the cost goes.
</p>
<ul>
  <li>
    <b>Memory per call.</b> Each call that has not returned holds one
    context and one environment. A recursion <em>d</em> calls deep holds
    <em>d</em> of them at once, so memory grows linearly with depth, and
    the stack limit caps the depth.
  </li>
  <li>
    <b>Memory after the call.</b> An environment can normally be freed
    when its call returns. A closure keeps it alive as long as the
    closure is reachable. Exactly which values an engine keeps is up to
    the engine; what is guaranteed is that anything the closure can
    still use stays in memory.
  </li>
  <li>
    <b>Name lookups.</b> In the model, a lookup costs one step per
    environment searched. But every scope's declarations can be read
    from the source before any code runs, so an engine can work out
    where each name lives when it compiles the function. Nesting depth is not worth
    optimising.
  </li>
  <li>
    <b>Setup per call.</b> Each call repeats its creation phase, so the
    work grows with the function's declarations. It is too small to
    notice, and no reason to avoid small functions.
  </li>
</ul>

<h3>The traps, collected</h3>
<ul>
  <li>
    <b><code>typeof</code> as a safety check on a <code>let</code></b>:
    it throws in the TDZ, so it is only safe for names that were never
    declared at all.
  </li>
  <li>
    <b>Calling a function expression above its line</b>: a
    <code>TypeError</code> for a <code>var</code> (it holds
    <code>undefined</code>), a <code>ReferenceError</code> for a
    <code>const</code> arrow (it is in its TDZ).
  </li>
  <li>
    <b>Expecting an outer variable to be visible above an inner
    <code>let</code></b>: the inner declaration claims the name for its
    whole scope, so the early read throws instead of finding the outer one.
  </li>
  <li>
    <b>A <code>var</code> and a function sharing a name</b>: the function
    wins the creation phase, so the name holds a function until an
    <code>=</code> runs, not <code>undefined</code>.
  </li>
  <li>
    <b>Redeclaring a parameter with <code>var</code></b>:
    <code>var a = ...</code> inside <code>function f(a)</code> does not
    make a new variable. It overwrites the argument.
  </li>
  <li>
    <b>Assigning without a keyword</b>: <code>count = 0</code> in sloppy
    code creates a global; in strict code and modules it throws.
  </li>
  <li>
    <b>Confusing the call stack with the scope chain</b>: how a function
    is called decides its <code>this</code>; who called it never decides
    which variables it can see.
  </li>
</ul>

<h3>Interview questions</h3>
<p>
  Four common early-interview questions, each with a model answer you
  can say in under a minute and its likely follow-up.
</p>

<h4>1. What is an execution context?</h4>
<p>
  <b>Model answer.</b> "It is the record the engine keeps for one run of
  some code: a script, a module or a single function call. It holds the
  environment, meaning every name declared in that scope and its current
  value; an outer reference to the environment the code was written in,
  which forms the scope chain; the <code>this</code> value for that run;
  and the current position in the code. A new one is created for every
  call and pushed onto the call stack, and before the body runs there is
  a creation phase that sets up all the declarations."
</p>
<p>
  <b>Follow-up: how is the call stack different from the scope chain?</b>
  "The call stack is a list of contexts in the order they were called,
  so it answers 'who is waiting for whom' and changes on every call and
  return. The scope chain is the chain of outer references between
  environments, so it answers 'where does this name come from' and is
  fixed by where the code was written. A callback called from a library
  has the library on its stack, but its own lexical scope on its chain."
</p>

<h4>2. Are let and const hoisted?</h4>
<p>
  <b>Model answer.</b> "Their names are created when the scope is
  entered, like <code>var</code>, but they are left uninitialised until
  their declaration line runs. Reading them in between throws a
  <code>ReferenceError</code>; that window is the Temporal Dead Zone. So
  they are hoisted in the sense that they claim the name for the whole
  scope, but not in the sense that you can use them early."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Answering "no, only <code>var</code> is hoisted" sounds safe, and it
  is exactly the answer this question is built to catch. Disprove it with one
  example: an outer <code>let x</code>, and a function that reads
  <code>x</code> and then declares its own <code>let x</code>. If the
  inner <code>let</code> did not exist yet, the read would find the
  outer <code>x</code>. It throws instead, which only happens because
  the inner binding was already created.
</div>
<p>
  <b>Follow-up: why not just start them as undefined, like var?</b>
  "Because of <code>const</code>: a constant read before its line would
  be seen holding <code>undefined</code> and then its real value, so it
  would not be constant. And because reading a variable before
  initialising it is almost always a bug; the TDZ reports it on the
  offending line instead of letting a silent <code>undefined</code>
  travel through the program."
</p>

<h4>3. What does this print?</h4>
<pre><code>console.log(typeof foo);
var foo = 1;
function foo() {}
console.log(typeof foo);</code></pre>
<p>
  <b>Model answer.</b> "<code>function</code>, then <code>number</code>.
  In the creation phase both declarations name one binding: the
  <code>var</code> only ensures the name exists, and the function
  declaration stores the function object, so the first line sees a
  function. In the execution phase the function line does nothing, but
  <code>var foo = 1</code> is an assignment, so by the last line
  <code>foo</code> is a number."
</p>
<p>
  <b>Follow-up: and with let foo = 1 instead?</b> "It does not run at all.
  A <code>let</code> cannot share a scope with another declaration of
  the same name, so it is a <code>SyntaxError</code> while the engine is
  reading the code, before the first line executes. Even the first
  <code>console.log</code> never prints. That is also a neat proof that
  the code is read in full before it runs."
</p>

<h4>4. Why does this return 1 every time, and how would you make it count?</h4>
<pre><code>function counter() {
  let n = 0;
  n++;
  return n;
}</code></pre>
<p>
  <b>Model answer.</b> "Each call gets a fresh execution context with a
  fresh <code>n</code>, created and set to 0 when that call starts. The
  previous call's <code>n</code> belonged to a context that is already
  gone. To keep a count, the state has to live somewhere that outlasts a
  single call: in a variable outside the function, or better, in the
  environment of a factory function, with <code>counter</code> returned
  as an inner function that closes over it."
</p>
<p>
  <b>Follow-up: in the closure version the factory's context is popped,
  so where does n live?</b> "In the factory call's environment. The
  context is popped when the factory returns, but the inner function
  holds a reference to that environment as its outer reference, so the
  environment stays reachable and is not collected. Each call of the
  factory makes a separate environment, which is why two counters do
  not share a count."
</p>

<p><b>How to recognise an execution context question in the wild:</b></p>
<ul>
  <li>A variable is used above its declaration, or a function is called above where it is written.</li>
  <li>The same name appears as a <code>var</code>, a function, a parameter or an outer variable in one snippet.</li>
  <li>"Cannot access 'x' before initialization", or "x is not a function" where x clearly is one further down.</li>
  <li>A question about what is printed in what order across nested or recursive calls.</li>
  <li>The words hoisting, TDZ, call stack or scope chain, especially two of them in one question.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Before any scope runs,
  the engine creates every name declared in it. <code>var</code> starts
  as <code>undefined</code>, function declarations start as the whole
  function, and <code>let</code>, <code>const</code> and
  <code>class</code> start uninitialised until their line runs: that gap
  is the TDZ. Every call does this again in a fresh context, whose outer
  reference comes from where the function was written."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Give two behaviours that prove the engine reads a whole scope before running it, and explain why mutual recursion needs that.</li>
    <li>Fill in the creation-phase table from memory for <code>var</code>, <code>let</code>, <code>const</code>, <code>class</code>, a function declaration, a function expression in a <code>var</code>, and an arrow in a <code>const</code>.</li>
    <li>Explain why an early call of a <code>var</code> function expression is a <code>TypeError</code> but an early read of a <code>let</code> is a <code>ReferenceError</code>, and settle a <code>var</code>/<code>function</code> name clash before and after an <code>=</code> runs.</li>
    <li>Say precisely what the Temporal Dead Zone spans, and use an outer variable to prove that <code>let</code> is created before its line.</li>
    <li>List what happens, in order, when a function is called, from pushing the context to running line 1.</li>
    <li>Explain why <code>counter()</code> returns <code>1 1 1</code>, and why recursion needs one context per call.</li>
    <li>Tell the call stack and the scope chain apart, with an example where they differ.</li>
  </ul>
</div>`,
};
