import type { Chapter } from "../types";

export const tsMigratingJs: Chapter = {
  id: "ts-migrating-js",
  num: "A8",
  title: "Migrating a JS codebase to TypeScript",
  short: "Migrating from JS",
  levels: ["advanced"],
  prerequisites: ["ts-tsconfig-real-projects", "ts-third-party-types", "ts-testing-typed-code"],
  practice: [
    "ex-tsmigr-migration-waves",
    "ex-tsmigr-escape-count",
    "ex-tsmigr-any-ratchet",
    "ex-tsmigr-strict-eligible",
  ],
  ready: true,
  subtitle:
    "Move a working JavaScript codebase to strict TypeScript one file at a time, with the build green after every commit and a number that shows how far you have left.",
  body: `<h3>Why migrations stall, and the shape of one that finishes</h3>
<p>
  A JavaScript codebase that pays salaries cannot stop for a month while
  someone rewrites it. The team keeps shipping features, the main branch
  keeps deploying, and the migration has to happen <em>underneath</em>
  that work, in pieces small enough to review and merge in a day.
</p>
<p>
  The obvious plan, "rename every file to <code>.ts</code> on a branch
  and fix the errors", fails for a predictable reason. The rename
  produces thousands of errors at once. While someone works through
  them, everyone else keeps changing the JavaScript on main, so the
  branch drifts and every rebase reopens files that were already fixed.
  Big-bang branches either merge with a pile of <code>@ts-ignore</code>
  comments or are abandoned.
</p>
<p>
  Migrations that finish share one shape. Each step is a small commit
  that leaves the build green: the code compiles, the tests pass, and
  the product behaves exactly as before. The compiler accepts a mix of
  <code>.js</code> and <code>.ts</code> files for as long as the
  migration lasts. Strictness rises in stages instead of all at once.
  And there is a number, such as files left in JavaScript or escape
  hatches left in TypeScript, that goes down every week and that CI
  stops from going back up. The rest of this chapter builds each of
  those pieces.
</p>
<p>
  Before changing anything, measure three things, because each one
  shapes the plan. <b>The import graph</b>: which file imports which,
  because it decides the order. <b>The tests</b>: a rename should
  change no behaviour, and tests are how you prove that
  (<a href="/typescript/ts-testing-typed-code">Testing typed code</a>,
  I11, covers running them over mixed code). <b>The definition of
  done</b>, written down on day one, so nobody argues later about
  whether 95% counts.
</p>

<h3>allowJs: one program, two languages</h3>
<p>
  By default the compiler ignores <code>.js</code> files. A TypeScript
  file that imports one gets no types for it, and under
  <code>strict</code> that is an error:
</p>
<pre><code><span class="c">// src/text.js (still JavaScript)</span>
export function slug(title) {
  return title.toLowerCase().replace(/\\s+/g, "-");
}

<span class="c">// src/main.ts (the first converted file)</span>
import { slug } from "./text.js";
const id: number = slug("Hello World");</code></pre>
<pre><code>src/main.ts(1,22): error TS7016: Could not find a declaration file for module './text.js'. '/app/src/text.js' implicitly has an 'any' type.</code></pre>
<p>
  <code>"allowJs": true</code> puts JavaScript files into the program.
  The compiler parses them, infers what it can, and lets TypeScript
  files import them. That is what makes an incremental migration
  possible: any file can be converted while its neighbours stay
  JavaScript.
</p>
<p>
  With <code>allowJs</code> on, the error above disappears, and so does
  something more important. <code>slug</code> has a parameter with no
  type, so the compiler gives <code>title</code> the type
  <code>any</code>, and <code>title.toLowerCase()...</code> is
  <code>any</code> too. The line <code>const id: number = slug(...)</code>
  compiles, although <code>slug</code> returns a string. Inference
  inside JavaScript stops at untyped parameters, so a
  JavaScript module usually looks like <code>any</code> from the
  outside. Keep that in mind: a TypeScript file surrounded by JavaScript
  neighbours is checked far less than it looks.
</p>
<p>
  If the compiler also emits JavaScript, <code>allowJs</code> needs an
  <code>outDir</code>, otherwise it would write
  <code>text.js</code> over its own input:
</p>
<pre><code>error TS5055: Cannot write file '/app/src/text.js' because it would overwrite input file.</code></pre>
<p>
  Most projects avoid it with <code>noEmit</code>: a bundler builds,
  and <code>tsc</code> only checks (B1). <code>checkJs</code>, which also
  reports errors <em>inside</em> JavaScript files, and the per-file
  <code>// @ts-check</code> comment are covered in
  <a href="/typescript/ts-third-party-types">Working with third-party
  types</a> (I9); this chapter uses them as a migration tool below.
</p>

<h3>Choosing an order: leaf-first or entry-first</h3>
<p>
  Every converted file depends on the files it imports. If those are
  still JavaScript, the new file sees mostly <code>any</code> at its
  edges, as <code>slug</code> just showed. If they are already
  TypeScript, it sees real types, and the checker can catch real
  mistakes in it straight away.
</p>
<p>
  That observation gives the default order. <b>Leaf-first</b> (also
  called bottom-up) starts with files that import nothing from the
  codebase: utilities, formatters, constants. Then come files whose
  imports are all converted, and so on up to the entry points. Each file
  is converted exactly once, and when you convert it, everything below
  it already has types.
</p>
<p>
  <b>Entry-first</b> (top-down) starts at <code>app.js</code> or the
  route handlers and works down. It puts TypeScript where the team
  works most, which helps morale, but each converted file sits on
  JavaScript, so it gets little checking, and every later conversion
  below it can change the types it sees and reopen it. Teams that go
  top-down usually write declaration files for the modules underneath
  first, which is really typing the boundaries early (a later section).
</p>

<h4>Dry run: leaf-first order over a small shop</h4>
<p>
  Eight files. Each row of the graph says what a file imports from the
  codebase (packages do not count):
</p>
<pre><code>app.js     imports router.js, cart.js
router.js  imports pages.js, log.js
cart.js    imports api.js, money.js, log.js
api.js     imports http.js, log.js
pages.js   imports money.js
http.js, log.js, money.js  import nothing</code></pre>
<p>
  The rule for each round: a file is <b>ready</b> when every file it
  imports was converted in an earlier round. Convert all ready files,
  then look again.
</p>
<table>
  <tr><th>Round</th><th>Already converted</th><th>Ready now</th><th>Still waiting, and on what</th></tr>
  <tr><td>1</td><td>none</td><td><code>http</code>, <code>log</code>, <code>money</code></td><td><code>api</code> (http, log), <code>pages</code> (money), <code>cart</code>, <code>router</code>, <code>app</code></td></tr>
  <tr><td>2</td><td>http, log, money</td><td><code>api</code>, <code>pages</code></td><td><code>cart</code> (api), <code>router</code> (pages), <code>app</code></td></tr>
  <tr><td>3</td><td>+ api, pages</td><td><code>cart</code>, <code>router</code></td><td><code>app</code> (cart, router)</td></tr>
  <tr><td>4</td><td>+ cart, router</td><td><code>app</code></td><td>nothing</td></tr>
</table>
<p class="sub">
  Four waves for eight files. Files in the same wave do not depend on
  each other, so a wave can be split among people and merged in any
  order. <code>log</code> is imported by three files, so converting it
  in wave 1 gives types to the most code; among ready files, prefer the
  ones with the most importers.
</p>

<figure>
  <svg viewBox="0 0 700 380" class="dg" role="img" aria-label="Import graph of eight files arranged in four rows, one per conversion wave: http, log and money at the bottom in wave 1, api and pages in wave 2, cart and router in wave 3, app at the top in wave 4. Arrows point from each file to the files it imports.">
    <g class="rough">
      <rect class="box" x="280" y="20" width="120" height="40" rx="8" />
      <rect class="box" x="170" y="110" width="120" height="40" rx="8" />
      <rect class="box" x="390" y="110" width="120" height="40" rx="8" />
      <rect class="boxy" x="60" y="200" width="120" height="40" rx="8" />
      <rect class="boxy" x="480" y="200" width="120" height="40" rx="8" />
      <rect class="boxg" x="60" y="300" width="120" height="40" rx="8" />
      <rect class="boxg" x="280" y="300" width="120" height="40" rx="8" />
      <rect class="boxg" x="480" y="300" width="120" height="40" rx="8" />
    </g>
    <line class="ln" x1="320" y1="60" x2="240" y2="107" marker-end="url(#arrow)" />
    <line class="ln" x1="360" y1="60" x2="440" y2="107" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="150" x2="140" y2="197" marker-end="url(#arrow)" />
    <line class="ln" x1="250" y1="150" x2="320" y2="297" marker-end="url(#arrow)" />
    <line class="ln" x1="480" y1="150" x2="530" y2="197" marker-end="url(#arrow)" />
    <line class="ln dash" x1="410" y1="150" x2="160" y2="297" marker-end="url(#arrow)" />
    <line class="ln" x1="440" y1="150" x2="360" y2="297" marker-end="url(#arrow)" />
    <line class="ln" x1="120" y1="240" x2="120" y2="297" marker-end="url(#arrow)" />
    <line class="ln" x1="540" y1="240" x2="540" y2="297" marker-end="url(#arrow)" />
    <line class="ln" x1="500" y1="240" x2="390" y2="297" marker-end="url(#arrow)" />
    <text class="lbl" x="340" y="45" text-anchor="middle">app</text>
    <text class="lbl" x="230" y="135" text-anchor="middle">router</text>
    <text class="lbl" x="450" y="135" text-anchor="middle">cart</text>
    <text class="lbl" x="120" y="225" text-anchor="middle">pages</text>
    <text class="lbl" x="540" y="225" text-anchor="middle">api</text>
    <text class="lbl" x="120" y="325" text-anchor="middle">money</text>
    <text class="lbl" x="340" y="325" text-anchor="middle">log</text>
    <text class="lbl" x="540" y="325" text-anchor="middle">http</text>
    <text class="sm" x="620" y="45">wave 4</text>
    <text class="sm" x="620" y="135">wave 3</text>
    <text class="sm" x="620" y="225">wave 2</text>
    <text class="sm" x="620" y="325">wave 1</text>
  </svg>
  <figcaption>An arrow points from a file to a file it imports. Leaf-first conversion goes from the bottom row up: by the time a file is converted, every arrow leaving it lands on TypeScript.</figcaption>
</figure>

<p>
  The rounds are an algorithm you can run on your real graph. Tools
  such as bundlers and dependency linters can print the import graph as
  JSON; feed it to a function like this one:
</p>
<div class="try"><pre><code>function conversionWaves(graph) {
  const files = Object.keys(graph);
  const internal = new Set(files);
  const done = new Set();
  const waves = [];
  while (true) {
    const ready = files.filter((f) =&gt;
      !done.has(f) &amp;&amp;
      graph[f].every((dep) =&gt; dep === f || !internal.has(dep) || done.has(dep))
    );
    if (ready.length === 0) break;
    waves.push(ready.sort());
    ready.forEach((f) =&gt; done.add(f));
  }
  return { waves, stuck: files.filter((f) =&gt; !done.has(f)) };
}

const shop = {
  "app.js": ["router.js", "cart.js"],
  "router.js": ["pages.js", "log.js"],
  "cart.js": ["api.js", "money.js", "log.js", "lodash"],
  "api.js": ["http.js", "log.js"],
  "pages.js": ["money.js"],
  "http.js": [], "log.js": [], "money.js": [],
};
const plan = conversionWaves(shop);
plan.waves.forEach((w, i) =&gt; console.log("wave " + (i + 1) + ": " + w.join(", ")));
console.log("stuck: " + JSON.stringify(plan.stuck));</code></pre></div>
<p>
  <code>lodash</code> is not a key of the graph, so it is treated as a
  package and ignored. Collecting each wave before marking any of it
  done matters: marking files done while scanning would let a file join
  the same wave as one of its own imports.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output (the function is the one above)</p>
  <pre><code>function conversionWaves(graph) {
  const files = Object.keys(graph);
  const internal = new Set(files);
  const done = new Set();
  const waves = [];
  while (true) {
    const ready = files.filter((f) =&gt;
      !done.has(f) &amp;&amp;
      graph[f].every((dep) =&gt; dep === f || !internal.has(dep) || done.has(dep))
    );
    if (ready.length === 0) break;
    waves.push(ready.sort());
    ready.forEach((f) =&gt; done.add(f));
  }
  return { waves, stuck: files.filter((f) =&gt; !done.has(f)) };
}

const graph = {
  "main.js": ["auth.js", "ui.js"],
  "auth.js": ["session.js"],
  "session.js": ["auth.js", "store.js"],
  "ui.js": ["store.js"],
  "store.js": [],
};
const r = conversionWaves(graph);
console.log(JSON.stringify(r.waves));
console.log(JSON.stringify(r.stuck));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>[["store.js"],["session.js","ui.js"],["auth.js"],["main.js"]]</code> then <code>[]</code></li>
    <li data-choice="b"><code>[["store.js"],["ui.js"]]</code> then <code>["auth.js","session.js"]</code></li>
    <li data-choice="c"><code>[["store.js"],["ui.js"]]</code> then <code>["main.js","auth.js","session.js"]</code></li>
    <li data-choice="d">It never stops, because <code>auth</code> and <code>session</code> wait for each other</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>auth</code> waits for <code>session</code> and
      <code>session</code> waits for <code>auth</code>, so neither is
      ever ready. <code>main</code> waits for <code>auth</code>, so it is
      stuck too. The loop stops on the first round that finds nothing
      ready, which is why it terminates. The stuck list keeps the
      graph's key order, which is why <code>main.js</code> comes first.
      A cycle is converted as one unit, in one commit, or broken first
      by moving the shared piece into a new leaf module.
    </p>
  </div>
</div>

<h3>JSDoc as a stepping stone</h3>
<p>
  Sometimes a file cannot be renamed yet. A script runs directly under
  Node with no build step, or a folder belongs to another team, or the
  file is a leaf that dozens of others import and you want its types
  now without a risky rename. JSDoc fills the gap. Add
  <code>// @ts-check</code> and annotate the exported functions, and
  the types flow out to every TypeScript importer:
</p>
<pre><code><span class="c">// src/text.js</span>
<span class="c">// @ts-check</span>
<span class="c">/** @param {string} title */</span>
export function slug(title) {
  return title.toLowerCase().replace(/\\s+/g, "-");
}</code></pre>
<pre><code>src/main.ts(2,7): error TS2322: Type 'string' is not assignable to type 'number'.</code></pre>
<p>
  The same <code>main.ts</code> that compiled silently a moment ago now
  reports the bug, because <code>slug</code> returns
  <code>string</code> instead of <code>any</code>. One annotation on
  a leaf fixed every caller.
</p>
<p>
  Use JSDoc for a leaf that has to stay JavaScript for a while, and for
  build scripts and config files that may stay JavaScript for good. It
  is a poor long-term home for application code: generics, overloads
  and type-only declarations are clumsy in comments, and the comments
  drift away from the code under them more easily than inline
  annotations do. When a JSDoc file is finally renamed, its comment
  types become annotations almost mechanically, and editors offer a
  quick fix for it. The tags themselves are listed in I9.
</p>

<h3>Converting one file: rename, then type</h3>
<p>
  Convert a file in two commits, never one. The first commit only
  renames <code>bus.js</code> to <code>bus.ts</code>, using
  <code>git mv</code>, and adds whatever the compiler needs to pass,
  often nothing. The second commit adds real types. Two reasons. Git
  works out renames by comparing file contents, so a rename and a
  rewrite in one commit can show up as a deleted file plus a new one,
  which breaks <code>git log --follow</code> and blame. And a reviewer
  can approve a pure rename in seconds, while a rename mixed with typing
  hides every behaviour change inside a diff of the whole file.
</p>
<p>
  Imports usually need no change. Under the <code>nodenext</code> and
  <code>bundler</code> resolution modes, <code>import "./bus.js"</code>
  finds <code>bus.ts</code> (I7 explained why you write the
  <code>.js</code>); under <code>bundler</code>, extensionless imports
  find it too.
</p>
<p>
  Here is a typical piece of old JavaScript, an event bus:
</p>
<pre><code>const handlers = {};

export function on(name, fn) {
  (handlers[name] = handlers[name] || []).push(fn);
}

export function emit(name) {
  const args = Array.prototype.slice.call(arguments, 1);
  (handlers[name] || []).forEach(function (fn) {
    fn.apply(this, args);
  }, this);
}

export function Channel(name) {
  this.name = name;
}
Channel.prototype.send = function (msg) {
  emit(this.name, msg);
};</code></pre>
<p>
  As <code>bus.js</code> under <code>allowJs</code>, TypeScript callers
  compile. Renamed to <code>bus.ts</code> with <code>strict</code> on,
  the same text gives fifteen errors. They fall into five kinds:
</p>
<pre><code>src/app.ts(2,15): error TS2554: Expected 1 arguments, but got 2.
src/app.ts(3,14): error TS7009: 'new' expression, whose target lacks a construct signature, implicitly has an 'any' type.
src/bus.ts(3,20): error TS7006: Parameter 'name' implicitly has an 'any' type.
src/bus.ts(4,4): error TS7053: Element implicitly has an 'any' type because expression of type 'any' can't be used to index type '{}'.
src/bus.ts(10,14): error TS2683: 'this' implicitly has type 'any' because it does not have a type annotation.
<span class="c">... ten more of the same five kinds</span></code></pre>
<p>
  Why did the JavaScript version pass? Inside <code>.js</code> files
  the checker is lenient on purpose. A function that reads
  <code>arguments</code> is treated as taking any number of arguments,
  a function that assigns <code>this.name</code> is treated as a
  constructor, and checking stays off unless you ask for it. A
  <code>.ts</code> file gets none of that, which is why the rename
  commit alone can produce a wall of errors.
</p>
<p>
  So the rename commit needs a policy for those errors. Fixing all of
  them is the second commit's job. In the first, either keep the file
  out of the strict flags for now (the per-directory configs later
  make that possible), or silence each error with a comment that CI
  counts. The comments are covered under "Handling any honestly"; the
  next two sections cover the fixes.
</p>

<h3>Type the module boundaries first</h3>
<p>
  A module has a small surface, its exports, and a large inside. The
  surface is what other files see. If <code>on</code> and
  <code>emit</code> have precise types, every caller is checked from
  that moment, even if the inside still uses loose types. If the inside
  is perfect and the exports are <code>any</code>, no caller benefits
  at all. So the second commit starts at the exports:
</p>
<pre><code>export interface Events {
  saved: { id: number };
  closed: undefined;
}
type Handler&lt;K extends keyof Events&gt; = (payload: Events[K]) =&gt; void;

<span class="c">// any: one Map cannot tie each key to its own handler type; on() and emit() enforce it</span>
const handlers = new Map&lt;keyof Events, Handler&lt;any&gt;[]&gt;();

export function on&lt;K extends keyof Events&gt;(name: K, fn: Handler&lt;K&gt;): void {
  const list = handlers.get(name) ?? [];
  list.push(fn);
  handlers.set(name, list);
}

export function emit&lt;K extends keyof Events&gt;(name: K, payload: Events[K]): void {
  for (const fn of handlers.get(name) ?? []) fn(payload);
}</code></pre>
<pre><code>src/app.ts(4,17): error TS2322: Type 'string' is not assignable to type 'number'.
src/app.ts(5,6): error TS2345: Argument of type '"deleted"' is not assignable to parameter of type 'keyof Events'.</code></pre>
<p>
  Callers that passed a string id or misspelled an event name are now
  caught. One explicit <code>any</code> is left inside, with a comment
  saying why, behind a boundary that does not leak it. That is the
  trade this chapter keeps making: strict edges first, perfect insides
  later or never.
</p>
<p>
  Notice also what changed at runtime. The old <code>emit</code>
  forwarded its own <code>this</code> to every handler, and the new one
  calls <code>fn(payload)</code> with none. Called as a plain imported
  function, the old <code>emit</code> had <code>this</code> equal to
  <code>undefined</code> anyway, so nothing changes, <em>unless</em>
  some caller used <code>emit.call(obj, ...)</code>. Search for that
  before you simplify. Typing commits are where behaviour changes sneak
  in.
</p>
<p>
  The most valuable boundaries are where data enters the program: HTTP
  responses, <code>JSON.parse</code>, local storage, message queues.
  Without a type there, the value is <code>any</code> and flows
  through the program with nobody checking it:
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output. tsc reports no errors for this code.</p>
  <pre><code>interface Price {
  cents: number;
}
<span class="c">// what the old JavaScript fetch helper returned, with no type</span>
const fromApi: any = { cents: "250" };

const price: Price = fromApi;
const withTax = price.cents + 50;
console.log(withTax, typeof withTax);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>300 number</code></li>
    <li data-choice="b"><code>25050 string</code></li>
    <li data-choice="c">A <code>TypeError</code>, because <code>cents</code> is not a number</li>
    <li data-choice="d">Nothing: the annotation stops the program at the assignment</li>
  </ul>
  <div class="predict__why">
    <p>
      <code>any</code> is assignable to every type, so the checker
      accepts <code>Price</code> on trust. Types are erased before the
      code runs, so nothing checks the value either, and
      <code>"250" + 50</code> concatenates. Annotating the boundary
      without validating it only moves the lie. At a real data boundary,
      validate at runtime
      (<a href="/typescript/ts-runtime-validation">Runtime validation
      with Zod</a>, I3) or at least type the value as
      <code>unknown</code> and narrow it.
    </p>
  </div>
</div>

<h3>Dynamic patterns the checker rejects</h3>
<p>
  Old JavaScript leans on patterns the checker reads differently once a
  file is TypeScript. Each one in the bus had its own error code, and
  each has a standard fix.
</p>
<h4>String-keyed maps (TS7053)</h4>
<p>
  <code>const handlers = {}</code> gives <code>handlers</code> the type
  <code>{}</code>, an object with no known keys, so indexing it with a
  string is an error. Say what the object really is: a
  <code>Record&lt;string, Handler[]&gt;</code> if keys are open, or a
  <code>Map</code>, which is usually better for a lookup table that is
  added to at runtime because its <code>get</code> admits a miss with
  <code>| undefined</code>. If the keys are a known set, a union or an
  interface (like <code>Events</code> above) checks the names too.
</p>
<h4>arguments (TS2554)</h4>
<p>
  A <code>.ts</code> function's parameter list is its contract, so
  <code>emit(name)</code> takes exactly one argument and
  <code>emit("saved", doc)</code> is an error. Replace
  <code>arguments</code> with a rest parameter,
  <code>emit(name: string, ...args: unknown[])</code>, which also
  removes the <code>Array.prototype.slice.call</code> dance: rest
  parameters are real arrays.
</p>
<h4>this in plain functions (TS2683, TS7009)</h4>
<p>
  A function that writes <code>this.name</code> and is called with
  <code>new</code> is a class in disguise; convert it to a
  <code>class</code>, which is what TS7009 is asking for. For a
  function meant to be borrowed as a method, declare
  <code>this</code> as a fake first parameter. It is erased from the
  output, and the checker then guards every call:
</p>
<pre><code>interface Account { balance: number }
function deposit(this: Account, amount: number) {
  this.balance += amount;
  return this.balance;
}
const acct = { balance: 10, deposit };
acct.deposit(5);            <span class="c">// fine: this is acct</span>
const loose = acct.deposit;
loose(5);                   <span class="c">// error below</span></code></pre>
<pre><code>d/acct.ts(9,1): error TS2684: The 'this' context of type 'void' is not assignable to method's 'this' of type 'Account'.</code></pre>
<p>
  That is the detached-method bug from
  <a href="/notes/this-keyword">The this keyword</a>, caught before it
  runs.
</p>
<h4>Mixins copied onto prototypes (TS2339)</h4>
<p>
  <code>Object.assign(Doc.prototype, Serializable)</code> adds methods
  at runtime, but the class type does not change, so
  <code>new Doc("a").toJSON()</code> fails with
  <code>Property 'toJSON' does not exist on type 'Doc'</code>. Two
  fixes keep the runtime as it is. Declare the added members with an
  interface of the same name, which merges into the class type
  (<code>interface Doc { toJSON(): { id: string } }</code>); this is
  honest only if the <code>Object.assign</code> line really runs
  before any use. Or rewrite the mixin as a function that takes a class
  and returns a subclass,
  <code>function Timestamped&lt;B extends Ctor&gt;(Base: B) { return class extends Base { ... } }</code>,
  which the checker understands fully. The first is a migration step,
  the second is the destination.
</p>
<h4>Expando objects and functions</h4>
<p>
  Adding properties to an object or function after creating it
  (<code>registry.save = ...</code>, <code>fn.cache = new Map()</code>)
  is accepted in JavaScript files. In TypeScript, declare the full shape
  up front: build the object in one literal, or give it an interface.
  TypeScript does allow properties assigned to a function declaration
  in the same file, so <code>fn.cache</code> on a
  <code>function fn</code> often survives the rename unchanged.
</p>

<h3>Libraries without types</h3>
<p>
  Third-party code is a boundary you do not own. Check, in order,
  whether the package ships its own declarations, whether
  <code>@types/&lt;name&gt;</code> exists, and only then write your
  own. All three, plus the TS7016 error that sends you looking, are in
  I9. Two migration-specific habits:
</p>
<ul>
  <li>
    Start an untyped package with the shorthand
    <code>declare module "legacy-charts";</code> in a
    <code>.d.ts</code>. It makes every import <code>any</code>, which is
    honest only if you count it. Then replace it, one export at a time,
    with real declarations for just the functions you call. Nobody
    needs to type the whole library.
  </li>
  <li>
    Wrap the library in one module of your own,
    <code>charts.ts</code>, typed precisely, and import that everywhere
    else. The untyped surface shrinks to one file, and replacing the
    library later touches one file.
  </li>
</ul>

<h3>Turning on strict in stages</h3>
<p>
  <code>strict</code> is nine flags, listed in
  <a href="/typescript/ts-setup-compiler">Setup &amp; the compiler</a>
  (B1). An explicit flag beats the umbrella, so
  <code>"strict": true, "strictNullChecks": false</code> is every check
  except one. A migration turns them on one at a time, and the
  cheapest way to plan the order is to count. For each flag, run the
  checker with that flag added and count the errors:
</p>
<pre><code>for flag in noImplicitAny strictNullChecks noImplicitThis useUnknownInCatchVariables; do
  printf "%s " "$flag"
  npx tsc --noEmit --pretty false --$flag | grep -c "error TS"
done</code></pre>
<p>
  A rough pattern holds in most codebases.
  <code>alwaysStrict</code>, <code>strictBindCallApply</code>,
  <code>strictFunctionTypes</code>, <code>useUnknownInCatchVariables</code>
  and <code>strictBuiltinIteratorReturn</code> usually produce few
  errors and can go on early, together. <code>noImplicitThis</code>
  finds the patterns from the last section. <code>noImplicitAny</code>
  is large but mechanical, since each error is a missing annotation.
  <code>strictNullChecks</code> is usually the largest and the most
  valuable, because every error is a place where
  <code>undefined</code> might really arrive.
  <code>strictPropertyInitialization</code> comes last, because the
  compiler refuses it without <code>strictNullChecks</code> (error
  TS5052). Trust your own counts over this pattern.
</p>

<h4>Per-directory configs</h4>
<p>
  A flag with three thousand errors cannot be fixed in one pull
  request. The way through is a stricter config for part of the code. A
  <code>tsconfig.json</code> inside <code>src/core</code> extends the
  root and adds the flag:
</p>
<pre><code>{
  "extends": "../../tsconfig.json",
  "compilerOptions": { "strictNullChecks": true },
  "include": ["."]
}</code></pre>
<p>
  CI runs both: <code>tsc -p tsconfig.json &amp;&amp; tsc -p src/core/tsconfig.json</code>.
  The editor uses the nearest config, so people working in
  <code>src/core</code> see the strict errors as they type. When
  <code>src/core</code> is clean, add the next folder, and when every
  folder has the flag, move it into the root config and delete the
  small ones.
</p>
<div class="warn">
  <span class="ttl">&#9888; The import closure</span>
  A config checks every file in its program, and the program contains
  every file the included files import. If <code>src/core/price.ts</code>
  imports <code>src/ui/format.ts</code>, the strict core config reports
  errors in <code>format.ts</code> too, although
  <code>include</code> named only <code>src/core</code>:
  <pre><code>$ tsc -p src/core/tsconfig.json
src/ui/format.ts(1,96): error TS18048: 'first' is possibly 'undefined'.</code></pre>
  So a folder can go strict only when everything it imports already
  passes, which is the leaf-first rule again. Pick folders low in the
  graph first.
</div>
<p>
  For finer steps, list files instead of folders: a
  <code>tsconfig.strict.json</code> whose <code>files</code> array
  names every file that passes, with a script that adds a file once
  it and its whole import closure are clean. That is the fourth
  exercise. Where the split follows package lines, project references
  (I8) give each package its own flags and check each package against
  the others' declaration files rather than their source.
</p>

<h3>Handling any honestly</h3>
<p>
  <code>any</code> during a migration is fine. Hidden <code>any</code>
  is not. There are two kinds. <b>Implicit</b> <code>any</code> is the
  type the compiler gives silently when it cannot infer one, such as an
  unannotated parameter. Nobody chose it, and nobody can find it with a
  search. <b>Explicit</b> <code>any</code> is written in the code, so
  it is a visible, searchable decision.
</p>
<p>
  <code>noImplicitAny</code> turns every implicit <code>any</code> into
  an error. Turning it on early, even before the other flags, converts
  invisible debt into visible debt: each error is fixed with a real type
  or with an explicit <code>any</code> that can be counted. Some teams
  give the "not yet typed" kind its own name,
  <code>type TODO_any = any</code>, so a search separates the debt
  from the few deliberate uses like the <code>Map</code> in the bus.
</p>
<p>
  Suppression comments need the same care. <code>// @ts-ignore</code>
  hides whatever error is on the next line, forever, including errors
  that appear there later. <code>// @ts-expect-error</code> hides it
  too, but reports an error of its own when there is nothing left to
  hide:
</p>
<pre><code>src/c.ts(1,1): error TS2578: Unused '@ts-expect-error' directive.</code></pre>
<p>
  So when someone fixes the underlying problem, the compiler tells them
  to delete the comment. In a migration, prefer
  <code>@ts-expect-error</code> with a short reason after it, and treat
  <code>@ts-ignore</code> as a review finding. Lint rules can enforce
  both choices (typescript-eslint has rules for explicit
  <code>any</code> and for these comments), but a lint rule only says
  yes or no, and a migration needs a number.
</p>

<h4>A ratchet in CI</h4>
<p>
  A <b>ratchet</b> is a check that lets a number move in one direction
  only. Count the escape hatches (explicit <code>any</code>,
  <code>@ts-ignore</code>, <code>@ts-expect-error</code>) in every file
  and commit the counts as a baseline file. On every build, count
  again. If any file's count went up, fail the build. If counts went
  down, write the lower numbers into the baseline, so the improvement
  can never be undone. Nobody has to fix everything at once; nobody can
  make it worse.
</p>
<p>
  Compare per file, not in total:
</p>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const baseline = { "cart.ts": 4, "api.ts": 0 };
const current = { "cart.ts": 1, "api.ts": 2 };

const total = (counts) =&gt; Object.values(counts).reduce((a, b) =&gt; a + b, 0);
console.log(total(current) &lt;= total(baseline));
console.log(JSON.stringify(Object.keys(current).filter((f) =&gt; current[f] &gt; (baseline[f] ?? 0))));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true</code> then <code>["api.ts"]</code></li>
    <li data-choice="b"><code>false</code> then <code>["api.ts"]</code></li>
    <li data-choice="c"><code>true</code> then <code>[]</code></li>
    <li data-choice="d"><code>false</code> then <code>["cart.ts","api.ts"]</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The total fell from 4 to 3, so a total-only ratchet passes. But
      <code>api.ts</code>, which was clean, gained two escape hatches.
      Someone fixed three in <code>cart.ts</code> and, in the same pull
      request, added two new ones elsewhere; the total hides that. A
      per-file check names the file that got worse.
    </p>
  </div>
</div>
<p>
  A text scan, like the second exercise, is quick and good enough for
  explicit <code>any</code> and comments. It cannot see an
  <code>any</code> that arrives through inference, from an untyped
  import or a <code>JSON.parse</code>. Tools that ask the checker for
  the type of every identifier can measure that too, as a percentage of
  typed identifiers; they are slower but measure what you actually care
  about. Both kinds of number work with the same ratchet.
</p>

<h3>Keeping the build green while files move</h3>
<p>
  The migration runs for months alongside feature work, so every rule
  here protects the main branch.
</p>
<ul>
  <li>
    <b>Type-check as its own CI step.</b> Bundlers that strip types
    (esbuild, SWC, Babel) compile <code>.ts</code> files without
    checking them, so a broken type would still build. Run
    <code>tsc --noEmit</code> in CI, as B1 set up, and make it required.
  </li>
  <li>
    <b>Keep renames behaviour-free.</b> A file that only gained type
    annotations runs exactly as before, because types are erased. A few
    TypeScript features do generate code: <code>enum</code>,
    <code>namespace</code> with values, and constructor parameter
    properties. The <code>erasableSyntaxOnly</code> flag reports those
    (error TS1294), which keeps migration commits to "add types, change
    nothing" and keeps the files runnable by tools that only strip
    types.
  </li>
  <li>
    <b>Run the tests on every commit.</b> The test runner has to accept
    both kinds of file, and test files migrate like any other file
    (I11).
  </li>
  <li>
    <b>Keep pull requests small and single-purpose.</b> One wave, or
    one folder, or one flag in one folder. Never mix a migration change
    with a feature, so a revert removes exactly one thing.
  </li>
  <li>
    <b>Stop new JavaScript.</b> From the first week, new files are
    TypeScript. A CI check that fails when a new <code>.js</code> file
    appears under <code>src</code> does this without arguments in
    review.
  </li>
</ul>

<h3>Codemods and tools</h3>
<p>
  A <b>codemod</b> is a program that edits source code: it parses each
  file, changes the syntax tree, and prints the file back. For a large
  codebase the mechanical half of a migration (renaming files, adding
  annotations the compiler could infer, rewriting
  <code>require</code> to <code>import</code>) is cheaper to write
  once as a codemod than to do by hand ten thousand times.
</p>
<p>
  <b>ts-migrate</b>, which Airbnb open-sourced, is the best-known one
  for this job. Pointed at a JavaScript project, it renames the files
  to <code>.ts</code> or <code>.tsx</code> and runs a series of
  plugins over them that add the types they can work out. Wherever an
  error remains, it inserts an explicit <code>any</code> or a
  suppression comment, so the project compiles on day one. What it
  produces is TypeScript in name: every remaining problem is now an
  explicit, countable marker. That is useful, as long as the team
  treats the markers as the backlog and puts a ratchet on them that
  same day. Without the ratchet, the codemod's output becomes the
  permanent state of the codebase.
</p>
<p>
  Editors add smaller help: quick fixes that infer a parameter's type
  from its uses, or turn JSDoc into annotations. For changes specific
  to your codebase, a codemod written with a general tool such as
  jscodeshift or the TypeScript compiler API (A9) can rewrite one
  pattern everywhere, for example every <code>Object.assign</code>
  mixin into a mixin function. Whatever the tool, read a sample of its
  output before merging, and measure the escape-hatch count before and
  after.
</p>

<h3>Team process</h3>
<p>
  On a team of more than a few people, a migration is coordination
  work as much as typing work.
</p>
<ul>
  <li>
    <b>Owners per folder.</b> The team that owns a folder converts it,
    because they know what the loose code was meant to do. A code owners
    file (GitHub and GitLab both support one) routes the reviews to
    them.
  </li>
  <li>
    <b>One migration guide.</b> A short page in the repository: the
    order, the commit split (rename, then type), the preferred fixes for
    the patterns above, when <code>any</code> is acceptable and how to
    mark it. Without it, ten people invent ten styles.
  </li>
  <li>
    <b>Review rules.</b> Rename pull requests get a fast, shallow
    review. Typing pull requests get a careful one, focused on runtime
    changes and on new casts (<code>as</code>) as much as new
    <code>any</code>: a cast is an escape hatch the counters above
    miss.
  </li>
  <li>
    <b>A visible number.</b> Files left in JavaScript and the escape
    hatch total, on a chart that moves weekly. It keeps the migration on
    the agenda.
  </li>
  <li>
    <b>A pace.</b> A little every sprint beats a heroic month.
  </li>
</ul>

<h3>How to know it is done</h3>
<p>
  "Done" is a checklist, decided at the start:
</p>
<ol>
  <li>No <code>.js</code> files left in the application source, except
    ones kept on purpose (config files, a build script), and each of
    those listed.</li>
  <li><code>allowJs</code> removed from the main config. If the build
    still passes, nothing depended on JavaScript files.</li>
  <li><code>"strict": true</code> in the root config with no flag turned
    off, and the per-directory and per-file strict configs deleted.</li>
  <li>The escape-hatch count at the target the team agreed (rarely zero;
    some <code>any</code> is deliberate) and still under the ratchet, so
    it cannot creep back.</li>
  <li>The migration scaffolding gone: <code>TODO_any</code> aliases,
    temporary <code>declare module</code> shorthands, the baseline file
    if the count reached zero.</li>
</ol>
<p>
  Keep the ratchet and the "no new JavaScript" check in CI afterwards:
  they are cheap and stop slow decay.
</p>

<h3>Interview questions</h3>
<p>
  Migration questions come up for senior roles, often as "tell me how
  you would", which rewards a plan with an order and a measure.
</p>

<h4>1. How would you migrate a large JavaScript codebase to TypeScript?</h4>
<p>
  <b>Model answer.</b> "Incrementally, with the build green after every
  commit. I turn on <code>allowJs</code> so both languages live in one
  program, add <code>tsc --noEmit</code> as a required CI step, and
  stop new JavaScript files. Then I convert leaf-first from the import
  graph, in waves, each file in a rename commit and a typing commit,
  typing exports first. Strict flags go on one at a time, per directory
  where a flag has too many errors. Escape hatches are counted per file
  with a ratchet in CI, and done is a checklist we agree on at the
  start."
</p>
<p>
  <b>Follow-up: why not rename everything at once on a branch?</b> "The
  rename produces thousands of errors, and while they are being fixed,
  main keeps changing the JavaScript, so the branch keeps falling
  behind and old fixes get reopened in every rebase. It also mixes
  thousands of small behaviour risks into one unreviewable diff. Small
  green steps merge continuously and can be reverted one at a time."
</p>

<h4>2. Leaf-first or entry-first, and what about cycles?</h4>
<p>
  <b>Model answer.</b> "Leaf-first by default. A file converted after
  its imports sees real types at its edges, so the checker is useful in
  it immediately, and it is never reopened when something below it is
  converted. Entry-first files sit on JavaScript that looks like
  <code>any</code> from outside, so they get little checking. Among
  ready files I prefer the ones with the most importers."
</p>
<p>
  <b>Follow-up: what happens with a circular import?</b> "No file in
  the cycle ever becomes ready, because each waits for another. Either
  convert the whole cycle in one commit, or break it first by moving
  what both files share into a new leaf module, which is usually a
  design improvement anyway. Files that import the cycle wait until it
  is done."
</p>

<h4>3. A teammate adds a strict tsconfig inside one folder. Why do errors appear in files outside it?</h4>
<p>
  <b>Model answer.</b> "The program is the included files plus
  everything they import. <code>include</code> only picks the starting
  points; the checker then reports errors in every source file it
  loaded, including imported ones from other folders. So a folder can
  go strict only when its whole import closure passes, which is why
  you start with folders low in the graph."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The tempting answer is "use <code>exclude</code> for the other
  folders". <code>exclude</code> only removes files from the starting
  set. An excluded file that an included file imports is still loaded
  and still checked. The only ways out are to make the imported files
  pass, or to consume them as declaration files through project
  references.
</div>
<p>
  <b>Follow-up: how do you automate growing the strict list?</b> "Keep
  a list of files in a strict config. A script walks the import graph
  and adds every file whose import closure is all clean under the
  flag, then CI checks the list with that flag. The list only grows,
  and once it holds everything, the flag moves to the root config."
</p>

<h4>4. How do you keep any under control during a migration?</h4>
<p>
  <b>Model answer.</b> "Turn on <code>noImplicitAny</code> early so
  every <code>any</code> is written down, give the temporary ones a
  searchable alias, prefer <code>@ts-expect-error</code> over
  <code>@ts-ignore</code> because it complains when it is no longer
  needed, and count all of them per file with a ratchet in CI: the
  build fails if any file's count rises and the baseline tightens when
  counts fall."
</p>
<p>
  <b>Follow-up: what does that count miss?</b> "Anything that arrives
  through inference: an untyped import, <code>JSON.parse</code>, a
  library returning <code>any</code>. And casts with <code>as</code>,
  which lie as effectively as <code>any</code>. A type-coverage tool
  that asks the checker about every identifier catches the first kind;
  review rules catch casts; runtime validation at data boundaries
  removes the cause."
</p>

<p><b>How to recognise a migration question in the wild:</b></p>
<ul>
  <li>"We have a large JavaScript app and want TypeScript" or "how would you introduce TypeScript to a team".</li>
  <li>A codebase with <code>allowJs</code>, several tsconfig files, or a baseline file of counts in CI.</li>
  <li>Errors TS7006, TS7053 and TS2683 appearing right after a file was renamed.</li>
  <li>A pull request where the total of <code>any</code> went down and a reviewer still objects.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Turn on
  <code>allowJs</code>, convert leaf-first so each file lands on typed
  imports, type the exports before the insides, raise strictness one
  flag and one folder at a time, and count every escape hatch per file
  with a ratchet in CI. The build is green after every commit, and done
  means a checklist, not a feeling."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say what <code>allowJs</code> makes possible, and why a TypeScript file whose imports are still JavaScript sees mostly <code>any</code>.</li>
    <li>Compute leaf-first waves for a small import graph by hand, and say what happens to a cycle and to the files above it.</li>
    <li>Explain why a conversion is two commits, and what each commit may change.</li>
    <li>Give the fix for TS7053, TS2554, TS2683, TS7009 and a prototype mixin after a rename.</li>
    <li>Explain why a strict config inside one folder reports errors in other folders, and why <code>exclude</code> does not stop it.</li>
    <li>Contrast implicit and explicit <code>any</code>, and <code>@ts-ignore</code> and <code>@ts-expect-error</code>.</li>
    <li>Describe a per-file ratchet and why a total-only ratchet lets regressions through.</li>
    <li>List the checklist that says a migration is done.</li>
  </ul>
</div>`,
};
