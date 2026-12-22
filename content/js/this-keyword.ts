import type { Chapter } from "../types";

export const thisKeyword: Chapter = {
  id: "this-keyword",
  num: "B12",
  title: "The this keyword",
  short: "this",
  levels: ["beginner"],
  prerequisites: ["functions-basics", "objects-arrays-basics"],
  practice: ["ex-this-rule", "ex-keep-this", "ex-once-keeps-this", "ex-bind-all"],
  ready: true,
  subtitle: "Not where it was written: who called it.",
  body: `<h3>this is an extra parameter you never declared</h3>
<p>
  Every ordinary function call quietly passes one more argument than you
  wrote. You never name it, you never see it in the parameter list, and
  inside the body it is called <code>this</code>.
</p>
<p>
  What goes in it is not decided when you write the function. It is
  decided <b>at the moment of the call</b>, by the shape of the call
  itself. That single sentence dissolves most <code>this</code>
  confusion, because it means the same function can be handed a
  different <code>this</code> on every line that calls it.
</p>

<pre><code>function whoAmI() {
  return this;
}

const a = { name: "a", whoAmI };
const b = { name: "b", whoAmI };

a.whoAmI();        <span class="c">// this is a</span>
b.whoAmI();        <span class="c">// this is b: same function, different answer</span>
whoAmI();          <span class="c">// this is undefined (strict): nobody to be</span></code></pre>

<p>
  Why would a language work this way? Because one function is often
  shared by many objects. A class with ten thousand instances does not
  hold ten thousand copies of each method. It holds one copy on its
  prototype, and every instance borrows it. When that single function
  runs, it needs to know which of the ten thousand objects it is working
  on <em>this time</em>, and the only thing that knows is the call. So
  the call passes it in.
</p>
<p>
  You can make the hidden parameter visible. A method call and a
  <code>call</code> with the object spelled out do the same thing:
</p>
<pre><code>user.describe("short");                 <span class="c">// the dot passes user as this</span>
user.describe.call(user, "short");      <span class="c">// the same call, with this written out</span></code></pre>
<p>
  Python makes you write this parameter yourself and calls it
  <code>self</code>. Java and C# hide it, and never let a method be
  separated from its object, so <code>this</code> is always the instance
  it was called on. JavaScript hides it too, but lets you pull the
  function off and call it any way you like, so it decides
  <code>this</code> per call, like a parameter. That mix is the whole source of the confusion, and once
  you see <code>this</code> as "the argument the call site supplies", the
  rest of this chapter is a list of the ways call sites supply it.
</p>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Reading a function
  tells you what it does. Only the call site tells you what
  <code>this</code> is."
</div>

<h3>One function, six call sites</h3>
<p>
  The same <code>describe</code> function, called six different ways.
  Step through and watch which rule fires and what <code>this</code>
  lands on.
</p>

<div class="demo">
  <div class="demo__bar">The call site decides</div>
  <div class="demo__body">
    <div class="loop-grid">
      <div>
        <div class="loop-code" id="th-code"></div>
        <div class="loop-bar"><i id="th-bar"></i></div>
        <div class="demo__ctl">
          <button class="btn" id="th-prev" type="button">&larr; Back</button>
          <button class="btn" id="th-next" type="button">Next step &rarr;</button>
          <button class="btn" id="th-play" type="button">Play</button>
          <button class="btn btn--ghost" id="th-reset" type="button">Reset</button>
        </div>
      </div>
      <div class="loop-queues">
        <div class="loop-box">
          <div class="loop-box__label">Which rule fires</div>
          <div id="th-p-rule"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">this becomes</div>
          <div id="th-p-this"></div>
        </div>
        <div class="loop-box">
          <div class="loop-box__label">Result</div>
          <div id="th-p-out"></div>
        </div>
      </div>
    </div>
    <p class="demo__note" id="th-note"></p>
  </div>
</div>

<script>
(function () {
  var ID = "th";
  var CODE = [
    "function describe() { return this.name; }",
    "const user = { name: 'ana', describe };",
    "",
    "user.describe();",
    "const bare = user.describe;  bare();",
    "describe.call({ name: 'called' });",
    "const bound = describe.bind(user);  bound();",
    "new (function Tag() { this.name = 'new'; })();",
    "setTimeout(user.describe, 0);"
  ];
  var STEPS = [
    {"line":null,"panels":{"rule":[],"this":[],"out":[]},"note":"One function. Six call sites. Nothing about the function body changes between them."},
    {"line":4,"panels":{"rule":["3 · implicit binding"],"this":["user"],"out":["'ana'"]},"note":"There is an object to the left of the dot, so that object becomes this. The dot is doing the work, not the function."},
    {"line":5,"panels":{"rule":["4 · default binding"],"this":["undefined"],"out":["TypeError: cannot read 'name' of undefined"]},"note":"Copying the function out drops the dot. No object left of it means default binding — undefined in strict mode and in modules. THIS is the bug behind every 'cannot read property of undefined' in a callback."},
    {"line":6,"panels":{"rule":["2 · explicit binding"],"this":["{ name: 'called' }"],"out":["'called'"]},"note":".call() hands this over directly, beating implicit binding. .apply() is identical but takes an array of arguments."},
    {"line":7,"panels":{"rule":["2 · explicit binding"],"this":["user (permanently)"],"out":["'ana'"]},"note":".bind() does not call it. It returns a NEW function with this welded on — and that weld cannot be undone by a later call or bind."},
    {"line":8,"panels":{"rule":["1 · new binding (wins)"],"this":["the brand-new object"],"out":["'new'"]},"note":"new creates a fresh object and points this at it. This rule outranks every other one."},
    {"line":9,"panels":{"rule":["the caller decides"],"this":["window in a browser"],"out":["'' (window.name), silently wrong"]},"note":"Passing user.describe to setTimeout copies the function out exactly like line 5 did, so the dot is gone. The timer then calls it with the global object as this: no error, just the wrong answer. The dot never survives being passed as a value."},
    {"line":null,"panels":{"rule":["ranked: new > explicit > implicit > default"],"this":["decided per call"],"out":["same function, five answers"]},"note":"Read the call site, apply the highest-ranked rule that matches, and you have this. When someone else makes the call, their rules apply."}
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

<h4>Dry run: the same describe() function, six call sites</h4>
<table>
  <tr><th>Call</th><th>Rule that fires</th><th><code>this</code> becomes</th><th>Result</th></tr>
  <tr><td><code>user.describe()</code></td><td>3, implicit binding</td><td><code>user</code></td><td><code>"ana"</code></td></tr>
  <tr><td><code>bare()</code> (describe pulled off user first)</td><td>4, default binding</td><td><code>undefined</code></td><td><code>TypeError</code>: cannot read <code>name</code> of undefined</td></tr>
  <tr><td><code>describe.call({ name: "called" })</code></td><td>2, explicit binding</td><td><code>{ name: "called" }</code></td><td><code>"called"</code></td></tr>
  <tr><td><code>describe.bind(user)()</code></td><td>2, explicit binding</td><td><code>user</code>, permanently</td><td><code>"ana"</code></td></tr>
  <tr><td><code>new Tag()</code></td><td>1, new binding (wins)</td><td>the brand-new object</td><td><code>"new"</code></td></tr>
  <tr><td><code>setTimeout(user.describe, 0)</code></td><td>the timer calls it</td><td><code>window</code> in a browser</td><td><code>""</code>, which is <code>window.name</code>: wrong, with no error</td></tr>
</table>
<p class="sub">
  Same function, five different outcomes, and nothing about
  <code>describe</code>'s own code ever changes. The second and last rows
  are the same bug wearing two outfits: both strip the dot off before
  the call happens, one by assignment and one by passing the method as a
  callback. The last row is the nastier one, because it does not throw.
  It quietly reads the wrong object.
</p>

<h3>The four rules, ranked</h3>
<p>
  Four rules can set <code>this</code>, and when more than one could
  apply, the higher-ranked one wins. Work down the list and stop at the
  first match.
</p>

<table>
  <tr>
    <th>Rank</th>
    <th>Rule</th>
    <th>The call looks like</th>
    <th><code>this</code> becomes</th>
  </tr>
  <tr>
    <th>1, wins</th>
    <td><b>new</b> binding</td>
    <td><code>new Fn()</code></td>
    <td>the brand-new object being built</td>
  </tr>
  <tr>
    <th>2</th>
    <td><b>Explicit</b> binding</td>
    <td><code>fn.call(obj)</code>, <code>.apply(obj)</code>, a function made by <code>.bind(obj)</code></td>
    <td>exactly the value you handed over</td>
  </tr>
  <tr>
    <th>3</th>
    <td><b>Implicit</b> binding</td>
    <td><code>obj.method()</code></td>
    <td>the object left of the last dot</td>
  </tr>
  <tr>
    <th>4, default</th>
    <td><b>Default</b> binding</td>
    <td>a plain <code>fn()</code></td>
    <td><code>undefined</code> in strict code, modules and classes; the global object in old sloppy scripts</td>
  </tr>
</table>

<p>
  Arrow functions sit outside the ranking altogether: none of the four
  rules touches them, which is why the picture below asks about them
  first.
</p>

<figure>
  <svg viewBox="0 0 680 490" class="dg" role="img" aria-label="Decision chart for working out this: arrow function, then new, then bind, call or apply, then a method call, then strict code, else the global object">
    <g class="rough">
      <rect class="box" x="20" y="20" width="300" height="48" rx="8" />
      <rect class="box" x="20" y="100" width="300" height="48" rx="8" />
      <rect class="box" x="20" y="180" width="300" height="48" rx="8" />
      <rect class="box" x="20" y="260" width="300" height="48" rx="8" />
      <rect class="box" x="20" y="340" width="300" height="48" rx="8" />
      <rect class="boxg" x="400" y="20" width="260" height="48" rx="8" />
      <rect class="boxg" x="400" y="100" width="260" height="48" rx="8" />
      <rect class="boxg" x="400" y="180" width="260" height="48" rx="8" />
      <rect class="boxg" x="400" y="260" width="260" height="48" rx="8" />
      <rect class="boxy" x="400" y="340" width="260" height="48" rx="8" />
      <rect class="boxy" x="20" y="420" width="300" height="48" rx="8" />
    </g>
    <line class="ln" x1="320" y1="44" x2="396" y2="44" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="124" x2="396" y2="124" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="204" x2="396" y2="204" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="284" x2="396" y2="284" marker-end="url(#arrow)" />
    <line class="ln" x1="320" y1="364" x2="396" y2="364" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="68" x2="170" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="148" x2="170" y2="177" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="228" x2="170" y2="257" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="308" x2="170" y2="337" marker-end="url(#arrow)" />
    <line class="ln" x1="170" y1="388" x2="170" y2="417" marker-end="url(#arrow)" />
    <text class="lbl" x="170" y="49" text-anchor="middle" style="font-size:15px">Is it an arrow function?</text>
    <text class="lbl" x="170" y="129" text-anchor="middle" style="font-size:15px">Called with new?</text>
    <text class="lbl" x="170" y="209" text-anchor="middle" style="font-size:15px">Bound, or called with call/apply?</text>
    <text class="lbl" x="170" y="289" text-anchor="middle" style="font-size:15px">Called as obj.method()?</text>
    <text class="lbl" x="170" y="369" text-anchor="middle" style="font-size:15px">Is the function strict code?</text>
    <text class="lbl" x="530" y="49" text-anchor="middle" style="font-size:15px">this of the code around it</text>
    <text class="lbl" x="530" y="129" text-anchor="middle" style="font-size:15px">the brand-new object</text>
    <text class="lbl" x="530" y="209" text-anchor="middle" style="font-size:15px">the value handed over</text>
    <text class="lbl" x="530" y="289" text-anchor="middle" style="font-size:15px">obj, left of the last dot</text>
    <text class="lbl" x="530" y="369" text-anchor="middle" style="font-size:15px">undefined</text>
    <text class="lbl" x="170" y="449" text-anchor="middle" style="font-size:15px">globalThis (window in a browser)</text>
    <text class="sm" x="358" y="36" text-anchor="middle">yes</text>
    <text class="sm" x="358" y="116" text-anchor="middle">yes</text>
    <text class="sm" x="358" y="196" text-anchor="middle">yes</text>
    <text class="sm" x="358" y="276" text-anchor="middle">yes</text>
    <text class="sm" x="358" y="356" text-anchor="middle">yes</text>
    <text class="sm" x="186" y="88">no</text>
    <text class="sm" x="186" y="168">no</text>
    <text class="sm" x="186" y="248">no</text>
    <text class="sm" x="186" y="328">no</text>
    <text class="sm" x="186" y="408">no</text>
  </svg>
  <figcaption>Ask the questions in order and stop at the first yes. Strict code includes every module and every class body.</figcaption>
</figure>

<h4>Proving the ranking</h4>
<p>
  A ranking is only worth memorising if you can show it. Three short
  experiments settle every tie.
</p>
<pre><code>function who() { return this.id; }
const a = { id: "a", who };
const b = { id: "b" };

<span class="c">// explicit beats implicit: the dot says a, call says b</span>
a.who.call(b);                 <span class="c">// "b"</span>

<span class="c">// bind beats a later call: the first weld holds</span>
const toA = who.bind(a);
toA.call(b);                   <span class="c">// "a"</span>

<span class="c">// new beats bind: the bound this is ignored when you construct</span>
function Tag() { this.id = "fresh"; }
const BoundTag = Tag.bind(a);
new BoundTag().id;             <span class="c">// "fresh", and a is untouched</span></code></pre>
<p>
  The last one surprises people. <code>bind</code> fixes
  <code>this</code> for every ordinary call, but <code>new</code> is not
  an ordinary call: it has to create a new object and point
  <code>this</code> at it, or construction would make no sense. So the
  engine ignores the bound value and keeps the preset arguments.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function who() { return this.id; }
const a = { id: "a" };
const b = { id: "b", who };
const toA = who.bind(a);
const c = { id: "c", toA };

console.log(b.who());
console.log(who.call(b));
console.log(toA.call(b));
console.log(c.toA());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>b, b, a, a</code></li>
    <li data-choice="b"><code>b, b, b, c</code></li>
    <li data-choice="c"><code>b, b, a, c</code></li>
    <li data-choice="d"><code>a, b, a, a</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The first two lines are an ordinary method call and an ordinary
      <code>call</code>, so both give <code>b</code>. The last two call a
      bound function. A bound function ignores whatever this its caller
      offers, whether that is <code>b</code> handed to
      <code>call</code> or <code>c</code> left of the dot, so both
      print <code>a</code>.
    </p>
  </div>
</div>

<h3>What the dot really does</h3>
<p>
  "The object left of the dot" is a good rule, but it hides a detail
  that explains every odd case. When the engine evaluates
  <code>obj.method</code>, it does not immediately produce the function.
  It produces a <b>reference</b>: a note that says "property
  <code>method</code> of the object <code>obj</code>". If that reference
  is called straight away, the call uses its object as
  <code>this</code>. If anything turns the reference into a plain value
  first, the object part is thrown away and only the function survives.
</p>
<p>
  That is why the following lines, which look almost identical, behave
  differently:
</p>
<pre><code>const obj = {
  id: "obj",
  who() { return this === undefined ? "undefined" : this.id; },
};

obj.who();                 <span class="c">// "obj"        reference called directly</span>
obj["who"]();              <span class="c">// "obj"        brackets make a reference too</span>
(obj.who)();               <span class="c">// "obj"        grouping keeps the reference</span>
obj.who?.();               <span class="c">// "obj"        optional call keeps it as well</span>

(0, obj.who)();            <span class="c">// "undefined"  the comma operator returns a plain value</span>
(obj.who || null)();       <span class="c">// "undefined"  so does ||</span>
const f = obj.who; f();    <span class="c">// "undefined"  so does assignment</span></code></pre>
<p>
  Parentheses that only group an expression leave the reference alone.
  Operators that compute a value (comma, <code>||</code>,
  <code>&amp;&amp;</code>, <code>? :</code>, assignment, passing as an
  argument) all hand back the bare function. Compilers such as
  TypeScript and Babel rely on exactly this: when they turn an imported
  call into CommonJS they write <code>(0, module.fn)()</code>, precisely
  so that <code>fn</code> runs without the module object as its
  <code>this</code>.
</p>

<h4>Only the last dot counts</h4>
<p>
  With implicit binding it is easy to assume the whole path matters. It
  does not. The reference only remembers the object immediately left of
  the final dot.
</p>
<pre><code>const app = {
  name: "app",
  inner: {
    name: "inner",
    who() { return this.name; },
  },
};

app.inner.who();     <span class="c">// "inner", not "app"</span></code></pre>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const box = {
  label: "box",
  read() { return this === undefined ? "lost" : this.label; },
};
const pick = (o) =&gt; o.read;

console.log(box.read());
console.log((box.read)());
console.log(pick(box)());
console.log((box.read ?? null)());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>box, box, box, box</code></li>
    <li data-choice="b"><code>box, lost, lost, lost</code></li>
    <li data-choice="c"><code>box, box, lost, lost</code></li>
    <li data-choice="d"><code>box, box, lost, box</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Grouping parentheses keep the reference, so the second line still
      finds <code>box</code>. <code>pick</code> returns the function as a
      value, and <code>??</code> computes a value, so both of the last two
      calls have no object left of a dot. The code runs as strict code,
      so default binding gives <code>undefined</code> and the method says
      <code>lost</code>.
    </p>
  </div>
</div>

<h3>Methods found on a prototype</h3>
<p>
  When a method is not on the object itself, JavaScript walks up the
  prototype chain to find it. A common guess is that <code>this</code>
  then becomes the object where the method was found. It does not.
  <code>this</code> is the object you called <em>through</em>, the
  receiver, wherever the function happens to live.
</p>
<pre><code>const greeter = {
  hello() { return "hi " + this.name; },
};

const ana = Object.create(greeter);   <span class="c">// ana's prototype is greeter</span>
ana.name = "ana";

ana.hello();       <span class="c">// "hi ana": found on greeter, but this is ana</span>
greeter.hello();   <span class="c">// "hi undefined": greeter has no name</span></code></pre>
<p>
  This is the design that makes classes cheap. Every instance of a class
  shares one copy of each method on the class's prototype, and the
  receiver rule makes that one copy behave as if each instance owned it.
  Getters follow the same rule: a <code>get fullName()</code> defined on
  a prototype reads the fields of whichever object you asked.
</p>
<p>
  The receiver rule also explains why a method can be "borrowed".
  <code>Array.prototype.join.call("abc", "-")</code> returns
  <code>"a-b-c"</code>: <code>join</code> only needs a
  <code>this</code> with a <code>length</code> and numbered entries, and
  a string has both. Older code used this trick to treat
  <code>arguments</code> or a <code>NodeList</code> like an array; today
  <code>Array.from</code> is the clearer spelling.
</p>

<h3>Default binding: strict, sloppy and modules</h3>
<p>
  Rule 4 has two outcomes, and which one you get depends on whether the
  <em>called function</em> is strict code. Strict code was introduced in
  2009 to remove the old behaviour, and almost all code written today is
  strict without saying so, because every ES module and every class body
  is strict automatically.
</p>
<table>
  <tr><th>Where the code runs</th><th>A plain call <code>fn()</code> gets</th><th><code>this</code> at the top level</th></tr>
  <tr><td>A classic <code>&lt;script&gt;</code>, no <code>"use strict"</code></td><td><code>window</code> (the global object)</td><td><code>window</code></td></tr>
  <tr><td>A classic script with <code>"use strict"</code></td><td><code>undefined</code></td><td><code>window</code></td></tr>
  <tr><td>An ES module (<code>type="module"</code>, <code>.mjs</code>, most bundled code)</td><td><code>undefined</code></td><td><code>undefined</code></td></tr>
  <tr><td>Inside a class body</td><td><code>undefined</code></td><td>not applicable</td></tr>
  <tr><td>A Node CommonJS file</td><td><code>globalThis</code> unless the file is strict</td><td><code>module.exports</code></td></tr>
  <tr><td>Code you run on this site</td><td><code>undefined</code></td><td><code>undefined</code></td></tr>
</table>
<p class="sub">
  The code boxes on this site wrap your code in a strict function, so
  they behave like a module. Paste the same code into a browser console,
  which runs sloppy classic script, and a lost <code>this</code> becomes
  <code>window</code> instead.
</p>
<p>
  Why did strict mode change this? In sloppy code a lost
  <code>this</code> fell back to the global object, so a line like
  <code>this.count = 0</code> inside a detached method quietly created a
  global variable called <code>count</code>. The bug did not throw; it
  just leaked state into every other script on the page. Strict mode
  leaves <code>this</code> as <code>undefined</code>, so the same line
  throws a <code>TypeError</code> on the spot, where you can see it.
</p>
<p>
  Strict mode also stops <code>this</code> from being changed behind
  your back. In sloppy code, <code>fn.call(5)</code> wraps the number in
  a <code>Number</code> object and <code>fn.call(null)</code> swaps
  <code>null</code> for the global object. In strict code you get
  exactly what you passed: the number <code>5</code>, or
  <code>null</code>.
</p>
<div class="try">
  <pre><code>function kind() {
  return this === undefined ? "undefined" : this === null ? "null" : typeof this;
}

console.log(kind());            <span class="c">// strict: nothing was passed</span>
console.log(kind.call(5));      <span class="c">// strict keeps the primitive</span>
console.log(kind.call(null));   <span class="c">// and keeps null as null</span>
console.log(kind.call({}));</code></pre>
</div>
<p class="sub">
  Run it, then try adding a line of your own. If you want the global
  object on purpose, ask for it by name with <code>globalThis</code>,
  which works the same in browsers, workers and Node, instead of relying
  on a lost <code>this</code>.
</p>

<h3>call, apply and bind</h3>
<pre><code>function greet(greeting, mark) {
  return greeting + ", " + this.name + mark;
}
const user = { name: "ana" };

greet.call(user, "Hi", "!");      <span class="c">// "Hi, ana!"  arguments listed</span>
greet.apply(user, ["Hi", "!"]);   <span class="c">// "Hi, ana!"  arguments in an array</span>

const hi = greet.bind(user, "Hi");
hi("!");                          <span class="c">// "Hi, ana!"  bind returns a new function instead of calling</span></code></pre>
<p>
  The mnemonic writes itself: <code>call</code> takes commas,
  <code>apply</code> takes an array, and <code>bind</code> is the odd one
  out because it does not run anything. It hands you a new function with
  <code>this</code> fixed and, optionally, some leading arguments filled
  in. Since spread syntax arrived, <code>fn.apply(obj, args)</code> and
  <code>fn.call(obj, ...args)</code> do the same job, and the second is
  usually easier to read.
</p>

<h4>bind, built by hand</h4>
<p>
  The fastest way to understand why a bound <code>this</code> cannot be
  changed is to write <code>bind</code> yourself. The bound function is
  just a closure that remembers the object and calls the original with
  it every time.
</p>
<div class="try">
  <pre><code>function myBind(fn, thisArg, ...preset) {
  return function bound(...args) {
    return fn.apply(thisArg, [...preset, ...args]);
  };
}

function greet(greeting, mark) {
  return greeting + ", " + this.name + mark;
}

const hi = myBind(greet, { name: "ana" }, "Hi");
console.log(hi("!"));
console.log(hi.call({ name: "raj" }, "?"));   <span class="c">// the caller's this is ignored</span></code></pre>
</div>
<p>
  Look at where the caller's <code>this</code> goes: into
  <code>bound</code>, which never reads it. <code>fn</code> always gets
  <code>thisArg</code>, the value the closure captured when
  <code>myBind</code> ran. That is all "permanent" means, and it is also
  why binding a bound function again changes nothing: the second bind
  wraps a function that already ignores the <code>this</code> it is
  given. A second bind can still add more preset arguments, because
  those are passed through.
</p>
<p>
  The real <code>bind</code> does three more things your version does
  not. It names the result <code>"bound greet"</code>, so stack traces
  stay readable. It sets the result's <code>length</code> to the number
  of arguments still expected, here 1 instead of 2. And it gives way to
  <code>new</code>, as the ranking showed. The "Your own bind" exercise
  in the <a href="/notes/build-it-yourself">Build it yourself</a> chapter asks you to add that last behaviour.
</p>

<h3>Arrow functions opt out entirely</h3>
<p>
  An arrow function has no <code>this</code> of its own. None of the
  four rules apply to it. When you write <code>this</code> inside an
  arrow, it is resolved like any other variable: by looking outwards
  through the scopes it was <em>written</em> in, exactly the way the
  scope chain works. It finds the <code>this</code> of the nearest
  enclosing ordinary function, or the top-level <code>this</code> if
  there is none.
</p>

<div class="try">
  <pre><code>const timer = {
  label: "timer",

  withFunction() {
    [1].forEach(function () {
      console.log("function callback:", this === undefined ? "undefined" : this.label);
    });
  },

  withArrow() {
    [1].forEach(() =&gt; {
      console.log("arrow callback:  ", this.label);
    });
  },
};

timer.withFunction();
timer.withArrow();</code></pre>
</div>
<p class="sub">
  The plain function callback gets its own <code>this</code> by rule 4:
  <code>forEach</code> calls it without a dot, so it is
  <code>undefined</code>. The arrow has none to get, so it keeps reading
  the <code>this</code> belonging to <code>withArrow</code>, which is
  <code>timer</code>. This is the entire reason arrows took over
  callbacks.
</p>
<p>
  Because the arrow's <code>this</code> is part of its scope rather than
  its call, nothing at the call site can change it.
  <code>arrow.call(other)</code> passes <code>other</code> and the arrow
  ignores it; <code>arrow.bind(other)</code> returns a function that
  still ignores it. Arrows also cannot be used with <code>new</code>
  (that throws a <code>TypeError</code>), and they have no
  <code>arguments</code> object of their own, for the same reason: they
  borrow all of these from the function around them.
</p>

<div class="warn">
  <span class="ttl">&#9888; Never use an arrow as an object method</span>
  <code>const o = { name: "o", who: () =&gt; this.name };</code> looks
  tidier and is broken. The arrow was written at the top level, not
  inside any function, so its <code>this</code> is whatever the module
  or script has, never <code>o</code>. An object literal's braces are
  not a scope, so they give the arrow nothing to borrow. Methods want
  <code>who() { ... }</code>.
</div>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const team = {
  name: "core",
  members: ["ana", "raj"],
  arrow() {
    return this.members.map((m) =&gt; m + "@" + this.name);
  },
  plain() {
    return this.members.map(function (m) {
      return m + "@" + (this === undefined ? "?" : this.name);
    });
  },
};

console.log(team.arrow().join(" "));
console.log(team.plain().join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>ana@core raj@core</code>, then <code>ana@core raj@core</code></li>
    <li data-choice="b"><code>ana@core raj@core</code>, then <code>ana@? raj@?</code></li>
    <li data-choice="c"><code>ana@? raj@?</code>, then <code>ana@core raj@core</code></li>
    <li data-choice="d">The first line prints; the second throws a <code>TypeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both methods are called as <code>team.method()</code>, so inside
      each method <code>this</code> is <code>team</code>. The arrow
      callback borrows that. The plain callback is called by
      <code>map</code> without a dot and without a
      <code>thisArg</code>, so its own <code>this</code> is
      <code>undefined</code>. It does not throw, because the code checks
      for <code>undefined</code> before reading <code>name</code>.
    </p>
  </div>
</div>

<h3>How this gets lost, and the three fixes</h3>
<p>
  Almost every real <code>this</code> bug is the same move: the function
  gets separated from its dot. Three ways it happens, all identical
  underneath.
</p>
<pre><code>const counter = {
  count: 0,
  increment() { this.count++; return this.count; },
};

<span class="c">// 1. Pulled out into a variable</span>
const inc = counter.increment;
inc();                              <span class="c">// TypeError: this is undefined</span>

<span class="c">// 2. Passed as a callback</span>
setTimeout(counter.increment, 100);                    <span class="c">// this is window: counts on the wrong object</span>
button.addEventListener("click", counter.increment);   <span class="c">// this is the button: same mistake</span>

<span class="c">// 3. Destructured out</span>
const { increment } = counter;
increment();                        <span class="c">// TypeError: same thing, shorter spelling</span></code></pre>
<p>
  Notice that the callback cases do not always throw. A timer calls its
  callback with the global object as <code>this</code>, and an event
  listener calls it with the element, so <code>this.count++</code> runs
  happily on the wrong object and turns <code>undefined</code> into
  <code>NaN</code>. A crash would have been kinder.
</p>

<p>The fixes, in the order you should reach for them:</p>
<pre><code><span class="c">// A. Wrap it in an arrow: the call keeps its dot</span>
setTimeout(() =&gt; counter.increment(), 100);

<span class="c">// B. Bind it, when you need a reusable detached function</span>
const inc = counter.increment.bind(counter);

<span class="c">// C. In a class, make it a field holding an arrow: bound at construction</span>
class Counter {
  count = 0;
  increment = () =&gt; { this.count++; };   <span class="c">// safe to pass anywhere</span>
}</code></pre>
<p class="sub">
  Option A is usually right, because it keeps the object and the method
  together at the call site where a reader can see them. Option B is the
  tool when you must hand the same function to something that stores it,
  such as <code>addEventListener</code> followed later by
  <code>removeEventListener</code>, which needs the identical function
  both times. Option C has a cost, covered in the next section.
</p>

<h3>this in a class</h3>
<pre><code>class Timer {
  constructor(label) {
    this.label = label;        <span class="c">// rule 1: this is the new instance</span>
    this.ticks = 0;
  }

  tick() {                     <span class="c">// rule 3 when called as timer.tick()</span>
    this.ticks++;
  }

  static create(label) {
    return new this(label);    <span class="c">// in a static method, this is the class itself</span>
  }
}

const t = Timer.create("mine");
t.tick();                      <span class="c">// fine: there is a dot</span>
[1, 2, 3].forEach(t.tick);     <span class="c">// TypeError: no dot, and classes are strict</span></code></pre>
<p>
  Class bodies are always in strict mode, which means a lost
  <code>this</code> inside a class <em>throws</em> rather than silently
  writing properties onto the global object. That is a feature: the old
  sloppy behaviour turned this same bug into a mysterious global variable
  instead of an error.
</p>
<p>
  Static methods follow the ordinary rules too. <code>Timer.create()</code>
  is a method call on <code>Timer</code>, so <code>this</code> is the
  class. Writing <code>new this(label)</code> instead of
  <code>new Timer(label)</code> means a subclass that inherits
  <code>create</code> builds instances of the subclass. And a call
  through <code>super</code>, such as <code>super.tick()</code> inside a
  subclass method, runs the parent's method with the current instance
  as <code>this</code>, not the parent's prototype.
</p>

<h4>Prototype method or arrow field?</h4>
<p>
  Fix C from the previous section, an arrow stored in a class field,
  solves the detached-method problem for good. It is not free, and the
  trade-off is worth knowing before an interviewer asks.
</p>
<table>
  <tr><th></th><th>Prototype method <code>tick() {}</code></th><th>Arrow field <code>tick = () =&gt; {}</code></th></tr>
  <tr><td>Functions created</td><td>One, shared by every instance</td><td>One per instance: n instances make n functions</td></tr>
  <tr><td>Survives being passed as a callback</td><td>No</td><td>Yes</td></tr>
  <tr><td>A subclass can call it with <code>super.tick()</code></td><td>Yes</td><td>No: fields live on the instance, not the prototype</td></tr>
  <tr><td>Can be replaced on the prototype in a test</td><td>Yes</td><td>No: each instance has its own copy</td></tr>
</table>
<p>
  The cost grows linearly. Ten thousand instances with three arrow
  fields hold thirty thousand function objects, where prototype methods
  would hold three. For a handful of UI components that is nothing; for
  a particle system or a large table of rows it is memory and garbage
  collection you did not need. The same reasoning applies to calling
  <code>bind</code> inside a loop or a render function: each call
  allocates a new function, and a new function is never equal to the
  last one, which defeats caches that compare functions by identity.
</p>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }
}
class Dog extends Animal {
  speak() { return super.speak() + " (woof)"; }
}

const rex = new Dog("Rex");
const speak = rex.speak;
console.log(rex.speak());
try {
  console.log(speak());
} catch (err) {
  console.log(err.name);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Rex makes a sound (woof)</code>, then <code>undefined makes a sound (woof)</code></li>
    <li data-choice="b"><code>undefined makes a sound (woof)</code>, then <code>TypeError</code></li>
    <li data-choice="c"><code>Rex makes a sound (woof)</code>, then <code>Rex makes a sound (woof)</code></li>
    <li data-choice="d"><code>Rex makes a sound (woof)</code>, then <code>TypeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>super.speak()</code> finds the parent's method through the
      class, not through <code>this</code>, and runs it with the current
      <code>this</code>. Called as <code>rex.speak()</code>, that is
      <code>rex</code>. Called as a detached <code>speak()</code>, the
      class body is strict, so <code>this</code> is
      <code>undefined</code> and reading <code>this.name</code> throws a
      <code>TypeError</code>.
    </p>
  </div>
</div>

<h3>this in callbacks you do not call yourself</h3>
<p>
  When you pass a function to someone else, they make the call, so they
  choose <code>this</code>. Every API makes its own choice, which is why
  "it depends" is the honest answer to "what is <code>this</code> in a
  callback?". These are the ones you will meet most:
</p>
<table>
  <tr><th>The caller</th><th><code>this</code> inside a non-arrow callback</th></tr>
  <tr><td><code>element.addEventListener(type, fn)</code></td><td>The element the listener is attached to</td></tr>
  <tr><td><code>setTimeout</code>, <code>setInterval</code> in a browser</td><td>The global object, <code>window</code>, even in strict code, because the timer passes it on purpose</td></tr>
  <tr><td><code>forEach</code>, <code>map</code>, <code>filter</code>, <code>find</code>, <code>some</code>, <code>every</code></td><td>The optional last argument, <code>thisArg</code>; <code>undefined</code> if you leave it out</td></tr>
  <tr><td><code>Array.from(items, mapFn, thisArg)</code></td><td><code>thisArg</code>, the same pattern</td></tr>
  <tr><td>Promise <code>then</code>, <code>catch</code>, <code>finally</code> handlers</td><td><code>undefined</code></td></tr>
  <tr><td><code>JSON.parse(text, reviver)</code></td><td>The object that holds the key being revived</td></tr>
</table>
<p class="sub">
  Where the table says <code>undefined</code>, a sloppy function gets the
  global object instead, exactly as with any plain call.
</p>
<p>
  Two habits make this table unnecessary in daily work. Pass an arrow
  when you need the surrounding <code>this</code>, and do not rely on
  the caller's choice when a callback parameter gives you the same thing
  explicitly.
</p>

<h4>Event handlers</h4>
<pre><code>button.addEventListener("click", function () {
  this;                  <span class="c">// the element the listener is attached to</span>
  this.classList.add("on");
});

button.addEventListener("click", () =&gt; {
  this;                  <span class="c">// NOT the button: whatever the surrounding scope had</span>
});</code></pre>
<div class="sticky mint">
  <span class="ttl">Rule</span> In a handler, prefer
  <code>event.currentTarget</code> over <code>this</code>. It means the
  same element, it keeps working when you switch to an arrow, and it
  says out loud what it is. Note <code>currentTarget</code> is the
  element you attached to; <code>event.target</code> is whatever was
  actually clicked, which may be a child.
</div>

<h3>The traps, collected</h3>
<ul>
  <li>
    <b>Passing a method as a callback</b>:
    <code>onClick={obj.method}</code>, <code>setTimeout(obj.method)</code>,
    <code>arr.map(obj.method)</code>. The dot does not travel, and the
    caller supplies its own <code>this</code>.
  </li>
  <li>
    <b>Destructuring a method</b>: <code>const { save } = store</code>
    is the same as <code>const save = store.save</code>.
  </li>
  <li>
    <b>An arrow as an object method</b>: it reads <code>this</code> from
    the code around the object, not the object.
  </li>
  <li>
    <b>A plain <code>function</code> callback inside a method</b>: it
    gets its caller's choice, usually <code>undefined</code>. Use an
    arrow, or pass <code>thisArg</code>.
  </li>
  <li>
    <b>Assuming the whole path binds</b>: only the last dot counts.
  </li>
  <li>
    <b>Expecting a second <code>bind</code> to win</b>: the first one is
    permanent, unless the function is called with <code>new</code>.
  </li>
  <li>
    <b>Testing in the console and shipping in a module</b>: a sloppy
    console turns a lost <code>this</code> into <code>window</code>,
    while the module gets <code>undefined</code>, so the same line can
    work in one and throw in the other.
  </li>
  <li>
    <b><code>bind</code> in a render or a loop</b>: a fresh function
    every time, which is never equal to the previous one.
  </li>
</ul>

<h3>Interview questions</h3>
<p>
  <code>this</code> comes up in almost every JavaScript screen, usually
  as one of the four questions below. Each has a model answer you can
  say in under a minute, and the follow-up the interviewer is likely to
  ask next.
</p>

<h4>1. What is this in JavaScript?</h4>
<p>
  <b>Model answer.</b> "<code>this</code> is a value every ordinary call
  passes to the function, decided by how the function is called, not
  where it was written. <code>new</code> wins and gives the new object;
  then <code>call</code>, <code>apply</code> or a bound function give
  the value passed in; then a method call gives the object left of the
  dot; otherwise it is <code>undefined</code> in strict code or the
  global object in sloppy code. Arrow functions have no
  <code>this</code> of their own and take it from where they were
  written."
</p>
<p>
  <b>Follow-up: why do arrow functions work differently?</b> "They were
  designed for callbacks. Before arrows, every callback inside a method
  lost the method's <code>this</code>, so code was full of
  <code>const self = this</code> and <code>.bind(this)</code>. Making
  <code>this</code> lexical in arrows, like any other variable, removed
  that whole class of bug. The price is that arrows cannot be methods
  or constructors."
</p>

<h4>2. What does this print, and why?</h4>
<pre><code>const user = {
  name: "ana",
  greetLater() {
    setTimeout(function () {
      console.log("hi " + this.name);
    }, 0);
  },
};
user.greetLater();</code></pre>
<p>
  <b>Model answer.</b> "Not <code>hi ana</code>. The callback is a
  plain function and the timer calls it, not <code>user</code>. In a
  browser the timer passes <code>window</code> as <code>this</code>, so
  it prints <code>hi</code> followed by <code>window.name</code>, which
  is usually an empty string. The fix is an arrow callback, which
  borrows <code>greetLater</code>'s <code>this</code>, which is
  <code>user</code>."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates say it throws because <code>this</code> is
  <code>undefined</code>. In a browser it does not: the timer supplies
  <code>window</code> on purpose, even in strict code. Saying "the
  caller decides, and a browser timer passes the global object" is the
  answer that shows you understand the rule rather than a list of cases.
</div>
<p>
  <b>Follow-up: give two other fixes.</b> "Bind the callback,
  <code>setTimeout(function () { ... }.bind(this), 0)</code>, or capture
  the object before the callback, <code>const self = this</code>, and
  use <code>self.name</code> inside. Both were common before arrows; the
  arrow is shorter and keeps the intent visible."
</p>

<h4>3. Implement bind</h4>
<p>
  <b>Model answer.</b> Write <code>myBind</code> from the section above:
  a function that returns a closure, the closure calls
  <code>fn.apply(thisArg, [...preset, ...args])</code>. Say why it is
  permanent: the closure ignores the <code>this</code> its own caller
  passes.
</p>
<p>
  <b>Follow-up: what does your version get wrong with new?</b> "The real
  <code>bind</code> lets <code>new</code> win: constructing a bound
  function ignores the bound <code>this</code> and builds a new instance
  of the original. I can detect that with <code>new.target</code>
  inside the closure and, when it is set, return
  <code>new fn(...preset, ...args)</code> instead of calling
  <code>apply</code>. The real one also sets <code>name</code> to
  <code>"bound fn"</code> and reduces <code>length</code> by the number
  of preset arguments."
</p>

<h4>4. Arrow field or prototype method for an event handler?</h4>
<p>
  <b>Model answer.</b> "An arrow field survives being passed as a
  callback, which is why it is popular for handlers. It costs one
  function per instance, and it cannot be reached with
  <code>super</code> or replaced on the prototype in a test. For a few
  components I use the arrow field. For thousands of instances, or a
  class meant to be extended, I keep a prototype method and wrap it at
  the call site, <code>() =&gt; this.handle()</code>."
</p>
<p>
  <b>Follow-up: why did old React class components bind in the
  constructor?</b> "Because JSX passes <code>onClick={this.handle}</code>
  as a value, which loses the dot, so React calls the handler without
  the component as <code>this</code>. Writing
  <code>this.handle = this.handle.bind(this)</code> once in the
  constructor fixed it for the life of the instance without making a new
  function on every render."
</p>

<p><b>How to recognise a this question in the wild:</b></p>
<ul>
  <li>"Cannot read properties of undefined" thrown inside a callback or a detached method.</li>
  <li>A method name passed without being called: <code>onClick={obj.save}</code>, <code>.then(obj.load)</code>, <code>arr.map(obj.format)</code>.</li>
  <li><code>const self = this</code>, <code>const that = this</code> or <code>.bind(this)</code> in older code: someone already fought this bug here.</li>
  <li>A value that is <code>NaN</code> or empty instead of an error, after a timer or an event handler.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "<code>this</code> is
  set by the call, not the definition. Check for <code>new</code>, then
  for <code>call</code>/<code>apply</code>/<code>bind</code>, then for a
  dot, and if none of those apply it is <code>undefined</code> in strict
  code. Arrows have no <code>this</code> at all; they borrow the one
  around them. When someone else calls my function, they choose."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Rank the four binding rules from memory, and show with code that <code>new</code> beats <code>bind</code>.</li>
    <li>Explain why <code>(obj.fn)()</code> keeps <code>this</code> but <code>(0, obj.fn)()</code> loses it, using the idea of a reference.</li>
    <li>Say what <code>this</code> is when a method found on a prototype runs, and why that makes one shared method enough for every instance.</li>
    <li>Say what a plain call gives in a module, in a class, and in a sloppy classic script.</li>
    <li>Write <code>bind</code> from memory and explain why binding twice changes nothing.</li>
    <li>Say why an arrow function should never be used as an object method, in terms of where it looks up <code>this</code>.</li>
    <li>Explain why <code>setTimeout(obj.method)</code> runs on the wrong object without throwing in a browser.</li>
    <li>Weigh an arrow class field against a prototype method, including the per-instance cost.</li>
  </ul>
</div>`,
};
