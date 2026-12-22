import type { Chapter } from "../types";

export const objectsDeep: Chapter = {
  id: "objects-deep",
  num: "I2",
  title: "Objects deeply",
  short: "Objects deeply",
  levels: ["intermediate"],
  prerequisites: ["types-values", "objects-arrays-basics", "this-keyword", "closures"],
  practice: ["ex-group-by", "ex-no-mutation", "ex-dedupe-map", "ex-group-and-overlap", "ex-json-typed-roundtrip"],
  ready: true,
  subtitle: "What a property really is, the collections that beat plain objects, and the protocol behind for...of.",
  body: `<h3>A property is a value plus three switches</h3>
<p>
  <a href="/notes/objects-arrays-basics">Objects &amp; arrays</a> treated an
  object as a table from keys to values. One level down, every key holds a
  small record, a <b>property descriptor</b>, and the value is only one field
  of it. Three more are switches that decide what the language may do with
  the property:
</p>
<table>
  <tr><th>Switch</th><th>When it is <code>false</code></th></tr>
  <tr><td><code>writable</code></td><td>Assignment cannot change the value. In strict code, which includes modules, classes and the code boxes on this site, it throws a <code>TypeError</code>; in old sloppy scripts it fails silently.</td></tr>
  <tr><td><code>enumerable</code></td><td>The property is skipped by <code>for...in</code>, <code>Object.keys</code>, <code>values</code> and <code>entries</code>, <code>JSON.stringify</code>, object spread and <code>Object.assign</code>. It is still there: a direct read, <code>in</code>, <code>Object.hasOwn</code> and <code>Object.getOwnPropertyNames</code> all see it.</td></tr>
  <tr><td><code>configurable</code></td><td>The property cannot be deleted, and its switches are locked. The one change still allowed is turning <code>writable</code> from <code>true</code> to <code>false</code>, never back.</td></tr>
</table>
<p>
  You rarely see them because literals, assignments and class fields turn
  all three on. To set them yourself you call
  <code>Object.defineProperty</code>, and here is the detail that catches
  everyone: any switch you leave out of that call defaults to
  <b>false</b>.
</p>
<pre><code>const user = { name: "ana" };
Object.defineProperty(user, "id", { value: 7 });

Object.getOwnPropertyDescriptor(user, "name");
<span class="c">// { value: "ana", writable: true, enumerable: true, configurable: true }</span>
Object.getOwnPropertyDescriptor(user, "id");
<span class="c">// { value: 7, writable: false, enumerable: false, configurable: false }</span></code></pre>
<p>
  So <code>id</code> is read-only, hidden and permanent, because nothing was
  said. Built-ins use them too:
</p>
<div class="try">
  <pre><code>function flags(obj, key) {
  const d = Object.getOwnPropertyDescriptor(obj, key);
  return ["writable", "enumerable", "configurable"]
    .map((f) =&gt; f + "=" + d[f])
    .join(" ");
}
class Timer { start() {} }

console.log("literal key ", flags({ a: 1 }, "a"));
console.log("array length", flags([1, 2], "length"));
console.log("Math.PI     ", flags(Math, "PI"));
console.log("class method", flags(Timer.prototype, "start"));</code></pre>
</div>
<p class="sub">
  An array's <code>length</code> is writable but hidden and permanent, which is
  why <code>Object.keys([1, 2])</code> never lists it and <code>delete
  arr.length</code> fails. <code>Math.PI</code> has every switch off. Class
  methods are non-enumerable, so <code>for...in</code> over an instance lists
  its data and not its methods.
</p>
<p>
  <code>Object.defineProperties(obj, { a: {...}, b: {...} })</code> sets several
  at once, and <code>Object.getOwnPropertyDescriptors(obj)</code> reads every
  descriptor. Together they make the one copy that keeps the switches, which
  spread and <code>Object.assign</code> do not:
  <code>Object.defineProperties({}, Object.getOwnPropertyDescriptors(src))</code>.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const user = { name: "ana" };
Object.defineProperty(user, "id", { value: 7 });

console.log(Object.keys(user).join(","));
console.log(JSON.stringify(user));
try {
  user.id = 8;
} catch (err) {
  console.log(err.name);
}
console.log(user.id, "id" in user);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>name,id / {"name":"ana","id":7} / 8 true</code></li>
    <li data-choice="b"><code>name / {"name":"ana"} / 8 true</code></li>
    <li data-choice="c"><code>name / {"name":"ana"} / TypeError / 7 true</code></li>
    <li data-choice="d"><code>name / {"name":"ana"} / TypeError / 7 false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The <code>defineProperty</code> call named only a value, so the three
      switches default to false. Not enumerable: <code>Object.keys</code> and
      <code>JSON.stringify</code> skip <code>id</code>. Not writable: in strict
      code the assignment throws. Hidden is not missing, though, so
      <code>in</code> still finds it and the value is still 7.
    </p>
  </div>
</div>

<h3>Getters and setters: properties that run code</h3>
<p>
  A descriptor comes in two kinds. A <b>data property</b> has a
  <code>value</code> and <code>writable</code>. An <b>accessor property</b> has
  neither; it has a <code>get</code> function, a <code>set</code> function, or
  both, and reading or assigning the property calls them. To the code using
  the object it still looks like a field: no parentheses.
</p>
<pre><code>const temp = {
  celsius: 20,
  get fahrenheit() { return this.celsius * 9 / 5 + 32; },
  set fahrenheit(f) { this.celsius = (f - 32) * 5 / 9; },
};

temp.fahrenheit = 212;      <span class="c">// runs the setter</span>
temp.celsius;               <span class="c">// 100: one real field, one computed view of it</span></code></pre>
<p>
  The getter runs with the object you read through as <code>this</code>, the
  receiver rule from <a href="/notes/this-keyword">the this chapter</a>, which
  is why one getter on a class prototype serves every instance. Three uses
  cover most real code:
</p>
<ul>
  <li><b>A derived value that cannot go stale</b>, like <code>fahrenheit</code>: one source of truth, the other computed on read.</li>
  <li><b>A setter that validates</b>: reject a negative price at the moment of assignment.</li>
  <li><b>A lazy value</b>: compute on first read, then replace the getter with a plain data property.</li>
</ul>
<pre><code>const report = {
  rows: [3, 1, 2],
  get sorted() {
    const value = this.rows.toSorted((a, b) =&gt; a - b);
    Object.defineProperty(this, "sorted", { value });   <span class="c">// the getter replaces itself</span>
    return value;
  },
};
report.sorted;   <span class="c">// sorts once</span>
report.sorted;   <span class="c">// a plain read now: the accessor is gone</span></code></pre>
<p>
  The replacement works because a getter written in a literal is
  configurable. Converting it to a data property keeps its
  <code>enumerable</code> and <code>configurable</code> switches and, since
  the call left <code>writable</code> out, makes it read-only.
</p>
<p>The edge cases:</p>
<ul>
  <li><b>A getter with no setter</b> makes assignment throw a <code>TypeError</code> in strict code: "Cannot set property ... which has only a getter".</li>
  <li><b>A setter with no getter</b> makes every read return <code>undefined</code>.</li>
  <li><b>A setter that assigns its own name</b>, <code>set name(v) { this.name = v; }</code>, calls itself until the stack overflows with a <code>RangeError</code>. The value has to live under a different key; a <code>#private</code> field, covered in <a href="/notes/prototypes-oop">Prototypes &amp; OOP</a>, is the modern place.</li>
  <li><b>Copying runs the getter.</b> Spread and <code>Object.assign</code> read each property, so the copy gets a snapshot value, not the accessor.</li>
</ul>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>let reads = 0;
const source = {
  get now() {
    reads++;
    return reads;
  },
};
const copy = { ...source };

console.log(copy.now, copy.now, source.now, reads);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 1 2 2</code></li>
    <li data-choice="b"><code>1 2 3 3</code></li>
    <li data-choice="c"><code>2 3 4 4</code></li>
    <li data-choice="d"><code>1 1 1 1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Spread reads <code>source.now</code> once, which runs the getter and
      stores the result, 1, as an ordinary data property on the copy. Reading
      <code>copy.now</code> twice just returns 1. Reading
      <code>source.now</code> runs the real getter a second time, so it
      returns 2 and leaves <code>reads</code> at 2.
    </p>
  </div>
</div>

<h3>preventExtensions, seal and freeze, compared</h3>
<p>
  Three built-ins lock an object at increasing strength. Each one is a
  shortcut for flipping the switches you just met, plus one switch that
  belongs to the object rather than a property: whether new keys may be
  added.
</p>
<table>
  <tr><th></th><th><code>Object.preventExtensions</code></th><th><code>Object.seal</code></th><th><code>Object.freeze</code></th></tr>
  <tr><td>Add a new property</td><td class="tone-bad">no</td><td class="tone-bad">no</td><td class="tone-bad">no</td></tr>
  <tr><td>Delete a property</td><td class="tone-yes">yes</td><td class="tone-bad">no</td><td class="tone-bad">no</td></tr>
  <tr><td>Assign to a data property</td><td class="tone-yes">yes</td><td class="tone-yes">yes</td><td class="tone-bad">no</td></tr>
  <tr><td>Redefine a property's switches</td><td class="tone-yes">yes</td><td class="tone-bad">only <code>writable</code> to <code>false</code></td><td class="tone-bad">no</td></tr>
  <tr><td>What it does to each own property</td><td>nothing</td><td><code>configurable: false</code></td><td><code>configurable: false</code>, and <code>writable: false</code> on data properties</td></tr>
  <tr><td>Test with</td><td><code>Object.isExtensible</code></td><td><code>Object.isSealed</code></td><td><code>Object.isFrozen</code></td></tr>
</table>
<p>
  All three are one-way: there is no unfreeze. A non-extensible object can
  never be made extensible again, and "configurable: false" forbids exactly
  the change that would undo the rest. A failed change throws a
  <code>TypeError</code> in strict code and is silently ignored in sloppy
  code, which is how a frozen object "works" in an old script while the
  write quietly vanishes.
</p>
<p>
  Freeze stops changes to the object's own properties and nothing else. Run
  this and count what still changes:
</p>
<div class="try">
  <pre><code>const settings = Object.freeze({
  theme: "dark",
  limits: { upload: 10 },
  cache: new Map(),
});

try {
  settings.theme = "light";
} catch (err) {
  console.log("theme:", err.name);
}
settings.limits.upload = 99;      <span class="c">// a nested object is its own object</span>
settings.cache.set("k", 1);       <span class="c">// Map entries are not properties</span>

console.log(settings.theme, settings.limits.upload, settings.cache.size);
console.log(Object.isFrozen(settings), Object.isFrozen(settings.limits));</code></pre>
</div>
<p class="sub">
  The top-level write throws, but the nested object changes and the
  <code>Map</code> gains an entry. Freeze is shallow, exactly like spread.
  And a <code>Map</code>, a <code>Set</code> or a <code>Date</code> keeps its
  contents in internal slots, not in properties, so freezing the object does
  not stop <code>set</code>, <code>add</code> or <code>setFullYear</code>.
</p>
<p>
  A frozen object's setters still run, and freeze is not <code>const</code>,
  which stops the variable pointing elsewhere; you often want both. A deep freeze must walk
  everything reachable, O(n), with a visited set for cycles.
</p>

<h3>How engines store objects: shapes</h3>
<p>
  This section is <b>engine detail, not language</b>: the specification
  never mentions shapes. If every object were its own hash table, each <code>user.name</code> would
  hash <code>"name"</code> and probe a table, and every object would carry
  its own copy of its keys and switches. Engines avoid both by noticing that
  objects made by the same code usually get the same keys in the same order.
</p>
<p>
  So the engine splits an object in two. The <b>shape</b> records which keys
  exist, in what order, at which slot index, and with which descriptor
  switches. It is shared by every object built the same way. The object
  itself keeps only a pointer to its shape and a compact array of values.
  V8 calls shapes <em>maps</em> or <em>hidden classes</em>, SpiderMonkey
  calls them <em>shapes</em>, and JavaScriptCore calls them
  <em>structures</em>; the idea is the same.
</p>
<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="Shape transition tree. The empty shape leads to shape x then shape x,y when x is added first, and to shape y then shape y,x when y is added first. Objects a and b point at shape x,y and share it. Object c was built in the other order and points at shape y,x.">
    <g class="rough">
      <rect class="box" x="20" y="135" width="120" height="56" rx="8" />
      <rect class="box" x="190" y="40" width="140" height="56" rx="8" />
      <rect class="box" x="190" y="230" width="140" height="56" rx="8" />
      <rect class="boxg" x="380" y="40" width="140" height="56" rx="8" />
      <rect class="boxy" x="380" y="230" width="140" height="56" rx="8" />
      <rect class="boxg" x="560" y="20" width="100" height="40" rx="6" />
      <rect class="boxg" x="560" y="80" width="100" height="40" rx="6" />
      <rect class="boxy" x="560" y="238" width="100" height="40" rx="6" />
    </g>
    <line class="ln" x1="140" y1="150" x2="187" y2="80" marker-end="url(#arrow)" />
    <line class="ln" x1="140" y1="176" x2="187" y2="246" marker-end="url(#arrow)" />
    <line class="ln" x1="330" y1="68" x2="377" y2="68" marker-end="url(#arrow)" />
    <line class="ln" x1="330" y1="258" x2="377" y2="258" marker-end="url(#arrow)" />
    <line class="ln dash" x1="560" y1="40" x2="523" y2="58" marker-end="url(#arrow)" />
    <line class="ln dash" x1="560" y1="100" x2="523" y2="80" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="560" y1="258" x2="523" y2="258" marker-end="url(#arrow)" />
    <text class="lbl" x="80" y="160" text-anchor="middle">{ }</text>
    <text class="sm" x="80" y="180" text-anchor="middle">empty shape</text>
    <text class="lbl" x="260" y="66" text-anchor="middle">x &#8594; slot 0</text>
    <text class="sm" x="260" y="86" text-anchor="middle">shape S1</text>
    <text class="lbl" x="260" y="256" text-anchor="middle">y &#8594; slot 0</text>
    <text class="sm" x="260" y="276" text-anchor="middle">shape S3</text>
    <text class="lbl" x="450" y="66" text-anchor="middle">x &#8594; 0, y &#8594; 1</text>
    <text class="sm" x="450" y="86" text-anchor="middle">shape S2, shared</text>
    <text class="lbl" x="450" y="256" text-anchor="middle">y &#8594; 0, x &#8594; 1</text>
    <text class="sm" x="450" y="276" text-anchor="middle">shape S4</text>
    <text class="sm" x="162" y="104" text-anchor="end">add x</text>
    <text class="sm" x="168" y="240" text-anchor="end">add y</text>
    <text class="sm" x="354" y="60" text-anchor="middle">add y</text>
    <text class="sm" x="354" y="250" text-anchor="middle">add x</text>
    <text class="sm" x="610" y="45" text-anchor="middle">a: [1, 2]</text>
    <text class="sm" x="610" y="105" text-anchor="middle">b: [5, 6]</text>
    <text class="sm" x="610" y="263" text-anchor="middle">c: [2, 1]</text>
    <text class="sm gr" x="610" y="150" text-anchor="middle">same keys, same order:</text>
    <text class="sm gr" x="610" y="166" text-anchor="middle">one shape</text>
    <text class="sm rd" x="610" y="300" text-anchor="middle">same keys, other order:</text>
    <text class="sm rd" x="610" y="316" text-anchor="middle">a different shape</text>
  </svg>
  <figcaption>Adding a key moves an object to a child shape, so shapes form a tree. <code>a</code> and <code>b</code> each got <code>x</code> then <code>y</code> and share shape S2; each stores only its two values. <code>c</code> got <code>y</code> first and lands on S4, even though it has the same keys.</figcaption>
</figure>
<p>
  The payoff comes from <b>inline caches</b>. Each place in your code that
  reads a property, such as <code>p.x</code> inside a loop, remembers the
  shape it saw last time and the slot where <code>x</code> lived. Next time it
  checks one pointer, and if the shape matches it reads the slot directly,
  with no lookup at all. A site that only ever sees one shape is
  <b>monomorphic</b> and fastest. A site that sees a few shapes is
  <b>polymorphic</b> and keeps a short list. A site that sees many is
  <b>megamorphic</b>: it gives up its own cache and falls back to a slower,
  generic lookup.
</p>
<p>
  The practical rules all aim at one shape per kind of object:
</p>
<ul>
  <li><b>Create every field up front, in the same order</b>, in one factory function or class constructor. Use <code>null</code> for "not yet" rather than adding the key later.</li>
  <li><b>Avoid <code>delete</code> on objects in hot code.</b> In V8 it can switch the object into a slower dictionary mode. Assign <code>undefined</code>, or build a new object without the key using rest.</li>
  <li><b>Use a <code>Map</code> for keys that come from data.</b> An object whose keys are user ids or words is a dictionary, and forcing it through shape after shape helps nobody.</li>
  <li><b>Do not reconfigure properties on hot objects.</b> The switches live in the shape, so changing one gives the object a new shape.</li>
</ul>
<p>
  Shapes never change what a program computes, only how fast. They matter
  in loops that run millions of times, so write clear code first and measure
  before reshaping anything. <a href="/notes/engine-memory">Engine &amp; memory</a> goes
  further into inline caches, deoptimization and how to see shapes in a
  profiler.
</p>

<h3>Map and Set: when a plain object is the wrong tool</h3>
<p>
  An object makes a good <em>record</em>: a fixed set of named fields known
  when you write the code. It makes a poor <em>dictionary</em>, where the
  keys arrive with the data. Run this word counter, written the way most
  people first write it:
</p>
<div class="try">
  <pre><code>const words = "the constructor of the toString".split(" ");

const counts = {};
for (const w of words) counts[w] = (counts[w] || 0) + 1;
console.log(counts.the, typeof counts.constructor);

const tally = new Map();
for (const w of words) tally.set(w, (tally.get(w) ?? 0) + 1);
console.log(tally.get("the"), tally.get("constructor"), tally.size);</code></pre>
</div>
<p class="sub">
  <code>counts.constructor</code> started out as the inherited
  <code>Object</code> function, which is truthy, so <code>|| 0</code> never
  fired and the "count" became the function's source text with a 1 glued on.
  The <code>Map</code> has no inherited keys to collide with.
</p>
<p>
  Inherited names are one of four ways a plain object fails as a
  dictionary. Keys become strings, so <code>1</code> and <code>"1"</code>
  collide and every plain-object key becomes <code>"[object Object]"</code>. Assigning to
  <code>obj["__proto__"]</code> sets the prototype, or is ignored, instead of
  storing a key. And there is no size, only <code>Object.keys(obj).length</code>, which
  builds an array. <code>Object.create(null)</code> fixes the first and
  third, not the others.
</p>
<p>
  A <code>Map</code> is built for this job. <code>set</code>,
  <code>get</code>, <code>has</code> and <code>delete</code> take any value as
  a key, <code>size</code> is a property, and iteration always follows
  insertion order with no integer-keys-first rule. Keys are compared with
  <b>SameValueZero</b>: like <code>===</code>, except that <code>NaN</code>
  matches <code>NaN</code> (the table in
  <a href="/notes/types-values">Types &amp; values</a>). The spec requires lookups to be faster than a linear scan on
  average, and engines use hash tables, so <code>get</code> and
  <code>set</code> are O(1) on average.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const m = new Map();
m.set(NaN, "a").set(0, "b").set("0", "c").set({}, "d");

console.log(m.get(NaN), m.get(-0), m.get({}), m.size);
console.log(Object.keys(Object.fromEntries(m)).length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>undefined b undefined 4 / 4</code></li>
    <li data-choice="b"><code>a b undefined 4 / 3</code></li>
    <li data-choice="c"><code>a b d 3 / 3</code></li>
    <li data-choice="d"><code>a undefined undefined 4 / 4</code></li>
  </ul>
  <div class="predict__why">
    <p>
      SameValueZero makes <code>NaN</code> find <code>NaN</code> and
      <code>-0</code> find <code>0</code>. The number <code>0</code> and the
      string <code>"0"</code> are different keys, and a fresh
      <code>{}</code> is a different object from the one stored, so the map
      holds 4 entries. Converting to an object turns every key into a string:
      <code>0</code> and <code>"0"</code> collapse into one, leaving 3.
    </p>
  </div>
</div>

<p>
  <code>Map</code> has costs too: <code>JSON.stringify(map)</code> gives
  <code>"{}"</code> (convert with <code>Object.fromEntries</code> first), and
  there is no literal syntax or destructuring. So choose by what the keys
  are:
</p>
<table>
  <tr><th>Situation</th><th>Use</th><th>Why</th></tr>
  <tr><td>Fixed fields known in the code: a user, a config</td><td>Object</td><td>One stable shape, dot access, JSON for free</td></tr>
  <tr><td>Keys come from data: ids, words, URLs</td><td><code>Map</code></td><td>No inherited names, real size, cheap add and delete</td></tr>
  <tr><td>Keys are objects or numbers that must stay numbers</td><td><code>Map</code></td><td>Objects would all become <code>"[object Object]"</code></td></tr>
  <tr><td>Extra data attached to objects you do not own</td><td><code>WeakMap</code></td><td>Does not keep those objects alive (next section)</td></tr>
  <tr><td>Membership only: "have I seen this?"</td><td><code>Set</code></td><td><code>has</code> is O(1) on average; <code>array.includes</code> is O(n)</td></tr>
</table>
<p>
  A <code>Set</code> is a <code>Map</code> with keys and no values: same
  SameValueZero comparison, same insertion order, same O(1) average
  <code>add</code>, <code>has</code> and <code>delete</code>. Sets now have
  built-in <code>union</code>, <code>intersection</code> and
  <code>difference</code>, which <a href="/notes/modern-js">Modern
  JavaScript</a> covers.
</p>

<h3>WeakMap and WeakSet: what weak really promises</h3>
<p>
  Suppose you cache a computed layout per DOM node in a <code>Map</code>
  keyed by the node. The map holds a <b>strong</b> reference to every key,
  so when the app forgets a node, the collector still cannot free it or its
  cached value. The cache is a leak that grows as long as the page is open.
</p>
<p>
  A <code>WeakMap</code>, met in
  <a href="/notes/scope-functions">Scope &amp; functions</a> for memoising,
  is the same idea with one change: an entry does not
  keep its key alive. When nothing else can reach the key, the collector may
  remove the key and the entry together, and the value too if nothing else
  holds it. The value never keeps its own key alive, even if it points back
  at it. The same holds for a <code>WeakSet</code>, which remembers objects
  with no values attached.
</p>
<pre><code>const layoutCache = new WeakMap();

function layoutOf(node) {
  if (!layoutCache.has(node)) layoutCache.set(node, measure(node));
  return layoutCache.get(node);
}
<span class="c">// when node is removed and forgotten, its cache entry can go with it</span></code></pre>
<p>
  "Weak" guarantees that the map will not be the reason a key stays alive. It
  guarantees nothing about <em>when</em> the entry disappears, or whether it
  ever does; that is up to a collector that runs when it decides to. Because
  of that, a <code>WeakMap</code> has no <code>size</code>, no
  <code>keys</code>, no iteration and no <code>clear</code>. Each would give
  an answer that depended on whether the collector had run yet, and the same
  program would print different things on different days. What is left is
  <code>get</code>, <code>set</code>, <code>has</code> and
  <code>delete</code>, which only work when you already hold the key.
</p>
<p>
  Keys must be objects, or symbols that are not in the global registry
  (made with <code>Symbol()</code>, or well-known ones like
  <code>Symbol.iterator</code>).
  Strings, numbers and <code>Symbol.for</code> symbols throw a
  <code>TypeError</code>: they can be recreated from nothing at any time, so
  they are never truly unreachable and an entry under one could never be
  collected. That also rules out a <code>WeakMap</code> as a general
  expiring cache keyed by URL or id.
</p>
<p>
  Two rarer relatives: a <code>WeakRef</code>'s <code>deref()</code> returns
  its object, or <code>undefined</code> once collected, and a
  <code>FinalizationRegistry</code> callback runs after collection, late or
  never. Neither is safe for logic that must happen.
  <a href="/notes/metaprogramming">Metaprogramming</a> shows them in use.
</p>

<h3>Symbols as keys, and the well-known symbols</h3>
<p>
  <a href="/notes/types-values">Types &amp; values</a> introduced symbols as
  keys that cannot collide. One level deeper, a symbol-keyed property is an
  ordinary property with an ordinary descriptor; only the tools that list
  keys treat it differently.
</p>
<table>
  <tr><th>Tool</th><th>Sees enumerable symbol keys?</th></tr>
  <tr><td><code>for...in</code>, <code>Object.keys</code>, <code>JSON.stringify</code></td><td class="tone-bad">no</td></tr>
  <tr><td>object spread, <code>Object.assign</code></td><td class="tone-yes">yes, copied like any other key</td></tr>
  <tr><td><code>Object.getOwnPropertySymbols</code></td><td class="tone-yes">yes, symbols only</td></tr>
  <tr><td><code>Reflect.ownKeys</code></td><td class="tone-yes">yes: integer keys, then strings, then symbols</td></tr>
</table>
<p>
  The bigger idea is the <b>well-known symbols</b>, stored on
  <code>Symbol</code> itself, which the language looks for on your objects to
  plug them into syntax. Why not method names? When <code>for...of</code>
  arrived in 2015, existing objects might already have had an
  <code>iterator</code> method meaning something else. A symbol key is
  guaranteed new, so adding a protocol could not change old code.
</p>
<ul>
  <li><b><code>Symbol.iterator</code></b> makes an object work with <code>for...of</code>, spread and destructuring. The next section builds one.</li>
  <li><b><code>Symbol.toPrimitive</code></b> controls how an object turns into a number or string, with a hint telling you which is wanted; <a href="/notes/types-values">Types &amp; values</a> walked through it.</li>
  <li><b><code>Symbol.toStringTag</code></b> sets the name inside <code>Object.prototype.toString</code>'s answer, which is where <code>"[object Map]"</code> comes from. A class gets <code>"[object Object]"</code> until it defines <code>get [Symbol.toStringTag]() { return "Temperature"; }</code>.</li>
  <li><b><code>Symbol.asyncIterator</code></b> does for <code>for await...of</code> what <code>Symbol.iterator</code> does for <code>for...of</code>, and <b><code>Symbol.hasInstance</code></b> customises <code>instanceof</code>, covered in <a href="/notes/prototypes-oop">Prototypes &amp; OOP</a>.</li>
</ul>

<h3>Iterators and iterables, from the protocol up</h3>
<p>
  <code>for...of</code> walks an array, a string, a <code>Map</code> and a
  <code>Set</code>, and they store their contents in completely different
  ways. One loop can serve all of them only if each agrees to a small
  contract.
</p>
<p>
  The loop needs one thing repeatedly: "give me the next value, or tell me
  you are done". An object that answers that is an <b>iterator</b>: it has a
  <code>next()</code> method returning <code>{ value, done }</code>. But a
  collection should not <em>be</em> its own iterator, or two loops over the
  same array would fight over one position. So the collection is an
  <b>iterable</b>: it has a <code>[Symbol.iterator]()</code> method that
  hands out a fresh iterator, with its own position, each time it is asked.
</p>
<p>
  Here is a range that is iterable without ever building an array. The logs
  show each step of the contract:
</p>
<div class="try">
  <pre><code>function range(from, to) {
  return {
    [Symbol.iterator]() {
      let current = from;
      console.log("iterator created");
      return {
        next() {
          const result = current &lt;= to
            ? { value: current++, done: false }
            : { value: undefined, done: true };
          console.log("next() gives { value: " + result.value + ", done: " + result.done + " }");
          return result;
        },
      };
    },
  };
}

for (const n of range(1, 3)) {
  console.log("body sees", n);
}</code></pre>
</div>

<h4>Dry run: for...of driving range(1, 3)</h4>
<table>
  <tr><th>Step</th><th>What for...of does</th><th>Call</th><th>Returns</th><th><code>current</code> after</th><th>Body</th></tr>
  <tr><td>1</td><td>asks the iterable for an iterator</td><td><code>[Symbol.iterator]()</code></td><td>a new iterator object</td><td>1</td><td>not yet</td></tr>
  <tr><td>2</td><td>asks for a value</td><td><code>next()</code></td><td><code>{ value: 1, done: false }</code></td><td>2</td><td>runs with <code>n = 1</code></td></tr>
  <tr><td>3</td><td>asks again</td><td><code>next()</code></td><td><code>{ value: 2, done: false }</code></td><td>3</td><td>runs with <code>n = 2</code></td></tr>
  <tr><td>4</td><td>asks again</td><td><code>next()</code></td><td><code>{ value: 3, done: false }</code></td><td>4</td><td>runs with <code>n = 3</code></td></tr>
  <tr><td>5</td><td>asks again</td><td><code>next()</code></td><td><code>{ value: undefined, done: true }</code></td><td>4</td><td>the loop ends; <code>value</code> is ignored</td></tr>
</table>
<p class="sub">
  Four calls to <code>next()</code> for three values: the loop cannot know it
  is finished until it asks once more. Nothing outside the iterator held a
  list of numbers; each value was made when it was asked for.
</p>
<p>
  Written out by hand, the loop is no more than this:
</p>
<pre><code>const iterator = iterable[Symbol.iterator]();
while (true) {
  const { value, done } = iterator.next();
  if (done) break;
  const n = value;
  <span class="c">// ... the loop body ...</span>
}</code></pre>
<p>
  with one addition. If the loop stops early, through <code>break</code>,
  <code>return</code> or a thrown error, it calls the iterator's optional
  <code>return()</code> method so the iterator can release whatever it holds,
  such as a file handle or a database cursor. Array destructuring does the
  same when it takes fewer values than exist:
  <code>const [a, b] = range(1, 100)</code> calls <code>next()</code> twice
  and then <code>return()</code>. Running to the end does not call it.
</p>
<p>
  The same protocol feeds spread, array destructuring,
  <code>Array.from</code>, <code>new Map</code>, <code>new Set</code>,
  <code>Object.fromEntries</code>, <code>Promise.all</code> and
  <code>yield*</code>. Arrays, strings (by code point, so <code>[..."a&#128512;"]</code> has two
  items, not three), <code>Map</code>, <code>Set</code>, <code>arguments</code> and DOM
  lists are iterable. Plain objects are not: a loop over one would have to
  pick keys, values or entries, so the language makes you say which with
  <code>Object.entries(obj)</code>.
</p>
<p>
  Built-in iterators are also iterable: their
  <code>[Symbol.iterator]()</code> returns the iterator itself. That is
  convenient, since you can pass <code>map.keys()</code> straight to a loop,
  but it makes them <b>one-shot</b>. The second loop over the same iterator
  object finds it already exhausted and runs zero times. An iterable like
  <code>range(1, 3)</code> can be looped over forever, because each loop asks
  for a new iterator.
</p>

<h3>Generators: the short way to write an iterator</h3>
<p>
  The hand-written range is mostly bookkeeping. A <b>generator
  function</b>, written <code>function*</code>, produces the same protocol
  from straight-line code. Each <code>yield</code> hands out one
  value and pauses the function, with its local variables intact, until the
  next <code>next()</code> call.
</p>
<pre><code>function* range(from, to) {
  for (let n = from; n &lt;= to; n++) yield n;
}

[...range(1, 3)];   <span class="c">// [1, 2, 3]</span></code></pre>
<p>
  Calling <code>range(1, 3)</code> runs none of the body. It returns a
  <b>generator object</b>, which is an iterator and, like the built-ins,
  returns itself from <code>[Symbol.iterator]()</code>. Generators also
  implement <code>return()</code>: an early <code>break</code> finishes the
  generator and runs any <code>finally</code> block inside it, which is where
  cleanup belongs. Laziness comes free, so a generator that yields forever
  is fine as long as the consumer stops. Iterators also have
  <code>map</code>, <code>filter</code> and <code>take</code> methods that
  chain lazily, covered in <a href="/notes/modern-js">Modern JavaScript</a>.
</p>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function* letters() {
  yield "a";
  yield "b";
  yield "c";
}

const gen = letters();
for (const x of gen) {
  if (x === "a") break;
}
console.log([...gen].length);

const it = ["a", "b", "c"].values();
for (const x of it) {
  if (x === "a") break;
}
console.log([...it].length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>2 / 2</code></li>
    <li data-choice="b"><code>3 / 3</code></li>
    <li data-choice="c"><code>0 / 0</code></li>
    <li data-choice="d"><code>0 / 2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both loops iterate a one-shot iterator and break after
      <code>"a"</code>, so both call <code>return()</code> if it exists. A
      generator has one, and it finishes the generator: nothing is left to
      spread. An array iterator has no <code>return()</code> method, so the
      break leaves it where it was, and spreading it picks up
      <code>"b"</code> and <code>"c"</code>.
    </p>
  </div>
</div>

<h3>Grouping with Object.groupBy and Map.groupBy</h3>
<p>
  "Put these items into buckets by some key" used to be a <code>reduce</code>
  that everyone wrote slightly differently. Since ES2024 it is one call, in
  two flavours that differ in what the buckets are keyed by.
</p>
<div class="try">
  <pre><code>const scores = [91, 78, 85, 62, 99];
const band = (s) =&gt; (s &gt;= 90 ? "A" : s &gt;= 80 ? "B" : "C");

const byBand = Object.groupBy(scores, band);
console.log(JSON.stringify(byBand), Object.getPrototypeOf(byBand));

const byTens = Map.groupBy(scores, (s) =&gt; Math.floor(s / 10) * 10);
console.log([...byTens.keys()].join(" "), typeof [...byTens.keys()][0]);</code></pre>
</div>
<p class="sub">
  <code>Object.groupBy</code> returns an object with a <code>null</code>
  prototype, so a group called <code>"constructor"</code> cannot collide with
  anything inherited, and its keys are property keys, so numbers become
  strings. <code>Map.groupBy</code> keeps each key exactly as the callback
  returned it: numbers stay numbers, and objects group by identity.
</p>
<p>
  Both accept any iterable and call the callback with
  <code>(item, index)</code>. Groups appear in first-seen order, items keep
  their order, and nothing is copied. The cost is one pass, O(n). They are
  static rather than <code>array.groupBy</code> because new
  <code>Array.prototype</code> methods have broken existing websites before.
  Pick <code>Object.groupBy</code> for string labels headed for JSON, and
  <code>Map.groupBy</code> when keys are objects or must keep their type.
</p>

<h3>Deep equality: deciding what equal means</h3>
<p>
  <code>===</code> on objects compares identity, as
  <a href="/notes/types-values">Types &amp; values</a> showed. "Do these two
  objects hold the same data?" is a different question, and the language has
  no built-in answer, because the answer depends on choices only you can
  make:
</p>
<ul>
  <li><b>Primitives.</b> Is <code>NaN</code> equal to <code>NaN</code>? Is <code>0</code> equal to <code>-0</code>? <code>===</code>, <code>Object.is</code> and SameValueZero each answer differently.</li>
  <li><b>Prototypes.</b> Is <code>new Point(1, 2)</code> equal to the plain object <code>{ x: 1, y: 2 }</code>? Is <code>[1]</code> equal to <code>{ 0: 1 }</code>?</li>
  <li><b>Which keys.</b> Own enumerable string keys only, or symbols and hidden ones too? Does a key holding <code>undefined</code> equal a missing key?</li>
  <li><b>Special objects.</b> Dates by time, maps entry by entry, sets member by member. A set of objects matched by contents rather than identity costs O(n<sup>2</sup>) done naively.</li>
  <li><b>Cycles.</b> If <code>a.self === a</code>, a naive recursive comparison never ends. Remember which pairs you are already comparing and treat a repeat as equal.</li>
</ul>
<p>
  The tempting shortcut, comparing <code>JSON.stringify</code> output, gets
  several of these wrong at once. <code>{ b: 1, a: 2 }</code> and
  <code>{ a: 2, b: 1 }</code> produce different strings because key order
  differs. <code>{ a: NaN }</code> equals <code>{ a: null }</code>, since both
  become <code>null</code>. A key holding <code>undefined</code> vanishes, and
  a <code>Date</code> equals its ISO string.
</p>
<p>
  A correct comparison visits every value once: O(n) time, plus a visited
  map for cycles. Libraries choose differently: test runners usually offer a
  loose deep equality that ignores keys holding <code>undefined</code> and a
  strict one that does not, and Node has
  <code>util.isDeepStrictEqual</code>. The <a href="/notes/build-it-yourself">Build
  it yourself</a> chapter has you write one. In application code, try not to
  need it: if every update makes a new object, "did anything change?" is a
  single <code>===</code>, which is the check React uses (as <code>Object.is</code>) to decide whether state changed.
</p>

<h3>Deep cloning: what survives the copy</h3>
<p>
  <a href="/notes/types-values">Types &amp; values</a> covered the basics of
  <code>structuredClone</code>: it copies everything reachable, keeps dates,
  maps, sets and cycles, throws <code>DataCloneError</code> on a function,
  and turns a class instance into a plain object. With descriptors in hand,
  one rule predicts the rest: it copies <em>structured data</em>, the kind a
  browser can send to a worker, so it reads each own enumerable string-keyed
  property as a value and nothing more. Run this to see what that rule does:
</p>
<div class="try">
  <pre><code>const shared = { tag: "shared" };
const original = {
  a: shared,
  b: shared,
  [Symbol("id")]: 1,
  get label() { return "computed"; },
};
Object.defineProperty(original, "hidden", { value: 2 });
Object.freeze(original);

const copy = structuredClone(original);
console.log(copy.a === copy.b, copy.a === shared);
console.log(typeof Object.getOwnPropertyDescriptor(copy, "label").get, copy.label);
console.log(Reflect.ownKeys(copy).join(","), Object.isFrozen(copy));
try {
  structuredClone({ id: Symbol("x") });
} catch (err) {
  console.log(err.name);
}</code></pre>
</div>
<table>
  <tr><th>What happens</th><th>To what</th></tr>
  <tr><td class="tone-yes">kept</td><td>sharing: two references to one object become two references to one copy, not two copies</td></tr>
  <tr><td class="tone-warn">changed silently</td><td>getters are run and stored as data properties; non-enumerable and symbol-keyed properties are dropped; every switch comes back on, so a frozen object comes back unfrozen</td></tr>
  <tr><td class="tone-bad">throws <code>DataCloneError</code></td><td>symbol values and DOM nodes, as well as functions</td></tr>
</table>
<p>
  When the copy has to become text, for <code>localStorage</code> or a
  network request, the tool is JSON, and its second arguments let you carry
  types it does not know. A <b>replacer</b>,
  <code>JSON.stringify(value, (key, v) =&gt; ...)</code>, sees each value
  before it is written and can swap a <code>Map</code> for a tagged object. A
  <b>reviver</b>, <code>JSON.parse(text, (key, v) =&gt; ...)</code>, sees each
  value after it is read and can turn the tag back into a <code>Map</code>.
  One detail: a <code>Date</code>'s <code>toJSON</code> runs before the
  replacer, so the replacer already receives a string; read
  <code>this[key]</code> for the original, which needs a
  <code>function</code> replacer, since an arrow has no <code>this</code> of
  its own.
</p>
<pre><code>const text = JSON.stringify({ tags: new Map([["a", 1]]) }, (key, v) =&gt;
  v instanceof Map ? { $map: [...v] } : v);
<span class="c">// '{"tags":{"$map":[["a",1]]}}'</span>
const back = JSON.parse(text, (key, v) =&gt; (v &amp;&amp; v.$map ? new Map(v.$map) : v));
back.tags.get("a");   <span class="c">// 1</span></code></pre>
<table>
  <tr><th>Copy</th><th>Depth</th><th>Keeps classes?</th><th>Best for</th></tr>
  <tr><td><code>{ ...obj }</code>, <code>Object.assign</code></td><td>one level</td><td>no</td><td>updating one level of state</td></tr>
  <tr><td><code>structuredClone</code></td><td>all</td><td>no</td><td>plain data with dates, maps, cycles</td></tr>
  <tr><td>JSON round trip</td><td>all</td><td>no</td><td>data that must become text anyway</td></tr>
  <tr><td>Your own clone function</td><td>you decide</td><td>if you rebuild them</td><td>class instances you own</td></tr>
</table>
<p>
  Every deep copy costs O(n) time and memory; for a change deep inside, copy
  only the path to it, as <a href="/notes/types-values">Types &amp; values</a>
  showed.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b><code>defineProperty</code> defaults to false</b>: leave a switch out and the property is read-only, hidden and permanent.</li>
  <li><b>Hidden is not gone</b>: <code>in</code>, direct reads and <code>Reflect.ownKeys</code> still see non-enumerable and symbol keys.</li>
  <li><b>Spread runs getters</b> and copies snapshots, losing accessors and switches.</li>
  <li><b>Freeze is shallow</b>, permanent, and blind to a <code>Map</code>'s or <code>Set</code>'s contents.</li>
  <li><b>Objects as dictionaries</b> inherit <code>constructor</code>, stringify keys, and treat <code>"__proto__"</code> specially; <code>JSON.stringify(map)</code> is <code>"{}"</code>.</li>
  <li><b>A <code>WeakMap</code> is not an expiring cache</b>, and promises nothing about timing.</li>
  <li><b>Built-in iterators are one-shot</b>: a second loop runs zero times.</li>
  <li><b><code>JSON.stringify</code> is not deep equality</b>, and <b><code>structuredClone</code> copies values, not descriptors</b>.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. When would you use a Map instead of a plain object?</h4>
<p>
  <b>Model answer.</b> "An object is for records: fixed fields I know when I
  write the code, which gives it a stable shape and free JSON. A
  <code>Map</code> is for dictionaries, where keys come from data. Map keys
  can be any value and are compared by SameValueZero, so objects stay
  distinct and numbers stay numbers. It has a real <code>size</code>, always
  iterates in insertion order, and has no inherited keys like
  <code>constructor</code> to collide with."
</p>
<p>
  <b>Follow-up: why does a word counter break on the word "constructor"?</b>
  "<code>counts[w] || 0</code> reads <code>counts.constructor</code>, which is
  inherited from <code>Object.prototype</code> and is the
  <code>Object</code> function, so it is truthy and the code adds 1 to a
  function, producing a string. <code>Object.create(null)</code>, an
  <code>Object.hasOwn</code> check, or a <code>Map</code> all fix it; the
  <code>Map</code> also fixes string-only keys and gives a size."
</p>

<h4>2. What does Object.freeze do, and how would you make it deep?</h4>
<p>
  <b>Model answer.</b> "It stops new properties being added and sets every
  own property to non-configurable, and data properties to non-writable, so
  in strict code any change throws. It is shallow: nested objects are still
  mutable. A deep freeze walks the own property values with
  <code>Reflect.ownKeys</code>, freezes each object it finds, and keeps a
  <code>WeakSet</code> of visited objects so a cycle does not loop forever."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates say a frozen object cannot change at all. A frozen
  <code>Map</code> still accepts <code>set</code>, because its entries are
  internal slots, not properties, and a frozen object's setters still run.
  Saying "freeze locks properties, not internal state" is what separates a
  memorised answer from an understood one.
</div>
<p>
  <b>Follow-up: why not skip objects that are already frozen?</b> "Because
  frozen is shallow. A frozen parent can hold an unfrozen child, so skipping
  it would leave the child mutable. The visited set is the right stop
  condition, not <code>Object.isFrozen</code>. I would also read descriptors
  rather than property values, so getters are not run while freezing."
</p>

<h4>3. Make this object work with for...of</h4>
<p>
  <b>Model answer.</b> "Give it a <code>[Symbol.iterator]</code> method that
  returns an iterator: an object whose <code>next()</code> returns
  <code>{ value, done }</code>. <code>for...of</code> calls
  <code>[Symbol.iterator]()</code> once, then <code>next()</code> until
  <code>done</code> is true. Returning a fresh iterator each time makes the
  object loopable more than once. The short version is a generator method,
  <code>*[Symbol.iterator]() { yield ... }</code>."
</p>
<p>
  <b>Follow-up: what is return() for?</b> "When a loop exits early, through
  <code>break</code>, a throw, or destructuring that takes fewer values, it
  calls the iterator's <code>return()</code> if there is one, so the
  iterator can close a file or a cursor. Generators finish and run their
  <code>finally</code> blocks. Normal exhaustion does not call it."
</p>

<h4>4. What is a WeakMap for, and why can't you iterate it?</h4>
<p>
  <b>Model answer.</b> "It attaches data to objects without keeping those
  objects alive: when nothing else references a key, the entry can be
  garbage-collected. It suits per-object caches and private metadata for
  objects I do not own, like DOM nodes. It cannot be iterated or sized
  because the answer would depend on when the collector ran, which would
  make the program nondeterministic."
</p>
<p>
  <b>Follow-up: can I use it to cache API responses by URL?</b> "No. Keys
  must be objects or unregistered symbols, so a string URL throws. Even with
  object keys, an entry lives as long as its key is reachable, which has
  nothing to do with freshness. A <code>Map</code> with timestamps or a size
  limit is the right tool."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>An object used as a lookup table keyed by user input, or a count that comes out as a string of source code.</li>
  <li>"Make this immutable", "deep freeze" or "deep clone", especially with a class instance or a cycle in the data.</li>
  <li>A custom collection, a paginated API or a tree that should work with <code>for...of</code> or spread.</li>
  <li>A cache or registry keyed by objects that "keeps growing" in a long-running page.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A property is a value
  plus writable, enumerable and configurable switches, and freeze just turns
  them off, one level deep. Objects are records; Maps are dictionaries;
  WeakMaps attach data without keeping keys alive, with no promise about
  when they go. for...of is a protocol: Symbol.iterator gives an iterator,
  next gives values, return cleans up."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the three descriptor switches, what each one blocks, and what <code>defineProperty</code> sets when you leave them out.</li>
    <li>Write a lazy getter that replaces itself with a data property, and explain why spread loses the getter.</li>
    <li>Fill in the preventExtensions, seal and freeze table from memory, and say why a frozen <code>Map</code> still accepts <code>set</code>.</li>
    <li>Draw the shape tree for two objects that get the same keys in different orders, and give the rules for keeping one shape.</li>
    <li>Choose between an object, a <code>Map</code> and a <code>WeakMap</code> for a given job, with the reason.</li>
    <li>Say exactly what "weak" guarantees and what it does not, and why that rules out iteration.</li>
    <li>Build an iterable by hand, trace <code>for...of</code> over it, then rewrite it as a generator.</li>
    <li>List what <code>structuredClone</code> keeps, changes and refuses, and the decisions a deep equality function has to make.</li>
  </ul>
</div>`,
};
