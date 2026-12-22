import type { Chapter } from "../types";

export const scope: Chapter = {
  id: "scope",
  num: "B4",
  title: "Scope",
  short: "Scope",
  levels: ["beginner"],
  prerequisites: ["execution-context", "var-let-const"],
  practice: ["ex-where-declared", "ex-assign-walk", "ex-var-lands-where", "ex-shadow-lint"],
  ready: true,
  subtitle:
    "Which names a line of code can see, why that is fixed by where you wrote it, and how JavaScript finds a name, for reading and for writing.",
  body: `<h3>Scope is a question about names</h3>
<p>
  Every time a line of code uses a name, such as <code>total</code>,
  <code>user</code> or <code>render</code>, the engine has to answer one
  question: <b>which binding does this name mean, here?</b> A binding is
  a name paired with a box that holds a value;
  <a href="/notes/var-let-const">var, let and const</a> showed how
  declarations make them. The <b>scope</b> of a binding is the region of
  source code where that name reaches it.
</p>
<p>
  The definition has one important word in it: <em>source code</em>.
  Scope is a property of the text you wrote, not of the program while it
  runs, and the first section shows why it has to be.
</p>
<p>
  Three words get mixed up constantly, and keeping them apart is half of
  understanding this chapter:
</p>
<table>
  <tr>
    <th>Word</th>
    <th>The question it answers</th>
    <th>Decided by</th>
  </tr>
  <tr>
    <th>Scope</th>
    <td>Where can this name be seen?</td>
    <td>where the code is written</td>
  </tr>
  <tr>
    <th>Lifetime</th>
    <td>How long does the box exist?</td>
    <td>whether anything can still reach it</td>
  </tr>
  <tr>
    <th><code>this</code></th>
    <td>Which object is this call about?</td>
    <td>how the function was called</td>
  </tr>
</table>
<p class="sub">
  Only the first row is this chapter. Lifetime comes back at the end,
  because it is where scope hands over to closures. <code>this</code> has
  <a href="/notes/this-keyword">a chapter of its own</a>, and it is the one
  thing on the list that is <em>not</em> decided by where you wrote it.
</p>

<h3>Two possible rules: where it was written, or who called it</h3>
<p>
  Start with the smallest program that forces a choice: a function uses
  a name it does not declare, and is called from inside a function that
  does declare it. Decide what you expect, then run it.
</p>
<div class="try">
  <pre><code>const who = "global";

function report() {
  return who;
}

function caller() {
  const who = "caller";
  return report();       <span class="c">// called from inside here...</span>
}

console.log(caller());   <span class="c">// what happens?</span></code></pre>
</div>
<p>
  A language could resolve <code>who</code> inside <code>report</code>
  in two reasonable ways:
</p>
<ul>
  <li>
    <b>Look around where the function was written.</b>
    <code>report</code> sits at the top level, so its <code>who</code> is
    the top-level one, <code>"global"</code>. This is <b>lexical</b> (or
    static) scope.
  </li>
  <li>
    <b>Look at whoever is running when it is called.</b>
    <code>caller</code> is running and has a <code>who</code>, so the
    answer would be <code>"caller"</code>. This is <b>dynamic</b> scope.
  </li>
</ul>
<p>
  JavaScript prints <code>"global"</code>: calling a function does not
  lend it the caller's variables. Both rules exist in real languages.
  Bash's manual says plainly that it "uses dynamic scoping", and early
  Lisps did too. JavaScript, like almost every language designed since,
  picked the lexical rule, for reasons you rely on daily:
</p>
<ul>
  <li>
    <b>You can read a function on its own.</b> Under dynamic scope, what
    <code>report</code> returns depends on every function that might
    call it. Under lexical scope, the braces around it tell you.
  </li>
  <li>
    <b>Tools can be sure.</b> "Rename symbol", "unused variable" warnings
    and build tools that shorten names all need to know, from the text,
    which uses belong to which declaration.
  </li>
  <li>
    <b>The engine can work it out once</b>, while parsing, instead of
    searching on every call. The section on cost shows what that buys.
  </li>
  <li>
    <b>Functions can travel.</b> A callback handed to a timer or another
    module still means what its source says, wherever it finally runs.
  </li>
</ul>
<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Scope is lexical: a
  function sees the variables around where it was <em>written</em>, not
  where it was <em>called</em>. The only thing in JavaScript that looks
  at the call is <code>this</code>."
</div>

<h4>Where the link actually lives</h4>
<p>
  "The function remembers where it was written" is not a figure of
  speech. When the engine creates a function object, it stores a hidden
  reference to the scope that was current at that moment; the
  specification calls the slot <code>[[Environment]]</code>. Every later
  call builds a fresh scope for the body and sets that new scope's
  <b>outer reference</b> to the stored one. The spec's step reads "Set
  envRecord.[[OuterEnv]] to func.[[Environment]]", and nothing in it
  mentions the caller.
</p>
<p>
  Step through a version with two functions side by side.
  <code>report</code> is written at the top level; <code>inside</code> is
  written inside <code>caller</code>. Both are called from
  <code>caller</code>, but only the frame for <code>inside</code> says it
  can see <code>caller</code>'s frame, because only <code>inside</code>
  was written there.
</p>
<div data-play="scope-written-not-called"></div>
<p>
  That single rule gives you the rest of this chapter: the outward walk,
  shadowing, and, once a function is returned and called far away,
  closures, which are this link still working. Arrow functions even look
  up <code>this</code> through it, which is why they keep the
  <code>this</code> of the code around them.
</p>

<h3>The lookup, step by step</h3>
<p>
  <a href="/notes/execution-context">The execution context chapter</a>
  gave this walk a first look; here it is slowly, with the rules it
  implies. When a line uses a name, the engine checks the innermost scope
  first.
  If the name is declared there, it stops. If not, it follows the outer
  reference one level out and checks again, and keeps going until it
  finds a declaration or runs out of scopes. (The spec's version is a
  short recursive procedure, <code>GetIdentifierReference</code>.)
  Step through four lookups from one line:
</p>

<div class="demo">
  <div class="demo__bar">Four names, one line — walking the chain outward</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="sc-code"></div>
        <div class="loop-bar"><i id="sc-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="sc-prev" type="button">&larr; Back</button>
          <button class="btn" id="sc-next" type="button">Next step &rarr;</button>
          <button class="btn" id="sc-play" type="button">Play</button>
          <button class="btn btn--ghost" id="sc-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Looking for</div>
          <div id="sc-p-want"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">The chain, innermost first</div>
          <div id="sc-p-chain"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Result</div>
          <div id="sc-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="sc-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "sc";
  var CODE = [
    "const city = \\"Pune\\";",
    "function outer() {",
    "  const name = \\"Ana\\";",
    "  function inner() {",
    "    const age = 29;",
    "    console.log(age, name, city, zip);",
    "  }",
    "  inner();",
    "}",
    "outer();"
  ];
  var CHAIN = ["inner(): age", "outer(): name, inner", "top level: city, outer"];
  function chain(marks) {
    return CHAIN.map(function (c, k) { return (marks[k] || "  ") + " " + c; });
  }
  var STEPS = [
    {"line":null,"panels":{"want":[],"chain":chain([]),"out":[]},"note":"Three scopes, nested: the top level, outer(), and inner() inside it. The chain on the right is fixed by that nesting in the source — before any of it runs."},
    {"line":10,"panels":{"want":[],"chain":chain([]),"out":[]},"note":"outer() is called, and then inner(). Each call builds a fresh scope whose outer reference is where the function was written. The line we care about is line 6."},
    {"line":6,"panels":{"want":["age"],"chain":chain(["✓"]),"out":["age -> 29, from inner()"]},"note":"age: check inner() first. It is declared right there. Found on the first try — the search stops immediately."},
    {"line":6,"panels":{"want":["name"],"chain":chain(["✗","✓"]),"out":["age -> 29, from inner()","name -> \\"Ana\\", one level out"]},"note":"name: not declared in inner(). Follow the outer reference to outer() — declared there. One hop."},
    {"line":6,"panels":{"want":["city"],"chain":chain(["✗","✗","✓"]),"out":["age -> 29, from inner()","name -> \\"Ana\\", one level out","city -> \\"Pune\\", two levels out"]},"note":"city: not in inner(), not in outer(), found at the top level. Two hops. Every scope in between was checked, in order."},
    {"line":6,"panels":{"want":["zip"],"chain":chain(["✗","✗","✗"]),"out":["age -> 29, from inner()","name -> \\"Ana\\", one level out","city -> \\"Pune\\", two levels out","zip -> ReferenceError: zip is not defined"]},"note":"zip: not in any scope. The top level has no outer reference, so the search runs out — ReferenceError. Nothing was ever searched inward or sideways."}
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
    }, 1500);
  });
  render();
})();
</script>

<h4>Dry run: resolving four names from inside <code>inner()</code></h4>
<p>Same snippet as the demo above, laid out as a static trace: one row per name, one column per scope checked.</p>
<table>
  <tr><th>Name</th><th>Checked in <code>inner()</code></th><th>Checked in <code>outer()</code></th><th>Checked at top level</th><th>Found in</th><th>Result</th></tr>
  <tr><td><code>age</code></td><td>✓ found</td><td>—</td><td>—</td><td><code>inner()</code></td><td>29</td></tr>
  <tr><td><code>name</code></td><td>✗</td><td>✓ found</td><td>—</td><td><code>outer()</code>, one hop out</td><td>"Ana"</td></tr>
  <tr><td><code>city</code></td><td>✗</td><td>✗</td><td>✓ found</td><td>top level, two hops out</td><td>"Pune"</td></tr>
  <tr><td><code>zip</code></td><td>✗</td><td>✗</td><td>✗</td><td>nowhere: the top level has no outer reference</td><td><code>ReferenceError: zip is not defined</code></td></tr>
</table>
<p class="sub">
  Every lookup starts over from <code>inner()</code>; finding
  <code>name</code> one hop out gives the next name no shortcut.
</p>

<p>Three rules fall out of that walk, and none of them has to be memorised separately:</p>
<ul>
  <li>
    <b>Outward only.</b> A scope links to its outer scope and to none of
    the scopes inside it, so there is no path inward. A variable declared
    inside a function is invisible to the code that called it.
  </li>
  <li>
    <b>Never sideways.</b> Two functions written side by side both point
    out to the same parent, not at each other, so neither can see the
    other's locals, even when one calls the other.
  </li>
  <li>
    <b>The first match wins.</b> The search stops at the nearest
    declaration, so an inner declaration hides an outer one of the same
    name.
  </li>
</ul>
<pre><code>function a() { const onlyA = 1; return b(); }
function b() { return typeof onlyA; }   <span class="c">// "undefined": a's locals are not on b's chain</span></code></pre>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const label = "top";

function make() {
  const label = "make";
  return function show() {
    return label;
  };
}

function run(fn) {
  const label = "run";
  return fn();
}

const show = make();
console.log(run(show));
console.log(run(() =&gt; label));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>run</code>, then <code>run</code></li>
    <li data-choice="b"><code>top</code>, then <code>top</code></li>
    <li data-choice="c"><code>make</code>, then <code>top</code></li>
    <li data-choice="d"><code>make</code>, then <code>run</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both functions are called by <code>run</code>, and neither cares.
      <code>show</code> was written inside <code>make</code>, so its
      chain is show &rarr; make &rarr; top: <code>"make"</code>, even
      though <code>make</code> has returned. The arrow was written at the
      top level: <code>"top"</code>. <code>run</code>'s
      <code>label</code> is on neither chain.
    </p>
  </div>
</div>

<h3>What makes a new scope</h3>
<p>
  The walk needs scopes to walk through. Here is every kind of box the
  language makes, from the outside in, for code loaded as a module:
</p>

<figure>
  <svg
    viewBox="0 0 720 380"
    class="dg"
    role="img"
    aria-label="Nested scopes drawn as boxes inside boxes: the global environment contains a module scope, which contains a function scope, which contains a block scope. An arrow from inside the block points outward through every wall."
  >
    <g class="rough">
      <rect class="boxy" x="20" y="20" width="680" height="340" rx="12" />
      <rect class="box" x="50" y="70" width="620" height="270" rx="10" />
      <rect class="box" x="80" y="120" width="560" height="200" rx="10" />
      <rect class="boxg" x="110" y="170" width="500" height="130" rx="10" />
    </g>
    <text class="lbl" x="40" y="50">GLOBAL: built-ins, and classic scripts' top-level names</text>
    <text class="lbl" x="70" y="100">MODULE: one per file, all of its top-level names</text>
    <text class="lbl" x="100" y="150">FUNCTION: one per call, params, var, its own let/const</text>
    <text class="lbl" x="130" y="200">BLOCK: one per entry, let / const / class</text>
    <text class="sm" x="130" y="228">if, for, while, try, catch, switch, a bare { }</text>
    <text class="sm" x="130" y="254">code in here sees every box around it</text>
    <text class="sm" x="130" y="278">and never a box inside it</text>
    <line class="lng" x1="590" y1="288" x2="590" y2="36" marker-end="url(#arrow)" />
    <text class="sm" x="602" y="42">lookup</text>
  </svg>
  <figcaption>
    Four sizes of box, each created by different syntax. Lookup moves
    outward only, through the walls, from the box the code is in. In a
    classic script there is no module box: a top-level function's scope
    points straight at the global environment.
  </figcaption>
</figure>

<table>
  <tr>
    <th>Scope</th>
    <th>Created</th>
    <th>Holds</th>
  </tr>
  <tr>
    <th>Global environment</th>
    <td>once per page, worker or Node process</td>
    <td>built-ins such as <code>Array</code> and <code>console</code>; in classic scripts, every script's top-level declarations</td>
  </tr>
  <tr>
    <th>Module</th>
    <td>once per module file, however many files import it</td>
    <td>everything declared at the top of the file, <code>var</code> included; only <code>export</code> lets anything out</td>
  </tr>
  <tr>
    <th>Function</th>
    <td>on <em>every call</em></td>
    <td>parameters, every <code>var</code> in the body however deep, and the body's own <code>let</code>, <code>const</code>, <code>class</code> and functions; ordinary (non-arrow) functions also get <code>arguments</code> and <code>this</code></td>
  </tr>
  <tr>
    <th>Block</th>
    <td>each time execution enters the braces</td>
    <td><code>let</code>, <code>const</code>, <code>class</code>; in strict code, function declarations too</td>
  </tr>
</table>
<p>
  A few scopes are easy to miss, because nobody writes braces for them:
</p>
<ul>
  <li>
    <b>A <code>catch</code> parameter</b> is scoped to its catch block.
    After the <code>try</code>/<code>catch</code>, <code>err</code> does
    not exist.
  </li>
  <li>
    <b>A named function expression</b>, and a named class expression,
    gets a tiny scope holding just its own name, visible inside and
    nowhere else: <code>const C = class Named { ... }</code> can say
    <code>Named</code> in its methods, while the outside world only has
    <code>C</code>.
  </li>
  <li>
    <b>Parameters with defaults</b> get a scope between the outer one and
    the body. It rarely matters, and when it does it is surprising;
    <a href="/notes/scope-functions">the intermediate chapter</a> has the
    example.
  </li>
  <li>
    <b>A class <code>static { }</code> block</b> is a wall for
    <code>var</code>, exactly like a function body.
  </li>
</ul>

<h3>Block, function, module: walls of different strength</h3>
<p>
  The table above says which syntax <em>creates</em> a scope. The other
  half of the question is which declarations a given wall <em>stops</em>.
  Each keyword binds its name in the nearest enclosing scope of a
  particular kind, and the kinds differ:
</p>
<table>
  <tr><th>Declaration</th><th>Binds in the nearest...</th></tr>
  <tr><td><code>var</code></td><td>function body or class static block; with neither around it, the module, or the global scope in a classic script</td></tr>
  <tr><td><code>let</code>, <code>const</code>, <code>class</code></td><td>scope of any kind: block, function body, module or global</td></tr>
  <tr><td>function declaration</td><td>in strict code, any scope, like <code>let</code>; sloppy code adds a legacy twist that <a href="/notes/scope-functions">the intermediate chapter</a> covers</td></tr>
  <tr><td>parameters, <code>import</code></td><td>the function itself; the module itself</td></tr>
</table>
<p>
  The odd one out is <code>var</code>, and history explains it.
  JavaScript was designed in 1995 without block scope; <code>let</code>
  and <code>const</code> arrived in ES2015. <code>var</code> kept its
  original rule: it walks straight out of every <code>if</code>,
  <code>for</code>, <code>try</code> and bare <code>{ }</code> until it
  reaches a function body.
</p>
<pre><code>function check(order) {
  if (order.paid) {
    var note = "paid";       <span class="c">// binds in check(), not in the if</span>
    let stamp = Date.now();  <span class="c">// binds in the if block</span>
  }
  return [note, typeof stamp];
}
check({ paid: true });       <span class="c">// ["paid", "undefined"]</span>
check({ paid: false });      <span class="c">// [undefined, "undefined"]: note exists, never assigned</span></code></pre>
<p>Two consequences follow directly from "var passes through blocks":</p>
<ul>
  <li>
    <b>A <code>var</code> in a loop body is one variable for the whole
    loop</b>, shared by every iteration and readable after it. A
    <code>let</code> there is a fresh binding each time the body is
    entered. Every "all my callbacks print 3" bug comes from the first row.
  </li>
  <li>
    <b>A <code>var</code> cannot cross a <code>let</code> of the same
    name</b>, as <a href="/notes/var-let-const">var, let and const</a>
    showed: if it would pass through, or land in, a scope holding that
    name as a <code>let</code> or <code>const</code>, the file is a
    SyntaxError.
  </li>
</ul>
<p>
  A module is the strongest wall at file level. Everything declared at
  its top, <code>var</code> included, belongs to that module alone, and
  other files get it only through <code>export</code> and
  <code>import</code>.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function scan(items) {
  for (var i = 0; i &lt; items.length; i++) {
    var last = items[i];
    let seen = true;
  }
  console.log(i, last, typeof seen);
}
scan(["a", "b"]);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>2 b undefined</code></li>
    <li data-choice="b"><code>2 b boolean</code></li>
    <li data-choice="c"><code>1 b undefined</code></li>
    <li data-choice="d">A <code>ReferenceError</code>: <code>i</code> is not defined after the loop</li>
  </ul>
  <div class="predict__why">
    <p>
      Both <code>var</code>s walk out of the loop and bind in
      <code>scan</code>, so afterwards <code>i</code> holds the value
      that ended the loop, <code>2</code>, and <code>last</code> the final
      item. <code>seen</code> is a <code>let</code>: it lived in the loop
      body's block. No scope on the chain declares it, and
      <code>typeof</code> answers <code>"undefined"</code> for such a name
      instead of throwing.
    </p>
  </div>
</div>

<h3>Shadowing</h3>
<p>
  <a href="/notes/var-let-const">var, let and const</a> met shadowing in
  passing; the walk explains it. Declare a name in an inner scope that
  already exists further out, and the inner one <b>shadows</b> the outer:
  from inside, the search stops at the inner declaration and never
  reaches the outer one. The outer
  binding is not changed, overwritten or touched. It is just unreachable
  by that name from in there.
</p>
<div class="try">
  <pre><code>let x = "outer";
function show() {
  let x = "inner";
  console.log(x);
}
show();
console.log(x);   <span class="c">// what happens?</span></code></pre>
</div>
<p class="sub">
  <code>"inner"</code>, then <code>"outer"</code>: two separate bindings
  that happen to share a name. This is also why nested loops can both
  use <code>let i</code>: each inner <code>i</code> shadows the outer one
  for the length of its block.
</p>
<p>
  Once a name is shadowed, there is no syntax for "the <code>x</code>
  one level out". The one escape hatch works for some globals only; the
  section on the global scope explains which.
</p>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let count = 0;

function bump() {
  count = count + 1;
  if (count &gt; 0) {
    let count = 100;
    count = count + 1;
  }
  return count;
}

console.log(bump(), bump(), count);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>101 102 2</code></li>
    <li data-choice="b"><code>101 101 0</code></li>
    <li data-choice="c"><code>1 1 0</code></li>
    <li data-choice="d"><code>1 2 2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The first line of <code>bump</code> finds no <code>count</code> in
      the function, so the read and the write both reach the top-level
      one. Inside the <code>if</code>, a new <code>let count</code>
      shadows it: <code>101</code> goes into the block's own binding,
      gone at the closing brace. <code>return count</code> is outside the
      block, so it reads the top-level binding: <code>1</code>, then
      <code>2</code>, which is also where the top-level
      <code>count</code> ends.
    </p>
  </div>
</div>

<h4>What you can shadow: more than you would guess</h4>
<pre><code>function odd() {
  let undefined = 5;     <span class="c">// legal: undefined is a global property, not a keyword</span>
  return undefined;      <span class="c">// 5</span>
}

function greet(name) {
  if (name) {
    let name = "inner";  <span class="c">// legal: a new block, so it shadows the parameter</span>
  }
}

function clash(name) {
  let name = "x";        <span class="c">// SyntaxError: same scope as the parameter</span>
}</code></pre>
<p class="sub">
  <code>undefined</code>, <code>NaN</code> and <code>Infinity</code> are
  ordinary global names, so any inner scope can shadow them; you will
  meet it in trick questions. Declaring a parameter's name again with
  <code>let</code> in the function's own top-level scope is a
  redeclaration, not shadowing.
</p>
<p>
  Shadowing is sometimes clean, as with a short-lived <code>i</code> in
  a nested loop, and a steady source of bugs: you meant the outer
  <code>user</code> and got the inner one, or "updated" a variable that
  was a different variable all along. ESLint's <code>no-shadow</code>
  rule flags it. The nastiest version, where the inner name is still in
  its TDZ, is in <a href="/notes/var-let-const">var, let and const</a>.
</p>

<h3>Writing walks the chain too</h3>
<p>
  Everything so far was about <em>reading</em> a name. Assignment uses
  exactly the same search: <code>count = 5</code> finds the nearest
  declared <code>count</code> and writes <em>there</em>, which may be
  several scopes out.
</p>
<pre><code>let count = 0;
function outer() {
  function inner() {
    count = 5;          <span class="c">// no declaration here or in outer: writes the top-level count</span>
  }
  inner();
}
outer();
console.log(count);     <span class="c">// 5</span></code></pre>
<p>
  That is how an inner function updates shared state, and also how one
  function quietly changes a variable another was relying on.
</p>
<p>
  The interesting case is when the search <b>finds nothing</b>. Reading
  an undeclared name throws a <code>ReferenceError</code>; only
  <code>typeof</code> may ask about one. Writing to one depends on the
  mode. The code boxes here run as strict code, so start with that:
</p>
<div class="try">
  <pre><code>function tally() {
  let total = 0;
  totl = 10;            <span class="c">// a typo: no declaration anywhere on the chain</span>
  return total;
}

try {
  tally();
} catch (err) {
  console.log(err.name + ": " + err.message);
}</code></pre>
</div>
<p class="sub">
  A <code>ReferenceError</code> on the line with the typo, which is what
  you want. Strict mode is automatic in every ES module and class body,
  and opt-in with <code>"use strict"</code> elsewhere. A sloppy classic
  script instead lets the failed search reach the global scope and
  <b>creates a brand-new property on the global object</b>:
</p>
<pre><code><span class="c">// a classic script with no "use strict"</span>
function tally() {
  let total = 0;
  totl = 10;            <span class="c">// no declaration anywhere on the chain</span>
  return total;
}
tally();                <span class="c">// 0, and no error</span>
typeof totl;            <span class="c">// "number": the typo is now window.totl</span></code></pre>
<p>
  The typo lives on as a global that every script on the page can see,
  and nothing tells you. MDN's strict mode page puts this first among the
  mistakes strict mode turns into errors: strict mode "makes it
  impossible to accidentally create global variables". The same leak
  hides in a favourite interview line:
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output (this site runs code as strict code)</p>
  <pre><code>function setup() {
  try {
    var a = b = 5;
    return "a is " + a;
  } catch (err) {
    return err.name;
  }
}

console.log(setup());
console.log(typeof a, typeof b);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a is 5</code>, then <code>undefined number</code></li>
    <li data-choice="b"><code>ReferenceError</code>, then <code>undefined undefined</code></li>
    <li data-choice="c"><code>a is 5</code>, then <code>number number</code></li>
    <li data-choice="d"><code>ReferenceError</code>, then <code>undefined number</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The line reads as <code>var a = (b = 5)</code>. Only
      <code>a</code> is declared; <code>b = 5</code> assigns to a name no
      scope declares, which in strict code throws before <code>a</code>
      gets anything, so the catch returns <code>err.name</code>. Outside,
      <code>a</code> was local to <code>setup</code> and <code>b</code>
      never existed. In a sloppy classic script you get choice (a):
      <code>b</code> silently becomes a global.
    </p>
  </div>
</div>

<p>
  When the search finds a <code>const</code>, the write fails there with
  a <code>TypeError</code>, even from three functions away, in sloppy
  and strict code alike.
</p>

<h3>The global scope has two halves</h3>
<p>
  Every chain ends at the same place, so everything there is visible to
  all the code that shares it: yours, your libraries', and every
  third-party script on the page. That is the real argument against
  globals: each one is a name other code can read, overwrite or collide
  with. The end of the chain is also where scopes and objects meet. The
  top level of a classic script is one global environment built from
  two parts, checked in a fixed order:
</p>

<figure>
  <svg
    viewBox="0 0 720 330"
    class="dg"
    role="img"
    aria-label="The global environment drawn as one box with two halves: a declarative half holding top-level let, const and class, checked first, and an object half that is the global object, holding built-ins, var and function declarations and implicit globals. Two classic scripts and one module point up into it."
  >
    <g class="rough">
      <rect class="boxy" x="20" y="20" width="680" height="172" rx="12" />
      <rect class="boxg" x="40" y="64" width="300" height="110" rx="8" />
      <rect class="box" x="380" y="64" width="300" height="110" rx="8" />
      <rect class="box" x="40" y="240" width="190" height="56" rx="8" />
      <rect class="box" x="265" y="240" width="190" height="56" rx="8" />
      <rect class="box" x="490" y="240" width="190" height="56" rx="8" />
    </g>
    <text class="lbl" x="40" y="48">GLOBAL ENVIRONMENT, one per page, worker or process</text>
    <text class="lbl" x="56" y="90">1. declarative half, checked first</text>
    <text class="sm" x="56" y="116">top-level let, const, class</text>
    <text class="sm" x="56" y="138">of every classic script</text>
    <text class="sm" x="56" y="160">real bindings, not properties</text>
    <text class="lbl" x="396" y="90">2. object half: globalThis</text>
    <text class="sm" x="396" y="116">built-ins: Array, console, name...</text>
    <text class="sm" x="396" y="138">top-level var and function</text>
    <text class="sm" x="396" y="160">implicit globals, globalThis.x = ...</text>
    <text class="lbl" x="56" y="274">classic script a.js</text>
    <text class="lbl" x="281" y="274">classic script b.js</text>
    <text class="lbl" x="506" y="274">module app.js</text>
    <line class="ln" x1="135" y1="238" x2="135" y2="196" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="238" x2="360" y2="196" marker-end="url(#arrow)" />
    <line class="lng" x1="585" y1="238" x2="585" y2="196" marker-end="url(#arrow)" />
    <text class="sm" x="40" y="318">scripts add their top-level names to the halves</text>
    <text class="sm" x="490" y="318">reads both, adds nothing</text>
  </svg>
  <figcaption>
    One global environment, two halves. A lookup that reaches the top
    asks the declarative half first and the object half second. Classic
    scripts put their top-level names into it; a module has its own
    scope in between and only reads from it.
  </figcaption>
</figure>

<table>
  <tr><th></th><th>Declarative half</th><th>Object half</th></tr>
  <tr><th>What it is</th><td>a plain scope, not an object</td><td>the global object: <code>globalThis</code>, also called <code>window</code> in a page and <code>self</code> in a worker</td></tr>
  <tr><th>What lands there</th><td>top-level <code>let</code>, <code>const</code>, <code>class</code> of every classic script</td><td>built-ins, top-level <code>var</code> and function declarations, implicit globals, anything written as <code>globalThis.x = ...</code></td></tr>
  <tr><th>Readable as <code>window.x</code>?</th><td>no</td><td>yes</td></tr>
  <tr><th>Can <code>delete</code> remove it?</th><td>no</td><td><code>var</code> and function globals: no; implicit globals and assigned properties: yes</td></tr>
  <tr><th>Lookup order</th><td>first</td><td>second</td></tr>
</table>
<p>
  The spec's global lookup asks the declarative half first and the
  object only if that fails. So although <code>window</code> already has
  a <code>name</code> property (the tab's name), a top-level
  <code>let name = "ana"</code> works: your binding is found first.
</p>
<pre><code><span class="c">// a classic script in a browser, no "use strict"</span>
var fromVar = "global var";
let fromLet = "global let";
implied = "no keyword";        <span class="c">// an implicit global</span>

window.fromVar;                <span class="c">// "global var"   a property of the global object</span>
window.fromLet;                <span class="c">// undefined      a binding, not a property</span>
window.implied;                <span class="c">// "no keyword"</span>
delete window.fromVar;         <span class="c">// false          var globals cannot be deleted</span>
delete window.implied;         <span class="c">// true           implicit globals can</span></code></pre>

<h4>Reaching a shadowed global</h4>
<p>
  The object half is an object, and an object can be named. That makes
  it the one escape hatch for a shadowed name, and only for what lives in
  that half:
</p>
<pre><code><span class="c">// the same classic script, continued</span>
function look() {
  const fromVar = "local";
  const fromLet = "local";
  console.log(globalThis.fromVar);   <span class="c">// "global var": reached through the object</span>
  console.log(globalThis.fromLet);   <span class="c">// undefined: the declarative half has no name</span>
}
look();</code></pre>
<p class="sub">
  Shown, not runnable, on purpose: the code boxes here run your code
  inside a function in a Web Worker, where a top-level <code>var</code>
  is a local and lands on no object.
</p>

<h4>Modules, workers and Node</h4>
<ul>
  <li>
    <b>A module</b> has its own scope between its code and the global
    environment, so nothing it declares reaches either half. It can
    still <em>read</em> both, because a module scope's outer reference is
    the global environment: it sees the built-ins, and even a classic
    script's top-level <code>let config</code>.
  </li>
  <li>
    <b>A worker</b> has its own global environment, separate from the
    page's, whose global object is <code>self</code>.
    <code>globalThis</code> works in pages, workers and Node alike.
  </li>
  <li>
    <b>A Node CommonJS file</b> is wrapped in a function before it runs,
    so its top-level <code>var</code> stays in the file.
  </li>
</ul>
<p>
  Staying off <code>window</code> is not the same as being private.
  Every classic script shares the declarative half, so the redeclaration
  rules from <a href="/notes/var-let-const">var, let and const</a> apply
  across files:
</p>
<pre><code><span class="c">// a.js, loaded with &lt;script src="a.js"&gt;</span>
let config = { theme: "dark" };

<span class="c">// b.js, loaded after it</span>
let config = { debug: true };   <span class="c">// SyntaxError: Identifier 'config' has already been declared</span>
                                <span class="c">// and none of b.js runs, not even its first line</span></code></pre>
<p class="sub">
  A <code>var config</code> in <code>b.js</code> collides the same way.
  Only a module, or a file wrapped in a function, has a top level of its
  own.
</p>

<h3>Scope as a wall: keeping names private</h3>
<p>
  Because nothing can see into a scope from outside, a scope is the
  simplest privacy tool JavaScript has. The history of how people used
  it is a tour of the language:
</p>
<pre><code><span class="c">// 1. Before 2015: a function scope, called immediately (an IIFE)</span>
var counter = (function () {
  var count = 0;                      <span class="c">// invisible outside this function</span>
  return { inc: function () { return ++count; } };
})();

<span class="c">// 2. With let and const: any block is enough for temporary names</span>
{
  const temp = expensiveSetup();
  window.app = build(temp);           <span class="c">// temp is gone after the brace</span>
}

<span class="c">// 3. Today: a module. The file IS the wall; export is the only door</span>
let count = 0;                        <span class="c">// private to this file</span>
export function inc() { return ++count; }</code></pre>
<p>
  The IIFE, an Immediately Invoked Function Expression, was everywhere
  before modules because a function was the only wall
  <code>var</code> respected: wrap the whole file in one, return just
  what should be public, and nothing else leaked into the global scope.
  You will still meet it in older code and bundler output. For new code,
  modules do the same job with no ceremony.
</p>
<p>
  The same trick was the old fix for
  <a href="/notes/var-let-const">the <code>var</code> loop</a>: one IIFE
  per iteration, taking the current value as a parameter, so each
  callback got a scope, and a box, of its own.
</p>
<pre><code>for (var i = 0; i &lt; 3; i++) {
  (function (j) {                          <span class="c">// a new function scope per pass...</span>
    setTimeout(function () { console.log(j); }, 0);
  })(i);                                   <span class="c">// ...holding this pass's value</span>
}
<span class="c">// 0 1 2: what let now does for you, by hand</span></code></pre>
<p class="sub">
  The IIFE in step 1 is also the first closure most people ever wrote:
  <code>inc</code> keeps using <code>count</code> after the function that
  declared it has returned. Why that works is
  <a href="/notes/closures">the closures chapter</a>.
</p>

<h3>Things that bend scope, and why not to use them</h3>
<p>
  Lexical scope's big promise is that you can work out every name from
  the source alone. Three features break that promise. They are worth
  recognising, mostly so you can explain why nobody uses them.
</p>
<pre><code>function f() {
  eval("var added = 1");    <span class="c">// direct eval, sloppy mode: adds a var to f's scope</span>
  return typeof added;      <span class="c">// "number": a name that appears nowhere in f's source</span>
}

function g(settings) {
  with (settings) {         <span class="c">// puts an OBJECT on the scope chain</span>
    return size;            <span class="c">// settings.size? or an outer size? depends on the object</span>
  }
}

function h() {
  const secret = "local";
  return new Function("return secret")();   <span class="c">// ReferenceError, or a global secret</span>
}</code></pre>
<ul>
  <li>
    <b>Direct <code>eval</code></b> runs a string as code <em>in the
    current scope</em>: it can read your locals and, in sloppy mode, add
    new <code>var</code>s to them. In strict mode its <code>var</code>s
    stay inside the evaluated code, and an indirect call such as
    <code>(0, eval)(code)</code> or <code>eval?.(code)</code> runs in the
    global scope and cannot see your locals at all.
  </li>
  <li>
    <b><code>with</code></b> adds an object's properties to the chain, so
    the same name means a property or a variable depending on what the
    object holds at runtime. It is a SyntaxError in strict mode, so it
    cannot appear in a module or a class.
  </li>
  <li>
    <b><code>new Function(...)</code></b> goes the other way: the
    function it builds is scoped to the <em>global</em> scope, whatever
    scope you created it in. It cannot see your locals.
  </li>
</ul>

<h3>What a name lookup costs</h3>
<p>
  Read literally, the walk sounds slow: a name declared <i>d</i> scopes
  out costs <i>d</i> failed checks, so a lookup is O(<i>d</i>), paid on
  every use. That is the right model for how the language
  <em>behaves</em>, and the wrong one for what the engine <em>does</em>.
</p>
<p>
  Because scope is lexical, the parser already knows, for every name in
  a function, which declaration it belongs to and how far out that
  declaration sits, so the engine never searches by name at runtime.
  Variables no inner function uses can live in registers; the ones an
  inner function does use are kept in small heap objects (V8 calls them
  <em>contexts</em>), and each use compiles to a fixed address. Here is
  what Node 22 prints for <code>inner</code> with
  <code>node --print-bytecode --print-bytecode-filter=inner</code>,
  with addresses and source positions removed (other versions may name
  the instructions differently):
</p>
<pre><code>function outer() {
  const city = "Pune";
  function middle() {
    const name = "Ana";
    function inner() {
      return city + name;
    }
    return inner;
  }
  return middle();
}
outer()();

<span class="c">// bytecode for inner:</span>
<span class="c">//   LdaImmutableContextSlot &lt;context&gt;, [2], [1]   city: slot 2, one context up</span>
<span class="c">//   ThrowReferenceErrorIfHole [0]                 the TDZ check for city</span>
<span class="c">//   Star0                                         keep city in a register</span>
<span class="c">//   LdaImmutableCurrentContextSlot [2]            name: slot 2, current context</span>
<span class="c">//   ThrowReferenceErrorIfHole [1]                 the TDZ check for name</span>
<span class="c">//   Add r0, [0]                                   city + name</span>
<span class="c">//   Return</span></code></pre>
<p>
  The depth is a number baked into the instruction: no loop over
  scopes, no comparison of names, just a fixed couple of pointer hops
  decided before the code runs. (<code>inner</code> stores nothing for
  anyone, so it gets no context of its own, and <code>city</code> is one
  context hop away rather than two.) <code>ThrowReferenceErrorIfHole</code>
  is the TDZ from <a href="/notes/var-let-const">var, let and const</a>,
  compiled: the slot holds a special "hole" value until the declaration
  runs, so a read checks for it.
</p>
<p>
  Two kinds of name escape this. <b>Globals</b> live partly on an object
  any script can change at any time, so they are looked up as
  properties, sped up by caches that remember where a name was found
  last time. And a function holding a <b>direct <code>eval</code> or a
  <code>with</code></b> cannot be resolved ahead of time, because the
  names in its scope are not all in the text; MDN's <code>eval</code>
  page warns of "long expensive variable name lookups" and lost
  inlining. That, more than taste, is why strict mode bans
  <code>with</code> and keeps <code>eval</code>'s declarations to
  itself. The upshot: nesting depth is not a performance concern, and
  copying a global into a local "for speed" is not worth doing unless a
  measurement says otherwise.
</p>

<h3>Scope is not lifetime</h3>
<p>
  Back to the table at the top. Scope is about the source; lifetime is
  about the running program. They usually line up, which is why people
  merge them, but all four combinations happen:
</p>
<table>
  <tr>
    <th></th>
    <th>The box is alive and usable</th>
    <th>The box is not usable (not yet, or no longer)</th>
  </tr>
  <tr>
    <th>In scope</th>
    <td>the normal case: a variable in use</td>
    <td>a <code>let</code> in its TDZ: the binding exists and the lookup finds it, but reading it throws</td>
  </tr>
  <tr>
    <th>Out of scope</th>
    <td>a variable a closure still holds: no code outside can name it, but it is alive</td>
    <td>a block's variables after its closing brace, once nothing refers to them</td>
  </tr>
</table>
<p>
  The bottom-left cell is the interesting one, and it has a chapter of
  its own. Every function that is still reachable keeps its
  <code>[[Environment]]</code> link, and whatever that link points at
  cannot be thrown away:
</p>
<pre><code>function make() {
  const secret = "kept";      <span class="c">// out of scope for everyone outside make()</span>
  return () =&gt; secret;
}
const read = make();          <span class="c">// make() has returned...</span>
read();                       <span class="c">// "kept": ...and secret is still alive</span></code></pre>
<p class="sub">
  <code>secret</code> is out of every scope except the arrow's, and alive
  for as long as <code>read</code> is. That is a closure, and
  <a href="/notes/closures">Closures</a> is the whole story.
</p>
<p class="sub">
  One declaration ties the two together on purpose:
  <code>using</code>, from <a href="/notes/var-let-const">var, let and
  const</a>, disposes its value at the moment its scope ends.
</p>

<h3>The traps, collected</h3>
<ul>
  <li>
    <b>Expecting a function to see its caller's variables.</b> Scope is
    lexical: it sees where it was written, never where it was called.
  </li>
  <li>
    <b>Expecting a <code>var</code> to stay in its block.</b> It binds in
    the whole function, and in a loop it is one variable for every
    iteration.
  </li>
  <li>
    <b>A typo in an assignment</b>, or <code>var a = b = 5</code>. In
    sloppy code it creates a global silently; in a module or under
    <code>"use strict"</code> it throws.
  </li>
  <li>
    <b>An inner function "updating" a variable</b> that turns out to be a
    shadowing inner one, or, the other way round, writing to an outer
    variable you meant to declare locally.
  </li>
  <li>
    <b>Reaching a shadowed global with <code>window.x</code></b>: works
    for a <code>var</code>, gives <code>undefined</code> for a
    <code>let</code> or <code>const</code>.
  </li>
  <li>
    <b>Treating a top-level <code>let</code> as private.</b> Every
    classic script on the page shares it; only a module has a top level
    of its own.
  </li>
  <li>
    <b>Testing in the console and shipping in a module.</b> The sloppy
    console turns a mistyped assignment into a global; the module throws.
  </li>
</ul>

<h3>Interview questions</h3>
<p>
  Scope questions come early in most JavaScript screens, often dressed
  as "what does this print". Each answer below takes under a minute,
  followed by the likely follow-up.
</p>

<h4>1. What is lexical scope, and what would dynamic scope do differently?</h4>
<p>
  <b>Model answer.</b> "Lexical scope means the variables a function can
  see are decided by where it is written, not by who calls it. A
  function stores the scope it was created in, and every call's scope
  points outward to that one. A lookup walks outward and stops at the
  first declaration; if it runs out, it is a ReferenceError. Under
  dynamic scope, as in Bash, a free name is looked up through the
  callers instead, so one function could see different variables
  depending on who called it."
</p>
<p>
  <b>Follow-up: is anything in JavaScript dynamic?</b> "Variable lookup
  is not, but <code>this</code> is decided by the call, unless you use
  an arrow, which takes it lexically. Two old features bend the
  picture at runtime: sloppy direct <code>eval</code> can add
  <code>var</code>s to the current scope, and <code>with</code> puts an
  object on the chain. Strict mode bans <code>with</code> and confines
  <code>eval</code>, so modern code is lexical except for
  <code>this</code>."
</p>

<h4>2. What is the difference between function scope and block scope?</h4>
<pre><code>function f() {
  for (var i = 0; i &lt; 3; i++) {}
  for (let j = 0; j &lt; 3; j++) {}
  console.log(i);   <span class="c">// 3</span>
  console.log(j);   <span class="c">// ReferenceError: j is not defined</span>
}</code></pre>
<p>
  <b>Model answer.</b> "<code>var</code> is function-scoped: it binds in
  the nearest function body, passing through any <code>if</code>,
  <code>for</code> or bare braces. <code>let</code>, <code>const</code>
  and <code>class</code> are block-scoped: they bind in the nearest
  braces. So <code>i</code> is one variable for the whole function, 3
  after the loop, while <code>j</code> exists only inside the loop,
  fresh on every iteration, which is why callbacks made in a
  <code>let</code> loop each see their own value."
</p>
<p>
  <b>Follow-up: how did people get block scope before 2015?</b> "With a
  function, the only wall <code>var</code> respected. An IIFE,
  <code>(function () { ... })()</code>, gave code a private scope; in a
  loop, an IIFE per iteration taking the index as a parameter gave each
  callback its own copy. Whole files were wrapped in one to keep their
  <code>var</code>s off <code>window</code>, a job modules now do."
</p>

<h4>3. What happens when you assign to a variable that was never declared?</h4>
<p>
  <b>Model answer.</b> "The write walks the scope chain like a read. If
  it finds a declaration anywhere outward, it writes there. If it
  reaches the global scope without one, sloppy code creates a property
  on the global object, an implicit global, and carries on; strict code,
  including every module and class body, throws a
  <code>ReferenceError</code>. I want the throw: the sloppy version
  turns a typo into a global nothing reports."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  <code>var a = b = 5;</code> inside a function looks like it declares
  two locals. It declares one. It parses as <code>var a = (b = 5)</code>,
  so <code>b</code> is an undeclared assignment: a global in sloppy code,
  a <code>ReferenceError</code> in strict code. Asked for
  <code>typeof b</code> after the call, say <code>"number"</code> in a
  sloppy script, and that in a module the call throws before
  <code>b</code> exists. Name the mode you are assuming.
</div>
<p>
  <b>Follow-up: how do you stop these in a real codebase?</b> "Make the
  code strict: write modules, or start classic scripts with
  <code>"use strict"</code>. Then catch it before it runs: ESLint's
  <code>no-undef</code> rule flags any use of an undeclared name, and
  TypeScript reports 'Cannot find name' for the same typo."
</p>

<h4>4. Why is <code>window.x</code> undefined for some globals and not others?</h4>
<p>
  <b>Model answer.</b> "The global scope of classic scripts has two
  halves. The object half is the global object, <code>window</code> in a
  page: built-ins, top-level <code>var</code> and function declarations
  and implicit globals live there as properties. The declarative half
  holds top-level <code>let</code>, <code>const</code> and
  <code>class</code>: bindings every classic script can see, but not
  properties. So <code>var x</code> gives you <code>window.x</code> and
  <code>let x</code> does not. Lookup checks the declarative half first,
  so a top-level <code>let name</code> hides <code>window.name</code>."
</p>
<p>
  <b>Follow-up: so is a top-level <code>let</code> private to my
  file?</b> "No. Every classic script shares the declarative half, so
  two scripts that both declare <code>let config</code> collide with a
  SyntaxError and the second does not run. Only a module gives a file
  its own top-level scope; it can read the shared half, but adds
  nothing to it."
</p>

<p><b>How to recognise a scope question in the wild:</b></p>
<ul>
  <li>A function that reads a name it never declares, called from a place that has a variable of that name.</li>
  <li><code>var</code> inside a loop or an <code>if</code>, especially with a callback or a read after the closing brace.</li>
  <li>The same name declared at two levels: a parameter and a block, a global and a local, two nested loops.</li>
  <li><code>var a = b = ...</code>, or an assignment with no keyword, which works in the console and throws in a module.</li>
  <li><code>window.something</code> that is <code>undefined</code> although the bare name works.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Scope is lexical:
  every function stores the scope it was created in, and each call's
  scope points outward to it. A lookup walks that chain from the inside
  out and stops at the first declaration, which is shadowing.
  <code>var</code> stops only at a function, <code>let</code> and
  <code>const</code> at any block. Writes walk the same chain, and if
  they find nothing, sloppy mode makes a global and strict mode
  throws."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why <code>report()</code> returns <code>"global"</code> when called from inside <code>caller()</code>, and what dynamic scope would return.</li>
    <li>Walk a lookup outward for a nested function, and say why it never looks inward or sideways.</li>
    <li>Say where a <code>var</code> and a <code>let</code> written in an <code>if</code> inside a function each bind, and what that does to a loop.</li>
    <li>Predict what a mistyped assignment and <code>var a = b = 5</code> do in sloppy and in strict code.</li>
    <li>Explain why <code>window.x</code> works for a top-level <code>var</code> but not a <code>let</code>, and why neither is private to the file.</li>
    <li>Say why a deep lookup costs a fixed few steps in a modern engine, and what <code>eval</code> and <code>with</code> do to that.</li>
  </ul>
</div>`,
};
