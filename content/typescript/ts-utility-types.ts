import type { Chapter } from "../types";

export const tsUtilityTypes: Chapter = {
  id: "ts-utility-types",
  num: "I5",
  title: "Utility types",
  short: "Utility types",
  levels: ["intermediate"],
  prerequisites: [
    "ts-interfaces-aliases",
    "ts-union-intersection",
    "ts-enums-literals",
    "ts-functions",
    "ts-structural-typing",
    "ts-generics",
  ],
  practice: ["ex-tsutil-pick", "ex-tsutil-strict-omit", "ex-tsutil-apply-patch", "ex-tsutil-deep-freeze"],
  ready: true,
  subtitle: "Write a type once, then let the compiler work out every other shape you need from it.",
  body: `<h3>One type, many shapes</h3>
<p>
  Most applications have a handful of central types, and each of them
  appears in several slightly different shapes. Take a user record:
</p>
<pre><code>interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}</code></pre>
<p>
  The sign-up form sends everything except the <code>id</code>, which
  the database creates. The "edit profile" request sends any subset of
  the fields. The API response sends everything except the
  <code>password</code>. A cache hands out users that nobody is supposed
  to modify. That is four more shapes, and the obvious way to get them is
  to write four more interfaces by hand.
</p>
<p>
  Hand-written copies drift. Someone adds <code>avatarUrl</code> to
  <code>User</code>, updates the sign-up type, forgets the response type,
  and the compiler cannot complain: to it, those are unrelated types that
  share some member names. What you meant was "the response is
  <code>User</code> without <code>password</code>", a sentence that
  survives any number of new fields. Utility types let you write that
  sentence instead of the copy.
</p>
<pre><code>type NewUser = Omit&lt;User, "id"&gt;;             <span class="c">// everything but id</span>
type UserPatch = Partial&lt;User&gt;;             <span class="c">// every field optional</span>
type PublicUser = Omit&lt;User, "password"&gt;;   <span class="c">// everything but password</span>
type CachedUser = Readonly&lt;User&gt;;           <span class="c">// no field can be assigned</span></code></pre>
<p>
  A <b>utility type</b> is a generic type that ships with TypeScript and
  computes a new type from the types you pass it. You met generic types
  in the <a href="/typescript/ts-generics">Generics</a> chapter (I4):
  <code>Partial&lt;User&gt;</code> is to types what a function call is
  to values. The utilities are declared in the standard library files
  that come with the compiler (most of them in <code>lib.es5.d.ts</code>),
  so they are available everywhere without an import. And, like every
  type, they are erased when the code is compiled: they cost nothing at
  run time and, more importantly, they <em>do</em> nothing at run time.
  That second fact is behind most of the bugs in this chapter.
</p>

<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="One User interface in the middle with arrows to four derived types: Omit of id for sign-up, Partial for a patch, Omit of password for the response, and Readonly for the cache">
    <g class="rough">
      <rect class="boxy" x="250" y="120" width="180" height="90" rx="8" />
      <rect class="boxg" x="20" y="20" width="200" height="70" rx="8" />
      <rect class="boxg" x="460" y="20" width="200" height="70" rx="8" />
      <rect class="boxg" x="20" y="240" width="200" height="70" rx="8" />
      <rect class="boxg" x="460" y="240" width="200" height="70" rx="8" />
    </g>
    <line class="ln" x1="260" y1="122" x2="200" y2="92" marker-end="url(#arrow)" />
    <line class="ln" x1="420" y1="122" x2="480" y2="92" marker-end="url(#arrow)" />
    <line class="ln" x1="260" y1="208" x2="200" y2="238" marker-end="url(#arrow)" />
    <line class="ln" x1="420" y1="208" x2="480" y2="238" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="150" text-anchor="middle" style="font-size:16px">User</text>
    <text class="sm" x="340" y="172" text-anchor="middle">id, name, email,</text>
    <text class="sm" x="340" y="190" text-anchor="middle">password</text>
    <text class="lbl" x="120" y="48" text-anchor="middle" style="font-size:14px">Omit&lt;User, "id"&gt;</text>
    <text class="sm" x="120" y="72" text-anchor="middle">sign-up body</text>
    <text class="lbl" x="560" y="48" text-anchor="middle" style="font-size:14px">Partial&lt;User&gt;</text>
    <text class="sm" x="560" y="72" text-anchor="middle">edit-profile patch</text>
    <text class="lbl" x="120" y="268" text-anchor="middle" style="font-size:14px">Omit&lt;User, "password"&gt;</text>
    <text class="sm" x="120" y="292" text-anchor="middle">API response</text>
    <text class="lbl" x="560" y="268" text-anchor="middle" style="font-size:14px">Readonly&lt;User&gt;</text>
    <text class="sm" x="560" y="292" text-anchor="middle">shared cache entry</text>
  </svg>
  <figcaption>One declared type, four computed ones. Add a field to <code>User</code> and all four shapes change with it; nothing in the green boxes is written by hand.</figcaption>
</figure>

<p>
  Each section below takes one family of utilities: the task it is for,
  the one-line definition it is built from, and where it misleads you.
  The definitions use mapped types (<code>{ [P in keyof T]: ... }</code>)
  and conditional types (<code>T extends U ? X : Y</code>). Read them
  here as "for every key of T" and "if T fits U"; the mechanics are the
  subject of the next chapter,
  <a href="/typescript/ts-mapped-conditional">Mapped and conditional
  types</a> (I6).
</p>

<h3>Partial and Required</h3>
<p>
  <code>Partial&lt;T&gt;</code> makes every property of <code>T</code>
  optional. Its definition in the standard library is one line, "for
  every key P of T, an optional property P holding T[P]":
</p>
<pre><code>type Partial&lt;T&gt; = { [P in keyof T]?: T[P] };

type UserPatch = Partial&lt;User&gt;;
<span class="c">// { id?: string; name?: string; email?: string; password?: string }</span></code></pre>
<p>
  The task it was made for is the update: a PATCH request, a form that
  edits some fields, a <code>setState</code> that merges. The caller
  sends only what changed, and the function merges it over what it has.
</p>
<pre><code>function update(user: User, patch: Partial&lt;User&gt;): User {
  return { ...user, ...patch };
}

update(ana, { name: "Ana Rao" });      <span class="c">// fine</span>
update(ana, { nmae: "Ana Rao" });      <span class="c">// error</span>

error TS2353: Object literal may only specify known properties, and 'nmae'
does not exist in type 'Partial&lt;User&gt;'.</code></pre>
<p>
  The typo is still caught. A type with only optional members is a
  <em>weak type</em>, and the
  <a href="/typescript/ts-structural-typing">structural typing</a>
  chapter (I1) showed the two checks that protect one: the excess
  property check, and the rule that a value must share at least one
  property with it.
</p>

<h4>Optional is not the same as "may be undefined"</h4>
<p>
  Under the default settings, an optional property accepts a missing key
  <em>and</em> an explicit <code>undefined</code>. The compiler, though,
  reasons about spreading as if optional meant only "missing". Put those
  together with a form that sends empty fields as <code>undefined</code>:
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface User { id: string; name: string; email: string }

function update(user: User, patch: Partial&lt;User&gt;): User {
  return { ...user, ...patch };
}

const ana: User = { id: "u1", name: "Ana", email: "ana@x.dev" };
const form = { name: "Ana Rao", email: undefined };  <span class="c">// email left blank</span>

const next = update(ana, form);
console.log(next.name, typeof next.email, Object.keys(next).length);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Ana Rao string 3</code></li>
    <li data-choice="b"><code>Ana Rao undefined 3</code></li>
    <li data-choice="c"><code>Ana Rao string 2</code></li>
    <li data-choice="d"><code>TypeError: email is required</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Spread copies every own property, and <code>form</code> really has
      an <code>email</code> key whose value is <code>undefined</code>, so
      it overwrites the old address. The key count stays 3. The compiler
      accepted <code>form</code> as a <code>Partial&lt;User&gt;</code>
      and typed the result of the spread as <code>User</code>, so
      <code>next.email.length</code> would compile and then throw.
    </p>
  </div>
</div>
<p>
  Two fixes, one in the types and one in the code. The compiler option
  <code>exactOptionalPropertyTypes</code> (not part of
  <code>strict</code>) makes <code>?</code> mean "may be missing" only,
  so the same call is rejected:
</p>
<pre><code>error TS2379: Argument of type '{ name: string; email: undefined; }' is not
assignable to parameter of type 'Partial&lt;User&gt;' with
'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types
of the target's properties.
  Types of property 'email' are incompatible.
    Type 'undefined' is not assignable to type 'string'.</code></pre>
<p>
  The code fix is to merge with a loop that skips <code>undefined</code>
  values instead of a blind spread, which is the "partial update"
  exercise. Real update helpers usually need it anyway, because data
  from forms and JSON does not know about compiler options.
</p>

<h4>Partial is shallow</h4>
<p>
  "Every property optional" means every <em>top-level</em> property.
  The type of each property is copied as it is, so a nested object is
  still all or nothing:
</p>
<pre><code>interface Profile { name: string; address: { city: string; zip: string } }

const p: Partial&lt;Profile&gt; = { address: { city: "Pune" } };

error TS2741: Property 'zip' is missing in type '{ city: string; }' but
required in type '{ city: string; zip: string; }'.</code></pre>
<p>
  That is usually right, because a spread merge is shallow too:
  <code>{ ...profile, ...patch }</code> replaces the whole
  <code>address</code>, so a type that demands a complete address tells
  the truth. A deep partial is easy to write with the next chapter's
  tools, but pair it only with a deep merge at run time.
</p>

<h4>Required: the reverse</h4>
<p>
  <code>Required&lt;T&gt;</code> removes every <code>?</code>. Its
  definition uses a minus sign on the modifier, <code>-?</code>, which
  means "take the question mark away". It also drops the
  <code>undefined</code> that the question mark had added:
</p>
<pre><code>type Required&lt;T&gt; = { [P in keyof T]-?: T[P] };

interface Options { retries?: number; timeoutMs?: number; verbose?: boolean }
type ResolvedOptions = Required&lt;Options&gt;;
<span class="c">// { retries: number; timeoutMs: number; verbose: boolean }</span></code></pre>
<p>
  Its natural home is the inside of a function that takes options.
  Callers pass <code>Options</code>; the function fills in defaults once
  and from then on works with <code>ResolvedOptions</code>, so every
  later read of <code>opts.retries</code> is a <code>number</code> with
  no <code>?? 3</code> scattered around. The type is honest only if the
  defaulting step really fills every key.
</p>

<h3>Readonly: one level deep, compile time only</h3>
<p>
  <code>Readonly&lt;T&gt;</code> adds the <code>readonly</code>
  modifier from the <a href="/typescript/ts-interfaces-aliases">interfaces
  chapter</a> (B4) to every property at once:
</p>
<pre><code>type Readonly&lt;T&gt; = { readonly [P in keyof T]: T[P] };

function render(user: Readonly&lt;User&gt;) {
  user.name = "x";
}

error TS2540: Cannot assign to 'name' because it is a read-only property.</code></pre>
<p>
  Use it on parameters, to promise callers a function will not modify
  what they pass, and on values handed out from a shared cache or store,
  where a stray write would change what everyone else sees. For arrays the matching type is
  <code>readonly T[]</code> (also spelled
  <code>ReadonlyArray&lt;T&gt;</code>), which removes
  <code>push</code>, <code>sort</code> and the other mutating methods
  from the type.
</p>
<p>
  Two limits come straight from the definition. It is <b>shallow</b>:
  only the top-level properties get the modifier, and the type of each is
  copied unchanged. And it is a <b>view</b>, not a property of the
  object: it restricts what code holding <em>this type</em> may write,
  while any other reference to the same object can still write freely.
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface Settings { theme: string; limits: { upload: number } }

const settings: Settings = { theme: "dark", limits: { upload: 10 } };
const view: Readonly&lt;Settings&gt; = settings;

view.limits.upload = 99;     <span class="c">// compiles</span>
settings.theme = "light";    <span class="c">// compiles</span>

console.log(view.theme, view.limits.upload);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>dark 10</code></li>
    <li data-choice="b"><code>dark 99</code></li>
    <li data-choice="c"><code>light 99</code></li>
    <li data-choice="d"><code>TypeError: Cannot assign to read only property</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>view</code> and <code>settings</code> are the same object.
      Writing through <code>settings</code> is allowed because its type
      has no <code>readonly</code>, and writing to
      <code>view.limits.upload</code> is allowed because
      <code>Readonly</code> only marked <code>limits</code> itself, not
      what is inside it. Nothing about <code>readonly</code> exists at run
      time, so nothing throws.
    </p>
  </div>
</div>
<p>
  As I1 showed, <code>readonly</code> does not affect assignability
  either, so a <code>Readonly&lt;User&gt;</code> can be assigned to a
  plain <code>User</code> variable without a cast and mutated through
  it. <code>Readonly</code> keeps honest code honest; it does not stop
  determined code.
</p>
<p>
  When you need the guarantee at run time, JavaScript has
  <code>Object.freeze</code>, and TypeScript types its result as
  <code>Readonly&lt;T&gt;</code>. In strict code, which includes every
  module, a write to a frozen property throws a <code>TypeError</code>.
  But <code>freeze</code> is shallow in exactly the same way: nested
  objects stay writable unless you freeze them too, which is the
  "deep freeze" exercise. <code>as const</code> from B2 is the
  compile-time deep version for literals you write in code: it marks
  every level readonly and keeps literal types, but it freezes nothing.
</p>

<h3>Pick and Omit</h3>
<p>
  These two choose members by name. <code>Pick&lt;T, K&gt;</code> keeps
  the keys you list; <code>Omit&lt;T, K&gt;</code> keeps all the keys
  you do not list.
</p>
<pre><code>type UserCard = Pick&lt;User, "id" | "name"&gt;;     <span class="c">// { id: string; name: string }</span>
type NewUser = Omit&lt;User, "id"&gt;;             <span class="c">// { name; email; password }</span></code></pre>
<p>
  Their definitions differ in one small place, and that place matters
  more than anything else in this section:
</p>
<pre><code>type Pick&lt;T, K extends keyof T&gt; = { [P in K]: T[P] };
type Omit&lt;T, K extends keyof any&gt; = Pick&lt;T, Exclude&lt;keyof T, K&gt;&gt;;</code></pre>
<p>
  <code>Pick</code> constrains <code>K</code> to <code>keyof T</code>,
  the constraint syntax from I4, so every name you pick must be a real
  key of <code>T</code>. <code>Omit</code> constrains <code>K</code> only
  to <code>keyof any</code>, which is <code>string | number |
  symbol</code>: any key at all, whether <code>T</code> has it or not.
  So a typo in <code>Pick</code> is an error, and the same typo in
  <code>Omit</code> is silently accepted:
</p>
<pre><code>type A = Pick&lt;User, "id" | "nmae"&gt;;

error TS2344: Type '"id" | "nmae"' does not satisfy the constraint 'keyof User'.
  Type '"nmae"' is not assignable to type 'keyof User'.

type PublicUser = Omit&lt;User, "passwrod"&gt;;   <span class="c">// no error at all</span>
<span class="c">// PublicUser still has password: string</span></code></pre>
<p>
  The loose constraint was a deliberate choice when <code>Omit</code>
  joined the standard library: it lets one helper strip a key from types
  that may or may not have it, including generic ones. The price is that
  a type meant to hide a password can quietly keep it. If you never need
  the loose version, define a strict one once and use it everywhere:
</p>
<pre><code>type StrictOmit&lt;T, K extends keyof T&gt; = Omit&lt;T, K&gt;;

type PublicUser = StrictOmit&lt;User, "passwrod"&gt;;

error TS2344: Type '"passwrod"' does not satisfy the constraint 'keyof User'.</code></pre>

<h4>Types do not remove properties</h4>
<p>
  Even a correctly spelled <code>Omit</code> is a statement about what
  code may <em>read</em>. It does not touch the object. Structural
  typing (I1) says a value with extra members still fits a type, so a
  full <code>User</code> fits <code>Omit&lt;User, "password"&gt;</code>
  perfectly well, password and all:
</p>
<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface User { id: string; name: string; password: string }

function toPublic(user: User): Omit&lt;User, "password"&gt; {
  return user;   <span class="c">// compiles: a User has at least these members</span>
}

const ana: User = { id: "u1", name: "Ana", password: "hunter2" };
console.log(JSON.stringify(toPublic(ana)));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>{"id":"u1","name":"Ana","password":"hunter2"}</code></li>
    <li data-choice="b"><code>{"id":"u1","name":"Ana"}</code></li>
    <li data-choice="c"><code>{"id":"u1","name":"Ana","password":null}</code></li>
    <li data-choice="d"><code>TypeError: password is not allowed</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The return type changes what callers are allowed to read, not what
      the object contains. <code>toPublic</code> returns the very same
      object, and <code>JSON.stringify</code> serialises every own
      enumerable property it finds, including <code>password</code>.
    </p>
  </div>
</div>
<p>
  The fix is to build a new object that really lacks the key. Rest
  destructuring is the shortest way, and its inferred type is exactly the
  <code>Omit</code> you wanted:
</p>
<div class="try">
  <pre><code>const ana = { id: "u1", name: "Ana", email: "ana@x.dev", password: "hunter2" };

<span class="c">// omit: name what to drop, keep the rest</span>
const { password, ...publicUser } = ana;
console.log(JSON.stringify(publicUser));

<span class="c">// pick: name what to keep, build a fresh object</span>
const card = { id: ana.id, name: ana.name };
console.log(JSON.stringify(card));

<span class="c">// the original is untouched</span>
console.log(Object.keys(ana).length);</code></pre>
</div>
<p class="sub">
  Add a new field such as <code>resetToken: "abc"</code> to
  <code>ana</code> and run it again. The omit version now leaks the
  token; the pick version does not. That is the next point.
</p>

<h4>Allow-list or deny-list</h4>
<p>
  Pick and Omit answer the same question from opposite ends, and they
  age differently. <code>Omit&lt;User, "password"&gt;</code> is a
  <b>deny-list</b>: every field added to <code>User</code> later flows
  into the public type automatically, including the next secret.
  <code>Pick&lt;User, "id" | "name" | "email"&gt;</code> is an
  <b>allow-list</b>: a new field stays out until someone adds it on
  purpose. For data that crosses a trust boundary, such as an API
  response, a log line or anything sent to a browser, prefer the
  allow-list in both the type and the code that builds the object. For
  internal shapes, such as "a user before the database gave it an id",
  <code>Omit</code> is shorter and the automatic growth is what you want.
</p>

<h4>Omit on a union loses the variants</h4>
<p>
  One more trap, and a confusing one the first time. Discriminated
  unions from B5 look like a single type, but <code>keyof</code> of a
  union gives only the keys <em>every</em> member has, because those are
  the only keys you can safely read before narrowing. <code>Omit</code>
  is built on <code>keyof T</code>, so it flattens the union:
</p>
<pre><code>type Shape =
  | { kind: "circle"; r: number; id: string }
  | { kind: "square"; side: number; id: string };

type Draft = Omit&lt;Shape, "id"&gt;;     <span class="c">// { kind: "circle" | "square" }</span>

function area(s: Draft) {
  if (s.kind === "circle") return s.r;
}

error TS2339: Property 'r' does not exist on type 'Draft'.</code></pre>
<p>
  <code>r</code> and <code>side</code> were not shared, so they are gone,
  and the narrowing on <code>kind</code> has nothing left to narrow to.
  The standard fix is a version that applies <code>Omit</code> to each
  member separately and unions the results:
</p>
<pre><code>type DistributiveOmit&lt;T, K extends PropertyKey&gt; =
  T extends unknown ? Omit&lt;T, K&gt; : never;

type Draft = DistributiveOmit&lt;Shape, "id"&gt;;
<span class="c">// Omit&lt;circle member, "id"&gt; | Omit&lt;square member, "id"&gt;: narrowing works again</span></code></pre>
<p>
  Copy it as a tool for now; why <code>T extends unknown ? ... :
  never</code> runs once per member is a topic of I6.
  <code>PropertyKey</code> is a built-in alias for <code>string | number
  | symbol</code>. <code>Pick</code> flattens a union in the same way.
</p>

<h3>Record, revisited</h3>
<p>
  <code>Record&lt;K, V&gt;</code> was introduced in B4 as the type
  form of an index signature. Its definition explains both of its uses:
</p>
<pre><code>type Record&lt;K extends keyof any, T&gt; = { [P in K]: T };</code></pre>
<p>
  With <code>K = string</code> there is one mapping for every string,
  which is the dictionary <code>{ [key: string]: T }</code>. With
  <code>K</code> a union of literals there is one required property per
  member, which is the exhaustive lookup table: add a member to the union
  and every table keyed by it fails to compile until it has the new row.
</p>
<p>
  Combining it with the utilities above gives two more shapes you will
  reach for often:
</p>
<pre><code>type Plan = "free" | "pro" | "team";

const limits: Record&lt;Plan, number&gt; = { free: 1, pro: 10, team: 50 };     <span class="c">// every plan, required</span>
const overrides: Partial&lt;Record&lt;Plan, number&gt;&gt; = { team: 80 };        <span class="c">// some plans, sparse</span>
const labels: Record&lt;keyof User, string&gt; = {                          <span class="c">// one label per field</span>
  id: "ID", name: "Name", email: "Email", password: "Password",
};</code></pre>
<p>
  The label table is checked against <code>User</code> itself, so a new
  field makes it incomplete and the compiler says so. B4's warning still
  holds for <code>Record&lt;string, V&gt;</code>: the type claims every
  key exists, and a <code>Map</code> is usually safer when keys come
  from users.
</p>

<h3>Filtering unions: Exclude, Extract and NonNullable</h3>
<p>
  The utilities so far work on the <b>properties of an object type</b>.
  The next three work on the <b>members of a union</b>, which is a
  different axis entirely, and mixing the two up is the most common
  mistake with them.
</p>
<pre><code>type Exclude&lt;T, U&gt; = T extends U ? never : T;   <span class="c">// drop members that fit U</span>
type Extract&lt;T, U&gt; = T extends U ? T : never;   <span class="c">// keep members that fit U</span>
type NonNullable&lt;T&gt; = T &amp; {};                    <span class="c">// drop null and undefined</span></code></pre>
<p>
  The conditional type in the first two is applied to each member of
  <code>T</code> separately, the same per-member behaviour the
  <code>DistributiveOmit</code> above relied on. Each member either
  survives as itself or becomes <code>never</code>, and
  <code>never</code> disappears from a union, because it is the type with
  no values: adding no values to a set changes nothing.
  <code>NonNullable</code> works differently: intersecting with
  <code>{}</code>, the type of "any value except <code>null</code> and
  <code>undefined</code>", keeps the members that are not null-ish.
</p>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Left: Omit removes the password row from the User object type. Right: Exclude removes the scroll member from the union click or keydown or scroll.">
    <g class="rough">
      <rect class="box" x="20" y="40" width="190" height="200" rx="8" />
      <rect class="boxg" x="250" y="40" width="80" height="150" rx="8" />
      <rect class="box" x="380" y="60" width="90" height="40" rx="8" />
      <rect class="box" x="380" y="120" width="90" height="40" rx="8" />
      <rect class="boxr" x="380" y="180" width="90" height="40" rx="8" />
      <rect class="boxg" x="550" y="60" width="110" height="40" rx="8" />
      <rect class="boxg" x="550" y="120" width="110" height="40" rx="8" />
    </g>
    <text class="lbl" x="115" y="30" text-anchor="middle" style="font-size:14px">Omit: properties of one object</text>
    <text class="sm" x="40" y="75">id: string</text>
    <text class="sm" x="40" y="115">name: string</text>
    <text class="sm" x="40" y="155">email: string</text>
    <text class="sm" x="40" y="195">password: string</text>
    <line class="lnr" x1="36" y1="191" x2="170" y2="191" />
    <line class="ln" x1="210" y1="115" x2="246" y2="115" marker-end="url(#arrow)" />
    <text class="sm" x="290" y="85" text-anchor="middle">id</text>
    <text class="sm" x="290" y="115" text-anchor="middle">name</text>
    <text class="sm" x="290" y="145" text-anchor="middle">email</text>
    <text class="sm" x="115" y="265" text-anchor="middle">one object type in, one object type out</text>
    <text class="lbl" x="520" y="30" text-anchor="middle" style="font-size:14px">Exclude: members of a union</text>
    <text class="sm" x="425" y="85" text-anchor="middle">"click"</text>
    <text class="sm" x="425" y="145" text-anchor="middle">"keydown"</text>
    <text class="sm" x="425" y="205" text-anchor="middle">"scroll"</text>
    <line class="ln" x1="470" y1="80" x2="546" y2="80" marker-end="url(#arrow)" />
    <line class="ln" x1="470" y1="140" x2="546" y2="140" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="470" y1="200" x2="546" y2="200" />
    <text class="sm" x="605" y="85" text-anchor="middle">"click"</text>
    <text class="sm" x="605" y="145" text-anchor="middle">"keydown"</text>
    <text class="sm" x="608" y="205" text-anchor="middle">never (gone)</text>
    <text class="sm" x="520" y="265" text-anchor="middle">each member tested on its own</text>
  </svg>
  <figcaption>Two different axes. <code>Omit</code> removes a row from inside one object type. <code>Exclude</code> tests every member of a union against <code>U</code> and drops the ones that fit, here <code>Exclude&lt;Ev, "scroll"&gt;</code>.</figcaption>
</figure>

<h4>Dry run: Exclude, one member at a time</h4>
<p>
  Work out <code>Exclude&lt;"a" | "b" | 1 | null, string | null&gt;</code>
  by hand. <code>T</code> has four members; each is tested against
  <code>U = string | null</code> on its own.
</p>
<table>
  <tr><th>Member of T</th><th>Does it fit <code>string | null</code>?</th><th><code>T extends U ? never : T</code></th><th>Contributes</th></tr>
  <tr><td><code>"a"</code></td><td>yes, a string literal is a string</td><td><code>never</code></td><td>nothing</td></tr>
  <tr><td><code>"b"</code></td><td>yes</td><td><code>never</code></td><td>nothing</td></tr>
  <tr><td><code>1</code></td><td>no, a number fits neither member of U</td><td><code>1</code></td><td><code>1</code></td></tr>
  <tr><td><code>null</code></td><td>yes, null is in U</td><td><code>never</code></td><td>nothing</td></tr>
  <tr><td colspan="3">Union of the results: <code>never | never | 1 | never</code></td><td><code>1</code></td></tr>
</table>
<p class="sub">
  <code>Extract</code> with the same arguments flips the last two columns
  and gives <code>"a" | "b" | null</code>. The test is "fits", not "is
  equal to": <code>Exclude&lt;"a" | "b", string&gt;</code> is
  <code>never</code>, because both members fit <code>string</code>.
</p>

<p>
  Three tasks cover most uses. Removing an option from a set of
  literals:
</p>
<pre><code>type Role = "guest" | "member" | "admin";
type InvitableRole = Exclude&lt;Role, "admin"&gt;;     <span class="c">// "guest" | "member"</span></code></pre>
<p>
  Picking variants out of a discriminated union by the shape of their tag.
  This is where <code>Extract</code> shines, because <code>U</code> can be
  an object type that describes the variant you want:
</p>
<pre><code>type AppEvent =
  | { type: "click"; x: number; y: number }
  | { type: "key"; key: string }
  | { type: "scroll"; offset: number };

type ClickEvent = Extract&lt;AppEvent, { type: "click" }&gt;;
<span class="c">// { type: "click"; x: number; y: number }</span>

function onClick(e: ClickEvent) { console.log(e.x, e.y); }</code></pre>
<p>
  And removing <code>null</code> and <code>undefined</code> after you have
  checked for them, or from a type you did not write:
</p>
<pre><code>type MaybeName = string | null | undefined;
type Name = NonNullable&lt;MaybeName&gt;;              <span class="c">// string</span></code></pre>

<h4>Exclude does not remove properties</h4>
<p>
  Because the axes differ, the wrong utility is not an error, it is a
  silent no-op. <code>Exclude&lt;User, "password"&gt;</code> asks "is the
  single member <code>User</code> assignable to <code>"password"</code>?"
  It is not, so <code>User</code> survives unchanged, password included.
  Like <code>Omit</code>, <code>Exclude</code> does not check that
  <code>U</code> has anything to do with <code>T</code>, so a typo in
  <code>Exclude&lt;Role, "admn"&gt;</code> also removes nothing and
  reports nothing. When that would matter, hover the result in your
  editor to confirm what is left.
</p>
<p>
  <code>Exclude</code> does combine naturally with <code>keyof</code>,
  because <code>keyof User</code> <em>is</em> a union of literal names.
  <code>Exclude&lt;keyof User, "password"&gt;</code> is
  <code>"id" | "name" | "email"</code>, and passing that to
  <code>Pick</code> is exactly how <code>Omit</code> is defined.
</p>

<h3>Types from functions and classes</h3>
<p>
  The next group reads types out of things that already exist in your
  code: a function's parameters and result, a class's constructor and
  instances, a promise's eventual value. Their definitions use
  <code>infer</code>, which is how a conditional type captures a part of
  a type into a new name. I6 introduces it; here you only need what each
  utility returns.
</p>
<pre><code>type ReturnType&lt;T extends (...args: any) =&gt; any&gt; =
  T extends (...args: any) =&gt; infer R ? R : any;</code></pre>

<h4>ReturnType and Parameters need typeof</h4>
<p>
  These utilities take a function <em>type</em>. The most common first
  attempt passes the function itself:
</p>
<pre><code>function add(a: number, b: number) { return a + b; }

type Sum = ReturnType&lt;add&gt;;

error TS2749: 'add' refers to a value, but is being used as a type here.
Did you mean 'typeof add'?</code></pre>
<p>
  <code>add</code> is a value. The type query <code>typeof</code> from B6
  turns it into its type, and the compiler's suggestion is exactly
  right:
</p>
<pre><code>type Sum = ReturnType&lt;typeof add&gt;;     <span class="c">// number</span>
type AddArgs = Parameters&lt;typeof add&gt;;  <span class="c">// [a: number, b: number]</span></code></pre>
<p>
  <code>Parameters</code> gives a tuple. The labels <code>a</code> and
  <code>b</code> are documentation for editors; the tuple is still just
  two numbers, and you can take one element with an indexed access, such
  as <code>Parameters&lt;typeof add&gt;[0]</code>. The real use is
  wrapping. When you wrap a function you did not write, these two keep
  your wrapper's signature tied to the original, so a new parameter in
  the library becomes a new parameter in your wrapper without you typing
  it:
</p>
<div class="try" data-lang="ts">
  <pre><code>function priceWithTax(amount: number, rate: number, round = true) {
  const total = amount * (1 + rate);
  return round ? Math.round(total * 100) / 100 : total;
}

type PriceArgs = Parameters&lt;typeof priceWithTax&gt;;
<span class="c">// [amount: number, rate: number, round?: boolean]</span>

const calls: PriceArgs[] = [];

function logged(...args: PriceArgs): ReturnType&lt;typeof priceWithTax&gt; {
  calls.push(args);
  return priceWithTax(...args);
}

console.log(logged(100, 0.18));
console.log(logged(50, 0.05, false));
console.log(calls.length, JSON.stringify(calls));</code></pre>
</div>
<p class="sub">
  The types disappear when this runs; what is left is a rest parameter
  and a spread. In your editor, try <code>logged(100)</code>: it fails with
  TS2554, "Expected 2-3 arguments, but got 1", the same rule
  <code>priceWithTax</code> itself enforces.
</p>
<p>
  Two edge cases. For an overloaded function (B3), these utilities see
  only the <b>last</b> overload signature, so for a <code>parse</code> declared as
  string-to-number and then number-to-string, <code>ReturnType</code>
  gives <code>string</code>. And for a generic function such as
  <code>function identity&lt;T&gt;(x: T) { return x; }</code>, there is no
  specific <code>T</code> to plug in, so
  <code>ReturnType&lt;typeof identity&gt;</code> is
  <code>unknown</code>. In both cases, write the type you mean by hand.
</p>

<h4>Awaited: the value inside the promise</h4>
<p>
  An <code>async</code> function's return type is a promise, so
  <code>ReturnType</code> alone gives you the box, not what is in it.
  <code>Awaited&lt;T&gt;</code> models what <code>await</code> does to a
  value, including unwrapping nested promises:
</p>
<pre><code>async function loadUser(id: string) {
  return { id, name: "Ana" };
}

type Loaded = ReturnType&lt;typeof loadUser&gt;;            <span class="c">// Promise&lt;{ id: string; name: string }&gt;</span>
type LoadedUser = Awaited&lt;ReturnType&lt;typeof loadUser&gt;&gt;; <span class="c">// { id: string; name: string }</span>

type A = Awaited&lt;Promise&lt;Promise&lt;number&gt;&gt;&gt;;  <span class="c">// number, as await would give</span>
type B = Awaited&lt;number&gt;;                    <span class="c">// number: a non-promise passes through</span></code></pre>
<p>
  <code>Awaited&lt;ReturnType&lt;typeof fn&gt;&gt;</code> is the standard way
  to name "whatever this loader resolves to"; I10 on async code comes
  back to it.
</p>

<h4>Classes: ConstructorParameters and InstanceType</h4>
<p>
  A class name is a value (the constructor) and a type (the instance), as
  B7 explained, so for a class you can usually just write the name.
  <code>InstanceType</code> and <code>ConstructorParameters</code> matter
  when you only have the <em>constructor as a value</em>, for example a
  registry of classes or a factory that receives one:
</p>
<pre><code>class Cache {
  constructor(public size: number, name?: string) {}
}
class Queue { items: string[] = []; }

type CacheArgs = ConstructorParameters&lt;typeof Cache&gt;;   <span class="c">// [size: number, name?: string]</span>
type CacheItem = InstanceType&lt;typeof Cache&gt;;             <span class="c">// Cache</span>

const stores = { cache: Cache, queue: Queue };
type Stores = { [K in keyof typeof stores]: InstanceType&lt;(typeof stores)[K]&gt; };</code></pre>
<p>
  The last line, "for each key of the registry, the instance type of the
  class stored there", is a mapped type previewing I6; only
  <code>InstanceType</code> is new here.
</p>

<h3>String helpers</h3>
<p>
  B6 introduced the four string helpers, <code>Uppercase</code>,
  <code>Lowercase</code>, <code>Capitalize</code> and
  <code>Uncapitalize</code>, together with template literal types. Two
  facts complete the picture. First, they are <b>intrinsic</b>: the
  standard library declares them as <code>type Uppercase&lt;S extends
  string&gt; = intrinsic</code>, meaning the compiler implements them
  itself rather than in TypeScript code. Second, they only change
  literal types. Applied to a union they work member by member; applied
  to plain <code>string</code> they cannot know the text, so the result
  stays the unresolved type <code>Uppercase&lt;string&gt;</code>, a
  string the compiler knows nothing more about than that it should be
  upper case.
</p>
<pre><code>type Ev = "click" | "keydown";

type Upper = Uppercase&lt;Ev&gt;;                          <span class="c">// "CLICK" | "KEYDOWN"</span>
type Handler = &#96;on&#36;{Capitalize&lt;Ev&gt;}&#96;;               <span class="c">// "onClick" | "onKeydown"</span>
type EnvKey = &#96;APP_&#36;{Uppercase&lt;keyof Options&gt;}&#96;;    <span class="c">// "APP_RETRIES" | "APP_TIMEOUTMS" | "APP_VERBOSE"</span></code></pre>
<p>
  The helpers do not run: code that needs the upper-case string still
  calls <code>toUpperCase()</code>. Their main use, renaming keys, needs
  mapped types, so they return in I6.
</p>

<h3>One source of truth</h3>
<p>
  Every utility so far takes a type and returns a type. The other half of
  the skill is choosing <em>which</em> thing you write by hand and which
  you derive, so that each fact in your program is stated once. The
  tools for reaching into existing code were all introduced in B6:
  <code>typeof value</code> for the type of a variable,
  <code>T["key"]</code> for the type of one property,
  <code>T[number]</code> for an element, and <code>keyof T</code> for the
  names. This section is about using them on purpose.
</p>

<h4>When the value is the authority</h4>
<p>
  Some facts live most naturally in a runtime value, because code needs
  them while running: a table of routes, a list of supported locales, the
  defaults of an options object. Write the value, and compute the types:
</p>
<pre><code>const DEFAULTS = { retries: 3, timeoutMs: 5000, verbose: false };

type ResolvedOptions = typeof DEFAULTS;          <span class="c">// { retries: number; timeoutMs: number; verbose: boolean }</span>
type Options = Partial&lt;typeof DEFAULTS&gt;;        <span class="c">// what callers may pass</span>

const ROUTES = { home: "/", user: "/users/:id", settings: "/settings" } as const;

type RouteName = keyof typeof ROUTES;                  <span class="c">// "home" | "user" | "settings"</span>
type RoutePath = (typeof ROUTES)[keyof typeof ROUTES]; <span class="c">// "/" | "/users/:id" | "/settings"</span></code></pre>
<p>
  Add a key to <code>DEFAULTS</code> and both option types grow; add a
  route and every <code>switch</code> over <code>RouteName</code> with an
  exhaustiveness check (B5) fails until it handles the new one. Note the
  difference <code>as const</code> makes: without it the paths widen to
  <code>string</code>, which is fine for <code>DEFAULTS</code> (you want
  <code>number</code>, not <code>3</code>) and useless for
  <code>RoutePath</code>.
</p>

<h4>When a type is the authority</h4>
<p>
  Other facts are contracts: the shape of a database row, the body an API
  promises. Declare those as named interfaces and derive downwards.
  Indexed access reaches into them without restating anything:
</p>
<pre><code>interface Order {
  id: string;
  status: "pending" | "paid" | "shipped";
  customer: { id: string; address?: { city: string; zip: string } };
  lines: { sku: string; qty: number }[];
}

type OrderStatus = Order["status"];                      <span class="c">// "pending" | "paid" | "shipped"</span>
type OrderLine = Order["lines"][number];                 <span class="c">// { sku: string; qty: number }</span>
type Address = NonNullable&lt;Order["customer"]["address"]&gt;; <span class="c">// { city: string; zip: string }</span></code></pre>
<p>
  The <code>NonNullable</code> on the last line is not decoration.
  Reading an optional property through indexed access includes the
  <code>undefined</code> that the <code>?</code> adds, so without it
  <code>Address</code> would be <code>{ city; zip } | undefined</code>,
  and indexing further, as in <code>["city"]</code>, would be an error.
</p>

<h4>When a function is the authority</h4>
<p>
  A third case: the shape is whatever some function happens to build,
  such as a store created by a library helper, or a third-party function
  whose result type is not exported. <code>ReturnType</code> and
  <code>Awaited</code> name it without retyping:
</p>
<pre><code>function createStore() {
  return { items: [] as string[], add(item: string) { <span class="c">/* ... */</span> } };
}
type Store = ReturnType&lt;typeof createStore&gt;;</code></pre>

<h4>Which way should it flow?</h4>
<p>
  Deriving is not automatically better. A derived type changes whenever
  its source does, which is a feature only when the change
  <em>should</em> propagate. Derive <code>PublicUser</code> from the
  database row with <code>Omit</code>, and an internal bookkeeping
  column silently joins your public API. Infer an exported function's
  return type from its body, and a refactor silently changes the
  contract callers depend on.
</p>
<p>
  A rule of thumb that holds up well: <b>derive inside a boundary,
  declare at a boundary</b>. Within a module, let shapes flow from one
  source. Where a type is a promise to someone else (an API response, a
  library's public signature, a message format), write it down and let
  the compiler check the implementation against it. The schemas of I3,
  with <code>z.infer</code>, are the derived side taken to its end; the
  same rule tells you where a schema belongs.
</p>

<h3>When composing utilities hurts</h3>
<p>
  Utilities nest, and nesting is where they stop paying for themselves.
  A classic and useful composition is the "patch with required id",
  where the id says which record to change and everything else is
  optional:
</p>
<pre><code>type UserUpdate = Pick&lt;User, "id"&gt; &amp; Partial&lt;Omit&lt;User, "id"&gt;&gt;;</code></pre>
<p>
  Read it inside out: everything except <code>id</code>, made optional,
  intersected with just <code>id</code>, required. Here is how the
  compiler builds it, step by step:
</p>
<table>
  <tr><th>Step</th><th>Expression</th><th>Result</th></tr>
  <tr><td>1</td><td><code>Omit&lt;User, "id"&gt;</code></td><td><code>{ name; email; password }</code>, all required</td></tr>
  <tr><td>2</td><td><code>Partial&lt;step 1&gt;</code></td><td><code>{ name?; email?; password? }</code></td></tr>
  <tr><td>3</td><td><code>Pick&lt;User, "id"&gt;</code></td><td><code>{ id: string }</code></td></tr>
  <tr><td>4</td><td><code>step 3 &amp; step 2</code></td><td><code>{ id: string; name?; email?; password? }</code></td></tr>
</table>
<p>
  One level of this is fine. Four levels is not.
  <code>Readonly&lt;Partial&lt;Pick&lt;Omit&lt;Order, "id"&gt;, "status" |
  "lines"&gt;&gt;&gt;</code> is correct and almost impossible to review:
  the reader has to evaluate it in their head, and so does every later
  maintainer. The compiler's own output does not always help either.
  Hovers and error messages often show the alias as written, such as
  <code>Pick&lt;User, "id"&gt; &amp; Partial&lt;Omit&lt;User,
  "id"&gt;&gt;</code>, instead of the flat list of properties you wanted
  to see, so an error about a missing member names a type you then have
  to expand by hand:
</p>
<pre><code>const u: UserUpdate = { name: "Ana" };

error TS2322: Type '{ name: string; }' is not assignable to type 'UserUpdate'.
  Property 'id' is missing in type '{ name: string; }' but required in type
  'Pick&lt;User, "id"&gt;'.</code></pre>
<p>
  The message is accurate, but it points at a piece of the chain, not at
  anything you wrote in your own words.
</p>
<p>
  Some habits keep derived types readable:
</p>
<ul>
  <li><b>Name the steps.</b> <code>type OrderDraft = Omit&lt;Order,
  "id"&gt;</code>, then <code>type OrderDraftPatch =
  Partial&lt;OrderDraft&gt;</code>. Each name is a sentence a reviewer can
  check, and errors mention the name.</li>
  <li><b>Stop at two levels.</b> Past that, an explicit interface that
  extends or picks from the source is often clearer than a chain, and the
  source link survives through <code>extends</code> or indexed access.</li>
  <li><b>Wrap patterns you repeat in one named helper.</b>
  <code>StrictOmit</code>, <code>DistributiveOmit</code> and
  <code>type PartialExcept&lt;T, K extends keyof T&gt; = Pick&lt;T, K&gt;
  &amp; Partial&lt;Omit&lt;T, K&gt;&gt;</code>, written once and
  documented once, are easier to read than the same chain spelled out in
  ten files.</li>
  <li><b>Flatten for display when you need to.</b> A small mapped type,
  often called <code>Prettify</code> or <code>Simplify</code>, makes the
  editor show the resolved members of an intersection. I6 shows how it
  works; some teams keep one in a shared types file.</li>
  <li><b>Write contracts out.</b> A type that is hard to read and is also
  a promise to other code is the worst combination.</li>
</ul>
<p>
  There is a cost in the compiler too: deeply nested mapped and
  conditional types over large unions can slow type checking in big
  projects. Ordinary use of the built-ins is nowhere near that line; the
  build performance chapter (A6) is the place to look if you reach it.
</p>

<h4>Which utility for which task</h4>
<table>
  <tr><th>Task</th><th>Reach for</th><th>Watch out for</th></tr>
  <tr><td>Update with some fields</td><td><code>Partial&lt;T&gt;</code></td><td>explicit <code>undefined</code> overwrites; shallow</td></tr>
  <tr><td>Options after defaults</td><td><code>Required&lt;T&gt;</code></td><td>only true if every default is filled</td></tr>
  <tr><td>Promise not to modify</td><td><code>Readonly&lt;T&gt;</code>, <code>readonly T[]</code></td><td>shallow; other references can still write</td></tr>
  <tr><td>Expose only safe fields</td><td><code>Pick&lt;T, K&gt;</code> plus a real copy</td><td>types never strip properties</td></tr>
  <tr><td>Everything except a few</td><td><code>Omit&lt;T, K&gt;</code> or <code>StrictOmit</code></td><td>unchecked keys; flattens unions</td></tr>
  <tr><td>Lookup table per case</td><td><code>Record&lt;Union, V&gt;</code></td><td><code>Record&lt;string, V&gt;</code> claims every key exists</td></tr>
  <tr><td>Filter a union</td><td><code>Exclude</code>, <code>Extract</code>, <code>NonNullable</code></td><td>members, not properties; typos remove nothing</td></tr>
  <tr><td>Reuse a function's types</td><td><code>Parameters</code>, <code>ReturnType</code>, <code>Awaited</code></td><td>needs <code>typeof</code>; last overload only</td></tr>
  <tr><td>Instances from a class value</td><td><code>InstanceType</code>, <code>ConstructorParameters</code></td><td>usually just the class name will do</td></tr>
</table>

<h3>Interview questions</h3>
<p>
  Utility types come up as quick definition questions and as "type this
  endpoint" tasks. These four cover what is usually asked.
</p>

<h4>1. What is the difference between Omit and Exclude?</h4>
<p>
  <b>Model answer.</b> "They work on different things.
  <code>Omit&lt;T, K&gt;</code> takes an object type and removes
  properties by name. <code>Exclude&lt;T, U&gt;</code> takes a union and
  removes the members that are assignable to <code>U</code>. In fact
  <code>Omit</code> is built from <code>Exclude</code>: it excludes the
  names from <code>keyof T</code> and then <code>Pick</code>s the
  remaining names. Using <code>Exclude</code> on an object type is a
  silent no-op, because the one member, the whole object, does not fit a
  string literal."
</p>
<p>
  <b>Follow-up: and Extract?</b> "The mirror image: keep only the members
  that fit <code>U</code>. Its best use is a discriminated union:
  <code>Extract&lt;AppEvent, { type: "click" }&gt;</code> gives the one
  variant whose tag is <code>"click"</code>, with all its fields. That is
  handy for typing a handler for one event type without declaring the
  variant twice."
</p>

<h4>2. Write a type for a PATCH /users/:id body</h4>
<p>
  <b>Model answer.</b> "<code>Partial&lt;Omit&lt;User, "id" |
  "createdAt"&gt;&gt;</code>: the id comes from the URL and server-owned
  fields cannot be patched, everything else is optional. Then I would say
  what the type does not do. It is shallow, so a nested address is
  replaced whole. Under default settings it accepts explicit
  <code>undefined</code>, which a spread merge would write over real
  data, so I either enable <code>exactOptionalPropertyTypes</code> or
  merge with a loop that skips <code>undefined</code>. And the request
  body is untrusted JSON, so the type is only true after validation."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Many candidates stop at <code>Partial&lt;User&gt;</code>. That lets a
  client "patch" the <code>id</code> or other server-owned fields, and it
  treats a compile-time type as if it filtered the incoming object. It
  does not: the extra keys arrive at run time regardless, and if the
  handler spreads the body into the database row, they get written. Say
  that the type and the code must both list the allowed fields.
</div>
<p>
  <b>Follow-up: how would you make the id required inside the body
  instead?</b> "<code>Pick&lt;User, "id"&gt; &amp;
  Partial&lt;Omit&lt;User, "id"&gt;&gt;</code>: required id intersected
  with optional everything else. If it appears more than once I name it,
  for example a <code>PartialExcept&lt;User, "id"&gt;</code> helper, so the error messages
  and reviews read as one idea instead of a chain."
</p>

<h4>3. How do you get the resolved type of an async function's result?</h4>
<p>
  <b>Model answer.</b> "<code>Awaited&lt;ReturnType&lt;typeof
  fn&gt;&gt;</code>. <code>typeof</code> turns the function value into
  its type, <code>ReturnType</code> gives the
  <code>Promise&lt;X&gt;</code>, and <code>Awaited</code> unwraps it the
  way <code>await</code> would, nested promises included. I use it when a
  loader's result type is not exported."
</p>
<p>
  <b>Follow-up: when does ReturnType give a surprising answer?</b> "On
  overloaded functions it only sees the last signature, and on a generic
  function it cannot pick a type argument, so it gives
  <code>unknown</code> or the constraint. It also needs a function type,
  so passing the function name without <code>typeof</code> is an error,
  TS2749, with the fix in the message."
</p>

<h4>4. Why does Omit accept keys that do not exist?</h4>
<p>
  <b>Model answer.</b> "Its key parameter is constrained to
  <code>keyof any</code>, any string, number or symbol, not to
  <code>keyof T</code>. That makes it usable on generic types and on
  types that may or may not have the key, but it means a typo is
  accepted and nothing is removed. <code>Pick</code> is constrained to
  <code>keyof T</code>, so the same typo there is an error. Teams that
  want the check write <code>type StrictOmit&lt;T, K extends keyof
  T&gt; = Omit&lt;T, K&gt;</code> and use it everywhere."
</p>
<p>
  <b>Follow-up: what else is surprising about Omit?</b> "On a union it
  collapses the members, because it is built on <code>keyof T</code> and
  <code>keyof</code> of a union is only the shared keys. A discriminated
  union loses every variant-specific field. The fix is a distributive
  version, <code>T extends unknown ? Omit&lt;T, K&gt; : never</code>,
  which applies <code>Omit</code> to each member and unions the results."
</p>

<p><b>How to recognise a utility type question in the wild:</b></p>
<ul>
  <li>Two interfaces that are the same except for one or two fields: one should be derived from the other.</li>
  <li>A password, token or internal field showing up in a response or a log, from code typed with <code>Omit</code>.</li>
  <li>"Property does not exist on type ..." right after a check on a union's tag, where the type was built with <code>Omit</code> or <code>Pick</code>.</li>
  <li>An update that blanks a field that the user never touched: an explicit <code>undefined</code> through a <code>Partial</code> and a spread.</li>
  <li>An error saying a name "refers to a value, but is being used as a type": a missing <code>typeof</code> in front of a function or class.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Utility types are
  type-level functions that derive one shape from another, so each fact
  is written once. Partial, Required and Readonly change modifiers; Pick
  and Omit choose properties; Exclude and Extract filter union members;
  ReturnType, Parameters and Awaited read types out of existing code.
  None of them run: they change what the compiler lets you do, never
  what the object contains."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say what <code>Partial</code>, <code>Required</code> and <code>Readonly</code> do to a nested object, and why that matches a spread merge.</li>
    <li>Show how an explicit <code>undefined</code> in a <code>Partial</code> patch erases data, and give one fix in the types and one in the code.</li>
    <li>Explain why <code>Omit&lt;User, "passwrod"&gt;</code> compiles, and write <code>StrictOmit</code> from memory.</li>
    <li>Explain why returning a <code>User</code> as <code>Omit&lt;User, "password"&gt;</code> still leaks the password, and fix it with rest destructuring.</li>
    <li>Choose between an allow-list (<code>Pick</code>) and a deny-list (<code>Omit</code>) for an API response, and say why.</li>
    <li>Work out an <code>Exclude</code> by hand, member by member, and say why <code>Exclude&lt;User, "password"&gt;</code> changes nothing.</li>
    <li>Name a resolved async result with <code>Awaited&lt;ReturnType&lt;typeof fn&gt;&gt;</code> and say why <code>typeof</code> is needed.</li>
    <li>Decide whether a type should be derived or declared, using "derive inside a boundary, declare at a boundary".</li>
  </ul>
</div>`,
};
