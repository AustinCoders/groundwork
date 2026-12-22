import type { Chapter } from "../types";

export const tsBasicTypes: Chapter = {
  id: "ts-basic-types",
  num: "B2",
  title: "Basic types",
  short: "Basic types",
  levels: ["beginner"],
  prerequisites: ["ts-setup-compiler", "types-values", "objects-arrays-basics"],
  practice: ["ex-ts-tuple-check", "ex-ts-widen-type", "ex-ts-assignable", "ex-ts-excess-keys"],
  ready: true,
  subtitle:
    "Every type is a promise about values. Learn which promises the compiler keeps, and which ones you can break.",
  body: `<h3>An annotation is a claim the compiler checks</h3>
<p>
  In JavaScript a variable can hold anything, and something different on
  every line. Nothing stops a counter from becoming a string halfway
  through a function; you find out when a later line gets
  <code>"zero1"</code>.
</p>
<p>
  TypeScript lets you write down what a box is for. After the name you
  put a colon and a <b>type</b>, and that is an <b>annotation</b>:
</p>
<pre><code>let count: number = 0;
count = count + 1;     <span class="c">// fine: number + number is a number</span>
count = "zero";        <span class="c">// error</span></code></pre>
<pre><code>error TS2322: Type 'string' is not assignable to type 'number'.</code></pre>
<p>
  Read the annotation as a claim: "every value this variable ever holds
  is a number". The compiler then checks the claim in two directions. It
  checks every value that goes <em>in</em> (the starting value and every
  later assignment), and it checks every use that comes <em>out</em>
  (you may call <code>count.toFixed(2)</code> because numbers have that
  method, but not <code>count.toUpperCase()</code>).
</p>
<p>
  As the previous chapter showed, <code>tsc</code> then writes out plain
  JavaScript with every type removed: the line above becomes
  <code>let count = 0;</code>. Types are <b>erased</b>. They cost nothing
  at run time, and they also <em>do</em> nothing at run time. That
  sentence explains every trap in this chapter: a type is a promise
  checked while compiling, and once the code runs, nobody is checking.
</p>

<h4>Inference: when you do not need to annotate</h4>
<p>
  Most of the time you do not have to write the type at all. When a
  variable starts with a value, the compiler works out the type from
  that value. This is <b>inference</b>:
</p>
<pre><code>let count = 0;         <span class="c">// inferred: let count: number</span>
count = "zero";        <span class="c">// the same TS2322 error as before</span></code></pre>
<p>
  The check is exactly as strict; only the author of the type changed.
  An editor shows <code>let count: number</code> when you hover. Inference
  also works from what a function returns (the next chapter) and from
  where a value is used, such as a callback's parameters.
</p>
<p>
  So when should you annotate? Four situations cover nearly every case:
</p>
<ul>
  <li><b>Function parameters.</b> A parameter has no starting value to
  infer from. Under <code>strict</code> an unannotated parameter is an
  error: <code>Parameter 'x' implicitly has an 'any' type.</code> (code
  TS7006).</li>
  <li><b>A variable declared before its value is known.</b>
  <code>let status: string;</code> followed by an <code>if</code> that
  assigns it on both branches.</li>
  <li><b>When inference picks the wrong width.</b> If an id may later
  hold a string, write <code>let id: string | number = 1</code>, or the
  compiler will lock it to <code>number</code>.</li>
  <li><b>At boundaries.</b> Exported functions and anything another file
  depends on. The annotation documents intent and puts the error where
  the mistake was made, not where the value was later used.</li>
</ul>
<p>
  A short rule: <b>annotate the edges, infer the middle</b>. Writing
  <code>const name: string = "Ana"</code> adds noise and, as the section
  on literal types will show, it can even throw away information the
  compiler had.
</p>

<h3>The primitive types</h3>
<p>
  JavaScript has seven kinds of primitive value, and each one has a
  type of the same name, written in lower case. The last column is what
  the JavaScript <code>typeof</code> operator says about the same value
  at run time, which matters later when you check values by hand.
</p>
<table>
  <tr><th>Type</th><th>Example values</th><th><code>typeof</code> at run time</th></tr>
  <tr><td><code>string</code></td><td><code>"hi"</code>, <code>'x'</code>, template strings</td><td><code>"string"</code></td></tr>
  <tr><td><code>number</code></td><td><code>42</code>, <code>3.14</code>, <code>-0</code>, <code>NaN</code>, <code>Infinity</code></td><td><code>"number"</code></td></tr>
  <tr><td><code>boolean</code></td><td><code>true</code>, <code>false</code></td><td><code>"boolean"</code></td></tr>
  <tr><td><code>bigint</code></td><td><code>10n</code>, <code>2n ** 64n</code></td><td><code>"bigint"</code></td></tr>
  <tr><td><code>symbol</code></td><td><code>Symbol("id")</code></td><td><code>"symbol"</code></td></tr>
  <tr><td><code>null</code></td><td><code>null</code></td><td><code>"object"</code>, a historic quirk</td></tr>
  <tr><td><code>undefined</code></td><td><code>undefined</code></td><td><code>"undefined"</code></td></tr>
</table>
<p>
  Three details are worth knowing from day one.
</p>
<p>
  <b>There is one number type.</b> TypeScript has no
  <code>int</code> or <code>float</code>, because JavaScript has none:
  every number is a 64-bit floating point value. <code>NaN</code> has
  type <code>number</code> too, so the type system cannot tell you that
  a division went wrong. Only <code>bigint</code> is separate, and the
  compiler refuses to mix the two, just as the engine would throw a
  <code>TypeError</code>:
</p>
<pre><code>const big = 1n + 1;</code></pre>
<pre><code>error TS2365: Operator '+' cannot be applied to types '1n' and '1'.</code></pre>
<p>
  <b>Lower case, always.</b> <code>String</code> with a capital describes
  the wrapper <em>object</em> made by <code>new String("x")</code>, which
  almost nobody wants. Write <code>string</code>.
</p>
<p>
  <b>Two pieces of notation arrive early.</b> <code>A | B</code>, read
  "A or B", is a value of either type (the chapter on union types tells
  its full story). <code>type User = { ... }</code> gives a type a name
  (the chapter on interfaces and type aliases covers it).
</p>

<h3>Arrays and tuples</h3>
<p>
  An array type is the element type followed by brackets:
  <code>string[]</code> is an array whose every element is a string.
  <code>Array&lt;string&gt;</code> is another spelling of the same type,
  and the two are interchangeable. When you write an array literal, the
  compiler infers the element type by collecting the types of everything
  in it:
</p>
<pre><code>const ids = [1, 2, 3];              <span class="c">// number[]</span>
const mixed = [1, "a", true];       <span class="c">// (string | number | boolean)[]</span></code></pre>
<p>
  Notice what it does <em>not</em> infer for <code>mixed</code>: which
  type sits at which position. An array type says nothing about length or
  order.
</p>
<p>
  That has a consequence people trip over. Reading an element by index
  gives you the element type, with no allowance for the index being past
  the end:
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output (the compiler accepts this file under strict)</p>
  <pre><code>const names: string[] = [];
console.log("start");
const first = names[0];        <span class="c">// type: string</span>
console.log(first.toUpperCase());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>nothing: tsc refuses to compile it</code></li>
    <li data-choice="b"><code>start, then an empty line</code></li>
    <li data-choice="c"><code>start, then TypeError: Cannot read properties of undefined</code></li>
    <li data-choice="d"><code>start, then UNDEFINED</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>names[0]</code> has type <code>string</code>, so the compiler
      allows <code>.toUpperCase()</code>. At run time the array is empty,
      the read gives <code>undefined</code>, and the method call throws.
      The type promised a string at every index, which an empty array
      cannot keep.
    </p>
  </div>
</div>

<p>
  This is a deliberate trade: otherwise every loop body would need a
  check for a value that is obviously there. The option
  <code>noUncheckedIndexedAccess</code> makes the other choice. With it
  on, <code>first</code> is <code>string | undefined</code> and the last
  line is rejected with <code>'first' is possibly 'undefined'.</code> It
  is not part of <code>strict</code>, so you turn it on separately.
</p>

<h4>Tuples: when position matters</h4>
<p>
  Sometimes an array is really a small record where the position carries
  the meaning: a name and an age, a key and a value, an x and a y. A
  <b>tuple type</b> lists the type of each position:
</p>
<pre><code>const pair: [string, number] = ["Ana", 31];
pair[0].toUpperCase();     <span class="c">// pair[0] is a string</span>
pair[1].toFixed(1);        <span class="c">// pair[1] is a number</span>
const third = pair[2];     <span class="c">// error</span></code></pre>
<pre><code>error TS2493: Tuple type '[string, number]' of length '2' has no element at index '2'.</code></pre>
<p>
  You meet tuples without asking: <code>Object.entries</code> returns
  <code>[string, value]</code> pairs, and React's <code>useState</code>
  returns a value and a setter as a two-element tuple. A trailing element
  can be optional, <code>[string, number?]</code>, allowing length 1 or
  2, and positions can carry labels, <code>[name: string, age: number]</code>,
  which only show up in editor hints.
</p>
<p>
  One thing to notice: inference never produces a tuple from a plain
  literal. <code>const p = ["Ana", 31]</code> is inferred as
  <code>(string | number)[]</code>, because the compiler cannot know you
  meant a fixed shape. You get a tuple by annotating it, or with
  <code>as const</code>, which comes later in this chapter.
</p>
<p>
  A tuple is still an array when the code runs. That leaves a gap in the
  promise:
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output (this compiles without errors)</p>
  <pre><code>const pair: [string, number] = ["Ana", 31];
pair.push(99);
console.log(pair.length);
console.log(pair.join(","));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>2, then Ana,31</code></li>
    <li data-choice="b"><code>3, then Ana,31,99</code></li>
    <li data-choice="c"><code>TypeError: cannot add to a tuple</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The tuple type removes indexing past the end but keeps the array
      methods, and <code>push</code> on this tuple accepts any
      <code>string | number</code>. So the compiler is silent, and at run
      time it is an ordinary array that grows to three elements. The type
      still says length 2. The fix is a <code>readonly</code> tuple, just
      below, which removes <code>push</code> altogether.
    </p>
  </div>
</div>

<p>
  Since types are erased, data arriving from outside your program (a
  network response, a file, a form) has never been checked by anything.
  If you need it to be a <code>[string, number]</code>, you have to check
  by hand, with the run-time tools from the table of primitives. This is
  the JavaScript a tuple type stands for:
</p>
<div class="try">
  <pre><code>function isNameAge(value) {
  return (
    Array.isArray(value) &amp;&amp;
    value.length === 2 &amp;&amp;
    typeof value[0] === "string" &amp;&amp;
    typeof value[1] === "number"
  );
}

console.log(isNameAge(["Ana", 31]));        <span class="c">// true</span>
console.log(isNameAge(["Ana", "31"]));      <span class="c">// false: the age is a string</span>
console.log(isNameAge(["Ana", 31, 99]));    <span class="c">// false: too long</span>
console.log(isNameAge({ 0: "Ana", 1: 31, length: 2 }));  <span class="c">// false: not an array</span></code></pre>
</div>
<p class="sub">
  Each clause checks one part of the promise. The first exercise
  generalises this to any tuple, optional elements included.
</p>

<h4>readonly arrays and tuples</h4>
<p>
  Put <code>readonly</code> in front of an array or tuple type and the
  compiler removes every way of changing it: <code>push</code>,
  <code>pop</code>, <code>splice</code>, <code>sort</code> and assignment
  to an index.
</p>
<pre><code>const ro: readonly number[] = [1, 2];
ro.push(3);      <span class="c">// error</span>
ro[0] = 5;       <span class="c">// error</span></code></pre>
<pre><code>error TS2339: Property 'push' does not exist on type 'readonly number[]'.
error TS2542: Index signature in type 'readonly number[]' only permits reading.</code></pre>
<p>
  <code>ReadonlyArray&lt;number&gt;</code> is the long spelling, and a
  tuple can be <code>readonly [string, number]</code>. Methods that
  return a new array, such as <code>map</code>, <code>filter</code> and
  <code>slice</code>, are all still there.
</p>
<p>
  The best place for <code>readonly</code> is a parameter type.
  <code>function total(prices: readonly number[])</code> is a promise to
  every caller that <code>total</code> will not reorder or empty their
  array, and the compiler holds the function to it. Callers can pass an
  ordinary mutable array. The reverse direction is refused:
</p>
<pre><code>const arr: number[] = [1, 2];
const ra: readonly number[] = arr;   <span class="c">// fine: a read-only view of a mutable array</span>
const back: number[] = ra;           <span class="c">// error</span></code></pre>
<pre><code>error TS4104: The type 'readonly number[]' is 'readonly' and cannot be assigned to the mutable type 'number[]'.</code></pre>
<p>
  A read-only window onto a mutable array breaks nobody's promise; a
  mutable window onto a read-only array would let anyone break it. And
  remember erasure: at run time the array is as mutable as any other. To
  make the engine itself refuse changes, use <code>Object.freeze</code>,
  whose result the compiler also types as read-only.
</p>

<h3>Object types and optional properties</h3>
<p>
  An object type lists property names and their types between braces,
  separated by semicolons or commas:
</p>
<pre><code>let user: { name: string; age: number };

user = { name: "Ana", age: 31 };     <span class="c">// fine</span>
user = { name: "Ana", age: "31" };   <span class="c">// error: age must be a number</span>
user = { name: "Ana" };              <span class="c">// error: age is missing</span></code></pre>
<p>
  Writing the same braces everywhere gets old, so you usually name the
  shape once, <code>type User = { name: string; age: number }</code>,
  and write <code>User</code> after that. The chapter on interfaces and
  type aliases is about that naming step and its alternatives.
</p>

<h4>Optional properties</h4>
<p>
  A question mark after the name makes a property <b>optional</b>: an
  object may leave it out.
</p>
<pre><code>type Profile = { name: string; nick?: string };

const a: Profile = { name: "Ana" };                 <span class="c">// fine: nick left out</span>
const b: Profile = { name: "Raj", nick: "rj" };     <span class="c">// fine</span>

function nickLength(p: Profile) {
  return p.nick.length;      <span class="c">// error</span>
}</code></pre>
<pre><code>error TS18048: 'p.nick' is possibly 'undefined'.</code></pre>
<p>
  Leaving a property out means reading it gives <code>undefined</code>,
  so the type of <code>p.nick</code> is <code>string | undefined</code>,
  and the compiler will not let you call a string method until you have
  dealt with the missing case. The JavaScript operators you already know
  are the usual fix: <code>p.nick?.length ?? 0</code>.
</p>
<p>
  An optional property is not quite the same as a property whose type
  includes <code>undefined</code>:
</p>
<pre><code>type A = { name: string; nick: string | undefined };
const a: A = { name: "x" };   <span class="c">// error</span></code></pre>
<pre><code>error TS2741: Property 'nick' is missing in type '{ name: string; }' but required in type 'A'.</code></pre>
<p>
  With <code>nick: string | undefined</code> the key must be written,
  even if its value is <code>undefined</code>. Use <code>?</code> when
  callers may reasonably leave a field out. Use the explicit form when you
  want every caller to make a decision, so nobody forgets the field by
  accident.
</p>

<h4>readonly properties</h4>
<p>
  <code>readonly</code> also works on a single property:
  <code>{ readonly id: number }</code>. Assigning to it is
  <code>Cannot assign to 'id' because it is a read-only property.</code>
  It is <b>shallow</b>. With <code>readonly tags: string[]</code> you
  cannot replace the array, but <code>post.tags.push("ts")</code> still
  compiles, because the array itself is an ordinary
  <code>string[]</code>. Write <code>readonly tags: readonly string[]</code>
  when you mean both.
</p>
<p>
  One more rule shapes how object types behave: TypeScript compares
  objects by their <b>shape</b>, not by a name. A value fits
  <code>{ name: string }</code> if it has a <code>name</code> that is a
  string, whatever else it has and wherever it came from. That is
  called structural typing, and it has one surprising exception, which
  is the last section before the interview questions.
</p>

<h3>null and undefined under strictNullChecks</h3>
<p>
  For its first years, TypeScript treated <code>null</code> and
  <code>undefined</code> as members of <em>every</em> type. A
  <code>string</code> could always be <code>null</code>. You can still see
  that world by switching the option <code>strictNullChecks</code> off.
  This file then compiles without a single error:
</p>
<pre><code>let x: string = null;
function f(s: string) { return s.length; }
f(null);                       <span class="c">// compiles, then throws at run time</span></code></pre>
<p>
  The most common crash in JavaScript, reading a property of
  <code>null</code> or <code>undefined</code>, was invisible to the
  checker. <code>strictNullChecks</code>, which <code>strict</code> turns
  on, changes the rule. <code>null</code> and <code>undefined</code>
  become types of their own, each with exactly one value, and a variable
  can only hold them if its type says so:
</p>
<pre><code>function shout(maybe: string | null) {
  return maybe.toUpperCase();       <span class="c">// error</span>
}</code></pre>
<pre><code>error TS18047: 'maybe' is possibly 'null'.</code></pre>
<p>
  Now the compiler makes you handle the empty case before you use the
  value. There are four ways, and you know three of them from JavaScript:
</p>
<pre><code>function shout(maybe: string | null): string {
  if (maybe !== null) return maybe.toUpperCase();   <span class="c">// 1. check: inside, maybe is a string</span>
  return "";
}

const len = maybe?.length ?? 0;      <span class="c">// 2 and 3. optional chaining and a default</span>
const sure = maybe!.length;          <span class="c">// 4. the ! assertion: "trust me, it is not null"</span></code></pre>
<p>
  The first way is <b>narrowing</b>: inside the <code>if</code>, the
  compiler knows the value is just a <code>string</code> (the
  intermediate chapter on narrowing is all about this). The fourth way
  checks nothing. It tells the compiler to
  drop <code>null</code> and <code>undefined</code> from the type, and if
  you are wrong the program crashes exactly as before. It is a type
  assertion, and a later section explains why assertions deserve
  suspicion.
</p>

<h4>Which one, null or undefined?</h4>
<p>
  The built-in types follow a rough convention. <code>undefined</code>
  means "not there": a missing property or argument, or
  <code>Array.prototype.find</code> with no match, typed as returning
  <code>T | undefined</code>. <code>null</code> means "deliberately
  empty": <code>document.querySelector</code> with no match, a failed
  regular expression <code>match</code>, and JSON, which has
  <code>null</code> but no <code>undefined</code>. The check
  <code>value == null</code> (two equals signs) matches both.
</p>

<h3>any, unknown and never</h3>
<p>
  Three types do not describe a kind of value the way
  <code>string</code> does. They describe the edges of the type system,
  and the clearest way to see them is to think of a type as a
  <b>set of values</b>. <code>string</code> is the set of all strings.
  <code>"go"</code> (a literal type, coming up shortly) is a set with one
  string in it. Assigning a value of type A to a variable of type B is
  allowed when set A fits inside set B.
</p>

<figure>
  <svg viewBox="0 0 680 440" class="dg" role="img" aria-label="Types drawn as sets: unknown is the outer set holding every value; string, number, boolean, null, undefined and objects sit inside it; literal types sit inside string and number; never is the empty set; any sits outside with dashed arrows both ways, meaning checks are switched off">
    <g class="rough">
      <rect class="box" x="20" y="20" width="440" height="400" rx="14" />
      <rect class="boxg" x="40" y="60" width="190" height="130" rx="10" />
      <rect class="boxg" x="250" y="60" width="190" height="130" rx="10" />
      <rect class="boxy" x="58" y="110" width="70" height="34" rx="6" />
      <rect class="boxy" x="142" y="110" width="70" height="34" rx="6" />
      <rect class="boxy" x="268" y="110" width="70" height="34" rx="6" />
      <rect class="boxy" x="352" y="110" width="70" height="34" rx="6" />
      <rect class="boxg" x="40" y="210" width="190" height="80" rx="10" />
      <rect class="boxg" x="250" y="210" width="90" height="80" rx="10" />
      <rect class="boxg" x="350" y="210" width="90" height="80" rx="10" />
      <rect class="boxg" x="40" y="310" width="400" height="56" rx="10" />
      <rect class="boxr" x="500" y="150" width="160" height="96" rx="10" />
      <circle class="box" cx="60" cy="392" r="7" />
    </g>
    <text class="lbl" x="240" y="44" text-anchor="middle">unknown: every value</text>
    <text class="lbl" x="135" y="90" text-anchor="middle">string</text>
    <text class="lbl" x="345" y="90" text-anchor="middle">number</text>
    <text class="sm" x="93" y="132" text-anchor="middle">"go"</text>
    <text class="sm" x="177" y="132" text-anchor="middle">"stop"</text>
    <text class="sm" x="303" y="132" text-anchor="middle">42</text>
    <text class="sm" x="387" y="132" text-anchor="middle">0</text>
    <text class="sm" x="135" y="176" text-anchor="middle">literal types sit inside</text>
    <text class="lbl" x="135" y="240" text-anchor="middle">boolean</text>
    <text class="sm" x="135" y="268" text-anchor="middle">true | false</text>
    <text class="lbl" x="295" y="256" text-anchor="middle">null</text>
    <text class="lbl" x="395" y="256" text-anchor="middle">undefined</text>
    <text class="lbl" x="240" y="343" text-anchor="middle">objects, arrays, functions, bigint, symbol</text>
    <text class="sm" x="76" y="396">never: the empty set, inside every set</text>
    <text class="lbl rd" x="580" y="186" text-anchor="middle">any</text>
    <text class="sm" x="580" y="210" text-anchor="middle">not a set at all:</text>
    <text class="sm" x="580" y="228" text-anchor="middle">checking switched off</text>
    <line class="lnr dash" x1="498" y1="176" x2="464" y2="176" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="464" y1="222" x2="498" y2="222" marker-end="url(#arrow)" />
    <text class="sm rd" x="580" y="278" text-anchor="middle">assigns to and from</text>
    <text class="sm rd" x="580" y="296" text-anchor="middle">everything, unchecked</text>
  </svg>
  <figcaption>A value fits a type when it sits inside that type's set. unknown contains everything, never contains nothing, and any is outside the picture: it agrees with every type in both directions.</figcaption>
</figure>

<h4>any: checking switched off</h4>
<p>
  <code>any</code> is not a set. It is an instruction to stop checking.
  Anything can be assigned to an <code>any</code>, an <code>any</code> can
  be assigned to anything (except <code>never</code>), and any property
  or method can be used on it. Worse, it spreads: reading a property of an
  <code>any</code> gives another <code>any</code>, so one unchecked value
  quietly turns off checking for everything computed from it.
</p>
<p>
  Where does <code>any</code> come from if you never write it?
  <code>JSON.parse</code> returns it, and unannotated parameters are
  <code>any</code> when <code>noImplicitAny</code> (part of
  <code>strict</code>) is off. So it leaks in where data arrives:
</p>

<div class="predict" data-answer="d" data-lang="ts">
  <p class="predict__ask">Predict the output (no compiler errors)</p>
  <pre><code>const data = JSON.parse('{"price": "10"}');   <span class="c">// data: any</span>
const total: number = data.price * 2 + data.price;
console.log(total, typeof total);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>30 number</code></li>
    <li data-choice="b"><code>NaN number</code></li>
    <li data-choice="c"><code>2010 number</code></li>
    <li data-choice="d"><code>2010 string</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The price arrived as the string <code>"10"</code>. <code>"10" * 2</code>
      converts to the number <code>20</code>, then <code>20 + "10"</code>
      joins strings and gives <code>"2010"</code>. The annotation
      <code>total: number</code> was accepted because the right-hand side
      was <code>any</code>, and erasure means nothing checks it at run time.
      A variable typed <code>number</code> now holds a string.
    </p>
  </div>
</div>

<h4>unknown: the honest "I do not know"</h4>
<p>
  <code>unknown</code> is the set of every value, the outer box in the
  figure. Anything can go in, exactly like <code>any</code>. The
  difference is on the way out: you may not use an <code>unknown</code>
  value for anything until you have checked what it is.
</p>
<pre><code>let v: unknown = "hi";
v.toUpperCase();          <span class="c">// error TS18046: 'v' is of type 'unknown'.</span>
const s: string = v;      <span class="c">// error TS2322: Type 'unknown' is not assignable to type 'string'.</span></code></pre>
<p>
  A check with <code>typeof</code>, <code>Array.isArray</code> or similar
  narrows it, the same way the <code>null</code> check did. This is how
  you write a function that safely accepts anything:
</p>
<div class="try" data-lang="ts">
  <pre><code>function describe(value: unknown): string {
  if (typeof value === "string") return "text of length " + value.length;
  if (typeof value === "number") return "the number " + value.toFixed(1);
  if (Array.isArray(value)) return "an array of " + value.length;
  if (value === null) return "null";
  return "something else: " + typeof value;
}

console.log(describe("hello"));
console.log(describe(3));
console.log(describe([1, 2, 3]));
console.log(describe(null));
console.log(describe({ a: 1 }));</code></pre>
</div>
<p class="sub">
  Inside each <code>if</code> the compiler knows the narrower type, so
  <code>value.length</code> and <code>value.toFixed</code> are allowed
  there and nowhere else.
</p>
<p>
  The rule of thumb: when you do not know a type, write
  <code>unknown</code>, not <code>any</code>. One makes you prove what the
  value is; the other lets you skip the proof and pay later.
</p>

<h4>never: the type with no values</h4>
<p>
  <code>never</code> is the empty set. No value has type
  <code>never</code>, so a <code>never</code> shows up where the compiler
  can prove that no value will ever arrive. A function that always throws
  never returns a value, so its return type is <code>never</code>:
</p>
<pre><code>function fail(message: string): never {
  throw new Error(message);
}</code></pre>
<p>
  The everyday use is an <b>exhaustiveness check</b>. After you have
  handled every possible case, the value left over has type
  <code>never</code>. If someone later adds a case and forgets to handle
  it, the leftover is no longer empty, and the assignment fails:
</p>
<pre><code>function area(kind: "circle" | "square" | "triangle", size: number): number {
  if (kind === "circle") return Math.PI * size * size;
  if (kind === "square") return size * size;
  const unhandled: never = kind;      <span class="c">// error: "triangle" was not handled</span>
  throw new Error("unknown shape: " + unhandled);
}</code></pre>
<pre><code>error TS2322: Type '"triangle"' is not assignable to type 'never'.</code></pre>
<p>
  The empty set fits inside every set, so <code>never</code> can be
  assigned to any type, while nothing else, not even <code>any</code>,
  can be assigned to <code>never</code>.
</p>
<table>
  <tr><th></th><th><code>any</code></th><th><code>unknown</code></th><th><code>never</code></th></tr>
  <tr><td>Which values?</td><td>all, unchecked</td><td>all</td><td>none</td></tr>
  <tr><td>Can anything be assigned to it?</td><td>yes</td><td>yes</td><td>no, only <code>never</code></td></tr>
  <tr><td>Can it be assigned to <code>string</code>?</td><td>yes</td><td>no, check first</td><td>yes</td></tr>
  <tr><td>Can you read <code>.length</code> on it?</td><td>yes, unchecked</td><td>no, check first</td><td>yes, but the code cannot run</td></tr>
  <tr><td>Use it for</td><td>an emergency exit, sparingly</td><td>values you have not checked yet</td><td>"this cannot happen"</td></tr>
</table>

<h3>Literal types and widening</h3>
<p>
  The figure showed small sets inside <code>string</code>, such as
  <code>"go"</code>. Those are <b>literal types</b>: a type whose only
  value is one particular string, number or boolean. On their own they
  look useless. Joined with <code>|</code> they are one of the most useful
  things in the language:
</p>
<pre><code>let dir: "left" | "right" = "left";
dir = "up";      <span class="c">// error</span></code></pre>
<pre><code>error TS2322: Type '"up"' is not assignable to type '"left" | "right"'.</code></pre>
<p>
  The full story of literal unions, and how they compare with enums, is
  the chapter on enums and literal types. What belongs here is a question
  every beginner hits: when the compiler infers a type, does it pick the
  literal type or the wide one? Compare:
</p>
<pre><code>const a = "go";       <span class="c">// const a: "go"</span>
let b = "go";         <span class="c">// let b: string</span></code></pre>
<p>
  The reasoning is about the future. A <code>const</code> is
  <code>"go"</code> forever, so the narrowest type is exactly right. A
  <code>let</code> exists to be reassigned, and typed as
  <code>"go"</code> it could never hold anything else. So for a
  <code>let</code> the compiler
  <b>widens</b> the literal to its family: <code>"go"</code> to
  <code>string</code>, <code>42</code> to <code>number</code>,
  <code>true</code> to <code>boolean</code>, <code>10n</code> to
  <code>bigint</code>.
</p>
<p>
  The same argument applies inside objects and arrays, because their
  contents can be changed even when the variable is a <code>const</code>.
  <code>const settings = { mode: "dark" }</code> gives
  <code>{ mode: string }</code>, since <code>settings.mode = "light"</code>
  is legal JavaScript. Object properties and array elements widen, always,
  unless you ask otherwise.
</p>
<p>
  Asking otherwise is <code>as const</code>. Written after a literal, it
  says "this value will never change", and the compiler infers the
  narrowest type it can at every level: every property and element keeps
  its literal type, every property becomes <code>readonly</code>, and an
  array becomes a readonly tuple.
</p>

<h4>Dry run: what each declaration is inferred as</h4>
<p>
  Each row is a separate declaration, checked with <code>tsc</code> under
  <code>strict</code>. Work out the type yourself before reading the last
  column.
</p>
<table>
  <tr><th>Declaration</th><th>Rule that decides</th><th>Inferred type</th></tr>
  <tr><td><code>const a = "go"</code></td><td>const primitive: keeps the literal</td><td><code>"go"</code></td></tr>
  <tr><td><code>let b = "go"</code></td><td>let: widens to the family</td><td><code>string</code></td></tr>
  <tr><td><code>const n = 42</code></td><td>const primitive</td><td><code>42</code></td></tr>
  <tr><td><code>let c = a</code></td><td>let: a's literal widens when copied into a let</td><td><code>string</code></td></tr>
  <tr><td><code>const g: "go" = "go"; let h = g</code></td><td>an annotated literal does not widen</td><td><code>"go"</code></td></tr>
  <tr><td><code>const o = { mode: "go" }</code></td><td>properties are mutable, so they widen</td><td><code>{ mode: string }</code></td></tr>
  <tr><td><code>const oc = { mode: "go" } as const</code></td><td><code>as const</code>: literals, all readonly</td><td><code>{ readonly mode: "go" }</code></td></tr>
  <tr><td><code>const arr = ["go", 1]</code></td><td>elements widen, then are joined with <code>|</code></td><td><code>(string | number)[]</code></td></tr>
  <tr><td><code>const t = ["go", 1] as const</code></td><td><code>as const</code> on an array makes a readonly tuple</td><td><code>readonly ["go", 1]</code></td></tr>
</table>
<p class="sub">
  Rows 4 and 5 are the subtle pair. A literal the compiler inferred on its
  own may widen later, so copying <code>a</code> into a <code>let</code>
  gives <code>string</code>. A literal type you wrote yourself is a
  decision, so it stays. The second exercise turns this table into code.
</p>

<h4>The bug widening causes</h4>
<p>
  Widening bites when a value travels from a variable into something that
  wants a literal type:
</p>
<pre><code>function setMode(m: "light" | "dark") {}

const settings = { mode: "dark" };
setMode(settings.mode);     <span class="c">// error</span></code></pre>
<pre><code>error TS2345: Argument of type 'string' is not assignable to parameter of type '"light" | "dark"'.</code></pre>
<p>
  <code>settings.mode</code> was widened to <code>string</code>, and the
  compiler is right to refuse: another line could set
  <code>settings.mode = "dim"</code> first. Three fixes:
</p>
<ul>
  <li><code>const settings = { mode: "dark" } as const;</code> if the
  object should never change.</li>
  <li><code>const settings: { mode: "light" | "dark" } = { mode: "dark" };</code>
  if it may change, but only between allowed values.</li>
  <li>Pass the literal directly, <code>setMode("dark")</code>, if the
  object was not needed at all.</li>
</ul>
<p>
  Like every type, <code>as const</code> is erased. It makes the
  <em>compiler</em> refuse changes. It does not freeze anything:
</p>
<div class="try" data-lang="ts">
  <pre><code>const typedOnly = { mode: "dark" } as const;
const frozen = Object.freeze({ mode: "dark" });

<span class="c">// Without "as any", both writes below are compile errors.</span>
<span class="c">// The cast switches checking off so we can watch what runs.</span>
try { (typedOnly as any).mode = "light"; } catch (e) { console.log("typedOnly refused:", (e as Error).message); }
try { (frozen as any).mode = "light"; } catch (e) { console.log("frozen refused:", (e as Error).message); }

console.log(typedOnly.mode, frozen.mode);</code></pre>
</div>
<p class="sub">
  <code>typedOnly</code> changed without complaint: at run time it is an
  ordinary object. <code>frozen</code> refused, because the engine
  enforces <code>Object.freeze</code>, and in strict code writing to a
  frozen property throws.
</p>

<h3>Type assertions, and why they are dangerous</h3>
<p>
  A <b>type assertion</b> tells the compiler to treat a value as a
  different type: <code>value as User</code>. There is also an older
  spelling, <code>&lt;User&gt;value</code>, which cannot be used in
  <code>.tsx</code> files because it looks like JSX. An assertion does
  not check, convert or change anything. It changes only what the
  compiler <em>believes</em>, and after erasure it disappears entirely:
  <code>value as User</code> compiles to <code>value</code>.
</p>
<p>
  The compiler does keep one guard. It allows an assertion only when one
  type could plausibly be the other, which means either one is assignable
  to the other. Asserting a string into a number is refused:
</p>
<pre><code>const n = "42" as number;</code></pre>
<pre><code>error TS2352: Conversion of type 'string' to type 'number' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.</code></pre>
<p>
  The message also tells you how to get past the guard: go through
  <code>unknown</code>, which overlaps with everything. That is the
  <b>double assertion</b>, and it compiles whatever the two types are:
</p>

<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const n = "42" as unknown as number;
console.log(n + 1, typeof n);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>421 string</code></li>
    <li data-choice="b"><code>43 number</code></li>
    <li data-choice="c"><code>NaN number</code></li>
    <li data-choice="d"><code>TypeError: "42" is not a number</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both <code>as</code> clauses vanish when the code is compiled, so
      <code>n</code> is still the string <code>"42"</code>. Adding
      <code>1</code> joins strings. The compiler believes <code>n</code>
      is a number and would happily let you call
      <code>n.toFixed(2)</code>, which throws. To convert, call
      <code>Number("42")</code>, which is real code that runs.
    </p>
  </div>
</div>

<p>
  The guard is weak. Asserting towards a type with more properties counts
  as overlapping, so this compiles:
</p>
<pre><code>type User = { name: string; age: number };

const u1 = {} as User;           <span class="c">// compiles: u1.age is a number, says the compiler</span>
const u2: User = {};             <span class="c">// error, as it should be</span></code></pre>
<pre><code>error TS2739: Type '{}' is missing the following properties from type 'User': name, age</code></pre>
<p>
  The second line is an <b>annotation</b>, which checks the value. The
  first is an <b>assertion</b>, which skips the check, so every later
  read of <code>u1.age</code> trusts a promise nobody verified. The common
  real version is <code>JSON.parse(text) as User</code>, which turns an
  <code>any</code> into a confident lie. The honest version parses into
  <code>unknown</code> and checks the shape (the intermediate chapter on
  run-time validation).
</p>
<p>
  The <code>!</code> after an expression, met in the
  <code>null</code> section, is an assertion too: <code>maybe!</code>
  means "<code>maybe</code> as the same type without
  <code>null</code> and <code>undefined</code>".
</p>

<h4>Annotation, assertion or satisfies</h4>
<p>
  There is a third tool that people often reach for an assertion to get:
  <code>satisfies</code>. It checks a value against a type, like an
  annotation, but the variable keeps the narrower type the compiler
  inferred:
</p>
<pre><code>const theme = { mode: "dark" } satisfies { mode: "light" | "dark" };
setMode(theme.mode);     <span class="c">// fine: theme.mode is still "dark"</span>

const typo = { mode: "dim" } satisfies { mode: "light" | "dark" };   <span class="c">// error</span></code></pre>
<pre><code>error TS2322: Type '"dim"' is not assignable to type '"light" | "dark"'.</code></pre>
<table>
  <tr><th></th><th>Annotation <code>const x: T = v</code></th><th>Assertion <code>v as T</code></th><th><code>v satisfies T</code></th></tr>
  <tr><td>Checks that <code>v</code> fits <code>T</code></td><td>yes</td><td>no, only that they overlap</td><td>yes</td></tr>
  <tr><td>Type of the result</td><td><code>T</code></td><td><code>T</code></td><td>what <code>v</code> was inferred as</td></tr>
  <tr><td>Catches a missing property</td><td>yes</td><td>no</td><td>yes</td></tr>
  <tr><td>Changes the value at run time</td><td>no</td><td>no</td><td>no</td></tr>
</table>
<p>
  So when is an assertion right? When you genuinely know more than the
  compiler: a value you checked in a way it cannot follow, or a DOM
  element whose type you know from your own markup (the chapter on the
  DOM and JSON). Treat each <code>as</code> like a comment saying
  "verified by hand", and make sure it is true.
</p>

<h3>Excess property checks</h3>
<p>
  Structural typing says a value fits a type if it has the required
  properties, and extra ones do no harm:
</p>
<pre><code>function greet(u: { name: string }) { return "hi " + u.name; }

const extra = { name: "Ana", admin: true };
greet(extra);                          <span class="c">// fine: has a name, admin is ignored</span>
greet({ name: "Ana", admin: true });   <span class="c">// error</span></code></pre>
<pre><code>error TS2353: Object literal may only specify known properties, and 'admin' does not exist in type '{ name: string; }'.</code></pre>
<p>
  Same value, same type, one error. The second argument is a
  <b>fresh object literal</b>: written right there, reachable by no other
  code. Think about what the extra
  property is for. Inside <code>greet</code>, the type says only
  <code>name</code> exists, so <code>admin</code> can never be read. No
  other variable holds this object. The property is unreachable from the
  moment it is written, which almost always means a mistake. The classic
  one is a typo on an optional property:
</p>
<pre><code>const user: { name: string; age?: number } = { name: "Ana", nmae: "x" };</code></pre>
<pre><code>error TS2353: Object literal may only specify known properties, and 'nmae' does not exist in type '{ name: string; age?: number | undefined; }'.</code></pre>
<p>
  Without this check, a misspelled optional property would compile
  silently and the real one would just be missing. <code>extra</code>,
  by contrast, lives in a variable other code can still read, so its
  extra property is assumed to be on purpose.
</p>
<p>
  The check runs wherever a fresh literal meets a known type: an
  annotated variable, a function argument, a <code>return</code> value, an
  element of an annotated array, and a <code>satisfies</code>. It does
  not run when the object comes from a variable, when the extra
  properties arrive through a spread (<code>{ ...base }</code>), or when
  you use an assertion, which skips checks as always.
</p>
<p>
  A related guard covers types whose properties are all optional, such as
  <code>{ a?: number; b?: string }</code>: a value must share at least one
  property with it, even from a variable, or you get
  <code>has no properties in common with type</code>. The intermediate
  chapter on structural typing returns to both rules.
</p>

<h4>Summary: what the compiler checks, and what runs</h4>
<table>
  <tr><th>Feature</th><th>Checked while compiling</th><th>At run time</th></tr>
  <tr><td><code>readonly</code>, <code>as const</code></td><td>no writes allowed</td><td>an ordinary mutable value</td></tr>
  <tr><td><code>Object.freeze</code></td><td>typed as read-only</td><td>writes refused (they throw in strict code)</td></tr>
  <tr><td>Tuple length</td><td>no index past the end</td><td><code>push</code> still grows it</td></tr>
  <tr><td><code>as T</code> and <code>!</code></td><td>the compiler believes you</td><td>no check, no conversion</td></tr>
  <tr><td><code>unknown</code></td><td>you must check before use</td><td>your checks are the only ones that run</td></tr>
  <tr><td><code>any</code></td><td>nothing</td><td>nothing</td></tr>
</table>

<h3>Interview questions</h3>
<p>
  These four separate people who use the syntax from people who know
  what it promises.
</p>

<h4>1. What is the difference between any, unknown and never?</h4>
<p>
  <b>Model answer.</b> "<code>unknown</code> is the type of every value,
  and you must narrow it with a check before using it, so it is safe.
  <code>any</code> also accepts every value, but it switches checking
  off: you can use it as anything and assign it anywhere, and that
  spreads to everything computed from it. <code>never</code> is the empty
  type: no value has it. It is the return type of a function that always
  throws and the leftover type in an exhaustiveness check. I write
  <code>unknown</code> for untrusted input and avoid <code>any</code>."
</p>
<p>
  <b>Follow-up: how does never catch a missing case?</b> "After an
  <code>if</code> chain or <code>switch</code> that handles every member
  of a union, the narrowed type of the value is <code>never</code>, so I
  assign it to a variable typed <code>never</code>. When someone adds a
  new member and forgets a branch, the leftover type is that member, the
  assignment fails, and the compiler points straight at the function that
  needs updating."
</p>

<h4>2. What does as do at run time?</h4>
<p>
  <b>Model answer.</b> "Nothing. An assertion only changes what the
  compiler believes, and it is erased with all other types. It does not
  convert or validate. The compiler allows it when the two types overlap,
  and <code>as unknown as T</code> gets past even that. So an assertion
  is a place where checking stops, and I use one only when I have proved
  the type some other way."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Candidates often say <code>"42" as number</code> converts the string,
  or that <code>JSON.parse(text) as User</code> validates the data.
  Neither happens: the first does not even compile, and with
  <code>as unknown as number</code> the value stays a string, so
  <code>n + 1</code> gives <code>"421"</code>. Conversion is
  <code>Number(x)</code>; validation is code that runs.
</div>
<p>
  <b>Follow-up: what would you use instead of JSON.parse(text) as User?</b>
  "Parse into <code>unknown</code>, then check the shape: that it is a
  non-null object, that <code>name</code> is a string and
  <code>age</code> a number. A small type guard does it, or a schema
  library that gives me the check and the type from one definition. Then
  bad data fails at the boundary with a clear error, instead of
  far away as <code>undefined</code>."
</p>

<h4>3. Why is let x = "a" a string but const x = "a" the type "a"?</h4>
<p>
  <b>Model answer.</b> "A <code>const</code> can never be reassigned, so
  the literal type is exactly right. A <code>let</code> is meant to
  change, so the compiler widens the literal to <code>string</code>,
  otherwise you could never assign anything else. Object properties and
  array elements widen too, because they are mutable even inside a
  <code>const</code>. <code>as const</code> or an annotation stops the
  widening."
</p>
<p>
  <b>Follow-up: why does setMode(settings.mode) fail when settings is
  { mode: "dark" }?</b> "<code>settings.mode</code> was widened to
  <code>string</code>, and the parameter wants
  <code>"light" | "dark"</code>. The compiler is right to refuse, since
  any code could reassign the property first. I fix it with
  <code>as const</code> if the object is fixed, or by annotating
  <code>settings</code> with the literal union if it may change."
</p>

<h4>4. Why did TypeScript not catch this extra property?</h4>
<pre><code>const input = { name: "Ana", admin: true };
saveUser(input);     <span class="c">// saveUser(u: { name: string })</span></code></pre>
<p>
  <b>Model answer.</b> "Types are structural: an object fits if it has
  the required properties, and extras are allowed. The excess property
  check is a special rule only for fresh object literals, where an
  unknown property can never be read and is almost always a typo. Here
  the object comes from a variable that other code can still use, so the
  check does not apply."
</p>
<p>
  <b>Follow-up: when does that matter?</b> "When the extra data must not
  go further, say if <code>saveUser</code> sends its argument to an API
  as it is. Types do not strip properties, so I build the object to send
  explicitly, <code>{ name: input.name }</code>, and only known fields
  leave."
</p>

<p><b>How to recognise a basic-types question in the wild:</b></p>
<ul>
  <li>A value typed <code>number</code> that turns out to be a string at run time: look for <code>any</code> or an <code>as</code> upstream.</li>
  <li><code>Argument of type 'string' is not assignable to parameter of type '"a" | "b"'</code>: widening; reach for <code>as const</code> or an annotation.</li>
  <li><code>is possibly 'null'</code> or <code>is possibly 'undefined'</code>: an optional property, a <code>find</code>, or a DOM lookup that needs a check.</li>
  <li>"It compiles but crashes" around <code>JSON.parse</code>, <code>as</code> or <code>!</code>: an assertion stood in for a check.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A type is a promise
  that the compiler checks before the code runs, and then it is erased.
  Annotations and <code>satisfies</code> check the promise;
  <code>as</code>, <code>!</code> and <code>any</code> skip the check.
  For data I have not verified, I use <code>unknown</code> and narrow
  it."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say what "types are erased" means, and name two features that only exist while compiling.</li>
    <li>Explain why <code>names[0]</code> is a <code>string</code> on an empty <code>string[]</code>, and what <code>noUncheckedIndexedAccess</code> changes.</li>
    <li>Write a tuple type with an optional element, and say why <code>push</code> on a tuple compiles.</li>
    <li>Explain why a <code>readonly number[]</code> accepts a <code>number[]</code> but not the other way round.</li>
    <li>Place <code>any</code>, <code>unknown</code> and <code>never</code> on the sets picture, and say which can be assigned to <code>string</code>.</li>
    <li>Predict the inferred type of a <code>const</code>, a <code>let</code>, an object literal and an <code>as const</code> literal.</li>
    <li>Say what an assertion checks, what it does not, and when <code>satisfies</code> is the better tool.</li>
    <li>Explain when the excess property check fires and why it skips objects held in variables.</li>
  </ul>
</div>`,
};
