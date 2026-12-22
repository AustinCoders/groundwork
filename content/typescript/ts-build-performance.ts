import type { Chapter } from "../types";

export const tsBuildPerformance: Chapter = {
  id: "ts-build-performance",
  num: "A6",
  title: "Type-checking performance",
  short: "Type-check performance",
  levels: ["advanced"],
  prerequisites: [
    "ts-tsconfig-real-projects",
    "ts-interfaces-aliases",
    "ts-union-intersection",
    "ts-conditional-recursive-types",
    "ts-advanced-generics",
  ],
  practice: ["ex-tsperf-diag-report", "ex-tsperf-trace-hotspots", "ex-tsperf-affected-files", "ex-tsperf-budget-check"],
  ready: true,
  subtitle:
    "Where tsc spends its time, how to find the one type that costs a minute, and what incremental builds, split pipelines and the native TypeScript 7 compiler can and cannot save.",
  body: `<h3>Where tsc spends its time</h3>
<p>
  A slow type-check is rarely slow everywhere: usually one phase
  dominates, and inside it a handful of types do most of the work. This
  chapter finds them with numbers, fixes the usual culprits, and picks
  build setups that avoid paying for the same work twice.
</p>
<p>
  <a href="/typescript/ts-setup-compiler">Setup &amp; the compiler</a>
  described <code>tsc</code> as a checker and an emitter sharing one
  parse. For performance work you need four steps, because each scales
  differently:
</p>
<ol>
  <li><b>Program.</b> Read the config, resolve every import, read each
  file and <b>parse</b> it into a syntax tree. One file at a time,
  roughly linear in its length.</li>
  <li><b>Bind.</b> Walk each tree once, create a <b>symbol</b> for every
  declaration, fill each scope's symbol table and record the
  control-flow graph that narrowing reads later. Also per file, also
  linear.</li>
  <li><b>Check.</b> Work out the type of everything and compare types
  wherever the code assigns, passes, returns or calls. This is the only
  whole-program step: checking one call can force the checker to work
  out declarations in twenty other files. It is lazy and cached, so each
  type is computed once per program, but its cost depends on what your
  types ask for, not on how many lines you wrote.</li>
  <li><b>Emit.</b> Write JavaScript (per file) and, with
  <code>declaration</code>, <code>.d.ts</code> files, which need the
  checker's inferred types.</li>
</ol>
<p>
  Here is one emitting build of a generated project of 1,000 modules,
  each about 30 lines of interfaces, mapped types and small functions
  that import their two neighbours: TypeScript 6.0.3's own report (the
  next section shows how to get it) on a shared two-core Linux VM with
  Node 24. Read the numbers as proportions, not benchmarks.
</p>

<figure>
  <svg viewBox="0 0 680 290" class="dg" role="img" aria-label="Bar chart of one tsc build of 1,000 files: program 0.67 seconds including 0.49 parse, bind 0.41, check 3.44, emit 1.91, total 6.43 seconds. Program and bind are per file; check is whole program.">
    <g class="rough">
      <rect class="box" x="20" y="60" width="62" height="56" rx="6" />
      <rect class="box" x="82" y="60" width="38" height="56" rx="6" />
      <rect class="boxr" x="120" y="60" width="320" height="56" rx="6" />
      <rect class="boxy" x="440" y="60" width="178" height="56" rx="6" />
    </g>
    <text class="lbl" x="51" y="93" text-anchor="middle">prog</text>
    <text class="lbl" x="101" y="93" text-anchor="middle">bind</text>
    <text class="lbl" x="280" y="93" text-anchor="middle">check 3.44 s</text>
    <text class="lbl" x="529" y="93" text-anchor="middle">emit 1.91 s</text>
    <text class="sm" x="20" y="40">0 s</text>
    <text class="sm" x="600" y="40">6.43 s</text>
    <line class="dash" x1="20" y1="132" x2="120" y2="132" />
    <line class="dash" x1="120" y1="150" x2="440" y2="150" />
    <text class="sm" x="20" y="174">program 0.67 s (parse 0.49)</text>
    <text class="sm" x="20" y="194">bind 0.41 s</text>
    <text class="sm" x="20" y="214">one file at a time: can run in parallel</text>
    <text class="sm" x="250" y="174">whole program: one call can pull</text>
    <text class="sm" x="250" y="194">in types from many files</text>
    <text class="sm" x="460" y="174">JavaScript: per file</text>
    <text class="sm" x="460" y="194">.d.ts: asks the checker</text>
    <text class="sm" x="20" y="256">Bar lengths are to scale. Program time already includes parse and I/O;</text>
    <text class="sm" x="20" y="276">program + bind + check + emit = total.</text>
  </svg>
  <figcaption>One TypeScript 6.0.3 build of 1,000 generated modules. Checking is half the time and is the only whole-program step, which is why most of this chapter is about it.</figcaption>
</figure>

<p>
  The per-file steps are cheap and parallelise easily, so tools that
  need only those, such as a bundler stripping types, are fast by
  nature. The check is where design
  choices show up: the same 32,000 lines can check in a second or a
  minute, depending on what the types ask for.
</p>

<h3>Measuring with --extendedDiagnostics</h3>
<p>
  Add <code>--extendedDiagnostics</code>
  to any <code>tsc</code> command and it prints counters and timings
  after the build. This is the <code>--noEmit</code> check of the same
  project (a few zero rows cut):
</p>
<pre><code>$ npx tsc -p . --noEmit --extendedDiagnostics
Files:                        1063
Lines of Library:            56131
Lines of TypeScript:         31998
Identifiers:                153066
Symbols:                    212050
Types:                       61151
Instantiations:             191982
Memory used:               299163K
Assignability cache size:    26002
Identity cache size:             0
Subtype cache size:           7000
Strict subtype cache size:    1000
I/O Read time:               0.02s
Parse time:                  0.43s
ResolveModule time:          0.03s
Program time:                0.58s
Bind time:                   0.29s
Check time:                  2.07s
printTime time:              0.00s
Emit time:                   0.00s
Total time:                  2.93s</code></pre>
<ul>
  <li><b>How big is the program?</b> <code>Files</code> is 1,063, not
  1,000: the other 63 are built-in library files that
  <code>target</code> and <code>lib</code> pulled in, 56,131 lines of
  them. A file count far above your source count is the first thing to
  explain; <code>--explainFiles</code>, from
  <a href="/typescript/ts-tsconfig-real-projects">Configuring tsconfig
  for real projects</a>, says why each file is there.</li>
  <li><b>How much did the checker build?</b> <code>Types</code> counts
  type objects created, <code>Instantiations</code> the times a generic
  type or signature was filled in with arguments, and the cache sizes
  the pairs of types it related. These counts are
  <b>deterministic</b>: the same code, compiler and settings give the
  same numbers on any machine. Times are not.</li>
  <li><b>Where did the time go?</b> <code>Program</code> (including the
  I/O, parse and resolve lines), <code>Bind</code>, <code>Check</code>
  and <code>Emit</code> add up to <code>Total</code>.</li>
</ul>
<p>
  <code>--diagnostics</code> prints a shorter version, and TypeScript 7
  has different rows (it adds <code>Config time</code> and
  <code>Memory allocs</code> and drops the cache sizes), so read these
  reports by label, not by position:
</p>
<div class="try">
  <pre><code>const output = [
  "Files:                        1063",
  "Types:                       61151",
  "Instantiations:             191982",
  "Memory used:               299163K",
  "Parse time:                  0.43s",
  "Program time:                0.58s",
  "Bind time:                   0.29s",
  "Check time:                  2.07s",
  "Emit time:                   0.00s",
  "Total time:                  2.93s",
].join("\\n");

const times = {};
for (const line of output.split("\\n")) {
  const match = /^(.+?) time:\\s+([\\d.]+)s$/.exec(line.trim());
  if (match) times[match[1]] = Number(match[2]);
}
const parts = ["Program", "Bind", "Check", "Emit"];
for (const name of parts) {
  const share = Math.round((times[name] / times.Total) * 100);
  console.log(name.padEnd(8), (times[name].toFixed(2) + "s").padStart(6), share + "%");
}
const sum = parts.reduce((total, name) =&gt; total + times[name], 0);
console.log("parts add up to", sum.toFixed(2) + "s of", times.Total + "s");</code></pre>
</div>
<p class="sub">
  Paste your own report into <code>output</code>. The parts add up to
  2.94 s against 2.93 s because each line is rounded. The first exercise
  turns this into a parser for both formats.
</p>

<h4>Timing honestly</h4>
<p>
  The same 6.0.3 check took from about 2 to 5.6 seconds while other jobs
  shared the machine. Run each command five or
  more times and take the <b>median</b>; <b>interleave</b> two setups
  you compare (A, B, A, B) so a busy minute hurts both; and for "did my
  change help?", compare the deterministic counters first.
</p>

<h3>Finding the hot spot with --generateTrace</h3>
<p>
  The report says how much the checker did, not where. For that,
  <code>tsc --generateTrace &lt;dir&gt;</code> writes a timeline. To have
  something to find, this experiment adds one file to a 200-module copy
  of the project, using the tail-recursive <code>Range</code> type from
  <a href="/typescript/ts-conditional-recursive-types">Conditional and
  recursive types</a>, which builds the tuple
  <code>[0, 1, ..., N-1]</code>:
</p>
<pre><code><span class="c">// src/percent.ts</span>
type Range&lt;N extends number, Acc extends number[] = []&gt; =
  Acc["length"] extends N ? Acc : Range&lt;N, [...Acc, Acc["length"]]&gt;;

declare function pick&lt;N extends number&gt;(max: N): Range&lt;N&gt;[number];

export const small = pick(10);
export const big = pick(999);</code></pre>
<pre><code>$ npx tsc --noEmit --generateTrace trace
$ ls trace
trace.json  types.json</code></pre>
<p>
  <code>trace.json</code> is an array of events in the Trace Event Format
  that Chrome's tooling uses. Each has a phase <code>ph</code>
  (<code>"B"</code> begins a span, <code>"E"</code> ends it,
  <code>"X"</code> is a complete span with a <code>dur</code>), a
  category such as <code>parse</code>, <code>check</code> or
  <code>checkTypes</code>, a <code>name</code> such as
  <code>checkSourceFile</code> or <code>checkExpression</code>, a start
  <code>ts</code> in <b>microseconds</b>, and <code>args</code> naming the
  file and positions. <code>types.json</code> lists every type created,
  by id. You can load the trace into a viewer such as Perfetto's web UI
  and look for wide bars, but for a first pass Microsoft's
  <code>@typescript/analyze-trace</code> does the searching:
</p>
<pre><code>$ npx @typescript/analyze-trace trace
Hot Spots
└─ Check file /tmp/proj/src/percent.ts (1577ms)
   └─ Check variable declaration from (line 7, char 14) to (line 7, char 29) (1429ms)
      └─ Check expression from (line 7, char 20) to (line 7, char 29) (1429ms)

No duplicate packages found</code></pre>
<p>
  Line 7, characters 20 to 29, is <code>pick(999)</code>;
  <code>pick(10)</code> is too fast to list. By default the tool
  reports spans of 500 ms or more and hides those under 100 ms
  (<code>--forceMillis</code> and <code>--skipMillis</code> change that).
  The last line is a second check: two copies of one library in
  <code>node_modules</code> mean two sets of declarations to load and to
  compare structurally.
</p>

<h4>Why short events go missing</h4>
<p>
  Most small expressions have no event in the trace: to keep the file
  small, <code>tsc</code> writes a short span only if it crossed one of
  the 10 ms ticks of the clock. The test in its source is one line:
</p>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const TICK = 10000;   <span class="c">// microseconds: one sample every 10 ms</span>

function recorded(e) {
  <span class="c">// the test tsc applies when a short event ends</span>
  return TICK - (e.start % TICK) &lt;= e.end - e.start;
}

const events = [
  { name: "A", start: 3000, end: 9000 },     <span class="c">// 6 ms</span>
  { name: "B", start: 9500, end: 10500 },    <span class="c">// 1 ms</span>
  { name: "C", start: 21000, end: 30500 },   <span class="c">// 9.5 ms</span>
  { name: "D", start: 52000, end: 59000 },   <span class="c">// 7 ms</span>
];
console.log(events.filter(recorded).map((e) =&gt; e.name).join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>A C D</code></li>
    <li data-choice="b"><code>B C</code></li>
    <li data-choice="c"><code>C</code></li>
    <li data-choice="d"><code>A B C D</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>TICK - start % TICK</code> is the time from the start to the
      next tick, so the test asks "did the span last long enough to reach
      the next tick?" B lasts only 1 ms but crosses 10,000, so it is
      written. C crosses 30,000. A and D, at 6 and 7 ms, sit between two
      ticks and vanish. Anything 10 ms or longer always crosses a tick,
      so the expensive events are never lost; cheap ones appear at random,
      in proportion to their length.
    </p>
  </div>
</div>
<p>
  A viewer shows each span's full width, but the number that points at
  the culprit is <b>self time</b>: a span's length minus the spans
  directly inside it. A file that takes 5 ms because one expression in
  it takes 2.3 ms is not itself the problem:
</p>
<div class="try">
  <pre><code>const trace = [
  { ph: "B", name: "checkSourceFile", ts: 0, args: { path: "src/percent.ts" } },
  { ph: "X", name: "checkExpression", ts: 1500, dur: 2300, args: { pos: 160 } },
  { ph: "X", name: "checkVariableDeclaration", ts: 1000, dur: 3000, args: { pos: 150 } },
  { ph: "E", name: "checkSourceFile", ts: 5000 },
];

<span class="c">// 1. turn B/E pairs and X events into intervals (times in microseconds)</span>
const open = [];
const spans = [];
for (const e of trace) {
  if (e.ph === "B") open.push(e);
  else if (e.ph === "E") {
    const b = open.pop();
    spans.push({ name: b.name, start: b.ts, end: e.ts });
  } else if (e.ph === "X") spans.push({ name: e.name, start: e.ts, end: e.ts + e.dur });
}

<span class="c">// 2. a span's self time is its length minus its direct children</span>
spans.sort((a, b) =&gt; a.start - b.start || b.end - a.end);
const stack = [];
for (const s of spans) {
  s.self = s.end - s.start;
  while (stack.length &amp;&amp; stack[stack.length - 1].end &lt; s.end) stack.pop();
  if (stack.length) stack[stack.length - 1].self -= s.end - s.start;
  stack.push(s);
}

for (const s of spans.sort((a, b) =&gt; b.self - a.self)) {
  console.log(s.name.padEnd(25), "total", (s.end - s.start) / 1000 + "ms", "self", s.self / 1000 + "ms");
}</code></pre>
</div>
<p class="sub">
  The <code>X</code> events arrive child first, because an
  <code>X</code> event is written when it ends, so the code sorts by
  start time instead of trusting array order. The second exercise adds
  threads and thresholds.
</p>

<h3>What makes checking slow</h3>
<p>
  The counters suggest a cost model good enough to reason with: check
  time grows with the types created, the instantiations, and the pairs
  of types related, each relation costing more when the types are big.
  Caches stop a pair being related twice, so what hurts is code that
  keeps producing <em>new</em> pairs. Five patterns cause most slow
  checks. Each was measured with TypeScript 6.0.3 on the machine above.
</p>

<h4>Intersections that keep growing</h4>
<p>
  <a href="/typescript/ts-interfaces-aliases">Interfaces &amp; type
  aliases</a> showed that <code>interface B extends A</code> and
  <code>type B = A &amp; {...}</code> usually describe the same shape.
  The checker stores them differently. An interface is one object type
  whose members are merged once, and relating two interfaces is one
  cache entry. An intersection stays a list of parts: relating something
  to it means relating it to each part, each with its own cache entry.
  Chains make the list grow, because intersections flatten:
</p>
<pre><code><span class="c">// interface chain                         // intersection chain</span>
interface T1 extends T0 { p1: string }     type T1 = T0 &amp; { p1: string };
interface T2 extends T1 { p2: string }     type T2 = T1 &amp; { p2: string };
<span class="c">// ...                                     // T400 is an intersection of 401 parts</span>

<span class="c">// for every i, two uses of the type:</span>
function up(x: T2): T1 { return x; }
function mk(base: T1): T2 { return { ...base, p2: "v" }; }</code></pre>
<table>
  <tr><th>Chain length</th><th>Relation cache, interfaces</th><th>Relation cache, intersections</th><th>Check, interfaces</th><th>Check, intersections</th></tr>
  <tr><td>100</td><td>198</td><td>15,047</td><td>0.22 s</td><td>0.34 s</td></tr>
  <tr><td>200</td><td>398</td><td>60,097</td><td>0.29 s</td><td>1.93 s</td></tr>
  <tr><td>400</td><td>798</td><td>240,197</td><td>0.49 s</td><td>11.43 s</td></tr>
</table>
<p class="sub">
  "Relation cache" is the <code>Assignability cache size</code> line.
  Interfaces grow by 2 per link; intersections grow with the square of
  the length, so doubling the chain quadruples the cache.
</p>
<p>
  Generated models and mixin helpers that keep adding
  <code>&amp; Extra</code> build exactly this. The fix is mechanical: declare a named, reused object shape as an
  interface that <code>extends</code> its bases. Keep intersections for
  what interfaces cannot express, such as
  <code>T &amp; { id: string }</code> on a type parameter, at one use
  site.
</p>

<h4>Unions, overloads and the cost of trying</h4>
<p>
  Relating a value to a union means finding a member it fits, and the
  naive way is to try each in turn. Overloads are worse: for each call
  the checker tries the signatures in declaration order, and with more
  than one it makes two passes, first with a strict subtype test and
  then with ordinary assignability.
</p>
<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code><span class="c">// A model of overload resolution: candidates are tried in order,</span>
<span class="c">// first with the strict "subtype" test, then with "assignable".</span>
function resolve(overloads, argument) {
  let attempts = 0;
  for (const pass of ["subtype", "assignable"]) {
    for (const accepts of overloads) {
      attempts += 1;
      if (accepts(argument, pass)) return attempts;
    }
  }
  return attempts;
}

const overloads = [];
for (let i = 0; i &lt; 100; i++) overloads.push((arg) =&gt; arg.kind === "k" + i);

console.log(resolve(overloads, { kind: "k2" }));
console.log(resolve(overloads, { kind: "k97" }));
console.log(resolve(overloads, { kind: "k100" }));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3, 98, 100</code></li>
    <li data-choice="b"><code>1, 1, 100</code></li>
    <li data-choice="c"><code>3, 98, 200</code></li>
    <li data-choice="d"><code>2, 97, 200</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Signature <code>k2</code> is the third, so three attempts.
      <code>k97</code> is the 98th. <code>k100</code> matches nothing, so
      both passes run in full: 200 attempts, and the real checker then
      repeats work to build the error message. Calls that match a late
      overload, and calls that fail, are the expensive ones.
    </p>
  </div>
</div>
<p>
  Each real attempt also creates a fresh type for an object-literal
  argument. The measurement: 100 option interfaces such as
  <code>{ kind: "k7"; a7: string; b: number; c: {...} }</code>, and
  2,000 calls of <code>make</code>, each passing an object literal that
  matches one of the last five, with <code>make</code> declared three
  ways:
</p>
<table>
  <tr><th>Signature of make</th><th>Types</th><th>Relation cache</th><th>Check</th></tr>
  <tr><td>100 overloads, one per option type</td><td>396,503</td><td>0 (subtype cache 4,001)</td><td>2.73 s</td></tr>
  <tr><td>A union of the 100 types, with <code>kind</code> removed from all of them</td><td>12,309</td><td>396,001</td><td>2.42 s</td></tr>
  <tr><td>A union of the 100 types, each keeping its <code>kind</code> literal</td><td>12,494</td><td>8,001</td><td>0.45 s</td></tr>
</table>
<p>
  Overloads paid in types (about 98 attempts per call, two object types
  each); the plain union paid in relations, about 198 per call. When the
  target is a union of object types and the source has a literal
  property that picks out one member, the checker goes straight to that
  member: the discriminant that
  <a href="/typescript/ts-narrowing">narrowing</a> uses, put to work at
  assignment. A generic signature over a keyed map,
  <code>on&lt;K extends keyof Events&gt;(name: K, cb: (e: Events[K]) =&gt;
  void)</code>, gets the same direct lookup for event-style APIs.
</p>
<p>
  A cross product is the extreme union.
  <a href="/typescript/ts-enums-literals">Enums &amp; literal types</a>
  met TS2590 above 100,000 members, but staying under the limit is not
  free: a type for four hex digits, a 16-member <code>Hex</code> union
  pasted into a template four times, has 65,536 members, and declaring
  it created 66,185 types and took 0.28 s before anything used it. If
  the exact digits do not matter, <code>&#96;#&#36;{string}&#96;</code>
  still rejects strings without the <code>#</code> for a handful of
  types.
</p>

<h4>Type-level loops that pass but cost</h4>
<p>
  The <code>Range</code> type from the trace stays under the depth limit
  below 1,000 because it is tail-recursive. That does not make it cheap:
  each step builds a tuple one element longer than the last, so the work
  grows with the square of <code>N</code>.
</p>
<table>
  <tr><th>Expression</th><th>Instantiations</th><th>Memory</th><th>Check</th></tr>
  <tr><td><code>Range&lt;101&gt;[number]</code></td><td>6,084</td><td>63 MB (an empty file: 59 MB)</td><td>0.07 s</td></tr>
  <tr><td><code>Range&lt;999&gt;[number]</code></td><td>508,515</td><td>480 MB</td><td>1.62 s</td></tr>
  <tr><td><code>Range&lt;1000&gt;[number]</code></td><td colspan="3">error TS2589: Type instantiation is excessively deep and possibly infinite.</td></tr>
</table>
<p>
  Ten times the input, over eighty times the instantiations. Capping depth and validating one input instead of
  enumerating all of them, habits from the recursive types chapter, are
  performance habits too; here, <code>number</code> plus a runtime range
  check is the honest type.
</p>

<h4>Inferred types at module boundaries</h4>
<p>
  A function without a return annotation has whatever type the checker
  infers from its body. In a full build that is computed once; the cost
  shows up elsewhere. Here is the declaration emitted for a small store:
</p>
<pre><code><span class="c">// store.ts</span>
export function createStore() {
  const state = { users: [] as User[], orders: [] as Order[], selected: null as string | null };
  return {
    get: &lt;K extends keyof typeof state&gt;(key: K) =&gt; state[key],
    set: &lt;K extends keyof typeof state&gt;(key: K, value: (typeof state)[K]) =&gt; { state[key] = value; },
    usersById: () =&gt; new Map(state.users.map((u) =&gt; [u.id, u] as const)),
  };
}

<span class="c">// store.d.ts, as emitted (abridged)</span>
export declare function createStore(): {
    get: &lt;K extends "users" | "orders" | "selected"&gt;(key: K) =&gt; {
        users: User[];
        orders: Order[];
        selected: string | null;
    }[K];
    set: &lt;K extends "users" | "orders" | "selected"&gt;(key: K, value: {
        users: User[];
        orders: Order[];
        selected: string | null;
    }[K]) =&gt; void;
    usersById: () =&gt; Map&lt;string, User&gt;;
};</code></pre>
<p>
  The anonymous state type is printed in full, twice. In real code such
  types reach thousands of lines, and every project that reads the
  <code>.d.ts</code> parses and checks them again. With
  <code>export interface Store</code> and <code>createStore():
  Store</code>, the declaration is one line and hovers show a name. It
  also helps the editor, which checks lazily: opening a file that calls
  <code>createStore()</code> no longer forces it to check the body. It
  keeps signatures stable, which the incremental section shows matters.
  And it lets other tools write declarations:
  <code>isolatedDeclarations</code> (TypeScript 5.5 and later) requires
  every export's type to be readable from its own file:
</p>
<pre><code>export function total(xs: number[]) {
  return xs.reduce((a, b) =&gt; a + b, 0);
}

error TS9007: Function must have an explicit return type annotation with --isolatedDeclarations.</code></pre>
<p>
  Annotate exports; inside a module, let inference work.
</p>

<h4>Barrel files pull in the program</h4>
<p>
  A barrel is an <code>index.ts</code> that re-exports a folder.
  Importing one name from it makes every re-exported module part of the
  program, and <code>tsc</code> checks every source file in the program,
  not just the ones you asked about. With 500 modules behind a barrel
  and a config listing a single entry file:
</p>
<table>
  <tr><th>entry.ts imports make3 from</th><th>Files</th><th>Lines of TypeScript</th><th>Median wall time (5 runs)</th></tr>
  <tr><td><code>"./m3.js"</code></td><td>68</td><td>129</td><td>0.62 s</td></tr>
  <tr><td><code>"./index.js"</code> (the barrel)</td><td>565</td><td>16,502</td><td>2.38 s</td></tr>
</table>
<p>
  If <code>include</code> already covers the folder, little changes.
  Barrels bite where small programs are built: a
  test or script config, a package importing one helper from another
  package's barrel, and the editor following the same imports. Inside a
  package, import from the defining module; keep barrels for public
  entry points.
</p>

<h3>Incremental builds and .tsbuildinfo</h3>
<p>
  The fastest check is one that does not happen. With
  <code>"incremental": true</code>, <code>tsc</code> writes a
  <code>.tsbuildinfo</code> file, JSON holding every file's
  <code>version</code> (a hash of its text) and, once known, its
  <code>signature</code> (a hash of the declaration output, its public
  shape), plus the import graph, the options that affect checking, and
  pending diagnostics.
</p>
<p>
  On the next build, an unchanged file with nothing changed underneath
  is skipped. An edited file is re-checked and its new signature
  computed. If the signature is the same, the edit was private (a
  function body, a comment) and nobody else is affected. If it differs,
  every file that imports it, directly or through other files, is
  re-checked too. <code>assumeChangesOnlyAffectDirectDependencies</code>
  trades safety for speed by stopping at direct importers.
</p>

<h4>Dry run: five files, five edits</h4>
<p>
  <code>cart</code> and <code>report</code> import <code>money</code>,
  <code>checkout</code> imports <code>cart</code>, and <code>app</code>
  imports <code>checkout</code> and <code>report</code>. After a cold
  build and one warm-up edit, these edits were made in order, one build
  each. The last column is what TypeScript 6.0.3 checked, read from the
  <code>checkSourceFile</code> events of a trace; 7.1.2 checked exactly
  the same sets.
</p>
<figure>
  <svg viewBox="0 0 680 250" class="dg" role="img" aria-label="Import graph: cart and report import money; checkout imports cart; app imports checkout and report. A change to money's public shape spreads to all four importers.">
    <g class="rough">
      <rect class="boxr" x="270" y="180" width="140" height="48" rx="8" />
      <rect class="boxy" x="110" y="100" width="140" height="48" rx="8" />
      <rect class="boxy" x="430" y="100" width="140" height="48" rx="8" />
      <rect class="boxy" x="110" y="20" width="140" height="48" rx="8" />
      <rect class="boxy" x="430" y="20" width="140" height="48" rx="8" />
    </g>
    <text class="lbl" x="340" y="209" text-anchor="middle">money</text>
    <text class="lbl" x="180" y="129" text-anchor="middle">cart</text>
    <text class="lbl" x="500" y="129" text-anchor="middle">report</text>
    <text class="lbl" x="180" y="49" text-anchor="middle">checkout</text>
    <text class="lbl" x="500" y="49" text-anchor="middle">app</text>
    <line class="ln" x1="210" y1="148" x2="300" y2="178" marker-end="url(#arrow)" />
    <line class="ln" x1="470" y1="148" x2="380" y2="178" marker-end="url(#arrow)" />
    <line class="ln" x1="180" y1="68" x2="180" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="500" y1="68" x2="500" y2="97" marker-end="url(#arrow)" />
    <line class="ln" x1="430" y1="44" x2="253" y2="44" marker-end="url(#arrow)" />
    <text class="sm" x="20" y="200">arrow = imports</text>
    <text class="sm" x="20" y="220">red: edited, shape changed</text>
    <text class="sm" x="20" y="240">yellow: re-checked because of it</text>
  </svg>
  <figcaption>Row 3 of the dry run. A change to money's declaration output reaches every file that imports it, directly or not, even though cart's and report's own signatures stay the same.</figcaption>
</figure>
<table>
  <tr><th>Edit</th><th>Version changed</th><th>Signature changed</th><th>Re-checked</th></tr>
  <tr><td>1. Inside <code>add</code> in <code>money.ts</code>, change the expression that computes <code>cents</code></td><td>money</td><td>none: <code>add(a: Money, b: Money): Money</code> is unchanged</td><td>money</td></tr>
  <tr><td>2. Change a string inside <code>pay</code> in <code>checkout.ts</code></td><td>checkout</td><td>none</td><td>checkout</td></tr>
  <tr><td>3. Add an optional property to the exported <code>Money</code> interface</td><td>money</td><td>money</td><td>money, cart, report, checkout, app</td></tr>
  <tr><td>4. Change the string inside <code>pay</code> again</td><td>checkout</td><td>none, but checkout's last signature was unknown</td><td>checkout, app</td></tr>
  <tr><td>5. Turn on <code>assumeChangesOnlyAffectDirectDependencies</code>, build once (an option change re-checks everything), then repeat edit 3</td><td>money</td><td>money</td><td>money, cart, report</td></tr>
</table>
<p class="sub">
  Row 3 re-checks <code>checkout</code> and <code>app</code> though
  <code>cart</code>'s and <code>report</code>'s signatures did not
  change. Row 5 skips them, which is safe only if no type from
  <code>money</code> reaches them through their imports; otherwise an
  error in <code>app</code> stays hidden until something else re-checks
  it.
</p>
<p>
  Row 4 is the surprise. The builder compares a new signature with the
  last one it recorded, and with none it must assume the shape changed.
  That is true of every file after a cold build, which skips computing
  signatures, and here also of <code>checkout</code> after row 3
  re-checked it on <code>money</code>'s behalf. The warm-up was such a
  first edit: on the 1,000-module project, the first body edit to module
  500 re-checked its 499 importers (check 0.99 s), and the same edit made
  again re-checked only the file (0.02 s).
</p>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const importers = {
  money: ["cart", "report"],
  cart: ["checkout"],
  report: ["app"],
  checkout: ["app"],
  app: [],
};

function recheck(file, signatureChanged) {
  const out = [file];
  if (!signatureChanged) return out;
  const queue = [...importers[file]];
  while (queue.length) {
    const next = queue.shift();
    if (out.includes(next)) continue;
    out.push(next);
    queue.push(...importers[next]);
  }
  return out;
}

console.log(recheck("money", false).join(" "));
console.log(recheck("money", true).join(" "));
console.log(recheck("report", true).join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>money / money cart report checkout app / report app</code></li>
    <li data-choice="b"><code>money / money cart report / report app</code></li>
    <li data-choice="c"><code>money cart report / money cart report checkout app / report</code></li>
    <li data-choice="d"><code>money / money cart report checkout app app / report app</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A private edit re-checks only the file. A shape change walks the
      importers breadth first: cart and report, then checkout (from
      cart) and app (from report). When checkout later offers app again,
      the <code>includes</code> test skips it, so nobody is checked twice.
      <code>report</code> has one importer, so its shape change reaches
      only <code>app</code>. The third exercise adds new and deleted
      files, global files and cycles.
    </p>
  </div>
</div>

<h4>What incremental cannot skip</h4>
<table>
  <tr><th>1,000 modules, medians of 5</th><th>TS 6.0.3 wall</th><th>TS 6.0.3 check</th><th>TS 7.1.2 wall</th></tr>
  <tr><td><code>tsc --noEmit</code>, no incremental</td><td>3.91 s</td><td>2.60 s</td><td>0.83 s</td></tr>
  <tr><td>Incremental, cold (no .tsbuildinfo)</td><td>4.23 s</td><td>2.64 s</td><td>0.88 s</td></tr>
  <tr><td>Incremental, nothing changed</td><td>1.38 s</td><td>0</td><td>0.46 s</td></tr>
  <tr><td>Incremental, private edit to one file</td><td>1.44 s</td><td>0.02 s</td><td>0.43 s</td></tr>
  <tr><td>Incremental, shape edit halfway along the chain</td><td>2.98 s</td><td>1.48 s</td><td>0.63 s</td></tr>
  <tr><td><code>tsc -b</code>, nothing changed</td><td>0.16 s</td><td>none</td><td>0.06 s</td></tr>
</table>
<p>
  "Nothing changed" still costs 1.38 s because
  <code>--incremental</code> saves checking, not reading: the file holds
  hashes, not syntax trees, so every run reads, parses and binds every
  file (0.76 s parse and 0.42 s bind in that run) to learn that nothing
  changed. Build mode, <code>tsc -b</code>, compares input and output
  timestamps first and skips an up-to-date project without parsing,
  which is why it is ten times faster here. Setting up references for
  build mode is in <a href="/typescript/ts-tsconfig-real-projects">the
  tsconfig chapter</a>, and across packages in
  <a href="/typescript/ts-monorepo-setups">Monorepo &amp; multi-package
  setups</a>.
</p>
<p>
  Two traps. With <code>outDir</code> and <code>rootDir</code> set, the
  file's default location depends on both; here it landed next to <code>tsconfig.json</code>, and a
  script deleting <code>dist/tsconfig.tsbuildinfo</code> to force a cold
  build silently did nothing. Set <code>tsBuildInfoFile</code>. And the
  file describes outputs it does not verify: after deleting
  <code>dist</code> but keeping it, 6.0.3 emitted nothing with either
  <code>--incremental</code> or <code>tsc -b</code>, and 7.1.2 re-emitted
  only under <code>tsc -b</code>. In CI, cache the
  <code>.tsbuildinfo</code> with its outputs, or not at all.
</p>

<h3>Checking and transpiling as separate jobs</h3>
<p>
  <a href="/typescript/ts-setup-compiler">Setup &amp; the compiler</a>
  introduced the split: a bundler or runner strips each file's types,
  and <code>tsc --noEmit</code> checks the program separately. The
  numbers show why nearly every modern setup does it. Nine interleaved
  runs on the 1,000-module project:
</p>
<table>
  <tr><th>Job</th><th>Median</th><th>Range</th></tr>
  <tr><td>esbuild 0.28.2, transpile the 1,000 files, no checking</td><td>0.72 s</td><td>0.54 to 0.87 s</td></tr>
  <tr><td><code>tsc</code> 6.0.3, check and emit</td><td>6.01 s</td><td>4.32 to 7.10 s</td></tr>
  <tr><td><code>tsc</code> 6.0.3, <code>--noEmit</code></td><td>3.88 s</td><td>3.31 to 5.65 s</td></tr>
  <tr><td><code>tsc</code> 7.1.2, check and emit</td><td>1.08 s</td><td>1.00 to 1.23 s</td></tr>
  <tr><td><code>tsc</code> 7.1.2, <code>--noEmit</code></td><td>0.84 s</td><td>0.69 to 1.39 s</td></tr>
</table>
<p>
  A transpiler only parses and prints, file by file. The check runs where its cost hurts
  least: in the editor, in a <code>tsc --noEmit --watch</code> terminal
  or a checker plugin beside the dev server, and as a required CI step,
  where <code>--incremental</code> is free to use because the
  <code>.tsbuildinfo</code> is its only output.
  <code>isolatedModules</code> (or <code>verbatimModuleSyntax</code>)
  keeps the split safe by rejecting code a per-file transpiler would
  compile wrongly, and <code>isolatedDeclarations</code> lets a fast tool
  write <code>.d.ts</code> files too. The cost is that nothing stops a
  build with type errors unless the check is wired in, as Node shows:
</p>
<pre><code>$ cat strip.ts
const s: string = 42;
console.log(s);

$ node strip.ts      <span class="c"># Node 24: types are stripped, never checked</span>
42</code></pre>

<h3>When the editor is the slow part</h3>
<p>
  The squiggles come from the same checker running in a long-lived
  language service process, <code>tsserver</code>. Opening a file makes
  it find the <code>tsconfig.json</code> whose program includes the file
  and load that whole program, reading, parsing and binding every file as
  a build would. It then checks lazily: the open files' diagnostics and
  whatever types they need, plus whatever hover, completions and
  go-to-definition ask for. Build fixes are editor fixes too; a few
  things are specific to the editor:
</p>
<ul>
  <li><b>Evidence.</b> In VS Code, set
  <code>typescript.tsserver.log</code> to <code>verbose</code> and run
  "TypeScript: Open TS Server log" to see which project was loaded and
  how long requests took; "TypeScript: Restart TS Server" clears a
  server that has grown large.</li>
  <li><b>The right program.</b> A file outside every
  <code>tsconfig.json</code> gets a default project of its own, and
  generated folders matched by <code>include</code> add work.
  <code>tsc --listFilesOnly</code> shows what the project holds.</li>
  <li><b>Smaller programs.</b> With project references the server loads
  the project that owns the open file instead of one program for
  everything; <code>disableReferencedProjectLoad</code> and
  <code>disableSolutionSearching</code> trade some cross-project
  features for faster opening of very large solutions.</li>
  <li><b>Auto-imports and memory.</b> Completions scan the exports of
  every module and dependency to suggest imports, and the editor has
  settings to limit which packages are scanned and to raise the server's
  memory cap when it keeps crashing on a big project.</li>
</ul>

<h3>TypeScript 7: the native compiler</h3>
<p>
  Microsoft's answer to the JavaScript compiler's limits is a port of
  the compiler and language service to Go, developed as
  <code>typescript-go</code> and previewed from May 2025 as the
  <code>@typescript/native-preview</code> package, whose command was
  <code>tsgo</code>. It is now the <code>typescript</code> package
  itself: in December 2026, <code>npm view typescript dist-tags</code>
  reports <code>latest</code> as 7.1.2, after 7.0.2 in July 2026 and the
  6.0 line before it. What I observed in 7.1.2:
</p>
<ul>
  <li><b>A native program.</b> <code>tsc</code> is a small Node script
  that starts a platform binary from a package such as
  <code>@typescript/typescript-linux-x64</code>.</li>
  <li><b>Same work, faster.</b> The interleaved check above was about 4.6
  times faster (0.84 s against 3.88 s) and the full build 5.6 times. The
  report put memory at 99 MB against 299 MB, as each version measures
  it, while the counts barely moved (63,516 types against 61,151;
  193,416 instantiations against 191,982): the same checking, done by
  faster code.</li>
  <li><b>Parallel.</b> Files are parsed concurrently (the trace shows
  each file on its own thread), and checking is split across several
  checkers; a default run's trace wrote four type files, one per
  checker. <code>--checkers</code>, <code>--builders</code> (projects
  built at once by <code>tsc -b</code>), <code>--singleThreaded</code>
  and <code>--pprofDir</code> (Go profiles) control it. On this two-core
  VM the settings were within noise of each other; more cores leave more
  room.</li>
  <li><b>The same diagnostics.</b> <code>--extendedDiagnostics</code>
  prints the shorter report, and <code>--generateTrace</code> writes one
  <code>types_N.json</code> per checker plus a <code>legend.json</code>;
  <code>@typescript/analyze-trace</code> 0.11.1 read it and found the same
  <code>pick(999)</code> hot spot (536 ms instead of 1,429 ms).</li>
  <li><b>New tooling surface.</b> The binary runs as a Language Server
  Protocol server (<code>tsc --lsp --stdio</code> answered an LSP
  <code>initialize</code> request) and the package ships no
  <code>tsserver.js</code>. Its main entry exports only the version; the
  programmatic API lives under subpaths such as
  <code>typescript/sync</code> and <code>typescript/async</code>, so
  tools that call the compiler from JavaScript (type-aware lint rules,
  code generators, some bundler plugins) need versions that support it.
  Until they do, a project can keep 6.x beside it under an npm alias,
  such as <code>"typescript6": "npm:typescript@^6"</code>.</li>
</ul>
<p>
  What does not change is most of this chapter. The port keeps the
  checker's algorithms, so it keeps their shapes: the 400-link
  intersection chain took 4.51 s against 0.054 s for the interface
  chain, a gap of over 80 times, wider than before because everything
  else got faster. <code>Range&lt;1000&gt;</code> still fails with
  TS2589, and a six-hex-digit colour type with 16.7 million members still
  fails with TS2590. A constant factor speeds up every build; it does
  not turn a quadratic type into a linear one. Split pipelines still pay
  too: esbuild transpiled the project faster than even the native
  compiler checked it. Before switching CI, run both versions on one
  commit and compare diagnostics and counts.
</p>

<h3>A routine for a slow project</h3>
<ol>
  <li><b>Measure.</b> <code>tsc --noEmit --extendedDiagnostics</code>,
  five runs, medians; note <code>Files</code>, <code>Types</code>,
  <code>Instantiations</code> and the phase times.</li>
  <li><b>Explain the size.</b> A surprising <code>Files</code> count
  means <code>--explainFiles</code>: barrels, stray <code>@types</code>,
  an unneeded <code>lib</code>, build output caught by
  <code>include</code>.</li>
  <li><b>Find the hot spot.</b> If <code>Check</code> dominates,
  <code>--generateTrace</code> and <code>analyze-trace</code>, then self
  time. If parse and bind dominate, the program is simply big: split it
  with references.</li>
  <li><b>Fix the top item, re-measure the counts.</b></li>
  <li><b>Keep it fixed.</b> Incremental checks or <code>tsc -b</code>,
  checking split from building, and a CI budget on the deterministic
  counters, which the last exercise builds.</li>
</ol>
<h4>The traps, collected</h4>
<ul>
  <li>Comparing single runs on a shared machine instead of medians and counts.</li>
  <li>Believing <code>--incremental</code> skips parsing, or expecting the first edit after a cold incremental build to be cheap.</li>
  <li>A <code>.tsbuildinfo</code> that is never found, or restored in CI without its outputs.</li>
  <li>Blaming a slow file in a trace without checking its self time.</li>
  <li><code>skipLibCheck</code> as a blind speed fix: it saved 1.2 s here by skipping 56,000 lines of library declarations, and the tsconfig chapter shows what it can hide in your own <code>.d.ts</code> files.</li>
  <li>Expecting TypeScript 7 to rescue a type whose cost grows with the square of its input.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. A type-check takes several minutes. How do you approach it?</h4>
<p>
  <b>Model answer.</b> "I measure first: <code>--extendedDiagnostics</code>
  a few times, medians. A surprising file count sends me to
  <code>--explainFiles</code>; if check time dominates I generate a trace
  and run <code>analyze-trace</code> for the slowest expressions with
  line numbers. I fix the worst one, usually a growing intersection, a
  big non-discriminated union, a heavy overload set or type-level
  arithmetic, and re-measure. Then I make sure we don't pay twice, with
  build mode and transpiling split from checking."
</p>
<p>
  <b>Follow-up: CI timings vary by 50%. How do you know a fix
  worked?</b> "I compare counters, not the clock. Types, instantiations
  and the relation-cache sizes are deterministic for a given compiler
  and config, so a drop from 500,000 instantiations to 6,000 is real
  whatever the runner was doing. I can budget those counts in CI so
  regressions fail the build instead of creeping in."
</p>

<h4>2. Interface or intersection: does it matter for performance?</h4>
<p>
  <b>Model answer.</b> "For small one-off shapes, no. For named, reused
  types built on each other, yes. An interface is one object type with
  its members merged once, and relating two interfaces is one cached
  relation. An intersection stays a list of parts, related one by one,
  and chains flatten into longer lists. In a measurement, a 400-link
  intersection chain made 240,000 relation-cache entries against 798 for
  interfaces, and took 11 seconds against half a second."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The common answer is "<code>type</code> and <code>interface</code> are
  interchangeable, it's just style". For what values they accept, mostly
  true. For the checker's work, not: the same shape as an intersection
  can cost an order of magnitude more. The strong answer names the
  mechanism (one merged type and one cached relation, against a relation
  per part) and says when it matters.
</div>
<p>
  <b>Follow-up: when would you still use an intersection?</b> "When an
  interface cannot express it: adding fields to a type parameter,
  <code>T &amp; { id: string }</code>, or combining a mapped or
  conditional type with a shape. Those sit at one use site, so the cost
  stays small. I avoid them for the shared model types the whole
  codebase relates against."
</p>

<h4>3. What does --incremental store, and what does it not save?</h4>
<p>
  <b>Model answer.</b> "The <code>.tsbuildinfo</code> stores a hash of
  each file's text, a hash of its declaration output once known, the
  import graph, the options and pending diagnostics. An edited file is
  re-checked; if its declaration hash changed, every file that imports
  it, directly or transitively, is too. It stores no syntax trees, so
  every run still reads, parses and binds every file;
  <code>tsc -b</code> can skip an up-to-date project by timestamps."
</p>
<p>
  <b>Follow-up: why could restoring a cached .tsbuildinfo in CI break a
  build?</b> "It describes outputs it does not verify. If the cache
  restores the <code>.tsbuildinfo</code> but not <code>dist</code>, the
  compiler can decide nothing needs emitting and ship an empty folder; I
  saw that with TypeScript 6. Cache both together, or cache only a
  <code>noEmit</code> check and build the output separately."
</p>

<h4>4. What does TypeScript 7 change for build speed, and what doesn't it change?</h4>
<p>
  <b>Model answer.</b> "It is the compiler ported to Go: native code,
  less memory, parallel parsing and checking. On a 1,000-file test
  project the check ran about four to five times faster on a two-core
  machine. It keeps the same type system and algorithms, so a quadratic
  type is still quadratic with a smaller constant, and the same limits
  apply. Tooling changes too: the editor talks LSP to the native binary,
  and tools that used the old JavaScript API need updates."
</p>
<p>
  <b>Follow-up: should we still split type-checking from
  transpiling?</b> "Yes. Checking is still whole-program, while a
  transpiler handles one file and never waits for types; esbuild
  transpiled the test project faster than even the native compiler
  checked it."
</p>

<p><b>How to recognise a type-checking performance problem in the wild:</b></p>
<ul>
  <li>Hovers that say "Loading..." or squiggles that lag seconds behind typing in one particular file.</li>
  <li><code>Instantiations</code> in the millions, or <code>Types</code> far above the line count.</li>
  <li>A file count much larger than the source folder, or a test config that checks half the repository.</li>
  <li>TS2589 or TS2590 appearing after an upgrade or a bigger input.</li>
  <li>A CI step whose time grows faster than the codebase.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Parsing and binding
  are per file and cheap; checking is whole-program, and its cost is set
  by what the types ask for. I measure with extendedDiagnostics, find
  the hot spot with a trace, and trust counts over timings. Incremental
  skips checking, build mode skips projects, a transpiler skips checking
  altogether, and TypeScript 7 makes everything faster by a constant,
  not a quadratic type linear."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the four phases of a build, say which are per file, and say why checking cannot be.</li>
    <li>Read an <code>--extendedDiagnostics</code> report: what the counts mean, which lines add up to the total, and why counts beat times for comparisons.</li>
    <li>Produce a trace, find the slowest expression with <code>analyze-trace</code>, and explain self time.</li>
    <li>Explain, with the mechanism, why an intersection chain costs more than an interface chain and a discriminated union less than overloads.</li>
    <li>Say what a <code>.tsbuildinfo</code> holds and predict which files an edit re-checks.</li>
    <li>Explain why a no-change <code>--incremental</code> run still takes time and <code>tsc -b</code> does not.</li>
    <li>Set up a split pipeline with the settings that keep it safe.</li>
    <li>Say what TypeScript 7 changes for speed and tooling, and what it leaves exactly as it was.</li>
  </ul>
</div>`,
};
