import type { Chapter } from "../types";

export const tsMappedConditional: Chapter = {
  id: "ts-mapped-conditional",
  num: "I6",
  title: "Mapped & conditional types",
  short: "Mapped & conditional",
  levels: ["intermediate"],
  prerequisites: ["ts-generics", "ts-utility-types", "ts-enums-literals", "ts-union-intersection", "ts-functions"],
  practice: ["ex-tsmap-remap-keys", "ex-tsmap-accessors", "ex-tsmap-conditional", "ex-tsmap-infer-match"],
  ready: true,
  subtitle:
    "A loop over keys, an if over types, and a pattern with holes: the three tools the utility types are built from.",
  body: `<h3>Types computed from other types</h3>
<p>
  Most apps have one central type, say a <code>User</code>, and a ring of
  types that are almost the same. The PATCH endpoint takes a user where
  every field is optional. The cache hands out a read-only user. The sign-up
  form keeps one error message per field. Written by hand, each of those
  repeats the field list:
</p>
<pre><code>interface User {
  readonly id: number;
  name: string;
  email?: string;
}

<span class="c">// three copies of the same field list</span>
interface UserPatch  { id?: number; name?: string; email?: string }
interface UserErrors { id: string; name: string; email: string }
interface UserView   { readonly id: number; readonly name: string; readonly email?: string }</code></pre>
<p>
  The day <code>User</code> gains a <code>phone</code> field, someone has to
  remember the other three. Usually nobody does, and the error form quietly
  has no slot for phone errors. The fix is the same one you would use for
  data: do not copy, compute. In JavaScript you derive one object from
  another with a loop over its keys:
</p>
<pre><code>const user = { id: 1, name: "ana", email: "ana@x.io" };
const errors = Object.fromEntries(Object.keys(user).map((key) =&gt; [key, ""]));
<span class="c">// { id: "", name: "", email: "" }</span></code></pre>
<p>
  TypeScript lets you write that loop over a <em>type</em>. The
  <a href="/typescript/ts-utility-types">Utility types</a> chapter used the
  results, <code>Partial</code>, <code>Readonly</code>, <code>Pick</code>,
  <code>ReturnType</code> and the rest, as a toolbox. This chapter opens the
  box. Every one of them is one to three lines long, built from three pieces
  of syntax:
</p>
<ul>
  <li><b>Mapped types</b>, a loop over the keys of a type that builds a new object type.</li>
  <li><b>Conditional types</b>, an if/else whose condition is "is this type assignable to that one?".</li>
  <li><b>infer</b>, which lets the condition be a pattern with holes and reads off what fills them.</li>
</ul>
<p>
  All three run inside the compiler and are erased from the output, like
  every type. Each has a runtime twin, though, and seeing the twin is the
  fastest way to understand the type. The exercises at the end ask you to
  write the twins.
</p>

<h3>Mapped types: a loop over keys</h3>
<p>
  A mapped type is written <code>{ [K in Keys]: Value }</code>.
  <code>Keys</code> is a union of literal types. The compiler takes each
  member in turn, binds it to <code>K</code>, and makes one property named
  <code>K</code> whose type is <code>Value</code>:
</p>
<pre><code>type Flags = { [K in "dark" | "beta"]: boolean };
<span class="c">// { dark: boolean; beta: boolean }</span></code></pre>
<p>
  <code>K</code> is a type variable that exists only inside the braces, the
  way a loop variable exists only inside its loop. The name is yours to
  choose; <code>K</code> and <code>P</code> are the conventions. The
  brackets make it look like an index signature,
  <code>[key: string]: boolean</code>, but the word <code>in</code> changes
  the meaning completely. An index signature says "any string key, all with
  this type". A mapped type says "exactly these keys, one property each".
</p>
<p>
  The keys usually come from another type. You met both tools you need for
  that in <a href="/typescript/ts-generics">Generics</a>:
  <code>keyof T</code> is the union of <code>T</code>'s property names, and
  the indexed access type <code>T[K]</code> is the type of property
  <code>K</code>. Put them together and you get the identity mapping, a copy
  of <code>T</code>:
</p>
<pre><code>type Copy&lt;T&gt; = { [K in keyof T]: T[K] };</code></pre>
<p>
  A copy is useless by itself, but change the right-hand side and you have a
  family of derived types, each one line long:
</p>
<pre><code>type Errors&lt;T&gt;     = { [K in keyof T]: string };              <span class="c">// one message per field</span>
type Lazy&lt;T&gt;       = { [K in keyof T]: () =&gt; T[K] };          <span class="c">// each value behind a function</span>
type Validators&lt;T&gt; = { [K in keyof T]: (value: T[K]) =&gt; string | null };</code></pre>
<p>
  The detail that makes these useful is that <code>K</code> is one key at a
  time. When the loop is on <code>email</code>, <code>T[K]</code> is the type
  of <code>email</code> alone, not a union of every field's type. So a
  validator for a string field receives a string, and a validator for a
  number field receives a number. Run this one; it uses
  <code>Record</code> from the utility types chapter for the result.
</p>
<div class="try" data-lang="ts">
  <pre><code>type Validators&lt;T&gt; = { [K in keyof T]: (value: T[K]) =&gt; string | null };

interface Signup {
  email: string;
  age: number;
}

const rules: Validators&lt;Signup&gt; = {
  email: (v) =&gt; (v.includes("@") ? null : "needs an @"),   <span class="c">// v is string</span>
  age: (v) =&gt; (v &gt;= 13 ? null : "must be 13 or over"),     <span class="c">// v is number</span>
};

function validate&lt;T&gt;(value: T, checks: Validators&lt;T&gt;): Partial&lt;Record&lt;keyof T, string&gt;&gt; {
  const errors: Partial&lt;Record&lt;keyof T, string&gt;&gt; = {};
  for (const key in checks) {
    const message = checks[key](value[key]);
    if (message) errors[key] = message;
  }
  return errors;
}

console.log(validate({ email: "ana@x.io", age: 12 }, rules));
console.log(validate({ email: "ana.x.io", age: 30 }, rules));</code></pre>
</div>
<p>
  The payoff is at compile time: add a field to <code>Signup</code> and
  <code>rules</code> stops compiling until it has a validator.
</p>
<pre><code>interface Signup { email: string; age: number; name: string }

error TS2741: Property 'name' is missing in type '{ email: (v: string) =&gt; "needs an @" | null;
age: (v: number) =&gt; "must be 13 or over" | null; }' but required in type 'Validators&lt;Signup&gt;'.</code></pre>
<p>
  That is the whole reason to derive types: the copy cannot fall out of
  date, because there is no copy.
</p>

<h3>Modifiers: readonly and ?, added and removed</h3>
<p>
  A written property can carry two modifiers: <code>readonly</code> in front
  and <code>?</code> after the name. A mapped property can carry them too, in
  the same places. That is enough to rebuild two utility types exactly as
  the standard library writes them:
</p>
<pre><code>type MyPartial&lt;T&gt;  = { [K in keyof T]?: T[K] };
type MyReadonly&lt;T&gt; = { readonly [K in keyof T]: T[K] };</code></pre>
<p>
  To <em>remove</em> a modifier, put a minus sign in front of it.
  <code>-readonly</code> makes properties writable and <code>-?</code> makes
  them required. A plus sign, <code>+readonly</code> or <code>+?</code>, is
  the explicit spelling of adding, which is what a bare modifier already
  does, so you will rarely see it written.
</p>
<pre><code>type Mutable&lt;T&gt;    = { -readonly [K in keyof T]: T[K] };
type MyRequired&lt;T&gt; = { [K in keyof T]-?: T[K] };

type A = Mutable&lt;User&gt;;     <span class="c">// { id: number; name: string; email?: string | undefined }</span>
type B = MyRequired&lt;User&gt;;  <span class="c">// { readonly id: number; name: string; email: string }</span></code></pre>
<p>
  Look at <code>email</code> in <code>B</code>. An optional property's type
  is shown as <code>string | undefined</code>, because reading a missing
  property gives <code>undefined</code>. When <code>-?</code> makes it
  required, the compiler also strips that <code>undefined</code>, even one
  you wrote yourself: <code>Required&lt;{ a?: string | undefined }&gt;</code>
  is <code>{ a: string }</code>. The exception is the
  <code>exactOptionalPropertyTypes</code> flag from
  <a href="/typescript/ts-interfaces-aliases">Interfaces and type aliases</a>:
  with it on, "may be missing" and "may hold undefined" are separate facts,
  so <code>-?</code> removes only the first and an <code>undefined</code> you
  wrote stays.
</p>
<p>
  The modifiers are type information and nothing else. A
  <code>Readonly&lt;T&gt;</code> object is a perfectly ordinary, writable
  JavaScript object; the compiler simply refuses to compile assignments to
  it.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface Config { port: number; host: string }

const cfg: Readonly&lt;Config&gt; = { port: 8080, host: "localhost" };
const loose = cfg as Config;     <span class="c">// the cast drops readonly</span>
loose.port = 3000;

console.log(cfg.port, Object.isFrozen(cfg));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>8080 true</code></li>
    <li data-choice="b"><code>3000 false</code></li>
    <li data-choice="c"><code>TypeError: Cannot assign to read only property 'port'</code></li>
    <li data-choice="d"><code>8080 false</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Readonly</code> is erased with every other type, so the emitted
      JavaScript is a plain object literal and a plain assignment.
      <code>cfg</code> and <code>loose</code> are the same object, so the
      write is visible through both names, and nothing ever froze it. Writing
      <code>cfg.port = 3000</code> directly would have failed to compile with
      TS2540, "Cannot assign to 'port' because it is a read-only property",
      but a cast is enough to get around it. If you need the object itself
      protected, call <code>Object.freeze</code>, whose declared return type
      is <code>Readonly&lt;T&gt;</code>, so you get both.
    </p>
  </div>
</div>

<h3>Homomorphic mapped types keep what they copy</h3>
<p>
  Go back to <code>Errors&lt;User&gt;</code> from the first section and ask
  the compiler what it is:
</p>
<pre><code>type E = Errors&lt;User&gt;;
<span class="c">// { readonly id: string; name: string; email?: string | undefined }</span></code></pre>
<p>
  The mapping said nothing about modifiers, yet <code>id</code> is still
  read-only and <code>email</code> is still optional. A mapped type of the
  form <code>[K in keyof T]</code> is called <b>homomorphic</b>, which means
  "same shape": the compiler can see that every key comes from
  <code>T</code>, so it copies each property's modifiers from
  <code>T</code> and then applies any <code>+</code> or <code>-</code> you
  wrote. Compare three ways of naming the same two keys:
</p>
<pre><code>type FromKeyof = { [K in keyof User]: User[K] };
<span class="c">// { readonly id: number; name: string; email?: string | undefined }</span>

type UserKeys = keyof User;
type FromAlias = { [K in UserKeys]: User[K] };
<span class="c">// { id: number; name: string; email: string | undefined }</span>

type FromList = { [K in "id" | "email"]: User[K] };
<span class="c">// { id: number; email: string | undefined }</span></code></pre>
<p>
  Only the first keeps the modifiers. In the other two, the key set is a
  plain union of strings by the time the loop runs; nothing ties it back to
  <code>User</code>, so there is nothing to copy from. The optional
  <code>email</code> has turned into a required property that may hold
  <code>undefined</code>, a different contract.
</p>
<p>
  <code>Pick</code> shows the one other form the compiler treats as
  homomorphic. Its keys are a type parameter constrained by
  <code>keyof T</code>:
</p>
<pre><code>type MyPick&lt;T, K extends keyof T&gt; = { [P in K]: T[P] };

type IdAndEmail = MyPick&lt;User, "id" | "email"&gt;;
<span class="c">// { readonly id: number; email?: string | undefined }</span></code></pre>
<p>
  Because <code>K</code> is declared as some subset of <code>keyof T</code>,
  the checker knows where each key came from and copies its modifiers.
</p>
<h4>What homomorphic mapping does with arrays and primitives</h4>
<p>
  Copying the shape has two more consequences, both deliberate. When a
  generic homomorphic type is given an array or a tuple, the result is an
  array or a tuple, not an object with keys like <code>length</code> and
  <code>push</code>. And when it is given a primitive, the primitive passes
  through untouched:
</p>
<pre><code>type Boxed&lt;T&gt; = { [K in keyof T]: { value: T[K] } };

type T1 = Boxed&lt;[string, number]&gt;;     <span class="c">// [{ value: string }, { value: number }]</span>
type T2 = Partial&lt;[string, number]&gt;;   <span class="c">// [(string | undefined)?, (number | undefined)?]</span>
type T3 = Readonly&lt;string[]&gt;;          <span class="c">// readonly string[]</span>
type T4 = Boxed&lt;string&gt;;               <span class="c">// string</span></code></pre>
<p>
  The copying is usually what you want, but not always. <code>Errors</code>
  inherited <code>readonly id</code>, which makes no sense for an error
  object you fill in as validation runs. When you build a new kind of object
  from an old one, decide on its modifiers out loud:
  <code>{ -readonly [K in keyof T]?: string }</code> is "every field may have
  a message, and messages can be written".
</p>

<h3>Conditional types: if/else for types</h3>
<p>
  A mapped type treats every property the same way. To make a choice, you
  need a condition, and TypeScript's condition is written like JavaScript's
  ternary operator:
</p>
<pre><code>T extends U ? X : Y</code></pre>
<p>
  Read it as "if <code>T</code> is assignable to <code>U</code>, the result
  is <code>X</code>, otherwise <code>Y</code>". The word
  <code>extends</code> means assignability here, exactly as it does in a
  generic constraint like <code>K extends keyof T</code>; it has nothing to
  do with classes. The simplest useful example asks a yes-or-no question:
</p>
<pre><code>type IsString&lt;T&gt; = T extends string ? true : false;

type A = IsString&lt;"hi"&gt;;      <span class="c">// true: the literal "hi" is assignable to string</span>
type B = IsString&lt;42&gt;;        <span class="c">// false</span>
type C = IsString&lt;unknown&gt;;   <span class="c">// false: unknown is not assignable to string</span></code></pre>
<p>
  Conditionals chain like <code>else if</code>. This one is the type-level
  twin of a <code>switch</code> on <code>typeof</code>:
</p>
<pre><code>type TypeName&lt;T&gt; =
  T extends string ? "string" :
  T extends number ? "number" :
  T extends boolean ? "boolean" :
  T extends undefined ? "undefined" :
  T extends Function ? "function" :
  "object";

type D = TypeName&lt;() =&gt; void&gt;;   <span class="c">// "function"</span></code></pre>
<p>
  (<code>Function</code> is the global type that every function type is
  assignable to.) The compiler can only pick a branch once it knows what
  <code>T</code> is. Inside the body of a generic function, <code>T</code>
  is still a parameter, so a conditional on it stays unresolved, or
  <b>deferred</b>, until a caller fills <code>T</code> in. That has a real
  cost, covered in the last section before the interview questions.
</p>
<p>
  Two inputs behave in ways the definition does not suggest.
  <code>any</code> is treated as possibly matching and possibly not, so the
  result is both branches joined: <code>IsString&lt;any&gt;</code> is
  <code>true | false</code>, which TypeScript prints as
  <code>boolean</code>. And <code>never</code> produces <code>never</code>,
  not <code>true</code> or <code>false</code>. To see why, you need the rule
  in the next section.
</p>

<h3>Distribution over unions</h3>
<p>
  What is <code>IsString&lt;string | number&gt;</code>? Read the definition
  literally and the answer is <code>false</code>, because
  <code>string | number</code> is not assignable to <code>string</code>. The
  compiler says <code>boolean</code>.
</p>
<p>
  The reason is a rule called <b>distribution</b>. When the type being
  checked is a bare type parameter, written alone on the left of
  <code>extends</code>, and the argument for it is a union, the conditional
  runs once per member and the results are joined into a new union:
</p>
<pre><code>IsString&lt;string | number&gt;
= IsString&lt;string&gt; | IsString&lt;number&gt;
= true | false
= boolean</code></pre>
<p>
  Think of it as <code>map</code> over the members of the union. That
  sounds like a curiosity, but it is what makes the most useful union
  utilities one line long:
</p>
<pre><code>type MyExclude&lt;T, U&gt; = T extends U ? never : T;
type MyExtract&lt;T, U&gt; = T extends U ? T : never;</code></pre>
<p>
  Each member that matches <code>U</code> becomes <code>never</code> in
  <code>MyExclude</code>, and each that does not stays as itself. Then the
  join throws the <code>never</code>s away, because <code>never</code> is the
  empty union: <code>A | never</code> is just <code>A</code>. Distribution
  plus <code>never</code> is how a conditional type filters a union.
</p>

<h4>Dry run: MyExclude&lt;Status, "archived" | null&gt;</h4>
<p>
  Take <code>type Status = "draft" | "live" | "archived" | null</code> and
  trace the compiler by hand. Notice what <code>T</code> means in the false
  branch: while distributing, it is the current member, not the whole union.
</p>
<table>
  <tr><th>Step</th><th><code>T</code> is now</th><th>Is <code>T</code> assignable to <code>"archived" | null</code>?</th><th>Branch</th><th>Piece</th></tr>
  <tr><td>1</td><td colspan="4">Split <code>Status</code> into its four members and run the conditional on each.</td></tr>
  <tr><td>2</td><td><code>"draft"</code></td><td>no</td><td><code>T</code></td><td><code>"draft"</code></td></tr>
  <tr><td>3</td><td><code>"live"</code></td><td>no</td><td><code>T</code></td><td><code>"live"</code></td></tr>
  <tr><td>4</td><td><code>"archived"</code></td><td>yes</td><td><code>never</code></td><td><code>never</code></td></tr>
  <tr><td>5</td><td><code>null</code></td><td>yes</td><td><code>never</code></td><td><code>never</code></td></tr>
  <tr><td>6</td><td colspan="4">Join the pieces: <code>"draft" | "live" | never | never</code>, which is <code>"draft" | "live"</code>.</td></tr>
</table>
<p class="sub">
  Had the check been made on the whole union instead, step 1 would not
  happen: <code>Status</code> as a whole is not assignable to
  <code>"archived" | null</code>, so the false branch would return all of
  <code>Status</code> and nothing would be removed.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="Distribution: the union draft, live, archived, null is split into four members. Each member goes through the check T extends archived or null. Draft and live fail the check and stay; archived and null pass and become never. The four results join into the union draft or live.">
    <g class="rough">
      <rect class="box" x="180" y="20" width="340" height="44" rx="8" />
      <rect class="box" x="20" y="110" width="150" height="44" rx="8" />
      <rect class="box" x="190" y="110" width="150" height="44" rx="8" />
      <rect class="box" x="360" y="110" width="150" height="44" rx="8" />
      <rect class="box" x="530" y="110" width="150" height="44" rx="8" />
      <rect class="boxg" x="20" y="200" width="150" height="44" rx="8" />
      <rect class="boxg" x="190" y="200" width="150" height="44" rx="8" />
      <rect class="boxr" x="360" y="200" width="150" height="44" rx="8" />
      <rect class="boxr" x="530" y="200" width="150" height="44" rx="8" />
      <rect class="boxy" x="230" y="272" width="240" height="44" rx="8" />
    </g>
    <line class="ln" x1="300" y1="64" x2="95" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="330" y1="64" x2="265" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="370" y1="64" x2="435" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="400" y1="64" x2="605" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="95" y1="154" x2="95" y2="196" marker-end="url(#arrow)" />
    <line class="ln" x1="265" y1="154" x2="265" y2="196" marker-end="url(#arrow)" />
    <line class="ln" x1="435" y1="154" x2="435" y2="196" marker-end="url(#arrow)" />
    <line class="ln" x1="605" y1="154" x2="605" y2="196" marker-end="url(#arrow)" />
    <line class="lng" x1="95" y1="244" x2="260" y2="272" marker-end="url(#arrow)" />
    <line class="lng" x1="265" y1="244" x2="320" y2="270" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="435" y1="244" x2="400" y2="270" />
    <line class="lnr dash" x1="605" y1="244" x2="450" y2="272" />
    <text class="lbl" x="350" y="47" text-anchor="middle" style="font-size:15px">"draft" | "live" | "archived" | null</text>
    <text class="lbl" x="95" y="137" text-anchor="middle" style="font-size:15px">"draft"</text>
    <text class="lbl" x="265" y="137" text-anchor="middle" style="font-size:15px">"live"</text>
    <text class="lbl" x="435" y="137" text-anchor="middle" style="font-size:15px">"archived"</text>
    <text class="lbl" x="605" y="137" text-anchor="middle" style="font-size:15px">null</text>
    <text class="sm" x="350" y="88" text-anchor="middle">split: one check per member</text>
    <text class="sm" x="95" y="182" text-anchor="middle">no match: keep T</text>
    <text class="sm" x="265" y="182" text-anchor="middle">no match: keep T</text>
    <text class="sm rd" x="435" y="182" text-anchor="middle">match: never</text>
    <text class="sm rd" x="605" y="182" text-anchor="middle">match: never</text>
    <text class="lbl" x="95" y="227" text-anchor="middle" style="font-size:15px">"draft"</text>
    <text class="lbl" x="265" y="227" text-anchor="middle" style="font-size:15px">"live"</text>
    <text class="lbl" x="435" y="227" text-anchor="middle" style="font-size:15px">never</text>
    <text class="lbl" x="605" y="227" text-anchor="middle" style="font-size:15px">never</text>
    <text class="lbl" x="350" y="299" text-anchor="middle" style="font-size:15px">"draft" | "live"</text>
    <text class="sm gr" x="120" y="298" text-anchor="middle">join; never vanishes</text>
  </svg>
  <figcaption>MyExclude&lt;Status, "archived" | null&gt;. Distribution is a map over the members followed by a join, and a never piece adds nothing to the join.</figcaption>
</figure>

<h4>Three surprises, one rule</h4>
<p>
  Once you know distribution is a map over members, three results that look
  like bugs become predictable:
</p>
<pre><code>type ToArray&lt;T&gt; = T extends unknown ? T[] : never;

type A = ToArray&lt;string | number&gt;;   <span class="c">// string[] | number[], not (string | number)[]</span>
type B = ToArray&lt;boolean&gt;;           <span class="c">// false[] | true[]: boolean is the union true | false</span>
type C = ToArray&lt;never&gt;;             <span class="c">// never: an empty union has no members to map</span></code></pre>
<p>
  <code>T extends unknown</code> is always true; it is a common idiom whose
  only job is to switch distribution on. <code>C</code> answers the question left open in the
  previous section. <code>never</code> is the union of zero members, so
  mapping over it runs the conditional zero times, and the join of nothing
  is <code>never</code>.
</p>
<p>
  Distribution also has a precise trigger. It happens only when a type
  parameter is checked by itself and is later filled with a union. Wrap the
  parameter in anything, <code>T[]</code>, <code>Promise&lt;T&gt;</code>, a
  tuple, and the check sees the union whole. Write a union directly, with no
  parameter at all, and there is nothing to distribute:
  <code>(string | number) extends string ? "yes" : "no"</code> is
  <code>"no"</code>.
</p>
<h4>Switching distribution off with [T]</h4>
<p>
  That trigger gives you the off switch. Put the parameter and the target
  inside one-element tuples, and the check compares the whole union in one
  go:
</p>
<pre><code>type ToArrayWhole&lt;T&gt; = [T] extends [unknown] ? T[] : never;
type D = ToArrayWhole&lt;string | number&gt;;   <span class="c">// (string | number)[]</span>

type IsNever&lt;T&gt; = [T] extends [never] ? true : false;
type E = IsNever&lt;never&gt;;    <span class="c">// true</span>
type F = IsNever&lt;string&gt;;   <span class="c">// false</span>

type NaiveIsNever&lt;T&gt; = T extends never ? true : false;
type G = NaiveIsNever&lt;never&gt;;   <span class="c">// never, which is neither true nor false</span></code></pre>
<p>
  The tuple changes nothing about which types are assignable:
  <code>[A]</code> is assignable to <code>[B]</code> exactly when
  <code>A</code> is assignable to <code>B</code>. It only stops
  <code>T</code> being bare. So the choice is about what your question
  means. If it is about each member ("drop the members that are
  <code>null</code>", "wrap each member"), let it distribute. If it is about
  the type as a whole ("is this <code>never</code>?", "is everything here a
  string?"), wrap it.
</p>

<h3>Key remapping with as</h3>
<p>
  Mapped types can choose the <em>name</em> of each property as well as its
  type. After <code>in keyof T</code>, add <code>as</code> and a type
  computed from <code>K</code>; whatever that type is becomes the property's
  key. It has two uses: renaming keys and removing them.
</p>
<p>
  To rename, combine it with the template literal types and
  <code>Capitalize</code> from
  <a href="/typescript/ts-enums-literals">Enums and literal types</a>:
</p>
<pre><code>type Getters&lt;T&gt; = {
  [K in keyof T as &#96;get&#36;{Capitalize&lt;string &amp; K&gt;}&#96;]: () =&gt; T[K];
};

type G = Getters&lt;{ name: string; age: number }&gt;;
<span class="c">// { getName: () =&gt; string; getAge: () =&gt; number }</span></code></pre>
<p>
  Why <code>string &amp; K</code> rather than <code>K</code>? Because
  <code>keyof T</code> is not always made of strings. A type with an index
  signature such as <code>{ [k: string]: unknown }</code> has
  <code>keyof</code> equal to <code>string | number</code>, since number keys
  are allowed there too, and a property can have a symbol as its key.
  <code>Capitalize</code> accepts only strings, so the compiler refuses the
  bare version:
</p>
<pre><code>type BadGetters&lt;T&gt; = { [K in keyof T as &#96;get&#36;{Capitalize&lt;K&gt;}&#96;]: () =&gt; T[K] };

error TS2344: Type 'K' does not satisfy the constraint 'string'.
  Type 'keyof T' is not assignable to type 'string'.
    Type 'string | number | symbol' is not assignable to type 'string'.
      Type 'number' is not assignable to type 'string'.</code></pre>
<p>
  Intersecting with <code>string</code> keeps the string keys as they are
  and turns any number or symbol key into <code>never</code>, which leads to
  the second use. When the <code>as</code> clause produces
  <code>never</code> for a key, that key gets no property at all. This is
  the same "<code>never</code> vanishes" rule as in a union, applied to
  keys, and with a conditional type in the clause it becomes a filter:
</p>
<pre><code><span class="c">// drop a key by name</span>
type WithoutId&lt;T&gt; = { [K in keyof T as K extends "id" ? never : K]: T[K] };

<span class="c">// drop keys by the type of their value</span>
type DataOnly&lt;T&gt; = { [K in keyof T as T[K] extends Function ? never : K]: T[K] };</code></pre>
<p>
  The first is a hand-made <code>Omit</code>. The second is something
  <code>Omit</code> cannot do, because <code>Omit</code> needs the names in
  advance and <code>DataOnly</code> decides by looking at each value's type.
  Notice also that the conditional in the clause has a bare <code>K</code>
  on the left, which is fine here: <code>K</code> is already one key at a
  time.
</p>
<p>
  Both uses fit in one type. Here they are together, traced over a
  <code>User</code> that also has a <code>save</code> method:
</p>
<pre><code>interface User { readonly id: number; name: string; email?: string; save(): void }

type Accessors&lt;T&gt; = {
  [K in keyof T as T[K] extends Function ? never : &#96;get&#36;{Capitalize&lt;string &amp; K&gt;}&#96;]: () =&gt; T[K];
};</code></pre>
<table>
  <tr><th><code>K</code></th><th><code>T[K]</code></th><th>A function?</th><th>The <code>as</code> clause gives</th><th>Property, modifiers copied from <code>User</code></th></tr>
  <tr><td><code>"id"</code></td><td><code>number</code></td><td>no</td><td><code>"getId"</code></td><td><code>readonly getId: () =&gt; number</code></td></tr>
  <tr><td><code>"name"</code></td><td><code>string</code></td><td>no</td><td><code>"getName"</code></td><td><code>getName: () =&gt; string</code></td></tr>
  <tr><td><code>"email"</code></td><td><code>string | undefined</code></td><td>no</td><td><code>"getEmail"</code></td><td><code>getEmail?: () =&gt; string | undefined</code></td></tr>
  <tr><td><code>"save"</code></td><td><code>() =&gt; void</code></td><td>yes</td><td><code>never</code></td><td>none: the key is dropped</td></tr>
</table>
<p class="sub">
  The last column shows that a mapped type with an <code>as</code> clause is
  still homomorphic: it iterates <code>keyof T</code>, so the compiler still
  copies <code>readonly</code> and <code>?</code>, now onto the renamed
  keys.
</p>
<p>
  The runtime twin is a filter and a map over <code>Object.entries</code>,
  which, like <code>string &amp; K</code>, sees only string keys:
</p>
<div class="try">
  <pre><code>function dataOnly(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) =&gt; typeof v !== "function"));
}

function accessors(obj) {
  return Object.fromEntries(
    Object.entries(dataOnly(obj)).map(([key, value]) =&gt; [
      "get" + key.charAt(0).toUpperCase() + key.slice(1),
      () =&gt; value,
    ]),
  );
}

const user = { id: 7, name: "ana", save() {}, [Symbol("tag")]: "x" };
console.log(Object.keys(dataOnly(user)).join(","));
console.log(Object.keys(accessors(user)).join(","));
console.log(accessors(user).getName());</code></pre>
</div>

<figure>
  <svg viewBox="0 0 700 260" class="dg" role="img" aria-label="A mapped type as a pipeline. For each key K in keyof T, the as clause computes the new key or never. never drops the key. Otherwise the value type is computed from T of K, the modifiers are copied from T and adjusted with plus or minus, and the property is added to the new object type.">
    <g class="rough">
      <rect class="box" x="20" y="40" width="130" height="56" rx="8" />
      <rect class="box" x="190" y="40" width="150" height="56" rx="8" />
      <rect class="box" x="380" y="40" width="130" height="56" rx="8" />
      <rect class="boxg" x="550" y="40" width="130" height="56" rx="8" />
      <rect class="boxr" x="190" y="170" width="150" height="48" rx="8" />
      <rect class="boxy" x="380" y="170" width="130" height="48" rx="8" />
    </g>
    <line class="ln" x1="150" y1="68" x2="186" y2="68" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="68" x2="376" y2="68" marker-end="url(#arrow)" />
    <line class="ln" x1="510" y1="68" x2="546" y2="68" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="265" y1="96" x2="265" y2="166" marker-end="url(#arrow)" />
    <line class="ln dash" x1="445" y1="166" x2="445" y2="100" marker-end="url(#arrow)" />
    <path class="ln dash" d="M85 96 C 85 140, 140 120, 150 120" fill="none" />
    <text class="lbl" x="85" y="65" text-anchor="middle" style="font-size:15px">K in keyof T</text>
    <text class="sm" x="85" y="84" text-anchor="middle">one key at a time</text>
    <text class="lbl" x="265" y="65" text-anchor="middle" style="font-size:15px">as NewKey</text>
    <text class="sm" x="265" y="84" text-anchor="middle">rename, or never</text>
    <text class="lbl" x="445" y="65" text-anchor="middle" style="font-size:15px">: Value</text>
    <text class="sm" x="445" y="84" text-anchor="middle">built from T[K]</text>
    <text class="lbl" x="615" y="65" text-anchor="middle" style="font-size:15px">new property</text>
    <text class="sm" x="615" y="84" text-anchor="middle">added to the result</text>
    <text class="lbl" x="265" y="199" text-anchor="middle" style="font-size:15px">never: dropped</text>
    <text class="lbl" x="445" y="191" text-anchor="middle" style="font-size:14px">modifiers of T[K]</text>
    <text class="sm" x="445" y="209" text-anchor="middle">copied, then +/-</text>
    <text class="sm" x="85" y="140" text-anchor="middle">optional</text>
  </svg>
  <figcaption>Every mapped type is this loop. The as clause is optional; without it the key is K itself. Modifiers are copied only when the keys come from keyof T or a K constrained to it.</figcaption>
</figure>

<h4>When two keys get the same name</h4>
<p>
  Renaming can make two keys collide, for example <code>name</code> and
  <code>Name</code> both becoming <code>getName</code>. The type system
  merges them into one property whose type is the union of both. The
  runtime twin, built with <code>Object.fromEntries</code>, behaves
  differently, and the difference is worth predicting.
</p>
<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const row = { name: "ana", Name: "ANA", id: 7 };

const getters = Object.fromEntries(
  Object.entries(row).map(([key, value]) =&gt; [
    "get" + key[0].toUpperCase() + key.slice(1),
    () =&gt; value,
  ]),
);

console.log(Object.keys(getters).join(","));
console.log(getters.getName());</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>getName,getName,getId</code> then <code>ana</code></li>
    <li data-choice="b"><code>getName,getId</code> then <code>ana</code></li>
    <li data-choice="c"><code>getName,getId</code> then <code>ANA</code></li>
    <li data-choice="d"><code>getId,getName</code> then <code>ANA</code></li>
  </ul>
  <div class="predict__why">
    <p>
      An object cannot hold the same key twice, so <code>fromEntries</code>
      assigns <code>getName</code> a second time. A key keeps the position
      of its first assignment and takes the value of its last, so the order
      is <code>getName,getId</code> and the getter returns
      <code>"ANA"</code>. The matching type would say
      <code>getName: () =&gt; string</code>, which is true of both values,
      so the compiler cannot warn you that one was lost. When your renaming
      could collide, check for it at run time; the first exercise asks you to.
    </p>
  </div>
</div>

<h3>infer: reading types out of patterns</h3>
<p>
  The conditionals so far answer yes or no. <code>infer</code> lets the
  right-hand side of <code>extends</code> be a pattern with holes in it.
  Each hole is written <code>infer Name</code>. If the type matches the
  pattern, each hole's name is bound to whatever part of the type filled it,
  and the true branch can use that name:
</p>
<pre><code>type MyReturnType&lt;T extends (...args: any) =&gt; any&gt; =
  T extends (...args: any) =&gt; infer R ? R : never;

function load(id: number) {
  return Promise.resolve({ id, ok: true });
}

type L = MyReturnType&lt;typeof load&gt;;   <span class="c">// Promise&lt;{ id: number; ok: boolean }&gt;</span></code></pre>
<p>
  Read the pattern as "a function, taking anything, returning something
  I will call <code>R</code>". <code>typeof load</code> is needed because
  <code>MyReturnType</code> takes a type, and <code>load</code> is a value;
  the type query turns it into its function type. A name declared with
  <code>infer</code> exists only in the true branch. In the false branch
  nothing matched, so there is nothing for it to hold.
</p>
<p>
  Moving the hole moves what you read. Each of these is the same shape of
  definition with the hole somewhere else:
</p>
<pre><code>type MyParameters&lt;T&gt; = T extends (...args: infer P) =&gt; any ? P : never;
type P = MyParameters&lt;typeof load&gt;;      <span class="c">// [id: number]</span>

type ElementOf&lt;T&gt; = T extends readonly (infer E)[] ? E : never;
type E1 = ElementOf&lt;string[]&gt;;           <span class="c">// string</span>
type E2 = ElementOf&lt;readonly [1, "a"]&gt;;  <span class="c">// 1 | "a"</span>

type Unwrap&lt;T&gt; = T extends Promise&lt;infer V&gt; ? V : T;
type U1 = Unwrap&lt;Promise&lt;string&gt;&gt;;                   <span class="c">// string</span>
type U2 = Unwrap&lt;ReturnType&lt;typeof load&gt;&gt;;           <span class="c">// { id: number; ok: boolean }</span>
type U3 = Unwrap&lt;Promise&lt;Promise&lt;number&gt;&gt;&gt;;          <span class="c">// Promise&lt;number&gt;: one layer only</span></code></pre>
<p>
  Three details in that block are easy to get wrong. <code>Parameters</code>
  gives a tuple, with the parameter names kept as labels. The
  <code>readonly</code> in <code>ElementOf</code> matters: a mutable array is
  assignable to a readonly array type but not the other way round, so a
  pattern written as <code>(infer E)[]</code> fails to match
  <code>readonly string[]</code> and gives <code>never</code>. And
  <code>Unwrap</code> returns <code>T</code> unchanged when there is no
  promise, which makes it safe to apply to anything, but it peels exactly
  one layer.
</p>
<p>
  A hole can carry its own constraint. <code>infer H extends string</code>
  matches only if the part that fills it is also a string:
</p>
<pre><code>type FirstString&lt;T&gt; = T extends [infer H extends string, ...unknown[]] ? H : never;
type F1 = FirstString&lt;["a", 1]&gt;;   <span class="c">// "a"</span>
type F2 = FirstString&lt;[1, "a"]&gt;;   <span class="c">// never</span></code></pre>
<p>
  The same name can even appear twice in one pattern. In positions like
  property types, the compiler collects both candidates and joins them:
  matching <code>{ a: infer X; b: infer X }</code> against
  <code>{ a: string; b: number }</code> gives <code>string | number</code>.
</p>
<h4>Unwrapping promises the way await does</h4>
<p>
  <code>Unwrap</code> stops after one layer. <code>await</code> does not,
  and it also accepts things that are not promises at all.
</p>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const nested = Promise.resolve(Promise.resolve(5));
const thenable = { then(resolve) { resolve("from then"); } };
const notThenable = { then: 42 };

console.log(await nested);
console.log(await thenable);
console.log(typeof (await notThenable));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>5</code>, <code>from then</code>, <code>object</code></li>
    <li data-choice="b"><code>[object Promise]</code>, <code>from then</code>, <code>object</code></li>
    <li data-choice="c"><code>5</code>, <code>[object Object]</code>, <code>object</code></li>
    <li data-choice="d"><code>5</code>, <code>from then</code>, then a TypeError because then is not a function</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>Promise.resolve</code> given a promise hands back that promise,
      and any promise resolved with another one adopts its result, so the
      nesting collapses and <code>await</code> gives <code>5</code>.
      <code>await</code> treats any object with a callable
      <code>then</code> method, a <b>thenable</b>, like a promise: it calls
      <code>then</code> and waits for the callback. An object whose
      <code>then</code> is not a function is just a value, so
      <code>await</code> hands back the object itself.
    </p>
  </div>
</div>
<p>
  A type that describes <code>await</code> has to keep unwrapping, so it
  must refer to itself. Here is the short version:
</p>
<pre><code>type MyAwaited&lt;T&gt; = T extends PromiseLike&lt;infer V&gt; ? MyAwaited&lt;V&gt; : T;

type W1 = MyAwaited&lt;Promise&lt;Promise&lt;number&gt;&gt;&gt;;   <span class="c">// number</span>
type W2 = MyAwaited&lt;Promise&lt;string&gt; | number&gt;;    <span class="c">// string | number: it distributes</span></code></pre>
<p>
  <code>PromiseLike&lt;T&gt;</code> is the standard library's interface for a
  thenable: an object with a <code>then</code> method and nothing else
  required, so it matches the thenable above as well as real promises.
  A type alias that names itself is a <b>recursive type</b>. It works here
  because every step removes a layer, so the recursion ends. Recursive types
  have their own rules and limits, which belong to
  <a href="/typescript/ts-conditional-recursive-types">Conditional and
  recursive types</a>; for this chapter, one self-reference is enough.
</p>
<p>
  The library's <code>Awaited</code> is more careful, because it follows the
  runtime rules you just predicted. Simplified from the standard library's
  declaration file:
</p>
<pre><code>type Awaited&lt;T&gt; =
  T extends null | undefined ? T :
  T extends object &amp; { then(onfulfilled: infer F, ...args: infer _): any }
    ? F extends (value: infer V, ...args: infer _) =&gt; any
      ? Awaited&lt;V&gt;
      : never
    : T;</code></pre>
<p>
  Read it line by line. <code>null</code> and <code>undefined</code> pass
  straight through. Otherwise, an object with a <code>then</code>
  <em>method</em> is unwrapped by reading the type of the callback that
  <code>then</code> accepts, and then that callback's first parameter
  <code>V</code>, the value it will be called with. Anything else, a
  primitive or an object whose <code>then</code> is not callable, is
  returned unchanged, just as <code>await notThenable</code> returned the
  object.
</p>

<h3>Rebuilding the standard library</h3>
<p>
  You now have every piece the core utility types use. Here they are side
  by side, in the form the standard library declares them, with the piece
  of this chapter each one depends on:
</p>
<table>
  <tr><th>Utility</th><th>Definition</th><th>Built from</th></tr>
  <tr><td><code>Partial&lt;T&gt;</code></td><td><code>{ [P in keyof T]?: T[P] }</code></td><td>homomorphic mapping, adds <code>?</code></td></tr>
  <tr><td><code>Required&lt;T&gt;</code></td><td><code>{ [P in keyof T]-?: T[P] }</code></td><td>removes <code>?</code></td></tr>
  <tr><td><code>Readonly&lt;T&gt;</code></td><td><code>{ readonly [P in keyof T]: T[P] }</code></td><td>adds <code>readonly</code></td></tr>
  <tr><td><code>Pick&lt;T, K extends keyof T&gt;</code></td><td><code>{ [P in K]: T[P] }</code></td><td>keys constrained to <code>keyof T</code>, so still homomorphic</td></tr>
  <tr><td><code>Record&lt;K extends keyof any, T&gt;</code></td><td><code>{ [P in K]: T }</code></td><td>plain mapping over a key union</td></tr>
  <tr><td><code>Exclude&lt;T, U&gt;</code></td><td><code>T extends U ? never : T</code></td><td>distribution plus <code>never</code></td></tr>
  <tr><td><code>Extract&lt;T, U&gt;</code></td><td><code>T extends U ? T : never</code></td><td>the same, branches swapped</td></tr>
  <tr><td><code>Omit&lt;T, K extends keyof any&gt;</code></td><td><code>Pick&lt;T, Exclude&lt;keyof T, K&gt;&gt;</code></td><td>a distributed filter feeding a mapping</td></tr>
  <tr><td><code>Parameters&lt;T&gt;</code></td><td><code>T extends (...args: infer P) =&gt; any ? P : never</code></td><td><code>infer</code> in the parameter list</td></tr>
  <tr><td><code>ReturnType&lt;T&gt;</code></td><td><code>T extends (...args: any) =&gt; infer R ? R : any</code></td><td><code>infer</code> in the return position</td></tr>
  <tr><td><code>Awaited&lt;T&gt;</code></td><td>shown in the previous section</td><td><code>infer</code> plus a self-reference</td></tr>
</table>
<p class="sub">
  <code>keyof any</code> is <code>string | number | symbol</code>, the set
  of every possible key. <code>Parameters</code> and
  <code>ReturnType</code> also constrain <code>T</code> to
  <code>(...args: any) =&gt; any</code>, left out of the table for space.
</p>
<p>
  The constraints are not decoration. Leave <code>extends keyof T</code> off
  <code>Pick</code> and the definition itself stops compiling, because the
  compiler can no longer prove that <code>K</code> is a set of keys or that
  <code>T[P]</code> exists:
</p>
<pre><code>type BadPick&lt;T, K&gt; = { [P in K]: T[P] };

error TS2322: Type 'K' is not assignable to type 'string | number | symbol'.
error TS2536: Type 'P' cannot be used to index type 'T'.</code></pre>
<p>
  With the constraint in place, mistakes move to where the type is used,
  which is where you want them: <code>Pick&lt;User, "phone"&gt;</code> fails
  with TS2344, "Type '"phone"' does not satisfy the constraint 'keyof
  User'", and <code>ReturnType&lt;string&gt;</code> fails the same way
  instead of quietly giving <code>never</code>. <code>Omit</code> is the odd
  one out. Its <code>K</code> is constrained only to <code>keyof any</code>,
  so <code>Omit&lt;User, "phnoe"&gt;</code> compiles and removes nothing. If
  you want typos caught, a stricter version is one line:
  <code>type StrictOmit&lt;T, K extends keyof T&gt; = Omit&lt;T, K&gt;</code>.
</p>
<p>
  Apart from intrinsic string types such as <code>Capitalize</code>, which
  the compiler implements directly, the utilities are ordinary aliases in a
  declaration file you could have written yourself.
</p>

<h3>Costs and limits</h3>
<p>
  These tools are powerful enough to be overused. Four costs come up in
  real code.
</p>
<h4>A conditional return type does not check the body</h4>
<p>
  It is tempting to describe a function's result with a conditional type,
  and from the caller's side it works. Inside the body it does not, because
  <code>T</code> is still a parameter there, so the conditional is deferred,
  and the checker does not narrow <code>T</code> from your
  <code>typeof</code> test:
</p>
<pre><code>function label&lt;T extends string | number&gt;(x: T): T extends string ? "s" : "n" {
  return typeof x === "string" ? "s" : "n";
}

error TS2322: Type '"s"' is not assignable to type 'T extends string ? "s" : "n"'.
error TS2322: Type '"n"' is not assignable to type 'T extends string ? "s" : "n"'.</code></pre>
<p>
  The checker cannot evaluate the conditional without knowing
  <code>T</code>, and narrowing <code>x</code> does not change what
  <code>T</code> is: a caller could pass a value whose type is the whole
  union. The usual fixes are overloads from
  <a href="/typescript/ts-functions">Functions</a>, which state each case and
  check the body once against the general signature, or a single
  <code>as</code> on the return with a comment saying why it is safe:
</p>
<pre><code>function label(x: string): "s";
function label(x: number): "n";
function label(x: string | number): "s" | "n" {
  return typeof x === "string" ? "s" : "n";
}

const a = label("hi");   <span class="c">// "s"</span></code></pre>
<p>
  This is how current TypeScript versions behave; the TypeScript team has
  explored narrowing such returns, so check the release notes of the
  version you use before relying on either behaviour in new code.
</p>
<h4>Readability, hovers and error messages</h4>
<p>
  Editors usually show a derived type by its alias,
  <code>Partial&lt;User&gt;</code>, rather than its expanded shape, and an
  error inside a chain of conditionals can print several lines of nested
  types. Name the intermediate steps, keep each alias small, and comment the
  expanded result of anything a teammate will hover over. Wrapping a type in
  an identity mapping, <code>type Show&lt;T&gt; = { [K in keyof T]: T[K] }</code>,
  is a common way to make the hover show the expansion.
</p>
<h4>Compile time</h4>
<p>
  Distribution multiplies the checker's work by the size of the union,
  which is nothing over a few dozen members. Template literal types over
  several unions multiply the members together, and the checker gives up
  with an error when a union grows too large to represent.
</p>
<h4>Types still say nothing at run time</h4>
<p>
  <code>Readonly</code> did not freeze anything in the first predict, and
  <code>DataOnly</code> does not remove a single method from a real object.
  Data that arrives from a network or a file has to be checked by code, as
  <a href="/typescript/ts-runtime-validation">Runtime validation</a>
  showed. Derived types describe the shape you have already ensured; they do
  not ensure it.
</p>
<p>
  Where this chapter stops: types that recurse properly (walking a nested
  object to make it deeply read-only, or parsing a string type with
  <code>infer</code> inside template literals) are the subject of
  <a href="/typescript/ts-conditional-recursive-types">Conditional and
  recursive types</a>. Variance and the harder corners of inference are in
  <a href="/typescript/ts-advanced-generics">Advanced generics</a>, and
  using all of this to shape a library's public API is
  <a href="/typescript/ts-type-level-programming">Type-level
  programming</a>.
</p>

<h3>Interview questions</h3>
<p>
  Questions on this material usually ask you to write a utility type on a
  whiteboard and then explain one surprising result. These four cover the
  common ones.
</p>

<h4>1. What is a mapped type? Write Partial and Required.</h4>
<p>
  <b>Model answer.</b> "A mapped type is a loop over a union of keys that
  builds an object type: for each <code>K</code> in the union it makes one
  property. Usually the keys are <code>keyof T</code> and the value is built
  from <code>T[K]</code>. <code>Partial</code> is
  <code>{ [K in keyof T]?: T[K] }</code>, and <code>Required</code> is the
  same with <code>-?</code>, which removes optionality. Because the keys come
  from <code>keyof T</code>, the mapping is homomorphic, so any modifiers
  <code>T</code> already had, such as <code>readonly</code>, are copied
  across."
</p>
<p>
  <b>Follow-up: what happens to an optional property typed
  <code>string | undefined</code> under Required?</b> "<code>-?</code>
  makes it required and also strips the <code>undefined</code>, so it
  becomes <code>string</code>. That is the default. With
  <code>exactOptionalPropertyTypes</code> on, missing and undefined are
  separate, so <code>-?</code> removes only the optionality and an
  <code>undefined</code> written in the type stays."
</p>

<h4>2. Why is IsString&lt;string | number&gt; boolean, not false?</h4>
<p>
  <b>Model answer.</b> "Distribution. When a conditional checks a bare type
  parameter and that parameter is filled with a union, the conditional
  runs once per member and the results are joined. So it is
  <code>IsString&lt;string&gt; | IsString&lt;number&gt;</code>, which is
  <code>true | false</code>, which is <code>boolean</code>. It is what makes
  <code>Exclude</code> a one-liner: members that match become
  <code>never</code>, and <code>never</code> disappears from a union. To
  check the union as a whole, I wrap both sides in a tuple:
  <code>[T] extends [string]</code>."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The follow-up is often "write <code>IsNever</code>". The obvious
  <code>T extends never ? true : false</code> returns <code>never</code>
  for <code>never</code>, not <code>true</code>, because <code>never</code>
  is the empty union and distributing over it runs zero times. The working
  version is <code>[T] extends [never] ? true : false</code>. Explaining why
  is worth more than the answer.
</div>
<p>
  <b>Follow-up: why is ToArray&lt;boolean&gt; false[] | true[]?</b>
  "<code>boolean</code> is itself the union <code>true | false</code>, so a
  distributive conditional splits it like any other union. If I want
  <code>boolean[]</code>, I switch distribution off with the tuple form, or
  skip the conditional and write <code>T[]</code> directly."
</p>

<h4>3. Implement ReturnType. What does infer do?</h4>
<p>
  <b>Model answer.</b> "<code>type MyReturnType&lt;T extends (...args: any)
  =&gt; any&gt; = T extends (...args: any) =&gt; infer R ? R : never</code>.
  <code>infer</code> turns the right side of <code>extends</code> into a
  pattern. If <code>T</code> matches, <code>R</code> is bound to whatever is
  in the return position, and I can use it in the true branch. It only
  exists there, since in the false branch nothing matched."
</p>
<p>
  <b>Follow-up: how do you get the resolved type of an async function?</b>
  "<code>Awaited&lt;ReturnType&lt;typeof fn&gt;&gt;</code>.
  <code>ReturnType</code> gives <code>Promise&lt;X&gt;</code> and
  <code>Awaited</code> unwraps it. A hand-written
  <code>T extends Promise&lt;infer V&gt; ? V : T</code> works for one
  layer; <code>Awaited</code> keeps unwrapping by referring to itself and,
  like <code>await</code>, accepts any thenable, not just a
  <code>Promise</code>."
</p>

<h4>4. Write a type that keeps only the non-function properties of T.</h4>
<p>
  <b>Model answer.</b> "A mapped type with key remapping:
  <code>{ [K in keyof T as T[K] extends Function ? never : K]: T[K] }</code>.
  The <code>as</code> clause computes each key's new name, and when it
  produces <code>never</code> the property is dropped. <code>Omit</code>
  cannot do this because it needs the names up front; here the decision
  is made from each value's type. It still iterates <code>keyof T</code>,
  so <code>readonly</code> and optional markers are preserved."
</p>
<p>
  <b>Follow-up: why do renames write Capitalize&lt;string &amp; K&gt;?</b>
  "<code>keyof T</code> can include <code>number</code> and
  <code>symbol</code> keys, for example from an index signature, and
  <code>Capitalize</code> only accepts strings, so the bare
  <code>K</code> fails with TS2344. Intersecting with <code>string</code>
  keeps string keys and turns the others into <code>never</code>, which
  drops them."
</p>

<p><b>How to recognise these questions:</b></p>
<ul>
  <li>"Make every field optional, read-only or nullable" or "a type with the same keys as X": a mapped type over <code>keyof</code>.</li>
  <li>"Remove these members from a union" or "only the string members": a distributive conditional with <code>never</code>.</li>
  <li>"Get the type of what this function returns, takes or resolves to": <code>infer</code> in a function or promise pattern.</li>
  <li>"Add a prefix to every key" or "drop the methods": an <code>as</code> clause, with a template literal or <code>never</code>.</li>
  <li>A result that is a union when you expected one type, or <code>never</code> when you expected <code>false</code>: distribution.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A mapped type is a loop
  over keys; with <code>keyof T</code> it copies <code>T</code>'s
  modifiers, and <code>+</code> or <code>-</code> adjusts them. A
  conditional type is an if over assignability, and on a bare type
  parameter it distributes over unions, which <code>[T]</code> switches
  off. <code>infer</code> reads a part out of a matched pattern. Partial,
  Pick, Exclude and ReturnType are one line each from those three, and
  none of it exists at run time."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Write <code>Partial</code>, <code>Required</code>, <code>Readonly</code> and a <code>Mutable</code> from memory, using <code>?</code>, <code>-?</code>, <code>readonly</code> and <code>-readonly</code>.</li>
    <li>Say which of <code>[K in keyof T]</code>, <code>[K in SomeAlias]</code> and <code>[P in K]</code> with <code>K extends keyof T</code> keep modifiers, and why.</li>
    <li>Trace <code>Exclude&lt;"a" | "b" | null, null&gt;</code> member by member, and say what changes with <code>[T] extends [U]</code>.</li>
    <li>Explain why <code>T extends never ? true : false</code> gives <code>never</code> for <code>never</code>.</li>
    <li>Write a key-remapping type that renames every key to <code>getX</code> and drops methods, and say why it needs <code>string &amp; K</code>.</li>
    <li>Write <code>ReturnType</code>, <code>Parameters</code> and a one-level promise unwrap with <code>infer</code>, and say why <code>Awaited</code> needs to refer to itself.</li>
    <li>Explain why a conditional return type does not type-check the function body, and give two fixes.</li>
  </ul>
</div>`,
};
