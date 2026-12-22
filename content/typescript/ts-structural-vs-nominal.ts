import type { Chapter } from "../types";

export const tsStructuralVsNominal: Chapter = {
  id: "ts-structural-vs-nominal",
  num: "A5",
  title: "Structural vs nominal typing tradeoffs",
  short: "Structural vs nominal",
  levels: ["advanced"],
  prerequisites: [
    "ts-structural-typing",
    "ts-union-intersection",
    "ts-classes",
    "ts-enums-literals",
    "ts-narrowing",
    "ts-runtime-validation",
    "ts-modules-declarations",
  ],
  practice: ["ex-tsbrand-id-parsers", "ex-tsbrand-units", "ex-tsbrand-safe-html", "ex-tsbrand-brand-factory"],
  ready: true,
  subtitle: "When matching shapes is a bug, and how to give a type a name the compiler will check.",
  body: `<h3>When two meanings share one shape</h3>
<p>
  <a href="/typescript/ts-structural-typing">Structural typing</a> showed
  the rule behind every assignment in TypeScript: a value fits a type if
  it has at least the members the type asks for. Names play no part.
  This chapter is about the other side of that rule: values with the
  same shape and different meanings, which the compiler cannot tell
  apart.
</p>
<p>
  Three examples cover most of the real bugs.
</p>
<pre><code>type UserId = string;
type OrderId = string;

declare function cancelOrder(orderId: OrderId): void;
declare const userId: UserId;

cancelOrder(userId);        <span class="c">// compiles: both are just string</span>

type Meters = number;
type Feet = number;

declare function setAltitude(m: Meters): void;
const climb: Feet = 1000;
setAltitude(climb);         <span class="c">// compiles: both are just number</span></code></pre>
<p>
  A type alias is only a second name for the same type. To the compiler,
  <code>UserId</code> and <code>OrderId</code> are both
  <code>string</code>, so the call that cancels the wrong thing passes
  every check. The aliases document intent for the reader and give the
  checker nothing to enforce.
</p>
<ul>
  <li><b>Ids of different entities.</b> A service function takes
  <code>(userId, orderId)</code>; a caller swaps them. Both are strings,
  often both look like UUIDs, and the bug shows up as "order not found"
  or, worse, as the right operation on the wrong row.</li>
  <li><b>Units.</b> Meters and feet, cents and dollars, seconds and
  milliseconds. The best-known case is NASA's Mars Climate Orbiter, lost
  in 1999 after one piece of software produced thruster data in
  pound-force seconds while the software reading it expected
  newton-seconds. Every value was a number and every number was
  "correct".</li>
  <li><b>Raw versus processed strings.</b> Text typed by a user and the
  same text after HTML escaping are both strings. If raw text reaches
  <code>innerHTML</code>, you have a cross-site scripting hole; if
  escaped text is escaped again, readers see
  <code>&amp;lt;b&amp;gt;</code> on the page instead of bold text. The same pattern covers SQL fragments,
  file paths that have been checked against a base folder, and passwords
  before and after hashing.</li>
</ul>
<p>
  In each case the information that matters, which entity, which unit,
  whether the string has been processed, is not part of the value's
  shape. A structural checker compares shapes, so it cannot see it. The
  rest of this chapter is about putting that information into the type
  so that the compiler can.
</p>

<h3>How nominal languages draw the line</h3>
<p>
  Most statically typed languages are <b>nominal</b>: a type is
  identified by its declaration, and two types are compatible only when
  the code says so, by inheritance or by implementing an interface. Two
  classes with identical fields are still two types. In those languages
  the bug above needs no special trick; you declare a new type and the
  compiler keeps it separate.
</p>
<table>
  <tr><th>Language</th><th>A distinct id type</th><th>What it costs at run time</th></tr>
  <tr><td>Java, C#</td><td>A small class or record wrapping the value, such as Java's <code>record UserId(String value)</code></td><td>An object per id (C# can use a struct to avoid the heap allocation)</td></tr>
  <tr><td>Rust</td><td>A <b>newtype</b>: <code>struct UserId(u64);</code></td><td>Nothing: the wrapper compiles to the bare <code>u64</code></td></tr>
  <tr><td>Haskell</td><td><code>newtype UserId = UserId Int</code></td><td>Nothing, by the definition of <code>newtype</code></td></tr>
  <tr><td>Go</td><td>A defined type: <code>type UserId string</code></td><td>Nothing; converting between them needs an explicit <code>UserId(s)</code></td></tr>
  <tr><td>Kotlin</td><td><code>@JvmInline value class UserId(val value: String)</code></td><td>Usually nothing; boxed in some generic positions</td></tr>
</table>
<p>
  Notice what all of these share. The new type is <em>created</em> by a
  declaration, and a value enters it only through a constructor or an
  explicit conversion. In Rust, you get a <code>UserId</code> by writing
  <code>UserId(42)</code>, and a function taking <code>UserId</code>
  will not accept a bare <code>u64</code> or an <code>OrderId</code>,
  even though all three hold the same bits.
</p>
<p>
  Nominal typing has a price: two libraries that each declare a
  <code>Point</code> need a conversion to trade points, and data parsed
  from JSON has no class until something builds one. TypeScript chose
  structure for the general case, for the reasons the structural typing
  chapter gave. What it needs is a way to opt in to nominal behaviour
  for the few types where a name carries meaning, and Rust's newtype is
  the model to copy: a distinct type, one way in, no run-time cost.
</p>

<h3>Branded types: a member that never exists</h3>
<p>
  The structural rule says a value fits a type when it has the type's
  members. So to make <code>UserId</code> refuse a plain string, give
  <code>UserId</code> a member that plain strings do not have. An
  <a href="/typescript/ts-union-intersection">intersection</a> does that
  without losing the string part:
</p>
<pre><code>type UserId = string &amp; { readonly __brand: "UserId" };
type OrderId = string &amp; { readonly __brand: "OrderId" };

declare function cancelOrder(orderId: OrderId): void;
declare const userId: UserId;

cancelOrder(userId);
cancelOrder("ord_1");

<span class="c">error TS2345: Argument of type 'UserId' is not assignable to parameter of type 'OrderId'.
  Type 'UserId' is not assignable to type '{ readonly __brand: "OrderId"; }'.
    Types of property '__brand' are incompatible.
      Type '"UserId"' is not assignable to type '"OrderId"'.
error TS2345: Argument of type 'string' is not assignable to parameter of type 'OrderId'.
  Type 'string' is not assignable to type '{ readonly __brand: "OrderId"; }'.</span></code></pre>
<p>
  The extra member is called a <b>brand</b>, and its value, a different
  string literal for each type, is what keeps <code>UserId</code> and
  <code>OrderId</code> apart. Read the two errors closely, because they
  are the whole mechanism. The first is the structural rule comparing
  brand to brand: <code>"UserId"</code> does not fit
  <code>"OrderId"</code>. The second says a plain string has no
  <code>__brand</code> at all.
</p>
<p>
  Here is the part that makes it a trick rather than a design: <b>no
  value at run time ever has that member</b>. Nothing adds a
  <code>__brand</code> property to a string, and you could not add one
  if you tried: a primitive cannot hold properties (strict code throws
  <code>TypeError: Cannot create property '__brand' on string 'usr_1'</code> for <code>"usr_1".__brand = "UserId"</code>). The brand
  exists only in the type. That has two consequences
  which shape everything after this section.
</p>
<ul>
  <li>It costs nothing. The emitted JavaScript holds plain strings; a
  <code>UserId</code> is compared with <code>===</code>, used as a
  <code>Map</code> key and written to JSON exactly like any string.</li>
  <li>Since no real value can have the brand, the only way to get a
  <code>UserId</code> is to tell the compiler "trust me" with a type
  assertion, <code>input as UserId</code>. Where that assertion is
  allowed to appear decides how much the brand is worth.</li>
</ul>
<p>
  Going the other way is free. A <code>UserId</code> <em>is</em> a
  string, so it can be passed to anything that takes a string, its
  methods work, and <code>userId.length</code> is a number. Branding
  makes a narrower type, a subset of <code>string</code>, not a different
  kind of thing.
</p>

<figure>
  <svg viewBox="0 0 680 290" class="dg" role="img" aria-label="Sets: a large box for all strings contains two separate ellipses, UserId and OrderId. Plain strings sit outside both. An arrow from the plain strings into UserId is labelled as UserId, the only way in. An arrow out of UserId is labelled widening to string is free.">
    <g class="rough">
      <rect class="box" x="20" y="20" width="640" height="250" rx="12" />
      <ellipse class="boxg" cx="300" cy="170" rx="100" ry="60" />
      <ellipse class="boxy" cx="530" cy="170" rx="100" ry="60" />
    </g>
    <text class="lbl" x="40" y="48">string: every string value</text>
    <text class="sm" x="40" y="76">"usr_7"   "ord_3"   "hello"</text>
    <text class="sm" x="40" y="94">plain strings: in no brand</text>
    <text class="lbl" x="300" y="164" text-anchor="middle">UserId</text>
    <text class="sm" x="300" y="186" text-anchor="middle">string &amp; { [brand]: "UserId" }</text>
    <text class="lbl" x="530" y="164" text-anchor="middle">OrderId</text>
    <text class="sm" x="530" y="186" text-anchor="middle">string &amp; { [brand]: "OrderId" }</text>
    <line class="lng" x1="110" y1="104" x2="212" y2="146" marker-end="url(#arrow)" />
    <text class="sm gr" x="40" y="150">as UserId:</text>
    <text class="sm gr" x="40" y="166">the only way in</text>
    <text class="sm rd" x="530" y="100" text-anchor="middle">the brands never overlap</text>
    <line class="ln dash" x1="300" y1="230" x2="300" y2="258" marker-end="url(#arrow)" />
    <text class="sm" x="312" y="256">widening to string is free</text>
  </svg>
  <figcaption>A brand carves a subset out of <code>string</code>. Values leave it for free; they enter only by an assertion, so where that assertion lives decides what the brand guarantees.</figcaption>
</figure>

<h4>Dry run: five assignments against two brands</h4>
<p>
  Work each line the way the checker does. When the <em>target</em> is
  an intersection, the source must fit every part of it. When the
  <em>source</em> is an intersection, its parts are pooled: it offers
  the string's members and the brand together.
</p>
<pre><code>type UserId = string &amp; { readonly __brand: "UserId" };
type OrderId = string &amp; { readonly __brand: "OrderId" };
declare const userId: UserId;</code></pre>
<table>
  <tr><th>Line</th><th>Target part</th><th>What the source offers</th><th>Result</th></tr>
  <tr><td><code>const a: UserId = "usr_1"</code></td><td><code>string</code>, then <code>{ __brand: "UserId" }</code></td><td>a string: fits <code>string</code>; has no <code>__brand</code></td><td>TS2322: the second part fails</td></tr>
  <tr><td><code>const s: string = userId</code></td><td><code>string</code></td><td>the pooled parts include <code>string</code></td><td>compiles: widening</td></tr>
  <tr><td><code>cancelOrder(userId)</code></td><td><code>string</code>, then <code>{ __brand: "OrderId" }</code></td><td>fits <code>string</code>; <code>__brand</code> is <code>"UserId"</code>, not <code>"OrderId"</code></td><td>TS2345 on the brand property</td></tr>
  <tr><td><code>userId.toUpperCase()</code></td><td>(a method lookup)</td><td>the string part supplies <code>toUpperCase</code>, returning <code>string</code></td><td>compiles; the result is a plain <code>string</code></td></tr>
  <tr><td><code>"usr_1" as UserId</code></td><td>an assertion, not an assignment</td><td>allowed when either type fits the other; <code>UserId</code> fits <code>string</code></td><td>compiles: the door you control</td></tr>
</table>
<p class="sub">
  Two lines are worth remembering. The fourth: anything computed from a
  branded value loses the brand, because <code>toUpperCase</code> is
  declared to return <code>string</code>. An upper-cased id is not
  proven to be an id, and the type says so. The fifth: assertions are
  checked only loosely. TypeScript allows <code>x as T</code> when, roughly,
  either type is assignable to the other (the compiler calls this
  "comparable"), so any string can be asserted into
  any string brand. A <code>number</code> cannot:
  <code>42 as OrderId</code> fails with <code>TS2352: Conversion of type
  'number' to type 'OrderId' may be a mistake because neither type
  sufficiently overlaps with the other</code>.
</p>

<h3>A unique symbol for the brand key</h3>
<p>
  The <code>__brand</code> version works, and plenty of codebases use it.
  It has three weaknesses, all caused by the key being an ordinary
  property name.
</p>
<ul>
  <li><b>It lies to the editor.</b> <code>userId.__brand</code>
  type-checks, shows up in autocomplete with the type
  <code>"UserId"</code>, and is <code>undefined</code> when the code
  runs.</li>
  <li><b>It can collide.</b> If two libraries each write
  <code>string &amp; { __brand: "UserId" }</code>, their types are
  structurally identical, so their ids mix freely: the original bug,
  one level up.</li>
  <li><b>Anyone can name it.</b> Code anywhere can write the brand's
  shape by hand, which makes the brand feel public.</li>
</ul>
<p>
  A <b>unique symbol</b> type fixes all three. As
  <a href="/typescript/ts-modules-declarations">Modules &amp;
  declarations</a> showed, <code>declare const</code> tells the compiler
  a value exists without emitting anything. Declaring a constant of type
  <code>unique symbol</code> creates a property key that has its own
  identity in the type system: every such declaration is a different
  type, even if two have the same name. A <code>unique symbol</code> type
  is one of the few types TypeScript compares by identity rather than by
  shape.
</p>
<pre><code>declare const brand: unique symbol;

type Brand&lt;T, B extends string&gt; = T &amp; { readonly [brand]: B };

type UserId = Brand&lt;string, "UserId"&gt;;
type OrderId = Brand&lt;string, "OrderId"&gt;;
type Meters = Brand&lt;number, "Meters"&gt;;</code></pre>
<p>
  The generic <code>Brand</code> helper keeps each declaration to one
  line. The errors read as before, with <code>[brand]</code> in place of
  <code>__brand</code>. The collision is gone: two files that each
  declare their own <code>brand</code> symbol and their own
  <code>UserId</code> now produce incompatible types. The compiler,
  which has to tell two types with the same name apart, prints their
  file paths (shortened here):
</p>
<pre><code><span class="c">error TS2322: Type 'import(".../libA").UserId' is not assignable to type 'import(".../libB").UserId'.
  Property '[brand]' is missing in type 'String &amp; { readonly [brand]: "UserId"; }'
  but required in type '{ readonly [brand]: "UserId"; }'.</span></code></pre>
<p>
  The same experiment with <code>__brand</code> keys compiled without a
  word. And if the file that declares <code>brand</code> does not export
  it, no other module can write <code>[brand]</code> at all: the key has
  no name outside its home.
</p>
<div class="warn">
  <span class="ttl">&#9888; Types only</span>
  <code>declare const brand</code> promises a value that does not exist.
  Use <code>brand</code> only inside types. Writing
  <code>userId[brand]</code> in an expression compiles and then throws
  <code>ReferenceError: brand is not defined</code> when it runs.
</div>

<h4>Brands that combine</h4>
<p>
  A single string literal as the brand has a limit you hit as soon as a
  value earns two labels. An email that has also been lower-cased is
  both an <code>Email</code> and a <code>Lower</code>, so you write
  <code>Email &amp; Lower</code> and get this:
</p>
<pre><code>type Both = Email &amp; Lower;
declare const e: Email;
const z: Both = e;

<span class="c">error TS2322: Type 'Email' is not assignable to type 'never'.
  The intersection 'Both' was reduced to 'never' because property '[brand]' has
  conflicting types in some constituents.</span></code></pre>
<p>
  <code>[brand]</code> cannot be <code>"Email"</code> and
  <code>"Lower"</code> at once, so the intersection is empty. The fix is
  to make the brand an object of flags. Objects combine by merging
  members, and the structural rule then gives you sub-brands for free:
</p>
<pre><code>declare const tags: unique symbol;
type Tagged&lt;T, K extends string&gt; = T &amp; { readonly [tags]: { readonly [P in K]: true } };

type Int = Tagged&lt;number, "Int"&gt;;
type PositiveInt = Tagged&lt;number, "Int" | "Positive"&gt;;

declare function nth(i: Int): void;
declare function take(n: PositiveInt): void;
declare const p: PositiveInt;
declare const i: Int;

nth(p);     <span class="c">// fine: a positive int has the Int flag</span>
take(i);

<span class="c">error TS2345: Argument of type 'Int' is not assignable to parameter of type 'PositiveInt'.
  Type 'Int' is not assignable to type '{ readonly [tags]: { readonly Int: true; readonly Positive: true; }; }'.
    Types of property '[tags]' are incompatible.
      Property 'Positive' is missing in type '{ readonly Int: true; }' but required in
      type '{ readonly Int: true; readonly Positive: true; }'.</span></code></pre>
<p>
  The <a href="/typescript/ts-mapped-conditional">mapped type</a> turns
  the union <code>"Int" | "Positive"</code> into
  <code>{ Int: true; Positive: true }</code>. More flags means more
  members, which means a subtype: exactly the "every positive int is an
  int" relationship you want, and <code>Email &amp; Lower</code> now
  means "has both flags" instead of <code>never</code>. You will see this
  exact shape again in Zod's <code>.brand()</code> later in the chapter.
</p>

<h3>Smart constructors: the only door in</h3>
<p>
  A brand is a claim: "this string is a user id". The type system cannot
  check the claim; it can only check that every <code>UserId</code> came
  from somewhere that was allowed to make one. So the design question
  is: where is <code>as UserId</code> allowed? The standard answer is
  <b>exactly one place</b>, a function that checks the input and only
  then applies the brand. That function is called a <b>smart
  constructor</b>.
</p>
<pre><code>type Result&lt;T&gt; = { ok: true; value: T } | { ok: false; error: string };

function parseUserId(input: unknown): Result&lt;UserId&gt; {
  if (typeof input !== "string") return { ok: false, error: "user id must be a string" };
  if (!/^usr_[a-z0-9]{4,}$/.test(input)) return { ok: false, error: "user id must look like usr_xxxx" };
  return { ok: true, value: input as UserId };   <span class="c">// the one cast, after the checks</span>
}</code></pre>
<p>
  This is the idea Alexis King's essay calls <b>parse, don't
  validate</b>. A validator answers yes or no and throws the answer
  away; the next function has to trust that someone checked. A parser
  returns a value whose <em>type</em> records that the check happened.
  Every function that takes a <code>UserId</code> can skip the check,
  because the only way to hold one is to have gone through
  <code>parseUserId</code>.
</p>
<p>
  A smart constructor can also <b>normalise</b>. If emails are compared
  case-insensitively, let <code>parseEmail</code> trim and lower-case
  before branding. Then <code>Email</code> means "checked and in
  canonical form", and two <code>Email</code> values can be compared
  with <code>===</code> safely, a promise no plain string makes.
</p>
<div class="try" data-lang="ts">
  <pre><code>declare const brand: unique symbol;
type Brand&lt;T, B extends string&gt; = T &amp; { readonly [brand]: B };
type UserId = Brand&lt;string, "UserId"&gt;;
type Email = Brand&lt;string, "Email"&gt;;

type Result&lt;T&gt; = { ok: true; value: T } | { ok: false; error: string };

function parseUserId(input: unknown): Result&lt;UserId&gt; {
  if (typeof input !== "string") return { ok: false, error: "user id must be a string" };
  if (!/^usr_[a-z0-9]{4,}$/.test(input)) return { ok: false, error: "user id must look like usr_xxxx" };
  return { ok: true, value: input as UserId };
}

function parseEmail(input: unknown): Result&lt;Email&gt; {
  if (typeof input !== "string") return { ok: false, error: "email must be a string" };
  const clean = input.trim().toLowerCase();
  if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(clean)) return { ok: false, error: "email looks wrong" };
  return { ok: true, value: clean as Email };
}

function invite(from: UserId, to: Email): string {
  return from + " invited " + to;
}

const body = JSON.parse('{"from":"usr_ab12","to":"  Ana@Example.COM "}');
const from = parseUserId(body.from);
const to = parseEmail(body.to);
if (from.ok &amp;&amp; to.ok) {
  console.log(invite(from.value, to.value));
} else {
  console.log("rejected:", from.ok ? "-" : from.error, "/", to.ok ? "-" : to.error);
}
const bad = parseUserId(42);
console.log(bad.ok ? bad.value : bad.error);</code></pre>
</div>
<p class="sub">
  Change the JSON so <code>from</code> is <code>"bob"</code> and run it
  again. Then imagine calling <code>invite(to.value, from.value)</code>:
  the code boxes here do not type-check, but the compiler would stop it
  with <code>Argument of type 'Email' is not assignable to parameter of
  type 'UserId'</code>, followed by the brand detail you have seen
  above.
</p>
<p>
  When you would rather narrow than return a result, the
  <a href="/typescript/ts-narrowing">Narrowing</a> chapter's tools fit
  brands directly. A type predicate,
  <code>function isEmail(s: string): s is Email</code>, lets
  <code>if (isEmail(input)) send(input)</code> compile, and an assertion
  function, <code>asserts s is Email</code>, brands the variable for the
  rest of the block after it returns. Both are still smart constructors:
  the predicate's body is the check, and the compiler trusts it in the
  same way it trusts the cast.
</p>

<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="Data flows from untrusted sources on the left through a smart constructor in the middle into branded code on the right. Rejected input goes down to an error box. A dashed red arrow labelled as UserId skips the constructor. A dashed arrow from the branded side back to plain strings is labelled always free.">
    <g class="rough">
      <rect class="boxy" x="20" y="60" width="170" height="170" rx="10" />
      <rect class="boxg" x="255" y="105" width="170" height="80" rx="10" />
      <rect class="box" x="490" y="60" width="170" height="170" rx="10" />
      <rect class="boxr" x="255" y="210" width="170" height="40" rx="10" />
    </g>
    <text class="lbl" x="105" y="88" text-anchor="middle">Untrusted</text>
    <text class="sm" x="105" y="118" text-anchor="middle">HTTP body</text>
    <text class="sm" x="105" y="140" text-anchor="middle">JSON.parse (any)</text>
    <text class="sm" x="105" y="162" text-anchor="middle">database row</text>
    <text class="sm" x="105" y="184" text-anchor="middle">URL param</text>
    <text class="sm" x="105" y="212" text-anchor="middle">string / unknown</text>
    <text class="lbl" x="340" y="138" text-anchor="middle">parseUserId()</text>
    <text class="sm" x="340" y="162" text-anchor="middle">check, then cast once</text>
    <text class="lbl" x="575" y="88" text-anchor="middle">Branded code</text>
    <text class="sm" x="575" y="122" text-anchor="middle">loadUser(id: UserId)</text>
    <text class="sm" x="575" y="146" text-anchor="middle">cancel(id: OrderId)</text>
    <text class="sm" x="575" y="170" text-anchor="middle">no re-checking</text>
    <text class="lbl" x="340" y="235" text-anchor="middle">error / null</text>
    <line class="ln" x1="190" y1="145" x2="251" y2="145" marker-end="url(#arrow)" />
    <line class="lng" x1="425" y1="145" x2="486" y2="145" marker-end="url(#arrow)" />
    <line class="lnr" x1="340" y1="185" x2="340" y2="207" marker-end="url(#arrow)" />
    <text class="sm gr" x="455" y="136" text-anchor="middle">ok</text>
    <text class="sm rd" x="352" y="200">rejected</text>
    <path class="lnr dash" d="M 105 60 C 105 10, 575 10, 575 56" fill="none" marker-end="url(#arrow)" />
    <text class="sm rd" x="340" y="50" text-anchor="middle">as UserId: skips the check</text>
    <path class="ln dash" d="M 575 230 C 575 310, 105 310, 105 234" fill="none" marker-end="url(#arrow)" />
    <text class="sm" x="340" y="318" text-anchor="middle">UserId to string: always free</text>
  </svg>
  <figcaption>The brand boundary. Every untrusted value goes through one smart constructor; the only other way in is a cast that skips it, so casts belong in the constructor and nowhere else.</figcaption>
</figure>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output (this compiles with no errors)</p>
  <pre><code>declare const brand: unique symbol;
type UserId = string &amp; { readonly [brand]: "UserId" };

function parseUserId(input: string): UserId | null {
  return /^usr_\\d+$/.test(input) ? (input as UserId) : null;
}

const id = parseUserId("usr_7");
console.log(typeof id, id === "usr_7", JSON.stringify({ id }));
console.log(parseUserId(" usr_7"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>object false {"id":{"value":"usr_7"}} / null</code></li>
    <li data-choice="b"><code>string true {"id":"usr_7","[brand]":"UserId"} / null</code></li>
    <li data-choice="c"><code>string true {"id":"usr_7"} / null</code></li>
    <li data-choice="d"><code>string true {"id":"usr_7"} / usr_7</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The brand and the <code>declare const</code> are erased, and the
      cast emits nothing, so <code>id</code> is the very string that went
      in: <code>typeof</code> says <code>string</code>, it is
      <code>===</code> to the literal, and JSON writes it as a plain
      string. The second call fails the regex because of the leading
      space, and the smart constructor refuses to repair it.
    </p>
  </div>
</div>

<h3>Raw versus escaped strings</h3>
<p>
  Ids and units are the classic examples, but the brand that prevents the
  most damage is often a string that has been processed. Take HTML. You
  want every string that reaches the page as markup to have been
  escaped, so the sink takes a brand:
</p>
<pre><code>type SafeHtml = Brand&lt;string, "SafeHtml"&gt;;

declare function setMarkup(el: Element, html: SafeHtml): void;

setMarkup(el, userComment);              <span class="c">// error: string is not SafeHtml</span>
setMarkup(el, escapeHtml(userComment));  <span class="c">// fine</span></code></pre>
<p>
  That closes the dangerous direction: raw text cannot reach the sink
  without passing through <code>escapeHtml</code>. Now look at the other
  direction. <code>escapeHtml</code> takes a <code>string</code>, and a
  <code>SafeHtml</code> <em>is</em> a string.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output (this compiles with no errors)</p>
  <pre><code>declare const brand: unique symbol;
type SafeHtml = string &amp; { readonly [brand]: "SafeHtml" };

function escapeHtml(raw: string): SafeHtml {
  return raw
    .replaceAll("&amp;", "&amp;amp;")
    .replaceAll("&lt;", "&amp;lt;")
    .replaceAll("&gt;", "&amp;gt;") as SafeHtml;
}

const once = escapeHtml("&lt;b&gt;");
const twice = escapeHtml(once);
console.log(once);
console.log(twice);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>&amp;lt;b&amp;gt; / &amp;lt;b&amp;gt;</code></li>
    <li data-choice="b"><code>&amp;lt;b&amp;gt; / &amp;amp;lt;b&amp;amp;gt;</code></li>
    <li data-choice="c"><code>&lt;b&gt; / &amp;lt;b&amp;gt;</code></li>
    <li data-choice="d">It does not compile: <code>escapeHtml(once)</code> passes <code>SafeHtml</code> where <code>string</code> is expected.</li>
  </ul>
  <div class="predict__why">
    <p>
      Widening is free, so <code>SafeHtml</code> passes as a
      <code>string</code> and the call compiles. At run time the brand is
      gone, so <code>escapeHtml</code> cannot tell the escaped string from
      a raw one, and it escapes the ampersands it wrote the first time.
      The page would show <code>&amp;lt;b&amp;gt;</code> as visible text.
    </p>
  </div>
</div>
<p>
  This is a limit of branded <em>primitives</em>. A brand restricts
  which values may enter a type; it cannot stop the subtype flowing into
  its parent type, since that is what a subtype is, and it leaves no
  mark a running function could check. If code must treat processed
  input differently, the processed value needs a run-time identity: an
  object, and best of all a class with a private field.
</p>

<h3>Opaque types across a module boundary</h3>
<p>
  A brand on <code>string &amp; ...</code> is <b>transparent</b>: outside
  code can still read it as a string, slice it and print it. Sometimes
  you want the opposite. Money stored as integer cents should not be
  multiplied by a float by accident, and you might later change the
  representation to a <code>bigint</code>. For that, drop the
  <code>string &amp;</code> or <code>number &amp;</code> part and export
  only the brand, so the outside sees a type with no usable members:
</p>
<pre><code><span class="c">// money.ts</span>
declare const brand: unique symbol;
export type Cents = { readonly [brand]: "Cents" };

export function cents(n: number): Cents {
  if (!Number.isSafeInteger(n)) throw new RangeError("whole cents only");
  return n as unknown as Cents;
}
export function addCents(a: Cents, b: Cents): Cents {
  return ((a as unknown as number) + (b as unknown as number)) as unknown as Cents;
}

<span class="c">// checkout.ts</span>
import { cents, type Cents } from "./money";
const price = cents(499);
const doubled = price * 2;
const asNum: number = price;

<span class="c">error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number',
'bigint' or an enum type.
error TS2322: Type 'Cents' is not assignable to type 'number'.</span></code></pre>
<p>
  This is an <b>opaque type</b>: callers can hold, pass and store a
  <code>Cents</code>, and the only things they can <em>do</em> with it
  are the functions <code>money.ts</code> exports. The double cast
  through <code>unknown</code> is needed because a single
  <code>n as Cents</code> fails with TS2352, "neither type sufficiently
  overlaps with the other"; that friction is a feature, since it only
  appears inside the module that owns the representation. Flow has
  <code>opaque type</code> as syntax for exactly this; in TypeScript you
  build it from a brand and a module boundary.
</p>
<p>
  Be honest about what the boundary guarantees. Nothing stops
  <code>checkout.ts</code> from writing <code>499 as unknown as
  Cents</code>, or <code>"usr_x" as UserId</code> for a transparent
  brand. Opaque and branded types stop <em>accidents</em>: a value of the
  wrong kind flowing somewhere by mistake. They do not stop a programmer
  who writes a cast on purpose. Teams that want the second guarantee add
  it outside the compiler: a lint rule that bans type assertions outside
  the files that own a brand, and code review that treats every new
  <code>as</code> on a branded type as a question.
</p>

<h3>Classes that compare by name</h3>
<p>
  Plain classes in TypeScript are structural like everything else. A
  <code>Fahrenheit</code> with a <code>value</code> field is accepted
  where a <code>Celsius</code> is expected, and so is the literal
  <code>{ value: 100 }</code>. The exception, as
  <a href="/typescript/ts-classes">Classes</a> mentioned, is a class with
  a <code>private</code>, <code>protected</code> or <code>#</code>
  member. Such a member only matches when it comes from the
  <em>same declaration</em>, so the class's instances (and its
  subclasses' instances) are the only values that fit:
</p>
<pre><code>class UserKey {
  private readonly kind = "user";
  constructor(readonly value: string) {}
}
class OrderKey {
  private readonly kind = "user";
  constructor(readonly value: string) {}
}
declare function loadUser(id: UserKey): void;

loadUser(new OrderKey("o1"));
loadUser({ value: "u1", kind: "user" });

<span class="c">error TS2345: Argument of type 'OrderKey' is not assignable to parameter of type 'UserKey'.
  Types have separate declarations of a private property 'kind'.
error TS2345: Argument of type '{ value: string; kind: "user"; }' is not assignable to parameter of type 'UserKey'.
  Property 'kind' is private in type 'UserKey' but not in type '{ value: string; kind: "user"; }'.</span></code></pre>
<p>
  The fields are identical, down to the value, and the compiler still
  refuses: "separate declarations" is a nominal check inside a
  structural language. The <code>#</code> version behaves the same way
  in the checker, with its own message,
  <code>Property '#secret' in type 'Token2' refers to a different member
  that cannot be accessed from within type 'Token'</code>.
</p>
<p>
  What makes <code>#private</code> special is that the nominal check
  survives to run time. The JavaScript engine attaches a private field
  to exactly the objects the constructor built, and <code>#field in
  x</code> asks whether <code>x</code> is one of them. No copy, literal
  or prototype trick passes it. That is the run-time identity the
  <code>SafeHtml</code> string was missing:
</p>
<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>class SafeHtml {
  #html: string;
  constructor(html: string) {
    this.#html = html;
  }
  static is(x: unknown): x is SafeHtml {
    return typeof x === "object" &amp;&amp; x !== null &amp;&amp; #html in x;
  }
  toString() {
    return this.#html;
  }
}

const a = new SafeHtml("&lt;b&gt;hi&lt;/b&gt;");
const copy = { ...a };
const revived = JSON.parse(JSON.stringify(a));
console.log(SafeHtml.is(a), SafeHtml.is(copy), SafeHtml.is(revived));
console.log(String(a), JSON.stringify(a));
console.log(new SafeHtml("x") === new SafeHtml("x"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true false false / &lt;b&gt;hi&lt;/b&gt; {} / false</code></li>
    <li data-choice="b"><code>true true true / &lt;b&gt;hi&lt;/b&gt; {"html":"&lt;b&gt;hi&lt;/b&gt;"} / false</code></li>
    <li data-choice="c"><code>true true false / &lt;b&gt;hi&lt;/b&gt; {} / true</code></li>
    <li data-choice="d"><code>true false false / [object Object] {} / true</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Spread copies own enumerable properties, and a private field is not
      a property, so <code>copy</code> is an empty object without the
      field; JSON likewise writes <code>{}</code> and revives a plain
      object. Only <code>a</code> passes the <code>#html in</code> check.
      <code>String(a)</code> calls the class's <code>toString</code>. Two
      instances are two objects, so <code>===</code> is
      <code>false</code> even with equal contents.
    </p>
  </div>
</div>
<p>
  <code>instanceof</code> is not a substitute. It only follows the
  prototype chain, which anyone can set:
</p>
<div class="try">
  <pre><code>class Token {
  #id;
  constructor(id) {
    this.#id = id;
  }
  static isToken(x) {
    return typeof x === "object" &amp;&amp; x !== null &amp;&amp; #id in x;
  }
}

const real = new Token("t1");
const fake = Object.create(Token.prototype);
console.log(real instanceof Token, Token.isToken(real));
console.log(fake instanceof Token, Token.isToken(fake));</code></pre>
</div>
<p>
  With a class, <code>escapeHtml</code> can now start with
  <code>if (SafeHtml.is(x)) return x</code> and never double-escape. The
  output also shows the costs, and they are the reason classes are not
  the default way to brand ids:
</p>
<ul>
  <li><b>An allocation per value.</b> Fine for markup fragments,
  noticeable for millions of ids.</li>
  <li><b>Identity instead of equality.</b> Two keys holding
  <code>"u1"</code> are not <code>===</code>, so they cannot be
  <code>Map</code> keys or <code>Set</code> members by value without
  unwrapping.</li>
  <li><b>Serialization drops them.</b> JSON, spread,
  <code>structuredClone</code> and a trip through a worker all produce
  plain objects. Every boundary needs a step that rebuilds
  instances.</li>
</ul>
<p>
  Use branded primitives for values that are compared, stored and sent
  around in bulk, such as ids and quantities. Use a class with a
  <code>#</code> field when the code must recognise the processed value
  at run time, as with trusted markup, capability tokens or handles you
  give out and later accept back.
</p>

<h3>Enums: a nominal corner</h3>
<p>
  <a href="/typescript/ts-enums-literals">Enums &amp; literal types</a>
  covered how enums compile. Their type-checking rules are the other
  built-in pocket of nominal behaviour, and they are uneven:
</p>
<pre><code>enum Status { Active = "active", Closed = "closed" }
enum AccountStatus { Active = "active", Closed = "closed" }
declare function setStatus(s: Status): void;

setStatus(AccountStatus.Active);
setStatus("active");

enum Color { Red, Green }
enum Fruit { Apple, Banana }
declare function paint(c: Color): void;

paint(Fruit.Apple);
paint(1);                 <span class="c">// fine</span>
const n: number = 7;
paint(n);                 <span class="c">// fine, and wrong</span>

<span class="c">error TS2345: Argument of type 'AccountStatus.Active' is not assignable to parameter of type 'Status'.
error TS2345: Argument of type '"active"' is not assignable to parameter of type 'Status'.
error TS2345: Argument of type 'Fruit.Apple' is not assignable to parameter of type 'Color'.</span></code></pre>
<p>
  An enum is compared by its declaration: a member of one enum never
  fits another, even with identical names and values, and string enums
  also refuse the matching raw string. Numeric enums still accept any
  <code>number</code>, for the bit-flag reasons the enums chapter gave.
  So a string enum can brand a closed set of values, at the cost of the
  object it emits; it is no help for open-ended values like ids, and a
  numeric enum is a weak brand.
</p>

<h3>What branding costs</h3>
<p>
  A brand is free at run time and not free anywhere else. These are the
  costs that decide whether a team keeps using brands after the first
  month.
</p>
<h4>Casts at every boundary</h4>
<p>
  Every value entering the program must enter a brand: request bodies,
  database rows, URL parameters, test fixtures. A database layer that
  returns plain <code>string</code> ids needs a mapping step per query.
  Tests are the usual source of stray casts; a few helpers such as
  <code>testUserId("usr_1")</code> keep them in one file.
</p>
<h4>any walks straight through</h4>
<p>
  The most dangerous cost is silent. <code>JSON.parse</code> returns
  <code>any</code>, and <code>any</code> is assignable to every type,
  brands included:
</p>
<pre><code>const raw = JSON.parse('{"id":"ord_9"}');
cancelOrder(raw.id);          <span class="c">// compiles: any fits OrderId</span></code></pre>
<p>
  No error, no cast to search for. A brand guards only against values
  whose type is known to be wrong. Anything typed <code>any</code>,
  whether from <code>JSON.parse</code>, an untyped library or
  <code>response.json()</code>, skips it unless you type the parsed
  value as <code>unknown</code> and parse it properly, which is what
  <a href="/typescript/ts-runtime-validation">Runtime validation</a>
  argued for in the first place.
</p>
<h4>Arithmetic and string methods drop the brand</h4>
<pre><code>const a = 3 as Meters;
const b = 4 as Meters;
const total: Meters = a + b;

<span class="c">error TS2322: Type 'number' is not assignable to type 'Meters'.
  Type 'number' is not assignable to type '{ readonly [brand]: "Meters"; }'.</span></code></pre>
<p>
  The <code>+</code> operator returns <code>number</code>, and the
  compiler has no way to know that adding two lengths gives a length
  while multiplying them gives an area. Unit-heavy code ends up with a
  small library, <code>addMeters</code>, <code>scale</code>,
  <code>toFeet</code>, that does the arithmetic and re-applies the brand.
  That is real work, which is why units deserve brands only where a
  mix-up is expensive.
</p>
<h4>Serialization and other runtimes</h4>
<p>
  Brands do not cross the wire. The JSON a server sends holds plain
  strings, so the client must parse again. That is correct, since a
  brand is a claim made by code in one process, but it means a parse
  step at every boundary; teams that share types between client and
  server should share the smart constructors too.
</p>
<h4>Library support: Zod's brand</h4>
<p>
  Schema libraries make the boundary cheap because the parse step is
  already there. In Zod, <code>.brand()</code> adds a brand to a
  schema's output type:
</p>
<pre><code>import { z } from "zod";

const UserId = z.string().regex(/^usr_[a-z0-9]+$/).brand&lt;"UserId"&gt;();
type UserId = z.infer&lt;typeof UserId&gt;;
const OrderId = z.string().brand&lt;"OrderId"&gt;();
type OrderId = z.infer&lt;typeof OrderId&gt;;

declare function cancelOrder(id: OrderId): void;
cancelOrder(UserId.parse("usr_1"));

<span class="c">error TS2345: Argument of type 'string &amp; $brand&lt;"UserId"&gt;' is not assignable to
parameter of type 'string &amp; $brand&lt;"OrderId"&gt;'.
  Type 'string &amp; $brand&lt;"UserId"&gt;' is not assignable to type '$brand&lt;"OrderId"&gt;'.
    Types of property '[$brand]' are incompatible.
      Property 'OrderId' is missing in type '{ UserId: true; }' but required in type '{ OrderId: true; }'.</span></code></pre>
<p>
  The last line shows Zod uses the combinable object-of-flags shape from
  earlier. The schema is the smart constructor: <code>parse</code> runs
  the regex, and only its output carries the brand. Two details matter.
  The brand is static only; at run time <code>parse</code> returns the
  same plain string it would without <code>.brand()</code>. And the
  schema's <em>input</em> type, <code>z.input&lt;typeof UserId&gt;</code>,
  stays plain <code>string</code>, because the brand is a promise about
  what comes out. This chapter's messages come from the Zod version
  installed in this repository; other libraries use different names for
  the same idea.
</p>

<h3>When branding is worth it</h3>
<p>
  Every brand adds a constructor, a few casts and a concept a new
  teammate must learn. It pays when a mix-up is likely and expensive,
  and when the value travels far from where it was checked. A local
  variable that lives for five lines does not need one.
</p>
<table>
  <tr><th>Situation</th><th>Reach for</th></tr>
  <tr><td>Functions take several ids of the same primitive type, and swapping them would hit the wrong row</td><td>Branded primitives with a smart constructor per id</td></tr>
  <tr><td>Ids already carry a fixed prefix, such as <code>usr_</code> and <code>ord_</code></td><td>A template literal type may be enough (below)</td></tr>
  <tr><td>Quantities in more than one unit meet in the same code</td><td>Brands per unit plus a small arithmetic module, or one canonical unit everywhere</td></tr>
  <tr><td>Strings that are dangerous until processed: HTML, SQL, shell, paths</td><td>A brand at the sink; a <code>#private</code> class if code must recognise processed values at run time</td></tr>
  <tr><td>An invariant checked once and relied on far away: non-empty list, validated email, sorted array</td><td>A brand from a parser ("parse, don't validate")</td></tr>
  <tr><td>A representation you want to be free to change</td><td>An opaque type exported from one module</td></tr>
  <tr><td>One id type in a small codebase, or values that never leave a function</td><td>Nothing: a plain type alias for documentation</td></tr>
</table>
<h4>The cheaper middle ground: template literal types</h4>
<p>
  If the values already have a recognisable format, a
  template literal type (from the enums chapter) separates them with no
  brand at all, and it is still purely structural:
</p>
<pre><code>type UserId = &#96;usr_&#36;{string}&#96;;
type OrderId = &#96;ord_&#36;{string}&#96;;
declare function cancelOrder(id: OrderId): void;

const u: UserId = "usr_42";
cancelOrder(u);
cancelOrder("ord_");          <span class="c">// fine: the part after the prefix may be empty</span>

<span class="c">error TS2345: Argument of type '&#96;usr_&#36;{string}&#96;' is not assignable to parameter of type '&#96;ord_&#36;{string}&#96;'.</span></code></pre>
<p>
  Literals are checked for you, with no cast. The limits: it only works
  when the format itself differs, it checks the prefix and nothing
  after it, and a plain <code>string</code> still needs a guard to get
  in (<code>s.startsWith("ord_")</code> does not narrow it). Think of it
  as a format check in the type, not a proof of validity.
</p>
<p>
  The rule of thumb: start with nothing; add a template literal type
  when formats differ; add a brand when a mix-up has happened or would
  be costly; make it opaque when you also want to hide the
  representation; and reach for a <code>#private</code> class only when
  running code must tell the processed value from the raw one.
</p>

<h3>Interview questions</h3>
<p>
  Branding questions test whether you know where the compiler's
  guarantees stop. A good answer always names the smart constructor and
  the cast.
</p>

<h4>1. What is a branded type, and how does it work?</h4>
<p>
  <b>Model answer.</b> "TypeScript compares types by shape, so two
  aliases of <code>string</code> are interchangeable. A brand intersects
  the base type with an object type holding a property no real value
  has, usually keyed by a <code>unique symbol</code>, with a different
  literal per brand. Plain strings lack the property and other brands
  have the wrong literal, so neither fits. The brand is erased, so it
  costs nothing at run time, and the only way to make a branded value is
  a type assertion, which I put inside one validating function, a smart
  constructor."
</p>
<p>
  <b>Follow-up: why a unique symbol instead of a __brand property?</b>
  "A string key appears in autocomplete and type-checks when read,
  though it is undefined at run time. Two libraries using the same key
  and literal produce identical types, so their brands mix. Every
  <code>unique symbol</code> declaration is its own type, so brands from
  different modules never collide, and if I do not export the symbol, no
  other module can even name the key."
</p>

<h4>2. Someone passed an order id where a user id was expected, and it reached production. How do you stop that happening again?</h4>
<p>
  <b>Model answer.</b> "Brand each id type and create them only in
  parsers at the boundaries: the request layer, the database mapping,
  test helpers. After that, a swapped argument is a compile error. If
  the ids have distinct prefixes, a template literal type gets part of
  the way without casts. I would also check how values enter: anything
  typed <code>any</code> passes straight through a brand."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "now unchecked values cannot reach the function" is wrong.
  <code>JSON.parse</code> and <code>response.json()</code> return
  <code>any</code>, which is assignable to every brand with no error and
  no cast to search for. The guarantee only holds if untrusted data is
  typed <code>unknown</code> and goes through the parser.
</div>
<p>
  <b>Follow-up: does the brand validate anything at run time?</b> "No.
  The brand is a type-level claim and is erased. Validation happens only
  in the smart constructor, or in a schema such as Zod's, whose
  <code>.brand()</code> is static only: <code>parse</code> returns the
  same plain value. Anyone can still write <code>x as UserId</code>, so
  I keep casts in the constructor's file and a lint rule or review
  catches new ones."
</p>

<h4>3. Are TypeScript classes nominal?</h4>
<p>
  <b>Model answer.</b> "Not by default. A class without private members
  is compared by shape, so another class or an object literal with the
  same public members fits. Adding a <code>private</code>,
  <code>protected</code> or <code>#</code> member makes it nominal in
  the checker, because those members only match when they come from the
  same declaration. Only <code>#</code> fields keep that identity at run
  time, where <code>#field in x</code> is a reliable brand check."
</p>
<p>
  <b>Follow-up: so why not wrap every id in a class?</b> "Each value
  becomes an allocation, equality becomes identity, so two
  <code>UserKey("u1")</code> objects are not <code>===</code> and cannot
  be used as <code>Map</code> keys by value, and JSON, spread and
  <code>structuredClone</code> drop the class, so every boundary needs a
  rebuild step. A branded string has none of those costs. I use classes
  when running code must recognise the processed value, such as trusted
  HTML."
</p>

<h4>4. When would you not brand a type?</h4>
<p>
  <b>Model answer.</b> "When there is one id type, or the value never
  leaves the function that checked it, or the friction outweighs the
  risk, as with unit brands on code that is all arithmetic. Each brand
  needs a constructor, mapping at every boundary, and helpers for
  arithmetic, because operators return the base type. I brand where a
  mix-up is plausible and expensive, ids in service signatures,
  money, escaped strings, and keep plain aliases elsewhere."
</p>
<p>
  <b>Follow-up: how do two brands combine?</b> "With a single literal
  as the brand, <code>Email &amp; Lower</code> reduces to
  <code>never</code>, because the property cannot hold two literals. Use
  an object of flags instead, <code>{ [brand]: { Email: true } }</code>.
  Intersections then merge flags, and a type with more flags is a
  subtype, so a <code>PositiveInt</code> fits where an
  <code>Int</code> is expected. Zod's brands use that shape."
</p>

<p><b>How to recognise a branding question in the wild:</b></p>
<ul>
  <li>A function with two or more parameters of the same primitive type that mean different things: <code>(userId: string, orderId: string)</code>.</li>
  <li>Comments doing a type's job: <code>// in cents</code>, <code>// must be escaped</code>, <code>// already validated</code>.</li>
  <li>The same validation repeated in several functions because none of them can trust its input.</li>
  <li>A bug report where the right operation ran on the wrong record, or a value was off by a factor of 100, 1000 or 0.3048.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "TypeScript compares
  shapes, so two string ids are interchangeable. A brand adds a phantom
  property keyed by a unique symbol, which no real value has, so the
  only way in is a cast. I put that cast in one parser per type, the
  smart constructor, and everything downstream trusts the type. It costs
  nothing at run time, it does not stop <code>any</code> or deliberate
  casts, and when code must recognise a processed value at run time I
  use a class with a <code>#</code> field instead."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain, with the structural rule, why two type aliases of <code>string</code> cannot keep user ids and order ids apart.</li>
    <li>Write a <code>Brand&lt;T, B&gt;</code> helper keyed by a <code>unique symbol</code>, and say why the symbol beats a <code>__brand</code> property.</li>
    <li>Trace why <code>string</code> does not fit <code>UserId</code>, <code>UserId</code> does fit <code>string</code>, and <code>"x" as UserId</code> compiles.</li>
    <li>Write a smart constructor that checks, normalises, and casts once, and say what "parse, don't validate" means.</li>
    <li>Explain why <code>Email &amp; Lower</code> is <code>never</code> with literal brands, and how an object of flags fixes it.</li>
    <li>Say why a branded string cannot prevent double escaping, and how a <code>#private</code> class can.</li>
    <li>Build an opaque type across a module boundary and say what it does and does not stop.</li>
    <li>Name the costs: boundary casts, <code>any</code> passing through, arithmetic dropping the brand, serialization.</li>
  </ul>
</div>`,
};
