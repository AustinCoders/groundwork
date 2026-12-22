import type { Chapter } from "../types";

export const tsUnionIntersection: Chapter = {
  id: "ts-union-intersection",
  num: "B5",
  title: "Union & intersection types",
  short: "Union & intersection",
  levels: ["beginner"],
  prerequisites: ["ts-basic-types", "ts-functions", "ts-interfaces-aliases"],
  practice: [
    "ex-tsunion-cart-reducer",
    "ex-tsunion-parse-event",
    "ex-tsunion-request-machine",
    "ex-tsunion-safe-props",
  ],
  ready: true,
  subtitle: "One of these, or all of these at once, and how the compiler tells which.",
  body: `<h3>One value, several possible types</h3>
<p>
  Plenty of ordinary JavaScript functions accept more than one kind of
  value. A padding helper takes either a number of spaces or a string
  to put in front. An id arrives as a number from the database and as a
  string from the URL. <code>document.querySelector</code> hands back an
  element, or <code>null</code> when nothing matches. In plain
  JavaScript none of this is written down anywhere except in the docs
  and in the head of whoever wrote the function.
</p>
<p>
  TypeScript writes it down with a vertical bar. <code>number | string</code>
  is read "number <em>or</em> string", and it is called a <b>union
  type</b>. Each type joined by the bar is a <b>member</b> of the union.
</p>
<pre><code>function padLeft(text: string, padding: number | string): string {
  if (typeof padding === "number") {
    return " ".repeat(padding) + text;
  }
  return padding + text;
}

padLeft("total", 4);      <span class="c">// fine: number is a member</span>
padLeft("total", "&gt; ");   <span class="c">// fine: string is a member</span>
padLeft("total", true);   <span class="c">// compile error, below</span></code></pre>
<pre><code>error TS2345: Argument of type 'boolean' is not assignable to parameter
of type 'string | number'.</code></pre>
<p>
  Notice that the message prints the union as <code>string | number</code>
  even though we wrote <code>number | string</code>. The order of the
  members carries no meaning, and the compiler shows them in its own
  order. Repeats carry no meaning either: <code>string | string</code> is
  just <code>string</code>.
</p>

<h4>Unions of exact values</h4>
<p>
  The members do not have to be broad types like <code>string</code>.
  Basic types (B2) introduced literal types: a string or number
  written in a type position, such as <code>"left"</code>, is itself a
  type whose only value is that exact string. Joining a few of them with
  bars gives a type with a short, fixed list of allowed values (the
  enums and literal types chapter, B6, compares this with enums):
</p>
<pre><code>type Align = "left" | "right" | "center";

let a: Align = "left";      <span class="c">// fine</span>
a = "middle";               <span class="c">// error: Type '"middle"' is not assignable to type 'Align'.</span></code></pre>
<p>
  This is the most common union in real code, and it is how the rest of
  the chapter labels the cases of a bigger union. Unions of object
  types work the same way: <code>Fish | Bird</code> is a value that is a
  fish or a bird. Long unions are usually written one member per line,
  with a leading bar on each line so the members line up:
</p>
<pre><code>type Pet =
  | { name: string; swim(): void }
  | { name: string; fly(): void };</code></pre>

<h3>What a union lets you do before you check</h3>
<p>
  Here is the rule the compiler applies to every union, and almost
  everything else in this chapter follows from it:
</p>
<div class="bx is-ref">
  <span class="ttl">The union rule</span>
  An operation on a value of type <code>A | B</code> is allowed only if
  it is allowed on <code>A</code> <b>and</b> allowed on <code>B</code>.
</div>
<p>
  The reason is simple. On the line where you use the value, the
  compiler does not know which member you actually have, so it can only
  approve what is safe for all of them. Calling
  <code>toUpperCase</code> on an id that might be a number would crash
  at run time on the numeric ids, so it is refused:
</p>
<pre><code>function show(id: string | number) {
  return id.toUpperCase();
}</code></pre>
<pre><code>error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.</code></pre>
<p>
  The second line of the message is the useful one: it names the member
  that spoils the operation. What <em>is</em> allowed on
  <code>string | number</code>? Anything both members support: calling
  <code>id.toString()</code>, passing <code>id</code> to
  <code>String(id)</code>, comparing it with <code>===</code>, or passing
  it on to another function whose parameter also accepts
  <code>string | number</code>.
</p>

<h4>Unions of objects: only the shared properties</h4>
<p>
  The same rule applied to object types gives a result that surprises
  people the first time:
</p>
<pre><code>type Fish = { name: string; swim(): void };
type Bird = { name: string; fly(): void };

function move(pet: Fish | Bird) {
  pet.name;     <span class="c">// fine: both members have name</span>
  pet.swim();   <span class="c">// error, below</span>
}</code></pre>
<pre><code>error TS2339: Property 'swim' does not exist on type 'Fish | Bird'.
  Property 'swim' does not exist on type 'Bird'.</code></pre>
<p>
  A <em>union</em> of two types gives you <em>fewer</em> properties than
  either type alone, only the ones they share. That feels backwards
  until you see that the union is about <b>values</b>, not about
  properties: more kinds of value are allowed in, so fewer things can be
  promised about any single one of them. The section on sets below draws
  this as a picture.
</p>
<p>
  When the shared property has a different type in each member, you get
  the property, and its type is the union of the members' types:
</p>
<pre><code>type Result =
  | { kind: "text"; value: string }
  | { kind: "count"; value: number };

declare const r: Result;
r.value;   <span class="c">// string | number</span>
r.kind;    <span class="c">// "text" | "count"</span></code></pre>
<p>
  Keep an eye on that last line. The property <code>kind</code> has a
  different exact value in each member, which will turn out to be the
  most useful thing a union can have.
</p>

<h4>Which way assignment goes</h4>
<p>
  A member can always be stored in the union, but the union cannot be
  stored in a single member:
</p>
<pre><code>const n: string | number = 5;    <span class="c">// fine: a number is one of the options</span>

declare const u: string | number;
const s: string = u;             <span class="c">// error, below</span></code></pre>
<pre><code>error TS2322: Type 'string | number' is not assignable to type 'string'.
  Type 'number' is not assignable to type 'string'.</code></pre>
<p>
  Think of a union as a box labelled "string or number". You can put a
  string into it. You cannot pass the box to someone who needs a string
  without first opening it and checking what is inside. Opening the box
  is called narrowing.
</p>

<h3>A first look at narrowing</h3>
<p>
  <b>Narrowing</b> means writing an ordinary JavaScript check that the
  compiler understands, so that inside the branch it knows which members
  are still possible. The compiler follows your <code>if</code>,
  <code>return</code> and <code>switch</code> statements line by line, a
  process called <b>control flow analysis</b>, and in each branch it
  removes the members that the check has ruled out. Three checks cover
  most of what you need at this stage. The full catalogue, including
  <code>instanceof</code> and your own type-guard functions, is the
  subject of the Narrowing chapter (I2).
</p>

<h4>typeof, for primitives</h4>
<p>
  JavaScript's <code>typeof</code> returns one of a fixed set of
  strings: <code>"string"</code>, <code>"number"</code>,
  <code>"bigint"</code>, <code>"boolean"</code>, <code>"symbol"</code>,
  <code>"undefined"</code>, <code>"object"</code> and
  <code>"function"</code>. The compiler knows which type each string
  means, so <code>typeof padding === "number"</code> narrows
  <code>padding</code> to <code>number</code> inside the
  <code>if</code>. In <code>padLeft</code> above, the <code>if</code>
  returns, so on every line after it <code>padding</code> can only be a
  <code>string</code>. An early return narrows the rest of the function.
</p>
<p>
  One old JavaScript quirk follows you here: <code>typeof null</code> is
  <code>"object"</code>. The compiler knows this, so
  <code>typeof v === "object"</code> on a
  <code>{ a: number } | null</code> leaves <code>null</code> in play and
  <code>v.a</code> is still an error: <code>'v' is possibly 'null'</code>.
</p>

<h4>Equality, for exact values and null</h4>
<p>
  Comparing with <code>===</code> or <code>!==</code> narrows to the
  members that could be equal. <code>v === null</code> narrows to
  <code>null</code>; after an early <code>return</code> for that case,
  <code>v</code> is everything except <code>null</code>. Comparing with a
  literal such as <code>align === "left"</code> narrows an
  <code>Align</code> to <code>"left"</code>.
</p>

<h4>in, for object members</h4>
<p>
  <code>"swim" in pet</code> is true when the object has a property
  called <code>swim</code>. The compiler narrows to the members that
  declare it, so inside <code>if ("swim" in pet)</code> the pet is a
  <code>Fish</code> and <code>pet.swim()</code> compiles, and in the
  <code>else</code> branch it is a <code>Bird</code>.
</p>

<div class="try" data-lang="ts">
  <pre><code>type Pet =
  | { name: string; swim(): string }
  | { name: string; fly(): string };

function describe(v: string | number | null | Pet): string {
  if (v === null) return "nothing";              <span class="c">// equality removes null</span>
  if (typeof v === "number") return "number " + v.toFixed(2);
  if (typeof v === "string") return "text of length " + v.length;
  if ("swim" in v) return v.name + " " + v.swim(); <span class="c">// only the fish is left here</span>
  return v.name + " " + v.fly();                   <span class="c">// so this must be the bird</span>
}

console.log(describe(null));
console.log(describe(3));
console.log(describe("hello"));
console.log(describe({ name: "Nemo", swim: () =&gt; "swims" }));
console.log(describe({ name: "Tweety", fly: () =&gt; "flies" }));</code></pre>
</div>
<p class="sub">
  The code box runs the JavaScript the compiler would produce, so the
  types vanish and only the checks remain. That is the whole point of
  narrowing: the checks are real code that runs, and the compiler simply
  reads them. Try deleting the <code>null</code> line; in an editor the
  <code>typeof v === "string"</code> line would still compile, but
  <code>"swim" in v</code> would fail with <code>'v' is possibly 'null'</code>,
  because <code>in</code> on <code>null</code> throws at run time.
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function label(v: string | number | null): string {
  if (!v) return "none";
  if (typeof v === "number") return "#" + v;
  return v.toUpperCase();
}

console.log(label(0), label(""), label(5), label("ok"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>#0 none #5 OK</code></li>
    <li data-choice="b"><code>#0  #5 OK</code></li>
    <li data-choice="c"><code>none none #5 OK</code></li>
    <li data-choice="d"><code>none none #5 ok</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>!v</code> is true for <code>null</code>, but also for
      <code>0</code> and the empty string, because both are falsy. The
      compiler accepts this function without a murmur: after the first
      line <code>v</code> really cannot be <code>null</code>, so
      <code>toUpperCase</code> is safe. Narrowing proves the types are
      safe; it does not prove you meant to treat <code>0</code> as
      "nothing". When <code>null</code> is the case you mean, write
      <code>v === null</code>.
    </p>
  </div>
</div>

<h3>Intersections: all of these at once</h3>
<p>
  The other operator is the ampersand. <code>A &amp; B</code> is read
  "A <em>and</em> B": a value that is an <code>A</code> and, at the same
  time, a <code>B</code>. For object types that means it has every
  property of both. This is the natural way to build a type out of
  small reusable pieces:
</p>
<pre><code>type WithId = { id: string };
type Timestamped = { createdAt: Date; updatedAt: Date };
type Post = { title: string; body: string };

type StoredPost = Post &amp; WithId &amp; Timestamped;

const p: StoredPost = {
  id: "p1", title: "Hello", body: "...",
  createdAt: new Date(), updatedAt: new Date(),
};                                  <span class="c">// all five properties are required</span></code></pre>
<p>
  Leave one property out and the error names the piece it came from,
  which makes intersections pleasant to debug:
</p>
<pre><code>type User = { name: string };
const u: User &amp; Timestamped = { name: "Ana" };</code></pre>
<pre><code>error TS2322: Type '{ name: string; }' is not assignable to type 'User &amp; Timestamped'.
  Property 'createdAt' is missing in type '{ name: string; }' but required in type 'Timestamped'.</code></pre>
<p>
  Interfaces &amp; type aliases (B4) compared this with an interface
  that <code>extends</code> others: for shapes that do not overlap the
  members come out the same, <code>extends</code> refuses a conflicting
  member at the declaration while <code>&amp;</code> accepts it, and the
  TypeScript team's performance guidance favours <code>extends</code>
  for shapes combined often. What that chapter could not show yet is
  how <code>&amp;</code> behaves with the unions from this one, and what
  the conflicts look like in practice.
</p>

<h4>When the members disagree: never</h4>
<p>
  What is <code>string &amp; number</code>? It is the type of values that
  are a string and also a number. There are none, so the result is
  <code>never</code>, the type with no values at all, which you met in
  the Basic types chapter (B2). No error is reported when you write it.
  You only find out when you try to put something in it.
</p>
<p>
  For object types, the clash happens per property:
</p>
<pre><code>type A = { id: string } &amp; { id: number };

declare const a: A;
a.id;                         <span class="c">// type: never (string &amp; number)</span>
const bad: A = { id: "x" };   <span class="c">// error, below</span></code></pre>
<pre><code>error TS2322: Type 'string' is not assignable to type 'never'.</code></pre>
<p>
  The type <code>A</code> exists and has a property <code>id</code>, but
  no value can ever fill it, so <code>A</code> is useless, and the error
  surfaces far from the mistake, wherever a value finally meets the
  type.
</p>
<p>
  There is one case where the compiler goes further. If the clashing
  property has an exact literal type in both pieces, such as
  <code>kind: "circle"</code> and <code>kind: "square"</code>, the
  compiler concludes the whole object can never exist and reduces the
  entire intersection to <code>never</code>, with an unusually helpful
  message:
</p>
<pre><code>type Circle = { kind: "circle"; r: number };
type Square = { kind: "square"; side: number };
type CS = Circle &amp; Square;

declare const cs: CS;
cs.r;</code></pre>
<pre><code>error TS2339: Property 'r' does not exist on type 'never'.
  The intersection 'CS' was reduced to 'never' because property 'kind'
  has conflicting types in some constituents.</code></pre>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type Profile = { id: string; name: string };
type Account = { id: number; active: boolean };

const profile: Profile = { id: "u-7", name: "Ana" };
const account: Account = { id: 7, active: true };

<span class="c">// Object.assign's declared return type is an intersection:</span>
<span class="c">// here {} &amp; Profile &amp; Account, so both.id has type never</span>
const both = Object.assign({}, profile, account);

console.log(typeof both.id, both.name, both.active);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>string Ana true</code></li>
    <li data-choice="b"><code>number Ana true</code></li>
    <li data-choice="c"><code>undefined Ana true</code></li>
    <li data-choice="d">It throws a <code>TypeError</code> because <code>id</code> is <code>never</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Types are erased before the code runs, so <code>never</code> cannot
      stop anything at run time. <code>Object.assign</code> copies the
      sources left to right, and the later <code>id: 7</code> overwrites
      <code>"u-7"</code>. The compiler says no value could ever be there
      while a number sits in it. A <code>never</code> property is the
      type system telling you the combination is a mistake; it is your
      job to notice.
    </p>
  </div>
</div>

<h3>Types as sets of values</h3>
<p>
  One picture makes both operators, the shrinking property list, and
  <code>never</code> all obvious. Think of a type as the <b>set of values</b>
  it allows. <code>string</code> is the set of every string. The literal
  type <code>"left"</code> is a set with one value in it.
  <code>never</code> is the empty set, and <code>unknown</code> is the
  set of everything.
</p>
<figure>
  <svg viewBox="0 0 700 360" class="dg" role="img" aria-label="Two Venn diagrams. Left: Fish or Bird shades both circles; only name is guaranteed. Right: Fish and Bird shades only the overlap; name, swim and fly are guaranteed.">
    <g class="rough">
      <circle class="boxg" cx="130" cy="160" r="90" />
      <circle class="boxg" cx="230" cy="160" r="90" />
      <circle class="box" cx="470" cy="160" r="90" />
      <circle class="box" cx="570" cy="160" r="90" />
      <path class="boxg" d="M 520 85.2 A 90 90 0 0 1 520 234.8 A 90 90 0 0 1 520 85.2 Z" />
    </g>
    <text class="lbl" x="180" y="40" text-anchor="middle" style="font-size:17px">Fish | Bird</text>
    <text class="lbl" x="520" y="40" text-anchor="middle" style="font-size:17px">Fish &amp; Bird</text>
    <text class="lbl" x="95" y="165" text-anchor="middle">Fish</text>
    <text class="lbl" x="265" y="165" text-anchor="middle">Bird</text>
    <text class="lbl" x="435" y="165" text-anchor="middle">Fish</text>
    <text class="lbl" x="605" y="165" text-anchor="middle">Bird</text>
    <text class="sm" x="520" y="157" text-anchor="middle">both</text>
    <text class="sm" x="520" y="173" text-anchor="middle">at once</text>
    <text class="lbl" x="180" y="285" text-anchor="middle">shaded: a value in either circle</text>
    <text class="lbl gr" x="180" y="312" text-anchor="middle">safe to use: name</text>
    <text class="sm" x="180" y="336" text-anchor="middle">more values allowed, fewer promises</text>
    <text class="lbl" x="520" y="285" text-anchor="middle">shaded: a value in both circles</text>
    <text class="lbl gr" x="520" y="312" text-anchor="middle">safe to use: name, swim, fly</text>
    <text class="sm" x="520" y="336" text-anchor="middle">fewer values allowed, more promises</text>
  </svg>
  <figcaption>A union shades both sets, so a value may come from either and only what they share is guaranteed. An intersection shades only the overlap, so a value has everything both sets promise. When the sets do not overlap at all, as with <code>string &amp; number</code>, the shaded area is empty: <code>never</code>.</figcaption>
</figure>
<p>
  With that picture, a handful of rules that look arbitrary become
  plain set facts. Each was checked against the compiler.
</p>
<table>
  <tr><th>Type</th><th>Becomes</th><th>As sets</th></tr>
  <tr><td><code>T | never</code></td><td><code>T</code></td><td>adding the empty set adds nothing</td></tr>
  <tr><td><code>T &amp; never</code></td><td><code>never</code></td><td>overlap with the empty set is empty</td></tr>
  <tr><td><code>T | unknown</code></td><td><code>unknown</code></td><td>everything, plus T, is still everything</td></tr>
  <tr><td><code>T &amp; unknown</code></td><td><code>T</code></td><td>overlap with everything is T itself</td></tr>
  <tr><td><code>"a" | string</code></td><td><code>string</code></td><td><code>"a"</code> is already inside <code>string</code></td></tr>
  <tr><td><code>("a" | "b" | "c") &amp; ("b" | "c" | "d")</code></td><td><code>"b" | "c"</code></td><td>the values in both lists</td></tr>
  <tr><td><code>string &amp; number</code></td><td><code>never</code></td><td>no value is in both</td></tr>
</table>
<p>
  The last two rows say something worth remembering: intersecting two
  unions of literals keeps exactly the values they share, the way a set
  intersection does. And the <code>"a" | string</code> row is a small
  trap: the literal disappears into <code>string</code>, so writing it
  buys you nothing, not even editor suggestions for <code>"a"</code>.
</p>

<h3>Discriminated unions</h3>
<p>
  <code>in</code> works for telling object members apart, but it is
  fragile. It asks about a property <em>name</em>, so if a second member
  later gains a property of the same name, the check quietly starts
  matching both. It also says nothing about intent: a reader sees
  <code>"r" in shape</code> and has to work out that this means "is a
  circle".
</p>
<p>
  The sturdy pattern is to give every member of the union one common
  property whose type is a <em>different literal</em> in each member.
  That property is called the <b>tag</b> or <b>discriminant</b>, and a
  union built this way is a <b>discriminated union</b> (also called a
  tagged union). Popular names for the tag are <code>kind</code>,
  <code>type</code> and <code>status</code>.
</p>
<pre><code>type Circle = { kind: "circle"; r: number };
type Square = { kind: "square"; side: number };
type Rect   = { kind: "rect"; w: number; h: number };

type Shape = Circle | Square | Rect;</code></pre>
<p>
  Because <code>kind</code> exists on every member, the union rule
  allows you to read it without any check. Its type is
  <code>"circle" | "square" | "rect"</code>. And when you compare it with
  one of those literals, the compiler keeps only the members whose tag
  could match, which is exactly one. So a single equality check, or a
  <code>switch</code>, tells the compiler precisely which shape you
  have:
</p>
<pre><code><span class="c"> 1</span>  function area(s: Shape): number {
<span class="c"> 2</span>    switch (s.kind) {
<span class="c"> 3</span>      case "circle":
<span class="c"> 4</span>        return Math.PI * s.r ** 2;
<span class="c"> 5</span>      case "square":
<span class="c"> 6</span>        return s.side ** 2;
<span class="c"> 7</span>      case "rect":
<span class="c"> 8</span>        return s.w * s.h;
<span class="c"> 9</span>      default:
<span class="c">10</span>        return assertNever(s);   <span class="c">// explained in the next section</span>
<span class="c">11</span>    }
<span class="c">12</span>  }</code></pre>

<h4>Dry run: what the compiler knows on each line of area()</h4>
<p>
  Two things happen to this function. Before it ever runs, the compiler
  walks it and works out the type of <code>s</code> on every line. Then,
  at run time, one real value goes through it. The table traces both,
  with the value <code>{ kind: "square", side: 3 }</code>.
</p>
<table>
  <tr><th>Line</th><th>Compiler: <code>s</code> is</th><th>Compiler: allowed on <code>s</code></th><th>Run time with the square</th></tr>
  <tr><td>1</td><td><code>Circle | Square | Rect</code></td><td><code>kind</code> only</td><td>enters with <code>side: 3</code></td></tr>
  <tr><td>2</td><td>same; reads <code>s.kind</code></td><td><code>kind</code>, typed <code>"circle" | "square" | "rect"</code></td><td><code>s.kind</code> is <code>"square"</code></td></tr>
  <tr><td>3 to 4</td><td><code>Circle</code> (tag matched <code>"circle"</code>)</td><td><code>kind</code>, <code>r</code></td><td>skipped: <code>"square" !== "circle"</code></td></tr>
  <tr><td>5 to 6</td><td><code>Square</code></td><td><code>kind</code>, <code>side</code></td><td>matches; returns <code>3 ** 2</code>, which is <code>9</code></td></tr>
  <tr><td>7 to 8</td><td><code>Rect</code></td><td><code>kind</code>, <code>w</code>, <code>h</code></td><td>not reached</td></tr>
  <tr><td>9 to 10</td><td><code>never</code>: every member was removed</td><td>nothing at all</td><td>not reached</td></tr>
</table>
<p class="sub">
  The left two columns are worked out once, at compile time, for every
  possible value. The right column is one particular run. Writing
  <code>s.side</code> on line 4 would be a compile error even though no
  circle ever reaches line 4 in this run: the compiler judges each line
  by every value that could get there.
</p>
<p>
  Notice what the tag costs: nothing extra. It is an ordinary property
  that really exists on the object at run time, unlike the type
  annotations, which are erased. That is why this pattern works on data
  that crosses a network: a JSON response can carry
  <code>"kind": "square"</code> just as well as an object literal can.
  You will find tags everywhere once you look: action objects passed to
  reducers carry a <code>type</code>, API results carry a
  <code>status</code>, and the TypeScript compiler's own syntax tree tags
  every node with a <code>kind</code>.
</p>
<div class="try">
  <pre><code><span class="c">// Plain JavaScript: no types at all, only the tag, which survives JSON</span>
const json = '[{"kind":"circle","r":1},{"kind":"square","side":3},{"kind":"rect","w":2,"h":5}]';

function area(s) {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.side ** 2;
    case "rect":   return s.w * s.h;
    default: throw new Error("Unknown shape: " + JSON.stringify(s));
  }
}

for (const shape of JSON.parse(json)) {
  console.log(shape.kind.padEnd(6), area(shape).toFixed(2));
}</code></pre>
</div>
<p class="sub">
  This is the same function with the types stripped, which is exactly
  what runs in the browser. Add <code>{"kind":"hexagon"}</code> to the
  JSON and run it: the type checker never sees this data, so the
  <code>default</code> branch is the only thing standing between a new
  tag and a wrong answer.
</p>
<p>
  Recent versions of the compiler also follow a tag you have
  destructured into a <code>const</code>. Writing
  <code>const { kind } = s;</code> and then
  <code>if (kind === "circle")</code> narrows <code>s</code> itself, so
  <code>s.r</code> compiles inside the branch. Older code you read may
  avoid destructuring the tag for that reason; it used not to work.
</p>

<h3>Exhaustiveness checks with never</h3>
<p>
  Unions grow. Six months from now someone adds
  <code>Triangle</code> to <code>Shape</code>. Every
  <code>switch</code> on <code>kind</code> across the codebase now has a
  case missing, and in plain JavaScript you find them one bug report at
  a time. The goal of an <b>exhaustiveness check</b> is to make each of
  those switches a compile error the moment the member is added.
</p>
<p>
  The dry run already showed the ingredient. In the
  <code>default</code> branch every handled member has been removed, so
  if every member was handled, <code>s</code> has type
  <code>never</code>. If one was forgotten, <code>s</code> is that
  member instead. So you write a function whose parameter only accepts
  <code>never</code>:
</p>
<pre><code>function assertNever(x: never): never {
  throw new Error("Unexpected value: " + JSON.stringify(x));
}</code></pre>
<p>
  Passing <code>s</code> to it compiles when <code>s</code> is
  <code>never</code>, and fails otherwise. Delete the
  <code>"rect"</code> case from <code>area</code> and you get:
</p>
<pre><code>error TS2345: Argument of type 'Rect' is not assignable to parameter of type 'never'.</code></pre>
<p>
  The error lands in the right <code>switch</code> and names the exact
  member that is missing. That is the whole trick: a type with no
  values, used as a parameter, becomes an alarm that rings when a value
  could reach it.
</p>
<h4>Why also throw?</h4>
<p>
  If the compiler already proved the default is unreachable, why does
  <code>assertNever</code> throw? Because the proof only covers values
  the compiler has seen. Data parsed from JSON, read from storage or
  sent by an older server can claim to be a <code>Shape</code> while
  carrying a <code>kind</code> nobody planned for. The throw turns that
  into a loud error with the bad value in the message, instead of
  <code>area</code> returning <code>undefined</code> and something three
  calls later producing <code>NaN</code>.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type Action =
  | { type: "add"; amount: number }
  | { type: "sub"; amount: number }
  | { type: "reset" };

function assertNever(x: never): never {
  throw new Error("Unhandled: " + JSON.stringify(x));
}

function reduce(total: number, action: Action): number {
  switch (action.type) {
    case "add": return total + action.amount;
    case "sub": return total - action.amount;
    case "reset": return 0;
    default: return assertNever(action);
  }
}

<span class="c">// "as Action[]" is a type assertion (B2): the compiler trusts it and checks nothing</span>
const fromServer = JSON.parse(
  '[{"type":"add","amount":5},{"type":"double"},{"type":"sub","amount":2}]'
) as Action[];

let total = 10;
for (const a of fromServer) {
  try {
    total = reduce(total, a);
  } catch (e) {
    console.log((e as Error).message);
  }
}
console.log(total);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>13</code></li>
    <li data-choice="b"><code>Unhandled: {"type":"double"}</code> then <code>13</code></li>
    <li data-choice="c"><code>Unhandled: {"type":"double"}</code> then <code>15</code></li>
    <li data-choice="d"><code>NaN</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The first action adds 5, giving 15. The second has a
      <code>type</code> no case handles, so it falls to
      <code>default</code>, where the compiler believed nothing could
      arrive. <code>assertNever</code> throws, the loop's
      <code>catch</code> prints the message, and <code>total</code> stays
      15. The third subtracts 2, giving 13. Without the throw,
      <code>reduce</code> would have returned <code>undefined</code> and
      the next subtraction would have printed <code>NaN</code>.
    </p>
  </div>
</div>
<h4>Two other spellings</h4>
<p>
  You will meet two variations. Some code writes
  <code>const unreachable: never = s;</code> in the default branch,
  which fails to compile the same way. Newer code may write
  <code>s satisfies never;</code>, which gives
  "Type 'Rect' does not satisfy the expected type 'never'". Both are
  compile-time only, so pair them with a <code>throw</code> if bad data
  is possible.
</p>
<p>
  There is also an accidental check. If <code>area</code> has no
  <code>default</code> and its return type says <code>number</code>,
  forgetting a case gives "Function lacks ending return statement and
  return type does not include 'undefined'". It works, but the message
  does not name the missing member, and it disappears completely for a
  <code>switch</code> that returns nothing and only performs side
  effects. <code>assertNever</code> works in both situations.
</p>

<h3>Modelling state with unions instead of optional fields</h3>
<p>
  The most valuable everyday use of discriminated unions is describing
  something that moves through states. The classic case is loading data:
  a request has not started, is in flight, came back with data, or
  failed. Written the way most JavaScript first writes it:
</p>
<pre><code>type UserState = {
  loading: boolean;
  data?: User;
  error?: string;
};</code></pre>
<p>
  Count what this type allows. <code>loading</code> has 2 values,
  <code>data</code> is present or absent, <code>error</code> is present
  or absent: 2 &times; 2 &times; 2 = 8 combinations. Only 4 make sense
  (idle, loading, loaded, failed). The other 4 are nonsense the compiler
  is happy to accept:
</p>
<pre><code>const nonsense: UserState = {
  loading: true,
  data: { name: "Ana" },
  error: "timeout",
};                                <span class="c">// compiles: loading, loaded and failed at once</span></code></pre>
<p>
  Every piece of code that reads this state now has to guess a
  priority. Does the spinner win over the error? Is stale data shown
  under an error? Each component answers differently, and the bugs live
  in the gaps. The union version lists the 4 real states and nothing
  else, and each state carries only the data that exists in it:
</p>
<pre><code>type UserState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: User }
  | { status: "error"; error: string };</code></pre>
<p>
  Now the impossible states cannot be written down. A success without
  data is refused (<code>Property 'data' is missing</code>), a loading
  state with data is refused as an unknown property, and, best of all,
  code that reads <code>data</code> without first checking the status
  does not compile:
</p>
<pre><code>error TS2339: Property 'data' does not exist on type '{ status: "idle"; }
  | { status: "loading"; } | { status: "error"; error: string; }'.</code></pre>
<p>
  The message lists exactly the states where there is no data. The
  check you are forced to write is the check you should have written
  anyway.
</p>
<figure>
  <svg viewBox="0 0 680 270" class="dg" role="img" aria-label="State diagram: idle goes to loading on fetch; loading goes to success on resolve and to error on reject; success and error both go back to loading on fetch.">
    <g class="rough">
      <rect class="box" x="20" y="110" width="120" height="50" rx="8" />
      <rect class="boxy" x="220" y="110" width="140" height="50" rx="8" />
      <rect class="boxg" x="470" y="30" width="180" height="56" rx="8" />
      <rect class="boxr" x="470" y="184" width="180" height="56" rx="8" />
    </g>
    <line class="ln" x1="140" y1="135" x2="216" y2="135" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="124" x2="466" y2="68" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="146" x2="466" y2="202" marker-end="url(#arrow)" />
    <path class="ln dash" d="M 560 30 C 540 0, 320 0, 300 106" marker-end="url(#arrow)" />
    <path class="ln dash" d="M 560 240 C 540 270, 320 270, 300 164" marker-end="url(#arrow)" />
    <text class="lbl" x="80" y="140" text-anchor="middle">idle</text>
    <text class="lbl" x="290" y="140" text-anchor="middle">loading</text>
    <text class="lbl" x="560" y="56" text-anchor="middle">success</text>
    <text class="sm" x="560" y="76" text-anchor="middle">carries data</text>
    <text class="lbl" x="560" y="210" text-anchor="middle">error</text>
    <text class="sm" x="560" y="230" text-anchor="middle">carries error</text>
    <text class="sm" x="178" y="126" text-anchor="middle">fetch</text>
    <text class="sm" x="402" y="88">resolve</text>
    <text class="sm" x="402" y="192">reject</text>
    <text class="sm" x="380" y="22">fetch again</text>
    <text class="sm" x="380" y="262">retry</text>
  </svg>
  <figcaption>Four states, each a member of the union. The arrows are the only moves allowed; a function from (state, event) to the next state is where they live.</figcaption>
</figure>
<p>
  The arrows in the figure are best kept in one function that takes the
  current state and an event and returns the next state. Both arguments
  are discriminated unions, so both can be switched on, and any event
  that makes no sense in the current state can simply return the state
  unchanged:
</p>
<div class="try" data-lang="ts">
  <pre><code>type User = { name: string };
type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: User }
  | { status: "error"; error: string };
type Event =
  | { type: "fetch" }
  | { type: "resolve"; data: User }
  | { type: "reject"; error: string };

function next(state: State, event: Event): State {
  switch (event.type) {
    case "fetch":
      return state.status === "loading" ? state : { status: "loading" };
    case "resolve":
      return state.status === "loading" ? { status: "success", data: event.data } : state;
    case "reject":
      return state.status === "loading" ? { status: "error", error: event.error } : state;
  }
}

function view(state: State): string {
  switch (state.status) {
    case "idle": return "Press load";
    case "loading": return "Loading...";
    case "success": return "Hello, " + state.data.name;
    case "error": return "Failed: " + state.error;
  }
}

let s: State = { status: "idle" };
const events: Event[] = [
  { type: "resolve", data: { name: "too early" } },  <span class="c">// ignored: not loading</span>
  { type: "fetch" },
  { type: "reject", error: "timeout" },
  { type: "fetch" },
  { type: "resolve", data: { name: "Ana" } },
];
for (const e of events) {
  s = next(s, e);
  console.log(e.type.padEnd(8), "-&gt;", view(s));
}</code></pre>
</div>
<p class="sub">
  The early <code>resolve</code> is ignored because nothing is loading.
  Try adding a <code>{ type: "reset" }</code> member to
  <code>Event</code>: in an editor, <code>next</code> would now fail to
  compile ("Function lacks ending return statement") until you add the
  case.
</p>
<p>
  The payoff arrives when requirements change. Suppose the product
  wants to keep showing old data while a refresh is in flight. With
  optional fields you would allow <code>loading: true</code> next to
  <code>data</code> and hope every reader copes. With the union you add
  one deliberate member, <code>{ status: "refreshing"; data: User }</code>,
  and the exhaustiveness checks point at every <code>switch</code> that
  now needs to decide what refreshing looks like.
</p>
<p>
  The trade-off is a little more typing up front and an extra check
  before every read of <code>data</code>. For state that several parts
  of an app read, that is a bargain. For a two-field form where every
  combination really is valid, optional fields are fine: the union only
  earns its keep when some combinations are impossible.
</p>

<h3>Pitfalls and trade-offs</h3>
<h4>The tag widened to string</h4>
<p>
  An object literal stored in a <code>const</code> without an annotation
  gets property types widened to their general type, because properties
  of an object can be reassigned later. So the tag is no longer a
  literal:
</p>
<pre><code>const c = { kind: "circle", r: 1 };   <span class="c">// kind: string, not "circle"</span>
area(c);</code></pre>
<pre><code>error TS2345: Argument of type '{ kind: string; r: number; }' is not assignable
to parameter of type 'Shape'.
  ...
      Type 'string' is not assignable to type '"circle"'.</code></pre>
<p>
  Fix it by annotating the variable (<code>const c: Circle = ...</code>),
  by passing the literal straight into the call, or with
  <code>as const</code>. This is the same widening rule Basic types (B2)
  traced for <code>const o = { mode: "go" }</code>; a tag is simply where
  it bites hardest.
</p>

<h4>Where the bar binds</h4>
<p>
  <code>string | number[]</code> means "a string, or an array of
  numbers", not "an array of strings or numbers". The bar binds more
  loosely than the <code>[]</code>. There are three different types
  here, and they are easy to mix up:
</p>
<table>
  <tr><th>Type</th><th>Allows</th><th>Example value</th></tr>
  <tr><td><code>string | number[]</code></td><td>a string, or an array of numbers</td><td><code>"a"</code> or <code>[1, 2]</code></td></tr>
  <tr><td><code>(string | number)[]</code></td><td>one array that mixes both</td><td><code>[1, "a"]</code></td></tr>
  <tr><td><code>string[] | number[]</code></td><td>an array of all strings, or of all numbers</td><td><code>["a"]</code> or <code>[1]</code>, never <code>[1, "a"]</code></td></tr>
</table>

<h4>Tags that do not discriminate</h4>
<p>
  Narrowing by tag only works when the tag is a literal type in every
  member. A member whose tag is typed <code>string</code>, or a tag that
  is optional, matches any comparison, so the compiler cannot rule that
  member out and the switch stops narrowing usefully. Keep tags required
  and literal, and keep them unique across members.
</p>

<h4>The compiler's cost</h4>
<p>
  Unions of a few dozen members cost nothing you will notice. Unions
  generated from other types can grow into the thousands, and every
  comparison against them takes the compiler longer; very large ones
  are refused outright with a "too complex to represent" error. If an
  editor becomes sluggish around one type, a huge generated union is a
  good first suspect.
</p>

<h3>Interview questions</h3>
<p>
  Unions come up in nearly every TypeScript interview, usually through
  the four questions below.
</p>

<h4>1. What is the difference between a union and an intersection?</h4>
<p>
  <b>Model answer.</b> "<code>A | B</code> is a value that is one of the
  two: either an A or a B. <code>A &amp; B</code> is a value that is both
  at once. Thinking in sets of values, the union is the bigger set and
  the intersection is the overlap. That is why a union lets you use
  fewer properties, only those every member has, until you narrow,
  while an intersection of object types has every property of both."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying that <code>Fish | Bird</code> "has the properties of both". It
  is the opposite: a union guarantees only the shared properties, and
  the intersection is the one with all of them. Interviewers ask this
  precisely because the words "union" and "intersection" point the
  wrong way if you think about properties instead of values.
</div>
<p>
  <b>Follow-up: what is <code>string &amp; number</code>?</b> "It is
  <code>never</code>, because no value is both. It is not an error to
  write it; you only find out when nothing can be assigned. Inside an
  object, <code>{ id: string } &amp; { id: number }</code> gives an
  <code>id</code> of type <code>never</code>, and if the clashing
  properties are literal tags, the compiler reduces the whole
  intersection to <code>never</code>."
</p>

<h4>2. What is a discriminated union, and how do you make sure every case is handled?</h4>
<p>
  <b>Model answer.</b> "A union of object types that all share one
  property, the tag, whose type is a different literal in each member.
  Checking the tag with <code>===</code> or a <code>switch</code> narrows
  the value to exactly one member. To make the switch exhaustive I put a
  <code>default</code> that passes the value to
  <code>assertNever(x: never)</code>: if all cases are handled the value
  is <code>never</code> there, and if someone adds a member the call
  stops compiling and names the missing member."
</p>
<p>
  <b>Follow-up: why does assertNever throw if the compiler already
  checked?</b> "The compiler only checks values it can see. Data from
  JSON, storage or another service can carry a tag the types do not
  list, and a type assertion like <code>as Action</code> checks nothing.
  Throwing makes that a loud error with the value in the message,
  instead of a silent <code>undefined</code> that becomes
  <code>NaN</code> somewhere else."
</p>

<h4>3. How would you type the state of a data request?</h4>
<p>
  <b>Model answer.</b> "As a discriminated union on
  <code>status</code>: idle, loading, success with <code>data</code>,
  and error with <code>error</code>. Not as one object with a
  <code>loading</code> boolean and optional <code>data</code> and
  <code>error</code>, because that allows eight combinations when only
  four are real, and every reader has to guess what loading plus error
  means. With the union, the data simply does not exist until you have
  checked for success."
</p>
<p>
  <b>Follow-up: the product wants stale data shown during a
  refresh.</b> "I add a member, <code>{ status: "refreshing"; data }</code>,
  rather than loosening an existing one. Every <code>switch</code> with
  an exhaustiveness check now fails to compile until it decides how to
  show the refresh, so the compiler hands me the list of places to
  update."
</p>

<h4>4. When would you use an intersection, and when interface extends?</h4>
<p>
  <b>Model answer.</b> "For composing plain object shapes the result is
  the same. I reach for <code>extends</code> when I am declaring a named
  object type that builds on another, because it reports a conflicting
  property at the declaration and the compiler handles interface
  hierarchies efficiently. I use <code>&amp;</code> for one-off
  combinations, like a function parameter that must be both a
  <code>Post</code> and <code>Timestamped</code>, and when one side is
  not an interface, such as a union."
</p>
<p>
  <b>Follow-up: what does <code>Object.assign(a, b)</code> return when
  both have <code>id</code> with different types?</b> "Its declared
  return type is the intersection of its arguments, so <code>id</code>
  is typed <code>never</code>. At run time the later object wins and
  <code>id</code> is a normal value. The types are telling me the merge
  is a mistake; nothing stops it from running."
</p>

<p><b>How to recognise a union question in the wild:</b></p>
<ul>
  <li>"Property X does not exist on type 'A | B'" with a second line naming one member: you need to narrow before using X.</li>
  <li>An object with a boolean flag and several optional fields that are only meaningful in some combinations: a union of states waiting to be written.</li>
  <li>A property typed <code>never</code>, or "was reduced to 'never'": two intersected types disagree about a property.</li>
  <li>"Argument of type 'X' is not assignable to parameter of type 'never'" in a <code>default</code> branch: a member was added and this switch does not handle it.</li>
  <li>"Type 'string' is not assignable to type '"circle"'": a tag was widened because an object literal was stored without an annotation.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A union is one of
  several types, so I can only use what they all share until a check
  narrows it. An intersection is all of them at once, and conflicting
  members become <code>never</code>. For anything with cases I use a
  discriminated union with a literal tag, and I end every switch on it
  with <code>assertNever</code> so a new case fails to compile."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>State the union rule, and use it to explain why <code>Fish | Bird</code> allows <code>name</code> but not <code>swim</code>.</li>
    <li>Say which way assignment works between <code>string</code> and <code>string | number</code>, and why.</li>
    <li>Narrow a <code>string | number | null</code> with <code>typeof</code> and <code>===</code>, and explain why <code>!v</code> is not a <code>null</code> check.</li>
    <li>Build a type from pieces with <code>&amp;</code>, and predict what happens when two pieces disagree about a property.</li>
    <li>Draw union and intersection as sets of values, and place <code>never</code> and <code>unknown</code> in the picture.</li>
    <li>Write a discriminated union with a <code>switch</code> and an <code>assertNever</code> default, and say what error appears when a member is added.</li>
    <li>Rewrite an object with a <code>loading</code> flag and optional fields as a union of states, and count the impossible states you removed.</li>
    <li>Explain why <code>const c = { kind: "circle", r: 1 }</code> is not accepted as a <code>Shape</code>, and give two fixes.</li>
  </ul>
</div>`,
};
