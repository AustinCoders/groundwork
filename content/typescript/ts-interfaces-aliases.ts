import type { Chapter } from "../types";

export const tsInterfacesAliases: Chapter = {
  id: "ts-interfaces-aliases",
  num: "B4",
  title: "Interfaces & type aliases",
  short: "Interfaces & aliases",
  levels: ["beginner"],
  prerequisites: ["ts-setup-compiler", "ts-basic-types", "ts-functions", "objects-arrays-basics"],
  practice: [
    "ex-tsiface-shape-check",
    "ex-tsiface-merge-members",
    "ex-tsiface-extend-vs-intersect",
    "ex-tsiface-tally",
    "ex-tsiface-readonly-view",
  ],
  ready: true,
  subtitle: "Two ways to give a type a name, and the handful of places where the choice matters.",
  body: `<h3>Giving a shape a name</h3>
<p>
  By now you can write an object type inline. A function that takes a
  user can say exactly what a user looks like, right in its parameter
  list:
</p>
<pre><code>function greet(user: { name: string; email: string }): string {
  return "Hi " + user.name;
}

function sendWelcome(user: { name: string; email: string }): void {
  <span class="c">// ...</span>
}</code></pre>
<p>
  This works, and it stops working the moment the program grows. The
  same shape is now written twice. Add a third function and it is
  written three times. Add an <code>id</code> to users and you must find
  every copy, and the compiler cannot help you, because nothing says the
  copies were meant to be the same thing. Programs need a way to write a
  shape once, give it a name, and use the name everywhere.
</p>
<p>
  TypeScript has two ways to do that. An <b>interface</b> declares a
  named object type. A <b>type alias</b> gives a name to any type
  expression at all.
</p>
<pre><code><span class="c">// an interface: a named object shape</span>
interface User {
  name: string;
  email: string;
}

<span class="c">// a type alias: a name for a type expression (here, an object type)</span>
type Account = {
  name: string;
  email: string;
};

function greet(user: User): string {
  return "Hi " + user.name;
}</code></pre>
<p>
  Notice the punctuation. An interface is a declaration, like a function
  declaration, so it has a body in braces and no <code>=</code>. An alias
  is closer to a <code>const</code>: a name, an equals sign, and a type
  on the right. Members can be separated by semicolons, commas or plain
  line breaks; semicolons are the common style.
</p>
<p>
  Both live only in the type world. When <code>tsc</code> turns your
  file into JavaScript, every interface and every alias is deleted. No
  object called <code>User</code> exists at runtime, nothing checks
  incoming data against it, and <code>instanceof User</code> is a
  compile error because there is nothing to compare against. That single
  fact explains several surprises later in this chapter, so hold on to
  it: <b>these are descriptions for the compiler, not objects in your
  program</b>.
</p>
<p>
  One more thing about names. <code>User</code> and <code>Account</code>
  above describe the same shape, and TypeScript treats them as
  interchangeable: a <code>User</code> can be passed where an
  <code>Account</code> is expected. The compiler compares types by their
  members, not by their names. That rule, called structural typing, has
  a whole chapter of its own, <a href="/typescript/ts-structural-typing">Structural
  typing &amp; inference in depth</a>. For now it is enough to know that
  naming a shape is about reuse and readability. It does not create a
  new, separate kind of value.
</p>
<p>
  For a plain object shape like this one, the two forms are equivalent.
  Everything in the next four sections works the same in both. The
  differences come after that, and there are fewer of them than
  arguments online suggest.
</p>

<h3>Optional members</h3>
<p>
  Real objects often have members that are sometimes there. A question
  mark after the name marks a member as optional:
</p>
<pre><code>interface RequestOptions {
  url: string;
  retries?: number;     <span class="c">// may be left out</span>
  timeoutMs?: number;
}

const a: RequestOptions = { url: "/api" };              <span class="c">// fine</span>
const b: RequestOptions = { url: "/api", retries: 3 };  <span class="c">// fine</span></code></pre>
<p>
  Leave out a required member and the compiler names it:
</p>
<pre><code>interface User { name: string; email: string }
const u: User = { name: "ana" };

<span class="c">error TS2741: Property 'email' is missing in type '{ name: string; }'
but required in type 'User'.</span></code></pre>
<p>
  The price of <code>?</code> is paid when you read. If a member may be
  missing, reading it may give <code>undefined</code>, so with
  <code>strict</code> on, the type of <code>options.retries</code> is
  <code>number | undefined</code>, not <code>number</code>. The vertical
  bar reads "or"; <a href="/typescript/ts-union-intersection">Union &amp;
  intersection types</a> covers it properly. You cannot use that value as
  a plain number until you have dealt with the missing case:
</p>
<pre><code>function attempts(options: RequestOptions): number {
  const n: number = options.retries;
  return n + 1;
}

<span class="c">error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.</span></code></pre>
<p>
  The usual fix is a default, which is ordinary JavaScript:
  <code>const n = options.retries ?? 0;</code>. The compiler sees the
  <code>??</code> and knows the result is a <code>number</code>.
</p>

<h4>Missing is not the same as undefined</h4>
<p>
  At runtime there are two ways for a member to "not have a value". The
  key can be absent, or the key can be present holding
  <code>undefined</code>. Reading gives <code>undefined</code> either way,
  but other operations can tell them apart.
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface Opts {
  retries?: number;
}

const a: Opts = {};
const b: Opts = { retries: undefined };

console.log("retries" in a, "retries" in b, a.retries === b.retries);
console.log(Object.keys(a).length, Object.keys(b).length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>false false true / 0 0</code></li>
    <li data-choice="b"><code>true true true / 1 1</code></li>
    <li data-choice="c"><code>false true true / 0 1</code></li>
    <li data-choice="d"><code>false true false / 0 1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>a</code> has no <code>retries</code> key at all, so
      <code>in</code> says <code>false</code> and it has zero keys.
      <code>b</code> has the key, holding <code>undefined</code>, so
      <code>in</code> says <code>true</code> and <code>Object.keys</code>
      counts it. Reading either one gives <code>undefined</code>, so the
      comparison is <code>true</code>. The interface is gone at runtime
      and plays no part in any of this.
    </p>
  </div>
</div>
<p>
  By default TypeScript treats <code>retries?: number</code> as
  allowing both forms. That is usually what you want, but it matters
  when code copies or spreads objects: <code>{ ...defaults, ...b }</code>
  overwrites a default with <code>undefined</code>, because the key is
  present. A compiler option, <code>exactOptionalPropertyTypes</code>,
  makes <code>?</code> mean "may be absent" only. With it on, the
  second line above is rejected:
</p>
<pre><code><span class="c">error TS2375: Type '{ retries: undefined; }' is not assignable to type 'Opts'
with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the
types of the target's properties.</span></code></pre>
<p>
  It is not part of <code>strict</code>, so most projects do not have
  it. Know that it exists, and know that "optional" has two readings.
</p>

<h3>readonly members</h3>
<p>
  The <code>readonly</code> modifier marks a member that should not be
  reassigned after the object is created:
</p>
<pre><code>interface Point {
  readonly x: number;
  readonly y: number;
}

const p: Point = { x: 1, y: 2 };
p.x = 5;

<span class="c">error TS2540: Cannot assign to 'x' because it is a read-only property.</span></code></pre>
<p>
  That is the whole feature, and its limits matter more than the feature
  itself. There are three of them.
</p>
<p>
  <b>It is shallow.</b> <code>readonly</code> protects the member, not
  the value inside it. A <code>readonly tags: string[]</code> cannot be
  pointed at a new array, but <code>config.tags.push("x")</code>
  compiles, because <code>push</code> changes the array, not the member.
  To protect the array too, give it a read-only array type:
  <code>readonly tags: readonly string[]</code>. On a
  <code>readonly string[]</code>, the methods that change an array are
  simply missing:
</p>
<pre><code>const xs: readonly string[] = ["a"];
xs.push("b");

<span class="c">error TS2339: Property 'push' does not exist on type 'readonly string[]'.</span></code></pre>
<p>
  <b>It is erased.</b> Like the interface itself, <code>readonly</code>
  is deleted on compile. If you need an object that really cannot
  change at runtime, that is a job for <code>Object.freeze</code>, which
  is itself shallow.
</p>
<p>
  <b>It describes a view, not the object.</b> This is the one that
  surprises people. A <code>readonly</code> member says "you may not
  write through <em>this</em> type". It does not say the object can never
  change, and TypeScript allows a value with read-only members to be
  assigned to a type whose members are writable.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output (this code compiles with no errors)</p>
  <pre><code>interface Point {
  readonly x: number;
  readonly y: number;
}

const p: Point = { x: 1, y: 2 };
const loose: { x: number; y: number } = p;
loose.x = 99;

console.log(p.x);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1</code></li>
    <li data-choice="b"><code>99</code></li>
    <li data-choice="c"><code>TypeError: Cannot assign to read only property 'x'</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>p</code> and <code>loose</code> are two names for one object.
      The compiler accepts the assignment to <code>loose</code>, because
      TypeScript does not treat <code>readonly</code> as making a type
      incompatible with its writable twin. The write through
      <code>loose</code> changes the shared object, and reading through
      <code>p</code> sees it. Nothing throws, because nothing about
      <code>readonly</code> survives into the JavaScript.
    </p>
  </div>
</div>
<p>
  So read <code>readonly</code> as a promise the <em>holder</em> makes:
  "code that sees this object through this type will not write to it".
  That is still valuable. A function that takes a
  <code>readonly</code> parameter tells every caller, in a way the
  compiler checks inside the function, that it will not modify what it
  was given. When you need more, the
  <a href="/typescript/ts-utility-types">Utility types</a> chapter shows
  <code>Readonly&lt;T&gt;</code>, which marks every member of a type at
  once, and the "readonly view" exercise below builds a runtime version.
</p>

<h3>Index signatures and Record</h3>
<p>
  Some objects are not records with known members. They are
  dictionaries: any number of keys, unknown in advance, all holding the
  same kind of value. Word counts, a cache keyed by URL, settings keyed
  by user id. You cannot list the members, so you describe the
  <em>keys</em> instead, with an <b>index signature</b>:
</p>
<pre><code>interface WordCounts {
  [word: string]: number;
}

const counts: WordCounts = {};
counts["hello"] = 1;
counts.world = 2;           <span class="c">// dot access works too</span></code></pre>
<p>
  Read <code>[word: string]: number</code> as "any string key maps to a
  number". The name <code>word</code> is documentation only; you could
  write <code>key</code>. The key type can be <code>string</code>,
  <code>number</code>, <code>symbol</code> or a template pattern, and
  number keys are how array-like objects are described.
</p>
<p>
  Two rules follow from what the signature promises. First, every named
  member in the same type must fit it. If any string key gives a
  number, the key <code>"total"</code> is a string key too, so it must
  give a number:
</p>
<pre><code>interface Scores {
  [name: string]: number;
  total: string;
}

<span class="c">error TS2411: Property 'total' of type 'string' is not assignable to
'string' index type 'number'.</span></code></pre>
<p>
  Second, reading any key gives the value type, here
  <code>number</code>, even for a key that was never set. The signature
  claims every key is present, so <code>counts["nope"]</code> has type
  <code>number</code> while its runtime value is <code>undefined</code>.
  The option <code>noUncheckedIndexedAccess</code> changes reads through
  an index signature to <code>number | undefined</code>, which forces
  you to handle the missing case. Like
  <code>exactOptionalPropertyTypes</code>, it is not part of
  <code>strict</code>; many teams turn it on deliberately.
</p>

<h4>Record: the same idea, written as a type</h4>
<p>
  TypeScript ships a built-in type called <code>Record</code> that
  builds a dictionary type from two parts you pass in angle brackets: the
  key type and the value type. You have already seen angle brackets in
  <code>Array&lt;string&gt;</code>; they hand types to a type, the way
  parentheses hand values to a function. The
  <a href="/typescript/ts-generics">Generics</a> chapter shows how to write
  such types yourself.
</p>
<pre><code>type WordCounts = Record&lt;string, number&gt;;     <span class="c">// same as { [key: string]: number }</span>

type Plan = "free" | "pro";
const limits: Record&lt;Plan, number&gt; = { free: 1, pro: 10 };</code></pre>
<p>
  The second line shows what <code>Record</code> adds. When the key type
  is a fixed set of strings, here the two words <code>"free"</code> and
  <code>"pro"</code>, <code>Record</code> produces a type with exactly
  those members, all required. Forget one and the compiler notices:
</p>
<pre><code>const limits: Record&lt;"free" | "pro", number&gt; = { free: 1 };

<span class="c">error TS2741: Property 'pro' is missing in type '{ free: number; }' but
required in type 'Record&lt;"free" | "pro", number&gt;'.</span></code></pre>
<p>
  That makes <code>Record</code> with a fixed key set a good way to
  build lookup tables that must cover every case. Add
  <code>"team"</code> to <code>Plan</code> next month and every table
  keyed by it turns red until you fill in the new row.
</p>

<h4>A dictionary type does not make {} a safe dictionary</h4>
<p>
  Here the "types are erased" rule bites again. The type says "string
  keys to numbers". The runtime object is a plain <code>{}</code>,
  which inherits keys such as <code>constructor</code> and
  <code>toString</code> from <code>Object.prototype</code>.
</p>
<div class="predict" data-answer="d" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const counts: Record&lt;string, number&gt; = {};

for (const w of ["toString", "a", "a"]) {
  counts[w] = (counts[w] ?? 0) + 1;
}

console.log(typeof counts.toString, counts.a);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>number 2</code></li>
    <li data-choice="b"><code>function 2</code></li>
    <li data-choice="c"><code>TypeError: counts.toString is not a number</code></li>
    <li data-choice="d"><code>string 2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      On the first pass <code>counts["toString"]</code> is not missing:
      it finds the inherited <code>Object.prototype.toString</code>
      function. <code>??</code> only replaces <code>null</code> and
      <code>undefined</code>, so the function is kept, and function plus
      <code>1</code> is string concatenation. The value stored is the
      text of the function followed by <code>1</code>, a string. The type
      said <code>number</code> the whole time.
    </p>
  </div>
</div>
<p>
  The fixes are ordinary JavaScript. Make the dictionary with
  <code>Object.create(null)</code>, which has no prototype and therefore
  no inherited keys, and test membership with
  <code>Object.hasOwn</code>. Or use a <code>Map</code>, which never
  mixes its entries with its methods. When keys come from users (names,
  tags, URLs), a <code>Map</code> is usually the better choice; a
  <code>Record</code> fits fixed or trusted keys, and data that must be
  turned into JSON.
</p>
<div class="try">
  <pre><code>const words = ["toString", "a", "constructor", "a"];

const plain = {};
const safe = Object.create(null);
const map = new Map();

for (const w of words) {
  plain[w] = (plain[w] ?? 0) + 1;
  safe[w] = Object.hasOwn(safe, w) ? safe[w] + 1 : 1;
  map.set(w, (map.get(w) ?? 0) + 1);
}

console.log(typeof plain.constructor, typeof safe.constructor, map.get("constructor"));
console.log(safe.a, map.get("a"));</code></pre>
</div>

<h3>Extending a shape</h3>
<p>
  Shapes are often built from smaller shapes. An admin is a user with
  permissions; a blog post has an id and timestamps like every other
  stored record. An interface can <b>extend</b> one or more others and
  inherits all their members:
</p>
<pre><code>interface HasId {
  id: string;
}
interface Timestamped {
  createdAt: number;
  updatedAt: number;
}

interface Post extends HasId, Timestamped {
  title: string;
}
<span class="c">// Post has id, createdAt, updatedAt and title</span></code></pre>
<p>
  An extending interface may also <b>redeclare</b> an inherited member,
  as long as the new type is narrower: it must fit inside the old one.
  An animal has some <code>kind</code> string; a dog's
  <code>kind</code> is exactly the text <code>"dog"</code>, which is a
  string, so this is allowed:
</p>
<pre><code>interface Animal { kind: string }
interface Dog extends Animal { kind: "dog" }      <span class="c">// fine: "dog" is a string</span></code></pre>
<p>
  If the new type does not fit, the error appears immediately, at the
  declaration, with a clear reason:
</p>
<pre><code>interface Base { id: string }
interface Child extends Base { id: number }

<span class="c">error TS2430: Interface 'Child' incorrectly extends interface 'Base'.
  Types of property 'id' are incompatible.
    Type 'number' is not assignable to type 'string'.</span></code></pre>
<p>
  Despite the keyword, nothing is copied or inherited at runtime, since
  interfaces do not exist at runtime. <code>extends</code> here means "the
  members of those shapes, plus these", checked once, when the
  declaration is read.
</p>
<p>
  An interface can extend a type alias too, as long as the alias names
  an object shape whose members are known. It cannot extend an alias for
  "one shape or another", because there is no single set of members to
  inherit:
</p>
<pre><code>type Shape = { kind: "circle" } | { kind: "square" };
interface Labelled extends Shape {}

<span class="c">error TS2312: An interface can only extend an object type or intersection
of object types with statically known members.</span></code></pre>

<h4>The alias way: intersections</h4>
<p>
  A type alias has no <code>extends</code> clause. It combines shapes
  with the <code>&amp;</code> operator, an <b>intersection</b>, which
  reads "a value that is both of these at once":
</p>
<pre><code>type HasId = { id: string };
type Post = HasId &amp; { title: string };     <span class="c">// id and title</span></code></pre>
<p>
  For shapes that do not overlap, <code>&amp;</code> and
  <code>extends</code> give the same members. The difference shows when
  both sides declare the same member with types that cannot both be
  true. <code>extends</code> refuses, as you saw. <code>&amp;</code> does
  not refuse; it computes. A value whose <code>id</code> is both a
  <code>string</code> and a <code>number</code> cannot exist, and the
  type TypeScript uses for "no value can ever be here" is
  <code>never</code>, which you met in
  <a href="/typescript/ts-basic-types">Basic types</a>. So the combined
  shape is accepted silently, with <code>id: never</code>, and the error
  shows up later, somewhere else, when someone tries to make a value:
</p>
<pre><code>type A = { id: string };
type B = { id: number };
type AB = A &amp; B;                        <span class="c">// no error here</span>

const ab: AB = { id: "x" };              <span class="c">// the error appears here instead</span>

<span class="c">error TS2322: Type 'string' is not assignable to type 'never'.</span></code></pre>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Two columns. Left: interface Child extends Base, where id string meets id number and the compiler stops at the declaration with error TS2430. Right: type AB equals A and B, the same conflict is accepted as id never, and the error appears later at a value far away.">
    <g class="rough">
      <rect class="box" x="30" y="20" width="130" height="44" rx="8" />
      <rect class="box" x="180" y="20" width="130" height="44" rx="8" />
      <rect class="boxr" x="70" y="110" width="200" height="56" rx="8" />
      <rect class="box" x="370" y="20" width="130" height="44" rx="8" />
      <rect class="box" x="520" y="20" width="130" height="44" rx="8" />
      <rect class="boxy" x="410" y="110" width="200" height="56" rx="8" />
      <rect class="boxr" x="410" y="220" width="200" height="56" rx="8" />
    </g>
    <text class="lbl" x="95" y="47" text-anchor="middle">Base: id: string</text>
    <text class="lbl" x="245" y="47" text-anchor="middle">Child: id: number</text>
    <text class="lbl" x="435" y="47" text-anchor="middle">A: id: string</text>
    <text class="lbl" x="585" y="47" text-anchor="middle">B: id: number</text>
    <line class="ln" x1="95" y1="64" x2="150" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="245" y1="64" x2="190" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="435" y1="64" x2="490" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="585" y1="64" x2="530" y2="106" marker-end="url(#arrow)" />
    <text class="lbl rd" x="170" y="135" text-anchor="middle">Child extends Base</text>
    <text class="sm rd" x="170" y="155" text-anchor="middle">TS2430, at the declaration</text>
    <text class="lbl" x="510" y="135" text-anchor="middle">type AB = A &amp; B</text>
    <text class="sm" x="510" y="155" text-anchor="middle">accepted: id becomes never</text>
    <line class="ln dash" x1="510" y1="166" x2="510" y2="216" marker-end="url(#arrow)" />
    <text class="sm" x="520" y="196">later, elsewhere</text>
    <text class="lbl rd" x="510" y="245" text-anchor="middle">const ab: AB = { id: "x" }</text>
    <text class="sm rd" x="510" y="265" text-anchor="middle">TS2322: not assignable to never</text>
    <text class="sm" x="170" y="205" text-anchor="middle">extends checks the pair</text>
    <text class="sm" x="170" y="223" text-anchor="middle">and refuses a conflict</text>
    <text class="sm" x="300" y="285" text-anchor="middle">&amp; computes the overlap and never refuses</text>
  </svg>
  <figcaption>The same conflict, two outcomes. extends reports it where the shapes are combined; an intersection quietly produces never and the error surfaces wherever a value is finally checked against it.</figcaption>
</figure>
<p>
  There is a second, quieter difference. The TypeScript team's own
  performance guidance recommends interfaces over intersections for
  shapes that are combined often: an interface is a single named type
  whose relationships the compiler can check once and remember, while a
  large intersection may be taken apart and re-checked member by member
  at each use. In a small project you will not notice. In a large one,
  with deep chains of combined types, it can show up in editor
  responsiveness. Intersections have uses that <code>extends</code>
  cannot match, which the <a href="/typescript/ts-union-intersection">next
  chapter</a> covers; for "this shape plus a few more members",
  <code>extends</code> gives the earlier error and the cheaper check.
</p>

<h3>Declaration merging</h3>
<p>
  Here is the difference people usually mean when they say interfaces
  are "open". Declare an interface twice in the same scope and
  TypeScript does not complain. It merges the two declarations into one
  interface holding the members of both.
</p>
<pre><code>interface Settings {
  theme: string;
}
interface Settings {
  fontSize: number;
}

const s: Settings = { theme: "dark", fontSize: 14 };   <span class="c">// needs both</span></code></pre>
<p>
  A type alias is closed. Its name is bound once, like a
  <code>const</code>, and a second declaration is an error:
</p>
<pre><code>type Point = { x: number };
type Point = { y: number };

<span class="c">error TS2300: Duplicate identifier 'Point'.</span></code></pre>
<p>
  Why would anyone want a type that can be reopened? Because some types
  describe things that several independent pieces of code add to. The
  clearest case is the browser's <code>window</code>. The DOM type
  definitions that ship with TypeScript declare an interface called
  <code>Window</code>. If your app puts its own value on the global
  object, you can teach the compiler about it by adding a declaration
  that merges with the built-in one. Inside a module (any file with an
  <code>import</code> or <code>export</code>) the declaration goes in a
  <code>declare global</code> block so that it targets the global
  <code>Window</code> rather than making a new local one:
</p>
<pre><code>export {};

declare global {
  interface Window {
    appVersion: string;
  }
}

window.appVersion = "1.4.0";            <span class="c">// now known, and checked</span>
const v: number = window.appVersion;

<span class="c">error TS2322: Type 'string' is not assignable to type 'number'.</span></code></pre>
<p>
  Libraries use the same mechanism to let plugins add members to their
  types, and the <a href="/typescript/ts-modules-declarations">Modules &amp;
  declaration files</a> chapter goes further. The rules of the merge
  itself are short:
</p>
<ul>
  <li>Members from all declarations are collected into one interface.</li>
  <li>A property declared in more than one place must have the same type every time, or the later declaration is an error.</li>
  <li>Methods with the same name become overloads. When two of them could both match a call, the one from the later declaration is tried first.</li>
</ul>

<h4>Dry run: three declarations of Settings</h4>
<p>
  Suppose an app's own file declares <code>Settings</code>, a plugin
  adds to it, and a second plugin, written carelessly, adds to it again.
  Trace what the compiler builds as it reads each declaration in turn.
</p>
<pre><code><span class="c">// app/settings.ts (declaration 1)</span>
interface Settings { theme: string; fontSize: number }

<span class="c">// plugins/sync.ts (declaration 2)</span>
interface Settings { plugins: string[]; theme: string }

<span class="c">// plugins/zoom.ts (declaration 3)</span>
interface Settings { fontSize: string }

<span class="c">// app/defaults.ts, written before either plugin existed</span>
const defaults: Settings = { theme: "dark", fontSize: 14 };</code></pre>
<table>
  <tr><th>Step</th><th>Reads</th><th>Check</th><th>Merged Settings afterwards</th><th>Compiler says</th></tr>
  <tr><td>1</td><td>declaration 1</td><td>first declaration, nothing to compare</td><td><code>theme: string</code>, <code>fontSize: number</code></td><td>nothing</td></tr>
  <tr><td>2</td><td>declaration 2, <code>plugins</code></td><td>new member, added</td><td>+ <code>plugins: string[]</code></td><td>nothing</td></tr>
  <tr><td>3</td><td>declaration 2, <code>theme</code></td><td>already <code>string</code>; same type, accepted</td><td>unchanged</td><td>nothing</td></tr>
  <tr><td>4</td><td>declaration 3, <code>fontSize</code></td><td>already <code>number</code>; <code>string</code> differs</td><td>unchanged: <code>fontSize</code> stays <code>number</code></td><td>TS2717 at declaration 3: "Subsequent property declarations must have the same type. Property 'fontSize' must be of type 'number', but here has type 'string'."</td></tr>
  <tr><td>5</td><td><code>defaults</code></td><td>value checked against the merged shape of three members</td><td>(final) <code>theme</code>, <code>fontSize</code>, <code>plugins</code></td><td>TS2741 at <code>defaults</code>: "Property 'plugins' is missing in type '{ theme: string; fontSize: number; }' but required in type 'Settings'."</td></tr>
</table>
<p class="sub">
  Step 4 is the merge protecting you: a conflicting redeclaration is
  caught where it is written. Step 5 is the cost of openness: a file
  nobody touched now fails, because a member it never heard of became
  required. That is why augmentations usually add <em>optional</em>
  members, as in <code>plugins?: string[]</code>.
</p>

<figure>
  <svg viewBox="0 0 680 250" class="dg" role="img" aria-label="Three declaration boxes on the left, from the app, the sync plugin and the zoom plugin, all with arrows into one merged Settings box on the right. The zoom plugin's arrow is red and marked rejected.">
    <g class="rough">
      <rect class="box" x="20" y="20" width="260" height="50" rx="8" />
      <rect class="box" x="20" y="100" width="260" height="50" rx="8" />
      <rect class="boxr" x="20" y="180" width="260" height="50" rx="8" />
      <rect class="boxg" x="400" y="70" width="260" height="110" rx="8" />
    </g>
    <text class="lbl" x="150" y="42" text-anchor="middle">app: theme: string</text>
    <text class="sm" x="150" y="60" text-anchor="middle">fontSize: number</text>
    <text class="lbl" x="150" y="122" text-anchor="middle">sync: plugins: string[]</text>
    <text class="sm" x="150" y="140" text-anchor="middle">theme: string (same, fine)</text>
    <text class="lbl rd" x="150" y="202" text-anchor="middle">zoom: fontSize: string</text>
    <text class="sm rd" x="150" y="220" text-anchor="middle">TS2717: rejected</text>
    <line class="ln" x1="280" y1="45" x2="396" y2="100" marker-end="url(#arrow)" />
    <line class="ln" x1="280" y1="125" x2="396" y2="125" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="280" y1="205" x2="396" y2="155" marker-end="url(#arrow)" />
    <text class="lbl gr" x="530" y="95" text-anchor="middle">interface Settings</text>
    <text class="sm" x="530" y="120" text-anchor="middle">theme: string</text>
    <text class="sm" x="530" y="140" text-anchor="middle">fontSize: number</text>
    <text class="sm" x="530" y="160" text-anchor="middle">plugins: string[]</text>
  </svg>
  <figcaption>Every declaration of an interface pours its members into one shape. A member that disagrees with an earlier declaration is an error where it is written; the earlier type is kept.</figcaption>
</figure>

<h4>The accidental merge</h4>
<p>
  Openness has a failure mode that has nothing to do with plugins. A
  file without any <code>import</code> or <code>export</code> is a
  script, and its top-level declarations are global, in the same scope
  as the DOM's built-in types. Declare an interface there with a name the
  DOM already uses and you are not making a new type. You are adding
  members to the existing one:
</p>
<pre><code><span class="c">// comments.ts: no import or export, so this is a global script</span>
interface Comment { author: string; text: string }
const c: Comment = { author: "ana", text: "hi" };

<span class="c">error TS2740: Type '{ author: string; text: string; }' is missing the following
properties from type 'Comment': data, length, ownerDocument, appendData, and 59 more.</span></code></pre>
<p>
  <code>Comment</code> is the DOM's type for an HTML comment node, and
  your two members were merged into it. The fix is to make the file a
  module (add any <code>export</code>), which gives it its own scope. With
  an alias the same mistake would at least have said "Duplicate
  identifier". Most modern code is in modules, so this mostly bites in
  quick scripts and old projects, but the error message, about dozens of
  members you never wrote, is baffling until you know the cause.
</p>

<h3>Describing functions and constructables</h3>
<p>
  <a href="/typescript/ts-functions">Functions</a> showed the usual way to
  name a function type, an alias with arrow syntax:
</p>
<pre><code>type Formatter = (n: number) =&gt; string;
const money: Formatter = (n) =&gt; n.toFixed(2);   <span class="c">// n is a number, from context</span></code></pre>
<p>
  That covers most cases. Two others need more: functions that also
  carry properties, and things you call with <code>new</code>.
</p>

<h4>Call signatures: a function with properties</h4>
<p>
  In JavaScript a function is an object, so it can have properties.
  Arrow syntax cannot describe that, because it describes only the call.
  An object type can, using a <b>call signature</b>: a parameter list
  and return type written as a member, with no name in front.
</p>
<div class="try" data-lang="ts">
  <pre><code>interface Counter {
  (): number;           <span class="c">// call signature: calling it returns a number</span>
  count: number;        <span class="c">// and it has a count property</span>
  reset(): void;        <span class="c">// and a reset method</span>
}

function makeCounter(): Counter {
  const counter = () =&gt; ++counter.count;
  counter.count = 0;
  counter.reset = () =&gt; {
    counter.count = 0;
  };
  return counter;
}

const next = makeCounter();
next();
next();
console.log(next(), next.count);
next.reset();
console.log(next.count, next());</code></pre>
</div>
<p class="sub">
  TypeScript lets you add properties to a <code>const</code> function
  in the same scope where it is declared, and counts them toward the
  function's type, so <code>counter</code> satisfies <code>Counter</code>
  without any tricks. Delete the three <code>reset</code> lines and, in
  an editor, <code>return counter</code> becomes error TS2741:
  "Property 'reset' is missing". Here the code is only transpiled, not
  type-checked, so it would run anyway and then fail at
  <code>next.reset()</code>.
</p>
<p>
  Call signatures can appear in a type alias too,
  <code>type Counter = { (): number; count: number }</code>, and an
  object type with two call signatures describes an overloaded function.
</p>

<h4>Method syntax and property syntax</h4>
<p>
  Inside an object type there are two ways to declare a member that
  holds a function, and they are not quite the same:
</p>
<pre><code>interface WithMethod { handle(e: string | number): void }      <span class="c">// method syntax</span>
interface WithProp   { handle: (e: string | number) =&gt; void }   <span class="c">// property syntax</span>

const onlyStrings = (e: string) =&gt; {};
const m: WithMethod = { handle: onlyStrings };   <span class="c">// accepted</span>
const p: WithProp   = { handle: onlyStrings };   <span class="c">// rejected</span>

<span class="c">error TS2322: Type '(e: string) =&gt; void' is not assignable to type
'(e: string | number) =&gt; void'.
  Types of parameters 'e' and 'e' are incompatible.</span></code></pre>
<p>
  The rejection is correct: a caller of <code>p.handle</code> is allowed
  to pass a number, and <code>onlyStrings</code> cannot handle one. Under
  <code>strict</code>, function-typed <em>properties</em> get this full
  check, while <em>methods</em> are checked more loosely, for
  compatibility with a great deal of existing code. The
  <a href="/typescript/ts-structural-typing">Structural typing</a> chapter
  explains why. The practical upshot: if a member is a callback that
  other code will call with arguments, property syntax gives the
  stricter check.
</p>

<h4>Construct signatures: things you call with new</h4>
<p>
  A class is, at runtime, a function you call with <code>new</code>.
  To accept "some class that builds a <code>Shape</code>" as a
  parameter, put <code>new</code> in front of a call signature. That is a
  <b>construct signature</b>:
</p>
<div class="try" data-lang="ts">
  <pre><code>interface Shape {
  area(): number;
}

interface ShapeMaker {
  new (size: number): Shape;     <span class="c">// construct signature</span>
  readonly label: string;        <span class="c">// a static property on the class</span>
}

class Square implements Shape {
  static readonly label = "square";
  size: number;
  constructor(size: number) {
    this.size = size;
  }
  area() {
    return this.size * this.size;
  }
}

function buildAll(Maker: ShapeMaker, sizes: number[]): Shape[] {
  console.log("building", sizes.length, Maker.label + "s");
  return sizes.map((s) =&gt; new Maker(s));
}

const shapes = buildAll(Square, [1, 2, 3]);
console.log(shapes.map((s) =&gt; s.area()));</code></pre>
</div>
<p>
  <code>Square</code> fits <code>ShapeMaker</code> because the class
  itself (not an instance of it) can be called with <code>new</code> and
  a number, produces something with <code>area</code>, and has a static
  <code>label</code>. Inside <code>buildAll</code>, forgetting
  <code>new</code> is caught:
</p>
<pre><code>function make(Maker: ShapeMaker) { return Maker(1); }

<span class="c">error TS2348: Value of type 'ShapeMaker' is not callable. Did you mean to include 'new'?</span></code></pre>
<p>
  There is also a shortcut for "this exact class":
  <code>typeof Square</code> is the type of the class value, with its
  constructor and statics. A construct signature is the better choice
  when any class with the right constructor should do, which is the
  usual case for factories, plugin registries and dependency
  injection.
</p>

<h3>Implementing an interface with a class</h3>
<p>
  You just saw <code>class Square implements Shape</code>. An
  <code>implements</code> clause asks the compiler to check that the
  class's instances fit the interface, and to report it at the class if
  they do not. A class can implement several interfaces, separated by
  commas, and it can implement an alias of an object shape just as well
  as an interface.
</p>
<p>
  What <code>implements</code> does <em>not</em> do surprises almost
  everyone once. It is only a check. It does not add members to the
  class, and it does not give the class's methods their types. You might
  expect a method's parameters to pick up their types from the
  interface, the way <code>money</code> picked up <code>n: number</code>
  from <code>Formatter</code> above. They do not:
</p>
<pre><code>interface Checker {
  check(s: string): boolean;
}

class NameChecker implements Checker {
  check(s) {
    return s.length &gt; 0;
  }
}

<span class="c">error TS7006: Parameter 's' implicitly has an 'any' type.</span></code></pre>
<p>
  The class is checked <em>against</em> the interface after its own
  types are worked out, so you still annotate <code>s: string</code>
  yourself. And because <code>implements</code> is a check on the
  instance shape, a class cannot implement a "this or that" alias, for
  the same reason an interface cannot extend one:
</p>
<pre><code>type Shape = { kind: "a" } | { kind: "b" };
class S implements Shape { kind: "a" = "a"; }

<span class="c">error TS2422: A class can only implement an object type or intersection of
object types with statically known members.</span></code></pre>
<p>
  <a href="/typescript/ts-classes">Classes in TypeScript</a> picks this up
  with access modifiers and abstract classes.
</p>

<h3>What only a type alias can name</h3>
<p>
  So far the two forms have mostly overlapped. The biggest real
  difference is reach. An interface can only describe an object type:
  members, call signatures, construct signatures, index signatures. A
  type alias can name <em>any</em> type:
</p>
<pre><code>type UserId = string;                         <span class="c">// a primitive, with a meaningful name</span>
type Status = "open" | "closed";              <span class="c">// one of several values (B5, B6)</span>
type Pair = [string, number];                 <span class="c">// a tuple</span>
type Formatter = (n: number) =&gt; string;       <span class="c">// a function type</span>
type Post = HasId &amp; { title: string };       <span class="c">// an intersection</span>

interface Status = "open" | "closed";

<span class="c">error TS1005: '{' expected.</span></code></pre>
<p>
  Later chapters add more that only aliases can hold: types computed from
  other types, such as "every key of this object" or "this shape with
  every member optional". All of those are aliases.
</p>
<p>
  One alias name does not create a new type, so
  <code>UserId</code> above is just <code>string</code> with a better
  name. Any string can be passed where a <code>UserId</code> is
  expected. That is still worth doing for readability, but it does not
  stop someone passing an email where an id was wanted. Making two
  string types incompatible takes a trick covered in
  <a href="/typescript/ts-structural-vs-nominal">Structural vs nominal</a>.
</p>

<h4>The implicit index signature</h4>
<p>
  One last difference is small and real. A type written as an object
  type alias is assignable to a dictionary type when its members fit;
  the same shape written as an interface is not.
</p>
<pre><code>interface I { a: string }
type T = { a: string };

const i: I = { a: "x" };
const t: T = { a: "x" };

const r1: Record&lt;string, string&gt; = t;   <span class="c">// fine</span>
const r2: Record&lt;string, string&gt; = i;   <span class="c">// error</span>

<span class="c">error TS2322: Type 'I' is not assignable to type 'Record&lt;string, string&gt;'.
  Index signature for type 'string' is missing in type 'I'.</span></code></pre>
<p>
  The reason is declaration merging. An alias is closed, so the
  compiler knows every member it will ever have and can check them all
  against the index signature. An interface could be reopened somewhere
  else with a member that breaks the promise, so the compiler will not
  assume it fits. You meet this when passing a typed object to a helper
  that accepts <code>Record&lt;string, unknown&gt;</code>, such as a
  logger or a query-string builder. The fixes are to use an alias for
  that shape, to spread it into a fresh object, or to give the helper a
  more specific parameter type.
</p>

<h3>Which one to use</h3>
<p>
  Lay out every difference this chapter found and the choice gets
  simple:
</p>
<table>
  <tr><th>Question</th><th>interface</th><th>type alias</th></tr>
  <tr><td>Names an object shape</td><td>yes</td><td>yes</td></tr>
  <tr><td>Names unions, tuples, primitives, function types</td><td>no</td><td>yes</td></tr>
  <tr><td>Optional, readonly, index, call and construct signatures</td><td>yes</td><td>yes</td></tr>
  <tr><td>Combining shapes</td><td><code>extends</code>: conflicts reported at the declaration</td><td><code>&amp;</code>: conflicts become <code>never</code>, reported at use</td></tr>
  <tr><td>Declared twice</td><td>merges</td><td>Duplicate identifier</td></tr>
  <tr><td>Can be extended by an interface or implemented by a class</td><td>yes</td><td>yes, if it is a single object shape</td></tr>
  <tr><td>Assignable to <code>Record&lt;string, ...&gt;</code></td><td>no (needs an index signature)</td><td>yes, if the members fit</td></tr>
</table>
<p>
  From that table, one rule covers nearly every case:
</p>
<ol>
  <li><b>If it is not an object shape</b> (a union, a tuple, a function type, a renamed primitive, anything computed), use <code>type</code>. You have no choice.</li>
  <li><b>If it is an object shape, use <code>interface</code></b> unless you have a reason not to. You get the earlier error from <code>extends</code>, the cheaper check, and the ability for others to augment it when that is the point, as with <code>Window</code>.</li>
  <li><b>Reasons not to:</b> you want the shape closed so that nobody can merge into it, or you need it to pass as a <code>Record</code>, or it is mostly built with <code>&amp;</code> from other aliases. Then <code>type</code> is fine.</li>
</ol>
<p>
  The TypeScript handbook gives almost the same advice: use an
  interface until you need a feature only an alias has. Plenty of good
  teams do the opposite and default to <code>type</code> for everything,
  because one keyword is simpler and accidental merges are impossible.
  Both are defensible; switching styles back and forth inside one
  codebase is not. Pick one default, write it down, and let a lint rule
  hold the line. The typescript-eslint project has a rule for exactly
  this, <code>consistent-type-definitions</code>.
</p>

<h3>Interview questions</h3>
<p>
  "Interface or type?" is one of the most common TypeScript screening
  questions, because a weak answer ("they are the same" or "interfaces
  are for classes") and a strong one sound very different.
</p>

<h4>1. What is the difference between an interface and a type alias?</h4>
<p>
  <b>Model answer.</b> "For an object shape they are nearly
  interchangeable. The real differences: an alias can name any type,
  including unions, tuples and function types, while an interface only
  describes objects. Interfaces merge when declared twice; aliases
  give a duplicate identifier error. Interfaces combine with
  <code>extends</code>, which reports a conflicting member at the
  declaration, while aliases combine with <code>&amp;</code>, which turns
  the conflict into <code>never</code> and reports it later. And an
  object alias is assignable to <code>Record&lt;string, ...&gt;</code>
  where an interface is not, because the interface could still be
  reopened."
</p>
<p>
  <b>Follow-up: so which do you use?</b> "Interfaces for object shapes
  by default, aliases for everything else, which matches the handbook's
  advice: extends gives clearer errors and is cheaper for the compiler to
  check. I would happily follow a team that defaults to type everywhere;
  what I would push for is one rule, enforced by the
  consistent-type-definitions lint rule, so the choice never has to be
  argued in review."
</p>

<h4>2. What is declaration merging, and when is it useful?</h4>
<p>
  <b>Model answer.</b> "Two interface declarations with the same name in
  the same scope combine into one with all the members. Properties that
  appear in both must agree on their type. It is how you augment types
  you do not own: adding a property to the global <code>Window</code>,
  or adding fields a plugin contributes to a library's interface,
  usually inside <code>declare global</code> or a module augmentation."
</p>
<p>
  <b>Follow-up: what can go wrong?</b> "Two things. An augmentation that
  adds a required member breaks every existing object of that type,
  in files that never changed, so augmentations should add optional
  members. And in a script file without imports or exports, an
  interface named like a DOM type, such as <code>Comment</code> or
  <code>Event</code>, merges into the global one, and you get an error
  listing dozens of members you never wrote. Making the file a module
  fixes it."
</p>

<h4>3. Does readonly make an object immutable?</h4>
<p>
  <b>Model answer.</b> "No. It stops writes through that type, at
  compile time only. It is shallow, so <code>readonly items: T[]</code>
  still allows <code>push</code> unless the array type is also
  <code>readonly T[]</code>. It is erased, so nothing is enforced at
  runtime. And a value with readonly members can be assigned to a type
  with writable ones, so another reference can still change the same
  object. For runtime immutability you need <code>Object.freeze</code>,
  applied recursively if the object is nested."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The interviewer shows <code>const p: Point = ...;</code>,
  <code>const q: { x: number } = p; q.x = 9;</code> and asks which line
  fails to compile. Many candidates pick the assignment to
  <code>q</code>. None of it fails: TypeScript does not treat
  <code>readonly</code> as making two types incompatible. Saying
  "readonly describes the view I hold, not the object" is the answer
  that shows you understand it.
</div>
<p>
  <b>Follow-up: then why use it?</b> "Because the guarantee inside one
  function is real and checked. A parameter typed
  <code>readonly string[]</code> tells callers the function will not
  change their array, and the compiler rejects any
  <code>push</code> or <code>sort</code> on it inside the function. That
  documents intent and catches accidental mutation where it most often
  happens."
</p>

<h4>4. A class implements an interface, but its method parameter is an implicit any. Why?</h4>
<p>
  <b>Model answer.</b> "<code>implements</code> is only a check. The
  class's own types are worked out first, from its own annotations,
  and then compared against the interface. The interface does not flow
  types into the class, so <code>check(s)</code> has an untyped
  <code>s</code>, which <code>noImplicitAny</code> reports. Annotate the
  parameter in the class."
</p>
<p>
  <b>Follow-up: how would you type a parameter that accepts a class, not
  an instance?</b> "With a construct signature, <code>{ new (size:
  number): Shape }</code>, which any class with a compatible constructor
  satisfies, or with <code>typeof Square</code> when it must be that
  exact class. Statics, like a <code>label</code>, go on the same type as
  ordinary members."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>"Interface or type?" in any form, including in code review comments.</li>
  <li>An error listing dozens of members you never wrote: an accidental merge with a global type.</li>
  <li>"Index signature for type 'string' is missing in type ..." when passing an interface to a helper that takes a <code>Record</code>.</li>
  <li>A member typed <code>never</code> in a hover, or "not assignable to type 'never'": an intersection of conflicting shapes.</li>
  <li>A <code>readonly</code> value that changed anyway: another reference wrote to it.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Both name types and
  both vanish at runtime. An alias can name any type; an interface only
  an object, but it can be reopened and merged. extends checks a
  conflict where I write it, &amp; turns it into never. So: interfaces
  for object shapes, aliases for unions, tuples and functions, and one
  rule for the whole team."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Write the same object shape as an interface and as an alias, and say why both are erased by <code>tsc</code>.</li>
    <li>Explain the type of reading an optional member under <code>strict</code>, and the two runtime forms "optional" can take.</li>
    <li>Give the three limits of <code>readonly</code>: shallow, erased, and a view rather than the object.</li>
    <li>Write an index signature and the equivalent <code>Record</code>, and say what <code>Record</code> with a fixed key set adds.</li>
    <li>Say why a plain <code>{}</code> is a risky runtime dictionary, and name two safer choices.</li>
    <li>Show a conflict under <code>extends</code> and under <code>&amp;</code>, and say where each error appears.</li>
    <li>Trace a declaration merge, including a conflicting property and a newly required member.</li>
    <li>Describe a function with properties and a class passed as a value.</li>
    <li>Say what <code>implements</code> checks and what it does not do.</li>
    <li>State your team's rule for interface versus type, and defend it.</li>
  </ul>
</div>`,
};
