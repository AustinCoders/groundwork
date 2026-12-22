import type { Chapter } from "../types";

export const tsTestingTypedCode: Chapter = {
  id: "ts-testing-typed-code",
  num: "I11",
  title: "Testing typed code",
  short: "Testing typed code",
  levels: ["intermediate"],
  prerequisites: [
    "ts-setup-compiler",
    "ts-tsconfig-real-projects",
    "ts-generics",
    "ts-utility-types",
    "ts-union-intersection",
    "ts-narrowing",
  ],
  practice: ["ex-tstest-mock-fn", "ex-tstest-build-overrides", "ex-tstest-factory-traits", "ex-tstest-strict-fake"],
  ready: true,
  subtitle:
    "Tests check what the code does; the compiler checks what it claims. Run both, and make each one cover the other's blind spot.",
  body: `<h3>Two checks, two tools</h3>
<p>
  A TypeScript project has two separate safety nets. The type checker
  proves things about every possible run without running anything: this
  function is never called with a string, this switch handles every case.
  Tests prove things about a few real runs: given these inputs, this is
  the output. Neither replaces the other, and the first thing to get
  right is that <b>most test runners only run one of them</b>.
</p>
<p>
  You saw in <a href="/typescript/ts-setup-compiler">Setting up the
  compiler</a> that tools like <code>tsx</code> and Node's type
  stripping run a <code>.ts</code> file by deleting its types, without
  checking them. Test runners do the same. Vitest hands each file to
  Vite's transformer, which removes the types file by file. Jest with
  Babel or SWC does the same. Node's built-in <code>node --test</code>
  finds <code>.test.ts</code> files and runs them through type stripping.
  Deleting types is fast because it is local: one file, no imports read.
  Checking is global, so it is left out.
</p>
<p>
  The result is a test suite that goes green while the project does not
  compile. This test passes under <code>vitest run</code>:
</p>
<pre><code>import { expect, it } from "vitest";
import { add } from "./math";   <span class="c">// add(a: number, b: number): number</span>

it("adds", () =&gt; {
  const r: string = add(1, 2);  <span class="c">// a type error nobody sees</span>
  expect(r).toBe(3);
});

$ npx vitest run
 Test Files  1 passed (1)
      Tests  1 passed (1)

$ npx tsc --noEmit
src/math.test.ts(5,9): error TS2322: Type 'number' is not assignable to type 'string'.</code></pre>
<p>
  The site's own code runner works the same way: TypeScript blocks are
  transpiled, then run, never checked. So you can see the effect for
  yourself.
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">This has a type error on the line that calls total. What happens when the site runs it?</p>
  <pre><code>function total(prices: number[]): number {
  return prices.reduce((sum, p) =&gt; sum + p, 0);
}

const fromForm = ["10", "5"];
const result = total(fromForm);
console.log(result === 15 ? "pass" : "fail: got " + result);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>Nothing runs: error TS2345</code></li>
    <li data-choice="b"><code>pass</code></li>
    <li data-choice="c"><code>fail: got 0105</code></li>
    <li data-choice="d"><code>fail: got NaN</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The types are deleted and the JavaScript runs. <code>tsc</code>
      would report <code>Argument of type 'string[]' is not assignable to
      parameter of type 'number[]'</code>, but nothing here asked it.
      At run time <code>0 + "10"</code> is the string <code>"010"</code>,
      and adding <code>"5"</code> gives <code>"0105"</code>. Here the
      test caught the bug by luck of the data; in the Vitest example
      above it did not.
    </p>
  </div>
</div>

<p>
  So the rule for every TypeScript project is two commands, and CI runs
  both: the test runner for behaviour, and <code>tsc --noEmit</code>
  (or <code>tsc -b</code> for a project with references) for types. The
  picture below shows the three paths a test file can take.
</p>

<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="A test file goes three ways: the test runner strips types and runs the tests, tsc with noEmit checks types across the project, and Vitest typecheck mode runs test-d files through tsc. CI is green only when every path passes.">
    <g class="rough">
      <rect class="box" x="16" y="136" width="130" height="56" rx="8" />
      <rect class="boxy" x="200" y="30" width="220" height="56" rx="8" />
      <rect class="boxy" x="200" y="136" width="220" height="56" rx="8" />
      <rect class="boxy" x="200" y="242" width="220" height="56" rx="8" />
      <rect class="boxg" x="470" y="30" width="190" height="56" rx="8" />
      <rect class="boxg" x="470" y="136" width="190" height="56" rx="8" />
      <rect class="boxg" x="470" y="242" width="190" height="56" rx="8" />
    </g>
    <line class="ln" x1="146" y1="150" x2="196" y2="66" marker-end="url(#arrow)" />
    <line class="ln" x1="146" y1="164" x2="196" y2="164" marker-end="url(#arrow)" />
    <line class="ln" x1="146" y1="178" x2="196" y2="262" marker-end="url(#arrow)" />
    <line class="ln" x1="420" y1="58" x2="466" y2="58" marker-end="url(#arrow)" />
    <line class="ln" x1="420" y1="164" x2="466" y2="164" marker-end="url(#arrow)" />
    <line class="ln" x1="420" y1="270" x2="466" y2="270" marker-end="url(#arrow)" />
    <text class="lbl" x="81" y="161" text-anchor="middle" style="font-size:15px">cart.test.ts</text>
    <text class="sm" x="81" y="180" text-anchor="middle">cart.test-d.ts</text>
    <text class="lbl" x="310" y="54" text-anchor="middle" style="font-size:15px">vitest run / jest</text>
    <text class="sm" x="310" y="74" text-anchor="middle">strip types per file, then run</text>
    <text class="lbl" x="310" y="160" text-anchor="middle" style="font-size:15px">tsc --noEmit</text>
    <text class="sm" x="310" y="180" text-anchor="middle">checks app and test files together</text>
    <text class="lbl" x="310" y="266" text-anchor="middle" style="font-size:15px">vitest --typecheck</text>
    <text class="sm" x="310" y="286" text-anchor="middle">runs tsc over *.test-d.ts</text>
    <text class="lbl" x="565" y="54" text-anchor="middle" style="font-size:15px">behaviour pass/fail</text>
    <text class="sm" x="565" y="74" text-anchor="middle">never sees a type</text>
    <text class="lbl" x="565" y="160" text-anchor="middle" style="font-size:15px">types pass/fail</text>
    <text class="sm" x="565" y="180" text-anchor="middle">never runs a line</text>
    <text class="lbl" x="565" y="266" text-anchor="middle" style="font-size:15px">type assertions</text>
    <text class="sm" x="565" y="286" text-anchor="middle">reported as test results</text>
  </svg>
  <figcaption>The usual split. Only the top path runs code, and it is the only one that ignores types. A green build needs the top path and at least the middle one.</figcaption>
</figure>

<h3>Running TypeScript tests with Vitest and Jest</h3>
<p>
  The basics of a test runner (<code>describe</code>, <code>it</code>,
  <code>expect</code>, spies and fake timers) are in the JavaScript
  chapter <a href="/notes/testing-in-js">Testing</a>. This section is
  only about what changes when the files are <code>.ts</code>.
</p>

<h4>Vitest</h4>
<p>
  Vitest reads TypeScript with no extra setup, because Vite already
  transpiles it. Two details matter for types. First, if you turn on
  <code>globals: true</code> so that <code>it</code> and
  <code>expect</code> need no import, the checker does not know about
  them until a config lists <code>"types": ["vitest/globals"]</code>.
  That belongs in the test config, not the app config, as
  <a href="/typescript/ts-tsconfig-real-projects">tsconfig for real
  projects</a> set out. Importing them explicitly from
  <code>"vitest"</code> avoids the question. Second, path aliases in
  <code>tsconfig.json</code> mean nothing to Vite unless its own config
  declares them too, so an import that type-checks can still fail to
  resolve when the tests run.
</p>
<pre><code>"scripts": {
  "test": "vitest run",
  "typecheck": "tsc -b",
  "check": "npm run typecheck &amp;&amp; npm run test"
}</code></pre>
<p>
  The <code>typecheck</code> script must reach the test files. A common
  slip: <code>tsconfig.app.json</code> excludes <code>*.test.ts</code>,
  CI runs <code>tsc -p tsconfig.app.json</code>, and the tests are never
  checked by anything. With the solution-file layout from the tsconfig
  chapter, <code>tsc -b</code> at the root checks every referenced
  project, tests included.
</p>

<h4>Jest</h4>
<p>
  Jest runs JavaScript, so a <b>transform</b> turns each
  <code>.ts</code> file into JavaScript before it runs. Which transform
  you pick decides whether anything is checked:
</p>
<table>
  <tr><th>Transform</th><th>How it compiles</th><th>Checks types?</th></tr>
  <tr><td><code>babel-jest</code> with <code>@babel/preset-typescript</code></td><td>Babel deletes the types</td><td>No</td></tr>
  <tr><td><code>@swc/jest</code></td><td>SWC deletes the types, very fast</td><td>No</td></tr>
  <tr><td><code>ts-jest</code>, default</td><td>The TypeScript compiler, through its language service</td><td>Yes, for each file it compiles</td></tr>
  <tr><td><code>ts-jest</code> with <code>isolatedModules</code> on in tsconfig</td><td>The compiler, one file at a time</td><td>No</td></tr>
</table>
<pre><code><span class="c">// jest.config.js: the type-checking option</span>
module.exports = { preset: "ts-jest", testEnvironment: "node" };

<span class="c">// jest.config.js: strip only, and run tsc separately</span>
module.exports = { transform: { "^.+[.]tsx?$": "@swc/jest" } };</code></pre>
<p>
  With the default <code>ts-jest</code> setup, the Vitest example above
  fails before a single test runs:
</p>
<pre><code>FAIL src/math.test.ts
  ● Test suite failed to run
    src/math.test.ts:5:9 - error TS2322: Type 'number' is not assignable to type 'string'.</code></pre>
<p>
  That looks like the best of both, but it has costs. Type-checking on
  every run is slower, and noticeably so on a large suite. It checks only
  the files the tests load, so a source file no test imports is never
  checked. And a type error fails the whole file, not one test, which is
  noisy while you are mid-refactor. Many teams therefore strip in the
  runner and keep <code>tsc</code> as the single source of truth for
  types. Either way, keep <code>tsc --noEmit</code> in CI.
</p>
<p>
  Jest's globals get their types from <code>@types/jest</code>, or you
  import them from <code>@jest/globals</code>, which ships its own
  types and keeps them in step with the installed Jest.
</p>
<p class="sub">
  <code>ts-jest</code> drives the compiler through TypeScript's
  JavaScript API. In a test install with the native TypeScript 7
  compiler, <code>ts-jest</code> refused to start and asked for an older
  compiler package; if you upgrade TypeScript, check the transform's
  notes first. Strip-only transforms are not affected in the same way.
</p>

<h3>Typing mock functions</h3>
<p>
  A mock function stands in for a real one and records how it was
  called. Both runners create one with a single call, and both make the
  same type mistake easy:
</p>
<pre><code>interface UserRepo {
  findById(id: string): Promise&lt;User | undefined&gt;;
  save(user: User): Promise&lt;void&gt;;
}

const findById = vi.fn();                         <span class="c">// Mock&lt;(...args: any[]) =&gt; any&gt;</span>
findById.mockResolvedValue({ wrong: true });      <span class="c">// accepted</span>
const repo: UserRepo = { findById, save: vi.fn() };  <span class="c">// accepted</span></code></pre>
<p>
  With no type argument, <code>vi.fn()</code> is typed as a function
  that takes anything and returns <code>any</code>. That fits every slot
  in <code>UserRepo</code>, so the compiler accepts a fake user with
  none of the fields the code reads. The test then fails with a confusing
  <code>undefined</code> deep inside the code under test, or worse,
  passes.
</p>
<p>
  Give the mock the type of the function it replaces. In current Vitest
  and Jest the type argument is <b>one function type</b>, and an indexed
  access type (from
  <a href="/typescript/ts-utility-types">Utility types</a>) reads it off
  the interface:
</p>
<pre><code>const findById = vi.fn&lt;UserRepo["findById"]&gt;();
findById.mockResolvedValue({ wrong: true });

error TS2353: Object literal may only specify known properties, and 'wrong' does not exist in type 'User'.

findById("u1", 2);

error TS2554: Expected 1 arguments, but got 2.

<span class="c">// Jest, same idea</span>
import { jest } from "@jest/globals";
const findById = jest.fn&lt;UserRepo["findById"]&gt;();</code></pre>
<p>
  Now <code>mockResolvedValue</code> takes a <code>User |
  undefined</code>, the mock's parameters are <code>[id: string]</code>,
  and <code>findById.mock.calls[0]</code> is typed as that tuple.
  Older tutorials show <code>vi.fn&lt;[string], Promise&lt;User&gt;&gt;()</code>
  with separate argument and return types; that form belongs to older
  major versions and no longer compiles.
</p>
<p>
  The other typed form passes an implementation, and the mock takes its
  type from it: <code>vi.fn(async (id: string) =&gt; makeUser({ id }))</code>.
  If that implementation returns the wrong shape, assigning the mock to
  <code>UserRepo["findById"]</code> fails and names the missing fields.
</p>
<p>
  One thing the type argument cannot do: a typed mock with no
  implementation still returns <code>undefined</code> when called. The
  type says <code>Promise&lt;User | undefined&gt;</code>; the value is
  <code>undefined</code>, not a promise. Give every mock an
  implementation or a return value before the code under test calls it.
</p>

<h4>What a mock records</h4>
<p>
  Under the API, a mock function is a closure over a few arrays. Here is
  a small typed one. It keeps the arguments of every call, the value of
  every call, and a queue of one-off return values that win over the
  implementation:
</p>
<div class="try" data-lang="ts"><pre><code>type AnyFn = (...args: any[]) =&gt; any;

interface MockFn&lt;F extends AnyFn&gt; {
  (...args: Parameters&lt;F&gt;): ReturnType&lt;F&gt;;
  calls: Parameters&lt;F&gt;[];
  results: ReturnType&lt;F&gt;[];
  returnOnce(value: ReturnType&lt;F&gt;): MockFn&lt;F&gt;;
}

function mockFn&lt;F extends AnyFn&gt;(impl?: F): MockFn&lt;F&gt; {
  const queue: ReturnType&lt;F&gt;[] = [];
  const mock = ((...args: Parameters&lt;F&gt;) =&gt; {
    mock.calls.push(args);
    const value = queue.length &gt; 0 ? queue.shift() : impl?.(...args);
    mock.results.push(value);
    return value;
  }) as MockFn&lt;F&gt;;
  mock.calls = [];
  mock.results = [];
  mock.returnOnce = (value) =&gt; {
    queue.push(value);
    return mock;
  };
  return mock;
}

const price = mockFn((sku: string) =&gt; sku.length);
price.returnOnce(99).returnOnce(0);

console.log(price("ab"), price("xyz"), price("q"));
console.log(JSON.stringify(price.calls));
console.log(JSON.stringify(price.results));

<span class="c">// try these; tsc rejects both:</span>
<span class="c">// price.returnOnce("ten");  string is not a number</span>
<span class="c">// price(42);                number is not a string</span></code></pre></div>
<p>
  <code>Parameters&lt;F&gt;</code> and <code>ReturnType&lt;F&gt;</code> do
  the typing: the mock's call signature, its recorded calls and its
  queued values all come from the one function type. That is the same
  trick the real <code>Mock&lt;T&gt;</code> type uses, with many more
  members.
</p>

<h4>Dry run: three calls through the mock</h4>
<table>
  <tr><th>Step</th><th>Code</th><th>Queue before</th><th>Who answers</th><th>Returns</th><th><code>calls</code> after</th><th><code>results</code> after</th></tr>
  <tr><td>1</td><td><code>returnOnce(99)</code></td><td><code>[]</code></td><td>nobody, it only queues</td><td>the mock</td><td><code>[]</code></td><td><code>[]</code></td></tr>
  <tr><td>2</td><td><code>returnOnce(0)</code></td><td><code>[99]</code></td><td>nobody, it only queues</td><td>the mock</td><td><code>[]</code></td><td><code>[]</code></td></tr>
  <tr><td>3</td><td><code>price("ab")</code></td><td><code>[99, 0]</code></td><td>the queue</td><td><code>99</code></td><td><code>[["ab"]]</code></td><td><code>[99]</code></td></tr>
  <tr><td>4</td><td><code>price("xyz")</code></td><td><code>[0]</code></td><td>the queue</td><td><code>0</code></td><td><code>[["ab"], ["xyz"]]</code></td><td><code>[99, 0]</code></td></tr>
  <tr><td>5</td><td><code>price("q")</code></td><td><code>[]</code></td><td><code>impl("q")</code></td><td><code>1</code></td><td><code>[["ab"], ["xyz"], ["q"]]</code></td><td><code>[99, 0, 1]</code></td></tr>
</table>
<p class="sub">
  Step 4 is why the code tests <code>queue.length &gt; 0</code> rather
  than the value it takes off. Written as
  <code>queue.shift() || impl(...)</code>, the queued <code>0</code> is
  falsy, so the implementation would answer instead and return
  <code>3</code>. Even <code>??</code> breaks for a queued
  <code>undefined</code>. Ask whether the queue has something, not
  whether the thing is truthy. The "A mock that records calls"
  exercise extends this mock with thrown errors and resets.
</p>

<h3>Mocking modules with types</h3>
<p>
  When the code under test imports a function directly instead of
  receiving it as a parameter, the test replaces the whole module. In
  Vitest, pass the module's dynamic import instead of its path string,
  and the factory is typed against the real module:
</p>
<pre><code>import { greeting } from "./service";   <span class="c">// calls fetchUser from ./db</span>
import { fetchUser } from "./db";

vi.mock(import("./db"), async (importOriginal) =&gt; {
  const original = await importOriginal();   <span class="c">// typed as the real module</span>
  return { ...original, fetchUser: vi.fn() };
});

it("greets", async () =&gt; {
  vi.mocked(fetchUser).mockResolvedValue({ id: "1", name: "Ana" });
  expect(await greeting("1")).toBe("hi Ana");
});</code></pre>
<p>
  Vitest moves <code>vi.mock</code> calls to the top of the file before
  any import runs, so the order in the source does not matter. Vitest
  reads the path out of <code>import("./db")</code>, and the compiler
  reads the module's type from it. A typo in
  the path is now a compile error, and so is a factory that returns
  <code>fetchUser: 42</code>.
</p>
<p>
  The factory may return only some exports, because its return type is
  a <code>Partial</code> of the module. If code then reads an export you
  left out, Vitest throws a clear error at run time:
</p>
<pre><code>Error: [vitest] No "VERSION" export is defined on the "./db" mock. Did you forget to return it from "vi.mock"?</code></pre>
<p>
  Spreading <code>importOriginal()</code> as above keeps the real exports
  and replaces only the ones you name.
</p>

<h4>vi.mocked and jest.mocked are type assertions</h4>
<p>
  The test imports <code>fetchUser</code> from <code>./db</code>, and the
  compiler still thinks it is the real function, with no
  <code>mockResolvedValue</code>. <code>vi.mocked(fetchUser)</code> (and
  <code>jest.mocked</code> in Jest) fixes the type. It does <b>nothing at
  run time</b>: it returns the same object you passed. If the module was
  not actually mocked, the type says "mock" and the value is the real
  function:
</p>
<pre><code>import { add } from "./math";              <span class="c">// not mocked anywhere</span>
vi.mocked(add).mockReturnValue(5);         <span class="c">// compiles</span>

TypeError: ...mockReturnValue is not a function</code></pre>
<p>
  So <code>vi.mocked</code> is an <code>as</code> with a friendly name.
  That is fine, because the <code>vi.mock</code> call a few lines up is
  what makes it true, but treat it like any assertion: it moves the
  check from the compiler to you. For whole objects there are deep and
  partial forms, <code>vi.mocked(obj, true)</code> and
  <code>vi.mocked(obj, { partial: true })</code>: the first types nested
  methods as mocks too, the second lets mocked methods return values with
  missing fields.
</p>

<h3>Fakes without as any</h3>
<p>
  A <b>fake</b> is a hand-written stand-in object, such as an in-memory
  repository. The tempting way to build one is to write the one method a
  test needs and silence the compiler:
</p>
<pre><code>const repo = { findById: async () =&gt; undefined } as any;
rename(repo, "u1", "Bo");    <span class="c">// compiles today, and after every future change</span></code></pre>
<p>
  <code>as any</code> turns off checking for that value forever. When
  <code>UserRepo</code> gains a parameter or changes a return type, the
  fake does not change with it, and the test keeps compiling against an
  interface that no longer exists. Test code rots fastest exactly where
  it is least checked.
</p>
<p>
  The next step up is <code>Partial&lt;UserRepo&gt;</code> with a cast at
  the call. It is better: a misspelled method is caught, because an
  object literal assigned to <code>Partial&lt;UserRepo&gt;</code> still
  gets excess property checks. Without the cast the call is rejected:
</p>
<pre><code>const fake: Partial&lt;UserRepo&gt; = { findById: async () =&gt; undefined };
rename(fake, "u1", "Bo");

error TS2345: Argument of type 'Partial&lt;UserRepo&gt;' is not assignable to parameter of type 'UserRepo'.
  Types of property 'findById' are incompatible.</code></pre>
<p>
  So people write <code>fake as UserRepo</code>, and the compiler agrees
  to believe every method is there. The risk is the methods that are not.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface Repo {
  find(id: string): string | undefined;
  save(name: string): void;
}
function renameUser(repo: Repo, id: string, name: string): string {
  const user = repo.find(id);
  if (!user) return "missing";
  repo.save(name);
  return "renamed";
}

const empty: Partial&lt;Repo&gt; = { find: () =&gt; undefined };
console.log(renameUser(empty as Repo, "u1", "Bo"));

const found: Partial&lt;Repo&gt; = { find: (id) =&gt; "user " + id };
try {
  console.log(renameUser(found as Repo, "u1", "Bo"));
} catch (err) {
  console.log((err as Error).name + ": " + (err as Error).message);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>missing, renamed</code></li>
    <li data-choice="b"><code>missing, TypeError: repo.save is not a function</code></li>
    <li data-choice="c"><code>TypeError: repo.save is not a function, renamed</code></li>
    <li data-choice="d"><code>missing, then a compile error stops the second call</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The first fake works because the code returns before it reaches
      <code>save</code>. The second fake takes the other branch, calls
      <code>repo.save</code>, finds <code>undefined</code> there and
      throws. The cast told the compiler <code>save</code> exists, so it
      had nothing to report. A Partial fake is only as complete as the
      paths today's tests happen to take; change the code under test and
      an old test can start throwing for reasons that have nothing to do
      with what it tests.
    </p>
  </div>
</div>

<p>
  Better options, from cheapest to safest:
</p>
<ol>
  <li>
    <b><code>satisfies Partial&lt;T&gt;</code>, then a strict fake.</b>
    <code>satisfies</code> (from
    <a href="/typescript/ts-narrowing">Narrowing</a>) checks the literal
    for typos and wrong signatures without widening it. Wrap the result
    in a fake that throws a clear error naming the missing method,
    <code>"repo.save was used but the fake does not provide it"</code>,
    instead of the bare <code>TypeError</code>. The "Strict fake"
    exercise builds one with a <code>Proxy</code>.
  </li>
  <li>
    <b>Depend on less.</b> If <code>rename</code> only needs two
    methods, type its parameter as
    <code>Pick&lt;UserRepo, "findById" | "save"&gt;</code>. Now a
    complete fake is two methods, no cast is needed, and the signature
    documents what the function really uses.
  </li>
  <li>
    <b>A full fake that implements the interface.</b>
    <code>class InMemoryUserRepo implements UserRepo</code>, backed by a
    <code>Map</code>, written once and shared by every test. When the
    interface grows, the compiler stops at the fake and asks for the new
    method, in one place.
  </li>
</ol>

<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Four ways to build a fake, from least to most safe: as any, Partial with a cast, satisfies Partial wrapped in a strict fake, and a full fake that implements the interface">
    <g class="rough">
      <rect class="boxr" x="20" y="20" width="250" height="52" rx="8" />
      <rect class="boxr" x="20" y="88" width="250" height="52" rx="8" />
      <rect class="boxy" x="20" y="156" width="250" height="52" rx="8" />
      <rect class="boxg" x="20" y="224" width="250" height="52" rx="8" />
    </g>
    <line class="lng" x1="300" y1="30" x2="300" y2="262" marker-end="url(#arrow)" />
    <text class="lbl" x="145" y="51" text-anchor="middle" style="font-size:15px">{ ... } as any</text>
    <text class="lbl" x="145" y="119" text-anchor="middle" style="font-size:15px">Partial&lt;T&gt; + as T</text>
    <text class="lbl" x="145" y="187" text-anchor="middle" style="font-size:15px">satisfies Partial&lt;T&gt; + strict fake</text>
    <text class="lbl" x="145" y="255" text-anchor="middle" style="font-size:15px">class Fake implements T</text>
    <text class="sm" x="320" y="44">no checks at all; drifts silently as T changes</text>
    <text class="sm" x="320" y="62">typos accepted, wrong return types accepted</text>
    <text class="sm" x="320" y="112">typos and signatures checked</text>
    <text class="sm" x="320" y="130">missing methods crash with a bare TypeError</text>
    <text class="sm" x="320" y="180">typos and signatures checked</text>
    <text class="sm" x="320" y="198">missing methods named by the error at run time</text>
    <text class="sm" x="320" y="248">the compiler asks for every method</text>
    <text class="sm" x="320" y="266">one shared fake to update when T grows</text>
  </svg>
  <figcaption>Moving down the ladder trades a little writing for checks. The first two rungs fail quietly or late; the last two fail loudly and say why.</figcaption>
</figure>

<p>
  When a cast really is the right tool, such as a deliberately invalid
  value in a test of error handling, write
  <code>as unknown as T</code>. The double step is ugly on purpose: it
  says "I know this is not a T" in a way a reviewer can search for, and
  unlike <code>as any</code> it does not leak <code>any</code> into
  everything the value touches afterwards.
</p>

<h3>Test data builders with typed overrides</h3>
<p>
  Most tests need a valid <code>User</code> where only one or two fields
  matter. Writing the whole object in every test buries the fields that
  matter, and every new required field breaks dozens of tests. A
  <b>builder</b> (also called a factory) supplies valid defaults and
  takes overrides:
</p>
<pre><code>const defaults: User = { id: "u1", name: "Ana", email: "ana@example.com", role: "member" };

function makeUser(overrides: Partial&lt;User&gt; = {}): User {
  return { ...defaults, ...overrides };
}

const admin = makeUser({ role: "admin" });   <span class="c">// the test says what it cares about</span>
makeUser({ rol: "admin" });                  <span class="c">// error: 'rol' does not exist in Partial&lt;User&gt;</span>
makeUser({ role: "owner" });                 <span class="c">// error: '"owner"' is not assignable</span></code></pre>
<p>
  <code>Partial&lt;User&gt;</code> is the right type for the parameter,
  and the compiler now checks every override's name and value. When
  <code>User</code> gains a required field, one line changes: the
  defaults. Two traps remain. <a href="/typescript/ts-utility-types">Utility
  types</a> warned that <code>Partial</code> is shallow and that an
  explicit <code>undefined</code> overwrites; in a builder those two facts
  turn into test data that is wrong, or shared between tests.
</p>

<div class="predict" data-answer="d" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface User {
  name: string;
  email: string;
  address: { city: string };
}
const defaults: User = { name: "Ana", email: "ana@example.com", address: { city: "Delhi" } };

function makeUser(overrides: Partial&lt;User&gt; = {}): User {
  return { ...defaults, ...overrides };
}

const first = makeUser({ email: undefined });
console.log(String(first.email));

first.address.city = "Pune";
const second = makeUser();
console.log(second.address.city);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>ana@example.com, Delhi</code></li>
    <li data-choice="b"><code>ana@example.com, Pune</code></li>
    <li data-choice="c"><code>undefined, Delhi</code></li>
    <li data-choice="d"><code>undefined, Pune</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Spread copies a key that is present even when its value is
      <code>undefined</code>, so <code>email</code> is overwritten. The
      compiler allowed it, because an optional property accepts
      <code>undefined</code>, and it still types <code>first.email</code>
      as <code>string</code>. Second, spread copies one level: both users
      share the very same <code>address</code> object from the defaults,
      so one test's change leaks into the next test's data.
    </p>
  </div>
</div>

<p>
  The <code>undefined</code> override has a compiler fix: the
  <code>exactOptionalPropertyTypes</code> option from the tsconfig
  chapter separates "missing" from "present but undefined":
</p>
<pre><code>error TS2379: Argument of type '{ email: undefined; }' is not assignable to parameter of type 'Partial&lt;User&gt;' with 'exactOptionalPropertyTypes: true'.</code></pre>
<p>
  The shared object has only a run-time fix: build fresh nested values on
  every call, either by writing the defaults inside the function or by
  deep-copying them. Overrides for nested fields then need a decision:
  does <code>{ address: { zip: "110001" } }</code> replace the whole
  address or merge into it? Merging is friendlier, and then the
  parameter type is a recursive partial, a mapped type of the kind you
  wrote in <a href="/typescript/ts-mapped-conditional">Mapped and
  conditional types</a>, rather than <code>Partial&lt;User&gt;</code>. The "Builder with overrides" exercise
  does the merge, copies everything fresh, skips <code>undefined</code>
  and rejects unknown fields.
</p>
<p>
  Here are both fixes in plain JavaScript, small enough to see at once.
  The defaults are a function, so every call builds new nested objects,
  and overrides whose value is <code>undefined</code> are dropped before
  the spread:
</p>
<div class="try"><pre><code>const freshDefaults = () =&gt; ({
  name: "Ana",
  email: "ana@example.com",
  address: { city: "Delhi" },
});

function makeUser(overrides = {}) {
  const kept = Object.entries(overrides).filter(([, value]) =&gt; value !== undefined);
  return { ...freshDefaults(), ...Object.fromEntries(kept) };
}

const first = makeUser({ email: undefined, name: "Bo" });
console.log(first.name, first.email);

first.address.city = "Pune";
console.log(makeUser().address.city);</code></pre></div>

<h4>Builders for unions</h4>
<p>
  For a discriminated union, let the tag choose the member, and type the
  overrides against that member only:
</p>
<pre><code>type ShapeFor&lt;K extends Shape["kind"]&gt; = Extract&lt;Shape, { kind: K }&gt;;

const shapeDefaults: { [K in Shape["kind"]]: ShapeFor&lt;K&gt; } = {
  circle: { kind: "circle", r: 1 },
  square: { kind: "square", side: 1 },
  rect: { kind: "rect", w: 2, h: 1 },
};

function makeShape&lt;K extends Shape["kind"]&gt;(
  kind: K,
  overrides: Partial&lt;Omit&lt;ShapeFor&lt;K&gt;, "kind"&gt;&gt; = {},
): ShapeFor&lt;K&gt; {
  return { ...shapeDefaults[kind], ...overrides };
}

const wide = makeShape("rect", { w: 5 });     <span class="c">// typed as the rect member</span>
makeShape("circle", { side: 2 });

error TS2353: Object literal may only specify known properties, and 'side' does not exist in type 'Partial&lt;Omit&lt;{ kind: "circle"; r: number; }, "kind"&gt;&gt;'.</code></pre>
<p>
  The mapped type over <code>Shape["kind"]</code> has a second benefit:
  add a member to <code>Shape</code> and the defaults object stops
  compiling until you add a default for it. Builders also commonly hand
  out sequence numbers, so each built user gets a unique id, and offer
  named sets of overrides called traits ("admin", "suspended"); the
  "Factory with sequences and traits" exercise builds both.
</p>

<h3>Testing exhaustive switches and discriminated unions</h3>
<p>
  <a href="/typescript/ts-union-intersection">Union and intersection
  types</a> ended every switch over a union with
  <code>assertNever</code>, so that adding a member breaks the build until
  someone handles it. That is a compile-time guarantee about the
  <code>switch</code>. It does not say that each case computes the right
  answer, and it does not say anything about your tests. Make the test
  table exhaustive too, with the same mapped type:
</p>
<pre><code>type CaseFor&lt;K extends Shape["kind"]&gt; = { input: ShapeFor&lt;K&gt;; expected: number };

const cases = {
  circle: { input: { kind: "circle", r: 1 }, expected: Math.PI },
  square: { input: { kind: "square", side: 3 }, expected: 9 },
} satisfies { [K in Shape["kind"]]: CaseFor&lt;K&gt; };

error TS1360: Type '{ circle: ...; square: ...; }' does not satisfy the expected type '{ circle: CaseFor&lt;"circle"&gt;; square: CaseFor&lt;"square"&gt;; rect: CaseFor&lt;"rect"&gt;; }'.
  Property 'rect' is missing in type ...</code></pre>
<p>
  The test file refuses to compile until <code>rect</code> has a case.
  Now adding a member to the union fails in two places, the
  implementation and the tests, which is exactly the reminder you want.
  Each case's <code>input</code> is also checked against its own member,
  so a circle case with a <code>side</code> is an error.
</p>
<p>
  The <code>default</code> branch deserves one run-time test of its own.
  The compiler proved it unreachable for values it has seen, but data
  from JSON, storage or an older server can carry a tag the union never
  listed, and the throw in <code>assertNever</code> is what keeps that
  from becoming a silent wrong answer. A test for it has to smuggle in a
  value the types forbid, which is the honest use of a cast:
</p>
<div class="try" data-lang="ts"><pre><code>type Shape =
  | { kind: "circle"; r: number }
  | { kind: "square"; side: number }
  | { kind: "rect"; w: number; h: number };

function assertNever(x: never): never {
  throw new Error("Unhandled: " + JSON.stringify(x));
}

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.side ** 2;
    case "rect": return s.w * s.h;
    default: return assertNever(s);
  }
}

type CaseFor&lt;K extends Shape["kind"]&gt; = { input: Extract&lt;Shape, { kind: K }&gt;; expected: number };

const cases = {
  circle: { input: { kind: "circle", r: 1 }, expected: Math.PI },
  square: { input: { kind: "square", side: 3 }, expected: 9 },
  rect: { input: { kind: "rect", w: 2, h: 5 }, expected: 10 },
} satisfies { [K in Shape["kind"]]: CaseFor&lt;K&gt; };

for (const [kind, c] of Object.entries(cases)) {
  const got = area(c.input);
  console.log(kind, Math.abs(got - c.expected) &lt; 1e-9 ? "pass" : "fail, got " + got);
}

<span class="c">// a tag the union never listed, as an old server might send it</span>
const fromServer = JSON.parse('{"kind":"triangle","base":2,"height":3}') as Shape;
try {
  area(fromServer);
  console.log("fail: no error");
} catch (err) {
  console.log("pass:", (err as Error).message);
}</code></pre></div>
<p>
  <code>JSON.parse</code> returns <code>any</code>, so the
  <code>as Shape</code> here is not even needed by the compiler; it is
  there to say what the value claims to be. If you would rather keep
  unknown tags out of the program entirely, parse at the boundary as in
  <a href="/typescript/ts-runtime-validation">Runtime validation</a>,
  and then test the parser's rejection instead.
</p>

<h3>Type-level tests</h3>
<p>
  Some code is mostly types: a generic helper whose return type depends
  on its input, a mapped type, a library's public declarations. Its
  behaviour at run time can be right while its types are wrong, for
  example a <code>pick</code> helper that returns the right object but is
  typed to return <code>any</code>. Ordinary tests cannot see that.
  <b>Type-level tests</b> are statements about types that fail to
  compile when they are false.
</p>

<h4>Building one by hand</h4>
<p>
  Two small types are enough to start. <code>Expect</code> only accepts
  <code>true</code>, and <code>Equal</code> decides whether two types are
  the same:
</p>
<pre><code>type Equal&lt;X, Y&gt; =
  (&lt;T&gt;() =&gt; T extends X ? 1 : 2) extends (&lt;T&gt;() =&gt; T extends Y ? 1 : 2) ? true : false;
type Expect&lt;T extends true&gt; = T;

type Tests = [
  Expect&lt;Equal&lt;ReturnType&lt;typeof parseAge&gt;, number | undefined&gt;&gt;,
  Expect&lt;Equal&lt;Pick&lt;User, "id"&gt;, { id: string }&gt;&gt;,
];

type Broken = Expect&lt;Equal&lt;string, number&gt;&gt;;

error TS2344: Type 'false' does not satisfy the constraint 'true'.</code></pre>
<p>
  Why the strange <code>Equal</code>? The obvious version, "X extends Y
  and Y extends X", is fooled by exactly the types you most want to
  catch. <code>any</code> extends everything and everything extends
  <code>any</code>, so the obvious check says <code>any</code> equals
  <code>string</code>. It also says <code>{ readonly a: 1 }</code> equals
  <code>{ a: 1 }</code>, because <code>readonly</code> does not affect
  assignability. The generic-function form compares the types by the
  compiler's stricter identity check, and both of those come out
  <code>false</code>. You do not need to derive it; you need to know that
  a naive equality check lets <code>any</code> through.
</p>

<h4>expectTypeOf and assertType</h4>
<p>
  Vitest ships <code>expectTypeOf</code>, from the
  <code>expect-type</code> library, which wraps these ideas in a readable
  API. Jest users can install <code>expect-type</code> directly.
</p>
<pre><code>import { assertType, expectTypeOf, test } from "vitest";

test("rename's types", () =&gt; {
  expectTypeOf(rename).parameter(1).toEqualTypeOf&lt;string&gt;();
  expectTypeOf(rename).returns.resolves.toEqualTypeOf&lt;User&gt;();
  expectTypeOf(parseAge).toBeCallableWith("42");
  expectTypeOf({ a: 1, b: "x" }).toExtend&lt;{ a: number }&gt;();
  expectTypeOf&lt;User&gt;().not.toBeAny();
  assertType&lt;number&gt;(add(1, 2));
});</code></pre>
<p>
  <code>toEqualTypeOf</code> is the strict check and catches
  <code>any</code>. <code>toExtend</code> is the loose one, "assignable
  to", for when extra members are fine. The older
  <code>toMatchTypeOf</code> is deprecated in favour of
  <code>toExtend</code> and <code>toMatchObjectType</code>.
  <code>assertType&lt;T&gt;(value)</code> is the shortest form: it
  compiles only if the value is assignable to <code>T</code>.
</p>
<p>
  The trap: <b>at run time all of this does nothing</b>.
  <code>expectTypeOf</code> returns an object whose methods do nothing, so
  a wrong type test inside a normal <code>.test.ts</code> file passes
  under <code>vitest run</code>, for the reason this chapter started
  with. Type tests only fail when the compiler looks at them. Put them in
  files ending in <code>.test-d.ts</code> and run Vitest's typecheck
  mode, which runs <code>tsc</code> over those files and reports each
  failing assertion as a failing test:
</p>
<pre><code>$ npx vitest run --typecheck
 FAIL  src/types.test-d.ts:12 &gt; broken
TypeCheckError: Type 'string' does not satisfy the constraint '"Expected string, Actual number"'.</code></pre>
<p>
  Turn it on permanently with <code>test: { typecheck: { enabled: true }
  }</code> in the Vitest config. Because it runs <code>tsc</code> over
  the project, it also reports type errors in other files as errors of
  the run. Vitest still labels this mode experimental; a plain
  <code>tsc --noEmit</code> that includes the <code>.test-d.ts</code>
  files catches the same failures, with less pleasant output.
</p>

<h4>Negative tests: @ts-expect-error, never @ts-ignore</h4>
<p>
  Some type tests check that bad code is rejected: "calling
  <code>add</code> with a string must not compile". The directive for
  that is <code>// @ts-expect-error</code>, which you met in
  <a href="/typescript/ts-setup-compiler">Setting up the compiler</a> as
  a way to silence an error. In a test it flips meaning: if the next
  line has no error, the directive itself becomes one.
</p>
<pre><code><span class="c">// @ts-expect-error a string is not a number</span>
add("1", 2);       <span class="c">// passes: the error is expected and present</span>

<span class="c">// @ts-expect-error</span>
add(1, 2);

error TS2578: Unused '@ts-expect-error' directive.</code></pre>
<p>
  <code>// @ts-ignore</code> is useless here: it suppresses an error if
  there is one and says nothing if there is not, so a negative test
  written with it can never fail. Keep the expected-error line small. The
  directive accepts <b>any</b> error on the next line, so
  <code>add("1", 2, 3)</code> would pass for the wrong reason (too many
  arguments) even after <code>add</code> starts accepting strings.
</p>

<h4>Testing published types: tsd and attw</h4>
<p>
  Library authors test the <code>.d.ts</code> files they publish, since
  those are what users compile against. <code>tsd</code> is a
  standalone tool for that: you write a <code>.test-d.ts</code> file
  with assertions such as <code>expectType&lt;T&gt;(value)</code> and
  <code>expectError(...)</code>, and it checks them against the
  package's declared types. <code>attw</code>, from
  <a href="/typescript/ts-third-party-types">Third-party types</a>,
  answers a different question: whether each module resolution mode
  finds the right declaration file at all. One tests what the types say;
  the other tests that users get them.
</p>

<h3>What types make unnecessary, and what still needs a test</h3>
<p>
  Types remove a whole family of tests, the ones that exist only to
  check that a caller passed the right kind of value. They remove none
  of the tests about what the code does with it. A rule that sorts most
  cases: if a mistake would show up as a value of the wrong <em>type</em>
  inside code the compiler checks, the compiler already catches it. If it
  shows up as a wrong <em>value</em> of the right type, or arrives from
  outside the program, you need a test.
</p>
<table>
  <tr><th>Usually no test needed</th><th>Still needs a run-time test</th></tr>
  <tr><td>"Throws if <code>id</code> is not a string" in internal code that only typed callers reach</td><td>Logic and arithmetic: <code>total</code> returns 15, not 14; a discount is applied once</td></tr>
  <tr><td>"Handles <code>null</code>" where <code>strictNullChecks</code> proves the value cannot be null</td><td>Values the type cannot express: sorted order, non-empty, an integer, a date in the future</td></tr>
  <tr><td>"Returns an object with these fields": the return type says so</td><td>Data from outside: request bodies, JSON, storage, environment. Test the parser that guards them</td></tr>
  <tr><td>"Every case of the union is handled": <code>assertNever</code> proves it</td><td>That each case gives the right answer, and the throw in the <code>default</code> branch</td></tr>
  <tr><td>Calling a method that does not exist on an object</td><td>Side effects and order: what was saved, sent or logged, and when</td></tr>
  <tr><td></td><td>Code behind <code>as</code>, <code>any</code>, <code>!</code> or <code>@ts-expect-error</code>: the compiler took your word there</td></tr>
  <tr><td></td><td>Public generic types of a library: a type-level test</td></tr>
</table>
<p>
  The last two rows are where typed code is most often wrong. Every cast
  is a place where the compiler stopped checking, so it is a place where
  a test has to start. And a public type that is wider than it should be,
  such as <code>any</code> leaking out of a generic helper, breaks no
  existing test; only a type-level test notices.
</p>
<p>
  There is also a cost on the other side. Types make tests cheaper to
  change, because renaming a field updates every builder and fake that
  uses it, and the compiler points at the ones it cannot update. That is
  the payoff of typed fakes and builders: the tests share the
  application's types, so they move with the code instead of quietly
  testing an older version of it.
</p>

<h3>Interview questions</h3>
<p>
  Testing questions in a TypeScript interview usually probe whether you
  know which tool checks what. These four come up most.
</p>

<h4>1. All our tests pass, but the build fails with type errors. How can that be?</h4>
<p>
  <b>Model answer.</b> "Most test runners do not type-check. Vitest
  transpiles through Vite, Jest with Babel or SWC strips types, and Node's
  test runner uses type stripping, all file by file and without the
  checker. Tests verify behaviour of a few runs; the compiler verifies
  types across the whole program. So the pipeline needs both: the test
  command, and <code>tsc --noEmit</code> or <code>tsc -b</code> over a
  config that includes the test files."
</p>
<p>
  <b>Follow-up: we use ts-jest, which does check. Are we covered?</b>
  "Partly. Default <code>ts-jest</code> checks each file it compiles, so
  a type error in a tested file fails that suite. It never sees files no
  test imports, it stops checking if <code>isolatedModules</code> is on,
  and it makes every run slower. I would still keep a separate
  <code>tsc</code> step in CI as the one place that decides whether the
  types are right."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "the tests would have caught a type error, because the code
  would crash". Often it does not crash: <code>0 + "10"</code> is
  <code>"010"</code>, a missing field is <code>undefined</code>, and an
  assertion such as <code>toBeTruthy</code> passes on both. Type errors
  and test failures overlap only by luck of the test data.
</div>

<h4>2. How do you mock a dependency in TypeScript without as any?</h4>
<p>
  <b>Model answer.</b> "For a single function I type the mock with the
  real function's type, <code>vi.fn&lt;UserRepo["findById"]&gt;()</code>
  or <code>jest.fn&lt;...&gt;()</code>, so its return values and
  parameters are checked. For a module I use
  <code>vi.mock(import("./db"), ...)</code> so the factory is typed
  against the real module. For objects I prefer a small in-memory fake
  that implements the interface, or I narrow the dependency with
  <code>Pick</code> so a complete fake is short. If I need a partial one,
  I use <code>satisfies Partial&lt;T&gt;</code> to catch typos and
  accept that missing methods fail at run time."
</p>
<p>
  <b>Follow-up: what is wrong with vi.mocked?</b> "Nothing, as long as
  you know it is a type assertion. It returns the same object and only
  changes its type to a mock type. If the module was not actually
  mocked, the call compiles and then throws because
  <code>mockReturnValue</code> does not exist. It is safe when the
  matching <code>vi.mock</code> is in the same file."
</p>

<h4>3. What is a type-level test, and how does it fail?</h4>
<p>
  <b>Model answer.</b> "It is an assertion about types, such as
  <code>expectTypeOf(fn).returns.toEqualTypeOf&lt;User&gt;()</code>, that
  makes the file fail to compile when it is false. I write them for
  generic helpers and public library types, where the run-time behaviour
  can be right while the types are wrong. They do nothing at run time,
  so they must be checked by <code>tsc</code>: in Vitest I put them in
  <code>.test-d.ts</code> files and run with <code>--typecheck</code>."
</p>
<p>
  <b>Follow-up: why @ts-expect-error and not @ts-ignore for negative
  tests?</b> "<code>@ts-expect-error</code> fails with TS2578 when the
  line below has no error, so it proves the bad call is rejected.
  <code>@ts-ignore</code> is silent either way, so the test can never
  fail. I keep the line minimal, because the directive accepts any error,
  including one I did not mean to test."
</p>

<h4>4. What does TypeScript make unnecessary to test?</h4>
<p>
  <b>Model answer.</b> "Tests whose only job is checking the kind of
  value a typed caller passes: wrong argument types, nulls that strict
  null checks rule out, missing fields in a returned object, unhandled
  union members. It removes none of the tests about values and
  behaviour: correct results, rules like sorted or positive, side
  effects, error paths, and anything that enters from outside, where the
  types are only a claim. I also test around every cast, because there
  the compiler took my word."
</p>
<p>
  <b>Follow-up: should a public function still check its argument
  types?</b> "If JavaScript callers or untyped data can reach it, yes,
  and then that check needs a test. A library's exported function is
  called by code I never compile, and an API handler receives JSON. Code
  that only my typed modules call does not need the check or the test."
</p>

<p><b>How to recognise a testing-typed-code question:</b></p>
<ul>
  <li>"Tests are green but CI is red" or the reverse: someone is running only one of the two checks.</li>
  <li><code>as any</code>, <code>as unknown as</code> or <code>Partial&lt;T&gt;</code> in a test file: ask how the fake keeps up with the interface.</li>
  <li><code>vi.fn()</code> or <code>jest.fn()</code> with no type argument and no implementation.</li>
  <li>A generic helper or a library's exported types with no tests of their own types.</li>
  <li>"Do we still need tests if we have types?"</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The runner strips my
  types and runs the tests; <code>tsc</code> checks the types and runs
  nothing. CI needs both. In the tests I type every mock with the real
  function's type, build data with typed builders instead of casts, make
  my case tables exhaustive with a mapped type, and put type-level tests
  in files the compiler actually checks."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why <code>vitest run</code> passes a file with a type error, and name the command that catches it.</li>
    <li>Say which Jest transforms check types and which only strip them, and one cost of checking in the runner.</li>
    <li>Type a mock with <code>vi.fn&lt;Repo["find"]&gt;()</code> and say what an untyped <code>vi.fn()</code> lets through.</li>
    <li>Say what <code>vi.mocked</code> does at run time, and when it lies.</li>
    <li>Rank four ways to build a fake by how they fail, and say why <code>Pick</code> on the dependency helps.</li>
    <li>Write a builder with <code>Partial&lt;T&gt;</code> overrides and name its two run-time traps.</li>
    <li>Make a test table that fails to compile when a union gains a member.</li>
    <li>Write a negative type test with <code>@ts-expect-error</code>, and say why <code>@ts-ignore</code> cannot do the job.</li>
    <li>Sort a list of proposed tests into "the types already prove it" and "needs a run-time test".</li>
  </ul>
</div>`,
};
