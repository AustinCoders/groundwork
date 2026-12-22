import type { Chapter } from "../types";

export const tsConditionalRecursiveTypes: Chapter = {
  id: "ts-conditional-recursive-types",
  num: "A2",
  title: "Conditional & recursive types",
  short: "Conditional & recursive types",
  levels: ["advanced"],
  prerequisites: [
    "ts-mapped-conditional",
    "ts-generics",
    "ts-utility-types",
    "ts-enums-literals",
    "ts-interfaces-aliases",
  ],
  practice: ["ex-tsrec-is-json", "ex-tsrec-get-path", "ex-tsrec-set-path", "ex-tsrec-deep-merge"],
  ready: true,
  subtitle:
    "Types that call themselves: walking nested objects, tuples and strings, and the limits the compiler puts on how far they go.",
  body: `<h3>A type that refers to itself</h3>
<p>
  <a href="/typescript/ts-mapped-conditional">Mapped and conditional types</a>
  ended with one self-reference: <code>MyAwaited</code> called itself until
  no promise was left. This chapter makes that the main tool. A
  <b>recursive type</b> is a type whose definition mentions its own name,
  and it is the only way to describe data whose depth you do not know in
  advance: JSON, a file tree, a comment thread, a nested config object.
</p>
<p>
  Start with JSON. A JSON value is a string, a number, a boolean,
  <code>null</code>, an array of JSON values, or an object whose values are
  JSON values. The definition in words is already recursive, and the type
  says exactly the same thing:
</p>
<pre><code>type Json =
  | string | number | boolean | null
  | Json[]
  | { [key: string]: Json };

const ok: Json = { id: 7, tags: ["a", "b"], owner: { name: "ana", admin: false }, deleted: null };
const when: Json = { when: new Date() };
const save: Json = { save() {} };</code></pre>
<p>
  The first value checks at every depth. The other two fail, and the
  compiler explains how far down it went before it gave up:
</p>
<pre><code>error TS2322: Type '{ when: Date; }' is not assignable to type 'Json'.
  Types of property 'when' are incompatible.
    Type 'Date' is not assignable to type 'Json | undefined'.
      Type 'Date' is not assignable to type '{ [key: string]: Json; }'.
        Index signature for type 'string' is missing in type 'Date'.

error TS2322: Type '{ save(): void; }' is not assignable to type 'Json'.
  Types of property 'save' are incompatible.
    Type '() =&gt; void' is not assignable to type 'Json | undefined'.</code></pre>
<p>
  A <code>Date</code> is an object, but it is declared as an interface,
  and an interface does not get the implicit index signature that would let
  it match <code>{ [key: string]: Json }</code>. That is the right answer
  for JSON, because a date does not survive the trip:
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log(JSON.stringify({
  a: undefined,
  b: () =&gt; 1,
  c: new Date(0),
  d: new Map([["k", 1]]),
  e: [undefined, NaN],
}));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>{"a":null,"b":null,"c":"1970-01-01T00:00:00.000Z","d":{"k":1},"e":[null,null]}</code></li>
    <li data-choice="b"><code>{"c":{},"d":{},"e":[]}</code></li>
    <li data-choice="c"><code>{"c":"1970-01-01T00:00:00.000Z","d":{},"e":[null,null]}</code></li>
    <li data-choice="d"><code>{"c":"1970-01-01T00:00:00.000Z","d":[["k",1]],"e":[null,"NaN"]}</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Properties holding <code>undefined</code> or a function are left out
      of objects. A <code>Date</code> has a <code>toJSON</code> method, so it
      turns into a string, and comes back from <code>JSON.parse</code> as a
      string, not a date. A <code>Map</code> keeps its entries in internal
      slots, not properties, so it becomes <code>{}</code>. Inside arrays,
      <code>undefined</code> and <code>NaN</code> both become
      <code>null</code>. Every one of these is a value the <code>Json</code>
      type rejects, for a reason you can now see.
    </p>
  </div>
</div>

<h4>Why some self-references are allowed and others are not</h4>
<p>
  Not every self-reference works. This one is refused outright:
</p>
<pre><code>type Loop = Loop | string;

error TS2456: Type alias 'Loop' circularly references itself.</code></pre>
<p>
  The difference is <em>where</em> the name appears. To know what
  <code>Loop</code> is, the compiler must first know every member of the
  union, and one member is <code>Loop</code> itself, so there is no first
  step. In <code>Json</code>, the name only appears inside an array type
  and inside a property's type. The compiler can record "an array of
  something called <code>Json</code>" without expanding it, and expands it
  only when a check reaches that element. Those positions are
  <b>deferred</b>: object members, array and tuple elements, and type
  arguments of generic interfaces and classes. Since TypeScript 3.7,
  type aliases may recurse through them; before that, recursive data
  needed an interface, which has always been allowed to name itself
  because its members are deferred by nature.
</p>
<p>
  Trees and lists are the same pattern with a generic parameter:
</p>
<pre><code>interface TreeNode&lt;T&gt; {
  value: T;
  children: TreeNode&lt;T&gt;[];
}

type List&lt;T&gt; = { head: T; tail: List&lt;T&gt; } | null;

const tree: TreeNode&lt;string&gt; = {
  value: "root",
  children: [{ value: "a", children: [] }],
};</code></pre>
<p>
  Each type stops somewhere at run time because the data stops: an empty
  <code>children</code> array, a <code>null</code> tail. The type itself
  never "ends"; it is a rule that each level must follow. Types that
  <em>compute</em> something, which is the rest of this chapter, are
  different: they run until their input is used up, and the compiler
  limits how long that may take.
</p>

<h3>Deep types over objects</h3>
<p>
  <code>Readonly&lt;T&gt;</code> and <code>Partial&lt;T&gt;</code> from
  <a href="/typescript/ts-utility-types">Utility types</a> touch only the
  top level. The deep versions apply the same mapping and then call
  themselves on every property's type:
</p>
<pre><code>type NaiveDeepReadonly&lt;T&gt; = { readonly [K in keyof T]: NaiveDeepReadonly&lt;T[K]&gt; };
type NaiveDeepPartial&lt;T&gt;  = { [K in keyof T]?: NaiveDeepPartial&lt;T[K]&gt; };</code></pre>
<p>
  Where does the recursion stop? Not in the definition: there is no
  condition in it. It stops because of a rule from the previous chapter: a
  homomorphic mapped type applied to a primitive returns the primitive
  unchanged. When the walk reaches <code>string</code> or
  <code>number</code>, the mapping does nothing and the recursion ends.
  The same rule maps arrays to arrays and tuples to tuples, so
  <code>number[]</code> becomes <code>readonly number[]</code> for free.
</p>

<h4>Where the naive version breaks</h4>
<p>
  Real objects hold more than plain data. Try it on a settings object with
  a callback, a date and a map:
</p>
<pre><code>interface Settings {
  theme: { color: string; sizes: number[] };
  onSave: (s: string) =&gt; void;
  created: Date;
  flags: Map&lt;string, { on: boolean }&gt;;
}

declare const r: NaiveDeepReadonly&lt;Settings&gt;;
r.theme.sizes.push(1);        <span class="c">// error, as intended</span>
r.onSave("x");                <span class="c">// error: not intended</span>
r.created.getTime();          <span class="c">// error: not intended</span>

error TS2339: Property 'push' does not exist on type 'readonly number[]'.
error TS2349: This expression is not callable.
  Type 'NaiveDeepReadonly&lt;(s: string) =&gt; void&gt;' has no call signatures.
error TS2349: This expression is not callable.
  Type 'NaiveDeepReadonly&lt;() =&gt; number&gt;' has no call signatures.</code></pre>
<p>
  The first error is the one you wanted. The other two are the type
  breaking your code. A function type has no properties of its own that
  <code>keyof</code> can see, so mapping over it produces
  <code>{}</code>, an object with no call signature. The callback can no
  longer be called. <code>Date</code> is an object made of methods, so
  every method is mapped, every method becomes <code>{}</code>, and
  <code>getTime</code> stops being callable too. <code>Map</code> fails
  the same way, and even if its methods survived, the values stored inside
  it are reached through <code>get()</code>, not through properties, so a
  property walk would never make them read-only.
</p>
<p>
  <code>NaiveDeepPartial</code> fails in the other direction: it lets bad
  data in. With every <code>Date</code> method made optional, an empty
  object is a perfectly good date:
</p>
<pre><code>const patch: NaiveDeepPartial&lt;Settings&gt; = {
  created: {},                    <span class="c">// accepted: "a Date with no methods"</span>
  theme: { sizes: [1, undefined] },   <span class="c">// accepted: a hole in the array</span>
};</code></pre>
<p>
  No error at all. The run-time version of the same mistake is just as
  quiet: a hand-written deep copy that walks <code>Object.keys</code>
  treats a date and a map the same way the naive type does.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function naiveCopy(value) {
  if (typeof value !== "object" || value === null) return value;
  const out = Array.isArray(value) ? [] : {};
  for (const key of Object.keys(value)) out[key] = naiveCopy(value[key]);
  return out;
}

const copy = naiveCopy({ when: new Date(0), tags: new Map([["a", 1]]), list: [1, [2]] });
console.log(JSON.stringify(copy));
console.log(typeof copy.when.getTime);
console.log(copy.tags.size);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>{"when":"1970-01-01T00:00:00.000Z","tags":{},"list":[1,[2]]}</code>, <code>function</code>, <code>1</code></li>
    <li data-choice="b"><code>{"when":{},"tags":{},"list":[1,[2]]}</code>, <code>undefined</code>, <code>undefined</code></li>
    <li data-choice="c"><code>{"when":{},"tags":{"a":1},"list":[1,[2]]}</code>, <code>undefined</code>, <code>1</code></li>
    <li data-choice="d">It throws a <code>TypeError</code> while copying the <code>Map</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A date and a map both have zero own enumerable keys: their data lives
      in internal slots, and their methods live on the prototype. So the
      copy of each is an empty plain object with no <code>getTime</code> and
      no <code>size</code>. Arrays come through because their indexes are
      ordinary keys. The naive type and the naive copy share one blind spot:
      they assume every object is a bag of properties.
    </p>
  </div>
</div>

<h4>A careful DeepReadonly</h4>
<p>
  The fix is to decide, before mapping, which types are <b>leaves</b>: values
  the walk must keep as they are. A chain of conditional types does that,
  one case per kind of value:
</p>
<pre><code>type Primitive = string | number | boolean | bigint | symbol | null | undefined;
type Leaf = Primitive | Date | RegExp | ((...args: any[]) =&gt; unknown);

type DeepReadonly&lt;T&gt; =
  T extends Leaf ? T :
  T extends Map&lt;infer K, infer V&gt; ? ReadonlyMap&lt;DeepReadonly&lt;K&gt;, DeepReadonly&lt;V&gt;&gt; :
  T extends Set&lt;infer U&gt; ? ReadonlySet&lt;DeepReadonly&lt;U&gt;&gt; :
  T extends readonly unknown[]
    ? number extends T["length"]
      ? ReadonlyArray&lt;DeepReadonly&lt;T[number]&gt;&gt;      <span class="c">// an array of unknown length</span>
      : { readonly [K in keyof T]: DeepReadonly&lt;T[K]&gt; }  <span class="c">// a tuple: keep each position</span>
    : { readonly [K in keyof T]: DeepReadonly&lt;T[K]&gt; };</code></pre>
<p>
  Read it top to bottom, like an <code>if</code>/<code>else if</code> chain.
  Leaves come back untouched, so callbacks stay callable and a
  <code>Date</code> keeps its methods. A <code>Map</code> becomes a
  <code>ReadonlyMap</code>, the standard library's interface without
  <code>set</code>, <code>delete</code> and <code>clear</code>, and its keys
  and values are walked through <code>infer</code>. Because the checked type
  is a bare <code>T</code>, the whole chain distributes over unions, so
  <code>DeepReadonly&lt;{ deep: string } | null&gt;</code> handles each
  member separately.
</p>
<p>
  The array branch needs a word. <code>T["length"]</code> is a literal such
  as <code>2</code> for a tuple and plain <code>number</code> for an array,
  so <code>number extends T["length"]</code> asks "is this an array of
  unknown length?". Tuples go through the mapping and keep their positions.
  Arrays go through <code>ReadonlyArray&lt;...&gt;</code> for a less
  obvious reason: the mapping version builds the new array's element type
  straight away, while a type argument of a named generic is deferred, like
  the positions that made <code>Json</code> legal. That matters for a type
  that contains itself through an array. With the mapping alone,
  <code>DeepReadonly&lt;Json&gt;</code> fails with error TS2589 (met
  properly later in this chapter); with the <code>ReadonlyArray</code>
  branch it works.
</p>
<pre><code>declare const s: DeepReadonly&lt;Settings&gt;;
s.onSave("ok");                 <span class="c">// fine: functions are leaves</span>
s.created.getTime();            <span class="c">// fine: Date is a leaf</span>
s.flags.get("a")!.on = false;   <span class="c">// error TS2540: Cannot assign to 'on' because it is a read-only property.</span>
s.flags.set("b", { on: true }); <span class="c">// error TS2339, below</span>

error TS2339: Property 'set' does not exist on type 'ReadonlyMap&lt;string, { readonly on: boolean; }&gt;'.</code></pre>
<p>
  Two things the careful version still does not do. It says nothing about
  class instances with private state, which it maps like any object. And it
  changes nothing at run time: the object is as writable as it ever was.
  The run-time half is <code>deepFreeze</code>, which you wrote in the
  Utility types practice.
</p>

<h4>DeepPartial and the patch it describes</h4>
<p>
  <code>DeepPartial</code> follows the same plan, with one design decision
  of its own: what does it mean to leave out part of an array? A settings
  patch almost never says "change element 2 and keep the rest"; it sends a
  new array. So arrays keep their elements required and only the objects
  inside them become partial:
</p>
<pre><code>type DeepPartial&lt;T&gt; =
  T extends Leaf ? T :
  T extends readonly unknown[] ? { [K in keyof T]: DeepPartial&lt;T[K]&gt; } :
  T extends Map&lt;infer K, infer V&gt; ? Map&lt;K, DeepPartial&lt;V&gt;&gt; :
  { [K in keyof T]?: DeepPartial&lt;T[K]&gt; };

const patch: DeepPartial&lt;Settings&gt; = { created: {}, theme: { sizes: [1, undefined] } };

error TS2740: Type '{}' is missing the following properties from type 'Date': toDateString, toTimeString, toLocaleDateString, toLocaleTimeString, and 37 more.
error TS2322: Type 'undefined' is not assignable to type 'number'.</code></pre>
<p>
  Both holes from the naive version are closed. The array branch has no
  <code>?</code>, so the mapping keeps each element required while still
  walking into it. A type like this describes a patch, but something has to
  apply it: a merge that recurses into plain objects and replaces
  everything else. That is the "Apply a DeepPartial patch" exercise, and its
  rules are this type's rules, written as code.
</p>

<h3>Recursion over tuples</h3>
<p>
  Objects are walked with mapped types. Tuples are walked the way a
  functional language walks a list: split off the first element, handle it,
  recurse on the rest. The pattern for that split is a variadic tuple type
  inside <code>infer</code>:
</p>
<pre><code>type Reverse&lt;T extends unknown[]&gt; =
  T extends [infer H, ...infer R] ? [...Reverse&lt;R&gt;, H] : [];

type R1 = Reverse&lt;[1, 2, 3]&gt;;   <span class="c">// [3, 2, 1]</span></code></pre>
<p>
  <code>[infer H, ...infer R]</code> matches any tuple with at least one
  element. <code>H</code> captures the first element and <code>R</code>
  captures the rest as a tuple. <code>[...A, B]</code> on the right-hand
  side builds a new tuple by spreading one tuple and adding an element,
  the type-level twin of array spread. The empty tuple does not match the
  pattern, so it takes the false branch, and that is the base case.
</p>

<h4>Dry run: Reverse&lt;[1, 2, 3]&gt;</h4>
<p>
  Follow the compiler. Each row is one instantiation of
  <code>Reverse</code>; the last column is the work that cannot finish
  until the inner call returns.
</p>
<table>
  <tr><th>Step</th><th>Evaluating</th><th>Matches <code>[infer H, ...infer R]</code>?</th><th>Result, or what it waits for</th></tr>
  <tr><td>1</td><td><code>Reverse&lt;[1, 2, 3]&gt;</code></td><td>yes: <code>H = 1</code>, <code>R = [2, 3]</code></td><td>waits: <code>[...Reverse&lt;[2, 3]&gt;, 1]</code></td></tr>
  <tr><td>2</td><td><code>Reverse&lt;[2, 3]&gt;</code></td><td>yes: <code>H = 2</code>, <code>R = [3]</code></td><td>waits: <code>[...Reverse&lt;[3]&gt;, 2]</code></td></tr>
  <tr><td>3</td><td><code>Reverse&lt;[3]&gt;</code></td><td>yes: <code>H = 3</code>, <code>R = []</code></td><td>waits: <code>[...Reverse&lt;[]&gt;, 3]</code></td></tr>
  <tr><td>4</td><td><code>Reverse&lt;[]&gt;</code></td><td>no</td><td><code>[]</code>, the base case</td></tr>
  <tr><td>5</td><td>back in step 3</td><td></td><td><code>[...[], 3]</code> = <code>[3]</code></td></tr>
  <tr><td>6</td><td>back in step 2</td><td></td><td><code>[...[3], 2]</code> = <code>[3, 2]</code></td></tr>
  <tr><td>7</td><td>back in step 1</td><td></td><td><code>[...[3, 2], 1]</code> = <code>[3, 2, 1]</code></td></tr>
</table>
<p class="sub">
  At step 4, three instantiations are open at once, each holding a spread it
  cannot finish yet. That pile of unfinished work grows with the length of
  the tuple, exactly like the call stack of a recursive function, and it is
  what the compiler's depth limit counts.
</p>

<p>
  The same shape builds most tuple utilities. <code>T["length"]</code> reads
  a tuple's length as a number literal, which is how type-level code
  counts. <code>Flatten</code> handles an element that is itself a tuple by
  flattening it first, and <code>Join</code> turns a tuple of strings into
  one string with a template literal type:
</p>
<pre><code>type Flatten&lt;T extends readonly unknown[]&gt; =
  T extends readonly [infer H, ...infer R]
    ? H extends readonly unknown[] ? [...Flatten&lt;H&gt;, ...Flatten&lt;R&gt;] : [H, ...Flatten&lt;R&gt;]
    : [];
type F = Flatten&lt;[1, [2, [3, [4]]], 5]&gt;;   <span class="c">// [1, 2, 3, 4, 5]</span>

type Join&lt;T extends readonly string[], D extends string&gt; =
  T extends [] ? "" :
  T extends [infer Only extends string] ? Only :
  T extends [infer H extends string, ...infer R extends string[]] ? &#96;&#36;{H}&#36;{D}&#36;{Join&lt;R, D&gt;}&#96; :
  string;
type J = Join&lt;["a", "b", "c"], "."&gt;;   <span class="c">// "a.b.c"</span></code></pre>
<p>
  <code>Join</code> uses <code>infer H extends string</code>, the
  constrained <code>infer</code> you met briefly in the previous chapter.
  Drop the constraint and the template refuses <code>H</code>, because
  nothing says it is a string:
</p>
<pre><code>error TS2322: Type 'H' is not assignable to type 'string | number | bigint | boolean | null | undefined'.</code></pre>
<p>
  Constrained <code>infer</code> gets its own section later.
</p>

<h4>Arrays that are not tuples</h4>
<p>
  Feed these types an ordinary array and they go quietly wrong:
</p>
<pre><code>type R2 = Reverse&lt;string[]&gt;;          <span class="c">// []</span>
type R3 = Reverse&lt;[1, ...string[]]&gt;;  <span class="c">// [1]</span>
type F2 = Flatten&lt;number[][]&gt;;        <span class="c">// []</span></code></pre>
<p>
  No error, just a wrong answer. <code>string[]</code> might be empty, so it
  is not assignable to <code>[infer H, ...infer R]</code>, and the false
  branch says "empty tuple". The pattern match cannot tell "nothing left"
  from "I do not know how many". Guard against it before matching, using
  the same <code>number extends T["length"]</code> test as
  <code>DeepReadonly</code>:
</p>
<pre><code>type Reverse&lt;T extends readonly unknown[]&gt; =
  number extends T["length"] ? T :      <span class="c">// unknown length: give it back unchanged</span>
  T extends readonly [infer H, ...infer R] ? [...Reverse&lt;R&gt;, H] : [];

type R4 = Reverse&lt;string[]&gt;;                 <span class="c">// string[]</span>
type R5 = Reverse&lt;readonly ["a", "b"]&gt;;      <span class="c">// ["b", "a"]</span></code></pre>
<p>
  Returning <code>T</code> is honest: a reversed <code>string[]</code> is
  still a <code>string[]</code>. The <code>readonly</code> in the pattern
  is there for the same reason as in the previous chapter's
  <code>ElementOf</code>: a pattern without it does not match readonly
  tuples, such as the ones <code>as const</code> produces.
</p>

<h3>Recursion over strings</h3>
<p>
  Template literal types, from
  <a href="/typescript/ts-enums-literals">Enums and literal types</a>, build
  strings out of other string types. Put <code>infer</code> inside one and
  it works the other way: it takes a string type apart.
</p>
<pre><code>type Head = "a.b.c" extends &#96;&#36;{infer H}.&#36;{infer T}&#96; ? [H, T] : never;
<span class="c">// ["a", "b.c"]</span>

type Pair = "abc" extends &#96;&#36;{infer A}&#36;{infer B}&#96; ? [A, B] : never;
<span class="c">// ["a", "bc"]</span></code></pre>
<p>
  The matching rule is simple and worth memorising. The compiler reads the
  pattern left to right. An <code>infer</code> that is followed by fixed
  text, such as the <code>.</code> after <code>H</code>, captures everything
  up to the <em>first</em> place that text appears. An <code>infer</code>
  followed directly by another <code>infer</code> captures exactly one
  character. The last <code>infer</code> takes whatever is left. So
  <code>H</code> is <code>"a"</code>, not <code>"a.b"</code>, and a split
  always cuts at the leftmost separator.
</p>
<p>
  Recursing on the rest gives <code>Split</code>, the type-level
  <code>String.prototype.split</code>:
</p>
<pre><code>type Split&lt;S extends string, D extends string&gt; =
  string extends S ? string[] :
  S extends &#96;&#36;{infer Head}&#36;{D}&#36;{infer Tail}&#96; ? [Head, ...Split&lt;Tail, D&gt;] : [S];

type S1 = Split&lt;"a.b.c", "."&gt;;    <span class="c">// ["a", "b", "c"]</span>
type S2 = Split&lt;"", "."&gt;;         <span class="c">// [""]</span>
type S3 = Split&lt;"a..b", "."&gt;;     <span class="c">// ["a", "", "b"]</span>
type S4 = Split&lt;string, "."&gt;;     <span class="c">// string[]</span></code></pre>
<p>
  The first line is the guard for strings that are not literals. Without
  it, <code>Split&lt;string, "."&gt;</code> gives <code>[string]</code>, a
  tuple of exactly one string, which claims far more than anyone knows:
  <code>string</code> does not match the pattern, so it falls into the base
  case. It is the same mistake as <code>Reverse&lt;string[]&gt;</code>,
  in string form.
</p>
<p>
  A type that copies a run-time function should agree with it on the edge
  cases, so check them against the real thing:
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>console.log(JSON.stringify("".split(".")));
console.log(JSON.stringify("a..b".split(".")));
console.log(JSON.stringify(".".split(".")));
console.log(JSON.stringify("a.b".split("")));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>[""]</code>, <code>["a","","b"]</code>, <code>["",""]</code>, <code>["a",".","b"]</code></li>
    <li data-choice="b"><code>[]</code>, <code>["a","b"]</code>, <code>[]</code>, <code>["a.b"]</code></li>
    <li data-choice="c"><code>[""]</code>, <code>["a","","b"]</code>, <code>[""]</code>, <code>["a",".","b"]</code></li>
    <li data-choice="d"><code>[]</code>, <code>["a","","b"]</code>, <code>["",""]</code>, <code>["a",".","b",""]</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Splitting an empty string gives one empty piece, two separators next
      to each other give an empty piece between them, and a lone separator
      gives two empty pieces. <code>Split</code> agrees on all three:
      <code>[""]</code>, <code>["a", "", "b"]</code> and
      <code>["", ""]</code>. They part company on the empty separator:
      the run-time split gives one piece per character, but the type gives
      <code>["a", ".", "b", ""]</code>, because an empty <code>D</code> turns
      the pattern into "one character, then the rest", and the last rest is
      <code>""</code>. If your type must accept any separator, handle
      <code>""</code> as its own case.
    </p>
  </div>
</div>

<p>
  Splitting, transforming and joining covers most string work at the type
  level. One more example shows all three at once, converting snake case to
  camel case, and it combines with key remapping from the previous chapter:
</p>
<pre><code>type SnakeToCamel&lt;S extends string&gt; =
  S extends &#96;&#36;{infer Head}_&#36;{infer Tail}&#96; ? &#96;&#36;{Head}&#36;{SnakeToCamel&lt;Capitalize&lt;Tail&gt;&gt;}&#96; : S;

type CamelKeys&lt;T&gt; = { [K in keyof T as K extends string ? SnakeToCamel&lt;K&gt; : K]: T[K] };

type Row = CamelKeys&lt;{ user_id: number; first_name: string }&gt;;
<span class="c">// { userId: number; firstName: string }</span></code></pre>

<h3>Typed dotted paths</h3>
<p>
  Libraries for forms, i18n and config often take a path as a string:
  <code>get(config, "db.port")</code>, <code>register("address.city")</code>.
  Typed as <code>string</code>, a typo is a run-time bug. With the pieces
  above, the path can be checked and the result typed. It takes two types:
  one that lists every valid path, and one that follows a path to its
  value.
</p>
<pre><code>type Paths&lt;T&gt; = T extends object
  ? { [K in keyof T &amp; string]: K | &#96;&#36;{K}.&#36;{Paths&lt;T[K]&gt;}&#96; }[keyof T &amp; string]
  : never;

type PathValue&lt;T, P extends string&gt; =
  P extends &#96;&#36;{infer K}.&#36;{infer Rest}&#96;
    ? K extends keyof T ? PathValue&lt;T[K], Rest&gt; : never
    : P extends keyof T ? T[P] : never;</code></pre>
<p>
  <code>Paths</code> is a mapped type used as a loop: for each key
  <code>K</code> it produces <code>K</code> itself, or <code>K</code>
  followed by a dot and any path inside <code>T[K]</code>. Indexing the
  mapped type with <code>[keyof T &amp; string]</code> collects all those
  answers into one union. <code>&amp; string</code> drops number and symbol
  keys, which cannot go into a template. At a primitive, <code>T extends
  object</code> fails and the result is <code>never</code>, and a template
  containing <code>never</code> is itself <code>never</code>, so the dotted
  branch vanishes at the leaves.
</p>
<p>
  <code>PathValue</code> is <code>Split</code> fused with indexing: peel off
  the first key, step into <code>T[K]</code>, recurse on the rest. Put
  together:
</p>
<pre><code>interface Config {
  db: { host: string; port: number };
  features: { search: { enabled: boolean } };
  name: string;
}

function get&lt;T, P extends Paths&lt;T&gt;&gt;(obj: T, path: P): PathValue&lt;T, P&gt; {
  return path.split(".").reduce&lt;any&gt;((value, key) =&gt; value?.[key], obj);
}

declare const config: Config;
const port = get(config, "db.port");      <span class="c">// number</span>
const typo = get(config, "db.hots");

error TS2345: Argument of type '"db.hots"' is not assignable to parameter of type '"db" | "features" | "name" | "db.host" | "db.port" | "features.search" | "features.search.enabled"'.</code></pre>
<p>
  The error lists every valid path, and in an editor the same union drives
  autocompletion. Notice the body: the <code>any</code> in
  <code>reduce&lt;any&gt;</code> is unavoidable. As the previous chapter
  showed, the checker cannot evaluate a conditional return type inside the
  generic function body, so the implementation is trusted, not checked.
  Keep such bodies tiny and test them.
</p>
<p>
  Two refinements make this usable on real data. Arrays: <code>keyof</code>
  of an array includes <code>length</code>, <code>push</code> and every
  other method, so the plain version offers paths like
  <code>"items.push"</code> and no <code>"items.0"</code>. Recursive data:
  on a <code>TreeNode</code>, the union of paths is infinite, and the
  compiler refuses it with error TS2615, whose message begins "Type of
  property 'children' circularly references itself in mapped type". The fix for both is a leaf check, an
  array branch using <code>&#36;{number}</code>, and a depth counter:
</p>
<pre><code>type Prev = [never, 0, 1, 2, 3, 4];

type Paths&lt;T, Depth extends number = 4&gt; =
  [Depth] extends [never] ? never :
  T extends Leaf ? never :
  T extends readonly (infer E)[]
    ? &#96;&#36;{number}&#96; | &#96;&#36;{number}.&#36;{Paths&lt;E, Prev[Depth]&gt;}&#96;
    : { [K in keyof T &amp; string]: K | &#96;&#36;{K}.&#36;{Paths&lt;T[K], Prev[Depth]&gt;}&#96; }[keyof T &amp; string];

interface Order { id: string; items: { sku: string; qty: number }[]; placed: Date }
type OrderPath = Paths&lt;Order&gt;;
<span class="c">// "id" | "items" | "placed" | &#96;items.&#36;{number}&#96; | &#96;items.&#36;{number}.sku&#96; | &#96;items.&#36;{number}.qty&#96;</span></code></pre>
<p>
  <code>Prev</code> is a lookup table: <code>Prev[4]</code> is
  <code>3</code>, and so on down to <code>Prev[0]</code>, which is
  <code>never</code>. Each level passes <code>Prev[Depth]</code> down, and
  when <code>Depth</code> reaches <code>never</code> the walk stops. The
  brackets in <code>[Depth] extends [never]</code> switch distribution off,
  as in the previous chapter, so the test really asks "is this
  <code>never</code>?". Here a bare <code>Depth extends never</code> would
  happen to give the same answer, since distributing over the empty union
  also gives <code>never</code>, but the bracketed form keeps working if
  that branch ever returns something else.
</p>
<p>
  <code>&#96;&#36;{number}&#96;</code> is a template type that accepts any
  string JavaScript reads as a finite number. <code>"items.0.sku"</code>
  matches and <code>"items.first.sku"</code> does not, but so do
  <code>"items.007.sku"</code>, <code>"items.-1.sku"</code> and
  <code>"items.1e3.sku"</code>. The type is looser than a real index check,
  a gap the run-time code must close; the section on constrained
  <code>infer</code> shows the stricter test.
</p>
<p>
  Run the run-time twin. <code>paths</code> lists exactly what the type
  allows, and <code>getPath</code> is what the typed <code>get</code> does
  underneath:
</p>
<div class="try">
  <pre><code>function paths(value, prefix = "") {
  if (typeof value !== "object" || value === null || value instanceof Date) return [];
  const out = [];
  for (const [key, child] of Object.entries(value)) {
    const path = prefix + key;
    out.push(path, ...paths(child, path + "."));
  }
  return out;
}

function getPath(obj, path) {
  let current = obj;
  for (const key of path.split(".")) {
    if (current === null || current === undefined) return undefined;
    current = current[key];
  }
  return current;
}

const order = { id: "o1", items: [{ sku: "a1", qty: 2 }], placed: new Date(0) };
console.log(paths(order).join("  "));
console.log(getPath(order, "items.0.sku"));
console.log(getPath(order, "items.3.sku"));</code></pre>
</div>
<p class="sub">
  The run-time list holds <code>items.0</code> where the type holds
  <code>&#96;items.&#36;{number}&#96;</code>: the code sees the one element
  that exists, the type covers any index. Try adding a second item, or a
  <code>null</code> field, and see which paths appear. The exercises ask
  for a stricter <code>getPath</code> that follows own properties only.
</p>

<h3>infer with an extends constraint</h3>
<p>
  <code>Join</code> above used <code>infer H extends string</code>. Since
  TypeScript 4.7 an <code>infer</code> can carry a constraint, and the match
  succeeds only if the captured part satisfies it. Before that, you needed a
  second conditional inside the first:
</p>
<pre><code>type FirstNested&lt;T&gt; =
  T extends [infer H, ...unknown[]] ? (H extends string ? H : "not a string") : "empty";

type FirstConstrained&lt;T&gt; =
  T extends [infer H extends string, ...unknown[]] ? H : "not a string, or empty";

type A = FirstNested&lt;[1, "a"]&gt;;        <span class="c">// "not a string"</span>
type B = FirstConstrained&lt;[1, "a"]&gt;;   <span class="c">// "not a string, or empty"</span></code></pre>
<p>
  The two are not the same. With the nested form, a failed check on
  <code>H</code> goes to the <em>inner</em> false branch, so you can tell
  "wrong type" from "no element". With the constraint, a failed check makes
  the whole pattern fail, and both cases land in the one false branch.
  Usually that is what you want, and the shorter code is easier to keep in
  tail position, which the next section explains.
</p>
<p>
  The most useful constraint is a primitive one inside a template. With
  <code>infer N extends number</code>, the compiler turns the matched text
  into a number literal type, which is how a type can read the index in
  <code>"items.0.sku"</code>:
</p>
<pre><code>type ToNumber&lt;S extends string&gt; = S extends &#96;&#36;{infer N extends number}&#96; ? N : never;

type N1 = ToNumber&lt;"42"&gt;;    <span class="c">// 42</span>
type N2 = ToNumber&lt;"-5"&gt;;    <span class="c">// -5</span>
type N3 = ToNumber&lt;"007"&gt;;   <span class="c">// number</span>
type N4 = ToNumber&lt;"1e3"&gt;;   <span class="c">// number</span>
type N5 = ToNumber&lt;"abc"&gt;;   <span class="c">// never</span>
type N6 = ToNumber&lt;""&gt;;      <span class="c">// never</span>

type Segments&lt;P extends string&gt; =
  P extends &#96;&#36;{infer Head}.&#36;{infer Rest}&#96; ? [Seg&lt;Head&gt;, ...Segments&lt;Rest&gt;] : [Seg&lt;P&gt;];
type Seg&lt;S extends string&gt; = S extends &#96;&#36;{infer N extends number}&#96; ? N : S;

type Sg = Segments&lt;"items.0.sku"&gt;;   <span class="c">// ["items", 0, "sku"]</span></code></pre>
<p>
  Why is <code>"007"</code> only <code>number</code>? The literal
  <code>7</code> prints as <code>"7"</code>, not <code>"007"</code>, so
  turning the text into the literal <code>7</code> would lose information.
  The compiler produces a literal only when converting it back to a string
  gives the same text; otherwise it keeps the constraint itself,
  <code>number</code>. That parsing of literals inside templates was
  refined in TypeScript 4.8, the release after constraints on
  <code>infer</code> arrived. The run-time version of the round trip is one
  line, and it is the right test whenever code must decide whether a path
  segment is an array index:
</p>

<div class="predict" data-answer="d">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const segs = ["42", "007", "", " 1", "1e3", "-5"];
console.log(segs.map((s) =&gt; Number(s)).join(","));
console.log(segs.map((s) =&gt; String(Number(s)) === s).join(","));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>42,7,NaN,NaN,1000,-5</code> then <code>true,false,false,false,false,true</code></li>
    <li data-choice="b"><code>42,7,0,1,1000,-5</code> then <code>true,true,false,true,true,true</code></li>
    <li data-choice="c"><code>42,NaN,0,NaN,1000,-5</code> then <code>true,false,true,false,false,true</code></li>
    <li data-choice="d"><code>42,7,0,1,1000,-5</code> then <code>true,false,false,false,false,true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Number</code> is forgiving: it ignores leading zeros and
      surrounding spaces, reads exponents, and turns the empty string into
      <code>0</code>. A check like <code>!Number.isNaN(Number(s))</code>
      would accept all six. The round trip accepts only text that is
      exactly how the number prints, the same rule the compiler applies, so
      <code>"007"</code>, <code>""</code>, <code>" 1"</code> and
      <code>"1e3"</code> fail. For an array index, also require an integer
      that is not negative, which rules out <code>"-5"</code>.
    </p>
  </div>
</div>

<h3>How deep the compiler will go</h3>
<p>
  A recursive type is a program that runs inside the compiler, and the
  compiler has to protect itself from programs that never stop. This one
  never does, because the string grows forever:
</p>
<pre><code>type Forever&lt;T extends string&gt; = T extends string ? Forever&lt;&#96;&#36;{T}!&#96;&gt; : never;
type F = Forever&lt;"a"&gt;;

error TS2589: Type instantiation is excessively deep and possibly infinite.</code></pre>
<p>
  The same error appears for recursion that would stop, just too late. The
  <code>Reverse</code> from the dry run is fine on short tuples. With the
  compiler this chapter was checked against (TypeScript 5.9), it reversed a
  48-element tuple and failed with TS2589 on a 49-element one. The error is
  reported where the type is <em>used</em> with a long input, not where it
  is defined, so a library type that passed every test can fail in a
  user's project the first time someone feeds it bigger data.
</p>
<p>
  The exact limits are internal numbers that have changed between releases.
  Treat "a few dozen levels" as the budget for recursion that leaves work
  pending, and measure if you are near it.
</p>

<h4>Tail position and the accumulator</h4>
<p>
  The dry run showed why <code>Reverse</code> runs out: every level leaves
  a spread waiting for the level below. Since TypeScript 4.5, the compiler
  can avoid that pile when nothing is waiting. If a branch of a conditional
  type is <em>only</em> another instantiation of the same conditional type,
  not wrapped in a tuple, a template, a union or anything else, the call is
  in <b>tail position</b>. The compiler then evaluates it as a loop: it
  replaces the current arguments and goes round again instead of opening a
  new level.
</p>
<p>
  Most recursive types can be rewritten into tail position by carrying the
  partial result along in an extra parameter, the <b>accumulator</b>, so
  that nothing is left to do after the recursive call:
</p>
<pre><code>type ReverseAcc&lt;T extends unknown[], Acc extends unknown[] = []&gt; =
  T extends [infer H, ...infer R] ? ReverseAcc&lt;R, [H, ...Acc]&gt; : Acc;

type SplitAcc&lt;S extends string, D extends string, Acc extends string[] = []&gt; =
  S extends &#96;&#36;{infer Head}&#36;{D}&#36;{infer Tail}&#96;
    ? SplitAcc&lt;Tail, D, [...Acc, Head]&gt;
    : [...Acc, S];</code></pre>
<p>
  <code>ReverseAcc&lt;[1, 2, 3]&gt;</code> runs as
  <code>([1, 2, 3], [])</code>, then <code>([2, 3], [1])</code>, then
  <code>([3], [2, 1])</code>, then <code>([], [3, 2, 1])</code>, and the
  false branch returns the accumulator. Each step is complete when it
  hands over. Measured with the same compiler, the accumulator version
  reversed a 999-element tuple and failed at 1,000, and
  <code>SplitAcc</code> split a 300-segment string where the pending
  <code>Split</code> failed with TS2589. A branch may also nest further
  conditionals, as long as each path through them ends in the bare
  recursive call.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="Left: non-tail Reverse of 1, 2, 3 opens three nested levels, each waiting to append its head after the inner result, then unwinds. Right: tail-recursive ReverseAcc moves through four flat steps, carrying the accumulator, with nothing waiting.">
    <g class="rough">
      <rect class="box" x="20" y="50" width="300" height="240" rx="8" />
      <rect class="boxy" x="40" y="90" width="260" height="190" rx="8" />
      <rect class="boxy" x="60" y="140" width="220" height="130" rx="8" />
      <rect class="boxy" x="80" y="190" width="180" height="70" rx="8" />
      <rect class="boxg" x="100" y="222" width="140" height="30" rx="6" />
      <rect class="boxg" x="390" y="60" width="290" height="44" rx="8" />
      <rect class="boxg" x="390" y="124" width="290" height="44" rx="8" />
      <rect class="boxg" x="390" y="188" width="290" height="44" rx="8" />
      <rect class="boxg" x="390" y="252" width="290" height="44" rx="8" />
    </g>
    <line class="ln" x1="535" y1="104" x2="535" y2="121" marker-end="url(#arrow)" />
    <line class="ln" x1="535" y1="168" x2="535" y2="185" marker-end="url(#arrow)" />
    <line class="ln" x1="535" y1="232" x2="535" y2="249" marker-end="url(#arrow)" />
    <text class="lbl" x="170" y="34" text-anchor="middle" style="font-size:15px">Reverse: work left pending</text>
    <text class="lbl" x="535" y="34" text-anchor="middle" style="font-size:15px">ReverseAcc: tail position</text>
    <text class="sm" x="170" y="76" text-anchor="middle">Reverse&lt;[1,2,3]&gt; waits to add 1</text>
    <text class="sm" x="170" y="118" text-anchor="middle">Reverse&lt;[2,3]&gt; waits to add 2</text>
    <text class="sm" x="170" y="168" text-anchor="middle">Reverse&lt;[3]&gt; waits to add 3</text>
    <text class="sm" x="170" y="212" text-anchor="middle">Reverse&lt;[]&gt;</text>
    <text class="sm" x="170" y="242" text-anchor="middle">base case: []</text>
    <text class="sm" x="535" y="87" text-anchor="middle">T = [1, 2, 3]   Acc = []</text>
    <text class="sm" x="535" y="151" text-anchor="middle">T = [2, 3]   Acc = [1]</text>
    <text class="sm" x="535" y="215" text-anchor="middle">T = [3]   Acc = [2, 1]</text>
    <text class="sm" x="535" y="279" text-anchor="middle">T = []   return Acc = [3, 2, 1]</text>
    <text class="sm" x="170" y="312" text-anchor="middle">depth grows with the input: limit near 50</text>
    <text class="sm" x="535" y="318" text-anchor="middle">one level, reused: limit near 1,000</text>
  </svg>
  <figcaption>The same answer, two shapes. Nested boxes are levels that cannot finish until the one inside them does; flat boxes each finish before the next begins, so the compiler can reuse one level.</figcaption>
</figure>

<p>
  This is the type-level version of tail-call elimination, and it is worth
  comparing with run-time JavaScript, where you usually do not get it.
  The ECMAScript specification describes proper tail calls in strict mode,
  but most engines never shipped them, so a deep recursion in JavaScript
  overflows the stack whether or not it is written in tail form. The fix
  there is the same idea taken one step further: replace the recursion with
  a loop and keep the accumulator in a variable.
</p>
<div class="try">
  <pre><code>function depthRec(n) {
  return n === 0 ? 0 : 1 + depthRec(n - 1);   <span class="c">// work pending after the call</span>
}

function depthLoop(n) {
  let acc = 0;                                <span class="c">// the accumulator</span>
  while (n &gt; 0) { n -= 1; acc += 1; }
  return acc;
}

try {
  console.log(depthRec(1000000));
} catch (err) {
  console.log("recursive:", err.name);
}
console.log("loop:", depthLoop(1000000));</code></pre>
</div>
<p class="sub">
  The recursive version throws a <code>RangeError</code> for a call stack
  that is too deep; the loop needs no stack at all. Lower the number until
  the recursive call succeeds to find your engine's limit.
</p>

<h3>Keeping recursive types fast</h3>
<p>
  Depth is one limit; the other is plain work. Every distinct
  instantiation, an alias plus the exact arguments it was given, is
  computed once and cached, so the cost of a recursive type is roughly the
  number of distinct instantiations it creates. You can see that number:
  <code>tsc --extendedDiagnostics</code> prints an
  <code>Instantiations</code> line along with check time and memory, and
  <code>tsc --generateTrace &lt;dir&gt;</code> records which types took the
  time.
</p>
<p>
  Here is what it shows for <code>get</code> on a generated object type
  five keys wide and six levels deep, which has about 19,500 paths. The
  instantiation counts are exact; the times are from one machine and only
  show the scale.
</p>
<table>
  <tr><th>Version of <code>get</code></th><th>Instantiations</th><th>Check time</th></tr>
  <tr><td><code>P extends Paths&lt;T&gt;</code>, no depth cap</td><td>207,482</td><td>0.65 s</td></tr>
  <tr><td><code>P extends Paths&lt;T&gt;</code> with a depth cap of 3</td><td>12,035</td><td>0.15 s</td></tr>
  <tr><td>Validate only the path that was passed</td><td>240</td><td>0.13 s</td></tr>
</table>
<p>
  The last row turns the problem around. Instead of listing every path and
  asking whether the argument is one of them, it checks the one path it was
  given, at a cost proportional to the path's length:
</p>
<pre><code>type ValidPath&lt;T, P extends string&gt; = [PathValue&lt;T, P&gt;] extends [never] ? never : P;

declare function get&lt;T, P extends string&gt;(obj: T, path: ValidPath&lt;T, P&gt;): PathValue&lt;T, P&gt;;

declare const big: Big;   <span class="c">// the generated type from the table</span>
get(big, "k0.k9");

error TS2345: Argument of type '"k0.k9"' is not assignable to parameter of type 'never'.</code></pre>
<p>
  The price is the error message and the editor: no list of valid paths,
  no autocompletion. That is the usual trade, and it gives a short list of
  habits:
</p>
<ul>
  <li><b>Check leaves first.</b> Putting <code>T extends Leaf ? T</code> at
  the top stops the walk at primitives, functions and dates before any
  mapping runs.</li>
  <li><b>Cap the depth</b> of anything that enumerates, such as
  <code>Paths</code>, with a counter like <code>Prev</code>. Unbounded
  enumeration over recursive data does not finish at all.</li>
  <li><b>Validate instead of enumerating</b> when the object types are large
  or generated, and accept the plainer error.</li>
  <li><b>Use an accumulator</b> for anything that walks a long tuple or
  string, so the recursion runs in tail position.</li>
  <li><b>Watch for cross products.</b> A template with several unions in it
  has as many members as the product of their sizes. Four digit
  placeholders, 10,000 members, are fine; with this compiler, 90,000
  members passed and 100,000 failed with TS2590, "Expression produces a
  union type that is too complex to represent".</li>
  <li><b>Name and reuse results.</b> <code>type ConfigPath =
  Paths&lt;Config&gt;</code> computed once is cheaper to read, and kinder in
  hovers, than the same expression repeated in ten signatures.</li>
</ul>
<p>
  The bigger habit is restraint. Type-level code has no debugger, its
  errors print whole unions, and the next developer has to read it. A deep
  type earns its place at a boundary many callers use, such as a typed
  <code>get</code>, a form library or an API client. For one internal call
  site, a plain type and a test are usually the better trade. Measuring a
  whole project's build is the subject of
  <a href="/typescript/ts-build-performance">Type-checking performance</a>.
</p>

<h3>Interview questions</h3>
<p>
  Interviews for library or platform roles ask you to write one of these
  types on a whiteboard, then probe its edges. These four come up most.
</p>

<h4>1. Write DeepReadonly. What goes wrong with functions, Date and Map?</h4>
<p>
  <b>Model answer.</b> "The first draft is a homomorphic mapped type that
  calls itself: <code>{ readonly [K in keyof T]: DeepReadonly&lt;T[K]&gt; }</code>.
  It stops at primitives because a homomorphic mapping returns them
  unchanged. But it maps everything else, so a function becomes
  <code>{}</code> and loses its call signature, a <code>Date</code>'s
  methods stop being callable, and a <code>Map</code>'s contents are never
  reached. So I add a conditional chain in front: leaves such as
  primitives, functions and dates are returned as they are, a
  <code>Map</code> becomes a <code>ReadonlyMap</code> of deep-readonly keys
  and values, and only plain objects, arrays and tuples are mapped."
</p>
<p>
  <b>Follow-up: why does DeepReadonly&lt;Json&gt; hit TS2589?</b> "Json
  contains itself through <code>Json[]</code>. Mapping over an array type
  builds the new element type immediately, which means instantiating
  <code>DeepReadonly&lt;Json&gt;</code> again while it is still being
  built. Routing arrays through <code>ReadonlyArray&lt;DeepReadonly&lt;T[number]&gt;&gt;</code>
  defers the element type, the same way the original alias was allowed to
  recurse, and keeps the mapping only for tuples."
</p>

<h4>2. What does "Type instantiation is excessively deep and possibly infinite" mean?</h4>
<p>
  <b>Model answer.</b> "It is TS2589: a recursive type nested deeper than the
  compiler allows. Either the recursion really never ends, for example it
  grows its input instead of shrinking it, or it ends too late, typically a
  pending recursion over a long tuple or string. I check the base case
  first, then rewrite the recursion with an accumulator so every recursive
  call is in tail position, which raises the limit from dozens of levels to
  about a thousand, and I cap the depth of anything that enumerates."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Silencing the line with <code>// @ts-ignore</code> or a cast. The error is
  reported where the type is used, so the comment hides it in one place
  while the type still fails, or quietly becomes <code>any</code>, for
  every other caller with large input. There is no compiler option that
  raises the limit; the fix belongs in the type.
</div>
<p>
  <b>Follow-up: what counts as tail position?</b> "The branch must be the
  recursive instantiation and nothing else. <code>[...Reverse&lt;R&gt;, H]</code>
  is not, because the spread still has work to do after the call returns.
  <code>ReverseAcc&lt;R, [H, ...Acc]&gt;</code> is, because the tuple is
  built before the call and passed in. Nesting the call inside another
  conditional's branch is fine; wrapping it in a tuple, template or union
  is not."
</p>

<h4>3. Type a get(obj, "a.b.c") function.</h4>
<p>
  <b>Model answer.</b> "Two types. <code>Paths&lt;T&gt;</code> is a mapped
  type indexed by its own keys that produces each key, or the key, a dot and
  a path inside it, using a template literal. <code>PathValue&lt;T, P&gt;</code>
  matches <code>&#96;&#36;{infer K}.&#36;{infer Rest}&#96;</code>, steps into
  <code>T[K]</code> and recurses on the rest. The signature is
  <code>get&lt;T, P extends Paths&lt;T&gt;&gt;(obj: T, path: P): PathValue&lt;T, P&gt;</code>.
  The body splits the string and walks it, and needs one
  <code>any</code> because a conditional return type is not checked inside
  the body."
</p>
<p>
  <b>Follow-up: it makes the editor slow on a big generated type. What
  now?</b> "Measure with <code>--extendedDiagnostics</code>. Then either cap
  the depth of <code>Paths</code> with a counter tuple, or stop enumerating:
  take <code>P extends string</code> and check only that path with
  <code>PathValue</code>, mapping an invalid path to <code>never</code>. That
  costs work proportional to the path length instead of the size of the
  type, at the price of autocompletion and a vaguer error."
</p>

<h4>4. Write Split&lt;S, D&gt;. What does infer capture?</h4>
<p>
  <b>Model answer.</b> "<code>S extends &#96;&#36;{infer Head}&#36;{D}&#36;{infer Tail}&#96;
  ? [Head, ...Split&lt;Tail, D&gt;] : [S]</code>. An infer followed by fixed
  text captures up to the first occurrence of that text, so the cut is at
  the leftmost separator, and the last infer takes the rest. When no
  separator is left, the whole string is the last piece, which also makes
  <code>Split&lt;"", "."&gt;</code> equal <code>[""]</code>, like the
  run-time split."
</p>
<p>
  <b>Follow-up: what is Split&lt;string, "."&gt;?</b> "Without a guard,
  <code>[string]</code>: <code>string</code> does not match the template, so
  it falls into the base case and claims to be exactly one piece. I add
  <code>string extends S ? string[] :</code> at the front. Tuple types need
  the same guard, <code>number extends T["length"]</code>, or
  <code>Reverse&lt;string[]&gt;</code> becomes <code>[]</code>."
</p>

<p><b>How to recognise a recursive-type question in the wild:</b></p>
<ul>
  <li>Data of unknown depth: JSON, trees, nested config, comment threads, menus.</li>
  <li>"Deep" in the name: deep readonly, deep partial, deep merge, deep keys.</li>
  <li>Strings with structure: dotted paths, route patterns such as <code>"/users/:id"</code>, event names, snake_case to camelCase.</li>
  <li>An editor that slows down or a TS2589 after someone added a "clever" type.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A recursive type is a
  loop that runs in the compiler. I give it a base case it is sure to reach,
  I decide up front which types are leaves, and I guard against inputs of
  unknown length, such as <code>string</code> and <code>string[]</code>. For
  long inputs I keep the recursion in tail position with an accumulator,
  and for big types I validate one path instead of listing them all."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why <code>type Loop = Loop | string</code> is an error but <code>Json</code>, which names itself inside an array and an object, is not.</li>
    <li>Write <code>DeepReadonly</code> from memory and say what each branch of the conditional chain is for.</li>
    <li>Say why the naive deep types break functions and dates, and why the naive <code>DeepPartial</code> accepts <code>{}</code> as a date.</li>
    <li>Trace <code>Reverse&lt;[1, 2, 3]&gt;</code> by hand, then rewrite it with an accumulator and say why that version goes about twenty times deeper.</li>
    <li>Say what each <code>infer</code> captures in <code>&#96;&#36;{infer A}.&#36;{infer B}&#96;</code> and in <code>&#96;&#36;{infer A}&#36;{infer B}&#96;</code>.</li>
    <li>Build <code>Paths</code> and <code>PathValue</code> and use them to type <code>get(obj, path)</code>.</li>
    <li>Say what <code>ToNumber&lt;"007"&gt;</code> is and why, and write the matching run-time index check.</li>
    <li>Name three ways to make a slow recursive type cheaper, and the tool that tells you whether it worked.</li>
  </ul>
</div>`,
};
