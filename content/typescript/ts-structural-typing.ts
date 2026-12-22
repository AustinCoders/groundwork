import type { Chapter } from "../types";

export const tsStructuralTyping: Chapter = {
  id: "ts-structural-typing",
  num: "I1",
  title: "Structural typing & inference in depth",
  short: "Structural typing",
  levels: ["intermediate"],
  prerequisites: ["ts-basic-types", "ts-functions", "ts-interfaces-aliases", "ts-union-intersection"],
  practice: [
    "ex-tsstruct-excess-keys",
    "ex-tsstruct-fn-assignable",
    "ex-tsstruct-top-bottom",
    "ex-tsstruct-is-assignable",
  ],
  ready: true,
  subtitle: "One question behind every type error: does this value have at least what that type asks for?",
  body: `<h3>Fitting a type means having at least its members</h3>
<p>
  Every object type error you have met so far came from one question.
  Whether you write <code>const c: Contact = row</code>, pass
  <code>row</code> to a <code>Contact</code> parameter, or return it from
  a function declared to return <code>Contact</code>, the compiler asks:
  <b>is the type of <code>row</code> assignable to
  <code>Contact</code>?</b> This chapter shows the single rule behind
  every answer, the few places TypeScript deliberately bends it, and how
  the compiler works out the types you never wrote.
</p>
<p>
  Here is the rule. A source type is assignable to a target type when,
  for every member the target lists, the source has a member with that
  name whose type is in turn assignable to the target member's type.
  That is the whole definition for object types, and three
  consequences fall straight out of it:
</p>
<ul>
  <li><b>The target drives the check.</b> The compiler walks the
  target's members, not the source's. A member the target does not
  mention is never looked at.</li>
  <li><b>Extra members are fine.</b> A value with more members than the
  target asks for passes, because the extra ones are never visited. This
  is often summed up as "has <em>at least</em> these members".</li>
  <li><b>The check is recursive.</b> When a member's type is itself an
  object, the same rule runs again one level down, and so on until it
  reaches primitives.</li>
</ul>
<p>
  Notice what is missing from the rule: names. Nowhere does the compiler
  ask whether <code>row</code> was <em>declared</em> as a
  <code>Contact</code>, or created by something called
  <code>Contact</code>. Only the members count. That is what
  <b>structural typing</b> means: types are compared by their structure,
  not by the name they were given.
</p>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="The value's members on the left, the target type's members on the right. name, email and address each connect to a matching target member; age has no arrow and is never looked at.">
    <g class="rough">
      <rect class="box" x="30" y="60" width="250" height="38" rx="6" />
      <rect class="box" x="30" y="110" width="250" height="38" rx="6" />
      <rect class="box" x="30" y="160" width="250" height="38" rx="6" />
      <rect class="boxy" x="30" y="210" width="250" height="38" rx="6" />
      <rect class="boxg" x="400" y="60" width="250" height="38" rx="6" />
      <rect class="boxg" x="400" y="110" width="250" height="38" rx="6" />
      <rect class="boxg" x="400" y="160" width="250" height="38" rx="6" />
    </g>
    <text class="lbl" x="155" y="40" text-anchor="middle">the value you have</text>
    <text class="lbl" x="525" y="40" text-anchor="middle">what Contact asks for</text>
    <text class="lbl" x="155" y="84" text-anchor="middle">name: string</text>
    <text class="lbl" x="155" y="134" text-anchor="middle">email: string</text>
    <text class="lbl" x="155" y="184" text-anchor="middle">address: { city, zip }</text>
    <text class="lbl" x="155" y="234" text-anchor="middle">age: number</text>
    <text class="lbl" x="525" y="84" text-anchor="middle">name: string</text>
    <text class="lbl" x="525" y="134" text-anchor="middle">email?: string</text>
    <text class="lbl" x="525" y="184" text-anchor="middle">address: { city }</text>
    <line class="lng" x1="280" y1="79" x2="396" y2="79" marker-end="url(#arrow)" />
    <line class="lng" x1="280" y1="129" x2="396" y2="129" marker-end="url(#arrow)" />
    <line class="lng" x1="280" y1="179" x2="396" y2="179" marker-end="url(#arrow)" />
    <text class="sm" x="300" y="234">no arrow: Contact never asks for age,</text>
    <text class="sm" x="300" y="252">so the check never looks at it</text>
    <text class="sm" x="400" y="222">address is checked again, one level down:</text>
    <text class="sm" x="400" y="240">city must fit; zip is extra and ignored</text>
    <text class="sm" x="30" y="282">every arrow starts from a target member and looks for a match on the left</text>
  </svg>
  <figcaption>The check walks the target's members, right to left. A source member with no arrow is not wrong; it is simply never examined.</figcaption>
</figure>

<h4>Optional members, in both directions</h4>
<p>
  Optional members add one twist, and it follows from the same rule. If
  the target member is optional, the source may leave it out; but if the
  source does have it, its type must still fit. If the target member is
  <em>required</em> and the source's member is optional, the check fails,
  because "might be missing" does not satisfy "must be there". Under
  <code>strict</code>, an optional <code>name?: string</code> reads as
  <code>string | undefined</code>, and that is exactly how the error
  explains itself:
</p>
<pre><code>declare const draft: { name?: string };
const saved: { name: string } = draft;

error TS2322: Type '{ name?: string | undefined; }' is not assignable to type '{ name: string; }'.
  Types of property 'name' are incompatible.
    Type 'string | undefined' is not assignable to type 'string'.</code></pre>
<p>
  The other direction, required into optional, always passes: a value
  that definitely has <code>name</code> certainly "might" have it.
</p>

<h4>Dry run: checking a row against Contact</h4>
<p>
  Here is the check done by hand on a value that fails, so you can see
  where the compiler stops and why its message names the path it does.
</p>
<pre><code>interface Contact {
  name: string;
  email?: string;
  address: { city: string };
}

declare const row: {
  name: string;
  email?: string;
  address: { city: number; zip: string };
  age: number;
};

const c: Contact = row;</code></pre>
<table>
  <tr><th>Step</th><th>Target member</th><th>Found in source?</th><th>Comparison</th><th>Result</th></tr>
  <tr><td>1</td><td><code>name: string</code></td><td>yes, <code>name: string</code></td><td><code>string</code> into <code>string</code></td><td>fits</td></tr>
  <tr><td>2</td><td><code>email?: string</code> (optional)</td><td>yes, also optional</td><td>both optional, so compare <code>string</code> into <code>string</code></td><td>fits</td></tr>
  <tr><td>3</td><td><code>address: { city: string }</code></td><td>yes</td><td>an object, so recurse into its members</td><td>run step 3a</td></tr>
  <tr><td>3a</td><td><code>address.city: string</code></td><td>yes, <code>city: number</code></td><td><code>number</code> into <code>string</code></td><td><b>fails</b></td></tr>
  <tr><td>&mdash;</td><td>(nothing asks for <code>address.zip</code> or <code>age</code>)</td><td>&mdash;</td><td>never visited</td><td>ignored</td></tr>
</table>
<p class="sub">
  One failing leaf fails the whole assignment, and the compiler reports
  the path to it. The real message for this code reads
  <code>The types of 'address.city' are incompatible between these
  types. Type 'number' is not assignable to type 'string'.</code>
  Change <code>city</code> to a string and every step passes, even though
  <code>row</code> still carries <code>zip</code> and <code>age</code>.
</p>
<p>
  The check is mechanical enough to write in a dozen lines. In the code
  below a type is either a name such as <code>"string"</code> or a plain
  object of member types, with a trailing <code>?</code> marking an
  optional member. Run it, then change the source and watch which
  problems appear.
</p>
<div class="try">
  <pre><code>function fits(source, target, path = "") {
  if (typeof source === "string" || typeof target === "string") {
    return source === target ? [] : [path + ": " + show(source) + " is not " + show(target)];
  }
  const problems = [];
  for (const key of Object.keys(target)) {          <span class="c">// walk the TARGET</span>
    const optional = key.endsWith("?");
    const name = optional ? key.slice(0, -1) : key;
    const here = path ? path + "." + name : name;
    const found = name in source ? name : name + "?" in source ? name + "?" : null;
    if (found === null) {
      if (!optional) problems.push(here + ": missing");
      continue;
    }
    if (found.endsWith("?") &amp;&amp; !optional) {
      problems.push(here + ": optional in the source, required in the target");
      continue;
    }
    problems.push(...fits(source[found], target[key], here));
  }
  return problems;                                   <span class="c">// extra source keys were never read</span>
}
function show(t) { return typeof t === "string" ? t : "an object"; }

const Contact = { name: "string", "email?": "string", address: { city: "string" } };
const row = { name: "string", "email?": "string", address: { city: "number", zip: "string" }, age: "number" };

console.log(fits(row, Contact));
console.log(fits({ "name?": "string", address: "string" }, Contact));</code></pre>
</div>
<p class="sub">
  The first call prints one problem, <code>address.city</code>, just like
  the compiler. The second shows an optional member failing a required
  one, and a string where an object was wanted. The last exercise in this
  chapter grows this function into a fuller checker.
</p>

<h3>Why JavaScript needed structural types</h3>
<p>
  Most languages that compile with types, such as Java, C# and Swift,
  are mainly <b>nominal</b>: a value of class <code>Point</code> fits the
  type <code>Point</code> because it was created as one, and two classes
  with identical fields are still different types unless one is declared
  to extend or implement the other. TypeScript chose differently,
  because the language it describes works differently.
</p>
<ul>
  <li><b>Most JavaScript objects have no class.</b> They are written
  as literals, <code>{ x: 1, y: 2 }</code>, built up member by member,
  copied with spread, or returned by <code>JSON.parse</code>. There is no
  name attached to them that a nominal check could test.</li>
  <li><b>Types are erased.</b> As the
  <a href="/typescript/ts-setup-compiler">setup chapter</a> showed, an
  interface does not exist when the program runs. A nominal rule like
  "this object was declared as a <code>User</code>" would be a promise
  the runtime has no way to keep, while a structural rule describes
  something real: which properties the object has.</li>
  <li><b>JavaScript was already duck typed.</b> Code that calls
  <code>value.then(...)</code> works with any object that has a
  <code>then</code> method; that is how promises from different libraries
  can work together. Structural types simply write down what JavaScript
  code already assumed.</li>
  <li><b>Independent code agrees on shapes, not names.</b> Two libraries
  can each declare their own <code>{ x: number; y: number }</code> and
  pass points to each other without either importing the other. A test
  can hand a function a three-line fake instead of a full instance.</li>
</ul>

<h4>What it costs</h4>
<p>
  The price is that the compiler cannot tell apart two meanings that
  happen to share a shape. A <code>UserId</code> alias for
  <code>string</code> accepts any string, and a function taking
  <code>{ celsius: number }</code> cannot stop a different type with a
  member of the same name. When that matters, TypeScript has a trick for
  making a type behave nominally: the
  <a href="/typescript/ts-structural-vs-nominal">Structural vs nominal</a>
  chapter covers it. Classes are the one built-in exception: a class
  with a <code>private</code>, <code>protected</code> or <code>#</code>
  member only accepts instances of itself, as
  <a href="/typescript/ts-classes">Classes</a> showed.
</p>

<h3>Extra members travel with the value</h3>
<p>
  "Extra members are ignored" is a statement about the <em>check</em>.
  At run time nothing is removed: the object you passed is the object
  that arrives, with every property it had. The type just stops you from
  mentioning the extras. That gap causes a classic production bug.
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output (this compiles with no errors)</p>
  <pre><code>type PublicUser = { id: number; name: string };

function toPublic(user: { id: number; name: string; passwordHash: string }): PublicUser {
  return user;   <span class="c">// fits: user has at least id and name</span>
}

const ana = { id: 1, name: "Ana", passwordHash: "x9f2" };
console.log(JSON.stringify(toPublic(ana)));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>{"id":1,"name":"Ana"}</code></li>
    <li data-choice="b"><code>{"id":1,"name":"Ana","passwordHash":undefined}</code></li>
    <li data-choice="c"><code>{"id":1,"name":"Ana","passwordHash":"x9f2"}</code></li>
    <li data-choice="d">a compile error on the <code>return</code> line</li>
  </ul>
  <div class="predict__why">
    <p>
      The return type changes what the <em>compiler</em> lets callers
      read, not what the object contains. <code>toPublic</code> returns
      the same object it was given, and <code>JSON.stringify</code> walks
      the real object, so the hash goes out with the rest. There is no
      compile error, because <code>user</code> is a variable, not a fresh
      literal, and it has at least <code>id</code> and <code>name</code>.
      The fix is to build a new object:
      <code>return { id: user.id, name: user.name }</code>.
    </p>
  </div>
</div>
<p>
  The same gap explains a question every TypeScript user asks once: why
  does <code>Object.keys(p)</code> return <code>string[]</code>, not
  <code>p</code>'s known keys? Because a value of type <code>Point</code>
  may have members <code>Point</code> does not mention.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output (this compiles with no errors)</p>
  <pre><code>type Point = { x: number; y: number };

const sumOf = (p: Point) =&gt; Object.values(p).reduce((a, b) =&gt; a + b, 0);

const p3 = { x: 1, y: 2, z: 3 };
console.log(sumOf(p3));
console.log(sumOf({ x: 1, y: 2 }));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3</code>, then <code>3</code></li>
    <li data-choice="b"><code>6</code>, then <code>3</code></li>
    <li data-choice="c"><code>6</code>, then <code>6</code></li>
    <li data-choice="d">a compile error on the first <code>sumOf</code> call</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>p3</code> fits <code>Point</code>, so the first call compiles,
      but <code>Object.values</code> reads the real object and finds three
      numbers. The type described two. Code that loops over an object's
      keys or values must expect keys its type does not list; when you
      need exactly the declared members, read them by name.
    </p>
  </div>
</div>

<h3>Excess property checks, exactly</h3>
<p>
  If extra members are harmless to the check, why does this line fail?
</p>
<pre><code>type Options = { retries?: number; timeoutMs?: number };
const o: Options = { retries: 3, timeout: 500 };

error TS2561: Object literal may only specify known properties, but 'timeout' does not exist in type 'Options'. Did you mean to write 'timeoutMs'?</code></pre>
<p>
  <a href="/typescript/ts-basic-types">Basic types</a> introduced the answer:
  this is the <b>excess property check</b>, a separate rule layered on
  top of assignability. It is not part of structural typing at all; it is
  closer to a lint that the compiler runs in one situation where an extra
  member is almost certainly a mistake. This section pins down exactly
  when that situation occurs.
</p>

<h4>What makes a literal fresh</h4>
<p>
  The check applies only to a <b>fresh</b> object literal: an object
  expression whose type has not yet been stored anywhere. The reasoning
  is short. A fresh literal is reachable only through the slot it is
  being written into. If that slot's type does not list a member, no code
  can ever read it through that slot, and no other variable holds the
  object, so the member is dead on arrival. Dead on arrival almost always
  means a typo, as with <code>timeout</code> above.
</p>
<p>
  Freshness is lost the moment the literal's type is given to a
  variable. After <code>const raw = { retries: 3, timeout: 500 }</code>,
  the type of <code>raw</code> is an ordinary object type, and
  <code>const o: Options = raw</code> compiles: <code>raw</code> might be
  read elsewhere with its <code>timeout</code>, so the extra member is
  assumed deliberate. Every case below was run through
  <code>tsc --strict</code>:
</p>
<table>
  <tr><th>Code</th><th>Checked?</th><th>Why</th></tr>
  <tr><td><code>const o: Options = { retries: 3, timeout: 500 }</code></td><td>yes, error</td><td>fresh literal into an annotated variable</td></tr>
  <tr><td><code>save({ id: 1, extra: 2 })</code></td><td>yes, error</td><td>fresh literal as an argument</td></tr>
  <tr><td><code>function mk(): T { return { id: 1, extra: 2 }; }</code></td><td>yes, error</td><td>fresh literal returned from a function with a declared return type</td></tr>
  <tr><td><code>{ id: 1, extra: 2 } satisfies T</code></td><td>yes, error</td><td><code>satisfies</code> checks the literal and keeps its type</td></tr>
  <tr><td><code>const n: { p: { x: number } } = { p: { x: 1, y: 2 } }</code></td><td>yes, error on <code>y</code></td><td>nested literals are fresh too</td></tr>
  <tr><td><code>const raw = { id: 1, extra: 2 }; const t: T = raw;</code></td><td>no</td><td>stored in a variable first: no longer fresh</td></tr>
  <tr><td><code>const t: T = { ...base }</code></td><td>no</td><td>members that arrive through a spread are not checked</td></tr>
  <tr><td><code>const t: T = { ...base, z: 2 }</code></td><td>yes, error on <code>z</code></td><td>members written out next to a spread still are</td></tr>
  <tr><td><code>{ id: 1, extra: 2 } as T</code></td><td>no</td><td>an assertion skips the check</td></tr>
  <tr><td><code>const e: {} = { x: 1 }</code></td><td>no</td><td>the empty type <code>{}</code> (and <code>object</code>) asks for nothing, so nothing is excess</td></tr>
  <tr><td><code>const d: { [k: string]: number } = { a: 1, b: 2 }</code></td><td>no</td><td>an index signature makes every string key known</td></tr>
</table>

<h4>Unions: excess means unknown to every member</h4>
<p>
  When the target is a union, the check has to decide which member to
  compare against. For a plain union, a property is excess only if
  <em>no</em> member of the union declares it:
</p>
<pre><code>type A = { a: number };
type B = { b: string };

const u1: A | B = { a: 1, b: "x" };    <span class="c">// compiles: a is known to A, b to B</span>
const u2: A | B = { a: 1, c: true };

error TS2353: Object literal may only specify known properties, and 'c' does not exist in type 'A | B'.</code></pre>
<p>
  That looseness is why <code>u1</code> passes, even though it is neither
  "an A" nor "a B" in spirit. A discriminated union, from
  <a href="/typescript/ts-union-intersection">Unions &amp; intersections</a>,
  is checked more tightly: the compiler reads the tag, picks the one
  member it selects, and checks the literal against that member alone.
</p>
<pre><code>type Shape = { kind: "sq"; size: number } | { kind: "ci"; radius: number };
const s: Shape = { kind: "sq", size: 1, radius: 2 };

error TS2353: Object literal may only specify known properties, and 'radius' does not exist in type '{ kind: "sq"; size: number; }'.</code></pre>

<h4>Where the check does not reach</h4>
<p>
  The case that surprises experienced developers is a callback's
  return value. Here the arrow function's return type is <em>inferred</em>
  from the literal, so the literal is not being written into a typed
  slot; by the time the array is assigned, it is an ordinary,
  non-fresh type.
</p>
<pre><code>type Row = { id: number };

const rows: Row[] = [1, 2].map((id) =&gt; ({ id, extra: 1 }));          <span class="c">// compiles</span>
const rows2: Row[] = [1, 2].map((id): Row =&gt; ({ id, extra: 1 }));   <span class="c">// error on extra</span></code></pre>
<p>
  Annotating the callback's return type puts a typed slot back in front
  of the literal, and the check returns. Do not reach
  for an assertion to silence an excess property error: <code>as</code>
  turns off the check you wanted, along with every other check on that
  value.
</p>

<h3>Weak types: when every member is optional</h3>
<p>
  The excess check only sees fresh literals, so an options object built
  in a variable gets no protection. TypeScript adds one more guard for a
  type in which every member is optional, called a <b>weak type</b>. By
  the plain rule, <em>anything</em> object-like fits such a type, since
  it requires nothing. That would make a parameter like
  <code>options: { retries?: number; timeoutMs?: number }</code>
  accept any object at all. So the compiler adds a rule: a value assigned
  to a weak type must share <b>at least one</b> property with it, fresh
  or not.
</p>
<pre><code>type Options = { retries?: number; timeoutMs?: number };

const wrong = { timeout: 500 };
const o: Options = wrong;

error TS2559: Type '{ timeout: number; }' has no properties in common with type 'Options'.</code></pre>
<p>
  The rule is narrow:
</p>
<ul>
  <li>It fires only when there is <b>no overlap at all</b>.
  <code>{ retries: 3, timeout: 500 }</code> from a variable passes,
  typo and all, because <code>retries</code> overlaps. The weak type
  check catches the options object that is entirely wrong, not the one
  that is mostly right.</li>
  <li>An empty object <code>{}</code> passes, because "no options" is a
  sensible thing to pass.</li>
  <li>Primitives and functions fail: assigning <code>5</code> or
  <code>() =&gt; 1</code> to <code>Options</code> gives the same TS2559,
  because neither has <code>retries</code> or <code>timeoutMs</code>.</li>
</ul>

<h3>Where any, unknown and never sit</h3>
<p>
  So far the rule has compared objects to objects. To finish the picture,
  you need the three special types from
  <a href="/typescript/ts-basic-types">Basic types</a> and the two "object"
  types. The cleanest way to hold all of them in your head is the set
  view from the unions chapter: a type is a set of values, and
  "assignable" means "every value of the source is also a value of the
  target". Draw a line upwards from each type to the types that contain
  it, and you get the figure below.
</p>

<figure>
  <svg viewBox="0 0 680 440" class="dg" role="img" aria-label="Assignability graph. unknown at the top accepts everything. Below it are {} and null and undefined. Below {} are object, string, number and boolean. Below those are an object type, an array, and literal types. never is at the bottom. any sits to the side and is connected both ways.">
    <g class="rough">
      <rect class="boxg" x="270" y="20" width="140" height="40" rx="8" />
      <rect class="box" x="150" y="100" width="120" height="40" rx="8" />
      <rect class="box" x="400" y="100" width="100" height="40" rx="8" />
      <rect class="box" x="520" y="100" width="130" height="40" rx="8" />
      <rect class="box" x="145" y="180" width="90" height="40" rx="8" />
      <rect class="box" x="285" y="180" width="90" height="40" rx="8" />
      <rect class="box" x="395" y="180" width="90" height="40" rx="8" />
      <rect class="box" x="505" y="180" width="90" height="40" rx="8" />
      <rect class="box" x="70" y="260" width="140" height="40" rx="8" />
      <rect class="box" x="215" y="260" width="80" height="40" rx="8" />
      <rect class="box" x="300" y="260" width="64" height="40" rx="8" />
      <rect class="box" x="410" y="260" width="60" height="40" rx="8" />
      <rect class="box" x="515" y="260" width="70" height="40" rx="8" />
      <rect class="boxr" x="280" y="350" width="120" height="40" rx="8" />
      <rect class="boxy dash" x="12" y="100" width="110" height="40" rx="8" />
    </g>
    <line class="ln" x1="210" y1="100" x2="310" y2="62" marker-end="url(#arrow)" />
    <line class="ln" x1="450" y1="100" x2="360" y2="62" marker-end="url(#arrow)" />
    <line class="ln" x1="585" y1="100" x2="395" y2="60" marker-end="url(#arrow)" />
    <line class="ln" x1="190" y1="180" x2="200" y2="142" marker-end="url(#arrow)" />
    <line class="ln" x1="330" y1="180" x2="225" y2="142" marker-end="url(#arrow)" />
    <line class="ln" x1="440" y1="180" x2="245" y2="141" marker-end="url(#arrow)" />
    <line class="ln" x1="550" y1="180" x2="262" y2="138" marker-end="url(#arrow)" />
    <line class="ln" x1="140" y1="260" x2="175" y2="222" marker-end="url(#arrow)" />
    <line class="ln" x1="255" y1="260" x2="205" y2="222" marker-end="url(#arrow)" />
    <line class="ln" x1="332" y1="260" x2="330" y2="222" marker-end="url(#arrow)" />
    <line class="ln" x1="440" y1="260" x2="440" y2="222" marker-end="url(#arrow)" />
    <line class="ln" x1="550" y1="260" x2="550" y2="222" marker-end="url(#arrow)" />
    <line class="lnr" x1="310" y1="350" x2="150" y2="302" marker-end="url(#arrow)" />
    <line class="lnr" x1="325" y1="350" x2="258" y2="302" marker-end="url(#arrow)" />
    <line class="lnr" x1="340" y1="350" x2="333" y2="302" marker-end="url(#arrow)" />
    <line class="lnr" x1="355" y1="350" x2="436" y2="302" marker-end="url(#arrow)" />
    <line class="lnr" x1="370" y1="350" x2="545" y2="302" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="46" text-anchor="middle">unknown</text>
    <text class="lbl" x="210" y="126" text-anchor="middle">{}</text>
    <text class="lbl" x="450" y="126" text-anchor="middle">null</text>
    <text class="lbl" x="585" y="126" text-anchor="middle">undefined</text>
    <text class="lbl" x="190" y="206" text-anchor="middle">object</text>
    <text class="lbl" x="330" y="206" text-anchor="middle">string</text>
    <text class="lbl" x="440" y="206" text-anchor="middle">number</text>
    <text class="lbl" x="550" y="206" text-anchor="middle">boolean</text>
    <text class="lbl" x="140" y="286" text-anchor="middle">{ id: number }</text>
    <text class="lbl" x="255" y="286" text-anchor="middle">string[]</text>
    <text class="lbl" x="332" y="286" text-anchor="middle">"up"</text>
    <text class="lbl" x="440" y="286" text-anchor="middle">42</text>
    <text class="lbl" x="550" y="286" text-anchor="middle">true</text>
    <text class="lbl" x="340" y="376" text-anchor="middle">never</text>
    <text class="lbl" x="67" y="126" text-anchor="middle">any</text>
    <text class="sm" x="12" y="160">fits into everything</text>
    <text class="sm" x="12" y="176">except never; everything</text>
    <text class="sm" x="12" y="192">fits into it</text>
    <text class="sm" x="410" y="380">never fits into every box,</text>
    <text class="sm" x="410" y="396">including null and undefined</text>
    <text class="sm" x="20" y="426">an arrow means "is assignable to"; follow arrows upward through as many boxes as you like</text>
  </svg>
  <figcaption>Assignability as a graph. Moving up loses information and is always allowed; moving down needs a check. <code>unknown</code> is the top, <code>never</code> the bottom, and <code>any</code> is outside the graph entirely.</figcaption>
</figure>

<p>
  Every rule in this table was run through <code>tsc --strict</code>:
</p>
<table>
  <tr><th>Type</th><th>As a source (assigned from)</th><th>As a target (assigned to)</th></tr>
  <tr><td><code>unknown</code></td><td>fits only <code>unknown</code> and <code>any</code></td><td>accepts every value: the set of everything</td></tr>
  <tr><td><code>never</code></td><td>fits every type: the empty set is inside every set</td><td>accepts nothing but <code>never</code>, not even <code>any</code></td></tr>
  <tr><td><code>any</code></td><td>fits every type except <code>never</code></td><td>accepts every value</td></tr>
</table>
<p>
  <code>unknown</code> and <code>never</code> obey the set picture
  exactly. <code>any</code> does not, and that is the point of it: it is
  not a set at all but a switch that turns the check off in both
  directions. That is why a single <code>any</code> is so damaging. An
  <code>unknown</code> value forces a check before it flows down the
  graph; an <code>any</code> value flows anywhere without one, and the
  types it lands in are now claims nothing has tested. The one place it
  is refused is <code>never</code>: <code>const n: never = someAny</code>
  is <code>Type 'any' is not assignable to type 'never'</code>, which
  keeps exhaustiveness checks honest even when <code>any</code> leaks in.
</p>

<h4>{} and object</h4>
<p>
  Two types in the graph often confuse people because they look like
  "an object". <code>{}</code> is an object type with no members, so by
  the structural rule <em>every value that has members fits it</em>, and
  in JavaScript every value except <code>null</code> and
  <code>undefined</code> can have its properties read. Strings and
  numbers therefore fit <code>{}</code>:
  <code>const x: {} = 5</code> compiles, while
  <code>const y: {} = null</code> is an error. <code>object</code> is
  different: it is the type of non-primitive values only, so
  <code>const z: object = 5</code> is
  <code>Type 'number' is not assignable to type 'object'</code>. When
  you mean "any value at all", write <code>unknown</code>; when you mean
  "any non-null object", write <code>object</code>; reserve
  <code>{}</code> for "anything that is not null or undefined", which is
  rarely what you want.
</p>

<h3>readonly and assignability</h3>
<p>
  <code>readonly</code> appears in two places, and the assignability
  rules for them differ in a way that looks inconsistent until you apply
  the member rule.
</p>
<p>
  <b>On a property</b>, <code>readonly</code> is a modifier, and
  assignability ignores it in both directions.
  <code>{ readonly x: number }</code> fits <code>{ x: number }</code> and
  the other way round. The
  <a href="/typescript/ts-interfaces-aliases">Interfaces &amp; type aliases</a>
  chapter showed the result: write through the mutable alias, and the
  "read-only" object changes. TypeScript made this choice so that
  adding <code>readonly</code> to a library's types would not break
  every caller that passed those objects on to older, unannotated
  code.
</p>
<p>
  <b>On an array</b>, it is a different type.
  <code>readonly string[]</code> is shorthand for
  <code>ReadonlyArray&lt;string&gt;</code>, an array type that simply has
  no <code>push</code>, <code>pop</code>, <code>splice</code> or
  <code>sort</code>. Now apply the member rule:
</p>
<pre><code>const ro: readonly string[] = ["a"];
const mu: string[] = ro;

error TS4104: The type 'readonly string[]' is 'readonly' and cannot be assigned to the mutable type 'string[]'.

const mu2: string[] = ["b"];
const ro2: readonly string[] = mu2;    <span class="c">// compiles</span></code></pre>
<p>
  A mutable array has every member a read-only one has, plus the
  mutating methods, so mutable into read-only passes. Read-only into
  mutable would need <code>push</code>, which the source does not have,
  so it fails. The compiler gives the failure its own friendlier message,
  but the reason is structural: a member is missing.
</p>
<p>
  This also closes a hole you met in
  <a href="/typescript/ts-functions">Functions</a>. There,
  <code>string[]</code> could be assigned to
  <code>(string | number)[]</code> and a number pushed in through the
  wider name, breaking the original array. With read-only arrays the
  same widening is completely safe:
  <code>const wide: readonly (string | number)[] = ro</code> compiles,
  and there is no <code>push</code> on <code>wide</code> to misuse. That
  is the practical reason to type array parameters as
  <code>readonly T[]</code> when a function only reads them: callers can
  pass any narrower array, and the function promises not to change it.
</p>

<h3>Functions: the same rule, turned around</h3>
<p>
  <a href="/typescript/ts-functions">Functions</a> derived the rules for
  when one function type can stand in for another. Here they are again in
  the language of this chapter, because they are the member rule seen
  from the other side. A function slot is a promise to the slot's
  callers; the function stored there must keep it.
</p>
<table>
  <tr><th>Part of the type</th><th>Direction of the check</th><th>Reason, in one line</th></tr>
  <tr><td>Number of parameters</td><td>the function may require fewer, not more</td><td>extra arguments are ignored; a missing one would be <code>undefined</code></td></tr>
  <tr><td>Parameter types (property syntax, <code>strictFunctionTypes</code>)</td><td>reversed: the slot's parameter must fit the function's</td><td>the slot's callers pass values into the function</td></tr>
  <tr><td>Parameter types (method syntax)</td><td>either direction passes (bivariant)</td><td>kept so that <code>string[]</code> stays assignable to <code>(string | number)[]</code></td></tr>
  <tr><td>Return type</td><td>forwards: the function's return must fit the slot's</td><td>values flow out to the slot's callers</td></tr>
  <tr><td><code>void</code> return in the slot</td><td>accepts any return</td><td>the slot's callers promised to ignore it</td></tr>
</table>
<p>
  Notice how "has at least" reappears with the arrows reversed. For an
  object, the source must offer at least what the target asks for. For a
  function's parameters, the function must <em>accept</em> at least what
  the slot's callers may send. That reversal is the whole of
  contravariance.
</p>
<p>
  The rules are not airtight. Method bivariance is one known gap; rest
  parameters are another. A rest parameter in the slot means "callers may
  pass any number of these", and the compiler accepts a function with a
  fixed number of parameters there, even though a caller passing fewer
  leaves them <code>undefined</code>:
</p>
<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output (tsc accepts every line)</p>
  <pre><code>const sum: (...xs: number[]) =&gt; number = (a: number, b: number) =&gt; a + b;

console.log(sum(1, 2));
console.log(sum(1));
console.log(sum(1, 2, 3));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3</code>, <code>NaN</code>, <code>3</code></li>
    <li data-choice="b"><code>3</code>, <code>1</code>, <code>6</code></li>
    <li data-choice="c"><code>3</code>, then a compile error on <code>sum(1)</code></li>
    <li data-choice="d"><code>3</code>, <code>NaN</code>, <code>6</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The slot's type allows any number of arguments, so
      <code>sum(1)</code> and <code>sum(1, 2, 3)</code> both compile. The
      function stored in it reads only <code>a</code> and <code>b</code>.
      With one argument, <code>b</code> is <code>undefined</code> and
      <code>1 + undefined</code> is <code>NaN</code>; with three, the third
      is ignored. The type of <code>sum</code> describes the slot, and the
      slot was too generous for the function put in it.
    </p>
  </div>
</div>

<h3>Inference in depth</h3>
<p>
  The second half of this chapter's title is about the types you do not
  write. You know the basics: a variable takes the type of its initial
  value (<a href="/typescript/ts-basic-types">Basic types</a>, including how
  <code>let</code> widens literals and <code>const</code> keeps them), a
  function's return type is worked out from its <code>return</code>
  statements, and an inline callback takes its parameter types from
  where it is passed (<a href="/typescript/ts-functions">Functions</a>). Three
  more pieces explain nearly every inferred type you will meet.
</p>

<h4>Best common type</h4>
<p>
  When one expression has several candidate types, such as the elements
  of an array literal or the branches of a conditional, the compiler
  combines them into a union of the candidates:
</p>
<pre><code>const mixed = [1, "a", null];                       <span class="c">// (string | number | null)[]</span>
const pick = Math.random() &gt; 0.5 ? 1 : "one";       <span class="c">// 1 | "one"</span>
let picked = pick;                                  <span class="c">// string | number: let widens</span></code></pre>
<p>
  It does not hunt for a shared base type that none of the candidates
  names. If you have a <code>Dog</code> and a <code>Cat</code> and want an
  <code>Animal[]</code>, the compiler will not invent <code>Animal</code>
  for you: <code>[dog, cat]</code> is <code>(Dog | Cat)[]</code>.
  Annotate the variable when you want the wider type.
</p>

<h4>Contextual typing reaches further than callbacks</h4>
<p>
  Contextual typing means the type flows from the slot into the
  expression, instead of from the expression out. Callbacks are the case
  everyone knows, but any typed slot provides context. A method written
  inside an object literal assigned to an annotated variable gets its
  parameter types from the annotation; elements of an annotated array do
  too; so does a value in a <code>return</code> statement of a function
  with a declared return type.
</p>
<pre><code>interface Handlers {
  onSave(value: string): void;
  onCount: (n: number) =&gt; boolean;
}

const hs: Handlers = {
  onSave(v) { v.toUpperCase(); },     <span class="c">// v: string, from Handlers</span>
  onCount: (n) =&gt; n &gt; 1,              <span class="c">// n: number</span>
};

type Dir = "up" | "down";
const d: Dir = Math.random() &gt; 0.5 ? "up" : "down";   <span class="c">// stays literal: the slot wants Dir</span></code></pre>
<p>
  The last line shows a quieter effect of context: a literal written into
  a slot that wants a literal type keeps its literal type, rather than
  widening to <code>string</code> first and then failing. Without a
  context, the same object literal <code>{ onSave(v) {} }</code> is an
  error under <code>strict</code>:
  <code>Parameter 'v' implicitly has an 'any' type</code>. Context is
  also why the excess property check from earlier needs a typed slot:
  freshness is only judged where a context exists.
</p>

<h4>The empty array and the reduce trap</h4>
<p>
  An empty array literal gives the compiler no candidates at all. For a
  plain variable it copes: <code>const arr = []</code> starts as an
  "evolving" array whose type grows with each <code>push</code>, ending
  as <code>(string | number)[]</code> after pushing both kinds. But when
  <code>[]</code> is passed as a value into a call, there is nothing to
  evolve, and the result is a type with no members:
</p>
<pre><code>const evens = [1, 2, 3, 4].reduce((acc, n) =&gt; {
  if (n % 2 === 0) acc.push(n);
  return acc;
}, []);

error TS2345: Argument of type 'number' is not assignable to parameter of type 'never'.</code></pre>
<p>
  The <code>[]</code> was inferred as <code>never[]</code>, an array of
  the empty type, so nothing can be pushed into it. Give the context
  explicitly: <code>reduce&lt;number[]&gt;(..., [])</code>, or
  <code>[] as number[]</code> on the initial value. The second is one of
  the few assertions that is completely safe, because an empty array
  really does fit every array type.
</p>

<h3>Inference in generic calls</h3>
<p>
  <code>reduce&lt;number[]&gt;</code> above passed a <b>type argument</b>
  in angle brackets, the same syntax you met in
  <code>querySelector&lt;HTMLInputElement&gt;</code>. Functions that
  accept type arguments are <b>generic</b>: their declaration has a type
  parameter, a placeholder such as <code>T</code>, which is filled in
  fresh at each call. Writing generic functions is the subject of
  <a href="/typescript/ts-generics">Generics</a>; what matters here is how the
  compiler fills <code>T</code> in when you do not, because you call
  generic functions (<code>map</code>, <code>reduce</code>,
  <code>Promise.all</code>, <code>useState</code>) all day.
</p>
<pre><code>function identity&lt;T&gt;(x: T): T { return x; }

const a = identity("a");      <span class="c">// T = "a": the literal is kept</span>
let s = "a";
const b = identity(s);        <span class="c">// T = string: s is already string</span></code></pre>
<p>
  The compiler matches each argument's type against the parameter's
  type and reads off <code>T</code>, the way you would solve
  <code>x + 2 = 5</code>. Three behaviours follow, all run through the
  compiler:
</p>
<ul>
  <li><b>Candidates must agree.</b> With
  <code>function pair&lt;T&gt;(a: T, b: T): T[]</code>,
  <code>pair(1, 2)</code> gives <code>number[]</code>, but
  <code>pair(1, "x")</code> does not quietly become
  <code>(string | number)[]</code>. The compiler settles on
  <code>T = number</code>, the first candidate, and reports
  <code>Argument of type 'string' is not assignable to parameter of type
  'number'</code> on the second. If you want the union, say so:
  <code>pair&lt;string | number&gt;(1, "x")</code>.</li>
  <li><b>Callbacks are typed last.</b> With
  <code>function apply&lt;T, R&gt;(fn: (v: T) =&gt; R, x: T): R</code>,
  the call <code>apply((n) =&gt; n.toFixed(2), 5)</code> works, even
  though the callback comes first. The compiler sets aside arguments
  that need context (an arrow with unannotated parameters), infers
  <code>T = number</code> from <code>5</code>, then types the callback
  with it, and finally reads <code>R = string</code> from what the
  callback returns. That last step is how <code>[1, 2].map((n) =&gt;
  String(n))</code> comes out as <code>string[]</code>.</li>
  <li><b>The result's slot counts too.</b> With
  <code>function empty&lt;T&gt;(): T[]</code>, there are no arguments to
  read, but <code>const names: string[] = empty()</code> infers
  <code>T = string</code> from the annotated variable. Without the
  annotation, <code>const x = empty()</code> has nothing to go on and
  gives <code>unknown[]</code>: with no candidates, inference falls back
  to the most general type allowed rather than guessing.</li>
</ul>
<p>
  The habit that follows: when a generic call infers something useless,
  give it the missing information where it needs it, a type argument or
  an annotated initial value, rather than asserting the result
  afterwards.
</p>

<h3>Interview questions</h3>
<p>
  These four come up often, usually with code on the screen.
</p>

<h4>1. What is structural typing, and why does TypeScript use it?</h4>
<p>
  <b>Model answer.</b> "A type is compared by its members, not its name.
  A value fits a type if it has at least the members the type lists,
  each with a type that fits, checked recursively. TypeScript uses it
  because JavaScript objects mostly have no class: they come from
  literals, spreads and <code>JSON.parse</code>, and types are erased, so
  a name-based check would describe nothing the runtime can see. It also
  matches how JavaScript code was already written, by duck typing."
</p>
<p>
  <b>Follow-up: when does it hurt, and what do you do?</b> "When two
  meanings share a shape, like a user id and an order id that are both
  strings, or metres and seconds that are both numbers. The compiler
  happily swaps them. The usual fix is a branded type, which makes one
  type behave nominally; the
  <a href="/typescript/ts-structural-vs-nominal">Structural vs nominal</a>
  chapter builds it. Classes with a private or <code>#</code> member
  are already compared nominally."
</p>

<h4>2. This object literal is an error, but the same object in a variable is not. Is TypeScript inconsistent?</h4>
<pre><code>type Opts = { retries?: number };
send({ retries: 3, timout: 500 });   <span class="c">// error</span>
const o = { retries: 3, timout: 500 };
send(o);                             <span class="c">// compiles</span></code></pre>
<p>
  <b>Model answer.</b> "No. Assignability is the same in both cases and
  both pass it. The first line also hits the excess property check,
  which only applies to fresh object literals: a literal written into a
  typed slot has no other reference, so a member the slot's type does not
  list can never be read, which almost always means a typo. Once the
  object sits in a variable, other code could read the extra member, so
  it is treated as deliberate."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "TypeScript forbids extra properties" is the wrong mental model,
  and the interviewer will push on it. It forbids them only on fresh
  literals; everywhere else extra properties pass, which is exactly how a
  password hash ends up in a "public" response.
</div>
<p>
  <b>Follow-up: how would you let one call accept extra keys on
  purpose?</b> "If the type should allow them, give it an index
  signature, such as <code>[key: string]: unknown</code>, so every key
  is known. If it is one call, building the object in a variable first
  is honest, because the extra keys really are meant to be there. I
  would not use <code>as</code>, because that also turns off every other
  check on the object."
</p>

<h4>3. Why does Object.keys return string[] and not (keyof T)[]?</h4>
<p>
  <b>Model answer.</b> "Because of structural typing. A value of type
  <code>Point</code> may carry members <code>Point</code> does not
  mention: any object with at least <code>x</code> and <code>y</code>
  fits. So at run time <code>Object.keys</code> can return keys outside
  <code>keyof Point</code>, and typing the result as
  <code>("x" | "y")[]</code> would be a promise the compiler cannot
  keep."
</p>
<p>
  <b>Follow-up: then how do you loop over a typed object safely?</b> "If
  I know the keys I care about, I list them in a constant,
  <code>const KEYS = ["x", "y"] as const</code>, and loop over that, so
  extra keys are never touched. If I really need every key, I accept
  <code>string</code> and treat each value as <code>unknown</code>, the
  same as data from outside. Casting <code>Object.keys(p)</code> to
  <code>(keyof Point)[]</code> works only when I created the object
  myself and know it has no extras."
</p>

<h4>4. Is readonly string[] assignable to string[]? And { readonly x: number } to { x: number }?</h4>
<p>
  <b>Model answer.</b> "The array, no; the object, yes. A read-only array
  is a different type without the mutating methods, so it is missing
  <code>push</code> and the rest, and the structural check fails. A
  read-only property is only a modifier, and TypeScript ignores it for
  assignability in both directions, so the object passes and can then be
  written through the mutable alias."
</p>
<p>
  <b>Follow-up: why would a library type its parameters as readonly
  arrays?</b> "It costs callers nothing, because a mutable array fits a
  read-only one. It promises the function will not change their array,
  and the compiler enforces that inside the function. And it makes
  widening safe: a <code>readonly string[]</code> can be passed where
  <code>readonly (string | number)[]</code> is expected without the
  push-a-number hole that mutable arrays have."
</p>

<p><b>How to recognise a structural typing question in the wild:</b></p>
<ul>
  <li>"Object literal may only specify known properties" on code that worked when the object was in a variable, or the reverse.</li>
  <li>A response, log line or saved record containing fields the type said were not there.</li>
  <li>"has no properties in common with type" on an options object.</li>
  <li>Two ids, units or currencies mixed up without a compile error.</li>
  <li>An inferred <code>never[]</code>, <code>unknown</code> or <code>{}</code> showing up after a generic call or an empty <code>[]</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Assignability walks the
  target's members and asks the source for each one, recursively; extras
  are never looked at. On top of that sit two narrow guards: the excess
  check for fresh literals, and the weak type check for all-optional
  types. <code>unknown</code> is the top, <code>never</code> the bottom,
  and <code>any</code> switches the check off. For functions, the
  parameters flip direction."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>State the assignability rule for object types and use it to explain why extra members pass and missing ones fail.</li>
    <li>Trace a nested check by hand and predict the path the compiler names in its error.</li>
    <li>Give three reasons structural typing suits JavaScript, and one thing it cannot express.</li>
    <li>Explain why extra members still reach <code>JSON.stringify</code>, and why <code>Object.keys</code> returns <code>string[]</code>.</li>
    <li>List where the excess property check fires and where it does not, including spreads, unions and callback returns.</li>
    <li>Say what a weak type is and the one situation its check catches.</li>
    <li>Place <code>unknown</code>, <code>never</code>, <code>any</code>, <code>{}</code> and <code>object</code> in the assignability graph.</li>
    <li>Explain why a read-only array does not fit a mutable one while a read-only property does.</li>
    <li>Explain why <code>reduce(..., [])</code> infers <code>never[]</code> and how to give the call its missing context.</li>
  </ul>
</div>`,
};
