import type { Chapter } from "../types";

export const tsAsyncTyping: Chapter = {
  id: "ts-async-typing",
  num: "I10",
  title: "Typing async code",
  short: "Typing async code",
  levels: ["intermediate"],
  prerequisites: ["ts-functions", "ts-narrowing", "ts-generics", "ts-utility-types", "basic-async", "async-properly"],
  practice: ["ex-tsasync-to-error", "ex-tsasync-settle-any", "ex-tsasync-attempt", "ex-tsasync-retry-plan"],
  ready: true,
  subtitle:
    "A promise type describes its success in detail and its failure not at all. Learn where the types hold and where you must hold them.",
  body: `<h3>What a Promise&lt;T&gt; type promises</h3>
<p>
  You already know how a promise runs: it starts pending, settles once,
  and hands its value or its reason to whatever is waiting (that is the
  subject of <a href="/notes/basic-async">Callbacks, then promises</a>,
  and cancelling, retrying and limiting are in
  <a href="/notes/async-properly">Async, properly</a>). This chapter is
  about what the compiler knows while all that happens, and the short
  answer fits in one type:
</p>
<pre><code>interface Promise&lt;T&gt; {
  then&lt;R1 = T, R2 = never&gt;(
    onfulfilled?: ((value: T) =&gt; R1 | PromiseLike&lt;R1&gt;) | null,
    onrejected?: ((reason: any) =&gt; R2 | PromiseLike&lt;R2&gt;) | null,
  ): Promise&lt;R1 | R2&gt;;
  <span class="c">// catch and finally, shown later</span>
}</code></pre>
<p>
  That is the declaration from TypeScript's own library files, shortened
  and with its type parameters renamed. Read the two callbacks side by side. The success
  callback receives <code>value: T</code>, a precise type. The failure
  callback receives <code>reason: any</code>. There is only one type
  parameter, and it describes the fulfilled value. <b>A
  <code>Promise&lt;T&gt;</code> says what you get if it works and nothing
  about how it fails.</b> There is no <code>Promise&lt;T, E&gt;</code>,
  because JavaScript lets any code throw any value, and the compiler has
  no way to track which values a call might throw. Most of this chapter
  follows from that one asymmetry.
</p>

<h4>How an async function gets its type</h4>
<p>
  An <code>async</code> function always returns a promise, whatever its
  body returns, so the compiler wraps the inferred return type for you:
</p>
<pre><code>async function count() { return 3; }                 <span class="c">// () =&gt; Promise&lt;number&gt;</span>
async function name() { return Promise.resolve("a"); } <span class="c">// Promise&lt;string&gt;, not Promise&lt;Promise&lt;string&gt;&gt;</span>
async function log(msg: string) { console.log(msg); } <span class="c">// Promise&lt;void&gt;</span>
async function fail() { throw new Error("no"); }     <span class="c">// Promise&lt;void&gt;: the throw is invisible</span></code></pre>
<p>
  The second line matters: returning a promise from an async function
  does not nest it. At run time the outer promise adopts the inner one's
  result, and the type follows the run time. The last line shows the
  asymmetry again: a function whose only job is to fail is typed as if it
  succeeds with nothing.
</p>
<p>
  If you write the return type yourself, it must be the promise, not the
  value inside it:
</p>
<pre><code>async function count(): number { return 3; }

error TS1064: The return type of an async function or method must be the global Promise&lt;T&gt; type. Did you mean to write 'Promise&lt;number&gt;'?

async function label(): Promise&lt;string&gt; { return 3; }

error TS2322: Type 'number' is not assignable to type 'string'.</code></pre>
<p>
  Notice the second error. You annotated <code>Promise&lt;string&gt;</code>,
  but the check is on the value you return, a <code>number</code> against
  <code>string</code>. Inside an async body, <code>return x</code> means
  "fulfil with x", so the compiler compares <code>x</code> with the
  <code>T</code> inside your annotation. The advice from
  <a href="/typescript/ts-functions">Functions</a> carries over: let small
  helpers infer, and write <code>Promise&lt;T&gt;</code> on exported
  functions, so that a change deep inside the body cannot quietly change
  what callers receive.
</p>

<h4>new Promise needs to be told T</h4>
<p>
  When you build a promise by hand, nothing in the constructor call says
  what it will hold, so inference has nothing to work with:
</p>
<pre><code>const a = new Promise((resolve) =&gt; resolve(1));          <span class="c">// Promise&lt;unknown&gt;</span>
const b = new Promise&lt;number&gt;((resolve) =&gt; resolve(1));  <span class="c">// Promise&lt;number&gt;</span>
const c = new Promise&lt;number&gt;((resolve) =&gt; resolve());

error TS2794: Expected 1 arguments, but got 0. Did you forget to include 'void' in your type argument to 'Promise'?</code></pre>
<p>
  Write the type argument every time you call the constructor, or put the
  promise behind a function whose return type is annotated, which gives
  the constructor a contextual type. The last error is useful: a
  <code>Promise&lt;number&gt;</code> resolved with nothing would hand
  <code>undefined</code> to code expecting a number. A promise that only
  signals "done" is <code>Promise&lt;void&gt;</code>, and then
  <code>resolve()</code> is allowed.
</p>

<h3>await, Awaited and promises inside promises</h3>
<p>
  At run time a promise never fulfils with another promise. Resolving a
  promise with a thenable makes it wait for that thenable and take its
  result, however deep the nesting. The types copy that rule with the
  library type <code>Awaited&lt;T&gt;</code>, which you met in
  <a href="/typescript/ts-utility-types">Utility types</a> and rebuilt
  yourself in <a href="/typescript/ts-mapped-conditional">Mapped and
  conditional types</a>: it unwraps anything with a callable
  <code>then</code>, again and again, and leaves other types alone. The
  type of <code>await x</code> is <code>Awaited</code> of the type of
  <code>x</code>.
</p>
<pre><code>const p = Promise.resolve(Promise.resolve(3));   <span class="c">// Promise&lt;number&gt;</span>
const n = await p;                               <span class="c">// number</span>
const m = await 5;                               <span class="c">// number: await on a plain value is allowed</span>

async function load&lt;T&gt;(source: T) {
  const v = await source;                         <span class="c">// v: Awaited&lt;T&gt;</span>
  return v;
}</code></pre>
<p>
  Inside a generic, the compiler cannot know whether <code>T</code> will
  be a promise, so it leaves <code>Awaited&lt;T&gt;</code> unresolved
  until a call fills <code>T</code> in. That is also why the library
  signatures you are about to read are full of <code>Awaited</code>.
</p>
<p>
  Awaiting a plain value compiles, but it is almost always a mistake
  (usually a function you thought was async, or a forgotten call). It
  costs a trip through the microtask queue and hides the confusion; the
  lint rule <code>await-thenable</code>, covered with floating promises
  below, reports it.
</p>
<p>
  A related pattern is a parameter that may or may not be a promise, which
  plugin hooks and caches use so that callers can answer synchronously
  when they can:
</p>
<pre><code>type MaybePromise&lt;T&gt; = T | Promise&lt;T&gt;;

async function runHook&lt;T&gt;(hook: () =&gt; MaybePromise&lt;T&gt;): Promise&lt;T&gt; {
  return await hook();          <span class="c">// awaiting T | Promise&lt;T&gt; gives T either way</span>
}</code></pre>

<h4>Dry run: the type of every link in a then chain</h4>
<p>
  The <code>then</code> signature above is enough to type any chain by
  hand. Its rule: the callback's return type is matched against
  <code>R1 | PromiseLike&lt;R1&gt;</code>, and the new promise is
  <code>Promise&lt;R1 | R2&gt;</code>. Matching against
  <code>PromiseLike&lt;R1&gt;</code> is where flattening happens: a
  callback returning <code>Promise&lt;number&gt;</code> makes
  <code>R1</code> equal <code>number</code>. Here is a chain, given
  <code>fetchUser(id): Promise&lt;User&gt;</code> and
  <code>fetchScore(name): Promise&lt;number&gt;</code>:
</p>
<pre><code>const result = fetchUser(1)
  .then((u) =&gt; u.name)
  .then((name) =&gt; fetchScore(name))
  .catch(() =&gt; null)
  .finally(() =&gt; console.log("done"));

const value = await result;</code></pre>
<table>
  <tr><th>Step</th><th>Receiver</th><th>Callback returns</th><th>Rule applied</th><th>New type</th></tr>
  <tr><td>1. <code>fetchUser(1)</code></td><td>(none)</td><td>(none)</td><td>declared return type</td><td><code>Promise&lt;User&gt;</code></td></tr>
  <tr><td>2. <code>.then(u =&gt; u.name)</code></td><td><code>Promise&lt;User&gt;</code>, so <code>u: User</code></td><td><code>string</code></td><td><code>string</code> matches <code>R1</code>: <code>R1 = string</code>; no rejection handler, so <code>R2 = never</code></td><td><code>Promise&lt;string&gt;</code></td></tr>
  <tr><td>3. <code>.then(name =&gt; fetchScore(name))</code></td><td><code>Promise&lt;string&gt;</code>, so <code>name: string</code></td><td><code>Promise&lt;number&gt;</code></td><td>matches <code>PromiseLike&lt;R1&gt;</code>: <code>R1 = number</code>, flattened</td><td><code>Promise&lt;number&gt;</code></td></tr>
  <tr><td>4. <code>.catch(() =&gt; null)</code></td><td><code>Promise&lt;number&gt;</code></td><td><code>null</code></td><td>catch gives <code>Promise&lt;T | R&gt;</code>: the value if it worked, or the handler's result</td><td><code>Promise&lt;number | null&gt;</code></td></tr>
  <tr><td>5. <code>.finally(...)</code></td><td><code>Promise&lt;number | null&gt;</code></td><td>ignored</td><td>finally returns <code>Promise&lt;T&gt;</code> unchanged</td><td><code>Promise&lt;number | null&gt;</code></td></tr>
  <tr><td>6. <code>await result</code></td><td><code>Promise&lt;number | null&gt;</code></td><td>(none)</td><td><code>Awaited</code> unwraps one promise</td><td><code>number | null</code></td></tr>
</table>
<p class="sub">
  Step 4 is the one people misread. <code>catch</code> does not replace
  the type; it adds a branch to it, because the chain can now end in two
  ways. Step 5 explains why <code>finally</code> is safe for clean-up: its
  callback's return value is thrown away, and the type says so. If you
  hover over <code>value</code> in an editor, you will see the last row.
</p>

<h3>Promise.all and friends: tuples in, tuples out</h3>
<p>
  The four combinators take a group of promises and produce one. Their
  types are worth reading, because they explain results that look like
  magic:
</p>
<pre><code>all&lt;T extends readonly unknown[] | []&gt;(values: T):
  Promise&lt;{ -readonly [P in keyof T]: Awaited&lt;T[P]&gt; }&gt;;
race&lt;T extends readonly unknown[] | []&gt;(values: T): Promise&lt;Awaited&lt;T[number]&gt;&gt;;</code></pre>
<p>
  <code>all</code> maps over the input with a mapped type: for each
  position <code>P</code>, the output holds <code>Awaited&lt;T[P]&gt;</code>.
  If <code>T</code> is a tuple, the result is a tuple with the same
  positions. And the odd-looking <code>| []</code> in the constraint is
  what makes <code>T</code> a tuple: mentioning an empty tuple type tells
  the compiler to infer an array literal argument as a tuple rather than
  an array. So:
</p>
<pre><code>const [user, score, flag] = await Promise.all([fetchUser(1), fetchScore("ana"), true]);
<span class="c">// Promise.all(...) is Promise&lt;[User, number, boolean]&gt;</span>
<span class="c">// user: User, score: number, flag: boolean, each in its own position</span>

const ids = [1, 2, 3];
const users = await Promise.all(ids.map((id) =&gt; fetchUser(id)));
<span class="c">// User[]: the input was an array, so the output is an array</span></code></pre>
<p>
  The difference is real information, not decoration. A tuple knows that
  position 0 is a <code>User</code> and that there are exactly three
  items; an array only knows "some number of things of this type". Build
  the list in a variable first and you lose the tuple:
  <code>const jobs = [fetchUser(1), fetchScore("ana")]</code> is inferred
  as <code>(Promise&lt;User&gt; | Promise&lt;number&gt;)[]</code>, and
  <code>Promise.all(jobs)</code> gives <code>(User | number)[]</code>.
  Add <code>as const</code> to the variable, or pass the literal
  straight in.
</p>
<table>
  <tr><th>Combinator</th><th>Settles when</th><th>Result type for <code>[Promise&lt;A&gt;, Promise&lt;B&gt;]</code></th><th>Rejects with</th></tr>
  <tr><td><code>Promise.all</code></td><td>all fulfil, or the first rejects</td><td><code>[A, B]</code></td><td>the first reason</td></tr>
  <tr><td><code>Promise.allSettled</code></td><td>all settle</td><td><code>[PromiseSettledResult&lt;A&gt;, PromiseSettledResult&lt;B&gt;]</code></td><td>never rejects</td></tr>
  <tr><td><code>Promise.race</code></td><td>the first settles, either way</td><td><code>A | B</code></td><td>the first reason, if that came first</td></tr>
  <tr><td><code>Promise.any</code></td><td>the first fulfils, or all reject</td><td><code>A | B</code></td><td>an <code>AggregateError</code> holding every reason</td></tr>
</table>
<p>
  <code>race</code> and <code>any</code> collapse to a union because you
  cannot know in advance which input wins. <code>allSettled</code> keeps
  the positions but wraps each one in a discriminated union, which is
  exactly what <a href="/typescript/ts-narrowing">Narrowing</a> prepared
  you for:
</p>
<pre><code>type PromiseSettledResult&lt;T&gt; =
  | { status: "fulfilled"; value: T }
  | { status: "rejected"; reason: any };

const results = await Promise.allSettled(ids.map((id) =&gt; fetchUser(id)));
for (const r of results) {
  if (r.status === "fulfilled") console.log(r.value.name);   <span class="c">// r.value: User</span>
  else console.log("failed:", r.reason);                    <span class="c">// r.reason: any, again</span>
}</code></pre>
<p>
  The failure side is <code>any</code> once more, for the same reason as
  in <code>then</code>.
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const slow = new Promise&lt;string&gt;((resolve) =&gt; setTimeout(() =&gt; resolve("slow"), 20));
const fast: Promise&lt;string&gt; = Promise.reject(new Error("fast fail"));

try {
  console.log(await Promise.race([slow, fast]));
} catch (err) {
  console.log("race:", (err as Error).message);
}
console.log(await Promise.any([slow, fast]));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>slow, slow</code></li>
    <li data-choice="b"><code>race: fast fail, then an AggregateError is thrown</code></li>
    <li data-choice="c"><code>race: fast fail, slow</code></li>
    <li data-choice="d"><code>slow, race: fast fail</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both calls are typed <code>Promise&lt;string&gt;</code>, yet they
      behave differently. <code>race</code> settles with whichever input
      settles first, and the rejection is already settled, so it rejects
      with <code>fast fail</code>. <code>any</code> ignores rejections
      while at least one input can still fulfil, so it waits for
      <code>slow</code>. An <code>AggregateError</code> appears only when
      every input rejects. The type tells you the value; only the name of
      the combinator tells you the failure rule.
    </p>
  </div>
</div>

<h3>Errors arrive as unknown</h3>
<p>
  Since anything can be thrown, the only honest type for a caught value
  is <code>unknown</code>. Under <code>strict</code>, that is what you get
  (the flag that does it, <code>useUnknownInCatchVariables</code>, is
  part of the strict family listed in
  <a href="/typescript/ts-setup-compiler">Setup and the compiler</a>):
</p>
<pre><code>try {
  await save(doc);
} catch (err) {
  console.log(err.message);
}

error TS18046: 'err' is of type 'unknown'.</code></pre>
<p>
  You are allowed to write <code>catch (err: unknown)</code> to say it
  out loud, but not to claim more:
</p>
<pre><code>try { await save(doc); } catch (err: Error) { }

error TS1196: Catch clause variable type annotation must be 'any' or 'unknown' if specified.</code></pre>
<p>
  The compiler refuses because it cannot check the claim: a library deep
  in the call could throw a string, a plain object or
  <code>undefined</code>. So you narrow, exactly as with any
  <code>unknown</code>:
</p>
<pre><code>catch (err) {
  if (err instanceof Error) console.log(err.message);   <span class="c">// err: Error</span>
  else console.log("non-error thrown:", String(err));
}</code></pre>

<h4>The hole: .catch and onrejected are still any</h4>
<p>
  The strict flag changes <code>catch</code> clauses only. Promise
  handlers are typed by the library, which declares <code>reason:
  any</code>, and no compiler option changes that:
</p>
<pre><code>save(doc).catch((err) =&gt; console.log(err.message));   <span class="c">// compiles: err is any</span>
save(doc).catch((err: unknown) =&gt; {                    <span class="c">// opt in by annotating</span>
  console.log(err instanceof Error ? err.message : String(err));
});</code></pre>
<p>
  Annotating the parameter as <code>unknown</code> is allowed, because a
  callback may always accept a wider type than it is given. Lint can
  enforce it: typescript-eslint's
  <code>use-unknown-in-catch-callback-variable</code> rule, part of its
  strict type-checked preset, does exactly this. The same goes for
  <code>PromiseSettledResult</code>'s <code>reason</code>: treat it as
  <code>unknown</code> even though the type says <code>any</code>.
</p>

<figure>
  <svg viewBox="0 0 700 330" class="dg" role="img" aria-label="A Promise of User has a typed success channel, where then receives a User, and an untyped failure channel, where catch receives any and a catch clause receives unknown. A promise of a Result moves the expected failures into the typed channel.">
    <g class="rough">
      <rect class="box" x="20" y="60" width="170" height="52" rx="8" />
      <rect class="boxg" x="260" y="20" width="200" height="48" rx="8" />
      <rect class="boxr" x="260" y="110" width="200" height="48" rx="8" />
      <rect class="boxg" x="500" y="20" width="180" height="48" rx="8" />
      <rect class="boxr" x="500" y="110" width="180" height="48" rx="8" />
      <rect class="box" x="20" y="230" width="170" height="52" rx="8" />
      <rect class="boxg" x="260" y="232" width="200" height="48" rx="8" />
      <rect class="boxg" x="500" y="232" width="180" height="48" rx="8" />
    </g>
    <line class="lng" x1="190" y1="76" x2="256" y2="46" marker-end="url(#arrow)" />
    <line class="lnr" x1="190" y1="98" x2="256" y2="132" marker-end="url(#arrow)" />
    <line class="lng" x1="460" y1="44" x2="496" y2="44" marker-end="url(#arrow)" />
    <line class="lnr" x1="460" y1="134" x2="496" y2="134" marker-end="url(#arrow)" />
    <line class="lng" x1="190" y1="256" x2="256" y2="256" marker-end="url(#arrow)" />
    <line class="lng" x1="460" y1="256" x2="496" y2="256" marker-end="url(#arrow)" />
    <line class="ln dash" x1="105" y1="140" x2="105" y2="226" marker-end="url(#arrow)" />
    <text class="lbl" x="105" y="91" text-anchor="middle" style="font-size:15px">Promise&lt;User&gt;</text>
    <text class="lbl" x="360" y="49" text-anchor="middle" style="font-size:15px">then(value: User)</text>
    <text class="lbl" x="360" y="139" text-anchor="middle" style="font-size:15px">catch(reason: any)</text>
    <text class="lbl" x="590" y="49" text-anchor="middle" style="font-size:15px">checked</text>
    <text class="lbl" x="590" y="139" text-anchor="middle" style="font-size:15px">unchecked</text>
    <text class="sm" x="360" y="180" text-anchor="middle">a catch clause gets unknown</text>
    <text class="sm rd" x="590" y="180" text-anchor="middle">anything can be thrown</text>
    <text class="sm" x="118" y="190">wrap expected failures</text>
    <text class="lbl" x="105" y="255" text-anchor="middle" style="font-size:14px">Promise&lt;Result&lt;User,</text>
    <text class="lbl" x="105" y="273" text-anchor="middle" style="font-size:14px">LoadError&gt;&gt;</text>
    <text class="lbl" x="360" y="261" text-anchor="middle" style="font-size:15px">then(r: Result)</text>
    <text class="lbl" x="590" y="261" text-anchor="middle" style="font-size:15px">both cases checked</text>
    <text class="sm gr" x="590" y="304" text-anchor="middle">r.ok ? r.value : r.error</text>
  </svg>
  <figcaption>A promise has one typed exit and one untyped exit. Returning a Result moves the failures you expect into the typed exit; bugs still leave by the untyped one.</figcaption>
</figure>

<h4>Normalising what you catch</h4>
<p>
  A <code>(err as Error)</code> cast is the tempting shortcut, and it is a
  lie the compiler cannot catch. If the thrown value was a string, the
  cast changes nothing at run time:
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function parse(text: string): unknown {
  if (text === "") throw "empty input";
  return JSON.parse(text);
}

try {
  parse("");
} catch (err) {
  console.log(typeof err);
  console.log((err as Error).message);
  console.log(err instanceof Error ? err.message : String(err));
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>object, empty input, empty input</code></li>
    <li data-choice="b"><code>string, undefined, empty input</code></li>
    <li data-choice="c"><code>string, empty input, empty input</code></li>
    <li data-choice="d"><code>string, then a TypeError is thrown</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The thrown value is the string itself, so <code>typeof</code> says
      <code>string</code>. The cast compiles but does nothing when the code
      runs: reading <code>message</code> on a string gives
      <code>undefined</code>, without an error, so the bug travels further
      before anyone sees it. The <code>instanceof</code> check is the only
      line that handles both cases honestly.
    </p>
  </div>
</div>
<p>
  The usual fix is one small function at the boundary, used in every
  <code>catch</code>, that turns <code>unknown</code> into a real
  <code>Error</code> and keeps the original as its <code>cause</code>:
</p>
<pre><code>function toError(thrown: unknown): Error {
  if (thrown instanceof Error) return thrown;
  if (typeof thrown === "string") return new Error(thrown, { cause: thrown });
  return new Error("Unknown error: " + String(thrown), { cause: thrown });
}</code></pre>
<p>
  One caveat from <a href="/typescript/ts-narrowing">Narrowing</a>:
  <code>instanceof Error</code> fails for an error created in another
  realm, such as an iframe. <code>Error.isError</code> is a newer,
  realm-safe check; use it where your targets support it. The first
  exercise asks you to write a sturdier <code>toError</code>.
</p>

<h3>Result types instead of throwing</h3>
<p>
  If the error side of a promise cannot be typed, the alternative is to
  stop putting expected failures there. Return them as values instead,
  using the <code>Result&lt;T, E&gt;</code> union you declared in
  <a href="/typescript/ts-generics">Generics</a>:
</p>
<pre><code>type Result&lt;T, E = Error&gt; = { ok: true; value: T } | { ok: false; error: E };

type LoadError =
  | { kind: "not-found"; id: number }
  | { kind: "forbidden" }
  | { kind: "offline"; retryInMs: number };

async function loadUser(id: number): Promise&lt;Result&lt;User, LoadError&gt;&gt; { ... }

const r = await loadUser(7);
if (!r.ok) {
  switch (r.error.kind) {
    case "not-found": return showMissing(r.error.id);
    case "forbidden": return showLogin();
    case "offline":   return retryLater(r.error.retryInMs);
  }
}
render(r.value);                      <span class="c">// r: { ok: true; value: User } here</span></code></pre>
<p>
  Now the signature tells the whole story, the compiler makes every
  caller look at <code>ok</code> before touching <code>value</code>, and
  adding a fourth kind of failure turns every <code>switch</code> that
  does not handle it into a compile error (with the exhaustiveness check
  from <a href="/typescript/ts-narrowing">Narrowing</a>). That is the
  whole argument for Result types: failures become part of the contract.
</p>
<p>
  The costs are real too. Every caller must unwrap, even the ones that
  can do nothing but pass the failure up, so code gets longer. Results do
  not stop exceptions: a bug, a <code>TypeError</code> from a typo or a
  failure inside a library still throws, so you need
  <code>try</code>/<code>catch</code> at the edges anyway. And mixing
  styles carelessly is the worst of both. A practical split:
</p>
<ul>
  <li><b>Return a Result</b> for failures that are part of normal operation and that the caller is expected to handle differently: not found, validation failed, permission denied, offline.</li>
  <li><b>Throw</b> for bugs and broken invariants, and for failures nobody near the call can handle. Let them travel to one handler at the top, which logs and shows a generic message.</li>
  <li><b>Convert at the boundary.</b> Where a throwing API (<code>fetch</code>, a database driver) meets your code, wrap it once and translate the failures you expect into Result values.</li>
</ul>

<div class="try" data-lang="ts">
  <pre><code>type Result&lt;T, E = Error&gt; = { ok: true; value: T } | { ok: false; error: E };

function toError(thrown: unknown): Error {
  if (thrown instanceof Error) return thrown;
  return new Error(typeof thrown === "string" ? thrown : "Unknown error: " + String(thrown));
}

<span class="c">// Takes a function, not a promise, so a synchronous throw is caught too</span>
async function attempt&lt;T&gt;(work: () =&gt; Promise&lt;T&gt;): Promise&lt;Result&lt;T&gt;&gt; {
  try {
    return { ok: true, value: await work() };
  } catch (thrown) {
    return { ok: false, error: toError(thrown) };
  }
}

async function loadUser(id: number) {
  if (id &lt;= 0) throw "id must be positive";
  return { id, name: "user " + id };
}

for (const id of [7, 0]) {
  const r = await attempt(() =&gt; loadUser(id));
  if (r.ok) console.log("loaded", r.value.name);
  else console.log("failed:", r.error.message);
}</code></pre>
</div>
<p class="sub">
  <code>attempt</code> infers <code>T</code> from the callback, so
  <code>r.value</code> is typed <code>{ id: number; name: string }</code>
  without a single annotation at the call. Try changing the loop to
  <code>[3, -1, 5]</code>, then make <code>loadUser</code> throw
  <code>new RangeError(...)</code> instead of a string.
</p>
<p>
  Why a function and not the promise itself? If
  <code>attempt</code> took <code>work: Promise&lt;T&gt;</code>, the call
  <code>attempt(loadUser(id))</code> would run <code>loadUser</code>
  before <code>attempt</code> starts. For an async function that is
  harmless, because its throws become rejections. For an ordinary
  function that returns a promise but throws before creating it, the
  exception would escape before the <code>try</code> exists. Taking
  <code>() =&gt; Promise&lt;T&gt;</code> moves the call inside the
  <code>try</code>.
</p>

<h3>Callbacks and promises</h3>
<p>
  Older APIs, and Node's core modules in their original form, report
  through an error-first callback. The obvious type for it is loose:
</p>
<pre><code>type LooseCallback&lt;T&gt; = (err: Error | null, value?: T) =&gt; void;

function readAsync(path: string): Promise&lt;string&gt; {
  return new Promise((resolve, reject) =&gt; {
    readLoose(path, (err, value) =&gt; {
      if (err) reject(err);
      else resolve(value);
    });
  });
}

error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string | PromiseLike&lt;string&gt;'.</code></pre>
<p>
  The compiler is right to complain: nothing in
  <code>LooseCallback</code> connects "no error" with "a value is
  present". The two parameters are typed separately, so checking
  <code>err</code> tells it nothing about <code>value</code>. You can
  silence it with <code>value!</code>, or you can type the callback so
  that the connection exists. A rest parameter whose type is a union of
  tuples does that:
</p>
<pre><code>type NodeCallback&lt;T&gt; = (...args: [err: Error, value: undefined] | [err: null, value: T]) =&gt; void;

<span class="c">// with done: NodeCallback&lt;string&gt;, the same body now compiles:</span>
readConfig(path, (err, value) =&gt; {
  if (err) reject(err);
  else resolve(value);          <span class="c">// value: string, narrowed through err</span>
});</code></pre>
<p>
  The callback's two parameters come from one tuple, so narrowing one
  narrows the other (the compiler calls these dependent parameters).
  Once each callback API is wrapped like this in one place, the rest of
  the code sees only <code>Promise&lt;T&gt;</code>. Node's own
  <code>util.promisify</code> is declared with overloads that do the
  same job for typical callback shapes, and the promise versions of
  Node's modules (<code>node:fs/promises</code> and similar) ship with
  types already.
</p>

<h4>An async function where a callback was expected</h4>
<p>
  The opposite direction has a sharp edge. From
  <a href="/typescript/ts-functions">Functions</a>: a callback type that
  returns <code>void</code> means "I will ignore what you return", and
  any return type is accepted there. A promise is a return value like any
  other, so this compiles without a word:
</p>
<pre><code>ids.forEach(async (id) =&gt; {
  await saveUser(id);
});
console.log("all saved");       <span class="c">// not true yet</span></code></pre>
<p>
  <code>forEach</code> calls the async function, receives a promise,
  ignores it, and moves on. Nothing waits for the saves, and if one fails,
  nobody hears about it. The compiler is following its rules correctly;
  the type <code>void</code> cannot tell "I ignore your result" apart from
  "I ignore your success and your failure". The lint rules at the end of
  the chapter are how you catch this.
</p>

<h3>Cancellation in the types: AbortSignal</h3>
<p>
  <a href="/notes/async-properly">Async, properly</a> explains why a
  promise cannot be cancelled and how <code>AbortController</code>
  carries the request to stop. In typed code, the convention is simple
  and worth following exactly: any function that starts slow work accepts
  an optional <code>signal</code> in its options object and passes it on
  to everything it calls.
</p>
<pre><code>interface LoadOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

async function getJson(url: string, { signal, timeoutMs = 5000 }: LoadOptions = {}): Promise&lt;unknown&gt; {
  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  const response = await fetch(url, { signal: combined });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}</code></pre>
<p>
  Three typing details. The return type is <code>Promise&lt;unknown&gt;</code>,
  because JSON is unchecked data, as in
  <a href="/typescript/ts-dom-json">Working with the DOM and JSON</a>.
  <code>AbortSignal.timeout</code> and <code>AbortSignal.any</code> both
  return an ordinary <code>AbortSignal</code>, so callers never need to
  know which one they got. And <code>signal.reason</code> is typed
  <code>any</code>, because <code>abort(reason)</code> accepts any value.
</p>
<p>
  That last point decides how you recognise a cancellation in a
  <code>catch</code>. An <code>abort()</code> with no argument rejects
  with a <code>DOMException</code> named <code>"AbortError"</code>;
  <code>AbortSignal.timeout</code> uses one named
  <code>"TimeoutError"</code>. A small type guard keeps the check in one
  place:
</p>
<pre><code>function isAbort(err: unknown): err is DOMException {
  return err instanceof DOMException &amp;&amp; (err.name === "AbortError" || err.name === "TimeoutError");
}

try {
  const data = await getJson("/api/report", { signal: controller.signal });
} catch (err) {
  if (isAbort(err)) return;     <span class="c">// the user left, or we gave up: not a failure to report</span>
  throw err;
}</code></pre>
<p>
  If your own code calls <code>abort(new Error("user left"))</code> with
  a custom reason, that reason is what rejects, and the guard above will
  not match it. Run this to see all three kinds of reason side by side:
</p>
<div class="try">
  <pre><code>function describe(signal) {
  const r = signal.reason;
  return r instanceof DOMException ? "DOMException " + r.name : "custom: " + r.message;
}

const plain = new AbortController();
plain.abort();
console.log(describe(plain.signal));

const custom = new AbortController();
custom.abort(new Error("user left"));
console.log(describe(custom.signal));

const timed = AbortSignal.timeout(10);
await new Promise((resolve) =&gt; setTimeout(resolve, 30));
console.log("timed out:", timed.aborted, describe(timed));

const either = AbortSignal.any([custom.signal, AbortSignal.timeout(1000)]);
console.log("combined:", either.aborted, describe(either));</code></pre>
</div>
<p class="sub">
  The combined signal is aborted at once, with the reason of the input
  that was already aborted. Pick one convention per codebase and write
  the guard to match it.
</p>
<p>
  Inside long loops,
  <code>signal.throwIfAborted()</code> stops the work at a safe point by
  throwing the stored reason.
</p>

<h3>Async iteration: AsyncIterable and AsyncGenerator</h3>
<p>
  The mechanics of <code>for await</code> and async generators are in
  <a href="/notes/async-properly">Async, properly</a>. Their types come in
  three layers, each promising more than the last:
</p>
<table>
  <tr><th>Type</th><th>Promises</th><th>Use it for</th></tr>
  <tr><td><code>AsyncIterable&lt;T&gt;</code></td><td>has a <code>[Symbol.asyncIterator]()</code> method</td><td>parameters: "anything I can <code>for await</code> over"</td></tr>
  <tr><td><code>AsyncIterator&lt;T&gt;</code></td><td>has <code>next()</code> returning <code>Promise&lt;IteratorResult&lt;T&gt;&gt;</code></td><td>rarely written by hand</td></tr>
  <tr><td><code>AsyncGenerator&lt;T, TReturn, TNext&gt;</code></td><td>both of the above, plus <code>return()</code> and <code>throw()</code></td><td>what an <code>async function*</code> returns</td></tr>
</table>
<p>
  An async generator function infers all three parameters: the yielded
  type, the returned type, and the type <code>next(x)</code> accepts.
</p>
<pre><code>async function* lengths(lines: AsyncIterable&lt;string&gt;) {
  for await (const line of lines) yield line.length;    <span class="c">// line: string</span>
}
<span class="c">// lengths: (lines: AsyncIterable&lt;string&gt;) =&gt; AsyncGenerator&lt;number, void, unknown&gt;</span></code></pre>
<p>
  The same rule as for any parameter applies: <b>accept the weakest type
  you need and return the strongest you have.</b> A function that only
  loops should take <code>AsyncIterable&lt;T&gt;</code>; then callers can
  pass a generator, a stream that implements the protocol (web
  <code>ReadableStream</code> does in Node and in some browsers), or a
  hand-written object. <code>for await</code> also accepts an ordinary
  iterable, awaiting each item, so a parameter typed
  <code>AsyncIterable&lt;T&gt; | Iterable&lt;T&gt;</code> lets tests pass a
  plain array.
</p>

<div class="try" data-lang="ts">
  <pre><code>async function* pages(total: number, size: number): AsyncGenerator&lt;number[], void, undefined&gt; {
  for (let start = 0; start &lt; total; start += size) {
    await new Promise((resolve) =&gt; setTimeout(resolve, 5));      <span class="c">// pretend this is a request</span>
    const count = Math.min(size, total - start);
    yield Array.from({ length: count }, (_, i) =&gt; start + i);
  }
}

async function countAll(source: AsyncIterable&lt;number[]&gt; | Iterable&lt;number[]&gt;): Promise&lt;number&gt; {
  let n = 0;
  for await (const page of source) {
    console.log("page", page.join(","));
    n += page.length;
  }
  return n;
}

console.log("total", await countAll(pages(7, 3)));
console.log("total", await countAll([[10, 11], [12]]));</code></pre>
</div>
<p class="sub">
  The same <code>countAll</code> takes a generator and a plain array.
  Add a <code>break</code> after the first page and notice that the
  generator stops fetching: leaving a <code>for await</code> early calls
  the generator's <code>return()</code>.
</p>

<h3>Typed event emitters that you can await</h3>
<p>
  The <a href="/typescript/ts-generics">Generics</a> exercises built an
  emitter whose event names and payloads come from one map type. Async
  code adds one more method: waiting for the next event as a promise.
  The types fall out of what you already have, since the payload type
  of event <code>K</code> is <code>Events[K]</code>:
</p>
<pre><code>type Listener&lt;T&gt; = (payload: T) =&gt; void;

class Emitter&lt;Events extends Record&lt;string, unknown&gt;&gt; {
  private listeners: { [K in keyof Events]?: Listener&lt;Events[K]&gt;[] } = {};

  on&lt;K extends keyof Events&gt;(name: K, fn: Listener&lt;Events[K]&gt;): () =&gt; void { ... }
  emit&lt;K extends keyof Events&gt;(name: K, payload: Events[K]): void { ... }

  once&lt;K extends keyof Events&gt;(name: K, signal?: AbortSignal): Promise&lt;Events[K]&gt; {
    return new Promise((resolve, reject) =&gt; {
      signal?.throwIfAborted();
      const off = this.on(name, (payload) =&gt; { off(); resolve(payload); });
      signal?.addEventListener("abort", () =&gt; { off(); reject(signal.reason); }, { once: true });
    });
  }
}

type AppEvents = { ready: { at: number }; message: string };
const bus = new Emitter&lt;AppEvents&gt;();
const text = await bus.once("message");      <span class="c">// text: string</span>
bus.emit("message", 42);

error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.</code></pre>
<p>
  Here <code>new Promise</code> needs no type argument: the annotated
  return type <code>Promise&lt;Events[K]&gt;</code> gives it a contextual
  type, so <code>resolve</code> already expects the payload. The signal is
  what keeps <code>once</code> from leaking. Without it, a component that
  waits for an event that never comes keeps its listener, and everything
  the listener can reach, alive forever. Note the map is declared with
  <code>type</code>: an interface would fail the
  <code>Record&lt;string, unknown&gt;</code> constraint, because interfaces
  do not get an implicit index signature. Node's built-in
  <code>events.once(emitter, name, { signal })</code> follows the same
  pattern, but its types cannot see your event map, so it resolves to an
  array of <code>any</code>.
</p>

<h3>Floating promises and the lint rules that catch them</h3>
<p>
  A <b>floating promise</b> is a promise that nobody awaits, returns, or
  attaches a rejection handler to. Its failure has nowhere to go, so it
  becomes an unhandled rejection (which can end a Node process), and its
  success comes at a time nothing is waiting for. The compiler catches
  one form of the mistake, the promise used as a condition:
</p>
<pre><code>const loading = fetchUser(1);
if (loading) { }

error TS2801: This condition will always return true since this 'Promise&lt;User&gt;' is always defined.</code></pre>
<p>
  Everything else compiles: <code>saveUser(1);</code> alone on a line,
  an async callback passed to <code>forEach</code>, an async function
  passed as an event handler. Each is legal JavaScript, and in a few
  places it is even what you want. Telling the cases apart needs types
  plus a rule about intent, which is lint's job, not the compiler's.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const log: string[] = [];

async function save(n: number): Promise&lt;void&gt; {
  await null;
  log.push("saved " + n);
}

[1, 2].forEach(async (n) =&gt; {
  await save(n);
});
log.push("loop done");

await new Promise((resolve) =&gt; setTimeout(resolve, 0));
console.log(log.join(", "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>saved 1, saved 2, loop done</code></li>
    <li data-choice="b"><code>loop done, saved 1, saved 2</code></li>
    <li data-choice="c"><code>loop done</code></li>
    <li data-choice="d"><code>saved 1, loop done, saved 2</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Each async callback runs until its first <code>await</code>, then
      returns a promise that <code>forEach</code> throws away. So the loop
      finishes, and <code>loop done</code> is pushed, before either save
      has resumed. The saves finish in the next microtasks, and the timer
      at the end gives them time. Without that timer the log would show
      only <code>loop done</code>. To wait properly, use
      <code>for...of</code> with <code>await</code>, or
      <code>await Promise.all(ids.map(save))</code>.
    </p>
  </div>
</div>

<p>
  typescript-eslint has rules that use the type checker to find these.
  They need type information, so the linter is pointed at your
  <code>tsconfig</code> (its <code>projectService</code> parser option),
  and they run slower than syntax-only rules. The three that matter here
  are all switched on by its <code>recommended-type-checked</code>
  preset:
</p>
<table>
  <tr><th>Rule</th><th>Reports</th><th>Example it flags</th></tr>
  <tr><td><code>no-floating-promises</code></td><td>a promise-valued statement that is not awaited, returned, caught, or marked with <code>void</code></td><td><code>saveUser(1);</code></td></tr>
  <tr><td><code>no-misused-promises</code></td><td>a promise where a non-promise is expected: in a condition, or as a callback whose type returns <code>void</code></td><td><code>ids.forEach(async (id) =&gt; ...)</code></td></tr>
  <tr><td><code>await-thenable</code></td><td><code>await</code> on a value that cannot be a promise</td><td><code>await 5</code></td></tr>
</table>
<p>
  When firing and forgetting is truly intended, say so: <code>void
  sendAnalytics(event);</code>. The <code>void</code> operator discards
  the value and tells the rule (and the next reader) that ignoring it was
  a decision. It does not handle a rejection, so pair it with a
  <code>.catch</code> inside the function, or accept that a failure goes
  to the global handler. Storing a promise in a variable or an array is
  not reported, since you may await it later; the rule trusts you to.
</p>

<h3>Generic retry and timeout helpers</h3>
<p>
  The last piece puts it all together. A retry helper must be generic,
  so that wrapping a call never loses the call's result type, and it
  must decide what to do with an error it cannot type. Here is the
  signature, the part callers see:
</p>
<pre><code>interface RetryOptions {
  retries: number;                                      <span class="c">// extra attempts after the first</span>
  baseMs: number;                                       <span class="c">// first wait; doubles each time</span>
  shouldRetry?: (error: unknown, attempt: number) =&gt; boolean;
  signal?: AbortSignal;
}

function retry&lt;T&gt;(work: (attempt: number) =&gt; Promise&lt;T&gt;, options: RetryOptions): Promise&lt;T&gt;;</code></pre>
<p>
  <code>T</code> is used twice, once in the work function's result and
  once in <code>retry</code>'s, which is the test from
  <a href="/typescript/ts-generics">Generics</a> for a type parameter that
  earns its place. The predicate receives <code>unknown</code>, because
  that is what was caught; a caller that only retries network failures
  narrows inside it. And the signal makes the whole loop cancellable,
  including the waits between attempts.
</p>

<div class="try" data-lang="ts">
  <pre><code>interface RetryOptions {
  retries: number;
  baseMs: number;
  shouldRetry?: (error: unknown, attempt: number) =&gt; boolean;
}

async function retry&lt;T&gt;(work: (attempt: number) =&gt; Promise&lt;T&gt;, options: RetryOptions): Promise&lt;T&gt; {
  const { retries, baseMs, shouldRetry = () =&gt; true } = options;
  for (let attempt = 1; ; attempt++) {
    try {
      return await work(attempt);
    } catch (error) {
      if (attempt &gt; retries || !shouldRetry(error, attempt)) throw error;
      const delay = baseMs * 2 ** (attempt - 1);
      console.log("attempt " + attempt + " failed, waiting " + delay + "ms");
      await new Promise((resolve) =&gt; setTimeout(resolve, delay));
    }
  }
}

class TimeoutError extends Error {
  constructor(readonly ms: number) {
    super("timed out after " + ms + "ms");
    this.name = "TimeoutError";
  }
}

async function withTimeout&lt;T&gt;(promise: Promise&lt;T&gt;, ms: number): Promise&lt;T&gt; {
  let timer: ReturnType&lt;typeof setTimeout&gt; | undefined;
  const timeout = new Promise&lt;never&gt;((_, reject) =&gt; {
    timer = setTimeout(() =&gt; reject(new TimeoutError(ms)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

const result = await retry(async (attempt) =&gt; {
  if (attempt &lt; 3) throw new Error("flaky");
  return { attempt, data: "ok" };
}, { retries: 4, baseMs: 10 });
console.log(result.data, "on attempt", result.attempt);

try {
  await withTimeout(new Promise((resolve) =&gt; setTimeout(resolve, 100)), 20);
} catch (err) {
  console.log(err instanceof TimeoutError ? err.message : "other error");
}</code></pre>
</div>
<p class="sub">
  <code>result</code> is typed <code>{ attempt: number; data: string }</code>,
  carried through <code>retry</code> by <code>T</code>. Change
  <code>retries</code> to 1 and run it: the third attempt never happens,
  and the error escapes.
</p>
<p>
  Two typing tricks in <code>withTimeout</code> are worth naming. The
  timeout promise is a <code>Promise&lt;never&gt;</code>: it can only
  reject, and since <code>T | never</code> is <code>T</code>, racing it
  against <code>Promise&lt;T&gt;</code> keeps the result type exactly
  <code>T</code>. And <code>ReturnType&lt;typeof setTimeout&gt;</code>
  types the timer without caring whether the project's types say
  <code>number</code> (the browser) or <code>NodeJS.Timeout</code> (Node's
  type definitions). Finally, notice what <code>withTimeout</code> does
  not do: it stops <em>waiting</em>, but the losing promise's work keeps
  running. Stopping the work needs the signal, which is why the signature
  above it takes one, and why production helpers usually accept a
  function of a signal rather than a finished promise. The last exercise
  asks you to build the planning half of a retry helper: which attempts
  happen, and how long it waits between them.
</p>

<h3>Interview questions</h3>
<p>
  Interviewers use async typing to see whether you know where the type
  system stops. These four come up often.
</p>

<h4>1. Why is the error in a catch clause unknown, and what do you do with it?</h4>
<p>
  <b>Model answer.</b> "Because JavaScript can throw any value, and
  TypeScript has no way to record what a function throws. Under
  <code>strict</code>, <code>useUnknownInCatchVariables</code> types the
  catch variable as <code>unknown</code>, so I must narrow it before use.
  I normalise it once with a <code>toError</code> helper that keeps
  <code>Error</code> instances and wraps anything else, with the original
  as <code>cause</code>."
</p>
<p>
  <b>Follow-up: is <code>.catch((e) =&gt; ...)</code> the same?</b> "No.
  The flag only affects <code>catch</code> clauses. The promise library
  types declare the rejection reason as <code>any</code>, so
  <code>e.message</code> compiles in a <code>.catch</code> callback and
  in <code>allSettled</code> results. I annotate the parameter as
  <code>unknown</code>, which is allowed because a callback may accept a
  wider type, and a lint rule can require it."
</p>

<h4>2. What is the type of this Promise.all, and why?</h4>
<pre><code>const [user, posts] = await Promise.all([getUser(id), getPosts(id)]);</code></pre>
<p>
  <b>Model answer.</b> "The result is the tuple <code>[User, Post[]]</code>,
  so <code>user</code> is a <code>User</code> and <code>posts</code> is a
  <code>Post[]</code>. <code>all</code> is declared with
  <code>T extends readonly unknown[] | []</code>; the empty tuple in the
  constraint makes the compiler infer the array literal as a tuple, and a
  mapped type applies <code>Awaited</code> to each position."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "an array of <code>User | Post[]</code>". That is what you get
  if the promises are first stored in an ordinary array variable,
  because the tuple is lost when the variable is inferred. Mention it:
  "if I built the list separately I would add <code>as const</code> or
  pass the literal directly".
</div>
<p>
  <b>Follow-up: and with <code>allSettled</code>?</b> "Same positions, but
  each one is a <code>PromiseSettledResult</code>, a discriminated union on
  <code>status</code>. I check <code>status === "fulfilled"</code> to read
  <code>value</code>; in the rejected branch <code>reason</code> is
  <code>any</code>, so I treat it as <code>unknown</code> and narrow."
</p>

<h4>3. Should this function throw or return a Result?</h4>
<p>
  <b>Model answer.</b> "It depends on who can act on the failure. If it
  is an expected outcome the caller handles differently, like not found
  or a validation failure, I return a Result with a discriminated error
  type, so the signature documents it and the compiler forces the check.
  Bugs and failures nobody nearby can handle, I throw, and one top-level
  handler deals with them. A throwing API gets wrapped once at the
  boundary."
</p>
<p>
  <b>Follow-up: what does a Result cost?</b> "Verbosity: every caller
  unwraps, including callers that only pass the failure on. It does not
  remove exceptions, so I still need <code>try</code>/<code>catch</code>
  at the edges. And a codebase that half adopts it makes readers guess
  which style each function uses, so I agree on the rule per layer."
</p>

<h4>4. What is a floating promise, and how do you prevent it?</h4>
<p>
  <b>Model answer.</b> "A promise nobody awaits, returns or handles. Its
  rejection becomes unhandled and its result arrives when nothing is
  waiting. The compiler only flags a promise used as a condition. I turn
  on typescript-eslint's <code>no-floating-promises</code> and
  <code>no-misused-promises</code>, which use type information, and I
  mark deliberate fire-and-forget calls with <code>void</code>."
</p>
<p>
  <b>Follow-up: why does <code>forEach(async ...)</code> compile?</b>
  "Because <code>forEach</code>'s callback type returns
  <code>void</code>, and a <code>void</code> return in a callback type
  accepts any return value, a promise included. The type says 'I ignore
  your result', and the promise is the result. <code>no-misused-promises</code>
  reports it; the fix is <code>for...of</code> with <code>await</code>
  or <code>Promise.all</code> over a <code>map</code>."
</p>

<p><b>How to recognise an async typing question:</b></p>
<ul>
  <li><code>err.message</code> or <code>(err as Error)</code> inside a <code>catch</code>: the question is about <code>unknown</code> and narrowing.</li>
  <li>Destructuring <code>Promise.all</code>: tuple inference and <code>Awaited</code>.</li>
  <li>"How would you type the errors of this function?": there are no typed throws, so Result types or documented error classes.</li>
  <li><code>async</code> inside <code>forEach</code>, an event handler or a <code>setTimeout</code>: floating promises and <code>void</code> callbacks.</li>
  <li>A generic wrapper (<code>retry</code>, <code>withTimeout</code>, <code>memoize</code>) around an async function: does <code>T</code> carry through, and what happens to the error?</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A
  <code>Promise&lt;T&gt;</code> types the success and not the failure. So
  I let async functions infer or annotate <code>Promise&lt;T&gt;</code>,
  treat every caught value as <code>unknown</code>, return a Result for
  failures callers are meant to handle, pass an <code>AbortSignal</code>
  down every slow call, and let lint find the promises nobody waits for."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say what type an async function returning <code>Promise.resolve("a")</code> gets, and why it is not nested.</li>
    <li>Type a <code>then</code>/<code>catch</code>/<code>finally</code> chain by hand, link by link, as in the dry run.</li>
    <li>Explain the <code>| []</code> in <code>Promise.all</code>'s constraint, and how to lose the tuple by accident.</li>
    <li>Say which of a <code>catch</code> clause and a <code>.catch</code> callback gives <code>unknown</code>, and how to make the other one safe.</li>
    <li>Give one failure you would return as a Result and one you would throw, with the reason.</li>
    <li>Type an error-first callback so that checking <code>err</code> narrows <code>value</code>.</li>
    <li>Write the signature of a generic <code>retry</code> that keeps the result type and accepts a signal.</li>
    <li>Explain why <code>forEach(async ...)</code> compiles, what goes wrong at run time, and which rule reports it.</li>
  </ul>
</div>`,
};
