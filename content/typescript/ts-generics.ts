import type { Chapter } from "../types";

export const tsGenerics: Chapter = {
  id: "ts-generics",
  num: "I4",
  title: "Generics",
  short: "Generics",
  levels: ["intermediate"],
  prerequisites: ["ts-functions", "ts-interfaces-aliases", "ts-classes", "ts-structural-typing", "ts-narrowing"],
  practice: ["ex-tsgen-infer-t", "ex-tsgen-type-args", "ex-tsgen-emitter", "ex-tsgen-result"],
  ready: true,
  subtitle: "A type parameter is a wire from what goes in to what comes out. Learn to lay it, and when not to.",
  body: `<h3>Why generics exist</h3>
<p>
  Start with a function every codebase has in some form: take a list,
  give back its first item. In JavaScript it is one line. The question
  TypeScript asks is what to write for the types, and the three honest
  attempts show exactly what generics are for.
</p>
<pre><code><span class="c">// Attempt 1: any</span>
function firstAny(items: any[]): any {
  return items[0];
}
const a = firstAny([1, 2]);
a.toUpperCase();          <span class="c">// compiles, crashes at run time: a is 1</span>

<span class="c">// Attempt 2: unknown</span>
function firstUnknown(items: unknown[]): unknown {
  return items[0];
}
const u = firstUnknown([1, 2]);
u.toFixed();

error TS18046: 'u' is of type 'unknown'.</code></pre>
<p>
  The <code>any</code> version accepts every list, but whatever comes out
  is <code>any</code>, and <code>any</code> switches the checker off for
  every line that touches it. The <code>unknown</code> version is safe
  (you met both in <a href="/typescript/ts-basic-types">Basic types</a>),
  but it is useless in a different way: you passed in numbers, you know
  a number comes out, and the compiler makes you prove it again with a
  <code>typeof</code> check. Both versions lose the same piece of
  information: <b>the type of the output is the type of the input's
  elements</b>. Neither signature can say that, because each one picks a
  single fixed type for the parameter and a single fixed type for the
  result.
</p>
<p>
  What you want is a signature with a blank in it, filled in fresh at
  each call: "whatever the elements are, call it <code>T</code>, and the
  result is a <code>T</code> too". That blank is a <b>type
  parameter</b>, and a function that has one is <b>generic</b>.
</p>
<pre><code>function first&lt;T&gt;(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2]);        <span class="c">// T = number, n: number | undefined</span>
const s = first(["a", "b"]);    <span class="c">// T = string, s: string | undefined</span>
n.toFixed();

error TS18048: 'n' is possibly 'undefined'.</code></pre>
<p>
  The angle brackets after the name declare <code>T</code>. Inside the
  signature, <code>T</code> is used twice: once in the parameter and once
  in the result. That double use is the whole point. It ties the two
  ends together, so information that flows in at the argument flows out
  at the return type. The error on the last line is the checker doing
  its job properly: an empty list really does give
  <code>undefined</code>, and now it can tell you so, because it knows
  everything else about <code>n</code>.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="Three versions of first called with a list of numbers. With any, the output is any and nothing is checked. With unknown, the output is unknown and must be narrowed. With a type parameter T, T is read off the argument as number and flows through to the result, number or undefined.">
    <g class="rough">
      <rect class="box" x="20" y="20" width="160" height="48" rx="8" />
      <rect class="box" x="230" y="20" width="260" height="48" rx="8" />
      <rect class="boxr" x="530" y="20" width="160" height="48" rx="8" />
      <rect class="box" x="20" y="120" width="160" height="48" rx="8" />
      <rect class="box" x="230" y="120" width="260" height="48" rx="8" />
      <rect class="boxy" x="530" y="120" width="160" height="48" rx="8" />
      <rect class="box" x="20" y="220" width="160" height="48" rx="8" />
      <rect class="boxg" x="230" y="220" width="260" height="48" rx="8" />
      <rect class="boxg" x="530" y="220" width="160" height="48" rx="8" />
    </g>
    <line class="ln" x1="180" y1="44" x2="226" y2="44" marker-end="url(#arrow)" />
    <line class="ln" x1="490" y1="44" x2="526" y2="44" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="144" x2="226" y2="144" marker-end="url(#arrow)" />
    <line class="ln" x1="490" y1="144" x2="526" y2="144" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="244" x2="226" y2="244" marker-end="url(#arrow)" />
    <line class="ln" x1="490" y1="244" x2="526" y2="244" marker-end="url(#arrow)" />
    <path class="lng dash" d="M100 268 C 100 318, 610 318, 610 272" fill="none" marker-end="url(#arrow)" />
    <text class="lbl" x="100" y="49" text-anchor="middle" style="font-size:15px">first([1, 2])</text>
    <text class="lbl" x="360" y="49" text-anchor="middle" style="font-size:15px">(items: any[]): any</text>
    <text class="lbl" x="610" y="49" text-anchor="middle" style="font-size:15px">any</text>
    <text class="sm" x="610" y="88" text-anchor="middle">nothing is checked</text>
    <text class="lbl" x="100" y="149" text-anchor="middle" style="font-size:15px">first([1, 2])</text>
    <text class="lbl" x="360" y="149" text-anchor="middle" style="font-size:15px">(items: unknown[]): unknown</text>
    <text class="lbl" x="610" y="149" text-anchor="middle" style="font-size:15px">unknown</text>
    <text class="sm" x="610" y="188" text-anchor="middle">safe, but narrow it again</text>
    <text class="lbl" x="100" y="249" text-anchor="middle" style="font-size:15px">first([1, 2])</text>
    <text class="lbl" x="360" y="249" text-anchor="middle" style="font-size:15px">&lt;T&gt;(items: T[]): T | undefined</text>
    <text class="lbl" x="610" y="249" text-anchor="middle" style="font-size:15px">number | undefined</text>
    <text class="sm" x="100" y="288" text-anchor="middle">number[], so T = number</text>
    <text class="sm gr" x="355" y="312" text-anchor="middle">T carries the element type through</text>
  </svg>
  <figcaption>The same call against three signatures. Only the generic one connects what goes in to what comes out.</figcaption>
</figure>

<p>
  Three short definitions you will use for the rest of the chapter. A
  <b>type parameter</b> is the name in the declaration's angle brackets,
  <code>T</code> above. A <b>type argument</b> is the actual type filled
  in for it at one use, <code>number</code> for the first call. And
  filling it in is called <b>instantiating</b> the generic:
  <code>first</code> instantiated with <code>number</code> behaves as if
  you had written <code>(items: number[]): number | undefined</code>.
</p>
<p>
  Generics cost nothing at run time. Type parameters are erased like
  every other annotation (<a href="/typescript/ts-setup-compiler">Setup
  and the compiler</a>), so the JavaScript for <code>first</code> is the
  one-liner you started with. There is no runtime value called
  <code>T</code>, which is why you can never write
  <code>typeof T</code> or <code>new T()</code> in a body: there is
  nothing there to ask. Everything a generic does, it does to the
  checker's knowledge, not to the program. This is the whole of what
  <code>first</code> and <code>getProp</code> (later in the chapter)
  compile to:
</p>
<div class="try">
  <pre><code>function first(items) {
  return items[0];
}
function getProp(obj, key) {
  return obj[key];
}

console.log(first([1, 2]), first(["a", "b"]), String(first([])));
console.log(getProp({ id: 7, name: "ana" }, "name"));</code></pre>
</div>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "<code>any</code>
  forgets the type, <code>unknown</code> hides it, and a type parameter
  remembers it and passes it along from the input to the output."
</div>

<h3>Writing a generic function</h3>
<p>
  The syntax is the same in every function form. The type parameter
  list goes right before the value parameter list:
</p>
<pre><code>function first&lt;T&gt;(items: T[]): T | undefined { return items[0]; }

const firstArrow = &lt;T,&gt;(items: T[]): T | undefined =&gt; items[0];

const api = {
  first&lt;T&gt;(items: T[]): T | undefined { return items[0]; },
};</code></pre>
<p>
  The arrow form has a wrinkle: in a <code>.tsx</code> file,
  <code>&lt;T&gt;</code> alone at the start of an expression reads as a
  JSX tag. The trailing comma in <code>&lt;T,&gt;</code> (or a
  constraint such as <code>&lt;T extends unknown&gt;</code>) tells the
  parser it is a type parameter list. In a plain <code>.ts</code> file
  either spelling works.
</p>
<p>
  The name is a convention, not a keyword. Single capitals are normal
  for short helpers (<code>T</code> for "type", <code>K</code> for a key,
  <code>V</code> for a value, <code>E</code> for an error), and a
  descriptive name such as <code>TItem</code> or <code>Row</code> reads
  better once there are several.
</p>

<h4>How T gets chosen</h4>
<p>
  At a call you normally write no type arguments at all. The compiler
  matches each argument's type against the parameter that mentions
  <code>T</code> and reads <code>T</code> off. <a
  href="/typescript/ts-structural-typing#inference-in-generic-calls">Inference
  in generic calls</a> in the structural typing chapter covered the
  mechanics: candidates from several arguments must agree, callbacks
  with unannotated parameters are typed last, an annotated result slot
  counts as a source, and no candidates at all gives
  <code>unknown</code>. Two more details matter once you write generics
  yourself.
</p>
<p>
  <b>Literal or widened.</b> When <code>T</code> has exactly one
  candidate, the literal is kept: <code>identity("a")</code> has type
  <code>"a"</code>. When several literal candidates meet, they widen
  together, so for <code>pair&lt;T&gt;(a: T, b: T): T[]</code> the call
  <code>pair("a", "b")</code> gives <code>string[]</code>, not
  <code>("a" | "b")[]</code>. The compiler is guessing that you meant
  "some strings", which is usually right for an unconstrained
  <code>T</code>. A constraint changes the guess, as the
  <code>keyof</code> section will show.
</p>
<p>
  <b>Where T is written decides what it learns.</b> In
  <code>first&lt;T&gt;(items: T[])</code>, an argument of type
  <code>number[]</code> is matched structurally against
  <code>T[]</code>, so <code>T</code> is the element type. If you had
  written <code>first&lt;A extends unknown[]&gt;(items: A)</code>,
  <code>A</code> would be the whole array type, and getting an element
  back out would need <code>A[number]</code>. Put the type parameter at
  the level of detail you want to talk about; usually that is the
  element, not the container.
</p>

<h3>Explicit type arguments</h3>
<p>
  You can always fill the blanks yourself, in angle brackets at the
  call: <code>first&lt;number&gt;([1, 2])</code>. When inference works,
  that adds nothing. There are three situations where it is the right
  move.
</p>
<ul>
  <li><b>Nothing to infer from.</b> <code>new Map&lt;string,
  number&gt;()</code> or <code>new Set&lt;string&gt;()</code> have no
  arguments carrying the type. Without type arguments the map is
  <code>Map&lt;any, any&gt;</code> and later <code>set</code> calls are
  not checked against anything you intended.</li>
  <li><b>You want a wider type than the arguments suggest.</b>
  <code>pair(1, "x")</code> is an error because the candidates disagree;
  <code>pair&lt;string | number&gt;(1, "x")</code> says the union is
  deliberate.</li>
  <li><b>An empty starting value.</b> The <code>reduce</code> trap from
  structural typing, where <code>[]</code> becomes
  <code>never[]</code>, is fixed with <code>reduce&lt;number[]&gt;(...,
  [])</code>.</li>
</ul>
<p>
  Type arguments are all or nothing. Once you write the angle brackets,
  inference is off for that call, and you must supply every type
  parameter that has no default:
</p>
<pre><code>function pair&lt;T, U&gt;(a: T, b: U): [T, U] { return [a, b]; }

pair&lt;string&gt;("a", 1);

error TS2558: Expected 2 type arguments, but got 1.</code></pre>
<p>
  There is no syntax for "I will give you <code>T</code>, you infer
  <code>U</code>". People sometimes want it, and the usual workaround is
  to split the function in two (a function taking <code>T</code> that
  returns a function generic in <code>U</code>), or to give
  <code>U</code> a default, which the defaults section explains.
</p>
<div class="sticky mint">
  <span class="ttl">Rule</span> Prefer letting the compiler infer. Write
  a type argument when there is no argument to read from, or when you
  want the call to mean something wider than its arguments. If you
  catch yourself writing type arguments at every call of your own
  function, its signature is probably not giving inference enough to
  work with.
</div>

<h3>Constraints with extends</h3>
<p>
  Inside a generic body, <code>T</code> could be anything, so you can
  only do with it what you could do with <code>unknown</code>: pass it
  along, store it, compare it with <code>===</code>. The moment you need
  a property, the compiler stops you:
</p>
<pre><code>function longest&lt;T&gt;(a: T, b: T): T {
  return a.length &gt;= b.length ? a : b;
}

error TS2339: Property 'length' does not exist on type 'T'.</code></pre>
<p>
  The fix is a <b>constraint</b>: <code>T extends { length: number
  }</code> means "whatever <code>T</code> is, it must be assignable to
  <code>{ length: number }</code>". The word <code>extends</code> here
  is the assignability check from structural typing, not class
  inheritance. Strings, arrays and any object with a numeric
  <code>length</code> all qualify.
</p>
<pre><code>function longest&lt;T extends { length: number }&gt;(a: T, b: T): T {
  return a.length &gt;= b.length ? a : b;
}

const arr = longest([1, 2], [3]);     <span class="c">// number[]</span>
const str = longest("ab", "c");       <span class="c">// string</span>
longest(10, 20);

error TS2345: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'.</code></pre>
<p>
  Why not skip the generic and write <code>(a: { length: number }, b:
  { length: number }): { length: number }</code>? Because the result
  would be just <code>{ length: number }</code>: the caller passed two
  arrays and got back something it can only ask the length of. The
  constraint is a <em>lower bar</em> for what goes in, while
  <code>T</code> still remembers the full type of what actually went in.
  That combination, "at least this, and remember exactly what", is what
  constraints are for.
</p>

<h4>T is a subtype you do not choose</h4>
<p>
  A constraint makes <code>T</code> more useful inside the body, but it
  does not make <code>T</code> equal to the constraint. The caller picks
  <code>T</code>, and it may be any type that fits. That rules out a
  tempting shortcut:
</p>
<pre><code>function emptyLike&lt;T extends { length: number }&gt;(x: T): T {
  return { length: 0 };
}

error TS2322: Type '{ length: number; }' is not assignable to type 'T'.
  '{ length: number; }' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint '{ length: number; }'.</code></pre>
<p>
  The second line of that message is worth learning to read, because
  you will see it often. If the caller passed a <code>string</code>,
  <code>T</code> is <code>string</code>, and <code>{ length: 0 }</code> is
  not a string. The body has to return something that is a
  <code>T</code> for <em>every</em> possible <code>T</code>, and the only
  values that qualify are ones it was given. When you hit this error,
  either return one of the inputs, or change the return type to the
  constraint, because "an object with a length" is what you really
  produce.
</p>

<h3>Type parameters that depend on each other</h3>
<p>
  A constraint can mention another type parameter. The most common
  pairing reads a property safely by name. The first attempt shows why
  it is needed:
</p>
<pre><code>function getLoose&lt;T&gt;(obj: T, key: string) {
  return obj[key];
}

error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'unknown'.</code></pre>
<p>
  A plain <code>string</code> could be any key, including ones the
  object lacks. What the parameter should accept is "one of the keys of
  <code>T</code>", and TypeScript has an operator for that set:
  <code>keyof T</code> is the union of <code>T</code>'s property names
  as literal types. For <code>{ id: number; name: string }</code> it is
  <code>"id" | "name"</code>. The matching operator on the result side
  is the <b>indexed access type</b> <code>T[K]</code>: the type of the
  property <code>K</code> of <code>T</code>, so
  <code>User["name"]</code> is <code>string</code>.
</p>
<pre><code>function getProp&lt;T, K extends keyof T&gt;(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: "ana", admin: false };
const name = getProp(user, "name");     <span class="c">// string</span>
const id = getProp(user, "id");         <span class="c">// number</span>
getProp(user, "email");

error TS2345: Argument of type '"email"' is not assignable to parameter of type '"name" | "id" | "admin"'.</code></pre>
<p>
  Two type parameters, and the second is defined in terms of the first.
  Why not one? Try <code>getProp(obj: T, key: keyof T)</code>: it
  compiles, but the result can only be "the type of some property of
  <code>T</code>", which is <code>T[keyof T]</code>, here
  <code>string | number | boolean</code>. Giving the key its own
  parameter <code>K</code> lets the compiler remember <em>which</em> key
  you passed, so the result is exactly that property's type.
</p>
<p>
  Notice also that <code>K</code> kept the literal <code>"name"</code>.
  This is the constraint changing the literal-or-widened guess from
  earlier: when a type parameter's constraint is made of literal or
  primitive types, as <code>keyof T</code> is, the compiler infers the
  literal. That is what makes the key useful.
</p>

<h4>Dry run: setField(user, "id", "two")</h4>
<p>
  One more function, which writes instead of reads, so the relationship
  has to hold for three parameters at once. Follow the compiler
  through a call that should fail.
</p>
<pre><code>function setField&lt;T, K extends keyof T&gt;(obj: T, key: K, value: T[K]): void {
  obj[key] = value;
}

const user = { id: 1, name: "ana" };
setField(user, "id", "two");</code></pre>
<table>
  <tr><th>Step</th><th>The compiler looks at</th><th>What it learns</th></tr>
  <tr><td>1</td><td>Argument 1, <code>user</code>, against <code>obj: T</code></td><td>Candidate for <code>T</code>: <code>{ id: number; name: string }</code></td></tr>
  <tr><td>2</td><td>Argument 2, <code>"id"</code>, against <code>key: K</code></td><td>Candidate for <code>K</code>: <code>"id"</code>, kept literal because the constraint is <code>keyof T</code></td></tr>
  <tr><td>3</td><td>Argument 3, <code>"two"</code>, against <code>value: T[K]</code></td><td>No candidate: the compiler does not work backwards from an indexed access to find <code>T</code> or <code>K</code></td></tr>
  <tr><td>4</td><td>Fix the type parameters</td><td><code>T = { id: number; name: string }</code>, <code>K = "id"</code></td></tr>
  <tr><td>5</td><td>Check <code>K</code> against its constraint</td><td><code>keyof T</code> is <code>"id" | "name"</code>; <code>"id"</code> fits</td></tr>
  <tr><td>6</td><td>Compute the parameter types</td><td><code>value</code> is <code>T["id"]</code>, which is <code>number</code></td></tr>
  <tr><td>7</td><td>Check each argument against its parameter</td><td><code>"two"</code> is a <code>string</code>, not a <code>number</code>: <code>error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.</code></td></tr>
</table>
<p class="sub">
  The pattern is <b>infer first, check second</b>. Some parameters are
  sources of information (steps 1 and 2) and some only consume it (step
  3). The third argument never had a say in what <code>K</code> was,
  which is exactly why the mistake is caught. Change the call to
  <code>setField(user, "name", "raj")</code> and step 6 gives
  <code>string</code>, so step 7 passes.
</p>

<h4>When the relationship is a lie</h4>
<p>
  Relating parameters through an intersection is common for "combine two
  objects" helpers. The type <code>T &amp; U</code> promises that the
  result has everything from both, which is true for keys that do not
  overlap. For keys that do, the type and the run time disagree:
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function merge&lt;T extends object, U extends object&gt;(a: T, b: U): T &amp; U {
  return { ...a, ...b };
}

const m = merge({ id: "a1", tag: "x" }, { id: 2 });
console.log(m.id, typeof m.id, m.tag);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>a1 string x</code></li>
    <li data-choice="b"><code>2 number x</code></li>
    <li data-choice="c"><code>undefined undefined x</code></li>
    <li data-choice="d">It throws a <code>TypeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Object spread copies left to right, so the later <code>id: 2</code>
      wins. The checker, meanwhile, typed <code>m.id</code> as
      <code>string &amp; number</code>, which is <code>never</code>: a
      type with no values, attached to a property that plainly holds
      <code>2</code>. The call compiled without complaint. The signature
      promised more than the body delivers, and a generic signature is
      only as honest as the code behind it.
    </p>
  </div>
</div>
<p>
  The built-in <code>Object.assign</code> is declared with exactly this
  intersection return type, so it has the same blind spot. When keys can
  overlap, a type that says "later wins" needs the utility and mapped types of the
  next two chapters; for now, know that <code>T &amp; U</code> is accurate
  only for disjoint objects.
</p>

<h3>Generic interfaces, type aliases and classes</h3>
<p>
  Functions are not the only things with blanks. Any named type can take
  type parameters, in the same angle brackets after its name:
</p>
<pre><code>interface Box&lt;T&gt; {
  value: T;
  map&lt;U&gt;(fn: (v: T) =&gt; U): Box&lt;U&gt;;
}

type Result&lt;T, E&gt; =
  | { ok: true; value: T }
  | { ok: false; error: E };

type Pair&lt;T&gt; = [T, T];</code></pre>
<p>
  You have used these all along: <code>Array&lt;T&gt;</code> (which
  <code>T[]</code> abbreviates), <code>Promise&lt;T&gt;</code>,
  <code>Map&lt;K, V&gt;</code>, and <code>Record&lt;K, V&gt;</code> from
  <a href="/typescript/ts-interfaces-aliases">Interfaces and type
  aliases</a>. The difference from a generic function is when the blank
  is filled. A generic type is filled when you <em>name</em> it: writing
  <code>Box&lt;string&gt;</code> is required, and leaving the argument
  off is an error, <code>Generic type 'Box' requires 1 type
  argument(s)</code>. There is no call to infer from.
</p>
<p>
  <code>Box</code> also shows a type parameter on a single method.
  <code>map&lt;U&gt;</code> is a generic method inside a generic
  interface: <code>T</code> is fixed when you have a particular box, and
  <code>U</code> is fresh at each <code>map</code> call. On a
  <code>Box&lt;string&gt;</code>, <code>box.map((s) =&gt;
  s.length)</code> infers <code>U = number</code> and returns
  <code>Box&lt;number&gt;</code>.
</p>

<h4>Who picks T: the type, or each call?</h4>
<p>
  Function types can carry a type parameter in two places, and they mean
  different things:
</p>
<pre><code>type IdentityFn = &lt;T&gt;(x: T) =&gt; T;       <span class="c">// a generic function</span>
type MapperOf&lt;T&gt; = (x: T) =&gt; T;          <span class="c">// a generic type of plain functions</span>

const id: IdentityFn = (x) =&gt; x;
id(5);                                    <span class="c">// T = 5 at this call</span>
id("a");                                  <span class="c">// T = "a" at this one</span>

const double: MapperOf&lt;number&gt; = (x) =&gt; x * 2;   <span class="c">// T fixed once: number</span></code></pre>
<p>
  <code>IdentityFn</code> describes one function that works for every
  <code>T</code>, chosen anew at each call. <code>MapperOf&lt;number&gt;</code>
  describes a function that works for one <code>T</code>, chosen when
  you wrote the type. A value of the first kind can be used where the
  second is wanted (it works for <code>number</code> among others), but
  not the other way round. When a library asks for "a function that
  works for any element type", it wants the first form.
</p>

<h4>Generic classes</h4>
<p>
  A class takes its type parameters after its name, and they are in
  scope for every instance member. A typed stack is the standard first
  example:
</p>
<div class="try" data-lang="ts">
  <pre><code>class Stack&lt;T&gt; {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  get size(): number {
    return this.items.length;
  }
}

const undo = new Stack&lt;string&gt;();
undo.push("type a");
undo.push("type b");
console.log(undo.pop(), undo.peek(), undo.size);

const nums = new Stack&lt;number&gt;();
nums.push(1);
console.log(nums.size);</code></pre>
</div>
<p class="sub">
  It prints <code>type b type a 1</code>, then <code>1</code>. In the
  editor, <code>undo.push(42)</code> would be rejected with
  <code>Argument of type 'number' is not assignable to parameter of type
  'string'</code>; here the code is only transpiled, so try changing a
  line and notice that the run time does not care. Leave off the type
  argument, <code>new Stack()</code>, and with no constructor argument
  to infer from, <code>T</code> falls back to <code>unknown</code>:
  <code>Stack&lt;unknown&gt;</code> accepts anything and gives back
  values you must narrow.
</p>
<p>
  There is one place in a class where <code>T</code> is not in scope:
  static members. <code>static last: T</code> is rejected with
  <code>error TS2302: Static members cannot reference class type
  parameters.</code> The reason is the erasure you saw at the start.
  There is one class object at run time, shared by every
  <code>Stack&lt;string&gt;</code> and every
  <code>Stack&lt;number&gt;</code>, so a static has no single
  <code>T</code> it could belong to.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class Registry&lt;T&gt; {
  static created = 0;
  items: T[] = [];
  constructor() {
    Registry.created++;
  }
}

const a = new Registry&lt;string&gt;();
const b = new Registry&lt;number&gt;();
a.items.push("x");
console.log(Registry.created, a.items.length, b.items.length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1 1 0</code></li>
    <li data-choice="b"><code>2 1 0</code></li>
    <li data-choice="c"><code>2 1 1</code></li>
    <li data-choice="d"><code>1 1 1</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Registry&lt;string&gt;</code> and
      <code>Registry&lt;number&gt;</code> are two views the checker has of
      one runtime class, so they share one <code>created</code> counter,
      which both constructors bump to <code>2</code>. Instance fields
      belong to each object, so only <code>a.items</code> holds the
      pushed value. Generic types never create separate copies of code;
      that is a C++ template idea, not a TypeScript one.
    </p>
  </div>
</div>

<h3>Default type parameters</h3>
<p>
  A type parameter can have a default, written like a default value:
</p>
<pre><code>type Result&lt;T, E = Error&gt; =
  | { ok: true; value: T }
  | { ok: false; error: E };

const r: Result&lt;number&gt; = { ok: false, error: new Error("offline") };</code></pre>
<p>
  <code>Result&lt;number&gt;</code> now means
  <code>Result&lt;number, Error&gt;</code>. Defaults pay off on generic
  types, where every use must name the type arguments: they let the
  common case stay short while the rare case,
  <code>Result&lt;number, string&gt;</code>, stays possible. The rules
  follow from that purpose:
</p>
<ul>
  <li><b>Defaults go last.</b> <code>type Bad&lt;T = string,
  U&gt;</code> is <code>error TS2706: Required type parameters may not
  follow optional type parameters.</code>, for the same reason as with
  optional function parameters: type arguments are matched by
  position.</li>
  <li><b>A default must satisfy its own constraint.</b>
  <code>&lt;T extends string = number&gt;</code> is <code>error TS2344:
  Type 'number' does not satisfy the constraint 'string'.</code></li>
  <li><b>A default may refer to earlier parameters.</b>
  <code>&lt;A, B = A&gt;</code> means "<code>B</code> is the same as
  <code>A</code> unless you say otherwise".</li>
  <li><b>Defaults loosen the all-or-nothing rule.</b> With
  <code>&lt;A, B = A, C = B&gt;</code>, you may pass one, two or three
  type arguments; pass four and the message counts the range,
  <code>Expected 1-3 type arguments, but got 4.</code></li>
</ul>
<p>
  On generic <em>functions</em> a default matters less, because
  inference usually fills the parameter. The order of precedence at a
  call is: explicit type argument, then inference from the arguments,
  then the default, then the constraint, then <code>unknown</code>. So
  <code>function wrap&lt;T = string&gt;(x: T): T[]</code> called as
  <code>wrap(5)</code> gives <code>number[]</code>: inference found a
  candidate, and the default was never consulted. The default only
  speaks when nothing else does, as in <code>function make&lt;T =
  string&gt;(): T[]</code>, where <code>make()</code> gives
  <code>string[]</code> instead of <code>unknown[]</code>.
</p>

<h3>const type parameters</h3>
<p>
  The literal-widening guess from earlier is sometimes the opposite of
  what a generic wants. A router helper that records its paths should
  remember the exact strings, but by default the array literal widens:
</p>
<pre><code>function routes&lt;T extends readonly string[]&gt;(paths: T): T {
  return paths;
}

const r = routes(["home", "about"]);     <span class="c">// string[]</span></code></pre>
<p>
  Callers could write <code>routes(["home", "about"] as const)</code>,
  the assertion from <a href="/typescript/ts-enums-literals">Enums and
  literal types</a>, but every caller would have to remember to. The
  <code>const</code> modifier on a type parameter, added in TypeScript
  5.0, moves that decision into the declaration:
</p>
<pre><code>function routes&lt;const T extends readonly string[]&gt;(paths: T): T {
  return paths;
}

const r = routes(["home", "about"]);     <span class="c">// readonly ["home", "about"]</span>

function config&lt;const T&gt;(value: T): T { return value; }
const c = config({ kind: "circle", r: 2 });
<span class="c">// { readonly kind: "circle"; readonly r: 2 }</span></code></pre>
<p>
  The argument is inferred as if the caller had written
  <code>as const</code>: arrays become readonly tuples, object
  properties become readonly, and literals stay literal. Three limits
  keep it from being magic:
</p>
<ul>
  <li><b>It affects only literals written in the call.</b>
  <code>const list = ["home", "about"]; routes(list)</code> gives
  <code>string[]</code>, because <code>list</code> was widened at its
  own declaration, before <code>routes</code> ever saw it.</li>
  <li><b>Pair it with a readonly constraint.</b> A <code>const</code>
  inference produces readonly arrays, and a readonly array does not fit
  a mutable <code>string[]</code> constraint. Recent compiler versions
  infer a mutable tuple in that case, but early 5.x versions fell back
  to <code>string[]</code>; writing <code>readonly</code> in the
  constraint behaves the same everywhere.</li>
  <li><b>It changes types only.</b> Nothing is frozen at run time;
  <code>readonly</code> is a promise the checker enforces, not
  <code>Object.freeze</code>.</li>
</ul>

<h3>NoInfer: keeping an argument out of inference</h3>
<p>
  Every parameter that mentions <code>T</code> is normally an inference
  site, a place candidates come from. Sometimes that is wrong. Consider
  a small state machine helper that takes the list of states and the
  initial state:
</p>
<pre><code>function machine&lt;S extends string&gt;(states: S[], initial: S): S {
  return initial;
}

const m = machine(["idle", "busy"], "done");   <span class="c">// no error!</span>
<span class="c">// S = "idle" | "busy" | "done"</span></code></pre>
<p>
  You meant "the initial state must be one of the listed states". The
  compiler heard "<code>S</code> is every string mentioned in either
  argument", collected <code>"done"</code> as a third candidate, and
  quietly widened <code>S</code> to include the typo. Both parameters
  were inference sites, so both had a vote.
</p>
<p>
  <code>NoInfer&lt;T&gt;</code>, built in since TypeScript 5.4, takes a
  position out of the vote. It is a type that means exactly
  <code>T</code> for checking, but the compiler collects no candidates
  from inside it:
</p>
<pre><code>function machine&lt;S extends string&gt;(states: S[], initial: NoInfer&lt;S&gt;): S {
  return initial;
}

machine(["idle", "busy"], "idle");    <span class="c">// fine</span>
machine(["idle", "busy"], "done");

error TS2345: Argument of type '"done"' is not assignable to parameter of type '"idle" | "busy"'.</code></pre>
<p>
  Now <code>S</code> comes only from <code>states</code>, and the
  initial state is checked against it, which is the infer-then-check
  split from the dry run, chosen on purpose. Before <code>NoInfer</code>
  existed, the usual trick was a second type parameter constrained by
  the first, <code>&lt;S extends string, I extends S&gt;(states: S[],
  initial: I)</code>. It gives the same error, at the cost of an extra
  type parameter that callers see in hover text and error messages.
</p>
<p>
  Reach for <code>NoInfer</code> whenever one argument <em>defines</em>
  the type and another only has to <em>conform</em> to it: a list of
  options and the selected option, a set of allowed values and a
  fallback, event names declared in one place and used in another.
</p>

<h3>Common mistakes</h3>
<p>
  Generics are easy to over-apply, and an unnecessary type parameter is
  not harmless: it makes signatures harder to read, error messages
  longer, and sometimes hides an unchecked cast. Most mistakes fail one
  test: <b>does each type parameter connect two things?</b>
</p>

<h4>A type parameter used once</h4>
<pre><code>function logAll&lt;T&gt;(items: T[]): void {
  for (const item of items) console.log(item);
}</code></pre>
<p>
  <code>T</code> appears once, so it connects nothing: no other
  parameter and no return type depends on it. The function means
  exactly the same as <code>logAll(items: unknown[]): void</code>, which
  is shorter and says honestly that the function does not care what the
  items are. The TypeScript handbook states the guideline directly: a
  type parameter should appear at least twice. typescript-eslint has a
  lint rule, <code>no-unnecessary-type-parameters</code>, that flags the
  single-use case.
</p>

<h4>A type parameter only in the return type</h4>
<p>
  The worst single-use case puts <code>T</code> only on the output,
  where it connects to nothing the function can check:
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function parse&lt;T&gt;(text: string): T {
  return JSON.parse(text);
}

const n = parse&lt;number&gt;('"42"');
console.log(typeof n);
console.log(n + 1);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>number</code>, then <code>43</code></li>
    <li data-choice="b"><code>string</code>, then <code>421</code></li>
    <li data-choice="c"><code>number</code>, then <code>421</code></li>
    <li data-choice="d">It throws a <code>TypeError</code> at the <code>parse</code> call</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>JSON.parse('"42"')</code> returns the string
      <code>"42"</code>, and nothing checks it against
      <code>number</code>, because <code>T</code> is erased. So
      <code>typeof</code> says <code>string</code> and <code>+</code>
      concatenates. The checker believed <code>n</code> was a number the
      whole time. <code>parse&lt;number&gt;(...)</code> is
      <code>JSON.parse(...) as number</code> with nicer syntax.
    </p>
  </div>
</div>
<p>
  The honest versions return <code>unknown</code> and make the caller
  validate (the pattern from <a href="/typescript/ts-dom-json">DOM and
  JSON</a>), or take the check as an argument so that <code>T</code>
  appears twice and something actually establishes it:
</p>
<pre><code>function parseWith&lt;T&gt;(text: string, isT: (v: unknown) =&gt; v is T): T {
  const value: unknown = JSON.parse(text);
  if (!isT(value)) throw new TypeError("unexpected shape");
  return value;
}</code></pre>
<p>
  Now <code>T</code> is read off the type predicate you pass in (type
  predicates are from <a href="/typescript/ts-narrowing">Narrowing</a>),
  and the run-time check backs the type up. Runtime validation
  libraries are built on this same shape.
</p>

<h4>Over-constraining</h4>
<p>
  A constraint should ask for what the body uses, nothing more:
</p>
<pre><code>function byId&lt;T extends { id: number; name: string; email: string }&gt;(items: T[], id: number) {
  return items.find((it) =&gt; it.id === id);
}</code></pre>
<p>
  The body reads only <code>id</code>, yet the function refuses a list
  of products, orders or anything else with an id but no email. Shrink
  the constraint to <code>T extends { id: number }</code> and every
  caller gets the same precise <code>T | undefined</code> back. The
  opposite slip is constraining when no generic is needed: in
  <code>function len&lt;T extends string | unknown[]&gt;(x: T):
  number</code>, <code>T</code> appears once, so <code>len(x: string |
  unknown[]): number</code> is the same function with less noise.
</p>

<h4>Generics that should be unions or overloads</h4>
<p>
  If the output type does not depend on which input type arrived, you
  want a union parameter, not a type parameter: <code>format(x: string
  | number): string</code>. If the output <em>does</em> depend on the
  input, but only in a few fixed ways, overloads from <a
  href="/typescript/ts-functions">Functions</a> say it more simply than
  a generic does. Compare a generic that tries to compute the return
  type:
</p>
<pre><code>function load&lt;M extends "one" | "many"&gt;(mode: M): M extends "one" ? Item : Item[] {
  if (mode === "one") return one;
  return [one];
}

error TS2322: Type 'Item' is not assignable to type 'M extends "one" ? Item : Item[]'.
error TS2322: Type 'Item[]' is not assignable to type 'M extends "one" ? Item : Item[]'.</code></pre>
<p>
  The return type is a conditional type (the subject of <a
  href="/typescript/ts-mapped-conditional">Mapped and conditional
  types</a>), and the compiler does not narrow <code>M</code> inside the
  body by checking <code>mode</code>, so neither return is accepted
  without an assertion. Two overload signatures,
  <code>load(mode: "one"): Item</code> and <code>load(mode: "many"):
  Item[]</code>, give callers the same precise results with an
  implementation that checks cleanly. Use the generic when the set of
  possible types is open, and overloads when you can list the cases.
</p>

<h3>Where this chapter stops</h3>
<p>
  Everything here treats <code>T</code> as a placeholder filled at one
  use. Two larger ideas build on it and belong to <a
  href="/typescript/ts-advanced-generics">Advanced generics</a>.
  <b>Variance</b> asks when <code>Box&lt;Dog&gt;</code> may stand in for
  <code>Box&lt;Animal&gt;</code>, and the optional <code>in</code> and
  <code>out</code> annotations on type parameters that state the answer.
  <b>Higher-order inference</b> covers passing generic functions to
  other generic functions, such as composing <code>pipe(first,
  wrap)</code>, and keeping the result generic. The pieces you have
  now, parameters, constraints, defaults and the inference rules, are
  the ones those topics take apart. The next chapter, <a
  href="/typescript/ts-utility-types">Utility types</a>, puts them to
  work in the generic types the standard library ships.
</p>

<h3>Interview questions</h3>
<p>
  Generics questions test whether you see a type parameter as a
  relationship rather than as "a type to be decided later". These four
  come up most.
</p>

<h4>1. What problem do generics solve? Why not any or unknown?</h4>
<p>
  <b>Model answer.</b> "A generic lets a signature say how its types
  relate: the type that comes out is tied to the type that went in. With
  <code>any</code> the relationship is lost and checking is switched off
  for the result. With <code>unknown</code> it is safe, but the caller
  has to narrow a value whose type it already knew. A type parameter is
  filled at each call, usually by inference, so <code>first([1,
  2])</code> returns <code>number | undefined</code> and
  <code>first(["a"])</code> returns <code>string | undefined</code> from
  one declaration. It is erased at run time, so it costs nothing."
</p>
<p>
  <b>Follow-up: is <code>&lt;T&gt;(x: T) =&gt; void</code> better than
  <code>(x: unknown) =&gt; void</code>?</b> "No, they are equivalent.
  <code>T</code> appears once, so it relates nothing; the caller gets no
  extra information and the body can do no more with <code>x</code> than
  with <code>unknown</code>. I would use <code>unknown</code>, because it
  says plainly that the function does not care, and a reader does not
  go looking for a relationship that is not there."
</p>

<h4>2. What is wrong with function parse&lt;T&gt;(json: string): T?</h4>
<p>
  <b>Model answer.</b> "It is a type assertion in disguise. <code>T</code>
  only appears in the return type, so nothing in the function
  establishes it; the caller picks <code>T</code> and the body returns
  whatever <code>JSON.parse</code> produced. If the JSON holds a string
  and the caller said <code>number</code>, the checker believes
  <code>number</code> and the bug shows up later, far from the cause."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  It looks type-safe, because the call site reads
  <code>parse&lt;User&gt;(text)</code> and the result is typed. Many
  candidates defend it as "the generic makes it typed". The point to
  make is that a type parameter is only as strong as what binds it, and
  here nothing does: it is <code>as User</code> with angle brackets.
</div>
<p>
  <b>Follow-up: how would you make it honest?</b> "Return
  <code>unknown</code> and validate at the call site, or take a type
  guard as a second parameter: <code>parseWith&lt;T&gt;(text: string,
  isT: (v: unknown) =&gt; v is T): T</code>. Now <code>T</code> appears
  twice, it is inferred from the guard, and the body throws when the
  guard fails. Schema libraries such as Zod use the same shape, where
  the schema object plays the role of the guard."
</p>

<h4>3. Explain K extends keyof T in getProp.</h4>
<p>
  <b>Model answer.</b> "<code>keyof T</code> is the union of
  <code>T</code>'s property names as literal types. Constraining
  <code>K</code> to it means the key must be one of those names, so a
  typo is a compile error. The return type <code>T[K]</code> is the type
  of that specific property. Because <code>K</code> is its own type
  parameter, the compiler infers the literal key I passed, such as
  <code>"name"</code>, and the result is exactly that property's
  type."
</p>
<p>
  <b>Follow-up: why not just <code>key: keyof T</code> with no
  <code>K</code>?</b> "Then the compiler only knows the key is
  <em>some</em> key of <code>T</code>, so the result is
  <code>T[keyof T]</code>, the union of every property type. For a user
  with a number, a string and a boolean, every read would return
  <code>string | number | boolean</code>. The extra parameter exists to
  remember which key was passed."
</p>

<h4>4. What do const type parameters and NoInfer do?</h4>
<p>
  <b>Model answer.</b> "Both adjust inference from the declaration
  side. <code>const T</code> makes literal arguments infer as if the
  caller wrote <code>as const</code>: tuples instead of arrays, literal
  types instead of <code>string</code>. <code>NoInfer&lt;T&gt;</code>
  marks a parameter that should be checked against <code>T</code> but
  not contribute to inferring it, so in <code>machine(states, initial:
  NoInfer&lt;S&gt;)</code> a typo in <code>initial</code> is an error
  instead of silently widening <code>S</code>."
</p>
<p>
  <b>Follow-up: how did people write the NoInfer case before it
  existed?</b> "With a second type parameter bounded by the first:
  <code>&lt;S extends string, I extends S&gt;(states: S[], initial:
  I)</code>. <code>S</code> is inferred from the states,
  <code>I</code> from the initial value, and the constraint check
  rejects an <code>I</code> outside <code>S</code>. It works but leaks
  an extra type parameter into every hover and error message, which
  <code>NoInfer</code> avoids."
</p>

<p><b>How to recognise a generics question in the wild:</b></p>
<ul>
  <li>A helper returns <code>any</code> or <code>unknown</code> and every caller casts the result back to what it passed in.</li>
  <li>An error mentioning "could be instantiated with a different subtype of constraint": the body is building a new value where it promised a <code>T</code>.</li>
  <li>A type argument at the call that the arguments do not constrain, such as <code>get&lt;User&gt;(url)</code>: probably an assertion in disguise.</li>
  <li>A union type that is wider than expected after a call, containing a value from an argument that should only have been checked: a <code>NoInfer</code> case.</li>
  <li>A read by property name that returns the union of all property types: a missing <code>K extends keyof T</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A type parameter is a
  relationship, not a placeholder. It should appear at least twice,
  usually once going in and once coming out. Constraints say what I need
  from it, <code>keyof</code> ties a key to its object, and if I can list
  the cases I write overloads instead."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain with <code>first</code> what a type parameter keeps that <code>any</code> and <code>unknown</code> lose.</li>
    <li>Say when to write an explicit type argument, and why giving one of two is an error.</li>
    <li>Read the "could be instantiated with a different subtype of constraint" message and say what the body did wrong.</li>
    <li>Write <code>getProp</code> with <code>K extends keyof T</code> and explain why <code>K</code> is a separate parameter.</li>
    <li>Trace a call through "infer first, check second", naming which arguments are inference sites.</li>
    <li>Say why a generic class cannot use <code>T</code> in a static member.</li>
    <li>Give the order a type parameter is resolved in: explicit, inferred, default, constraint, <code>unknown</code>.</li>
    <li>Show what <code>const T</code> and <code>NoInfer</code> each change, with one call each.</li>
    <li>Spot a type parameter used once or only in a return type, and rewrite it.</li>
  </ul>
</div>`,
};
