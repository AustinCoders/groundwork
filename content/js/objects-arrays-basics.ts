import type { Chapter } from "../types";

export const objectsArraysBasics: Chapter = {
  id: "objects-arrays-basics",
  num: "B11",
  title: "Objects & arrays",
  short: "Objects & arrays",
  levels: ["beginner"],
  prerequisites: ["types-values", "strings-numbers-math", "operators-flow", "functions-basics"],
  practice: ["ex-nested-destructure", "ex-count-by-key", "ex-array-methods-chain", "ex-my-reduce", "ex-sort-by-price"],
  ready: true,
  subtitle: "The two shapes almost everything you build is made of.",
  body: `<h3>An object is a table from keys to values</h3>
<p>
  An object is a lookup table. Each row has a <b>key</b> and a
  <b>value</b>; hand the object a key and it hands back that row's value,
  or <code>undefined</code> if there is no such row. Arrays, as you will
  see, are the same table with extra rules.
</p>
<pre><code>const user = {
  name: "Ana",
  age: 29,
  "favourite colour": "teal",   <span class="c">// a key with a space needs quotes</span>
  address: { city: "Pune" },   <span class="c">// a value can be another object</span>
  greet() {                     <span class="c">// a function stored as a value: a method</span>
    return "hi";
  },
};</code></pre>
<p>
  The value side is unrestricted: numbers, strings, functions, other
  objects, anything. The key side is not. <b>A property key is always a
  string or a symbol.</b> Write a number, a boolean or <code>null</code>
  as a key and it is converted to a string before the row is stored or
  looked up. So <code>obj[1]</code> and <code>obj["1"]</code> are the same
  row, and there is no way to have both.
</p>
<div class="try">
  <pre><code>const o = {};
o[1] = "number key";
o[true] = "boolean key";
o[null] = "null key";
console.log(Object.keys(o).join(" | "));
console.log(o["1"] === o[1], typeof Object.keys(o)[0]);

const tag = Symbol("tag");
o[tag] = "symbol key";
console.log(Object.keys(o).length, o[tag]);</code></pre>
</div>
<p class="sub">
  It prints <code>1 | true | null</code>, then <code>true string</code>,
  then <code>3 symbol key</code>. Every key came back as a string.
  The symbol is a real key, but <code>Object.keys</code> leaves symbols out,
  so the count stays at 3. Symbols and why they exist are covered in
  <a href="/notes/types-values">Types &amp; values</a>.
</p>
<p>
  Two pieces of literal syntax save typing. <b>Shorthand properties</b>:
  <code>{ name, age }</code> means <code>{ name: name, age: age }</code>,
  taking each key from a variable of the same name. <b>Shorthand
  methods</b>: <code>greet() { ... }</code> instead of
  <code>greet: function () { ... }</code>. What <code>this</code> means
  inside a method is the whole of the next chapter,
  <a href="/notes/this-keyword">The this keyword</a>.
</p>
<p>
  The variable holds a reference to the table, not the table:
  <a href="/notes/types-values">Types &amp; values</a> covered what that
  means for <code>const</code>, <code>===</code> and copies, and this
  chapter assumes it.
</p>

<h3>Dot, brackets and computed keys</h3>
<p>
  There are two ways to read a property, and they differ in when the key
  is known.
</p>
<pre><code>user.name;                 <span class="c">// dot: the key is the word you typed</span>
user["name"];              <span class="c">// brackets: the key is the value of an expression</span>

const field = "age";
user[field];              <span class="c">// 29: brackets evaluate field first</span>
user.field;               <span class="c">// undefined: looks for a key literally called "field"</span>
user["favourite colour"]; <span class="c">// dot cannot spell a key with a space</span></code></pre>
<p>
  <b>Dot</b> takes an identifier name written into the code, so it can only
  reach keys that look like variable names. Reserved words are allowed
  after a dot: <code>obj.class</code> and <code>obj.for</code> are fine.
  <b>Brackets</b> take any expression, evaluate it, convert the result to a
  property key, and look that up. Use dot when you know the key while
  writing, brackets when the key arrives in a variable or is not a valid
  name.
</p>
<p>
  The conversion step is where bugs hide. An object used as a key is
  converted with its <code>toString</code>, and every plain object turns
  into the same string.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const a = { id: 1 };
const b = { id: 2 };
const seen = {};
seen[a] = "first";
seen[b] = "second";

console.log(Object.keys(seen).length);
console.log(seen[a]);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>2</code>, then <code>first</code></li>
    <li data-choice="b"><code>1</code>, then <code>second</code></li>
    <li data-choice="c"><code>1</code>, then <code>first</code></li>
    <li data-choice="d">A <code>TypeError</code>: objects cannot be keys</li>
  </ul>
  <div class="predict__why">
    <p>
      Both <code>a</code> and <code>b</code> convert to the string
      <code>"[object Object]"</code>, so both writes land in one row and
      the second overwrites the first. Reading <code>seen[a]</code> converts
      <code>a</code> to the same string and finds <code>second</code>. When
      you need objects as keys, use a <code>Map</code>, which keeps the key
      itself; <a href="/notes/objects-deep">Objects in depth</a> covers it.
    </p>
  </div>
</div>

<h4>Computed keys in a literal</h4>
<p>
  Brackets also work on the left of a colon inside a literal. The
  expression is evaluated and its value becomes the key:
</p>
<pre><code>const field = "role";
const patch = { [field]: "admin", ["is" + "Active"]: true };
<span class="c">// { role: "admin", isActive: true }</span>

function setting(key, value) {
  return { [key]: value };          <span class="c">// a one-row object with any key</span>
}</code></pre>
<p>
  If a literal names the same key twice, the later one wins:
  <code>{ a: 1, a: 2 }</code> is <code>{ a: 2 }</code>. That sounds like a
  mistake nobody makes, but it is exactly how
  <code>{ ...defaults, ...overrides }</code> works, as the copying section
  shows.
</p>

<h3>The order keys come back in</h3>
<p>
  An object is not a list, but it does have an order. The specification
  fixes the order in which own keys are listed, and
  <code>Object.keys</code>, <code>Object.entries</code>,
  <code>JSON.stringify</code> and object spread all follow it:
</p>
<ol>
  <li><b>Integer-like keys first, in ascending numeric order.</b> "Integer-like" means an array index: a string such as <code>"0"</code> or <code>"42"</code> that is the canonical form of a whole number from 0 up to 2<sup>32</sup> &minus; 2.</li>
  <li><b>Then every other string key, in the order it was first added.</b> This includes <code>"-1"</code>, <code>"01"</code> and <code>"1.5"</code>, which look numeric but are not array indices.</li>
  <li><b>Then symbol keys, in the order they were added</b>, for the tools that list symbols at all.</li>
</ol>
<p>
  Sorting the integer keys makes arrays list their elements in index
  order however they were filled. The price is that a plain object keyed
  by numeric ids, such as <code>{ 30: ..., 4: ... }</code>, comes back
  sorted by id, not in insertion order. <code>for...in</code> lists own
  keys in the same order but then also visits inherited enumerable keys,
  one more reason to prefer <code>Object.keys</code>.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const scores = { bob: 1, 10: "x", ana: 2, 2: "y", "-1": "z" };
console.log(Object.keys(scores).join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>bob 10 ana 2 -1</code></li>
    <li data-choice="b"><code>-1 2 10 ana bob</code></li>
    <li data-choice="c"><code>2 10 bob ana -1</code></li>
    <li data-choice="d"><code>10 2 bob ana -1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>2</code> and <code>10</code> are array indices, so they come
      first and in numeric order, not string order (which would put
      <code>"10"</code> before <code>"2"</code>). <code>"-1"</code> is not
      an index, so it is an ordinary string key and keeps its insertion
      place after <code>bob</code> and <code>ana</code>.
    </p>
  </div>
</div>
<p class="sub">
  The practical rule: never rely on key order for data where the order
  carries meaning. If the order matters, store an array, or a
  <code>Map</code>, which always keeps insertion order for every key.
</p>

<h3>Does it have the key? in, hasOwn and ?.</h3>
<p>
  Reading a missing key gives <code>undefined</code>, so the tempting test
  is <code>obj.key !== undefined</code>. That mixes up two different
  situations: the row is missing, or the row exists and holds
  <code>undefined</code>. It also says nothing about where the property
  lives. Every plain object inherits methods such as
  <code>toString</code> from <code>Object.prototype</code>, so a lookup can
  succeed on a key you never wrote.
  <a href="/notes/operators-flow">Operators &amp; flow</a> introduced
  <code>in</code> and <code>Object.hasOwn</code>; here is which question
  each one answers about your data.
</p>
<table>
  <tr><th>Test</th><th>Question it answers</th><th>Own <code>undefined</code> value</th><th>Inherited <code>toString</code></th></tr>
  <tr><td><code>obj.key !== undefined</code></td><td>Does reading it give something other than <code>undefined</code>?</td><td class="tone-bad">false</td><td>true</td></tr>
  <tr><td><code>"key" in obj</code></td><td>Is it on the object or anywhere up its prototype chain?</td><td class="tone-yes">true</td><td>true</td></tr>
  <tr><td><code>Object.hasOwn(obj, "key")</code></td><td>Is it on this object itself?</td><td class="tone-yes">true</td><td class="tone-yes">false</td></tr>
</table>
<div class="try">
  <pre><code>const settings = { theme: "dark", fontSize: 0, avatar: undefined };

for (const key of ["theme", "fontSize", "avatar", "missing", "toString"]) {
  console.log(
    key,
    settings[key] !== undefined,
    key in settings,
    Object.hasOwn(settings, key)
  );
}</code></pre>
</div>
<p class="sub">
  <code>avatar</code> is the row that exists with nothing in it: the
  undefined check says no, the other two say yes. <code>toString</code> is
  the row you never wrote: the undefined check and <code>in</code> both
  say yes, and only <code>Object.hasOwn</code> says no. For data you built
  yourself, such as a lookup table or a tally, <code>Object.hasOwn</code>
  is the test you mean.
</p>
<p>
  The inherited keys are a real hazard for tallies. A word counter written
  as <code>counts[word] = (counts[word] ?? 0) + 1</code> works until the
  text contains the word "constructor". <code>counts.constructor</code>
  is the inherited <code>Object</code> function, which is not nullish, so
  <code>?? 0</code> does not kick in, and <code>+ 1</code> turns the
  function into text: the count becomes
  <code>"function Object() { [native code] }1"</code>. Checking with
  <code>Object.hasOwn</code> first, or using a <code>Map</code>, fixes it;
  the "Count by key" exercise asks you to do exactly that.
</p>
<p>
  Older code writes <code>obj.hasOwnProperty("key")</code>, which the
  interview section below compares with <code>Object.hasOwn</code>.
  Optional chaining answers yet another question:
  <code>order?.customer?.address?.city ?? "unknown"</code> guards against a
  missing <em>object</em> along the path, not a missing key.
</p>

<h3>Removing a property</h3>
<p>
  Setting a key to <code>undefined</code> does not remove it: the row
  stays, <code>in</code> still finds it, and <code>Object.keys</code>
  still lists it. <code>delete obj.key</code>, from
  <a href="/notes/operators-flow">Operators &amp; flow</a>, removes the
  row.
</p>
<pre><code>const account = { id: 7, password: "x", plan: "free" };

account.plan = undefined;
Object.keys(account);           <span class="c">// ["id", "password", "plan"]: the row is still there</span>

delete account.plan;
Object.keys(account);           <span class="c">// ["id", "password"]</span>

<span class="c">// Usually better: a new object without the key, the original untouched</span>
const { password, ...safe } = account;
safe;                           <span class="c">// { id: 7 }</span></code></pre>
<p>
  The last two lines are rest destructuring, covered later in this
  chapter. It is the usual choice in application code because it leaves
  the original alone for any other code that holds it. Engines also tune
  objects for a fixed set of keys, and in V8 a <code>delete</code> can move
  an object to a slower internal form, which matters only in hot code.
</p>

<h3>Arrays are objects with a length</h3>
<p>
  An array is an object whose keys are the indices <code>"0"</code>,
  <code>"1"</code>, <code>"2"</code> and so on, plus one special property,
  <code>length</code>. <code>typeof []</code> is <code>"object"</code>,
  <code>Object.keys(["a", "b"])</code> gives the strings
  <code>["0", "1"]</code>, and <code>arr[0]</code> is the bracket lookup
  you already know, with the number converted to the key
  <code>"0"</code>. To tell an array from other objects, use
  <code>Array.isArray</code>.
</p>
<p>
  What makes an array more than an object is the link between its index
  keys and <code>length</code>, which holds in both directions:
</p>
<ul>
  <li><b>Writing an index at or past the end raises <code>length</code></b> to that index plus one. So <code>length</code> is one more than the highest index (or more, if you set it larger yourself), not a count of elements.</li>
  <li><b>Writing a smaller <code>length</code> deletes</b> every element at or past the new length. <code>arr.length = 0</code> empties the array in place.</li>
</ul>
<p>
  Put those together and you get <b>holes</b>. Write <code>arr[5]</code>
  on a three-element array and indices 3 and 4 do not exist at all: not
  <code>undefined</code> values, missing rows. Reading one gives
  <code>undefined</code>, but <code>3 in arr</code> is <code>false</code>.
  An array with holes is called <b>sparse</b>.
</p>

<figure>
  <svg viewBox="0 0 680 290" class="dg" role="img" aria-label="The array a, b, then a hole, then d, drawn as an object: keys 0, 1 and 3 hold values, key 2 is missing, and length is 4, one more than the highest index">
    <g class="rough">
      <rect class="box" x="20" y="100" width="110" height="44" rx="8" />
      <rect class="boxg" x="200" y="24" width="200" height="40" rx="6" />
      <rect class="boxg" x="200" y="70" width="200" height="40" rx="6" />
      <rect class="boxr" x="200" y="116" width="200" height="40" rx="6" />
      <rect class="boxg" x="200" y="162" width="200" height="40" rx="6" />
      <rect class="boxy" x="200" y="222" width="200" height="40" rx="6" />
    </g>
    <rect class="ln dash" x="186" y="10" width="228" height="266" rx="10" />
    <line class="ln" x1="130" y1="122" x2="182" y2="122" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="400" y1="136" x2="462" y2="136" />
    <line class="ln dash" x1="400" y1="242" x2="462" y2="242" />
    <text class="sm" x="20" y="40">const arr =</text>
    <text class="sm" x="20" y="60">["a", "b", , "d"]</text>
    <text class="lbl" x="75" y="127" text-anchor="middle" style="font-size:15px">arr</text>
    <text class="lbl" x="216" y="49" style="font-size:15px">"0" &#8594; "a"</text>
    <text class="lbl" x="216" y="95" style="font-size:15px">"1" &#8594; "b"</text>
    <text class="lbl rd" x="216" y="141" style="font-size:15px">"2" &#8594; no row</text>
    <text class="lbl" x="216" y="187" style="font-size:15px">"3" &#8594; "d"</text>
    <text class="lbl" x="216" y="247" style="font-size:15px">length &#8594; 4</text>
    <text class="sm rd" x="470" y="132">a hole: 2 in arr is false,</text>
    <text class="sm rd" x="470" y="150">arr[2] reads undefined</text>
    <text class="sm" x="470" y="238">highest index + 1,</text>
    <text class="sm" x="470" y="256">not a count of values</text>
  </svg>
  <figcaption>An array is an object with string index keys and a <code>length</code>. A hole is a missing key, not a key holding <code>undefined</code>. Engines store arrays more compactly, but behave like this table.</figcaption>
</figure>

<div class="try">
  <pre><code>const list = ["a", "b", "c"];
console.log(Object.keys(list).join(","), list.length);

list[5] = "f";
console.log(list.length, 3 in list, list[3]);

list.length = 2;
console.log(list.join(","), 5 in list);

const holes = [1, , 3];
let visits = 0;
holes.forEach(() =&gt; visits++);
console.log(visits, holes.length, [...holes].length, holes.includes(undefined));</code></pre>
</div>
<p class="sub">
  The last line prints <code>2 3 3 true</code>, and it is the reason holes
  are worth avoiding. Methods disagree about them. <code>forEach</code>,
  <code>map</code>, <code>filter</code> and <code>reduce</code> skip holes
  (and <code>map</code> keeps them in its result). <code>for...of</code>,
  spread, <code>includes</code> and <code>find</code> treat a hole as
  <code>undefined</code>. <code>indexOf</code> skips it, so
  <code>[ , 1].indexOf(undefined)</code> is <code>-1</code>. You get holes
  from <code>new Array(5)</code>, from <code>delete arr[i]</code>, from a
  stray comma, or from writing past the end. To make a filled array, use
  <code>Array.from({ length: 5 }, (_, i) =&gt; i)</code> or
  <code>new Array(5).fill(0)</code>.
</p>
<p>
  <code>arr.at(-1)</code> reads the last element. <code>arr[-1]</code>
  cannot: <code>-1</code> is not an index, so it looks up a key called
  <code>"-1"</code> and finds nothing. Reading past the end is not an
  error either: <code>[1, 2][10]</code> is <code>undefined</code>.
</p>

<h3>The core methods, and which ones mutate</h3>
<p>
  Every array method either changes the array it is called on
  (<b>mutates</b>) or returns something new. Mixing them up causes most
  "I only changed one variable" bugs, because the array you mutate may be
  shared with code you are not looking at. Learn this table.
</p>
<table>
  <tr><th>Method</th><th>Mutates?</th><th>Returns</th></tr>
  <tr><td><code>push(...items)</code> / <code>unshift(...items)</code></td><td class="tone-bad">yes</td><td>the new length</td></tr>
  <tr><td><code>pop()</code> / <code>shift()</code></td><td class="tone-bad">yes</td><td>the removed element, or <code>undefined</code> if empty</td></tr>
  <tr><td><code>splice(start, count, ...items)</code></td><td class="tone-bad">yes</td><td>an array of the removed elements</td></tr>
  <tr><td><code>sort(cmp)</code> / <code>reverse()</code></td><td class="tone-bad">yes</td><td>the <b>same</b> array, not a copy</td></tr>
  <tr><td><code>fill(value, start, end)</code></td><td class="tone-bad">yes</td><td>the same array</td></tr>
  <tr><td><code>slice(start, end)</code></td><td class="tone-yes">no</td><td>a new array, <code>end</code> excluded, negatives count from the back</td></tr>
  <tr><td><code>concat(...arrays)</code></td><td class="tone-yes">no</td><td>a new array</td></tr>
  <tr><td><code>map</code>, <code>filter</code>, <code>flat</code>, <code>flatMap</code></td><td class="tone-yes">no</td><td>a new array</td></tr>
  <tr><td><code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code>, <code>with</code></td><td class="tone-yes">no</td><td>a new array: the copying versions of the mutators</td></tr>
  <tr><td><code>indexOf</code>, <code>includes</code>, <code>find</code>, <code>findIndex</code>, <code>some</code>, <code>every</code></td><td class="tone-yes">no</td><td>an index, a boolean or an element</td></tr>
  <tr><td><code>join(sep)</code>, <code>reduce</code>, <code>at</code>, <code>forEach</code></td><td class="tone-yes">no</td><td>a string, any value, an element, <code>undefined</code></td></tr>
</table>
<p>
  Two rows deserve a second look. <code>splice</code> cuts the original
  while <code>slice</code> copies a piece: one letter, opposite jobs. And
  <code>sort</code> and <code>reverse</code> return the array they were
  called on, so <code>const sorted = list.sort()</code> only renames the
  original.
</p>
<p>
  <code>indexOf</code> and <code>includes</code> look alike but compare
  differently: <code>indexOf</code> uses <code>===</code>, so it can never
  find <code>NaN</code>, while <code>includes</code> uses SameValueZero,
  which treats <code>NaN</code> as equal to itself. Both compare objects
  by identity (<a href="/notes/types-values">Types &amp; values</a>), so to
  search by contents, use <code>find</code> or <code>some</code> with a
  callback.
</p>

<h3>map, filter, find and reduce are one for loop</h3>
<p>
  The callback methods look like a vocabulary to memorise. They are one
  loop with a different line in the middle. Here is the loop every one of
  them runs:
</p>
<pre><code>for (let i = 0; i &lt; arr.length; i++) {
  const value = arr[i];
  <span class="c">// call fn(value, i, arr), then do ONE of these with the answer:</span>
  <span class="c">//   map:     out.push(answer)                  always keep the answer</span>
  <span class="c">//   filter:  if (answer) out.push(value)       keep the value when truthy</span>
  <span class="c">//   find:    if (answer) return value          stop at the first truthy</span>
  <span class="c">//   some:    if (answer) return true           stop at the first truthy</span>
  <span class="c">//   every:   if (!answer) return false         stop at the first falsy</span>
  <span class="c">//   reduce:  acc = answer                      carry it forward (fn also gets acc first)</span>
}</code></pre>
<p>
  Seeing them as one loop answers most questions about them. Every
  callback receives <code>(value, index, array)</code>, because the loop
  has all three to hand; <code>reduce</code> puts the accumulator in
  front. <code>map</code> always returns
  an array of the same length; <code>filter</code> returns the
  <em>original</em> values, not the callback's answers;
  <code>find</code>, <code>some</code> and <code>every</code> can stop
  early, the others always walk to the end. And
  <code>[].every(fn)</code> is <code>true</code> while
  <code>[].some(fn)</code> is <code>false</code>: with no elements the loop
  body never runs, so each returns its starting answer.
</p>
<p>
  <a href="/notes/functions-basics">Functions</a> wrote <code>map</code>
  by hand as <code>mapWith</code>, and showed why
  <code>.map(parseInt)</code> goes wrong: the index lands in the second
  parameter. <code>filter</code> and <code>find</code> are the same loop:
</p>
<div class="try">
  <pre><code>function myFilter(arr, fn) {
  const out = [];
  for (let i = 0; i &lt; arr.length; i++) if (fn(arr[i], i, arr)) out.push(arr[i]);
  return out;
}

function myFind(arr, fn) {
  for (let i = 0; i &lt; arr.length; i++) if (fn(arr[i], i, arr)) return arr[i];
  return undefined;
}

const prices = [120, 45, 300, 80];
console.log(myFilter(prices, (p) =&gt; p &lt; 100).join(" "));
console.log(myFind(prices, (p) =&gt; p &gt; 100));
console.log(myFind(prices, (p) =&gt; p &gt; 1000) === undefined);
console.log(myFilter(prices, (p, i) =&gt; i % 2 === 0).join(" "));</code></pre>
</div>
<p class="sub">
  It prints <code>45 80</code>, <code>120</code>, <code>true</code> (no
  match gives <code>undefined</code>) and <code>120 300</code>. Unlike the real methods, these do not skip
  holes, but they show the whole idea in a few lines. The "Build reduce"
  exercise asks you to write the fourth one properly.
</p>

<h4>reduce: the loop that carries a value</h4>
<p>
  <code>reduce(fn, initial)</code> keeps one value, the
  <b>accumulator</b>, between iterations. It starts as
  <code>initial</code>; each call gets the accumulator and the current
  element and returns the next accumulator; the last one returned is the
  result. That makes it the general case: <code>map</code> and
  <code>filter</code> can both be written as reductions whose accumulator
  is an array. Here it builds a tally object.
</p>
<pre><code>const votes = ["yes", "no", "yes", "yes"];
const tally = votes.reduce((acc, vote) =&gt; {
  acc[vote] = (Object.hasOwn(acc, vote) ? acc[vote] : 0) + 1;
  return acc;
}, {});
<span class="c">// { yes: 3, no: 1 }</span></code></pre>

<h4>Dry run: votes.reduce building a tally</h4>
<table>
  <tr><th>Call</th><th><code>acc</code> coming in</th><th><code>vote</code></th><th>Own key already?</th><th>Returned, becomes the next <code>acc</code></th></tr>
  <tr><td>1</td><td><code>{}</code> (the initial value)</td><td><code>"yes"</code></td><td>no, start at 0</td><td><code>{ yes: 1 }</code></td></tr>
  <tr><td>2</td><td><code>{ yes: 1 }</code></td><td><code>"no"</code></td><td>no, start at 0</td><td><code>{ yes: 1, no: 1 }</code></td></tr>
  <tr><td>3</td><td><code>{ yes: 1, no: 1 }</code></td><td><code>"yes"</code></td><td>yes, 1</td><td><code>{ yes: 2, no: 1 }</code></td></tr>
  <tr><td>4</td><td><code>{ yes: 2, no: 1 }</code></td><td><code>"yes"</code></td><td>yes, 2</td><td><code>{ yes: 3, no: 1 }</code></td></tr>
</table>
<p class="sub">
  Every row's last column is the next row's second column: that hand-off
  is all <code>reduce</code> does. It is the same object all the way
  down, mutated each time; only the reference is passed along. Forget the
  <code>return acc</code> and the second call receives
  <code>undefined</code> and throws as soon as it uses it.
</p>
<p>
  Leave out <code>initial</code> and <code>reduce</code> uses the first
  element as the starting accumulator and begins at the second. That is
  fine for a sum of a non-empty array, but on an empty array there is no
  first element and it throws a <code>TypeError</code> (in V8: "Reduce
  of empty array with no initial value"). Pass an initial value unless you have a
  reason not to.
</p>
<p>
  Use the most specific method that says what you mean, and keep
  <code>reduce</code> for folding many values into one of a different
  shape. For side effects use <code>forEach</code> or
  <code>for...of</code>; of the two, only the loop can stop early, since
  <code>return</code> in a <code>forEach</code> callback ends just that
  call and <code>break</code> is a syntax error there.
</p>

<h3>sort compares strings unless you say otherwise</h3>
<p>
  <code>sort()</code> with no argument converts every element to a string
  and compares the strings by UTF-16 code units, the same order
  <a href="/notes/strings-numbers-math">Strings, numbers &amp; Math</a>
  described for <code>&lt;</code> on text. For words that is roughly
  alphabetical, capitals first. For numbers it is wrong:
  <code>[10, 9, 1, 100].sort()</code> gives <code>[1, 10, 100, 9]</code>,
  because the string <code>"100"</code> comes before <code>"9"</code>.
  The default exists because an array may hold anything, and every value
  can become a string; only you know that these values are numbers.
</p>
<p>
  To sort by anything else, pass a <b>comparator</b>
  <code>(a, b) =&gt; number</code>. Return a negative number when
  <code>a</code> should come first, a positive number when <code>b</code>
  should, and 0 when they tie. For numbers, subtraction produces exactly
  that: <code>(a, b) =&gt; a - b</code> sorts ascending,
  <code>(a, b) =&gt; b - a</code> descending. For text, use
  <code>a.localeCompare(b)</code>, which also returns a negative number,
  0 or a positive number.
</p>
<div class="try">
  <pre><code>const nums = [10, 9, 1, 100, 25];
console.log(nums.toSorted().join(" "));                   <span class="c">// string order</span>
console.log(nums.toSorted((a, b) =&gt; a - b).join(" "));    <span class="c">// ascending</span>
console.log(nums.toSorted((a, b) =&gt; b - a).join(" "));    <span class="c">// descending</span>
console.log(nums.toSorted((a, b) =&gt; a &gt; b).join(" "));    <span class="c">// a boolean is not a comparator</span>
console.log(nums.join(" "));                              <span class="c">// toSorted left nums alone</span>

const people = [
  { name: "Raj", age: 30 },
  { name: "ana", age: 25 },
  { name: "Mei", age: 30 },
];
const byAgeThenName = people.toSorted(
  (a, b) =&gt; a.age - b.age || a.name.localeCompare(b.name)
);
console.log(byAgeThenName.map((p) =&gt; p.name).join(" "));</code></pre>
</div>
<p class="sub">
  The fourth line is the classic bug. <code>a &gt; b</code> returns
  <code>true</code> or <code>false</code>, which become 1 and 0, never a
  negative number, so the sort is never told that <code>a</code> should
  come first. In Node it came back in the original order,
  <code>10 9 1 100 25</code>; other engines may give a different wrong
  answer, since the result of an inconsistent comparator is up to the
  engine. The last line prints <code>ana Mei Raj</code>: age first, and
  <code>||</code> falls through to the name only when the ages tie
  (subtraction gives 0, which is falsy).
</p>
<p>
  Three more facts about <code>sort</code>. It is <b>stable</b>, required
  since ES2019: elements that compare equal keep their original order, so
  you can sort by name and then by department and the names stay in order
  within each department. <code>undefined</code> elements always go to the
  end, and the comparator is never called with them. And it
  <b>mutates</b>, returning the same array, which brings us to the
  question of copies.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const prices = [30, 5, 200];
const sorted = prices.sort();
sorted.push(1);

console.log(prices.join(" "));
console.log(sorted === prices);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>30 5 200</code>, then <code>false</code></li>
    <li data-choice="b"><code>5 30 200 1</code>, then <code>true</code></li>
    <li data-choice="c"><code>200 30 5 1</code>, then <code>true</code></li>
    <li data-choice="d"><code>200 30 5</code>, then <code>false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Two traps at once. With no comparator the numbers are compared as
      strings, and <code>"200" &lt; "30" &lt; "5"</code> because the first
      characters are 2, 3 and 5. And <code>sort</code> returned
      <code>prices</code> itself, so <code>sorted</code> is a second name
      for the same array and the push shows up in both. Writing
      <code>prices.toSorted((a, b) =&gt; a - b)</code> fixes both.
    </p>
  </div>
</div>

<h3>Copying without mutating</h3>
<p>
  When an array or object is shared, by two components, by a caller and a
  function, or by an old and a new version of application state,
  mutating it changes it for everyone. The safe habit is to build a new
  one. For arrays, every common mutation now has a copying form:
</p>
<table>
  <tr><th>Mutates the original</th><th>Returns a new array instead</th></tr>
  <tr><td><code>arr.sort(cmp)</code></td><td><code>arr.toSorted(cmp)</code></td></tr>
  <tr><td><code>arr.reverse()</code></td><td><code>arr.toReversed()</code></td></tr>
  <tr><td><code>arr.splice(i, n, ...items)</code></td><td><code>arr.toSpliced(i, n, ...items)</code></td></tr>
  <tr><td><code>arr[i] = value</code></td><td><code>arr.with(i, value)</code></td></tr>
  <tr><td><code>arr.push(x)</code></td><td><code>[...arr, x]</code></td></tr>
  <tr><td><code>arr.unshift(x)</code></td><td><code>[x, ...arr]</code></td></tr>
  <tr><td>removing by condition</td><td><code>arr.filter((x) =&gt; keep(x))</code></td></tr>
</table>
<p>
  <code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code>
  and <code>with</code> arrived in ES2023 and are in every current browser
  and in Node 20 and later.
  Before them the idiom was copy first, then mutate the copy:
  <code>[...arr].sort(cmp)</code> or <code>arr.slice().reverse()</code>,
  which you will see in a lot of existing code. To copy a whole array,
  <code>[...arr]</code>, <code>arr.slice()</code> and
  <code>Array.from(arr)</code> all work.
</p>
<p>
  For objects, spread makes the copy and later keys win, which gives you
  updates and defaults in one line:
</p>
<pre><code>const defaults = { theme: "light", size: 14 };
const saved    = { size: 18 };

const settings = { ...defaults, ...saved };          <span class="c">// { theme: "light", size: 18 }</span>
const darker   = { ...settings, theme: "dark" };     <span class="c">// one key changed, settings untouched</span></code></pre>
<p>
  Object spread copies <em>own enumerable</em> properties, symbol keys
  included, and nothing inherited, so the copy is always a plain object:
  <code>{ ...new Date() }</code> is <code>{}</code>.
</p>
<div class="warn">
  <span class="ttl">&#9888; Every one of these copies is shallow</span>
  Spread, <code>slice</code>, <code>toSorted</code> and the rest make one
  new outer array or object; an element that is an object is shared, so
  <code>[...users][0].name = "x"</code> renames the user in the original
  too. <a href="/notes/types-values">Types &amp; values</a> traced what a
  shallow copy shares, how to copy each level you change, and when
  <code>structuredClone</code> is the right tool.
</div>

<h3>Destructuring, rest and spread</h3>
<p>
  Destructuring is a literal in reverse: the same shape on the left of
  <code>=</code> takes an object apart into variables.
</p>
<pre><code>const user = { name: "Ana", age: 29, address: { city: "Pune" } };

const { name, age } = user;                 <span class="c">// by key: order does not matter</span>
const { name: fullName } = user;            <span class="c">// rename: key name, variable fullName</span>
const { role = "guest" } = user;            <span class="c">// default when the value is undefined</span>
const { address: { city } } = user;         <span class="c">// nested: only city becomes a variable</span>
const { name: _n, ...rest } = user;         <span class="c">// rest: every other own key, in a new object</span>

const [first, , third] = [10, 20, 30];      <span class="c">// by position: a gap skips one</span>
const [head, ...tail] = [1, 2, 3, 4];       <span class="c">// head 1, tail [2, 3, 4]</span>
let x = 1, y = 2;
[x, y] = [y, x];                            <span class="c">// swap: the right side is built first</span></code></pre>
<p>
  Object patterns match by key, array patterns by position (on anything
  iterable, so <code>const [a, b] = "hi"</code> works). In
  <code>{ address: { city } }</code>, <code>address</code> is a path, not
  a variable: only <code>city</code> is declared.
</p>
<p>
  The rule that catches people is when a default applies: <b>only when
  the value is <code>undefined</code></b>, missing or explicitly
  undefined. <code>null</code>, <code>0</code> and <code>""</code> are
  real values and pass straight through. And
  destructuring a property out of <code>null</code> or
  <code>undefined</code> itself throws a <code>TypeError</code>, because
  there is no object to read from.
</p>
<div class="try">
  <pre><code>const { size = 12 } = { size: null };
const { mode = "auto" } = { mode: undefined };
console.log(size, mode);

function describe({ name, tags = [] } = {}) {
  return name + " has " + tags.length + " tags";
}
console.log(describe({ name: "post" }));
console.log(describe());

try {
  const { city } = null;
} catch (err) {
  console.log(err.name);
}</code></pre>
</div>
<p class="sub">
  It prints <code>null auto</code>, then <code>post has 0 tags</code>,
  <code>undefined has 0 tags</code>, then <code>TypeError</code>. The
  <code>= {}</code> after the parameter pattern is the default for the
  whole argument: without it, <code>describe()</code> would try to
  destructure <code>undefined</code> and throw. It does not help when
  someone passes <code>null</code>; that still throws. Parameters
  themselves are covered in
  <a href="/notes/functions-basics">Functions</a>.
</p>
<h4>Rest and spread: the same three dots, opposite jobs</h4>
<p>
  Where values are received, in a pattern or a parameter list, the dots
  are <b>rest</b> and gather leftovers into a new array or object. Where
  values are produced, in a literal or a call, they are <b>spread</b> and
  lay out the elements of an iterable or the own keys of an object.
</p>
<pre><code>function log(level, ...parts) { }        <span class="c">// rest parameter, from Functions</span>
const [winner, ...others] = ranking;     <span class="c">// rest in an array pattern</span>
const { id, ...fields } = row;           <span class="c">// rest in an object pattern</span>

Math.max(...scores);                     <span class="c">// spread into arguments</span>
const all = [...ours, ...theirs];        <span class="c">// spread into an array literal</span>
const merged = { ...a, ...b };           <span class="c">// spread into an object literal</span></code></pre>
<p>
  A rest element must come last, since it takes everything that is left.
  Array spread needs something iterable, so <code>[...{ a: 1 }]</code>
  throws; object spread accepts anything, and spreading
  <code>null</code> or <code>undefined</code> into an object simply adds
  nothing, so <code>{ ...maybeOptions }</code> is safe.
</p>

<h3>What it costs</h3>
<p>
  Engines store an ordinary array as a block of slots in index order.
  Anything that touches only the end is cheap; anything that has to renumber elements
  or look at each one costs time in proportion to the length, written
  O(<i>n</i>).
</p>
<table>
  <tr><th>Operation</th><th>Cost</th><th>Why</th></tr>
  <tr><td><code>arr[i]</code>, <code>arr.at(i)</code>, <code>length</code></td><td>O(1)</td><td>one slot, found by position</td></tr>
  <tr><td><code>push</code>, <code>pop</code></td><td>O(1) on average</td><td>only the end changes; growing occasionally copies, which averages out</td></tr>
  <tr><td><code>shift</code>, <code>unshift</code>, <code>splice</code> near the front</td><td>O(<i>n</i>)</td><td>every later element moves to a new index</td></tr>
  <tr><td><code>includes</code>, <code>indexOf</code>, <code>find</code></td><td>O(<i>n</i>)</td><td>checks elements one by one until a match</td></tr>
  <tr><td><code>map</code>, <code>filter</code>, <code>reduce</code>, spread, <code>slice</code></td><td>O(<i>n</i>)</td><td>visits or copies every element</td></tr>
  <tr><td><code>sort</code>, <code>toSorted</code></td><td>O(<i>n</i> log <i>n</i>) comparisons</td><td>engines use merge-style sorts; no comparison sort does better</td></tr>
  <tr><td><code>set.has(x)</code>, <code>map.get(k)</code>, <code>obj[key]</code></td><td>about O(1) on average</td><td>jumps to the entry by key instead of scanning</td></tr>
</table>
<p>
  The specification defines <code>shift</code> as moving every remaining
  element down one place; engines speed up some cases, but plan for
  O(<i>n</i>). A <code>Set</code> holds each value once and answers
  <code>has(x)</code> without scanning: the specification promises lookups
  faster than a linear scan on average, and engines use hash tables, hence
  "about O(1)". <a href="/notes/objects-deep">Objects in depth</a> covers
  <code>Set</code> and <code>Map</code> fully.
</p>
<p>
  Costs bite when they multiply. One <code>includes</code> on a thousand
  elements is nothing; inside a loop over another thousand it is a
  million comparisons, O(<i>n</i>&times;<i>m</i>). Pay O(<i>n</i>) once to
  build a <code>Set</code>, then ask it.
</p>
<div class="try">
  <pre><code>const ids = Array.from({ length: 200000 }, (_, i) =&gt; i);
const wanted = Array.from({ length: 2000 }, (_, i) =&gt; i * 97);

let t = performance.now();
let found = 0;
for (const w of wanted) if (ids.includes(w)) found++;
console.log("array includes:", found, Math.round(performance.now() - t), "ms");

t = performance.now();
const idSet = new Set(ids);                 <span class="c">// O(n), once</span>
found = 0;
for (const w of wanted) if (idSet.has(w)) found++;
console.log("Set has:       ", found, Math.round(performance.now() - t), "ms");

const queue = Array.from({ length: 50000 }, (_, i) =&gt; i);
t = performance.now();
while (queue.length) queue.shift();
console.log("50,000 shifts: ", Math.round(performance.now() - t), "ms");

const queue2 = Array.from({ length: 50000 }, (_, i) =&gt; i);
t = performance.now();
let head = 0, sum = 0;
while (head &lt; queue2.length) sum += queue2[head++];
console.log("index reads:   ", Math.round(performance.now() - t), "ms");</code></pre>
</div>
<p class="sub">
  Timings vary by machine and run; the ratio is the point. In one Node
  run the array version took about 180 ms and the Set version, building
  the Set included, about a tenth of that; 50,000 shifts took about
  180 ms against 1 ms for index reads. For a queue you drain from the
  front, read by an index that moves forward instead of calling
  <code>shift</code>.
</p>
<p>
  Deduplication is the everyday case. <code>[...new Set(arr)]</code> is
  O(<i>n</i>) and keeps first-seen order. The older
  <code>arr.filter((x, i) =&gt; arr.indexOf(x) === i)</code> calls
  <code>indexOf</code>, O(<i>n</i>), once per element, which is
  O(<i>n</i><sup>2</sup>): fine for ten items, painful for a hundred
  thousand.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Objects as keys of a plain object</b>: they all become <code>"[object Object]"</code>. Use a <code>Map</code>.</li>
  <li><b>Numeric-looking keys</b>: listed first, sorted, whatever the insertion order.</li>
  <li><b><code>obj.key !== undefined</code> as an existence test</b>: wrong for keys holding <code>undefined</code>, and fooled by inherited keys such as <code>constructor</code>.</li>
  <li><b><code>arr[-1]</code></b>: a key called <code>"-1"</code>, not the last element. Use <code>at(-1)</code>.</li>
  <li><b><code>delete arr[i]</code></b>: leaves a hole and keeps <code>length</code>. Use <code>splice</code> or <code>filter</code>.</li>
  <li><b><code>sort()</code> on numbers</b>: string order. Pass <code>(a, b) =&gt; a - b</code>.</li>
  <li><b>A boolean comparator</b>: <code>(a, b) =&gt; a &gt; b</code> never returns a negative number.</li>
  <li><b><code>const sorted = arr.sort()</code></b>: <code>sorted</code> is the original, now reordered. Use <code>toSorted</code>.</li>
  <li><b><code>reduce</code> with no initial value</b>: throws on an empty array.</li>
  <li><b>A default that does not fire for <code>null</code></b>: defaults apply only to <code>undefined</code>.</li>
  <li><b>Trusting a spread copy with nested data</b>: it is shallow.</li>
  <li><b><code>includes</code> or <code>shift</code> inside a loop</b>: quietly quadratic. Build a <code>Set</code>; read a queue by index.</li>
</ul>

<h3>Interview questions</h3>
<p>
  These come up in almost every screen. Each answer fits in a minute.
</p>

<h4>1. Which array methods mutate, and how do you avoid it?</h4>
<p>
  <b>Model answer.</b> "<code>push</code>, <code>pop</code>,
  <code>shift</code>, <code>unshift</code>, <code>splice</code>,
  <code>sort</code>, <code>reverse</code> and <code>fill</code> change
  the array in place. <code>map</code>, <code>filter</code>,
  <code>slice</code>, <code>concat</code> and the ES2023
  <code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code>
  and <code>with</code> return new arrays. When the array is shared I use
  the copying versions or spread, remembering that every one of them is a
  shallow copy."
</p>
<p>
  <b>Follow-up: why does it matter in React?</b> "React decides whether
  state changed by comparing references. If I sort the state array in
  place and set it again, it is the same array, so React can skip the
  re-render and the screen shows stale data. Returning a new array with
  <code>toSorted</code> or spread gives a new reference, which is what
  tells React something changed."
</p>

<h4>2. What does [10, 9, 1, 100].sort() return, and how do you sort numbers?</h4>
<p>
  <b>Model answer.</b> "<code>[1, 10, 100, 9]</code>. With no comparator,
  <code>sort</code> converts elements to strings and compares them by
  UTF-16 code units, so <code>"100"</code> comes before <code>"9"</code>.
  For numbers I pass <code>(a, b) =&gt; a - b</code>, which is negative
  when <code>a</code> should come first. It also sorts in place and
  returns the same array, so I use <code>toSorted</code> if the original
  must survive."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Candidates often write <code>(a, b) =&gt; a &gt; b</code>. It returns a
  boolean, which becomes 1 or 0 and never negative, so the engine is
  never told to put <code>a</code> first. It may even pass a small test
  by luck and then fail on other input. Say out loud that a comparator
  returns a number with a sign.
</div>
<p>
  <b>Follow-up: sort users by last name, then first name.</b> "Chain the
  comparisons with <code>||</code>:
  <code>(a, b) =&gt; a.last.localeCompare(b.last) || a.first.localeCompare(b.first)</code>.
  When the last names compare equal the first comparison returns 0,
  which is falsy, so the second decides. <code>localeCompare</code>
  handles case and accents properly. Because <code>sort</code> is stable
  since ES2019, two passes also work if I sort by first name first and
  by last name second."
</p>

<h4>3. How do you check whether an object has a property?</h4>
<p>
  <b>Model answer.</b> "It depends on the question. <code>Object.hasOwn(obj,
  key)</code> asks whether the object itself has the key, which is what I
  want for data. <code>key in obj</code> also finds inherited keys, so it
  is true for <code>toString</code> on any plain object. Comparing with
  <code>undefined</code> cannot tell a missing key from one set to
  <code>undefined</code>. Optional chaining is different again: it guards
  against the object being null, not against a missing key."
</p>
<p>
  <b>Follow-up: why not obj.hasOwnProperty(key)?</b> "It is a method
  looked up on the object, so it is missing on objects made with
  <code>Object.create(null)</code>, and an object can have its own
  property called <code>hasOwnProperty</code> that hides the real one.
  <code>Object.hasOwn</code>, from ES2022, is a static function that
  does not depend on the object at all."
</p>

<h4>4. Remove duplicates from an array. What does it cost?</h4>
<p>
  <b>Model answer.</b> "<code>[...new Set(arr)]</code>. Building the Set
  is O(<i>n</i>) on average, it keeps the first occurrence of each value
  in order, and it treats <code>NaN</code> as equal to itself. The
  <code>filter</code> plus <code>indexOf</code> version is
  O(<i>n</i><sup>2</sup>), because <code>indexOf</code> scans the array
  for every element."
</p>
<p>
  <b>Follow-up: the items are objects with an id.</b> "A Set compares
  objects by identity, so two equal-looking objects both stay. I keep a
  Set of ids I have seen and filter:
  <code>arr.filter((u) =&gt; !seen.has(u.id) &amp;&amp; seen.add(u.id))</code>,
  which works because <code>add</code> returns the Set, a truthy value.
  To keep the latest item for each id instead, build a <code>Map</code>
  from id to item, so later items overwrite earlier ones, and take its
  values."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>Numbers sorted "almost right": 1, 10, 100, 2. A missing comparator.</li>
  <li>State that changed but a screen that did not re-render, or a "copy" that changed with the original: an in-place mutation or a shallow copy.</li>
  <li>A count or lookup table returning a function or odd text for one particular word: an inherited key such as <code>constructor</code>.</li>
  <li>A page that slows down sharply as a list grows: <code>includes</code>, <code>indexOf</code> or <code>shift</code> inside a loop.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "An object maps string
  or symbol keys to values; an array is an object with index keys and a
  length. I know which methods mutate, I pass a numeric comparator to
  sort, I check keys with <code>Object.hasOwn</code>, and I copy with
  spread or the <code>to</code> methods, knowing the copy is shallow. When
  I search inside a loop, I build a Set first."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say why <code>obj[1]</code> and <code>obj["1"]</code> are the same property, and what happens when an object is used as a key.</li>
    <li>State the three rules for the order of <code>Object.keys</code> and predict it for a mix of numeric and text keys.</li>
    <li>Choose between <code>in</code>, <code>Object.hasOwn</code> and an <code>undefined</code> check, and explain why a tally breaks on "constructor".</li>
    <li>Explain what a hole is, how to make one, and why <code>forEach</code> and <code>for...of</code> disagree about it.</li>
    <li>Sort the core array methods into mutating and non-mutating, and name the copying twin of each mutator.</li>
    <li>Write <code>map</code>, <code>filter</code> and <code>find</code> as a for loop, and trace a <code>reduce</code> one call at a time.</li>
    <li>Explain why <code>[10, 9, 1].sort()</code> is wrong for numbers and why a boolean comparator is broken.</li>
    <li>Say when a destructuring default applies, and why <code>const { a } = null</code> throws.</li>
    <li>Give the cost of <code>push</code>, <code>shift</code>, <code>includes</code> and <code>set.has</code>, and fix a quadratic dedupe.</li>
  </ul>
</div>`,
};
