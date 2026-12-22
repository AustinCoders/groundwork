import type { Chapter } from "../types";

export const tsNarrowing: Chapter = {
  id: "ts-narrowing",
  num: "I2",
  title: "Narrowing",
  short: "Narrowing",
  levels: ["intermediate"],
  prerequisites: ["ts-basic-types", "ts-functions", "ts-union-intersection", "ts-classes", "ts-dom-json"],
  practice: ["ex-tsnarrow-type-tag", "ex-tsnarrow-with-defaults", "ex-tsnarrow-assert-user", "ex-tsnarrow-make-guard"],
  ready: true,
  subtitle: "How the compiler follows your checks, where it forgets them, and where it simply takes your word.",
  body: `<h3>What the compiler is doing when it narrows</h3>
<p>
  The unions chapter (B5) gave narrowing its first outing: write an
  ordinary JavaScript check, and inside the branch the compiler drops
  the members of the union that the check ruled out. That is enough to
  use narrowing. This chapter is about the machinery underneath, because
  every surprising narrowing behaviour, from a check that is "forgotten"
  inside a callback to a guard function that compiles while lying,
  follows from how that machinery works.
</p>
<p>
  Start with a distinction the compiler makes for every variable. The
  <b>declared type</b> is the type it was given when it was created,
  by an annotation or by inference. It never changes. The
  <b>narrowed type</b> is what the compiler believes the variable holds
  at one particular line. It can differ from line to line, but it is
  always some part of the declared type: narrowing removes possibilities,
  it never invents new ones.
</p>
<p>
  To work out the narrowed type, the compiler treats each function as a
  <b>control flow graph</b>. The code is cut into straight runs of
  statements, and the runs are joined by arrows wherever execution can
  split or jump: <code>if</code> and <code>else</code>,
  <code>switch</code> cases, <code>return</code>, <code>throw</code>,
  loops, and even the operators <code>&amp;&amp;</code>,
  <code>||</code>, <code>??</code> and <code>? :</code>, which decide
  whether their right side runs at all.
</p>
<p>
  When you use <code>v</code> on some line, the checker starts there and
  walks the arrows <em>backwards</em> towards the declaration. Each node
  it passes either says something about <code>v</code> or does not:
</p>
<ul>
  <li>A <b>condition</b> such as <code>typeof v === "number"</code> says something on each of its two outgoing arrows. On the true arrow only the members that could pass the test survive; on the false arrow only the members that could fail it.</li>
  <li>An <b>assignment</b> to <code>v</code> replaces whatever was known before with the type of the assigned value.</li>
  <li>A <b>join</b>, where two arrows meet again (after an <code>if</code> with no <code>return</code> inside, say), produces the union of the types arriving along each arrow.</li>
  <li>A <code>return</code> or <code>throw</code> ends a path, so nothing from it reaches the lines below.</li>
</ul>
<p>
  The last rule is why an early return narrows the rest of a function:
  the path where the check failed simply never arrives at the later
  lines. And the walk only happens for references the checker actually
  needs, which keeps it cheap even in long functions.
</p>

<figure>
  <svg viewBox="0 0 680 500" class="dg" role="img" aria-label="Control flow graph of the format function: the declared type enters, the null check sends null and undefined to an early return, the typeof check splits number from string, the number branch is reassigned to string, and the two branches join as string">
    <g class="rough">
      <rect class="box" x="40" y="20" width="300" height="48" rx="8" />
      <rect class="boxy" x="40" y="110" width="300" height="48" rx="8" />
      <rect class="boxr" x="420" y="110" width="220" height="48" rx="8" />
      <rect class="boxy" x="40" y="210" width="300" height="48" rx="8" />
      <rect class="box" x="420" y="210" width="220" height="48" rx="8" />
      <rect class="box" x="420" y="300" width="220" height="48" rx="8" />
      <rect class="boxg" x="40" y="350" width="300" height="48" rx="8" />
      <rect class="boxg" x="40" y="432" width="300" height="48" rx="8" />
    </g>
    <line class="ln" x1="190" y1="68" x2="190" y2="106" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="134" x2="416" y2="134" marker-end="url(#arrow)" />
    <line class="ln" x1="190" y1="158" x2="190" y2="206" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="234" x2="416" y2="234" marker-end="url(#arrow)" />
    <line class="ln" x1="530" y1="258" x2="530" y2="296" marker-end="url(#arrow)" />
    <line class="ln" x1="190" y1="258" x2="190" y2="346" marker-end="url(#arrow)" />
    <line class="ln" x1="530" y1="348" x2="344" y2="372" marker-end="url(#arrow)" />
    <line class="ln" x1="190" y1="398" x2="190" y2="428" marker-end="url(#arrow)" />
    <text class="lbl" x="190" y="49" text-anchor="middle" style="font-size:14px">v: string | number | null | undefined</text>
    <text class="lbl" x="190" y="139" text-anchor="middle" style="font-size:14px">v == null ?</text>
    <text class="lbl" x="530" y="139" text-anchor="middle" style="font-size:14px">return "-"   (path ends)</text>
    <text class="lbl" x="190" y="239" text-anchor="middle" style="font-size:14px">typeof v === "number" ?</text>
    <text class="lbl" x="530" y="239" text-anchor="middle" style="font-size:14px">v is number</text>
    <text class="lbl" x="530" y="329" text-anchor="middle" style="font-size:14px">v = v.toFixed(2): string</text>
    <text class="lbl" x="190" y="379" text-anchor="middle" style="font-size:14px">join: string | string = string</text>
    <text class="lbl" x="190" y="461" text-anchor="middle" style="font-size:14px">return v.trim()   v is string</text>
    <text class="sm" x="378" y="126" text-anchor="middle">true: null | undefined</text>
    <text class="sm" x="200" y="188">false: string | number</text>
    <text class="sm" x="378" y="226" text-anchor="middle">true</text>
    <text class="sm" x="200" y="308">false: string</text>
    <text class="sm" x="460" y="384">string</text>
  </svg>
  <figcaption>The compiler's view of <code>format</code>. Each condition splits the type along its two arrows, the assignment replaces it, and the join unions what arrives. Walking back from <code>v.trim()</code>, every path delivers a <code>string</code>.</figcaption>
</figure>

<h4>Dry run: the type of v on every line of format()</h4>
<pre><code>function format(v: string | number | null | undefined): string {
  if (v == null) return "-";
  if (typeof v === "number") {
    v = v.toFixed(2);
  }
  return v.trim();
}</code></pre>
<p>
  The table follows one call, <code>format(3.14159)</code>, through the
  function, and next to each step records what the compiler knows. The
  two columns are worth keeping apart: the run-time column holds one
  value, the compiler column holds every value that could possibly be
  there.
</p>
<table>
  <tr><th>Step</th><th>Line</th><th>At run time, v = 3.14159</th><th>What the compiler knows about v</th></tr>
  <tr><td>1</td><td>enter the function</td><td><code>3.14159</code></td><td>the declared type, <code>string | number | null | undefined</code></td></tr>
  <tr><td>2</td><td><code>if (v == null) return "-"</code></td><td>false, carry on</td><td>true arrow: <code>null | undefined</code>, which returns; false arrow: <code>string | number</code></td></tr>
  <tr><td>3</td><td><code>if (typeof v === "number")</code></td><td>true, enter the block</td><td>inside the block: <code>number</code>, so <code>toFixed</code> compiles</td></tr>
  <tr><td>4</td><td><code>v = v.toFixed(2)</code></td><td><code>"3.14"</code></td><td><code>string</code>: the assignment replaces the narrowing (allowed, because <code>string</code> is in the declared type)</td></tr>
  <tr><td>5</td><td>end of the <code>if</code>: a join</td><td>no work</td><td><code>string</code> from the block, joined with <code>string</code> from the false arrow of step 3: <code>string</code></td></tr>
  <tr><td>6</td><td><code>return v.trim()</code></td><td><code>"3.14"</code></td><td><code>string</code>, so <code>trim</code> compiles</td></tr>
</table>
<p class="sub">
  Call it with <code>"  hi "</code> instead and step 3 takes the false
  arrow, skips the block, and returns <code>"hi"</code>; with
  <code>undefined</code>, step 2 returns <code>"-"</code>. The compiler
  never runs the function. It reasons about all three calls at once,
  which is exactly why it must keep the whole set of possibilities on
  each line. Delete line 4 and step 5 becomes
  <code>number | string</code>, and <code>v.trim()</code> is refused.
</p>

<h3>The built-in guards and their traps</h3>
<p>
  Five kinds of check narrow without any help from you. Each matches a
  JavaScript operator, and each inherits that operator's quirks. The
  compiler models the quirks faithfully, which is good, but it means the
  quirk bites in your logic rather than in your types.
</p>
<table>
  <tr><th>Guard</th><th>Narrows by</th><th>The trap</th></tr>
  <tr><td><code>typeof v === "..."</code></td><td>the eight <code>typeof</code> strings</td><td><code>"object"</code> includes <code>null</code> and arrays; <code>NaN</code> is a <code>"number"</code></td></tr>
  <tr><td><code>if (v)</code>, <code>!v</code>, <code>&amp;&amp;</code></td><td>truthiness</td><td><code>0</code>, <code>""</code> and <code>NaN</code> are falsy but are real values</td></tr>
  <tr><td><code>===</code>, <code>!==</code>, <code>== null</code>, <code>switch</code></td><td>equality with a value</td><td>almost none; <code>== null</code> is the one loose comparison worth keeping</td></tr>
  <tr><td><code>"key" in v</code></td><td>which members declare the property</td><td>optional properties keep a member in both branches</td></tr>
  <tr><td><code>v instanceof C</code></td><td>the class's instance type</td><td>needs a real constructor; fails across frames and duplicate library copies</td></tr>
</table>

<h4>typeof</h4>
<p>
  On a union, <code>typeof</code> keeps the members whose
  <code>typeof</code> string matches. On <code>unknown</code> it invents
  the type from the string: <code>"string"</code> gives
  <code>string</code>, <code>"function"</code> gives the broad built-in
  type <code>Function</code>, and <code>"object"</code> gives
  <code>object | null</code>, because <code>typeof null</code> is
  <code>"object"</code>. Forgetting the null is the classic mistake, and
  the compiler catches it:
</p>
<pre><code>function keys(v: unknown) {
  if (typeof v === "object") return Object.keys(v);
}</code></pre>
<pre><code>error TS2769: No overload matches this call.
  Overload 1 of 2, '(o: {}): string[]', gave the following error.
    Argument of type 'object | null' is not assignable to parameter of type '{}'.
      Type 'null' is not assignable to type '{}'.
  Overload 2 of 2, '(o: object): string[]', gave the following error.
    Argument of type 'object | null' is not assignable to parameter of type 'object'.
      Type 'null' is not assignable to type 'object'.</code></pre>
<p>
  Two quirks it cannot catch. <code>typeof []</code> is also
  <code>"object"</code>, so an object check lets arrays through unless
  you test <code>Array.isArray</code> as well. And <code>typeof NaN</code>
  is <code>"number"</code>: no TypeScript type separates
  <code>NaN</code> from other numbers, so after a <code>typeof</code>
  check a parsed value may still be <code>NaN</code>, and only
  <code>Number.isNaN</code> or <code>Number.isFinite</code> will tell
  you. One more hole: <code>Array.isArray</code> narrows
  <code>unknown</code> to <code>any[]</code>, and <code>any</code> turns
  checking off, so check the elements before you trust them.
</p>

<h4>Truthiness</h4>
<p>
  JavaScript has eight falsy values: <code>false</code>, <code>0</code>,
  <code>-0</code>, <code>0n</code>, <code>""</code>, <code>null</code>,
  <code>undefined</code> and <code>NaN</code>. In the truthy branch of
  <code>if (v)</code> the compiler removes <code>null</code>,
  <code>undefined</code> and the literal <code>false</code>. In the
  falsy branch it can remove very little: for
  <code>s: string | null</code>, the type inside <code>if (!s)</code> is
  still <code>string | null</code>, because the empty string is a
  string. It has no separate type for "the empty string" unless you
  wrote literal types yourself.
</p>
<p>
  B5 showed the obvious bug: <code>if (!v) return "none"</code> treats
  <code>0</code> as missing. The quieter version lives in defaults.
  <code>options.retries || 3</code> turns a deliberate <code>0</code>
  into <code>3</code>, and the compiler is perfectly happy, because the
  result is a <code>number</code> either way. The fix is to say which
  values you mean: <code>??</code> replaces only <code>null</code> and
  <code>undefined</code>, and <code>v != null</code> tests for exactly
  those two.
</p>
<div class="try">
  <pre><code>const settings = { retries: 0, label: "", verbose: false };

console.log("||", settings.retries || 3, JSON.stringify(settings.label || "untitled"), settings.verbose || true);
console.log("??", settings.retries ?? 3, JSON.stringify(settings.label ?? "untitled"), settings.verbose ?? true);

const counts = [0, 4, null, 2];
console.log("truthy:", counts.filter((n) =&gt; n).length);
console.log("!= null:", counts.filter((n) =&gt; n != null).length);</code></pre>
</div>
<p class="sub">
  Every <code>||</code> on the first line throws away a value someone
  chose on purpose. Try changing <code>retries</code> to
  <code>null</code>: only then should the default win.
</p>

<h4>Equality</h4>
<p>
  <code>v === x</code> keeps only the members that could equal
  <code>x</code>, and it narrows <em>both</em> sides: comparing
  <code>a: string | number</code> with <code>b: string | boolean</code>
  narrows both to <code>string</code> inside the branch, since that is
  the only type they share. <code>v == null</code> is true for both
  <code>null</code> and <code>undefined</code> and nothing else, so it is
  the one loose comparison most style guides allow, and the compiler
  narrows it exactly that way. A <code>switch</code> narrows case by
  case, and <code>switch (true)</code> with <code>typeof</code> tests in
  the cases narrows too in current TypeScript, so a long
  <code>if</code>/<code>else if</code> chain can be written either way.
</p>

<h4>in</h4>
<p>
  B5 used <code>"swim" in pet</code> to split fish from birds, and B8
  used <code>in</code> on an <code>object</code> to discover a property.
  The trap appears when the property is optional in some member:
</p>
<pre><code>type Card = { number: string; cvc: string };
type Wallet = { email: string; pin?: string };

function pay(m: Card | Wallet) {
  if ("pin" in m) {
    <span class="c">// m: Wallet</span>
  } else {
    <span class="c">// m: Card | Wallet, because a Wallet may simply have no pin</span>
  }
}</code></pre>
<p>
  The compiler is right: a wallet without a pin lands in the
  <code>else</code>. If you wanted "is this a card?", test a property
  every card has and no wallet declares, or better, give the union a
  tag. Note too that <code>in</code> looks up the prototype chain at run
  time, so <code>"toString" in {}</code> is <code>true</code>.
</p>

<h4>instanceof</h4>
<p>
  <code>e instanceof ApiError</code> narrows to the instance type of the
  class, which makes it the natural guard for errors, dates, maps and
  your own classes. In a chain, test the subclass first:
  <code>ApiError</code> before <code>Error</code>, since every
  <code>ApiError</code> is also an <code>Error</code>. It works only on
  things that exist at run time. An interface or a type alias is erased
  by the compiler, so there is nothing to test against:
</p>
<pre><code>interface Fish { swim(): void }
if (pet instanceof Fish) { }</code></pre>
<pre><code>error TS2693: 'Fish' only refers to a type, but is being used as a value here.</code></pre>
<p>
  At run time <code>instanceof</code> walks the prototype chain looking
  for <code>C.prototype</code>. An array created in another frame (an
  iframe, say) has a different <code>Array.prototype</code>, so it fails
  <code>instanceof Array</code>; that is why <code>Array.isArray</code>
  exists. The same thing happens when two copies of one library end up
  in a bundle: an error built by one copy's class is not an
  <code>instanceof</code> the other copy's class.
</p>

<h3>Discriminated unions, one level deeper</h3>
<p>
  B5 built discriminated unions on a string tag and checked them for
  exhaustiveness with <code>never</code>. Two details complete the
  picture. First, a tag does not have to be a string. Any property that
  every member has, with a literal type in each, discriminates:
  numbers, <code>true</code> and <code>false</code>, even
  <code>undefined</code>. The most common shape in real code is a
  boolean tag:
</p>
<pre><code>type Result = { ok: true; value: number } | { ok: false; error: string };

function show(r: Result) {
  if (r.ok) return r.value.toFixed(1);   <span class="c">// r: { ok: true; value: number }</span>
  return "failed: " + r.error;           <span class="c">// r: { ok: false; error: string }</span>
}</code></pre>
<p>
  Second, checking a property narrows the <em>parent object</em> only
  when the property is a discriminant. Checking the type of an ordinary
  property narrows that property on that line, and nothing else:
</p>
<pre><code>type Field = { kind: string; data: string | number };

function onlyText(f: Field) {
  if (typeof f.data === "string") {
    f.data.toUpperCase();                                 <span class="c">// fine</span>
    const t: { kind: string; data: string } = f;          <span class="c">// error</span>
  }
}</code></pre>
<pre><code>error TS2322: Type 'Field' is not assignable to type '{ kind: string; data: string; }'.
  Types of property 'data' are incompatible.
    Type 'string | number' is not assignable to type 'string'.
      Type 'number' is not assignable to type 'string'.</code></pre>
<p>
  <code>Field</code> is one object type, not a union, so there is
  nothing to remove from it. If code needs to pass "a field whose data
  is text" around, model it as a union with a tag, or copy the narrowed
  property into a new object, as B8 did when it built a fresh
  <code>User</code> from checked fields.
</p>

<h3>Assignments and what resets a narrowing</h3>
<p>
  An assignment narrows too. The variable takes on the type of whatever
  you assigned, cut down to fit the declared type:
</p>
<pre><code>let x: string | number | null = "hi";
x.toUpperCase();        <span class="c">// fine: x is string right after the assignment</span>
x = 42;
x.toFixed();            <span class="c">// fine: now number</span>
x = Math.random() &gt; 0.5 ? "a" : null;
x.length;               <span class="c">// error TS18047: 'x' is possibly 'null'.</span></code></pre>
<p>
  Each assignment throws away everything known before it, including
  every check, which is why reassigning a variable between a check and
  its use is a classic way to lose a narrowing. A <code>const</code> can
  never be reassigned, so a narrowing on it holds for every line below in
  its scope. <code>const</code> also unlocks <b>aliased conditions</b>:
  store a check in a constant and test the constant later.
</p>
<pre><code>function len(v: string | number) {
  const isText = typeof v === "string";
  if (isText) return v.length;     <span class="c">// v: string, via the alias</span>
  return v;
}</code></pre>
<p>
  The compiler follows the alias only while it can prove nothing changed
  in between: the tested variable must be a <code>const</code>, a
  <code>readonly</code> property, or a parameter that is never assigned.
  Add <code>v = 3</code> before the <code>if</code> and the alias is
  ignored.
</p>

<h4>Properties survive function calls</h4>
<p>
  Here is a rule that surprises people, and it is a deliberate
  trade-off. A narrowing on a property such as <code>box.value</code>
  survives a function call, even a call that receives
  <code>box</code> and could change it. The compiler does not look
  inside called functions. If it assumed every call might change every
  property, a single <code>console.log</code> between a check and its
  use would wipe the narrowing, and real code would be buried in repeated
  checks. So it is optimistic, and occasionally wrong:
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>type Box = { value: string | null };

function reset(b: Box) {
  b.value = null;
}

const box: Box = { value: "ready" };
if (box.value !== null) {
  console.log(box.value.length);
  reset(box);
  console.log(box.value.length);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>5</code> then <code>5</code></li>
    <li data-choice="b"><code>5</code> then a <code>TypeError</code></li>
    <li data-choice="c">nothing: the compiler refuses the second <code>box.value.length</code></li>
    <li data-choice="d"><code>5</code> then <code>undefined</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The code compiles: the narrowing to <code>string</code> on
      <code>box.value</code> survives the call to <code>reset</code>,
      because the compiler does not assume calls change properties. At
      run time <code>reset</code> sets <code>value</code> to
      <code>null</code>, and reading <code>length</code> of
      <code>null</code> throws. The defence is to copy the property into
      a <code>const</code> before the call
      (<code>const v = box.value</code>), so the narrowing is on a value
      nobody else can change.
    </p>
  </div>
</div>

<h3>Callbacks: why narrowing is lost</h3>
<p>
  A function written inside a narrowed branch does not necessarily run
  there. It might be stored and called later, by a timer, an event, or
  an array method, and by then the variable it reads may hold something
  else. JavaScript makes the danger concrete:
</p>
<div class="try">
  <pre><code>const later = [];
let label = "draft";

if (label !== null) {
  later.push(() =&gt; label.toUpperCase());   <span class="c">// label was checked here...</span>
}
label = null;                              <span class="c">// ...but changed before the callback ran</span>

for (const job of later) {
  try {
    console.log(job());
  } catch (err) {
    console.log(err.name + ": " + err.message);
  }
}</code></pre>
</div>
<p class="sub">
  The check was true when the arrow was created and false when it ran.
  Delete the line <code>label = null</code> and run it again.
</p>
<p>
  Typed as <code>let label: string | null</code>, the same code is
  refused at the arrow: <code>error TS18047: 'label' is possibly
  'null'.</code> The rule the compiler uses inside a function created
  in a narrowed branch:
</p>
<ul>
  <li>A <code>const</code> keeps its narrowing, because it cannot change.</li>
  <li>A <code>let</code> or a parameter keeps its narrowing only if no assignment to it comes <em>after</em> the point where the callback is created. The compiler can see every assignment in the function, so it can prove the value is frozen from then on. (This check arrived in TypeScript 5.4; older versions dropped the narrowing for every <code>let</code> and parameter.)</li>
  <li>A <code>let</code> declared outside the function, for example at module level, loses it, because code elsewhere could assign it at any time.</li>
  <li>A property access such as <code>box.value</code> always loses it inside the callback. Anyone holding the object could change the property before the callback runs.</li>
</ul>
<p>
  So the cure is always the same, and it is cheap: inside the narrowed
  branch, copy the value into a <code>const</code> and let the callback
  read the copy.
</p>
<pre><code>if (box.value !== null) {
  const value = box.value;                 <span class="c">// value: string, frozen</span>
  items.forEach((i) =&gt; use(value, i));     <span class="c">// fine</span>
}</code></pre>
<p>
  Notice how the last two sections pull in opposite directions. Across
  a direct call, the compiler is optimistic and keeps property
  narrowings. Inside a callback it is pessimistic and drops them. Both
  are judgement calls about what is usually true, made so that ordinary
  code compiles without constant rechecking, and both have cases where
  they are wrong. The <code>const</code> copy is correct in both.
</p>

<h3>Type predicates: guards you write</h3>
<p>
  Real checks grow. Validating that an <code>unknown</code> from a
  server is a <code>User</code> takes several lines, and you want to
  write them once. But move a check into a function returning
  <code>boolean</code> and, in general, the narrowing stays behind: all
  the caller learns is "true" or "false", not what the truth means for
  the argument.
</p>
<p>
  A <b>type predicate</b> is a return type that carries that meaning.
  Write <code>parameterName is Type</code> where the return type would
  go:
</p>
<pre><code>type User = { id: number; name: string };

function isUser(v: unknown): v is User {
  if (typeof v !== "object" || v === null) return false;
  return "id" in v &amp;&amp; typeof v.id === "number" &amp;&amp;
         "name" in v &amp;&amp; typeof v.name === "string";
}

function greet(input: unknown) {
  if (isUser(input)) return "hi " + input.name;   <span class="c">// input: User</span>
  return "who are you?";                          <span class="c">// input: unknown</span>
}</code></pre>
<p>
  At run time nothing changes: <code>isUser</code> returns an ordinary
  boolean. At compile time a call in a condition narrows the argument:
  to <code>User</code> on the true branch and, when the argument's type
  is a union, to the members that are not <code>User</code> on the false
  branch. Predicates also teach array methods: <code>list.filter(isUser)</code>
  returns <code>User[]</code>, because <code>filter</code> has an
  overload for predicate callbacks. The predicate type has to fit the
  parameter: <code>(x: string): x is number</code> is refused with
  <code>error TS2677: A type predicate's type must be assignable to its
  parameter's type.</code>
</p>
<p>
  Now the uncomfortable part. The compiler checks that the body returns
  a boolean, and that is all. It does not check that the boolean is
  <em>true exactly when the value is a <code>User</code></em>. This
  compiles:
</p>
<pre><code>function isUser(v: unknown): v is User {
  return true;            <span class="c">// compiles, and now everything is a User</span>
}</code></pre>
<p>
  A predicate is a promise from you to the compiler, in the same family
  as <code>as</code>: the compiler stops checking and takes your word. A
  wrong predicate is worse than a wrong <code>as</code>, because an
  <code>as</code> sits at the line where it lies, while a predicate lies
  at every call site, far from its body.
</p>

<h4>The else branch believes you too</h4>
<p>
  The usual way predicates go wrong is not <code>return true</code>. It
  is a predicate that checks <em>more</em> than its type says, because
  the false branch then removes the type even when the value had it.
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function isNonEmpty(v: unknown): v is string {
  return typeof v === "string" &amp;&amp; v.length &gt; 0;
}

function show(v: string | number): string {
  if (isNonEmpty(v)) return "text " + v.toUpperCase();
  return "number " + v.toFixed(1);
}

console.log(show("hi"));
console.log(show(2));
console.log(show(""));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>text HI</code>, <code>number 2.0</code>, <code>text </code></li>
    <li data-choice="b">nothing: the compiler refuses <code>v.toFixed</code>, since <code>v</code> could still be a string</li>
    <li data-choice="c"><code>text HI</code>, <code>number 2.0</code>, then a <code>TypeError</code></li>
    <li data-choice="d"><code>text HI</code>, <code>number 2.0</code>, <code>number NaN</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The predicate says "false means not a string", so in the second
      line of <code>show</code> the compiler narrows <code>v</code> to
      <code>number</code> and accepts <code>toFixed</code>. The empty
      string makes the predicate return false while still being a
      string, so <code>"".toFixed</code> is <code>undefined</code> and
      calling it throws. An honest predicate is true <em>if and only
      if</em> the value has the type. "Non-empty" needs its own boolean
      function (with an ordinary <code>typeof</code> check at the call
      site), or a type of its own, which later chapters build.
    </p>
  </div>
</div>

<p>
  Three habits keep predicates honest. Make the body check exactly the
  type, field by field, and no more. Keep it short enough to read at a
  glance next to the type it guards, and update both together. Test it
  with a value of every member of the union, on both branches. And when
  the validation is large or comes from outside your code, prefer a
  schema library that produces the type <em>from</em> the check, so the
  two cannot drift: that is the next chapter, on runtime validation.
</p>

<h3>Inferred type predicates</h3>
<p>
  Since TypeScript 5.5 the compiler can write simple predicates for
  you. It infers <code>x is T</code> for a function when all of these
  hold: there is no return type annotation, the body has a single
  <code>return</code> statement, the function does not assign to its
  parameter, and the returned expression narrows the parameter.
</p>
<pre><code>const isText = (v: unknown) =&gt; typeof v === "string";
<span class="c">// inferred: (v: unknown) =&gt; v is string</span>

const present = [1, null, 2].filter((x) =&gt; x !== null);
<span class="c">// number[]; before 5.5 this was (number | null)[]</span></code></pre>
<p>
  The second line is the change most people notice: the old trick of
  writing a hand-made <code>isDefined</code> helper just to make
  <code>filter</code> narrow is no longer needed for simple cases.
</p>
<p>
  The compiler applies the same honesty rule as above, and applies it
  strictly. It infers <code>x is T</code> only when <em>false</em> also
  means "not <code>T</code>". So <code>(x: number | string) =&gt;
  typeof x === "number" &amp;&amp; x &gt; 0</code> gets no predicate,
  because a false result could still be a number, the negative ones.
  That is precisely the mistake <code>isNonEmpty</code> made by hand,
  and the compiler refuses to make it. Multi-statement validators like
  <code>isUser</code> fall outside the single-<code>return</code> rule
  and still need the annotation.
</p>

<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const raw = [3, null, 0, 7, undefined];

const kept = raw.filter((x) =&gt; x != null);
const truthy = raw.filter((x) =&gt; !!x);

console.log(kept.length, truthy.length);
console.log(kept.join(","), truthy.join(","));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3 2</code> then <code>3,0,7 3,7</code></li>
    <li data-choice="b"><code>3 3</code> then <code>3,0,7 3,0,7</code></li>
    <li data-choice="c"><code>2 2</code> then <code>3,7 3,7</code></li>
    <li data-choice="d"><code>3 2</code> then <code>3,7 3,7</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>!= null</code> drops only <code>null</code> and
      <code>undefined</code>, so the <code>0</code> stays; <code>!!x</code>
      drops the <code>0</code> as well. The types tell the same story:
      <code>kept</code> is inferred as <code>number[]</code>, but
      <code>truthy</code> stays <code>(number | null | undefined)[]</code>,
      because "<code>!!x</code> is false" does not prove that
      <code>x</code> is missing: it could be <code>0</code>. The
      compiler refused to infer a predicate that would have been a lie.
    </p>
  </div>
</div>

<h3>Assertion functions</h3>
<p>
  A predicate suits code that has something to do in both branches.
  Often there is nothing sensible to do when the check fails except
  stop: a config value that must exist, an argument that must be a
  string. For that, TypeScript has <b>assertion functions</b>. They
  return nothing when the check passes and throw when it fails, and
  their return type tells the compiler what is true after a call that
  returned:
</p>
<pre><code>function assertIsString(v: unknown, name: string): asserts v is string {
  if (typeof v !== "string") throw new TypeError(name + " must be a string");
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function connect(url: unknown, port: number | null) {
  assertIsString(url, "url");
  assert(port !== null, "port is required");
  return url.toUpperCase() + ":" + port.toFixed();   <span class="c">// url: string, port: number</span>
}</code></pre>
<p>
  The first form, <code>asserts v is T</code>, narrows the named
  argument like a predicate's true branch, but for the whole rest of the
  scope, since the only way past the call is for it to return. The second
  form, <code>asserts condition</code>, narrows by whatever the
  condition expression says, which is how Node's <code>assert</code>
  module is typed. In the control flow graph, the call acts like an
  <code>if</code> whose false arrow ends in a <code>throw</code>.
</p>
<p>
  Two rules come with them. The function must return
  <code>void</code>; <code>return true</code> inside one is refused with
  <code>error TS2322: Type 'boolean' is not assignable to type
  'void'</code>. And the compiler must know the function is an assertion
  before it analyses the call, so an arrow function stored in a
  <code>const</code> without a written type is refused at the call
  site:
</p>
<pre><code>const assertText = (v: unknown): asserts v is string =&gt; { <span class="c">/* ... */</span> };
assertText(input);</code></pre>
<pre><code>error TS2775: Assertions require every name in the call target to be declared with an explicit type annotation.</code></pre>
<p>
  Declare it with <code>function</code>, or annotate the constant with
  the full function type. The honesty problem is the same as with
  predicates, in a sharper form: the compiler does not check that the
  body throws. An assertion function that forgets its
  <code>throw</code> narrows every caller and protects none of them.
</p>
<div class="try" data-lang="ts">
  <pre><code>type User = { id: number; name: string };

function assertUser(v: unknown): asserts v is User {
  if (typeof v !== "object" || v === null) throw new TypeError("expected an object");
  if (!("id" in v) || typeof v.id !== "number") throw new TypeError("id: expected a number");
  if (!("name" in v) || typeof v.name !== "string") throw new TypeError("name: expected a string");
}

for (const input of [{ id: 1, name: "Ana" }, { id: "1", name: "Raj" }, null]) {
  try {
    assertUser(input);
    console.log("ok:", input.name);     <span class="c">// input: User from here on</span>
  } catch (err) {
    console.log("rejected:", (err as Error).message);
  }
}</code></pre>
</div>
<p class="sub">
  Comment out the <code>throw</code> on the <code>id</code> line and run
  again: the second input is now accepted as a <code>User</code> with a
  string id, and the compiler cannot tell.
</p>
<table>
  <tr><th></th><th>Type predicate</th><th>Assertion function</th><th><code>as</code></th></tr>
  <tr><td>Returns</td><td><code>boolean</code></td><td>nothing, or throws</td><td>the same value</td></tr>
  <tr><td>Narrows</td><td>inside each branch of the <code>if</code></td><td>every line after the call</td><td>that one expression</td></tr>
  <tr><td>Runs a check</td><td>yes, the body you wrote</td><td>yes, the body you wrote</td><td>no</td></tr>
  <tr><td>Compiler verifies the check matches the type</td><td>no</td><td>no</td><td>no (only that the types overlap)</td></tr>
  <tr><td>Use it when</td><td>both outcomes have work to do</td><td>failure should stop the program</td><td>you know something no check can show</td></tr>
</table>

<h3>satisfies: check without widening</h3>
<p>
  B2 introduced <code>satisfies</code> as a check that leaves the
  inferred type in place. Seen through this chapter, the reason it
  matters is that it decides what the <em>declared</em> type is, and
  the declared type is the ceiling for every later narrowing.
</p>
<p>
  Annotate a value and the annotation becomes its declared type. Every
  use starts from that broad type, so you have to narrow again things
  you already knew when you wrote the literal:
</p>
<pre><code>type Color = string | [number, number, number];

const palette: Record&lt;string, Color&gt; = { red: [255, 0, 0], text: "#222" };
palette.text.toUpperCase();     <span class="c">// error: Color might be a tuple</span>
palette.txet;                   <span class="c">// no error: any string key is allowed</span></code></pre>
<pre><code>error TS2339: Property 'toUpperCase' does not exist on type 'Color'.
  Property 'toUpperCase' does not exist on type '[number, number, number]'.</code></pre>
<p>
  The annotation cost twice: it forgot that <code>text</code> is a
  string, and it made a typo like <code>txet</code> legal, since a
  <code>Record&lt;string, ...&gt;</code> claims every key exists. With
  <code>satisfies</code> the literal is still checked against the same
  type, but the declared type is what was inferred from the literal:
</p>
<pre><code>const palette = { red: [255, 0, 0], text: "#222" } satisfies Record&lt;string, Color&gt;;
palette.text.toUpperCase();          <span class="c">// fine: text is string</span>
palette.red.map((c) =&gt; c / 255);     <span class="c">// fine: red is a number tuple</span>
palette.txet;                        <span class="c">// error, below</span></code></pre>
<pre><code>error TS2339: Property 'txet' does not exist on type '{ red: [number, number, number]; text: string; }'.</code></pre>
<p>
  Nothing is left to narrow, because nothing was widened. Combine it
  with <code>as const</code> (<code>{ ... } as const satisfies T</code>)
  when you also want the values kept as literal types, for example route
  names that later feed a discriminated union. And compare it with
  <code>as</code> once more: <code>as</code> also changes the type of
  the expression, but in the dangerous direction, without checking that
  the literal fits.
</p>

<h3>Where narrowing trusts you</h3>
<p>
  Narrowing is sound for the built-in guards on local
  <code>const</code> values: if the compiler says <code>v</code> is a
  string on a line, it is. Everywhere else in this chapter, the compiler
  has accepted a claim it does not verify, either from you or from its
  own optimistic rules. It helps to have them in one list, because they
  are exactly where a well-typed program crashes.
</p>
<table>
  <tr><th>Where</th><th>What the compiler takes on trust</th><th>Keep it honest by</th></tr>
  <tr><td>Type predicate</td><td>true exactly when the value has the type</td><td>checking exactly the type, testing both branches</td></tr>
  <tr><td>Assertion function</td><td>the body throws when the check fails</td><td>a test that the bad input throws</td></tr>
  <tr><td>Property narrowing across a call</td><td>the call did not change the property</td><td>copying the property into a <code>const</code> first</td></tr>
  <tr><td><code>"key" in v</code></td><td>members that do not declare <code>key</code> do not have it</td><td>preferring a tag to <code>in</code> on unions</td></tr>
  <tr><td><code>Array.isArray(unknown)</code></td><td>nothing, it gives <code>any[]</code></td><td>checking each element</td></tr>
  <tr><td><code>as</code> and <code>!</code></td><td>whatever you wrote</td><td>replacing them with a check where you can</td></tr>
</table>
<p>
  The <code>in</code> row needs a sentence. Structural typing allows
  extra properties, so a <code>Card</code> object that happens to carry
  an extra <code>pin</code> property is still a valid <code>Card</code>,
  yet <code>"pin" in m</code> would call it a <code>Wallet</code>. The
  compiler accepts that risk to make <code>in</code> useful at all. A
  literal tag has no such hole, which is one more reason the
  discriminated union is the shape to reach for.
</p>

<h3>Interview questions</h3>
<p>
  Narrowing questions test whether you know the type system follows
  real code, and where it stops. These four come up most.
</p>

<h4>1. What is narrowing, and how does TypeScript do it?</h4>
<p>
  <b>Model answer.</b> "Every variable has a declared type, and at each
  line the compiler also tracks a narrower type based on the code that
  can reach that line. It builds a control flow graph of the function
  and, for each use, walks back through conditions, assignments and
  joins: a condition filters the union on each branch, an assignment
  replaces it, a join unions the branches, and a <code>return</code> or
  <code>throw</code> ends a path. The guards it understands are
  <code>typeof</code>, truthiness, equality, <code>in</code>,
  <code>instanceof</code>, discriminant checks, and functions with type
  predicates or <code>asserts</code> return types."
</p>
<p>
  <b>Follow-up: why is a narrowing lost inside a callback?</b> "Because
  the callback may run later, after the variable or property has
  changed. A <code>const</code> keeps its narrowing, and so does a
  <code>let</code> or parameter with no assignment after the callback
  is created. A property access or an outer <code>let</code> loses it.
  The fix is to copy the narrowed value into a <code>const</code>
  inside the branch and use that in the callback."
</p>

<h4>2. What is the difference between a type predicate, an assertion function and as?</h4>
<p>
  <b>Model answer.</b> "All three tell the compiler something it cannot
  work out itself. A predicate, <code>v is T</code>, returns a boolean
  and narrows in each branch of the <code>if</code> around the call. An
  assertion function, <code>asserts v is T</code>, returns nothing or
  throws, and narrows every line after the call. <code>as</code> runs no
  check at all. None of the three is verified: the compiler trusts the
  predicate's body and the assertion's <code>throw</code>, so they are
  only as safe as their tests."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "a type guard is checked by the compiler, so it is safe". The
  compiler checks only that a predicate returns a boolean;
  <code>return true</code> compiles. Mention the else branch as well: a
  predicate that also tests "non-empty" makes the compiler treat the
  empty string as not a string, and the program crashes in the else
  branch.
</div>
<p>
  <b>Follow-up: how do you keep predicates honest in a large codebase?</b>
  "Make them check exactly their type and nothing more, keep them small
  and next to the type, and unit-test both outcomes with a value from
  every member. For simple arrow callbacks, let TypeScript 5.5 infer
  the predicate, since it refuses to infer a dishonest one. For data
  from outside, use a schema library that derives the type from the
  validator, so the two cannot drift apart."
</p>

<h4>3. When would you use satisfies instead of a type annotation?</h4>
<p>
  <b>Model answer.</b> "When I want the check but not the widening. An
  annotation makes the type I wrote the declared type, so specific
  facts from the literal are lost and I have to narrow them back; with
  <code>Record&lt;string, ...&gt;</code> it also makes every key look
  present. <code>satisfies</code> checks the literal against the type,
  catching typos and missing fields, and keeps the inferred type, so
  <code>config.port</code> stays a <code>number</code> and unknown keys
  are errors."
</p>
<p>
  <b>Follow-up: when is the annotation still right?</b> "When the
  variable will be reassigned or mutated later with other values of the
  wide type, like a <code>let theme: Theme</code> that switches modes,
  or a map that gains keys at run time. Then the declared type should be
  the wide one. <code>satisfies</code> is for values whose shape is
  fixed when written, like configuration tables and lookup objects."
</p>

<h4>4. Why does this compile, and what goes wrong?</h4>
<pre><code>if (order.coupon !== null) {
  applyDiscounts(order);
  total -= order.coupon.amount;
}</code></pre>
<p>
  <b>Model answer.</b> "The narrowing of <code>order.coupon</code>
  survives the call: TypeScript assumes calls do not change
  properties, a deliberate trade-off so that every call does not wipe
  every narrowing. If <code>applyDiscounts</code> consumes the coupon
  and sets it to <code>null</code>, the last line throws at run time.
  Copy it first, <code>const coupon = order.coupon</code>, and check
  and use the copy."
</p>
<p>
  <b>Follow-up: why not make the compiler pessimistic?</b> "It would
  have to drop every property narrowing at every call, including
  harmless ones like logging, so code would need the same check
  repeated after each call, or would fill up with <code>!</code>
  assertions that are worse than the original risk. The team chose
  usefulness over full soundness here, and inside callbacks, where
  the risk is higher, it chose the other way."
</p>

<p><b>How to recognise a narrowing question in the wild:</b></p>
<ul>
  <li>"is possibly 'null'" inside an arrow function, on a line just below a check for <code>null</code>.</li>
  <li>A function whose return type contains <code>is</code> or <code>asserts</code>: read its body before you trust its callers.</li>
  <li><code>||</code> supplying a default for a number, string or boolean that could legitimately be <code>0</code>, <code>""</code> or <code>false</code>.</li>
  <li>A <code>Record&lt;string, ...&gt;</code> annotation on a hand-written object literal, or an <code>as</code> right after <code>JSON.parse</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The compiler walks
  back through my conditions, assignments and joins to work out what a
  variable can hold on each line. The built-in checks are proof. My own
  type guards and assertion functions are promises it takes on trust,
  and so is a property narrowing across a call. When a narrowing has to
  survive a call or a callback, I copy the value into a
  <code>const</code>."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Separate a variable's declared type from its narrowed type, and say which one an assignment can change.</li>
    <li>Trace a function the way the compiler does: conditions split, assignments replace, joins union, returns end a path.</li>
    <li>Name the trap of each built-in guard: <code>typeof null</code>, falsy <code>0</code> and <code>""</code>, optional properties with <code>in</code>, <code>instanceof</code> across frames.</li>
    <li>Explain why a narrowing on <code>box.value</code> survives a function call but is lost inside a callback, and fix both with a <code>const</code>.</li>
    <li>Write a type predicate that is true exactly when the value has the type, and show how an over-strict one breaks the else branch.</li>
    <li>List the conditions for an inferred type predicate, and say why <code>filter((x) =&gt; !!x)</code> does not narrow.</li>
    <li>Write an assertion function, say why it must return <code>void</code>, and fix error TS2775.</li>
    <li>Say when <code>satisfies</code> beats an annotation, and when the annotation is still right.</li>
  </ul>
</div>`,
};
