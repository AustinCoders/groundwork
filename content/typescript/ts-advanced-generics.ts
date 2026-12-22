import type { Chapter } from "../types";

export const tsAdvancedGenerics: Chapter = {
  id: "ts-advanced-generics",
  num: "A1",
  title: "Advanced generics",
  short: "Advanced generics",
  levels: ["advanced"],
  prerequisites: ["ts-generics", "ts-mapped-conditional", "ts-functions", "ts-structural-typing", "ts-classes"],
  practice: [
    "ex-tsadvgen-pipe-compose",
    "ex-tsadvgen-variance-of",
    "ex-tsadvgen-step-builder",
    "ex-tsadvgen-max-comparable",
  ],
  ready: true,
  subtitle:
    "When Box&lt;Dog&gt; may stand in for Box&lt;Animal&gt;, how generics flow through other generics, and when to stop.",
  body: `<h3>Three questions the basics leave open</h3>
<p>
  <a href="/typescript/ts-generics">Generics</a> treated a type parameter
  as a wire from what goes into a function to what comes out, filled in
  fresh at each call. That model carries most everyday code. It runs out
  in three places, and each one is a section of this chapter.
</p>
<ul>
  <li><b>Substitution.</b> You hold a <code>Box&lt;Dog&gt;</code> and a
  function wants a <code>Box&lt;Animal&gt;</code>. Is that allowed? The
  answer depends on what <code>Box</code> does with its
  <code>T</code>, and working it out is called <b>variance</b>.</li>
  <li><b>Generics through generics.</b> You pass a generic function, such
  as <code>box&lt;T&gt;</code>, to another generic function, such as
  <code>pipe</code>. Does the result stay generic, or does
  <code>T</code> collapse to <code>unknown</code>?</li>
  <li><b>Types that carry information.</b> A builder that knows, at
  compile time, which of its steps have run, so <code>build()</code> is
  an error until the required ones have.</li>
</ul>
<p>
  The chapter ends with when not to: overloads and unions that beat a
  clever generic, and what advanced generics cost. Conditional types and
  <code>infer</code> from <a href="/typescript/ts-mapped-conditional">Mapped
  and conditional types</a> appear where they help. Recursive types belong to <a
  href="/typescript/ts-conditional-recursive-types">Conditional and
  recursive types</a>, and computing with types to <a
  href="/typescript/ts-type-level-programming">Type-level
  programming</a>.
</p>
<p>Every example uses the same two interfaces:</p>
<pre><code>interface Animal { name: string }
interface Dog extends Animal { bark(): string }

<span class="c">// Dog has everything Animal has, plus bark: a Dog fits where an Animal is expected</span></code></pre>

<h3>Variance, worked out from assignability</h3>
<p>
  Take any generic type <code>F&lt;T&gt;</code>. You know that
  <code>Dog</code> is assignable to <code>Animal</code>. Variance is the
  answer to one question: what does that tell you about
  <code>F&lt;Dog&gt;</code> and <code>F&lt;Animal&gt;</code>? There is
  nothing to memorise. In <a href="/typescript/ts-functions">Functions</a>
  you checked one function type against another by following the values:
  whatever flows across a boundary must fit where it lands. Apply that
  rule to every place <code>T</code> appears in <code>F</code>, and the
  answer falls out.
</p>
<pre><code>type Getter&lt;T&gt; = () =&gt; T;                                 <span class="c">// hands T out</span>
type Setter&lt;T&gt; = (value: T) =&gt; void;                       <span class="c">// takes T in</span>
type Cell&lt;T&gt; = { get: () =&gt; T; set: (value: T) =&gt; void };  <span class="c">// both</span>
type Tag&lt;T&gt; = { label: string };                            <span class="c">// neither</span>

<span class="c">// gd is a Getter&lt;Dog&gt;, ga a Getter&lt;Animal&gt;; sd, sa, cd, ca, td, ta likewise</span>

ga = gd;   <span class="c">// Getter&lt;Dog&gt; to Getter&lt;Animal&gt;: fine</span>
gd = ga;   <span class="c">// Getter&lt;Animal&gt; to Getter&lt;Dog&gt;</span>
error TS2322: Type 'Getter&lt;Animal&gt;' is not assignable to type 'Getter&lt;Dog&gt;'.
  Property 'bark' is missing in type 'Animal' but required in type 'Dog'.

sd = sa;   <span class="c">// Setter&lt;Animal&gt; to Setter&lt;Dog&gt;: fine</span>
sa = sd;   <span class="c">// Setter&lt;Dog&gt; to Setter&lt;Animal&gt;</span>
error TS2322: Type 'Setter&lt;Dog&gt;' is not assignable to type 'Setter&lt;Animal&gt;'.

ca = cd;   <span class="c">// error: set would be handed a Cat</span>
cd = ca;   <span class="c">// error: get would hand out a Cat</span>
ta = td;   <span class="c">// fine</span>
td = ta;   <span class="c">// also fine</span></code></pre>
<p>
  Reason as the code holding the variable. Whoever holds a
  <code>Getter&lt;Animal&gt;</code> calls it and expects an animal. A <code>Getter&lt;Dog&gt;</code> returns dogs, and every dog is
  an animal, so it can stand in. The reverse fails: a
  <code>Getter&lt;Animal&gt;</code> might return a cat to code that was
  promised dogs. The generic types relate <em>in the same direction</em>
  as their arguments, and that is called <b>covariance</b>.
</p>
<p>
  Setters run the other way. Whoever holds a
  <code>Setter&lt;Dog&gt;</code> will only ever pass dogs in. A
  <code>Setter&lt;Animal&gt;</code> accepts any animal, so it handles
  those dogs without trouble. But a <code>Setter&lt;Dog&gt;</code> held
  as a <code>Setter&lt;Animal&gt;</code> could be handed a cat and call
  <code>bark</code> on it. The direction is reversed:
  <b>contravariance</b>.
</p>
<p>
  <code>Cell</code> both hands out and takes in. Each direction breaks
  one of its two members, so neither assignment is allowed:
  <b>invariance</b>. <code>Tag</code> never mentions <code>T</code>, so
  <code>Tag&lt;Dog&gt;</code> and <code>Tag&lt;Animal&gt;</code> are both
  just <code>{ label: string }</code>, and both directions pass. That
  last case is <b>bivariance</b>.
</p>

<h4>Four possible answers</h4>
<table>
  <tr><th>Variance</th><th><code>F&lt;Dog&gt;</code> to <code>F&lt;Animal&gt;</code></th><th><code>F&lt;Animal&gt;</code> to <code>F&lt;Dog&gt;</code></th><th>What <code>F</code> does with <code>T</code></th></tr>
  <tr><td>Covariant</td><td>yes</td><td>no</td><td>only hands it out</td></tr>
  <tr><td>Contravariant</td><td>no</td><td>yes</td><td>only takes it in</td></tr>
  <tr><td>Invariant</td><td>no</td><td>no</td><td>both</td></tr>
  <tr><td>Bivariant</td><td>yes</td><td>yes</td><td>neither, or TypeScript chose not to check</td></tr>
</table>

<figure>
  <svg viewBox="0 0 700 400" class="dg" role="img" aria-label="Dog is assignable to Animal. Getter of Dog is assignable to Getter of Animal, the same direction. Setter of Animal is assignable to Setter of Dog, the reverse direction. Cell is assignable in neither direction. Tag is assignable in both directions.">
    <g class="rough">
      <rect class="box" x="40" y="20" width="170" height="44" rx="8" />
      <rect class="box" x="490" y="20" width="170" height="44" rx="8" />
      <rect class="boxg" x="40" y="100" width="170" height="44" rx="8" />
      <rect class="boxg" x="490" y="100" width="170" height="44" rx="8" />
      <rect class="boxy" x="40" y="175" width="170" height="44" rx="8" />
      <rect class="boxy" x="490" y="175" width="170" height="44" rx="8" />
      <rect class="boxr" x="40" y="250" width="170" height="44" rx="8" />
      <rect class="boxr" x="490" y="250" width="170" height="44" rx="8" />
      <rect class="box" x="40" y="325" width="170" height="44" rx="8" />
      <rect class="box" x="490" y="325" width="170" height="44" rx="8" />
    </g>
    <line class="ln" x1="210" y1="46" x2="486" y2="46" marker-end="url(#arrow)" />
    <line class="lng" x1="210" y1="128" x2="486" y2="128" marker-end="url(#arrow)" />
    <line class="lng" x1="490" y1="203" x2="214" y2="203" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="210" y1="278" x2="490" y2="278" />
    <line class="lng" x1="210" y1="345" x2="486" y2="345" marker-end="url(#arrow)" />
    <line class="lng" x1="490" y1="359" x2="214" y2="359" marker-end="url(#arrow)" />
    <text class="lbl" x="125" y="47" text-anchor="middle" style="font-size:15px">Dog</text>
    <text class="lbl" x="575" y="47" text-anchor="middle" style="font-size:15px">Animal</text>
    <text class="lbl" x="125" y="127" text-anchor="middle" style="font-size:15px">Getter&lt;Dog&gt;</text>
    <text class="lbl" x="575" y="127" text-anchor="middle" style="font-size:15px">Getter&lt;Animal&gt;</text>
    <text class="lbl" x="125" y="202" text-anchor="middle" style="font-size:15px">Setter&lt;Dog&gt;</text>
    <text class="lbl" x="575" y="202" text-anchor="middle" style="font-size:15px">Setter&lt;Animal&gt;</text>
    <text class="lbl" x="125" y="277" text-anchor="middle" style="font-size:15px">Cell&lt;Dog&gt;</text>
    <text class="lbl" x="575" y="277" text-anchor="middle" style="font-size:15px">Cell&lt;Animal&gt;</text>
    <text class="lbl" x="125" y="352" text-anchor="middle" style="font-size:15px">Tag&lt;Dog&gt;</text>
    <text class="lbl" x="575" y="352" text-anchor="middle" style="font-size:15px">Tag&lt;Animal&gt;</text>
    <text class="sm" x="348" y="38" text-anchor="middle">assignable (the starting fact)</text>
    <text class="sm gr" x="348" y="119" text-anchor="middle">covariant: same direction</text>
    <text class="sm gr" x="348" y="194" text-anchor="middle">contravariant: reversed</text>
    <text class="sm rd" x="348" y="269" text-anchor="middle">invariant: neither way</text>
    <text class="sm" x="348" y="336" text-anchor="middle">bivariant: both ways</text>
  </svg>
  <figcaption>Start from one fact, Dog fits Animal, and ask which way each generic type lets values move. The arrow points from the type that is assignable to the type it is assigned to.</figcaption>
</figure>

<p>
  For a larger type, you do not reason member by member. Label every
  place <code>T</code> appears as an <b>output</b> position (values of
  <code>T</code> flow out to whoever holds the type) or an <b>input</b>
  position (they flow in). Start every occurrence as an output, then
  walk inward: each time you pass into a function's parameter list, flip
  the label. Return types, properties and array elements keep it. Then
  combine: only outputs makes the type covariant, only inputs
  contravariant, both invariant, and no occurrences at all bivariant.
</p>

<h4>Dry run: the variance of Feed&lt;T&gt;</h4>
<pre><code>interface Feed&lt;T&gt; {
  latest: () =&gt; T;
  onChange: (listener: (value: T) =&gt; void) =&gt; void;
  map: &lt;U&gt;(fn: (value: T) =&gt; U) =&gt; Feed&lt;U&gt;;
}

interface WritableFeed&lt;T&gt; extends Feed&lt;T&gt; {
  push: (value: T) =&gt; void;
}</code></pre>
<table>
  <tr><th>Occurrence of <code>T</code></th><th>Path from the top</th><th>Parameter lists crossed</th><th>Position</th></tr>
  <tr><td><code>latest</code></td><td>property, then the return type</td><td>0</td><td>output</td></tr>
  <tr><td><code>onChange</code></td><td>property, parameter <code>listener</code>, then its parameter <code>value</code></td><td>2: flip, flip back</td><td>output</td></tr>
  <tr><td><code>map</code></td><td>property, parameter <code>fn</code>, then its parameter <code>value</code></td><td>2</td><td>output</td></tr>
  <tr><td><code>push</code> (only in <code>WritableFeed</code>)</td><td>property, parameter <code>value</code></td><td>1</td><td>input</td></tr>
  <tr><td colspan="2"><b>Feed</b>: outputs only</td><td colspan="2"><b>covariant</b></td></tr>
  <tr><td colspan="2"><b>WritableFeed</b>: outputs and an input</td><td colspan="2"><b>invariant</b></td></tr>
</table>
<p class="sub">
  The second row surprises people, so check it with values. A
  <code>Feed&lt;Dog&gt;</code> calls your listener with dogs. If you hold
  it as a <code>Feed&lt;Animal&gt;</code>, you supply a listener that
  copes with any animal, and it only ever receives dogs: safe. Two flips
  cancel, so values of <code>T</code> still flow out of the feed, into
  your code. <code>U</code> in <code>map</code> is a different
  parameter and plays no part. The compiler agrees: assigning
  <code>Feed&lt;Dog&gt;</code> to <code>Feed&lt;Animal&gt;</code>
  compiles, the reverse fails, and both directions fail for
  <code>WritableFeed</code>, the error naming <code>push</code> one way
  and <code>latest</code> the other.
</p>

<h4>Where TypeScript is deliberately loose</h4>
<p>
  TypeScript departs from the sound rule in two places, both for
  convenience:
</p>
<ul>
  <li><b>Method syntax.</b> A member written <code>set(value: T): void</code>
  instead of <code>set: (value: T) =&gt; void</code> has its parameters
  compared in either direction, even under <code>strict</code> (<a
  href="/typescript/ts-functions">Functions</a> explains why: arrays).
  So a <code>T</code> inside a method's parameter adds no constraint at
  all. An interface whose only member is <code>set(value: T): void</code>
  is bivariant.</li>
  <li><b>Writable properties and arrays.</b> <code>{ value: T }</code>
  can be written to, so strictly <code>T</code> is in both positions. The
  checker treats it as an output anyway, which is why
  <code>string[]</code> is assignable to <code>(string | number)[]</code>.
  Only <code>readonly</code> properties and <code>readonly T[]</code> are
  honestly covariant.</li>
</ul>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output (tsc accepts every line)</p>
  <pre><code>class Animal {
  constructor(public name: string) {}
}
class Dog extends Animal {
  bark() { return this.name + ": woof"; }
}
class Cat extends Animal {}

class Cage&lt;T&gt; {
  private items: T[] = [];
  put(item: T): void { this.items.push(item); }
  all(): T[] { return this.items; }
}

const kennel = new Cage&lt;Dog&gt;();
kennel.put(new Dog("rex"));
const shelter: Cage&lt;Animal&gt; = kennel;
shelter.put(new Cat("tom"));

for (const dog of kennel.all()) {
  try {
    console.log(dog.bark());
  } catch (err) {
    console.log((err as Error).name);
  }
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>rex: woof</code> only: the cat went into a different cage</li>
    <li data-choice="b"><code>rex: woof</code>, then <code>TypeError</code></li>
    <li data-choice="c"><code>rex: woof</code>, then <code>tom: woof</code></li>
    <li data-choice="d"><code>TypeError</code> at <code>shelter.put</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>shelter</code> and <code>kennel</code> are one object, so the
      cat lands in the dog cage. The compiler allowed the assignment
      because <code>put</code> uses method syntax, so its parameter adds
      no constraint, and <code>all()</code> hands <code>T</code> out: the
      class measures as covariant. The loop then calls
      <code>bark</code> on a cat.
    </p>
  </div>
</div>

<h4>How the checker uses variance</h4>
<p>
  Expanding <code>Feed&lt;Dog&gt;</code> and <code>Feed&lt;Animal&gt;</code>
  and comparing every member is correct but slow, and library types are
  big and often refer to themselves. So the checker measures each type
  parameter's variance once per generic declaration, by comparing two
  instantiations built from private marker types, one a subtype of the
  other, and keeps the answer. After that, comparing two instantiations
  of the <em>same</em> generic compares only their type arguments. That
  is why the <code>Getter</code> error above never mentions a member: it
  jumps from <code>Getter&lt;Animal&gt;</code> straight to
  "<code>bark</code> is missing". Comparisons with any other type still
  go through the structure, and when <code>T</code> passes through a
  conditional or mapped type the measurement can be marked unreliable,
  so the checker falls back to the structure.
</p>

<h3>Variance annotations: in and out</h3>
<p>
  Since TypeScript 4.7 you can state a type parameter's variance instead
  of leaving it to be measured: <code>out T</code> for covariant,
  <code>in T</code> for contravariant, <code>in out T</code> for
  invariant. The words match the labelling rule: <code>out</code> means
  values of <code>T</code> only come out.
</p>
<pre><code>interface Producer&lt;out T&gt; { get: () =&gt; T }
interface Consumer&lt;in T&gt; { put: (value: T) =&gt; void }
interface Bad&lt;out T&gt; { put: (value: T) =&gt; void }

error TS2636: Type 'Bad&lt;sub-T&gt;' is not assignable to type 'Bad&lt;super-T&gt;' as implied by variance annotation.
  Types of property 'put' are incompatible.
    Type '(value: sub-T) =&gt; void' is not assignable to type '(value: super-T) =&gt; void'.</code></pre>
<p>
  Annotations are not comments. The compiler checks each one against the
  structure, and the error shows how: it builds <code>Bad</code> with the
  marker types <code>sub-T</code> and <code>super-T</code> and tries the
  direction you claimed. A claim the structure cannot keep is an error at
  the declaration, which is where you want it. Annotations are allowed on
  the type parameters of interfaces, classes, and type aliases for
  object, function, constructor and mapped types. On an alias such as
  <code>type Id&lt;in T&gt; = T</code> you get TS2637, and on a
  function's own type parameters TS1274.
</p>
<p>
  The check only stops you claiming something <em>looser</em> than the
  structure allows. Claiming something stricter is accepted, and from
  then on the checker uses your claim. That fixes the cage from the
  prediction above:
</p>
<pre><code>class StrictCage&lt;in out T&gt; {
  private items: T[] = [];
  put(item: T): void { this.items.push(item); }
  all(): T[] { return this.items; }
}
const shelter2: StrictCage&lt;Animal&gt; = dogCage2;

error TS2322: Type 'StrictCage&lt;Dog&gt;' is not assignable to type 'StrictCage&lt;Animal&gt;'.
  Property 'bark' is missing in type 'Animal' but required in type 'Dog'.</code></pre>

<h4>When an annotation earns its place</h4>
<ul>
  <li><b>To make the checker stricter than the structure.</b> A class
  whose methods take <code>T</code> is measured loosely because of method
  bivariance. <code>in out T</code> restores the honest answer without
  rewriting every method as an arrow property. Phantom type parameters,
  in the builder section below, are the other case.</li>
  <li><b>To pin down intent in a published type.</b> With <code>out
  T</code> on a library's <code>ReadonlyStore&lt;T&gt;</code>, a later
  edit that adds a setter fails at the declaration instead of silently
  breaking assignments in users' code.</li>
  <li><b>For checking speed in very large or recursive types.</b> An
  annotated parameter needs no measuring. That is for library authors
  who have profiled a problem, not a habit.</li>
</ul>
<p>
  Leave them off everyday application types: measurement gets those
  right, and an annotation is one more thing to decode. Adding one to
  silence an error does not work anyway, since a claim looser than the
  structure is rejected.
</p>

<h3>Generic functions passed to generic functions</h3>
<p>
  A <code>pipe</code> for two steps is three type parameters wired in a
  chain: the input of the first, the value between, and the output of
  the second. (The JavaScript side of <code>pipe</code> and
  <code>compose</code> is in <a href="/notes/scope-functions">Scope and
  functions</a>.)
</p>
<pre><code>function pipe&lt;A, B, C&gt;(f: (a: A) =&gt; B, g: (b: B) =&gt; C): (a: A) =&gt; C {
  return (a) =&gt; g(f(a));
}

const lenDouble = pipe((s: string) =&gt; s.length, (n) =&gt; n * 2);
<span class="c">// (a: string) =&gt; number</span></code></pre>
<p>
  With ordinary functions this is the inference you already know: the
  first argument gives <code>A = string</code> and
  <code>B = number</code>, the unannotated arrow is typed from
  <code>B</code>, and its return gives <code>C</code>. The interesting
  case is when the steps are themselves generic:
</p>
<pre><code>function box&lt;T&gt;(value: T) { return { value }; }
function list&lt;T&gt;(item: T): T[] { return [item]; }

const boxThenList = pipe(box, list);
<span class="c">// &lt;T&gt;(a: T) =&gt; { value: T }[]</span></code></pre>
<p>
  The result is itself generic: <code>boxThenList("hi")</code> returns
  <code>{ value: string }[]</code>, <code>boxThenList(42)</code>
  <code>{ value: number }[]</code>. The compiler did not pick one type
  for <code>A</code>. With nothing to pick it from, that would be
  <code>unknown</code>, and the result would be the useless
  <code>(a: unknown) =&gt; { value: unknown }[]</code>, which is what
  TypeScript produced before version 3.4. Instead it lifts
  <code>box</code>'s own type parameter onto the result. This is
  <b>higher-order function type inference</b>. It applies when a generic
  function is passed to a generic function whose parameter and return
  are plain function types, each with a single call signature, and
  nothing earlier in the call has already fixed the type parameters
  involved.
</p>

<div class="try" data-lang="ts">
  <pre><code>function pipe&lt;A, B, C&gt;(f: (a: A) =&gt; B, g: (b: B) =&gt; C): (a: A) =&gt; C {
  return (a) =&gt; g(f(a));
}
function box&lt;T&gt;(value: T) { return { value }; }
function list&lt;T&gt;(item: T): T[] { return [item]; }

const boxThenList = pipe(box, list);   <span class="c">// &lt;T&gt;(a: T) =&gt; { value: T }[]</span>
console.log(JSON.stringify(boxThenList("hi")));
console.log(JSON.stringify(boxThenList(42)));

const slug = pipe(
  (s: string) =&gt; s.trim().toLowerCase(),
  (s) =&gt; s.split(" ").filter(Boolean).join("-"),
);
console.log(slug("  Hello Big   World "));</code></pre>
</div>
<p class="sub">
  The types are erased when this runs. In an editor, hover
  <code>boxThenList</code> to see the generic result, then wrap
  <code>box</code> in an arrow, <code>(x) =&gt; box(x)</code>, and watch
  it become <code>unknown</code>.
</p>

<h4>Why pipe works and compose struggles</h4>
<p>
  <code>compose</code> is <code>pipe</code> with the arguments reversed:
  <code>compose(g, f)</code> runs <code>f</code> first. At run time the
  two are interchangeable. To the type checker they are not, because
  inference works through the arguments from left to right, setting
  aside only unannotated arrows to type at the end.
</p>
<pre><code>function compose&lt;A, B, C&gt;(g: (b: B) =&gt; C, f: (a: A) =&gt; B): (a: A) =&gt; C {
  return (a) =&gt; g(f(a));
}

const c1 = compose((n) =&gt; n * 2, (s: string) =&gt; s.length);   <span class="c">// (a: string) =&gt; number</span>
const c2 = compose(list, box);

error TS2345: Argument of type '&lt;T&gt;(value: T) =&gt; { value: T; }' is not assignable to parameter of type '(a: unknown) =&gt; T'.</code></pre>
<p>
  <code>c1</code> works because its unannotated first argument is set
  aside while <code>A</code> and <code>B</code> are read from the
  second. In <code>c2</code> both arguments are generic, and the first,
  <code>list</code>, needs a <code>B</code> that only the second can
  supply, so inference fails. In <code>pipe(box, list)</code> the step
  that produces the information comes first, matching the order the
  compiler reads. That is why inference-heavy libraries offer
  <code>pipe</code>, and the habit to copy: put the argument that
  determines a type parameter before the ones that consume it.
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const pipe = &lt;A, B, C&gt;(f: (a: A) =&gt; B, g: (b: B) =&gt; C) =&gt; (a: A): C =&gt; g(f(a));
const compose = &lt;A, B, C&gt;(g: (b: B) =&gt; C, f: (a: A) =&gt; B) =&gt; (a: A): C =&gt; g(f(a));

const add1 = (n: number) =&gt; n + 1;
const double = (n: number) =&gt; n * 2;

console.log(pipe(add1, double)(3));
console.log(compose(add1, double)(3));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>8</code>, then <code>8</code></li>
    <li data-choice="b"><code>7</code>, then <code>8</code></li>
    <li data-choice="c"><code>8</code>, then <code>7</code></li>
    <li data-choice="d"><code>7</code>, then <code>7</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>pipe</code> runs left to right: <code>add1(3)</code> is 4,
      doubled to 8. <code>compose</code> runs right to left:
      <code>double(3)</code> is 6, plus one is 7. Both type-check because
      every step is annotated, so argument order only changes the
      result, not inference. With unannotated or generic steps, the order
      decides whether inference succeeds at all.
    </p>
  </div>
</div>

<h4>Where the generic gets lost</h4>
<ul>
  <li><b>Wrapping a generic in an arrow.</b>
  <code>pipe((x) =&gt; box(x), list)</code> gives
  <code>(a: unknown) =&gt; { value: unknown }[]</code>. The arrow has its
  own, non-generic signature, and with no annotation its
  <code>x</code> can only be <code>unknown</code>. Pass the generic
  function itself.</li>
  <li><b>A wrapper whose result is not a plain function type.</b> The
  lifting needs the higher-order function to return a type with a single
  call signature and nothing else. React's <code>memo</code> returns a
  component type that also carries properties, so with React's own type
  declarations, <code>memo(Select)</code> on a generic component fixes
  its type parameter to <code>unknown</code>. The component section shows
  the usual workaround.</li>
  <li><b>Overloaded functions.</b> When an overloaded function is passed
  as an argument, inference uses its <em>last</em> signature only. If
  <code>parse</code> has the overloads <code>(input: string): number</code>
  then <code>(input: number): string</code>, <code>pipe(parse, box)</code>
  is <code>(a: number) =&gt; { value: string }</code>, and
  <code>["1", "2"].map(parse)</code> fails with TS2345.
  <code>infer</code> behaves the same way: <code>ReturnType&lt;typeof
  parse&gt;</code> is <code>string</code>, read from the last overload.
  Order overloads so the most general one is last.</li>
  <li><b>Any number of steps.</b> A <code>pipe</code> that takes any
  number of functions needs either a ladder of overloads, one per
  length, or a recursive check over a tuple of functions. The second is
  the subject of <a href="/typescript/ts-type-level-programming">Type-level
  programming</a>.</li>
</ul>

<h3>Constraints that mention the type being constrained</h3>
<p>
  In Generics, one type parameter's constraint referred to another:
  <code>K extends keyof T</code>. The next step is a constraint that
  refers to the parameter itself. The classic case is a
  <code>max</code> that works for anything comparable. Here is the
  obvious first attempt:
</p>
<pre><code>interface Ord { compareTo: (other: Ord) =&gt; number }
function maxOrd&lt;T extends Ord&gt;(items: readonly T[]): T { ... }

class Money {
  constructor(readonly cents: number) {}
  compareTo(other: Money) { return this.cents - other.cents; }
}
maxOrd([new Money(5)]);

error TS2322: Type 'Money' is not assignable to type 'Ord'.
  Types of property 'compareTo' are incompatible.
    Type '(other: Money) =&gt; number' is not assignable to type '(other: Ord) =&gt; number'.</code></pre>
<p>
  Variance explains the error. An <code>Ord</code> promises to compare
  itself with <em>any</em> <code>Ord</code>, because
  <code>other</code> sits in an input position. <code>Money</code> can
  only compare itself with money, so it cannot keep that promise. What
  you want to say is narrower: "a <code>T</code> that can be compared
  with other <code>T</code>s". To say it, the constraint must mention
  <code>T</code>:
</p>
<pre><code>interface Comparable&lt;T&gt; { compareTo: (other: T) =&gt; number }

function max&lt;T extends Comparable&lt;T&gt;&gt;(items: readonly T[]): T {
  let best = items[0];
  for (const item of items) if (item.compareTo(best) &gt; 0) best = item;
  return best;
}

<span class="c">// Version: another class, with a major field and compareTo(other: Version)</span>
max([new Money(5), new Money(9)]);          <span class="c">// T = Money: Money is a Comparable&lt;Money&gt;</span>
max([new Money(5), new Version(1)]);

error TS2322: Type 'Money' is not assignable to type 'Comparable&lt;Money | Version&gt;'.
  Types of property 'compareTo' are incompatible.</code></pre>
<p>
  This pattern is called an <b>F-bounded</b> constraint: the bound on
  <code>T</code> is a function of <code>T</code>. Java's
  <code>Comparable&lt;T&gt;</code> and <code>Enum&lt;E extends
  Enum&lt;E&gt;&gt;</code> are the same idea. Inside <code>max</code>,
  <code>item.compareTo(best)</code> checks because <code>best</code> is a
  <code>T</code>, exactly what <code>compareTo</code> accepts. Outside,
  mixing money and versions infers <code>T = Money | Version</code>, and
  neither class can compare itself with that union, so the call is
  rejected, which is right: their <code>compareTo</code> methods would
  read fields the other type lacks.
</p>
<div class="warn">
  <span class="ttl">&#9888; The constraint must use property syntax</span>
  Write <code>Comparable</code> as <code>compareTo(other: T): number</code>
  and the mixed call compiles: method syntax compares parameters in both
  directions, so <code>Money</code>'s method passes for
  <code>Comparable&lt;Money | Version&gt;</code>. At run time
  <code>Version.compareTo</code> then reads <code>other.major</code> on a
  <code>Money</code>, gets <code>undefined</code>, and every comparison
  is <code>NaN</code>. The syntax that matters is the constraint's; the
  classes can keep ordinary methods.
</div>
<div class="try">
  <pre><code>class Money {
  constructor(cents) { this.cents = cents; }
  compareTo(other) { return this.cents - other.cents; }
}
class Version {
  constructor(major) { this.major = major; }
  compareTo(other) { return this.major - other.major; }
}
function max(items) {
  let best = items[0];
  for (const item of items) if (item.compareTo(best) &gt; 0) best = item;
  return best;
}

console.log(max([new Money(5), new Money(9)]).cents);
console.log(String(new Version(2).compareTo(new Money(5))));
console.log(max([new Money(5), new Version(3)]).constructor.name);
console.log(max([new Version(3), new Money(5)]).constructor.name);</code></pre>
</div>
<p class="sub">
  This is what the mixed call runs. Comparing a version with money gives
  <code>NaN</code>, <code>NaN &gt; 0</code> is false, so the "largest"
  item is whichever came first.
</p>

<h3>Inference from where the result goes</h3>
<p>
  <a href="/typescript/ts-structural-typing">Structural typing</a> showed
  <code>const names: string[] = empty()</code> filling <code>T</code>
  from the annotation. In general, when a generic call sits where a type
  is already expected (an annotated variable, a <code>return</code> in a
  function with a declared return type, an argument to a typed
  parameter), that expected type is a second inference source, the
  <b>return position</b>. Two rules govern it.
</p>
<p>
  <b>Arguments win.</b> Inferences from arguments take priority over the
  expected type. When the result is invariant, that difference shows:
</p>
<pre><code>interface Cell&lt;T&gt; { get: () =&gt; T; set: (v: T) =&gt; void }
declare function cell&lt;T&gt;(initial: T): Cell&lt;T&gt;;

const c: Cell&lt;string | number&gt; = cell("x");

error TS2322: Type 'Cell&lt;string&gt;' is not assignable to type 'Cell&lt;string | number&gt;'.
  Types of property 'set' are incompatible.</code></pre>
<p>
  The argument said <code>string</code>, so <code>T = string</code>,
  and a <code>Cell&lt;string&gt;</code> cannot become a
  <code>Cell&lt;string | number&gt;</code>, since <code>set</code> takes
  <code>T</code> in. The fix is to state the type where inference
  starts, <code>cell&lt;string | number&gt;("x")</code>, not to assert the
  result afterwards.
</p>
<p>
  <b>The expected type still shapes the arguments.</b> It flows into
  them as a contextual type, which mostly decides whether literals stay
  literal:
</p>
<pre><code>declare function first&lt;T&gt;(items: T[]): T;
declare function pair&lt;T&gt;(x: T): [T, T];

const a = first(["a", "b"]);                 <span class="c">// string</span>
const b: "a" | "b" = first(["a", "b"]);      <span class="c">// fine: the literals were kept</span>
const p = pair(1);                           <span class="c">// [number, number]</span>
const q: [1 | 2, 1 | 2] = pair(1);           <span class="c">// fine: T = 1</span>
const r: Cell&lt;"x" | "y"&gt; = cell("x");        <span class="c">// error: Cell&lt;"x"&gt;, kept literal but not widened to the union</span></code></pre>
<p>
  The best-known trap combines both rules. A simplified
  <code>useState&lt;S&gt;(initial: S): [S, (next: S) =&gt; void]</code>
  called as <code>useState(null)</code> infers <code>S = null</code>
  from the argument, and the setter then accepts nothing but
  <code>null</code>. Nothing on the left says what else the state may
  hold, so the type argument has to be written:
  <code>useState&lt;User | null&gt;(null)</code>.
</p>

<h3>Overloads, generics or a conditional return type</h3>
<p>
  When a function's output type depends on its input, you have three
  ways to say so. Take a <code>load(mode)</code> that returns one
  <code>Item</code> for <code>"one"</code> and an
  <code>Item[]</code> for <code>"many"</code>:
</p>
<pre><code><span class="c">// 1. Overloads</span>
function load(mode: "one"): Item;
function load(mode: "many"): Item[];
function load(mode: "one" | "many"): Item | Item[] { ... }

<span class="c">// 2. A generic with a conditional return type</span>
function load&lt;M extends "one" | "many"&gt;(mode: M): M extends "one" ? Item : Item[] { ... }

<span class="c">// 3. A plain union</span>
function load(mode: "one" | "many"): Item | Item[] { ... }</code></pre>
<p>
  <a href="/typescript/ts-generics">Generics</a> showed the catch with
  the second: the compiler does not narrow <code>M</code> when the body
  checks <code>mode</code>, so every <code>return</code> needs an
  assertion (checked with TypeScript 5.9). The overloads have a catch of
  their own that appears only at the call site, when the caller's
  argument is itself a union:
</p>
<pre><code>declare const mode: "one" | "many";
load(mode);   <span class="c">// with the overloads</span>

error TS2769: No overload matches this call.
  Overload 1 of 2, '(mode: "one"): Item', gave the following error.
    Argument of type '"one" | "many"' is not assignable to parameter of type '"one"'.
  Overload 2 of 2, '(mode: "many"): Item[]', gave the following error.
    Argument of type '"one" | "many"' is not assignable to parameter of type '"many"'.</code></pre>
<p>
  Each overload is tried on its own, and neither accepts both cases. The
  conditional version distributes over the union and returns
  <code>Item | Item[]</code>, which is exactly right. The fix for
  overloads is a third signature taking the union, which is easy to
  forget.
</p>
<table>
  <tr><th></th><th>Overloads</th><th>Conditional return</th><th>Plain union</th></tr>
  <tr><td>Caller passes a literal</td><td>precise</td><td>precise</td><td>must narrow the result</td></tr>
  <tr><td>Caller passes a union</td><td>TS2769 unless a union overload exists</td><td>distributes: precise</td><td>fine</td></tr>
  <tr><td>Body is checked</td><td>against the loose implementation signature only</td><td>needs an assertion per return</td><td>fully</td></tr>
  <tr><td>Passed to <code>map</code> or <code>pipe</code>, or read with <code>infer</code></td><td>last signature only</td><td>the whole signature</td><td>the whole signature</td></tr>
  <tr><td>Error messages</td><td>one block per overload</td><td>show the unevaluated conditional</td><td>plain</td></tr>
  <tr><td>Set of input types</td><td>closed: you list them</td><td>open</td><td>closed</td></tr>
</table>
<p>
  A rule that survives review: output is the input's own type, use a
  plain generic. Two or three fixed cases, use overloads, plus a union
  overload if callers may pass a union. An open set of inputs mapped by
  a real type function, use a conditional return and keep its assertion
  in one place. If callers would narrow the result anyway, return the
  plain union.
</p>

<h3>Generic component props</h3>
<p>
  A React function component is a function of one argument, its props,
  so a generic component is a generic function and everything above
  applies. A select box that works for any option type:
</p>
<pre><code>type SelectProps&lt;T&gt; = {
  options: readonly T[];
  value: T | null;
  getLabel: (option: T) =&gt; string;
  onChange: (option: T) =&gt; void;
};

function Select&lt;T&gt;({ options, value, getLabel, onChange }: SelectProps&lt;T&gt;) {
  return (
    &lt;ul&gt;
      {options.map((o) =&gt; (
        &lt;li key={getLabel(o)} aria-selected={o === value} onClick={() =&gt; onChange(o)}&gt;
          {getLabel(o)}
        &lt;/li&gt;
      ))}
    &lt;/ul&gt;
  );
}

&lt;Select options={users} value={null} getLabel={(u) =&gt; u.name} onChange={setUser} /&gt;
<span class="c">// T = User, read from options; u in getLabel is typed from it</span></code></pre>
<p>
  JSX passes the attributes as one object argument, so inference reads
  <code>T</code> from <code>options</code> and types the
  <code>getLabel</code> arrow last, as in any generic call. Passing <code>value={{ id: 1 }}</code> fails with TS2741,
  <code>Property 'name' is missing</code>, because the value must be a
  <code>T</code> too. Three things trip people up:
</p>
<ul>
  <li><b>Arrow components in .tsx files.</b> <code>const Select = &lt;T&gt;(props:
  SelectProps&lt;T&gt;) =&gt; ...</code> is parsed as a JSX tag
  <code>&lt;T&gt;</code>, giving TS17008, <code>JSX element 'T' has no
  corresponding closing tag</code>. Write <code>&lt;T,&gt;</code> or
  <code>&lt;T extends unknown&gt;</code>, or use a function
  declaration.</li>
  <li><b>Wrappers erase the generic.</b> As the previous section showed,
  <code>memo(Select)</code> gives props typed with <code>unknown</code>.
  The common workaround is <code>const MemoSelect = memo(Select) as typeof
  Select</code>, an assertion that is safe because <code>memo</code> does
  not change the props.</li>
  <li><b>Explicit type arguments work in JSX.</b>
  <code>&lt;Select&lt;User&gt; options={[]} ... /&gt;</code> fixes
  <code>T</code> when the props give nothing to infer from, such as an
  empty list.</li>
</ul>

<h3>Builders that remember which steps ran</h3>
<p>
  <a href="/typescript/ts-classes">Classes</a> typed a fluent builder
  with the <code>this</code> type: each method mutates the builder and
  returns it. That keeps the chain typed but says nothing about
  <em>which</em> calls have happened, so <code>build()</code> on an empty
  builder compiles. A type parameter can carry that knowledge. Each step
  returns a builder whose type argument records one more completed step,
  and <code>build</code> declares a <code>this</code> parameter (from <a
  href="/typescript/ts-functions">Functions</a>) that only a finished
  builder satisfies.
</p>
<pre><code>type Steps = { url: boolean; method: boolean };

class Phantom&lt;S extends Steps&gt; {
  constructor(private readonly parts: Partial&lt;HttpRequest&gt;) {}
  url(url: string): Phantom&lt;{ url: true; method: S["method"] }&gt; { ... }
  method(m: Method): Phantom&lt;{ url: S["url"]; method: true }&gt; { ... }
  build(this: Phantom&lt;{ url: true; method: true }&gt;): HttpRequest { ... }
}

new Phantom&lt;{ url: false; method: false }&gt;({}).build();   <span class="c">// compiles!</span></code></pre>
<p>
  The last line should be an error and is not. Variance explains it.
  <code>S</code> appears only in other <code>Phantom</code> types and in
  <code>this</code>; no member's actual type depends on it, so every
  <code>Phantom&lt;X&gt;</code> has the same structure as every other.
  A parameter like this, present in the name but absent from the
  structure, is a <b>phantom type parameter</b>, and it measures as
  bivariant, so any builder passes the <code>this</code> check. The
  state has to be made to matter, in one of two ways:
</p>
<pre><code>class RequestBuilder&lt;S extends Steps&gt; {
  declare private readonly state: S;     <span class="c">// a type-only field: S is now an output</span>
  ...
}
<span class="c">// or: class RequestBuilder&lt;out S extends Steps&gt; { ... }</span>

RequestBuilder.create().url("/a").build();

error TS2684: The 'this' context of type 'RequestBuilder&lt;{ url: true; method: false; }&gt;' is not assignable to method's 'this' of type 'RequestBuilder&lt;{ url: true; method: true; }&gt;'.
  Type '{ url: true; method: false; }' is not assignable to type '{ url: true; method: true; }'.
    Types of property 'method' are incompatible.
      Type 'false' is not assignable to type 'true'.
</code></pre>
<p>
  A <code>declare</code> field exists only for the checker and emits
  nothing. It puts <code>S</code> in an output position, so the builder
  is covariant in <code>S</code> and <code>{ url: true; method: false
  }</code> no longer fits. The <code>out</code> annotation declares the
  same variance directly. Either way the error names the missing
  step.
</p>

<figure>
  <svg viewBox="0 0 700 300" class="dg" role="img" aria-label="Builder states. The start state has url false and method false. url() moves to url true; method() moves to method true. From either, the other call reaches the state with both true, the only state where build() is allowed, producing the request.">
    <g class="rough">
      <rect class="boxy" x="20" y="120" width="180" height="56" rx="8" />
      <rect class="box" x="260" y="30" width="180" height="56" rx="8" />
      <rect class="box" x="260" y="210" width="180" height="56" rx="8" />
      <rect class="boxg" x="500" y="120" width="180" height="56" rx="8" />
      <rect class="boxg" x="540" y="236" width="140" height="44" rx="8" />
    </g>
    <line class="ln" x1="200" y1="135" x2="256" y2="78" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="161" x2="256" y2="218" marker-end="url(#arrow)" />
    <line class="ln" x1="440" y1="78" x2="496" y2="135" marker-end="url(#arrow)" />
    <line class="ln" x1="440" y1="218" x2="496" y2="161" marker-end="url(#arrow)" />
    <line class="lng" x1="610" y1="176" x2="610" y2="232" marker-end="url(#arrow)" />
    <text class="lbl" x="110" y="144" text-anchor="middle" style="font-size:14px">url: false</text>
    <text class="lbl" x="110" y="164" text-anchor="middle" style="font-size:14px">method: false</text>
    <text class="lbl" x="350" y="54" text-anchor="middle" style="font-size:14px">url: true</text>
    <text class="lbl" x="350" y="74" text-anchor="middle" style="font-size:14px">method: false</text>
    <text class="lbl" x="350" y="234" text-anchor="middle" style="font-size:14px">url: false</text>
    <text class="lbl" x="350" y="254" text-anchor="middle" style="font-size:14px">method: true</text>
    <text class="lbl" x="590" y="144" text-anchor="middle" style="font-size:14px">url: true</text>
    <text class="lbl" x="590" y="164" text-anchor="middle" style="font-size:14px">method: true</text>
    <text class="lbl" x="610" y="263" text-anchor="middle" style="font-size:14px">HttpRequest</text>
    <text class="sm" x="196" y="96">url()</text>
    <text class="sm" x="180" y="214">method()</text>
    <text class="sm" x="474" y="96">method()</text>
    <text class="sm" x="478" y="214">url()</text>
    <text class="sm gr" x="618" y="208">build()</text>
    <text class="sm" x="20" y="112">create() starts here; header() keeps any state</text>
  </svg>
  <figcaption>The type argument is the state. Each step moves to a new state by returning a builder with a new type argument, and build() exists, as far as the checker is concerned, only in the green state.</figcaption>
</figure>

<p>
  Each step returns a <em>new</em> builder rather than mutating this
  one, and that choice is what keeps the types honest. If
  <code>url()</code> mutated and returned <code>this</code>, then after
  <code>b.url("/a")</code> the object behind <code>b</code> would have a
  URL while <code>b</code>'s type still said it had none. With fresh
  objects, every builder holds exactly what its type says, and a
  half-built builder becomes a safe starting point to branch from.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type Steps = { url: boolean; method: boolean };

class RequestBuilder&lt;S extends Steps&gt; {
  declare private readonly state: S;
  private constructor(private readonly parts: { url?: string; method?: string }) {}
  static create() {
    return new RequestBuilder&lt;{ url: false; method: false }&gt;({});
  }
  url(url: string) {
    return new RequestBuilder&lt;{ url: true; method: S["method"] }&gt;({ ...this.parts, url });
  }
  method(method: "GET" | "POST") {
    return new RequestBuilder&lt;{ url: S["url"]; method: true }&gt;({ ...this.parts, method });
  }
  build(this: RequestBuilder&lt;{ url: true; method: true }&gt;) {
    return this.parts.method + " " + this.parts.url;
  }
}

const base = RequestBuilder.create().url("/users");
const get = base.method("GET");
const post = base.method("POST");
console.log(get.build());
console.log(post.build());
console.log(get === post);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>POST /users</code>, <code>POST /users</code>, <code>true</code></li>
    <li data-choice="b"><code>GET /users</code>, <code>POST /users</code>, <code>false</code></li>
    <li data-choice="c"><code>GET /users</code>, <code>GET /users</code>, <code>false</code></li>
    <li data-choice="d">It does not compile: <code>build</code> is called on a builder whose type is not finished</li>
  </ul>
  <div class="predict__why">
    <p>
      Each call copies <code>parts</code> into a new builder, so
      <code>get</code> and <code>post</code> are two objects that share
      the URL step and differ in the method. The mutating builder from
      Classes would print <code>POST /users</code> twice, because both
      calls would change the one object behind <code>base</code>. Both
      builds type-check: <code>url</code> and <code>method</code> have
      run on each.
    </p>
  </div>
</div>
<p>
  Track only required steps. Each flag doubles the number of states and
  lengthens every error, and an optional step buys nothing, since
  <code>build</code> does not care about it. Past four or five flags the
  types get harder to read than the bug they prevent.
</p>

<h3>When advanced generics hurt</h3>
<p>
  Every technique here moves work from the reader to the type checker,
  which reports back through error messages. Weigh the cost first.
</p>
<p>
  <b>Errors land in the wrong place.</b> Give <code>pipe</code> a second
  step that does not fit the first:
</p>
<pre><code>pipe((s: string) =&gt; s.length, (t: string) =&gt; t.trim());

error TS2345: Argument of type '(s: string) =&gt; number' is not assignable to parameter of type '(a: string) =&gt; string'.
  Type 'number' is not assignable to type 'string'.</code></pre>
<p>
  <code>B</code> had two candidates, <code>number</code> from the first
  step's return and <code>string</code> from the second step's
  parameter, and the compiler settled on <code>string</code>. So the
  error underlines the first step, though it is fine alone, and describes
  <code>pipe</code>'s signature in terms you never wrote. The more type
  parameters link the arguments, the further an error can drift from the
  mistake.
</p>
<p>
  <b>Failures are often silent.</b> When inference has nothing to go on
  it does not complain; it picks <code>unknown</code> or the constraint,
  as the wrapped arrow and <code>memo</code> showed. Nothing turns red
  until someone uses the result. Hover over the results of your generic
  helpers, and for library code write type tests that pin them down (<a
  href="/typescript/ts-testing-typed-code">Testing typed code</a>).
</p>
<p>
  <b>Compile time grows with instantiations.</b> Each call to a generic
  creates instantiations of its types, and conditional or mapped types
  multiply them. <code>tsc --extendedDiagnostics</code> prints, among
  other lines, <code>Types</code>, <code>Instantiations</code> and
  <code>Check time</code>, which is where to look when an editor slows
  down. Deep recursion has its own error, TS2589, "Type instantiation is
  excessively deep and possibly infinite", covered in <a
  href="/typescript/ts-conditional-recursive-types">Conditional and
  recursive types</a>; measuring and fixing slow checks is <a
  href="/typescript/ts-build-performance">Type-checking
  performance</a>.
</p>
<p>
  <b>Teammates have to read it.</b> Before shipping a clever signature,
  ask: does each type parameter appear twice? Would two overloads, or a
  union, do? Does the result hover readably? Does a caller's mistake
  produce an error on their line? Advanced generics belong at boundaries
  many callers use, such as a shared <code>pipe</code>, a data-fetching
  hook or a query builder, and rarely behind a single screen.
</p>

<h3>Interview questions</h3>
<p>
  Advanced TypeScript interviews probe whether you can reason from first
  principles. Variance and inference are the usual vehicle.
</p>

<h4>1. Explain covariance and contravariance with a TypeScript example.</h4>
<p>
  <b>Model answer.</b> "Given <code>Dog</code> assignable to
  <code>Animal</code>, a generic type is covariant if
  <code>F&lt;Dog&gt;</code> is assignable to <code>F&lt;Animal&gt;</code>,
  contravariant if the reverse holds, invariant if neither, bivariant if
  both. It follows from where <code>T</code> appears.
  <code>() =&gt; T</code> hands dogs to code that expects animals, which
  is safe, so it is covariant. <code>(x: T) =&gt; void</code> would be
  handed cats if treated as taking animals, so it flips: contravariant. A
  type that does both is invariant."
</p>
<p>
  <b>Follow-up: are TypeScript arrays covariant, and is that safe?</b>
  "They are treated as covariant, so <code>Dog[]</code> is assignable to
  <code>Animal[]</code>. That is not sound: through the
  <code>Animal[]</code> alias you can push a cat, and code holding the
  <code>Dog[]</code> later reads it as a dog. TypeScript accepts it
  because arrays are almost always read, and making them invariant
  would break a great deal of ordinary code. <code>readonly
  Dog[]</code> is genuinely covariant, so read-only parameters avoid the
  hole."
</p>

<h4>2. What do the in and out modifiers on a type parameter do?</h4>
<p>
  <b>Model answer.</b> "They declare variance: <code>out</code>
  covariant, <code>in</code> contravariant, <code>in out</code>
  invariant. The compiler checks the claim against the type's structure
  and reports TS2636 if the structure cannot keep it, then uses the
  declared variance instead of measuring. They help in published library
  types, to make a class with method-syntax parameters invariant, to
  make a phantom type parameter count, and for checking speed in large
  recursive types."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying annotations are "just documentation" or that they can force
  an unsafe type to be accepted. Both are wrong. A looser claim than the
  structure supports is rejected at the declaration. A stricter claim is
  accepted and changes what assigns: <code>in out T</code> on a class
  rejects assignments that method bivariance would have let through.
</div>
<p>
  <b>Follow-up: why not annotate every type parameter?</b> "Measurement
  already gets ordinary types right, so annotations add syntax without
  adding safety. They also freeze a decision: if the type later needs
  to take <code>T</code> in, the annotation has to change, and that is a
  breaking change for anyone relying on the old variance. I add them
  where they change behaviour or where a profile shows measurement is
  costly."
</p>

<h4>3. Type a two-step pipe. What happens if you pass it generic functions?</h4>
<p>
  <b>Model answer.</b> "<code>pipe&lt;A, B, C&gt;(f: (a: A) =&gt; B, g:
  (b: B) =&gt; C): (a: A) =&gt; C</code>. With generic steps such as
  <code>box</code> and <code>list</code>, higher-order inference lifts
  the steps' type parameter onto the result, so
  <code>pipe(box, list)</code> is
  <code>&lt;T&gt;(a: T) =&gt; { value: T }[]</code> rather than a function of
  <code>unknown</code>. It needs plain single-signature function types,
  so wrapping a step in an arrow, or passing an overloaded function,
  loses it."
</p>
<p>
  <b>Follow-up: why do inference-heavy libraries offer pipe rather than
  compose?</b> "Inference reads arguments left to right, setting aside
  only unannotated arrows. In <code>pipe</code>, the step that
  determines a type parameter comes before the steps that use it. In
  <code>compose</code> the order is reversed, so with generic steps the
  first argument needs a type only a later one supplies, and inference
  fails: <code>compose(list, box)</code> is an error while
  <code>pipe(box, list)</code> works."
</p>

<h4>4. Overloads or a conditional return type?</h4>
<p>
  <b>Model answer.</b> "For a few fixed cases, overloads: each case is
  documented, errors are concrete, and the implementation compiles
  without assertions. But a caller with a union argument gets TS2769 unless
  I add a union overload, and only the last overload is seen when the
  function is passed to <code>map</code> or read with
  <code>ReturnType</code>. A conditional return distributes over unions
  and stays one signature, but the body needs an assertion because the
  compiler does not narrow the type parameter. If callers would narrow
  anyway, I return a plain union."
</p>
<p>
  <b>Follow-up: why does the conditional version need an
  assertion?</b> "Checking <code>mode === "one"</code> narrows the value
  <code>mode</code>, not the type parameter <code>M</code>; another
  caller could instantiate <code>M</code> as the whole union. So the
  return type stays an unresolved conditional inside the body, and no
  concrete value is assignable to it. I keep one assertion at the
  return and cover the function with tests."
</p>

<h4>5. Why is the constraint written T extends Comparable&lt;T&gt;?</h4>
<p>
  <b>Model answer.</b> "Because the constraint has to talk about
  <code>T</code> itself. A non-generic <code>Ord</code> with
  <code>compareTo(other: Ord)</code> demands comparison with
  <em>any</em> <code>Ord</code>, which a <code>Money</code> class
  cannot promise, since the parameter is contravariant.
  <code>Comparable&lt;T&gt;</code> says compare with your own kind. That
  is an F-bounded constraint, the same idea as Java's
  <code>Comparable</code>."
</p>
<p>
  <b>Follow-up: a mixed list of money and versions compiles. Why?</b>
  "The constraint interface probably uses method syntax, so
  <code>compareTo</code>'s parameter is checked bivariantly and
  <code>Money</code> passes for <code>Comparable&lt;Money |
  Version&gt;</code>. Switching the interface to property syntax,
  <code>compareTo: (other: T) =&gt; number</code>, restores the check;
  the classes can keep their methods."
</p>

<p><b>How to recognise these questions in the wild:</b></p>
<ul>
  <li>"Why can I assign <code>Box&lt;Dog&gt;</code> to <code>Box&lt;Animal&gt;</code> but not the reverse?" is variance.</li>
  <li>A helper's result hovers as <code>unknown</code> after passing it through <code>pipe</code>, <code>memo</code> or an arrow: higher-order inference was lost.</li>
  <li>"No overload matches this call" with a union argument: overloads missing a union case.</li>
  <li>A <code>build()</code>, <code>send()</code> or <code>commit()</code> that should be refused but compiles: a phantom type parameter.</li>
  <li>An error that underlines the argument you did not change: inference picked a candidate from elsewhere.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Variance is not a
  rule to memorise. I label each place <code>T</code> appears as coming
  out or going in, flip at every parameter list, and read off covariant,
  contravariant, invariant or bivariant. TypeScript is loose for method
  parameters and writable arrays. I use <code>in</code> and
  <code>out</code> only when I need the checker stricter than the
  structure, and I prefer a plain generic, overloads or a union over a
  clever signature unless many callers benefit."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Work out the variance of a type with nested callbacks by counting parameter lists, and say why two flips make an output.</li>
    <li>Explain why a class with a method <code>put(item: T)</code> measures as covariant, and fix it with one annotation.</li>
    <li>Say what TS2636 checks and why a stricter annotation is accepted but a looser one is not.</li>
    <li>Type a two-step <code>pipe</code>, show that it stays generic with generic steps, and name three ways the generic gets lost.</li>
    <li>Explain why <code>compose(list, box)</code> fails where <code>pipe(box, list)</code> works.</li>
    <li>Write <code>max&lt;T extends Comparable&lt;T&gt;&gt;</code> and say why the constraint interface needs property syntax.</li>
    <li>Explain why <code>const c: Cell&lt;string | number&gt; = cell("x")</code> fails and where to put the fix.</li>
    <li>Choose between overloads, a conditional return and a union for a given function, including what happens with a union argument.</li>
    <li>Build a builder whose <code>build()</code> is a compile error until required steps run, and explain why a phantom parameter alone does not work.</li>
  </ul>
</div>`,
};
