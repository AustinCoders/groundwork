import type { Chapter } from "../types";

export const typesValues: Chapter = {
  id: "types-values",
  num: "B7",
  title: "Types & values",
  short: "Types & values",
  levels: ["beginner"],
  prerequisites: ["setup-mental-model", "var-let-const"],
  practice: ["ex-typeof-guard", "ex-falsy-filter", "ex-same-value", "ex-copy-share", "ex-apply-patch"],
  ready: true,
  subtitle: "Eight types, two ways a variable can hold a value, and the checks that tell them apart.",
  body: `<h3>Eight types, and why each one exists</h3>
<p>
  Every value in JavaScript has exactly one of eight types. Variables have
  no type of their own (<a href="/notes/setup-mental-model">the first
  chapter</a> showed one <code>let</code> holding a number, then a string),
  so "what type is this?" is always a question about a value.
</p>
<p>
  Rather than memorise the eight, derive them from what every program needs
  to say. Then the odd parts of the list, two kinds of nothing and two kinds
  of number, stop looking odd:
</p>
<table>
  <tr><th>The program needs to say</th><th>Type</th><th>Its values</th><th>Written as</th></tr>
  <tr><td>"nothing has been put here"</td><td>Undefined</td><td>exactly one: <code>undefined</code></td><td><code>undefined</code></td></tr>
  <tr><td>"there is deliberately nothing here"</td><td>Null</td><td>exactly one: <code>null</code></td><td><code>null</code></td></tr>
  <tr><td>yes or no</td><td>Boolean</td><td><code>true</code> and <code>false</code></td><td><code>true</code></td></tr>
  <tr><td>a quantity, whole or fractional</td><td>Number</td><td>64-bit floating-point values, including <code>NaN</code>, <code>Infinity</code> and <code>-0</code></td><td><code>42</code>, <code>3.5</code></td></tr>
  <tr><td>a whole number too big for Number</td><td>BigInt</td><td>integers of any size</td><td><code>9007199254740993n</code></td></tr>
  <tr><td>text</td><td>String</td><td>sequences of UTF-16 code units</td><td><code>"hi"</code></td></tr>
  <tr><td>a property key that cannot clash with anyone else's</td><td>Symbol</td><td>a new, unique value per call</td><td><code>Symbol("id")</code></td></tr>
  <tr><td>a thing made of parts</td><td>Object</td><td>collections of properties</td><td><code>{ a: 1 }</code>, <code>[1, 2]</code></td></tr>
</table>
<p>
  The first seven are the <b>primitive</b> types: the specification lists
  exactly these eight and calls any value that is not an object a primitive.
  Symbol arrived in 2015 and BigInt in 2020.
</p>
<p>
  There is no array, function or date type. An array is an object with
  numeric keys and a <code>length</code> that keeps itself up to date, a
  function is an object you can call, and a <code>Date</code> is an object
  holding a timestamp. Their type is Object, so everything below about
  objects applies to them. <code>typeof</code> is the built-in way to ask
  about types; run it over one value of each kind and compare with the
  table:
</p>
<div class="try">
  <pre><code>console.log("undefined      -&gt;", typeof undefined);
console.log("null           -&gt;", typeof null);
console.log("true           -&gt;", typeof true);
console.log("42             -&gt;", typeof 42);
console.log("NaN            -&gt;", typeof NaN);
console.log("10n            -&gt;", typeof 10n);
console.log('"hi"           -&gt;', typeof "hi");
console.log('Symbol("id")   -&gt;', typeof Symbol("id"));
console.log("{}             -&gt;", typeof {});
console.log("[1, 2]         -&gt;", typeof [1, 2]);
console.log("function () {} -&gt;", typeof function () {});</code></pre>
</div>
<p class="sub">
  Two answers disagree with the table: <code>null</code> claims to be an
  object, and the function claims a type that does not exist. Those are
  typeof's two lies, covered below. <code>NaN</code> is not a lie: it is a
  Number, the result of a calculation that failed.
</p>

<h3>Primitives are values; objects are places</h3>
<p>
  Try to change the number <code>5</code>. You cannot: <code>5 + 1</code>
  does not alter the <code>5</code>, it produces a new value. Every
  primitive works this way. No operation edits a primitive; each produces
  another one.
</p>
<p>
  Now ask what <code>let b = a</code> should do when <code>a</code> holds
  <code>5</code>. Should <code>b</code> get its own <code>5</code>, or share
  <code>a</code>'s? For a primitive it cannot matter: since nothing can
  change the <code>5</code>, no experiment can tell the two apart.
</p>
<p>
  Objects are different, because an object can be changed after it is made:
  <code>o.n = 20</code> edits the object in place. Now sharing is visible.
  If two variables share an object, a change made through one is seen
  through the other. The language has to choose, and JavaScript chooses
  sharing. Each object lives in its own place in memory, and a variable
  holds a <b>reference</b> to that place: an arrow to the object, not the
  object itself.
</p>
<p>
  That gives one rule that covers both cases: <b>assignment copies what the
  variable holds</b>. For a primitive, that is the value. For an object, it
  is the reference, so after <code>let o2 = o1</code> there are two names and
  one object. Click the buttons and watch which side changes:
</p>

<div class="demo">
  <div class="demo__bar">Copy a value, copy a reference</div>
  <div class="demo__body">
    <div class="boxes">
      <div class="bx is-prim">
        <div class="bx__cap">Primitive: the value is copied</div>
        <div class="bx__slot"><b>let a = 10</b><span id="tv-cv-a">10</span></div>
        <div class="bx__slot"><b>let b = a</b><span id="tv-cv-b">10</span></div>
        <div class="bx__arrow" id="tv-cv-msg">two separate values</div>
      </div>
      <div class="bx is-ref">
        <div class="bx__cap">Object: the reference is copied</div>
        <div class="bx__slot"><b>let o1 = { n: 10 }</b><span id="tv-cr-1">{ n: 10 }</span></div>
        <div class="bx__slot"><b>let o2 = o1</b><span id="tv-cr-2">{ n: 10 }</span></div>
        <div class="bx__arrow" id="tv-cr-msg">two names, one object</div>
      </div>
    </div>
    <div class="demo__ctl">
      <button class="btn" id="tv-cv-go" type="button">b = 20 and o2.n = 20</button>
      <button class="btn" id="tv-cv-move" type="button">o2 = { n: 30 }</button>
      <button class="btn btn--ghost" id="tv-cv-reset" type="button">Reset</button>
    </div>
    <p class="demo__note" id="tv-cv-note">
      Change the second name on each side, then look at the first.
    </p>
  </div>
</div>

<script>
(function () {
  var a = document.getElementById("tv-cv-a");
  if (!a) return;
  if (a.dataset.demoInit) return;
  a.dataset.demoInit = "1";
  var b = document.getElementById("tv-cv-b");
  var o1 = document.getElementById("tv-cr-1");
  var o2 = document.getElementById("tv-cr-2");
  var primMsg = document.getElementById("tv-cv-msg");
  var refMsg = document.getElementById("tv-cr-msg");
  var note = document.getElementById("tv-cv-note");

  function paint(el, text, tone) {
    el.textContent = text;
    el.style.color = tone ? "var(--c-" + tone + ")" : "";
  }

  function reset() {
    paint(a, "10");
    paint(b, "10");
    paint(o1, "{ n: 10 }");
    paint(o2, "{ n: 10 }");
    primMsg.textContent = "two separate values";
    refMsg.textContent = "two names, one object";
    note.textContent = "Change the second name on each side, then look at the first.";
  }

  document.getElementById("tv-cv-go").addEventListener("click", function () {
    reset();
    paint(b, "20", "green");
    paint(o2, "{ n: 20 }", "green");
    paint(o1, "{ n: 20 }", "red");
    primMsg.textContent = "a is still 10";
    refMsg.textContent = "o1 changed too: it is the same object";
    note.textContent = "b got its own 10, so changing b leaves a alone. o2 got a copy of the arrow, so o2.n = 20 edits the one object both names point at.";
  });

  document.getElementById("tv-cv-move").addEventListener("click", function () {
    reset();
    paint(o2, "{ n: 30 }", "green");
    refMsg.textContent = "o2 now points at a new object";
    note.textContent = "Assigning to o2 moves o2's arrow to a brand-new object. o1 still points at the old one, untouched. Editing an object and pointing a name elsewhere are different operations.";
  });

  document.getElementById("tv-cv-reset").addEventListener("click", reset);
})();
</script>

<p>
  Why sharing? Copying an object on every assignment would cost time in
  proportion to its size, and it would break identity: put a user into a
  list, and the list would hold a different user from yours. A reference
  costs the same few bytes whatever the object holds. It is also what
  <code>const</code> locks, as <a href="/notes/var-let-const">var, let and
  const</a> showed: the arrow, not the object.
</p>

<h3>Primitives cannot change</h3>
<p>
  Strings are where immutability surprises people, because a string looks
  like a row of characters you could edit one at a time.
</p>
<div class="try">
  <pre><code>const word = "hello";
try {
  word[0] = "H";
} catch (err) {
  console.log(err.name + ": " + err.message);
}
console.log(word);                 <span class="c">// hello: untouched</span>
console.log(word.toUpperCase());   <span class="c">// HELLO: a new string</span>
console.log(word);                 <span class="c">// hello, still</span>

let name = "ana";
name = name.toUpperCase();         <span class="c">// the variable moves to a new string</span>
console.log(name);                 <span class="c">// ANA</span></code></pre>
</div>
<p>
  In strict code, which every module, class body and code box on this site
  is, the write throws a <code>TypeError</code>. In an old sloppy script it
  fails silently, which is where the folk rule "strings ignore writes" comes
  from. Either way the string is unchanged, and every string method,
  <code>toUpperCase</code>, <code>slice</code>, <code>replace</code> and the
  rest, returns a new string.
</p>
<p>
  The last lines show the distinction that matters: changing a
  <em>variable</em> is not changing a <em>value</em>.
  <code>name = name.toUpperCase()</code> builds a new string and moves the
  name to it; the old <code>"ana"</code> is untouched, and the garbage
  collector reclaims it once nothing refers to it. <code>count++</code> works
  the same way. Immutability is also what makes sharing primitives free:
  passing a long string to a function copies no characters, because neither
  side can change them.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let a = "cat";
let b = a;
b += "s";

const x = { n: 1 };
const y = x;
y.n += 1;

console.log(a, x.n);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>cats 2</code></li>
    <li data-choice="b"><code>cat 2</code></li>
    <li data-choice="c"><code>cat 1</code></li>
    <li data-choice="d"><code>cats 1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>b += "s"</code> builds the new string <code>"cats"</code> and
      moves <code>b</code> to it; <code>a</code> still holds
      <code>"cat"</code>. <code>y</code> holds a copy of the reference in
      <code>x</code>, so <code>y.n += 1</code> edits the one object both
      names point at, and <code>x.n</code> reads <code>2</code>. The two
      halves look alike, but the first reassigns a variable and the second
      edits an object.
    </p>
  </div>
</div>

<h3>Identity: what === compares</h3>
<p>
  Because primitives are values, <code>===</code> compares them by value:
  two strings with the same characters are equal however they were built,
  so <code>"ab" + "c" === "abc"</code> is <code>true</code>. Objects are
  places, so for them <code>===</code> asks a different question: are these
  the same place? Two objects with identical contents are still two
  objects.
</p>
<pre><code>const a = { id: 1 };
const b = a;
const c = { id: 1 };

a === b;    <span class="c">// true: one object, two names</span>
a === c;    <span class="c">// false: same contents, different objects</span></code></pre>
<p>That one rule explains several everyday surprises:</p>
<ul>
  <li><code>[] === []</code> is <code>false</code>, so <code>if (list === [])</code> is never true. Test <code>list.length === 0</code>.</li>
  <li><code>users.includes({ id: 1 })</code> is <code>false</code> even when an equal-looking object is in the array, and a <code>Map</code> with object keys finds a key only when you pass the same object.</li>
  <li>Checking that two objects hold the same data means visiting every property, recursively. Identity is one comparison of two references.</li>
</ul>
<p>
  For numbers, <code>===</code> has two exceptions from the floating-point
  format: <code>NaN</code> is not equal to itself (the one value for which
  <code>x !== x</code>), and <code>0</code> and <code>-0</code>, two
  different values, count as equal. <code>Object.is</code> answers the
  stricter "are these the same value?", and SameValueZero sits between:
</p>
<table>
  <tr><th>Comparing</th><th><code>===</code></th><th><code>Object.is</code></th><th><code>includes</code>, <code>Map</code>, <code>Set</code> (SameValueZero)</th></tr>
  <tr><td><code>NaN</code> and <code>NaN</code></td><td class="tone-bad">false</td><td class="tone-yes">true</td><td class="tone-yes">true</td></tr>
  <tr><td><code>0</code> and <code>-0</code></td><td class="tone-yes">true</td><td class="tone-bad">false</td><td class="tone-yes">true</td></tr>
  <tr><td><code>"1"</code> and <code>1</code></td><td>false</td><td>false</td><td>false</td></tr>
  <tr><td>two separate <code>{}</code></td><td>false</td><td>false</td><td>false</td></tr>
  <tr><td>one object and itself</td><td>true</td><td>true</td><td>true</td></tr>
</table>
<div class="try">
  <pre><code>const a = { id: 1 };
const b = a;
const c = { id: 1 };
console.log(a === b, a === c);                         <span class="c">// true false</span>
console.log([a].includes(c));                          <span class="c">// false: it looks for the same object</span>
console.log(NaN === NaN, Object.is(NaN, NaN));         <span class="c">// false true</span>
console.log(0 === -0, Object.is(0, -0));               <span class="c">// true false</span>
console.log([NaN].includes(NaN), [NaN].indexOf(NaN));  <span class="c">// true -1</span></code></pre>
</div>
<p class="sub">
  Use <code>===</code> day to day. To test for <code>NaN</code>, use
  <code>Number.isNaN</code>; reach for <code>Object.is</code> only when the
  sign of zero matters. The looser <code>==</code> converts its operands
  before comparing, and that algorithm belongs to
  <a href="/notes/operators-flow">Operators &amp; flow</a>.
</p>

<h3>Copying: what each kind of copy shares</h3>
<p>
  A function call follows the assignment rule: each parameter is a new
  variable holding a copy of what the argument held. So JavaScript passes
  <b>every</b> argument by value, and for an object that value is a
  reference. The function can change the caller's object through it, but
  cannot make the caller's variable point elsewhere. This is called
  <b>call by sharing</b>.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function rename(user) {
  user.name = "Raj";
  user = { name: "Mei" };
  user.name = "Zoe";
}

const person = { name: "Ana" };
rename(person);
console.log(person.name);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Ana</code></li>
    <li data-choice="b"><code>Zoe</code></li>
    <li data-choice="c"><code>Raj</code></li>
    <li data-choice="d"><code>Mei</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>user</code> starts as a copy of the arrow in
      <code>person</code>, so the first line renames Ana's object to Raj.
      The second line points the local <code>user</code> at a new object;
      <code>person</code> still points at the old one, and the third line
      edits only the new object. If objects were passed by reference, the
      reassignment would have reached <code>person</code>, giving
      <code>Zoe</code>.
    </p>
  </div>
</div>

<p>
  When you want a copy, you have to make one. Spread (<code>{ ...obj
  }</code>, <code>[...arr]</code>), <code>Object.assign({}, obj)</code> and
  <code>arr.slice()</code> make a <b>shallow</b> copy: one new outer object,
  with each property's value copied in. A primitive value is then
  independent; a reference is the same arrow, so nested objects stay shared.
</p>

<h4>Dry run: one spread, three names, three objects</h4>
<pre><code>const team = { name: "core", members: ["ana"] };   <span class="c">// line 1</span>
const alias = team;                                  <span class="c">// line 2</span>
const copy = { ...team };                            <span class="c">// line 3</span>
alias.name = "web";                                  <span class="c">// line 4</span>
copy.members.push("raj");                            <span class="c">// line 5</span>
copy.name = "api";                                   <span class="c">// line 6</span></code></pre>
<table>
  <tr><th>Line</th><th>What happens in memory</th><th><code>team.name</code></th><th><code>team.members</code></th><th><code>copy.name</code></th></tr>
  <tr><td>1</td><td>Two objects: the team (#1) and the array (#2). <code>team</code> points at #1, whose <code>members</code> points at #2.</td><td><code>"core"</code></td><td><code>["ana"]</code></td><td>not yet</td></tr>
  <tr><td>2</td><td>No new object: <code>alias</code> gets a copy of the arrow to #1.</td><td><code>"core"</code></td><td><code>["ana"]</code></td><td>not yet</td></tr>
  <tr><td>3</td><td>One new object, #3. Spread copies the string in <code>name</code> and the arrow to #2 in <code>members</code>.</td><td><code>"core"</code></td><td><code>["ana"]</code></td><td><code>"core"</code></td></tr>
  <tr><td>4</td><td>Writes through <code>alias</code> into #1, which <code>team</code> also names.</td><td class="tone-bad"><code>"web"</code></td><td><code>["ana"]</code></td><td><code>"core"</code></td></tr>
  <tr><td>5</td><td><code>copy.members</code> is #2, shared with #1, so both see the push.</td><td><code>"web"</code></td><td class="tone-bad"><code>["ana", "raj"]</code></td><td><code>"core"</code></td></tr>
  <tr><td>6</td><td>Writes into #3 only: top-level properties of a copy are independent.</td><td><code>"web"</code></td><td><code>["ana", "raj"]</code></td><td><code>"api"</code></td></tr>
</table>
<p class="sub">
  Three names, three objects, and the copy made only one of them. The red
  cells are the classic bugs: line 4 changed <code>team</code> through a
  name that never mentions it, and line 5 changed it through a copy.
</p>

<figure>
  <svg viewBox="0 0 680 320" class="dg" role="img" aria-label="team and alias point at one object. copy, made by spread, is a second object whose members arrow points at the same array. deep, made by structuredClone, has its own object and its own array.">
    <g class="rough">
      <rect class="box" x="20" y="30" width="100" height="40" rx="8" />
      <rect class="box" x="20" y="90" width="100" height="40" rx="8" />
      <rect class="box" x="20" y="160" width="100" height="40" rx="8" />
      <rect class="box" x="20" y="250" width="100" height="40" rx="8" />
      <rect class="boxg" x="220" y="40" width="190" height="80" rx="8" />
      <rect class="boxg" x="220" y="150" width="190" height="70" rx="8" />
      <rect class="boxg" x="220" y="240" width="190" height="70" rx="8" />
      <rect class="boxy" x="490" y="110" width="170" height="50" rx="8" />
      <rect class="boxy" x="490" y="250" width="170" height="50" rx="8" />
    </g>
    <line class="ln" x1="120" y1="50" x2="216" y2="62" marker-end="url(#arrow)" />
    <line class="ln" x1="120" y1="110" x2="216" y2="96" marker-end="url(#arrow)" />
    <line class="ln" x1="120" y1="180" x2="216" y2="182" marker-end="url(#arrow)" />
    <line class="ln" x1="120" y1="270" x2="216" y2="272" marker-end="url(#arrow)" />
    <line class="ln" x1="330" y1="96" x2="486" y2="126" marker-end="url(#arrow)" />
    <line class="lnr" x1="330" y1="201" x2="486" y2="148" marker-end="url(#arrow)" />
    <line class="ln" x1="330" y1="291" x2="486" y2="280" marker-end="url(#arrow)" />
    <text class="sm" x="70" y="20" text-anchor="middle">names</text>
    <text class="sm" x="315" y="24" text-anchor="middle">objects</text>
    <text class="sm" x="575" y="100" text-anchor="middle">arrays</text>
    <text class="lbl" x="70" y="55" text-anchor="middle" style="font-size:15px">team</text>
    <text class="lbl" x="70" y="115" text-anchor="middle" style="font-size:15px">alias</text>
    <text class="lbl" x="70" y="185" text-anchor="middle" style="font-size:15px">copy</text>
    <text class="lbl" x="70" y="275" text-anchor="middle" style="font-size:15px">deep</text>
    <text class="lbl" x="236" y="72" style="font-size:15px">#1 name: "web"</text>
    <text class="lbl" x="236" y="102" style="font-size:15px">members:</text>
    <text class="lbl" x="236" y="178" style="font-size:15px">#3 name: "api"</text>
    <text class="lbl" x="236" y="206" style="font-size:15px">members:</text>
    <text class="lbl" x="236" y="268" style="font-size:15px">name: "web"</text>
    <text class="lbl" x="236" y="296" style="font-size:15px">members:</text>
    <text class="lbl" x="575" y="140" text-anchor="middle" style="font-size:15px">#2 ["ana", "raj"]</text>
    <text class="lbl" x="575" y="280" text-anchor="middle" style="font-size:15px">["ana", "raj"]</text>
    <text class="sm rd" x="440" y="200" text-anchor="middle">shared</text>
    <text class="sm gr" x="575" y="318" text-anchor="middle">its own array</text>
  </svg>
  <figcaption>After the dry run, plus <code>const deep = structuredClone(team)</code>. Spread made one new object and copied the arrow to the array, so the red arrow is shared. structuredClone made a new object for every object it reached.</figcaption>
</figure>

<p>
  For a <b>deep</b> copy, where nothing is shared, call
  <code>structuredClone(value)</code>, built into browsers and Node. It
  copies every object reachable from the value, keeping a record of what it
  has copied so that cycles survive, and it understands arrays, plain
  objects, <code>Date</code>, <code>Map</code>, <code>Set</code>,
  <code>RegExp</code> and errors. It refuses behaviour: a function anywhere
  inside throws a <code>DataCloneError</code>, a class instance comes back as
  a plain object without its prototype or methods, and getters are replaced
  by their current values. The old trick,
  <code>JSON.parse(JSON.stringify(value))</code>, is worse: it turns dates
  into strings and a <code>Map</code> or <code>Set</code> into an empty
  object, silently drops <code>undefined</code> and functions, and throws
  on a bigint or a cycle.
</p>
<div class="try">
  <pre><code>const team = { name: "core", members: ["ana"], since: new Date(0) };

const shallow = { ...team };
const deep = structuredClone(team);
shallow.members.push("raj");

console.log(team.members.length);                <span class="c">// 2: shallow shares the array</span>
console.log(deep.members.length);                <span class="c">// 1: deep has its own</span>
console.log(deep.since instanceof Date);         <span class="c">// true: dates survive</span>
console.log(typeof JSON.parse(JSON.stringify(team)).since);   <span class="c">// string: JSON does not keep dates</span>

try {
  structuredClone({ save() {} });
} catch (err) {
  console.log(err.name);                         <span class="c">// DataCloneError</span>
}</code></pre>
</div>
<p>What each operation costs follows from what it has to touch:</p>
<table>
  <tr><th>Operation</th><th>Time</th><th>Why</th></tr>
  <tr><td><code>b = a</code>, or passing <code>a</code> to a function</td><td>O(1)</td><td>copies one reference, whatever the object holds</td></tr>
  <tr><td><code>a === b</code> on two objects</td><td>O(1)</td><td>compares two references</td></tr>
  <tr><td><code>{ ...a }</code>, <code>arr.slice()</code></td><td>O(k)</td><td>visits the k top-level properties only</td></tr>
  <tr><td><code>structuredClone(a)</code></td><td>O(n)</td><td>visits all n reachable values, plus memory to record visited objects</td></tr>
  <tr><td>"do these two objects hold the same data?"</td><td>O(n)</td><td>must look at every value, recursively</td></tr>
</table>
<p>
  That table is the argument for copying only the path you change.
  <code>{ ...user, address: { ...user.address, city: "Pune" } }</code> makes
  two new objects and shares the rest, where a deep clone would copy the
  whole user. The original stays intact, and one <code>!==</code> tells a
  program that something changed, which is what UI libraries that compare
  state by identity rely on.
</p>

<h3>typeof, and its two lies</h3>
<p>
  A perfect <code>typeof</code> would give one answer per type. It does have
  eight answers, but they do not line up with the eight types: one type
  borrows another's answer, and one is split in two.
</p>
<figure>
  <svg viewBox="0 0 680 420" class="dg" role="img" aria-label="Six primitive types map straight across to their own typeof answer. Null maps to object, a lie. Object maps to object for most objects and to function for callable ones, the second lie.">
    <g class="rough">
      <rect class="box" x="20" y="30" width="180" height="32" rx="8" />
      <rect class="box" x="20" y="72" width="180" height="32" rx="8" />
      <rect class="box" x="20" y="114" width="180" height="32" rx="8" />
      <rect class="box" x="20" y="156" width="180" height="32" rx="8" />
      <rect class="box" x="20" y="198" width="180" height="32" rx="8" />
      <rect class="box" x="20" y="240" width="180" height="32" rx="8" />
      <rect class="boxr" x="20" y="282" width="180" height="32" rx="8" />
      <rect class="boxy" x="20" y="344" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="30" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="72" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="114" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="156" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="198" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="240" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="282" width="180" height="32" rx="8" />
      <rect class="boxg" x="480" y="344" width="180" height="32" rx="8" />
    </g>
    <line class="ln" x1="200" y1="46" x2="476" y2="46" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="88" x2="476" y2="88" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="130" x2="476" y2="130" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="172" x2="476" y2="172" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="214" x2="476" y2="214" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="256" x2="476" y2="256" marker-end="url(#arrow)" />
    <line class="lnr" x1="200" y1="298" x2="476" y2="298" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="352" x2="476" y2="304" marker-end="url(#arrow)" />
    <line class="lnr" x1="200" y1="366" x2="476" y2="362" marker-end="url(#arrow)" />
    <text class="sm" x="110" y="20" text-anchor="middle">the eight types</text>
    <text class="sm" x="570" y="20" text-anchor="middle">what typeof says</text>
    <text class="lbl" x="110" y="51" text-anchor="middle" style="font-size:15px">Undefined</text>
    <text class="lbl" x="110" y="93" text-anchor="middle" style="font-size:15px">Boolean</text>
    <text class="lbl" x="110" y="135" text-anchor="middle" style="font-size:15px">Number</text>
    <text class="lbl" x="110" y="177" text-anchor="middle" style="font-size:15px">BigInt</text>
    <text class="lbl" x="110" y="219" text-anchor="middle" style="font-size:15px">String</text>
    <text class="lbl" x="110" y="261" text-anchor="middle" style="font-size:15px">Symbol</text>
    <text class="lbl" x="110" y="303" text-anchor="middle" style="font-size:15px">Null</text>
    <text class="lbl" x="110" y="365" text-anchor="middle" style="font-size:15px">Object</text>
    <text class="lbl" x="570" y="51" text-anchor="middle" style="font-size:15px">"undefined"</text>
    <text class="lbl" x="570" y="93" text-anchor="middle" style="font-size:15px">"boolean"</text>
    <text class="lbl" x="570" y="135" text-anchor="middle" style="font-size:15px">"number"</text>
    <text class="lbl" x="570" y="177" text-anchor="middle" style="font-size:15px">"bigint"</text>
    <text class="lbl" x="570" y="219" text-anchor="middle" style="font-size:15px">"string"</text>
    <text class="lbl" x="570" y="261" text-anchor="middle" style="font-size:15px">"symbol"</text>
    <text class="lbl" x="570" y="303" text-anchor="middle" style="font-size:15px">"object"</text>
    <text class="lbl" x="570" y="365" text-anchor="middle" style="font-size:15px">"function"</text>
    <text class="sm rd" x="338" y="290" text-anchor="middle">lie 1: null is a primitive</text>
    <text class="sm" x="338" y="320" text-anchor="middle" transform="rotate(-10 338 320)">arrays, dates, maps, {}</text>
    <text class="sm rd" x="338" y="386" text-anchor="middle">lie 2: anything callable</text>
    <text class="sm" x="340" y="412" text-anchor="middle">Six types map straight across. Null and Object do not.</text>
  </svg>
  <figcaption>typeof has eight answers for eight types, but Null borrows Object's answer and Object is split into two answers.</figcaption>
</figure>

<h4>Lie 1: null says "object"</h4>
<p>
  This one is a fossil. The first JavaScript engine, in 1995, stored each
  value as a type tag plus data, and the tag for objects was <code>0</code>.
  <code>null</code> was the null pointer, all zeros, so its tag read as
  "object". A fix making <code>typeof null</code> return
  <code>"null"</code> was proposed and rejected: too much working code
  already depended on the old answer. The consequence:
  <code>typeof x === "object"</code> does not prove you can read a property
  of <code>x</code>, because <code>null.name</code> throws. Every "is this an
  object?" check needs <code>x !== null</code> beside it.
</p>

<h4>Lie 2: functions say "function"</h4>
<p>
  The specification defines a function as an object that supports being
  called, and <code>typeof</code> checks exactly that: a callable object
  answers <code>"function"</code>, any other object <code>"object"</code>.
  Knowing whether you can call something is useful, but it splits one type
  in two, and classes, being functions underneath, answer
  <code>"function"</code> too. Arrays, dates, maps and plain objects all
  answer <code>"object"</code>: true, but <code>typeof</code> cannot see
  past the type.
</p>
<p>
  Two more facts. <code>typeof</code> on a name never declared returns
  <code>"undefined"</code> instead of throwing, though a <code>let</code> in
  its dead zone still throws (see <a href="/notes/execution-context">the
  execution context chapter</a>). And browsers keep one oddity for old
  pages: <code>typeof document.all</code> is <code>"undefined"</code>,
  although it is an object.
</p>

<h4>Checks that tell the truth</h4>
<table>
  <tr><th>You want to know</th><th>Write</th><th>Why this one</th></tr>
  <tr><td>is it <code>null</code>?</td><td><code>v === null</code></td><td>typeof cannot tell null from an object</td></tr>
  <tr><td>is it an array?</td><td><code>Array.isArray(v)</code></td><td>also works for arrays from another frame (an iframe), where <code>instanceof Array</code> fails</td></tr>
  <tr><td>can I call it?</td><td><code>typeof v === "function"</code></td><td>the second lie, put to use</td></tr>
  <tr><td>is it an object, other than a function?</td><td><code>v !== null &amp;&amp; typeof v === "object"</code></td><td>both halves are needed</td></tr>
  <tr><td>is it a primitive?</td><td><code>Object(v) !== v</code></td><td><code>Object(v)</code> returns an object unchanged and turns anything else into a new object</td></tr>
  <tr><td>which built-in object?</td><td><code>Object.prototype.toString.call(v)</code></td><td>gives <code>"[object Date]"</code>, <code>"[object Null]"</code></td></tr>
</table>
<div class="try">
  <pre><code>function describe(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}
console.log(describe(null), describe([1]), describe({}), describe(describe));

const isPrimitive = (v) =&gt; Object(v) !== v;
console.log(isPrimitive("hi"), isPrimitive(null), isPrimitive([]));

console.log(Object.prototype.toString.call(new Date(0)));
console.log(Object.prototype.toString.call(null));</code></pre>
</div>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log(typeof null);
console.log(typeof function () {});
console.log(typeof class {});
console.log(typeof typeof 42);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>null, function, class, number</code></li>
    <li data-choice="b"><code>object, function, function, string</code></li>
    <li data-choice="c"><code>object, object, function, number</code></li>
    <li data-choice="d"><code>object, function, object, string</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>null</code> is the first lie. A function expression and a class
      are both callable objects, so both say <code>"function"</code>; there
      is no <code>"class"</code> answer. The last line is two operators:
      <code>typeof 42</code> is the string <code>"number"</code>, and the
      type of any string is <code>"string"</code>.
    </p>
  </div>
</div>

<h3>Wrapper objects: how a primitive has methods</h3>
<p>
  <code>"hello".toUpperCase()</code> reads a property, then calls it. But
  properties belong to objects, and <code>"hello"</code> is not one. The
  rule that makes it work: reading a property of a primitive wraps it in an
  object of the matching wrapper type (<code>String</code>,
  <code>Number</code>, <code>Boolean</code>, <code>Symbol</code> or
  <code>BigInt</code>), looks the property up there, and discards the
  wrapper. <code>toUpperCase</code> lives on <code>String.prototype</code>,
  which every <code>String</code> wrapper inherits. Engines optimise the
  short-lived object away, but the result is as if it had been made.
</p>
<p>That one rule explains three facts:</p>
<ul>
  <li><b><code>null</code> and <code>undefined</code> have no wrapper</b>, so reading any property of them throws "Cannot read properties of null", one of the most common crashes in JavaScript.</li>
  <li><b>Writing a property on a primitive writes to the throwaway wrapper</b>: lost in sloppy code, a <code>TypeError</code> in strict code, as in the immutability section.</li>
  <li><b>A method added to <code>String.prototype</code> appears on every string.</b> That is how built-ins work, and why adding your own is risky: a future built-in with the same name will clash.</li>
</ul>
<p>
  You can make a wrapper yourself, and should not. <code>new
  String("hi")</code> is a lasting object: <code>typeof</code> says
  <code>"object"</code>, it is truthy even when it wraps <code>false</code>
  or <code>""</code>, and it is never <code>===</code> to a primitive or to
  another wrapper. Called <em>without</em> <code>new</code>,
  <code>String(v)</code>, <code>Number(v)</code> and <code>Boolean(v)</code>
  are conversions that return primitives. <code>Symbol</code> and
  <code>BigInt</code>, designed later, refuse <code>new</code> altogether.
</p>
<div class="try">
  <pre><code>const plain = "hi";
const boxed = new String("hi");
console.log(typeof plain, typeof boxed);                <span class="c">// string object</span>
console.log(plain === "hi", boxed === "hi");            <span class="c">// true false</span>
console.log(new String("hi") === new String("hi"));     <span class="c">// false: two objects</span>
console.log(typeof String(42), String(42));             <span class="c">// string 42: a conversion</span>

try {
  new Symbol("id");
} catch (err) {
  console.log(err.name);                                <span class="c">// TypeError</span>
}</code></pre>
</div>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const flag = new Boolean(false);
const label = flag ? "on" : "off";
console.log(label, typeof flag, flag.valueOf());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>on object false</code></li>
    <li data-choice="b"><code>off boolean false</code></li>
    <li data-choice="c"><code>off object false</code></li>
    <li data-choice="d"><code>on boolean true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>new Boolean(false)</code> is an object, and the test in
      <code>? :</code> asks only whether a value is truthy. Every object is
      truthy; the test never looks inside at the <code>false</code>. So the
      label is <code>"on"</code>, <code>typeof</code> reports
      <code>"object"</code>, and <code>valueOf()</code> unwraps the primitive
      that was stored, <code>false</code>.
    </p>
  </div>
</div>

<h3>null and undefined: two kinds of nothing</h3>
<p>
  Why two values for "nothing"? Because a program needs to say two different
  things. Some absences come from the language itself: a variable never
  assigned, a parameter nobody passed, a property that does not exist, a
  function that ended without <code>return</code>. The language cannot
  invent a meaningful value there, so it supplies <code>undefined</code>.
  Other absences are decisions: a user with no manager, a search that found
  nothing, a field the user cleared. That is a value your program chose, and
  <code>null</code> is the value for choosing it.
</p>
<p>
  The specification agrees: <code>undefined</code> is the value of "any
  variable that has not been assigned a value", and <code>null</code>
  represents "the intentional absence of any object value". Each arrives
  from predictable places:
</p>
<table>
  <tr><th>You get <code>undefined</code> from</th><th>You get <code>null</code> from</th></tr>
  <tr><td>a <code>let</code> or <code>var</code> declared without a value</td><td>your own code, assigning it on purpose</td></tr>
  <tr><td>a parameter the caller left out</td><td><code>document.querySelector</code> when nothing matches</td></tr>
  <tr><td>reading a property or array index that is not there</td><td><code>"abc".match(/x/)</code> when the pattern does not match</td></tr>
  <tr><td>a function that ends without <code>return</code></td><td><code>JSON.parse</code>, since JSON has <code>null</code> and no <code>undefined</code></td></tr>
</table>
<p>The two behave differently in exactly the places that matter:</p>
<table>
  <tr><th></th><th><code>undefined</code></th><th><code>null</code></th></tr>
  <tr><th><code>typeof</code></th><td><code>"undefined"</code></td><td><code>"object"</code>, lie 1</td></tr>
  <tr><th>default parameters and destructuring defaults</th><td class="tone-yes">the default is used</td><td class="tone-bad">the default is not used: null is a real value</td></tr>
  <tr><th>a property in <code>JSON.stringify</code></th><td class="tone-bad">the key is dropped</td><td class="tone-yes">kept as <code>null</code></td></tr>
  <tr><th><code>Number(...)</code></th><td><code>NaN</code></td><td><code>0</code></td></tr>
  <tr><th><code>??</code> and <code>?.</code></th><td>treated as missing</td><td>treated as missing</td></tr>
</table>
<p>
  One more distinction hides inside <code>undefined</code>: a missing
  <code>retries</code> key and a <code>retries</code> key holding
  <code>undefined</code> both read <code>undefined</code>. <code>"retries" in
  opts</code> and <code>Object.hasOwn(opts, "retries")</code> tell them
  apart.
</p>
<div class="try">
  <pre><code>function greet(name = "friend") {
  return "Hi " + name;
}
console.log(greet());              <span class="c">// Hi friend</span>
console.log(greet(undefined));     <span class="c">// Hi friend: undefined means "not given"</span>
console.log(greet(null));          <span class="c">// Hi null: null is an argument</span>

console.log(JSON.stringify({ a: undefined, b: null }));   <span class="c">// {"b":null}</span>
console.log(JSON.stringify([undefined, null]));          <span class="c">// [null,null]</span>
console.log(Number(undefined), Number(null));             <span class="c">// NaN 0</span>

const opts = { retries: undefined };
console.log(opts.retries === undefined, "retries" in opts, "timeout" in opts);   <span class="c">// true true false</span></code></pre>
</div>
<p>
  A convention that works, and that JSON pushes you towards: let
  <code>undefined</code> mean "not provided" and <code>null</code> mean
  "provided, and empty". An API built that way can tell "leave this field
  alone" (key absent) from "clear this field" (key holds <code>null</code>).
  Collapse the two, and a user can never empty a field once filled. The
  "Patch with null and undefined" exercise builds exactly this rule.
</p>

<h3>number and bigint: two kinds of number</h3>
<p>
  Number is one format for every number, a 64-bit IEEE 754 double, so
  <code>1</code> and <code>1.0</code> are the same value. A double carries 53
  bits of precision, so whole numbers are exact up to
  <code>Number.MAX_SAFE_INTEGER</code>, 2<sup>53</sup> &minus; 1 =
  9,007,199,254,740,991. Past it, gaps open: 2<sup>53</sup> + 1 cannot be
  stored and rounds to 2<sup>53</sup>.
</p>
<p>
  The type also holds three values people do not expect: <code>NaN</code>,
  the result of a calculation with no numeric answer such as <code>0 /
  0</code>; <code>Infinity</code> and <code>-Infinity</code>, from overflow
  and division by zero; and <code>-0</code>, a separate value that remembers
  which side of zero a result came from. Arithmetic, rounding and parsing
  belong to <a href="/notes/strings-numbers-math">Strings, numbers &amp;
  Math</a>.
</p>
<p>
  BigInt exists for whole numbers past 2<sup>53</sup>: 64-bit database IDs,
  nanosecond timestamps, exact counters. Write <code>n</code> after the
  literal, or call <code>BigInt("...")</code>. Its rules follow from one
  design goal, never lose precision without telling you:
</p>
<ul>
  <li>Mixing a bigint and a number in arithmetic throws a <code>TypeError</code>. Either automatic conversion could lose something, a bigint's low digits or a number's fraction, so you convert one side yourself.</li>
  <li>Division truncates toward zero, so <code>7n / 2n</code> is <code>3n</code>. Unary <code>+</code> and <code>Math</code> reject bigints, and <code>JSON.stringify</code> throws on them.</li>
  <li>Comparing across the types is allowed, since it loses nothing: <code>1n &lt; 2</code> and <code>1n == 1</code> are <code>true</code>, while <code>1n === 1</code> is <code>false</code> because the types differ.</li>
  <li><code>0n</code> is falsy, and there is no negative zero: <code>-0n</code> is <code>0n</code>.</li>
</ul>
<p>
  Exactness has a price. Bigint arithmetic handles numbers of any length, so
  it is slower than doubles, which the processor handles directly, and its
  timing depends on the values, which is why MDN warns against it for
  cryptography. Use one when values can really pass 2<sup>53</sup>.
  <a href="/notes/types-data">Types &amp; data</a> goes further.
</p>
<div class="try">
  <pre><code>const limit = 2 ** 53;
console.log(limit === limit + 1);              <span class="c">// true: the number ran out of precision</span>
console.log(String(2n ** 53n + 1n));           <span class="c">// 9007199254740993: exact</span>
console.log(String(7n / 2n));                  <span class="c">// 3: no fractions</span>
console.log(typeof 10n, 1n == 1, 1n === 1);    <span class="c">// bigint true false</span>

try {
  console.log(1n + 1);
} catch (err) {
  console.log(err.name);                       <span class="c">// TypeError: no silent mixing</span>
}</code></pre>
</div>
<p class="sub">
  The console here prints a bigint without its <code>n</code>, so the
  example converts with <code>String(...)</code> to keep the output plain.
</p>

<h3>symbol: a key nobody else can collide with</h3>
<p>
  Before 2015, every property key was a string. If two libraries both tag
  your object with a property called <code>id</code>, the second silently
  overwrites the first. A naming convention lowers the odds; only a key
  guaranteed to differ from every other key, including keys in code you have
  never seen, rules the clash out.
</p>
<p>
  That is a symbol. Every call to <code>Symbol()</code> returns a new value
  equal only to itself. The text you pass is a description for debugging,
  not an identity, so <code>Symbol("id") === Symbol("id")</code> is
  <code>false</code>.
</p>
<ul>
  <li><b>Hidden from the usual tools.</b> <code>for...in</code>, <code>Object.keys</code> and <code>JSON.stringify</code> skip symbol keys, so a tag does not leak into your data. <code>Object.getOwnPropertySymbols</code> still lists them: symbols prevent accidents, not access.</li>
  <li><b>Shareable on purpose.</b> <code>Symbol.for("app.id")</code> returns the same symbol from a global registry every time, for code that must agree on one key.</li>
  <li><b>Hooks into the language.</b> Well-known symbols are keys the language looks for: an object with a <code>Symbol.iterator</code> method works in <code>for...of</code>, and <code>Symbol.toPrimitive</code> controls conversion, as the next section shows.</li>
  <li><b>No silent conversion to text.</b> <code>"key: " + sym</code> throws a <code>TypeError</code>; <code>String(sym)</code> and <code>sym.description</code> work when you mean it.</li>
</ul>
<div class="try">
  <pre><code>const tag = Symbol("id");
const user = { name: "ana" };
user[tag] = 42;
user.id = "public";                      <span class="c">// a string key: no clash with the symbol</span>

console.log(user[tag], user.id);                         <span class="c">// 42 public</span>
console.log(Object.keys(user).length, JSON.stringify(user));   <span class="c">// 2 {"name":"ana","id":"public"}</span>
console.log(Symbol("id") === Symbol("id"));              <span class="c">// false</span>
console.log(Symbol.for("id") === Symbol.for("id"));      <span class="c">// true: one registry entry</span>
console.log(String(tag), tag.description);               <span class="c">// Symbol(id) id</span>

try {
  console.log("key: " + tag);
} catch (err) {
  console.log(err.name);                                 <span class="c">// TypeError</span>
}</code></pre>
</div>

<h3>Converting between types</h3>
<p>
  Values often arrive as the wrong type: a form field always gives a string.
  Three functions convert on purpose. Called without <code>new</code>,
  <code>String(v)</code>, <code>Number(v)</code> and
  <code>Boolean(v)</code> each return a primitive of their type:
</p>
<table>
  <tr><th>value</th><th><code>String(v)</code></th><th><code>Number(v)</code></th><th><code>Boolean(v)</code></th></tr>
  <tr><td><code>undefined</code></td><td><code>"undefined"</code></td><td class="tone-bad">NaN</td><td class="tone-bad">false</td></tr>
  <tr><td><code>null</code></td><td><code>"null"</code></td><td>0</td><td class="tone-bad">false</td></tr>
  <tr><td><code>""</code></td><td><code>""</code></td><td class="tone-warn">0</td><td class="tone-bad">false</td></tr>
  <tr><td><code>" 12 "</code></td><td><code>" 12 "</code></td><td>12</td><td>true</td></tr>
  <tr><td><code>"12px"</code></td><td><code>"12px"</code></td><td class="tone-bad">NaN</td><td>true</td></tr>
  <tr><td><code>-0</code></td><td><code>"0"</code></td><td>-0</td><td class="tone-bad">false</td></tr>
  <tr><td><code>10n</code></td><td><code>"10"</code></td><td>10</td><td>true</td></tr>
  <tr><td><code>Symbol("s")</code></td><td><code>"Symbol(s)"</code></td><td class="tone-bad">TypeError</td><td>true</td></tr>
  <tr><td><code>[]</code></td><td><code>""</code></td><td class="tone-warn">0</td><td>true</td></tr>
  <tr><td><code>[5]</code></td><td><code>"5"</code></td><td>5</td><td>true</td></tr>
  <tr><td><code>[1, 2]</code></td><td><code>"1,2"</code></td><td class="tone-bad">NaN</td><td>true</td></tr>
  <tr><td><code>{}</code></td><td><code>"[object Object]"</code></td><td class="tone-bad">NaN</td><td>true</td></tr>
</table>
<p>
  <code>Number</code> is strict about text: after trimming spaces, the whole
  string must be a number, or the answer is <code>NaN</code>. The trap is
  the empty string, which becomes <code>0</code>, so an empty input field
  reads as zero unless you check first. And the two nothings differ:
  <code>null</code> becomes <code>0</code>, <code>undefined</code>
  <code>NaN</code>.
</p>

<h4>Objects become primitives first</h4>
<p>
  An object cannot turn directly into a number or a string; it first becomes
  a primitive, by a fixed protocol. If the object has a
  <code>Symbol.toPrimitive</code> method, it is called with a hint
  (<code>"number"</code>, <code>"string"</code> or <code>"default"</code>)
  and its answer is used. Otherwise two methods are tried in turn, and the
  first to return a primitive wins: <code>valueOf</code> then
  <code>toString</code> for a number, <code>toString</code> then
  <code>valueOf</code> for a string. The <code>"default"</code> hint, used
  by <code>+</code> and <code>==</code>, follows the number order, except
  for a <code>Date</code>, which follows the string order. If no step
  produces a primitive, the conversion throws a <code>TypeError</code>.
</p>
<p>
  Trace <code>Number([5])</code>. An array has no
  <code>Symbol.toPrimitive</code>, and its <code>valueOf</code> returns the
  array itself, not a primitive, so <code>toString</code> runs, joins the
  elements and returns <code>"5"</code>; <code>Number("5")</code> is
  <code>5</code>. The same steps turn <code>[]</code> into <code>""</code>
  and so <code>0</code>, and <code>[1, 2]</code> into <code>"1,2"</code> and
  so <code>NaN</code>. A <code>Date</code>'s <code>valueOf</code> returns its
  timestamp, which is why dates subtract into milliseconds.
</p>

<h4>The falsy values, derived</h4>
<p>
  <code>Boolean(v)</code> needs no protocol. Each primitive type has an
  "empty" value, and those convert to <code>false</code>:
  <code>false</code>; the number zeros <code>0</code> and <code>-0</code>,
  plus <code>NaN</code>; the bigint <code>0n</code>; the empty string; and
  both nothings. Symbols have no empty value, so all are truthy. Objects are
  not inspected: every object is truthy, <code>[]</code>, <code>{}</code>
  and <code>new Boolean(false)</code> included. The exception is the
  browser's <code>document.all</code>, kept falsy for old pages.
</p>
<div class="chipset">
  <span class="chip tone-bad">false</span>
  <span class="chip tone-bad">0</span>
  <span class="chip tone-bad">-0</span>
  <span class="chip tone-bad">NaN</span>
  <span class="chip tone-bad">0n</span>
  <span class="chip tone-bad">""</span>
  <span class="chip tone-bad">null</span>
  <span class="chip tone-bad">undefined</span>
</div>
<p class="sub">Those eight are falsy. These, often mistaken for falsy, are all truthy:</p>
<div class="chipset">
  <span class="chip tone-yes">"0"</span>
  <span class="chip tone-yes">"false"</span>
  <span class="chip tone-yes">" "</span>
  <span class="chip tone-yes">[]</span>
  <span class="chip tone-yes">{}</span>
  <span class="chip tone-yes">-1</span>
  <span class="chip tone-yes">new Boolean(false)</span>
  <span class="chip tone-yes">Symbol()</span>
</div>
<div class="try">
  <pre><code>console.log(Number(""), Number(" 12 "), Number("12px"));   <span class="c">// 0 12 NaN</span>
console.log(Number(null), Number(undefined));              <span class="c">// 0 NaN</span>
console.log(Number([]), Number([5]), Number([1, 2]));      <span class="c">// 0 5 NaN</span>
console.log(String([1, [2, 3]]), String({}));              <span class="c">// 1,2,3 [object Object]</span>

const price = {
  valueOf() { return 250; },
  toString() { return "price: 250"; },
};
console.log(Number(price) + 1, String(price));             <span class="c">// 251 price: 250</span>
console.log(Boolean(""), Boolean("0"), Boolean([]), Boolean(0n));   <span class="c">// false true true false</span></code></pre>
</div>
<p class="sub">
  These conversions are the building blocks operators use when they convert
  for you: <code>+</code> meeting a string, comparisons, <code>==</code>.
  Which operator asks for which is covered in
  <a href="/notes/operators-flow">Operators &amp; flow</a>.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>A copy that is not a copy</b>: <code>const b = a</code> on an object gives a second name, not a second object.</li>
  <li><b>A shallow copy of nested data</b>: <code>{ ...user }</code> still shares <code>user.address</code>.</li>
  <li><b>Expecting a function to reassign your variable</b>: a parameter can edit your object; assigning to it changes only the parameter.</li>
  <li><b>Comparing objects with <code>===</code></b>: <code>[] === []</code> is false; equal contents need a deep comparison.</li>
  <li><b><code>typeof x === "object"</code> without a null check</b>: null gets through, and the next property read throws.</li>
  <li><b><code>new String</code>, <code>new Number</code>, <code>new Boolean</code></b>: objects, truthy when empty, never <code>===</code> to a primitive.</li>
  <li><b>Collapsing <code>null</code> and <code>undefined</code></b>: "clear this field" and "leave it alone" become the same request.</li>
  <li><b>A 64-bit ID parsed as a number</b>: past 2<sup>53</sup> its last digits change silently. Keep it as a string or a bigint.</li>
  <li><b><code>Number("")</code> is <code>0</code></b>: an empty input is not a zero.</li>
</ul>

<h3>Interview questions</h3>
<p>
  Types come up early in interviews. Each answer takes under a minute.
</p>

<h4>1. What types does JavaScript have?</h4>
<p>
  <b>Model answer.</b> "Eight. Seven primitives: undefined, null, boolean,
  number, bigint, string and symbol. Everything else is an object, including
  arrays, functions and dates. Primitives are immutable values; objects are
  mutable, have identity, and variables hold references to them. Types belong
  to values, not variables."
</p>
<p>
  <b>Follow-up: is an array its own type, and how do you check for one?</b>
  "No. An array is an object with numeric keys and a self-updating
  <code>length</code>, so <code>typeof</code> says <code>"object"</code>.
  <code>Array.isArray</code> is the reliable check: <code>instanceof
  Array</code> fails for an array made in another frame, because each frame
  has its own <code>Array</code> constructor."
</p>

<h4>2. Does JavaScript pass objects by reference?</h4>
<p>
  <b>Model answer.</b> "It passes everything by value. For an object the
  value is a reference, so the function gets its own copy of the arrow. It
  can change the object through it, and the caller sees that, but assigning
  a new object to the parameter only moves the function's copy. That is call
  by sharing."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  "Primitives by value, objects by reference" sounds right, and it is what
  the question tests. True pass-by-reference, like C++'s
  <code>&amp;</code> parameters, would let <code>user = {}</code> inside the
  function replace the caller's object. In JavaScript it cannot. Prove it
  with a function that mutates its parameter, then reassigns it.
</div>
<p>
  <b>Follow-up: how do you update a user without changing the caller's
  object?</b> "Return a new object instead of editing the argument:
  <code>return { ...user, name }</code>. A shallow copy is enough for
  top-level fields; for a nested change I copy each object on the path and
  share the rest. <code>structuredClone</code> copies everything, at O(n)
  cost, and drops methods."
</p>

<h4>3. Why is typeof null "object", and how do you check types reliably?</h4>
<p>
  <b>Model answer.</b> "A bug from the first engine: values carried a type
  tag, objects had tag 0, and null was the all-zero pointer. The fix was
  rejected because existing code relied on it. So I test
  <code>v === null</code> directly, use <code>Array.isArray</code> for arrays,
  <code>typeof</code> for the other primitives and functions, and
  <code>Object.prototype.toString.call(v)</code> for the exact built-in
  kind."
</p>
<p>
  <b>Follow-up: write a check for "is this a non-null object?".</b>
  "<code>v !== null &amp;&amp; typeof v === "object"</code>. The null test is
  needed because typeof lets null through. If functions should count too, use
  <code>Object(v) === v</code>, which is true for every object and false for
  every primitive."
</p>

<h4>4. What is the difference between null and undefined?</h4>
<p>
  <b>Model answer.</b> "undefined is the language's own 'no value': a
  variable never assigned, a missing argument or property, a function with no
  return. null is a value a program assigns to mean 'deliberately empty'.
  Defaults replace only undefined, JSON keeps null and drops undefined, and
  <code>Number()</code> gives 0 and NaN. <code>??</code> and
  <code>?.</code> treat both as missing."
</p>
<p>
  <b>Follow-up: where does that difference matter in an API?</b> "In a PATCH
  request. <code>{ "phone": null }</code> survives JSON and means 'clear the
  phone'. A phone set to <code>undefined</code> never reaches the server,
  which reads as 'leave it'. The server must check whether the key is
  present, not only whether it is null."
</p>

<h4>5. If strings are primitives, how does "abc".length work?</h4>
<p>
  <b>Model answer.</b> "Reading a property of a primitive wraps it in a
  temporary object of its wrapper type, String here, reads the property
  there, and discards the wrapper. Methods come from
  <code>String.prototype</code>. null and undefined have no wrapper, which is
  why reading a property of them throws."
</p>
<p>
  <b>Follow-up: why avoid new String or new Number?</b> "They make real
  objects: typeof says object, they are truthy even when wrapping
  <code>false</code> or an empty string, and never <code>===</code> to a
  primitive, so ordinary checks quietly fail. <code>String(x)</code> without
  <code>new</code> converts instead. Symbol and BigInt throw if called with
  <code>new</code>."
</p>

<p><b>How to recognise a types question in the wild:</b></p>
<ul>
  <li>"I changed the copy and the original changed": a shared reference, or a shallow copy.</li>
  <li>"Cannot read properties of null" right after a <code>typeof x === "object"</code> check.</li>
  <li><code>if (items === [])</code>, or two objects compared with <code>===</code>.</li>
  <li>An ID whose last digits change after <code>JSON.parse</code>.</li>
  <li>A field that will not clear: null and undefined treated alike.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Eight types: seven
  immutable primitives and object. A variable holds a primitive's value or a
  reference to an object, and assignment and calls copy whatever it holds, so
  objects are shared, not passed by reference, and <code>===</code> compares
  them by identity. typeof lies about null and functions, so I check null and
  arrays directly."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the eight types and the need each answers, including why there are two nothings and two kinds of number.</li>
    <li>Explain why sharing a primitive and copying it cannot be told apart, and why objects differ.</li>
    <li>Trace a shallow copy of an object with a nested array, and say which changes reach the original.</li>
    <li>Show with a function that JavaScript passes references by value, not by reference.</li>
    <li>State typeof's two lies and the checks you use instead for null, arrays and primitives.</li>
    <li>Explain how <code>"abc".toUpperCase()</code> works, and why <code>new Boolean(false)</code> is truthy.</li>
    <li>Say where <code>undefined</code> and <code>null</code> each come from, and two places they behave differently.</li>
    <li>Say why bigint refuses to mix with number, and list the eight falsy values from memory.</li>
  </ul>
</div>`,
};
