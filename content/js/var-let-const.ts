import type { Chapter } from "../types";

export const varLetConst: Chapter = {
  id: "var-let-const",
  num: "B3",
  title: "var, let and const",
  short: "var, let & const",
  levels: ["beginner"],
  prerequisites: ["setup-mental-model", "execution-context"],
  practice: ["ex-redeclare-check", "ex-binding-lifecycle", "ex-per-iteration-loop", "ex-deep-freeze-safe"],
  ready: true,
  subtitle:
    "Three keywords, four questions they answer differently: where a name lives, when you can touch it, whether it can change, and whether you can declare it twice.",
  body: `<h3>A declaration makes a binding</h3>
<p>
  Every one of these keywords does the same basic job: it creates a
  <b>binding</b>, which is a name plus a box the name points at. What
  differs is the rules around that box. Those rules only make sense once
  you see that a binding goes through three separate moments, which most
  explanations squash into one:
</p>
<ul>
  <li><b>Created</b>: the name exists in some scope.</li>
  <li><b>Initialised</b>: the box gets its first value, and the name becomes safe to read.</li>
  <li><b>Assigned</b>: the box gets a new value later on.</li>
</ul>

<table>
  <tr>
    <th></th>
    <th>Created</th>
    <th>Initialised</th>
    <th>Assigned again</th>
  </tr>
  <tr>
    <th><code>var</code></th>
    <td>when its function (or script, or module) starts</td>
    <td>at the same moment, to <code>undefined</code></td>
    <td class="tone-yes">any time</td>
  </tr>
  <tr>
    <th><code>let</code></th>
    <td>when its block starts</td>
    <td>when its own line runs</td>
    <td class="tone-yes">any time</td>
  </tr>
  <tr>
    <th><code>const</code></th>
    <td>when its block starts</td>
    <td>when its own line runs, and it must have an <code>=</code></td>
    <td class="tone-no">never</td>
  </tr>
</table>

<p>
  Nearly everything else on this page falls out of that table. The gap
  between "created" and "initialised" is the Temporal Dead Zone, which
  <a href="/notes/execution-context">the execution context chapter</a>
  introduced. "When the function starts" versus "when its block starts"
  is the whole difference in scope. And the last column is all
  <code>const</code> promises.
</p>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Timeline of three bindings. var holds undefined from the start of its scope, then its value. let and const are in the temporal dead zone until their declaration line runs; after it, let can be reassigned and const cannot.">
    <g class="rough">
      <rect class="boxy" x="150" y="62" width="234" height="44" rx="8" />
      <rect class="boxg" x="392" y="62" width="270" height="44" rx="8" />
      <rect class="boxr" x="150" y="132" width="234" height="44" rx="8" />
      <rect class="boxg" x="392" y="132" width="270" height="44" rx="8" />
      <rect class="boxr" x="150" y="202" width="234" height="44" rx="8" />
      <rect class="box" x="392" y="202" width="270" height="44" rx="8" />
    </g>
    <line class="ln" x1="150" y1="40" x2="664" y2="40" marker-end="url(#arrow)" />
    <line class="ln dash" x1="388" y1="50" x2="388" y2="256" />
    <text class="sm" x="150" y="30">scope entered</text>
    <text class="sm" x="388" y="30" text-anchor="middle">declaration line runs</text>
    <text class="sm" x="640" y="30" text-anchor="end">time</text>
    <text class="lbl" x="30" y="89">var</text>
    <text class="lbl" x="30" y="159">let</text>
    <text class="lbl" x="30" y="229">const</text>
    <text class="lbl" x="267" y="89" text-anchor="middle" style="font-size:15px">undefined</text>
    <text class="lbl" x="527" y="89" text-anchor="middle" style="font-size:15px">its value; reassign freely</text>
    <text class="lbl rd" x="267" y="159" text-anchor="middle" style="font-size:15px">TDZ: any access throws</text>
    <text class="lbl" x="527" y="159" text-anchor="middle" style="font-size:15px">its value; reassign freely</text>
    <text class="lbl rd" x="267" y="229" text-anchor="middle" style="font-size:15px">TDZ: any access throws</text>
    <text class="lbl" x="527" y="229" text-anchor="middle" style="font-size:15px">its value, fixed for good</text>
    <text class="sm" x="340" y="284" text-anchor="middle">var's row starts when its function starts; the let and const rows start at their block's opening brace</text>
  </svg>
  <figcaption>The same three moments for each keyword. The red stretch is the Temporal Dead Zone: the name exists, so it hides any outer name, but it cannot be read or written yet.</figcaption>
</figure>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "All three create a
  binding. They differ in where the binding lives, when it becomes
  readable, and whether it can be pointed somewhere else."
</div>

<h3>Question 1: where does the name live?</h3>
<p>
  <code>let</code> and <code>const</code> belong to the nearest pair of
  braces around them, the nearest <b>block</b>. <code>var</code> does
  not see blocks at all. It climbs up to the nearest <em>function</em>
  and is created there, however deep inside an <code>if</code> you wrote
  it.
</p>
<p>
  Why add block scope at all? Because function scope leaks. A
  <code>var</code> used as a temporary inside an <code>if</code>, or as a
  loop counter, is visible to the whole function and collides with any
  other <code>var</code> of that name in it. Block scope lets a name live
  exactly as long as the code that needs it. Step through one function
  and watch where each name lands:
</p>

<div class="demo">
  <div class="demo__bar">Where each name lives: one function, two scopes</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="vs-code"></div>
        <div class="loop-bar"><i id="vs-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="vs-prev" type="button">&larr; Back</button>
          <button class="btn" id="vs-next" type="button">Next step &rarr;</button>
          <button class="btn" id="vs-play" type="button">Play</button>
          <button class="btn btn--ghost" id="vs-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Function scope: shop()</div>
          <div id="vs-p-fn"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Block scope: the if { }</div>
          <div id="vs-p-block"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Console</div>
          <div id="vs-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="vs-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "vs";
  var CODE = [
    "function shop() {",
    "  var total = 0;",
    "  if (true) {",
    "    var tax = 5;",
    "    let discount = 2;",
    "    const label = \\"sale\\";",
    "  }",
    "  console.log(tax, typeof discount);",
    "}"
  ];
  var STEPS = [
    {"line":null,"panels":{"fn":[],"block":[],"out":[]},"note":"One function, one if block inside it. Three keywords, and they will not all end up in the same place."},
    {"line":1,"panels":{"fn":["total = undefined","tax = undefined"],"block":[],"out":[]},"note":"shop() is called. Its creation phase finds BOTH vars, including tax, buried inside the if. var ignores the braces and registers on the function. discount and label are not here at all."},
    {"line":2,"panels":{"fn":["total = 0","tax = undefined"],"block":[],"out":[]},"note":"total is assigned. Nothing surprising yet."},
    {"line":3,"panels":{"fn":["total = 0","tax = undefined"],"block":["discount = <TDZ>","label = <TDZ>"],"out":[]},"note":"Execution enters the block. A brand-new scope is created for it, and only NOW do discount and label exist, in their TDZ, like any let or const at the start of its scope."},
    {"line":4,"panels":{"fn":["total = 0","tax = 5"],"block":["discount = <TDZ>","label = <TDZ>"],"out":[]},"note":"tax = 5 is written inside the braces, but the box it writes to is on the FUNCTION. The block has no tax of its own."},
    {"line":5,"panels":{"fn":["total = 0","tax = 5"],"block":["discount = 2","label = <TDZ>"],"out":[]},"note":"discount is initialised. Its TDZ ends on this line."},
    {"line":6,"panels":{"fn":["total = 0","tax = 5"],"block":["discount = 2","label = \\"sale\\""],"out":[]},"note":"label is initialised, and from here it can never point at anything else."},
    {"line":7,"panels":{"fn":["total = 0","tax = 5"],"block":[],"out":[]},"note":"The closing brace. The block's scope is gone, and discount and label with it. tax is untouched: it never lived in the block."},
    {"line":8,"panels":{"fn":["total = 0","tax = 5"],"block":[],"out":["5 undefined"]},"note":"tax is found on the function: 5. discount is not in any scope any more, so typeof gives the string \\"undefined\\", the safe answer for a name that does not exist, and console.log prints it without quotes. (Inside its TDZ, the same typeof would have thrown.)"}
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

<h4>Which braces make a scope</h4>
<p>
  For <code>let</code> and <code>const</code>, any block counts: a
  function body; the body of an <code>if</code> or <code>else</code>; a <code>for</code>,
  <code>while</code> or <code>do</code> loop; <code>try</code>,
  <code>catch</code> and <code>finally</code>; and a bare
  <code>{ }</code> you typed on purpose. For <code>var</code>, only four
  places count (code run by <code>eval</code> aside): a function body, a
  class <code>static { }</code> block, the top level of a module, and the
  top level of a script.
  <code>var</code> climbs <em>to</em> the nearest of those, never out of
  one:
</p>
<pre><code>function setup() {
  var inside = 1;
}
setup();
typeof inside;   <span class="c">// "undefined": var escapes blocks, not functions</span>

class Config {
  static {
    var temp = 42;   <span class="c">// a static block is a var scope too</span>
  }
}
typeof temp;     <span class="c">// "undefined"</span></code></pre>
<p>
  Two sets of braces are not what they look like. The braces of an
  <b>object literal</b> are not a block at all; they hold properties, not
  declarations. A <b><code>switch</code></b> body is <em>one</em> block,
  however many <code>case</code> labels it has, so every
  <code>let</code> in every case shares one scope:
</p>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function run(action) {
  switch (action) {
    case "add":
      let total = 1;
      return total;
    case "reset":
      total = 0;
      return total;
  }
}

console.log(run("add"));
try {
  console.log(run("reset"));
} catch (e) {
  console.log(e.name);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1</code>, then <code>0</code></li>
    <li data-choice="b"><code>1</code>, then <code>ReferenceError</code></li>
    <li data-choice="c"><code>1</code>, then <code>undefined</code></li>
    <li data-choice="d">A <code>SyntaxError</code> before anything prints</li>
  </ul>
  <div class="predict__why">
    <p>
      The switch body is one block, so <code>total</code> belongs to all
      of it and exists in every case. <code>run("reset")</code> jumps
      straight to the second case: the binding is there, but its
      <code>let</code> line never ran, so the write lands in the TDZ and
      throws. Choice a is what a <code>var total</code> would give, and
      choice d is what a second <code>let total</code> in the other case
      would give.
    </p>
  </div>
</div>
<p class="sub">
  Give each case its own braces,
  <code>case "add": { let total = 1; return total; }</code>, and every
  case becomes a real block whose names the other cases cannot see.
</p>
<p>
  A missing pair matters too: <code>if (ready) let note = "hi";</code>
  is a SyntaxError, because a binding whose whole block is one statement
  could never be read. And in strict code (every module, and every code
  box on this site), a function declaration inside a block belongs to
  that block, though unlike a <code>let</code> it is usable from the
  block's first line.
</p>

<h4>Shadowing, in one paragraph</h4>
<p>
  Declaring a name in an inner block that already exists outside is
  allowed. The inner binding <b>shadows</b> the outer one: inside the
  block the name means the inner binding, and outside, the outer one is
  exactly as it was. Because the inner binding exists from the opening
  brace, reading <code>level</code> above an inner
  <code>let level</code> throws instead of finding the outer one, the trap
  <a href="/notes/execution-context">the execution context chapter</a>
  used to prove that <code>let</code> is created early. How the lookup
  picks a binding is the subject of <a href="/notes/scope">Scope</a>.
</p>

<h4>A var cannot hide inside a block</h4>
<p>
  Because <code>var</code> climbs to the function, a <code>var</code> in
  a block can collide with a <code>let</code> that sits outside it:
</p>
<pre><code>function f() {
  let x = 1;
  {
    var x = 2;   <span class="c">// SyntaxError: Identifier 'x' has already been declared</span>
  }
}</code></pre>
<p class="sub">
  It looks like shadowing. It is not: the <code>var x</code> really is
  declared on the function, right next to <code>let x</code>, and two
  declarations of one name in one scope is a redeclaration. The reverse
  is fine. A <code>let</code> inside a block really does live in the
  block, so it shadows an outer <code>var</code> without complaint.
</p>

<h3>Question 2: when can you touch it?</h3>
<p>
  <code>var</code> is readable from the first line of its function, and
  holds <code>undefined</code> until assigned. <code>let</code>,
  <code>const</code> and <code>class</code> sit in their TDZ until their
  own line runs: reading, writing and even <code>typeof</code> throw a
  <code>ReferenceError</code>, and what counts is whether the line has
  <em>run</em>, not where it sits in the file.
  <a href="/notes/execution-context">The execution context chapter</a>
  showed all of that. This section adds the half of the design it left
  open, and the places the TDZ still catches people.
</p>

<h4>Why the dead zone has to exist</h4>
<p>
  That chapter also gave the first promise behind the design:
  <b>a <code>const</code> never shows two different values</b>, so an
  early binding cannot simply hold <code>undefined</code> (and reading a
  variable before its line is almost always a bug anyway). That leaves
  the other question: why does the binding exist before its line at all?
  Because of a second promise: <b>inside a block, a name means one thing
  on every line.</b> Look at this block:
</p>
<pre><code>let x = "outer";
{
  const read = () =&gt; x;   <span class="c">// which x does this mean?</span>
  let x = "inner";
  console.log(read());     <span class="c">// "inner"</span>
}</code></pre>
<p>
  If the inner <code>x</code> only came into existence on its own line,
  <code>read</code>, written above that line, would mean the outer
  <code>x</code> while code below meant the inner one: one name, two
  meanings, decided by line order. JavaScript chose the simpler rule: a
  block's declarations cover the whole block. So the inner
  <code>x</code> exists from the opening brace, and <code>read</code>
  means it.
</p>
<p>
  Put the two promises together and only one design is left: the name
  exists for the whole block, and touching it before its line runs is an
  error. That error window is the TDZ. <code>let</code> follows the same
  rule so that the two keywords differ only in reassignment, and
  <code>class</code> got it too: <code>new C()</code> above
  <code>class C {}</code> throws.
</p>

<h4>A name is in its TDZ during its own initialiser</h4>
<pre><code>let x = x + 1;     <span class="c">// ReferenceError: the right-hand x is the NEW x, still in its TDZ</span>

let count = 5;
{
  let count = count + 1;   <span class="c">// ReferenceError too: same reason, via shadowing</span>
}</code></pre>
<p class="sub">
  The second one catches people trying to "copy the outer value in". The
  inner <code>count</code> already exists when the right-hand side runs,
  so it shadows the outer one. Use a different name for the inner
  binding.
</p>
<p>
  Function parameters follow the same rule, left to right. Each
  parameter is initialised in order, so a default value can use the
  parameters before it but not the ones after it:
</p>
<div class="try">
  <pre><code>function range(start = end - 5, end = 10) {
  return [start, end];
}

console.log(range(1));   <span class="c">// [1, 10]: start was passed, so its default never runs</span>
try {
  range();
} catch (e) {
  console.log(e.name);   <span class="c">// ReferenceError: end is still in its TDZ</span>
}</code></pre>
</div>
<p class="sub">
  Swap the order to <code>function range(end = 10, start = end - 5)</code>
  and <code>range()</code> returns <code>[5, 10]</code>.
</p>

<h3>Question 3: can it change?</h3>
<p>
  <code>const</code> makes one promise: <b>this name will always point at
  the same value</b>. That is a promise about the name. It says nothing
  about whether the value on the other end can be edited.
</p>
<pre><code>const user = { name: "ana" };
user.name = "bob";      <span class="c">// fine: same object, different contents</span>
user = { name: "bob" }; <span class="c">// TypeError: a different object for the same name</span>

const list = [1, 2];
list.push(3);           <span class="c">// fine: [1, 2, 3]</span>
list = [];              <span class="c">// TypeError: Assignment to constant variable.</span></code></pre>
<p>
  For numbers, strings and booleans the distinction is invisible, because
  primitives cannot be edited in place anyway, so <code>const</code> on a
  primitive really is a fixed value. For objects and arrays, the thing
  that is fixed is the arrow, not the target. There are two separate
  locks here, and it helps to see them side by side:
</p>

<figure>
  <svg viewBox="0 0 680 220" class="dg" role="img" aria-label="The name user points at an object. const locks the arrow from the name to the object. Object.freeze locks the object's own slots. A nested array the object points at is still open.">
    <g class="rough">
      <rect class="box" x="20" y="60" width="120" height="56" rx="8" />
      <rect class="boxg" x="250" y="40" width="220" height="96" rx="8" />
      <rect class="boxy" x="510" y="72" width="150" height="56" rx="8" />
    </g>
    <line class="lnr" x1="140" y1="88" x2="246" y2="88" marker-end="url(#arrow)" />
    <line class="ln" x1="326" y1="106" x2="506" y2="106" marker-end="url(#arrow)" />
    <text class="lbl" x="80" y="93" text-anchor="middle">user</text>
    <text class="sm rd" x="193" y="114" text-anchor="middle">const locks</text>
    <text class="sm rd" x="193" y="133" text-anchor="middle">this arrow</text>
    <text class="lbl" x="270" y="78" style="font-size:15px">name: "ana"</text>
    <text class="lbl" x="270" y="111" style="font-size:15px">tags:</text>
    <text class="lbl" x="585" y="106" text-anchor="middle" style="font-size:15px">["a", "b"]</text>
    <text class="sm gr" x="360" y="158" text-anchor="middle">Object.freeze locks these slots</text>
    <text class="sm" x="585" y="150" text-anchor="middle">nested: still open</text>
    <text class="sm" x="340" y="200" text-anchor="middle">deepFreeze follows every arrow and freezes each object it reaches</text>
  </svg>
  <figcaption><code>const user = Object.freeze({ name: "ana", tags: ["a", "b"] })</code>: the name cannot move, the object's slots cannot change, and <code>user.tags.push("c")</code> still works.</figcaption>
</figure>

<h4>Three errors, three moments</h4>
<table>
  <tr>
    <th>You wrote</th>
    <th>Error</th>
    <th>When it fires</th>
  </tr>
  <tr>
    <th><code>const a;</code></th>
    <td class="tone-bad">SyntaxError: Missing initializer</td>
    <td>before any line runs</td>
  </tr>
  <tr>
    <th><code>a = 2</code> on a <code>const</code></th>
    <td class="tone-bad">TypeError: Assignment to constant variable</td>
    <td>only when that line actually runs</td>
  </tr>
  <tr>
    <th>reading <code>a</code> above <code>const a = 1</code></th>
    <td class="tone-bad">ReferenceError (TDZ)</td>
    <td>only when that line actually runs</td>
  </tr>
</table>
<p class="sub">
  The middle row surprises people: reassigning a <code>const</code> is a
  <em>runtime</em> error. <code>if (false) { a = 2; }</code> never
  throws, because the line never runs. A linter will still flag it; the
  engine will not, until it happens. And writing to a <code>const</code>
  that is still in its TDZ gives the third row's
  <code>ReferenceError</code>, not the second row's
  <code>TypeError</code>: the "is it initialised yet?" check comes first.
</p>

<h4>Freezing the value too</h4>
<p>
  If you want the contents locked as well, JavaScript has three levels of
  lock, each stronger than the last:
</p>
<table>
  <tr><th></th><th>Add a property</th><th>Delete a property</th><th>Change a property</th></tr>
  <tr><th><code>Object.preventExtensions(o)</code></th><td class="tone-no">no</td><td class="tone-yes">yes</td><td class="tone-yes">yes</td></tr>
  <tr><th><code>Object.seal(o)</code></th><td class="tone-no">no</td><td class="tone-no">no</td><td class="tone-yes">yes</td></tr>
  <tr><th><code>Object.freeze(o)</code></th><td class="tone-no">no</td><td class="tone-no">no</td><td class="tone-no">no</td></tr>
</table>
<p>
  A blocked change throws a <code>TypeError</code> in strict code (every
  module, class body and code box on this site). In a sloppy script it
  fails <em>silently</em>, which is worse. And all three locks are
  <b>shallow</b>: they lock this object's own slots, and any object a
  slot points at stays open.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const config = Object.freeze({ mode: "dark", sizes: [12, 16] });

try {
  config.sizes.push(20);
  config.mode = "light";
} catch (e) {
  console.log(e.name);
}
console.log(config.mode, config.sizes.length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>TypeError</code>, then <code>dark 2</code></li>
    <li data-choice="b"><code>light 3</code></li>
    <li data-choice="c"><code>TypeError</code>, then <code>dark 3</code></li>
    <li data-choice="d"><code>dark 3</code>, with no error</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>freeze</code> is shallow. <code>config.sizes</code> is a
      separate array that was never frozen, so <code>push</code> works and
      the length becomes 3. The next line writes to a slot of the frozen
      object itself, which throws a <code>TypeError</code> in strict code.
      Choice d is what a sloppy script would print: the write fails
      silently instead.
    </p>
  </div>
</div>

<h4>What freeze cannot reach</h4>
<p>
  Freezing all the way down means walking the object and freezing every
  object you reach: the "Freeze it all the way down" exercise. It has two
  traps. An object can contain itself, so you need a record of what you
  visited, and a frozen object may still hold an open one, so "already
  frozen" is not "done". Each reachable object is visited once: O(n) time
  in objects and properties, plus O(n) memory for the record. Even then,
  freeze only locks <em>properties</em>, and some objects keep their data
  elsewhere:
</p>
<div class="try">
  <pre><code>const cache = Object.freeze(new Map());
cache.set("a", 1);
console.log(cache.size);           <span class="c">// 1: a Map's entries are not properties</span>

const day = Object.freeze(new Date(0));
day.setFullYear(2000);
console.log(day.getFullYear());    <span class="c">// 2000: nor is a Date's time</span>

class Counter {
  #n = 0;
  bump() { return ++this.#n; }
}
const counter = Object.freeze(new Counter());
console.log(counter.bump(), counter.bump());   <span class="c">// 1 2: nor are private fields</span></code></pre>
</div>
<p class="sub">
  So "immutable" in JavaScript is something you build, not something a
  keyword gives you: <code>const</code> fixes the name,
  <code>freeze</code> fixes one object's properties.
</p>

<h3>Question 4: can you declare it twice?</h3>
<pre><code>var x = 1;
var x = 2;      <span class="c">// fine. no warning, no error, and now you have a bug to find</span>

let y = 1;
let y = 2;      <span class="c">// SyntaxError: Identifier 'y' has already been declared</span></code></pre>
<p>
  A name declared twice in one scope is almost always two people (or two
  afternoons) fighting over one variable, and <code>var</code> lets it
  pass. Look at <em>when</em> the <code>let</code> version fails: the
  duplicate is found while names are being collected, before a single
  line runs. Watch it by handing two small programs to the engine as
  text:
</p>
<div class="try">
  <pre><code>const withVar = 'console.log("line 1 ran"); var x = 1; var x = 2; console.log("x is", x);';
const withLet = 'console.log("line 1 ran"); let y = 1; let y = 2;';

new Function(withVar)();
try {
  new Function(withLet)();
} catch (e) {
  console.log(e.name);
}</code></pre>
</div>
<p class="sub">
  <code>line 1 ran</code> prints only once: the <code>let</code> program
  is rejected while it is compiled, so its first line never runs. It is
  the cleanest proof that
  <a href="/notes/execution-context">your code is read twice</a>.
</p>
<table>
  <tr>
    <th>In one scope</th>
    <th>Result</th>
  </tr>
  <tr>
    <th><code>var a</code> + <code>var a</code></th>
    <td class="tone-warn">allowed, silently</td>
  </tr>
  <tr>
    <th><code>var a</code> + <code>function a() {}</code> in a function or script</th>
    <td class="tone-warn">allowed: the function wins the creation phase</td>
  </tr>
  <tr>
    <th>a parameter <code>a</code> + <code>var a</code> in the body</th>
    <td class="tone-warn">allowed: the var adds nothing, <code>a</code> keeps the argument</td>
  </tr>
  <tr>
    <th>a parameter <code>a</code> + <code>let a</code> in the body</th>
    <td class="tone-no">SyntaxError</td>
  </tr>
  <tr>
    <th><code>let</code> / <code>const</code> / <code>class a</code> + anything named <code>a</code></th>
    <td class="tone-no">SyntaxError, whichever comes first</td>
  </tr>
  <tr>
    <th><code>function a() {}</code> + <code>var a</code> inside one block</th>
    <td class="tone-no">SyntaxError: in a block the function is block-scoped, like a <code>let</code></td>
  </tr>
  <tr>
    <th>a <code>let</code>, <code>const</code> or <code>class</code> of the same name in an <em>inner</em> block</th>
    <td class="tone-yes">allowed: that is shadowing, not redeclaring (a <code>var</code> there is not, as shown above)</td>
  </tr>
</table>

<h3>Loops: one box, or a fresh box per iteration</h3>
<p>
  Same loop, one keyword changed, two completely different results. Step
  through it and watch the boxes, not the numbers: the answer is about
  how many bindings exist, not about timing.
</p>

<div class="demo">
  <div class="demo__bar">var vs let in a loop: the same code, two memories</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="vl-code"></div>
        <div class="loop-bar"><i id="vl-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="vl-prev" type="button">&larr; Back</button>
          <button class="btn" id="vl-next" type="button">Next step &rarr;</button>
          <button class="btn" id="vl-play" type="button">Play</button>
          <button class="btn btn--ghost" id="vl-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">With var: bindings that exist</div>
          <div id="vl-p-var"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">With let: bindings that exist</div>
          <div id="vl-p-let"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Calling all three at the end</div>
          <div id="vl-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="vl-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "vl";
  var CODE = [
    "const fns = [];",
    "for (var|let i = 0; i < 3; i++) {",
    "  fns.push(function () { return i; });",
    "}",
    "fns.map(function (f) { return f(); });"
  ];
  var STEPS = [
    {"line":null,"panels":{"var":[],"let":[],"out":[]},"note":"One loop, written twice: once with var, once with let. Watch how many boxes each version creates."},
    {"line":1,"panels":{"var":[],"let":[],"out":[]},"note":"An empty array to collect three functions in."},
    {"line":2,"panels":{"var":["i = 0  (function-scoped, ONE box)"],"let":["i = 0  (iteration 1's own box)"],"out":[]},"note":"Iteration 1. var makes a single box on the function. let makes a box that belongs to THIS pass of the loop body."},
    {"line":3,"panels":{"var":["i = 0  (function-scoped, ONE box)","fn#1 -> the one box"],"let":["i = 0  (iteration 1's own box)","fn#1 -> iteration 1's box"],"out":[]},"note":"The function is stored. It does not copy i: it remembers WHICH box to read later."},
    {"line":2,"panels":{"var":["i = 1  (same box, overwritten)","fn#1 -> the one box"],"let":["i = 0  (iteration 1's box, frozen in place)","fn#1 -> iteration 1's box","i = 1  (iteration 2's NEW box)"],"out":[]},"note":"i++ runs. var overwrites its single box. let copies the value into a brand-new box for iteration 2, then increments the new box, and leaves the old one untouched."},
    {"line":3,"panels":{"var":["i = 1  (same box)","fn#1 -> the one box","fn#2 -> the one box"],"let":["i = 0  (iteration 1)","fn#1 -> iteration 1's box","i = 1  (iteration 2)","fn#2 -> iteration 2's box"],"out":[]},"note":"Second function stored. In the var column both functions now point at the same box."},
    {"line":2,"panels":{"var":["i = 2  (same box)","fn#1, fn#2 -> the one box"],"let":["i = 0 · i = 1 · i = 2  (three separate boxes)","fn#1 -> box 1","fn#2 -> box 2"],"out":[]},"note":"Third pass. Same story again."},
    {"line":3,"panels":{"var":["i = 2  (same box)","fn#1, fn#2, fn#3 -> the one box"],"let":["i = 0 · i = 1 · i = 2","fn#1 -> box 1","fn#2 -> box 2","fn#3 -> box 3"],"out":[]},"note":"Three functions stored in both versions."},
    {"line":2,"panels":{"var":["i = 3  <- the loop exits ON this value","fn#1, fn#2, fn#3 -> the one box"],"let":["i = 0 · i = 1 · i = 2","each fn -> its own box"],"out":[]},"note":"The condition fails at i = 3, so the loop stops. Note what the single var box is holding at that exact moment."},
    {"line":5,"panels":{"var":["one box, holding 3"],"let":["three boxes: 0, 1, 2"],"out":["var  ->  [3, 3, 3]","let  ->  [0, 1, 2]"]},"note":"Now the functions run. Each reads its box AS IT IS NOW. var has one box holding 3, so all three answer 3. let gave each iteration its own box, and those boxes never changed."}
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

<div class="try">
  <pre><code>const withVar = [];
for (var i = 0; i &lt; 3; i++) withVar.push(function () { return i; });

const withLet = [];
for (let j = 0; j &lt; 3; j++) withLet.push(function () { return j; });

console.log(withVar.map(function (f) { return f(); }));   <span class="c">// [3, 3, 3]</span>
console.log(withLet.map(function (f) { return f(); }));   <span class="c">// [0, 1, 2]</span></code></pre>
</div>
<p class="sub">
  Swap the stored functions for <code>setTimeout</code> callbacks and it
  is the same bug in its most common form: every timer reads the one
  shared <code>var</code> box, long after the loop has finished with it.
</p>

<h4>Deriving the per-iteration binding</h4>
<p>
  "<code>let</code> makes a new binding each iteration" is where most
  explanations stop. Rebuild the rule yourself instead, because the
  details it forces are exactly what the edge cases test. Start with the
  broken <code>var</code> loop and fix it by hand. Every callback needs
  its own box, and a <code>let</code> inside the body is a fresh box each
  pass, because the body is a block entered again every time:
</p>

<div data-play="closure-loop-block-copy"></div>

<p>
  One <code>i</code> on the outside, three <code>copy</code> boxes, one
  per pass, each kept alive by the callback made in that pass. That is
  the whole idea, and <code>for (let ...)</code> does it for you, with one
  complication. The counter itself cannot simply start fresh each pass
  the way <code>copy</code> does, because <code>i++</code> has to carry
  the count from one pass to the next. If each pass restarted from the
  initialiser, the loop would never end. So the engine copies: at the end
  of every pass it makes a new environment, copies the current value of
  each <code>let</code> from the loop header into it, and runs
  <code>i++</code> there. The specification calls this step
  CreatePerIterationEnvironment, and it also runs once just before the
  first test.
</p>

<h4>Why the copy happens before <code>i++</code></h4>
<p>
  The order matters, and you can derive it by trying the other one. If
  <code>i++</code> ran in the old environment and the value were copied
  afterwards, the callback made in pass one would see 1, not 0, because
  its box was incremented on the way out. You would get
  <code>[1, 2, 3]</code>. Copying first leaves every finished pass's box
  exactly as the body left it, and the increment lands in a box no
  callback has seen yet. That one ordering decision is what makes
  <code>[0, 1, 2]</code> come out.
</p>
<p>
  A second consequence: the copy takes whatever the box holds at the end
  of the body, so a change the body makes is carried forward, and the
  callback made in this pass sees it too.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const seen = [];
for (let i = 0; i &lt; 6; i++) {
  seen.push(() =&gt; i);
  i++;
}
console.log(seen.map((read) =&gt; read()).join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 3 5</code></li>
    <li data-choice="b"><code>0 2 4</code></li>
    <li data-choice="c"><code>6 6 6</code></li>
    <li data-choice="d"><code>2 4 6</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Each callback reads its own pass's box as it is at the end, not as
      it was when the callback was made. Pass one's box starts at 0 and the
      body bumps it to 1. That 1 is copied into pass two's new box, and
      only then does the header's <code>i++</code> make it 2. The body
      bumps it to 3, and so on. <code>0 2 4</code> is what you would get
      if each callback had captured a value instead of a box;
      <code>6 6 6</code> is the <code>var</code> answer.
    </p>
  </div>
</div>

<p>Step through it and watch three loop environments appear, each one a copy of the last:</p>

<div data-play="closure-loop-let-body-write"></div>

<h4>Dry run: the loop that prints 1 3 5</h4>
<table>
  <tr><th>Step</th><th>What runs</th><th>Environment in use</th><th><code>i</code> there</th><th>Callbacks so far</th></tr>
  <tr><td>1</td><td><code>let i = 0</code></td><td>E0, the header's</td><td>0</td><td>none</td></tr>
  <tr><td>2</td><td>copy before the first test</td><td>E1, a copy of E0</td><td>0</td><td>none</td></tr>
  <tr><td>3</td><td><code>0 &lt; 6</code>, then the body: push, <code>i++</code></td><td>E1</td><td>1</td><td>f1 &rarr; E1</td></tr>
  <tr><td>4</td><td>copy, then the header's <code>i++</code></td><td>E2, a copy of E1</td><td>1, then 2</td><td>f1 &rarr; E1</td></tr>
  <tr><td>5</td><td><code>2 &lt; 6</code>, body</td><td>E2</td><td>3</td><td>f2 &rarr; E2</td></tr>
  <tr><td>6</td><td>copy, then <code>i++</code></td><td>E3</td><td>3, then 4</td><td>f1, f2</td></tr>
  <tr><td>7</td><td><code>4 &lt; 6</code>, body</td><td>E3</td><td>5</td><td>f3 &rarr; E3</td></tr>
  <tr><td>8</td><td>copy, then <code>i++</code>; <code>6 &lt; 6</code> fails</td><td>E4</td><td>5, then 6</td><td>f1, f2, f3</td></tr>
  <tr><td>9</td><td>call f1, f2, f3</td><td>E1, E2, E3</td><td>1, 3, 5</td><td>printed: <code>1 3 5</code></td></tr>
</table>
<p class="sub">
  Five environments were made. E1 to E3 stay alive because a callback
  holds each of them. E0 and E4 are held by nothing, so the garbage
  collector can take them.
</p>

<h4>The initialiser keeps the first box</h4>
<p>
  The table has a detail worth a second look: E0, the environment the
  header's <code>let</code> created, is copied before the first test and
  never used again. A closure made <em>in the header</em> captures E0, so
  it is stuck on the starting value however far the loop runs:
</p>
<div class="try">
  <pre><code>const fromHeader = [];
for (let i = 0, first = () =&gt; i; i &lt; 3; i++) {
  fromHeader.push(first());
}
console.log(fromHeader);   <span class="c">// [0, 0, 0]: first() reads E0, which never changes</span>

const fromBody = [];
for (let i = 0; i &lt; 3; i++) {
  const now = () =&gt; i;
  fromBody.push(now());
}
console.log(fromBody);     <span class="c">// [0, 1, 2]: a fresh closure per pass reads that pass's box</span></code></pre>
</div>
<p class="sub">
  Nobody writes this, but it is the cleanest proof that
  "the variable <code>i</code>" in a <code>let</code> loop is not one
  variable. It is a chain of separate bindings that happen to share a
  name, each one a copy of the last.
</p>

<h4>const in a loop</h4>
<pre><code>for (const n of [1, 2, 3]) console.log(n * 2);   <span class="c">// fine: a fresh const every pass</span>
for (const k in { a: 1, b: 2 }) console.log(k);  <span class="c">// fine, for the same reason</span>

for (const i = 0; i &lt; 3; i++) console.log(i);   <span class="c">// prints 0, THEN TypeError on i++</span></code></pre>
<p class="sub">
  <code>for...of</code> and <code>for...in</code> make a new binding each
  pass and never reassign it, so <code>const</code> is the natural choice
  there. A counting loop has to reassign its counter, and the
  specification does not even put a <code>const</code> on its list of
  names to copy, since it can never change. The body runs once, and the
  first <code>i++</code> throws. A <code>let</code> inside a
  <code>while</code> body is fresh on every pass too, for the same reason
  the hand-made <code>copy</code> was: the body is a block entered again
  each time.
</p>

<h4>What it costs</h4>
<p>
  A per-iteration environment costs memory only while something keeps
  it. A loop that stores n callbacks keeps n small environments: O(n)
  memory, which is exactly the information you asked to keep, one value
  per callback. A loop whose closures are not stored leaves nothing
  behind. The <code>var</code> loop keeps one box instead of n only
  because it gives every callback the same, wrong answer.
</p>

<h3>The newest declaration: using</h3>
<p>
  There is now a fourth keyword in the same family. A
  <code>using</code> declaration is block-scoped and has a TDZ like
  <code>let</code>; like <code>const</code>, it must be initialised and
  cannot be reassigned. What it adds is a promise about the end of the
  block: when execution leaves it, by reaching the closing brace, by
  <code>return</code>, or by a thrown error, the engine calls the
  value's <code>[Symbol.dispose]()</code> method. Several
  <code>using</code> declarations in one block are disposed in reverse
  order, last declared first.
</p>
<pre><code>function open(name) {
  console.log("open " + name);
  return { [Symbol.dispose]() { console.log("close " + name); } };
}

{
  using first = open("a");
  using second = open("b");
  console.log("working");
}
<span class="c">// open a, open b, working, close b, close a</span></code></pre>
<p>
  It is the binding table from the top of this page with a fourth moment
  added, <b>disposed</b>, tied to the closing brace: the tool for files,
  locks and connections that must be released however the block exits.
  The value must have a <code>[Symbol.dispose]</code> method or be
  <code>null</code> or <code>undefined</code>, or the declaration throws a
  <code>TypeError</code>. It is not allowed at the top level of a classic
  script or directly in a <code>switch</code> case, and
  <code>await using</code> is its async twin.
</p>
<p class="sub">
  The proposal reached stage 4 at TC39 and is expected in the 2027
  edition of the language. MDN marks it Baseline from December 2026, and
  Node 24 supports it. Older browsers reject the whole file, so it stays
  out of the runnable boxes here.
</p>

<h3>At the top of a file</h3>
<p>
  At the top level of a classic script, <code>var</code> and function
  declarations become properties of the global object,
  <code>window</code> in a browser. <code>let</code>, <code>const</code>
  and <code>class</code> do not.
</p>
<pre><code><span class="c">// the top level of a classic &lt;script&gt; in a browser</span>
var greeting = "hi";
let name = "ana";

window.greeting;   <span class="c">// "hi"</span>
window.name;       <span class="c">// "": NOT "ana". let stayed off window; this is the tab's own name property</span></code></pre>
<p>
  That <code>window.name</code> line is a real trap: <code>window</code>
  already has hundreds of properties (<code>name</code>,
  <code>status</code>, <code>top</code>, <code>length</code>), and a
  top-level <code>var</code> with one of those names collides with the
  browser's own. <code>var name = 42; typeof name</code> gives
  <code>"string"</code>: you set the tab's name, which only stores
  strings.
</p>
<p>
  The trap belongs to classic scripts. In an ES module
  (<code>&lt;script type="module"&gt;</code>, or a module file in Node), a
  Node CommonJS file, which Node wraps in a function, a file a bundler
  has wrapped, or a code box on this site, the top level is not the
  global scope, so a top-level <code>var</code> makes no global property
  and <code>name</code> is just your variable. Where a classic script's
  top-level <code>let</code> and <code>const</code> go instead, and why
  two classic scripts that both declare <code>let config</code> collide,
  is in <a href="/notes/scope">Scope</a>, the next chapter.
</p>

<h3>Which one to write</h3>
<div class="sticky mint">
  <span class="ttl">Rule</span> <code>const</code> until the code forces
  you to reassign, then <code>let</code>. <code>var</code> only when you
  are reading someone else's old file.
</div>
<p>
  <code>const</code> first is not about speed. It is a note to the next
  reader: this name means the same thing on every line below. When every
  binding that <em>can</em> be <code>const</code> is, the few
  <code>let</code>s left stand out as the values that actually move,
  which is exactly where bugs live. ESLint's <code>prefer-const</code>
  and <code>no-var</code> rules enforce all of this for you.
</p>
<p>
  There is a respectable opposite camp: <code>let</code> by default, and
  <code>const</code> only for true constants such as
  <code>MAX_RETRIES</code>, because <code>const user = {}</code> misleads
  readers into thinking the object is frozen. Both styles are consistent;
  the cost is in mixing them. Neither camp writes <code>var</code>. Read
  it fluently, because old code is full of it, but there is nothing it
  does that <code>let</code> does not do more safely.
</p>

<h3>The traps, collected</h3>
<ul>
  <li>
    <b><code>let x = x + 1</code></b>, an inner
    <code>let count = count + 1</code>, or a default parameter that uses
    a later one: the name on the right is still in its TDZ.
  </li>
  <li>
    <b>A <code>var</code> loop with callbacks inside</b>: one shared box,
    read after the loop finished with it.
  </li>
  <li>
    <b>Thinking a <code>let</code> loop captures values</b>: each pass
    gets a live box, and writes in the body carry forward.
  </li>
  <li>
    <b><code>let</code> in a <code>case</code> of a
    <code>switch</code></b>: the whole switch is one block, so another
    case sees the binding in its TDZ, and a second <code>let</code> of the
    name is a redeclaration. Brace each case.
  </li>
  <li>
    <b>Expecting <code>const</code> to freeze an object</b>: it locks the
    arrow. <code>Object.freeze</code> goes one level down and never
    reaches Map entries, a Date's time or private fields.
  </li>
  <li>
    <b><code>const</code> in a counting <code>for</code> loop</b>: runs
    once, then throws on <code>i++</code>.
  </li>
  <li>
    <b>Top-level <code>var</code> named like a <code>window</code>
    property</b> (<code>name</code>, <code>status</code>): you are writing
    the browser's global.
  </li>
</ul>

<h3>Interview questions</h3>
<p>
  These four open many JavaScript screens. Each has a model answer you
  can say in under a minute, and the likely follow-up.
</p>

<h4>1. What is the difference between var, let and const?</h4>
<p>
  <b>Model answer.</b> "Four differences. Scope: <code>var</code> belongs
  to the nearest function, <code>let</code> and <code>const</code> to the
  nearest block. Initialisation: <code>var</code> starts as
  <code>undefined</code> as soon as its function starts;
  <code>let</code> and <code>const</code> are unreadable until their line
  runs, which is the temporal dead zone. Reassignment: <code>const</code>
  cannot be pointed at a new value, though the object it points at can
  still change. Redeclaration: in one scope, two <code>var</code>s of one
  name are allowed; anything involving <code>let</code> or
  <code>const</code> is a SyntaxError before the code runs."
</p>
<p>
  <b>Follow-up: is there any reason left to write var?</b> "Not in new
  code. The behaviours only <code>var</code> has are function scope, a
  property on the global object at the top of a classic script, and
  silent redeclaration, and none of them is something you want. I still
  read it fluently, because older code and some bundler output are full
  of it."
</p>

<h4>2. What does this print, and how do you fix it?</h4>
<pre><code>for (var i = 0; i &lt; 3; i++) {
  setTimeout(() =&gt; console.log(i), 0);
}</code></pre>
<p>
  <b>Model answer.</b> "3, 3, 3. <code>var</code> makes one
  <code>i</code> for the whole function, and the callbacks run after the
  loop has left it at 3. With <code>let</code> it prints 0, 1, 2: the
  header's binding is fresh per iteration, because the engine copies it
  into a new environment at the end of each pass, before
  <code>i++</code>."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates say "<code>let</code> captures the value of
  <code>i</code> at each iteration". It does not capture a value. Each
  pass gets its own live binding, and the closure reads that binding when
  it runs. Count to 6 with an extra <code>i++</code> in the body and the
  callbacks print 1, 3, 5, not 0, 2, 4. Saying "a fresh binding per iteration,
  copied forward before the update" is the answer that shows you know the
  mechanism.
</div>
<p>
  <b>Follow-up: fix it without let.</b> "Give each callback its own
  binding some other way. An immediately invoked function per pass,
  <code>(function (j) { setTimeout(() =&gt; console.log(j), 0); })(i)</code>,
  makes a new parameter each time. <code>setTimeout</code> also passes
  extra arguments to the callback, so
  <code>setTimeout((j) =&gt; console.log(j), 0, i)</code> works, and so
  does <code>[0, 1, 2].forEach</code>, since every call of its callback
  gets its own parameter."
</p>

<h4>3. Is a const object immutable?</h4>
<p>
  <b>Model answer.</b> "No. <code>const</code> fixes the binding, not the
  value. <code>const user = {}</code> followed by
  <code>user.name = "x"</code> is fine; <code>user = {}</code> is a
  TypeError. To lock the contents you need <code>Object.freeze</code>,
  which stops adding, deleting and changing properties, throwing in strict
  code and failing silently in sloppy code. It is shallow, so nested
  objects stay open."
</p>
<p>
  <b>Follow-up: how would you make it fully immutable, and what would
  still change?</b> "Write a deep freeze: freeze the object, then recurse
  into every value that is an object, keeping a WeakSet of visited
  objects so cycles stop. Do not use <code>Object.isFrozen</code> as the
  stop check, because a frozen shell can hold an open object. Even then,
  freeze only locks properties, so a Map's entries, a Date's time and
  private class fields can still change."
</p>

<h4>4. Why does const work in a for...of loop but throw in a counting for loop?</h4>
<pre><code>for (const n of [1, 2, 3]) console.log(n);     <span class="c">// 1 2 3</span>
for (const i = 0; i &lt; 3; i++) console.log(i);  <span class="c">// 0, then TypeError</span></code></pre>
<p>
  <b>Model answer.</b> "A <code>for...of</code> loop makes a fresh
  binding for every pass and initialises it once with the next value.
  Nothing assigns to it again, so <code>const</code> is fine. A counting
  loop's header binding is updated by <code>i++</code>. With
  <code>let</code>, the engine copies the binding into a new environment
  after each pass and <code>i++</code> assigns to the copy. With
  <code>const</code> the specification copies nothing, because a constant
  cannot change, so <code>i++</code> assigns to the constant itself: the
  body runs once, then the update throws a TypeError."
</p>
<p>
  <b>Follow-up: does a let declared inside a while loop's body get a
  fresh binding each pass too?</b> "Yes. The body is a block, and every
  time execution enters a block it gets a new scope with new bindings, so
  a callback made in each pass keeps its own. The copy step exists only
  for a <code>for</code> header, because the header's counter has to
  carry its value from one pass to the next; a binding declared in the
  body starts again from its own initialiser."
</p>

<p><b>How to recognise a declaration question in the wild:</b></p>
<ul>
  <li>"Cannot access 'x' before initialization": a TDZ read, often caused by a shadowing <code>let</code> further down the same block.</li>
  <li>Callbacks inside a loop that all report the last value: a shared <code>var</code> binding.</li>
  <li>"Identifier 'x' has already been declared" and nothing in that script ran: a redeclaration found at compile time, often across two classic scripts or two <code>case</code>s.</li>
  <li>An object declared with <code>const</code> that "somehow changed": someone expected <code>const</code> to freeze it.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "<code>var</code> is
  function-scoped and initialised to <code>undefined</code> straight away.
  <code>let</code> and <code>const</code> are block-scoped and stay in the
  TDZ until their line runs, because a block's names cover the whole
  block and a constant must never show two values. <code>const</code>
  fixes the binding, not the value. In a <code>for</code> loop,
  <code>let</code> gets a fresh binding per pass, copied forward before
  the update. So: <code>const</code> by default, <code>let</code> when I
  must reassign, and no <code>var</code>."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Fill in the created / initialised / assigned-again table for <code>var</code>, <code>let</code> and <code>const</code> from memory.</li>
    <li>Name the four places that stop a <code>var</code>, and say what happens when one <code>switch</code> case writes to a <code>let</code> declared in another.</li>
    <li>Say why <code>let count = count + 1</code> inside a block throws even when an outer <code>count</code> exists.</li>
    <li>Derive the TDZ from the two promises: one meaning per name per block, and a <code>const</code> that never shows two values.</li>
    <li>Say why a <code>let</code> loop copies the counter <em>before</em> <code>i++</code>, and predict what a write inside the body does.</li>
    <li>Say what <code>const</code> fixes, what <code>Object.freeze</code> fixes, and three things neither can reach.</li>
    <li>Explain why a top-level <code>var name</code> is a real trap in a classic script but not in a module.</li>
  </ul>
</div>`,
};
