import type { Chapter } from "../types";

export const tsTsconfigRealProjects: Chapter = {
  id: "ts-tsconfig-real-projects",
  num: "I8",
  title: "Configuring tsconfig for real projects",
  short: "tsconfig in depth",
  levels: ["intermediate"],
  prerequisites: ["ts-setup-compiler", "ts-modules-declarations", "ts-classes"],
  practice: [
    "ex-tsconfig-program-files",
    "ex-tsconfig-paths-resolve",
    "ex-tsconfig-emit-layout",
    "ex-tsconfig-build-plan",
  ],
  ready: true,
  subtitle:
    "Which files get checked, under which assumptions, and where the output goes: the options that decide it, and how to prove what tsc did.",
  body: `<h3>What a tsconfig decides</h3>
<p>
  <a href="/typescript/ts-setup-compiler">Setup &amp; the compiler</a>
  introduced <code>tsconfig.json</code>: how <code>tsc</code> finds it,
  how <code>extends</code> layers one config on another, and the flags
  that <code>strict</code> switches on. That is enough for one folder of
  code. A real project adds a browser bundle, a Node server, tests,
  build scripts, sometimes a shared package, and each of those runs
  somewhere different. The config has to tell the checker the truth
  about each of them, or it checks the wrong things.
</p>
<p>
  Every option in a real config answers one of four questions:
</p>
<ol>
  <li><b>Which files are in the program?</b> <code>files</code>, <code>include</code>, <code>exclude</code>, <code>types</code>.</li>
  <li><b>What may the code assume about where it runs?</b> <code>target</code>, <code>lib</code>, <code>types</code> again.</li>
  <li><b>How strict is the checker?</b> The strict family, plus four useful checks that <code>strict</code> leaves off.</li>
  <li><b>Where does output go, and how are imports found?</b> <code>rootDir</code>, <code>outDir</code>, <code>paths</code>, and the <code>module</code> settings, which
  <a href="/typescript/ts-modules-declarations">Modules, namespaces &amp; declaration files</a> covers along with declaration output.</li>
</ol>
<p>
  The chapter takes the questions in order, then puts the answers
  together: one config per environment, project references to connect
  them, and starting configs for three kinds of project. Every compiler
  message quoted was produced by TypeScript 5.9. Defaults move between
  major releases, so write the options that matter explicitly.
</p>

<h3>Which files are in the program</h3>
<p>
  <code>tsc</code> never checks "a folder". It builds a
  <b>program</b>: a set of files that it parses and checks together, so
  that a type declared in one file is visible in another. Files get in
  four ways, and only the first is under the control of
  <code>include</code> and <code>exclude</code>:
</p>
<ol>
  <li><b>Root files.</b> Every path in <code>files</code>, plus every file an <code>include</code> pattern matches that no <code>exclude</code> pattern matches.</li>
  <li><b>Imports.</b> Any file that a program file imports, or names in a <code>/// &lt;reference path="..." /&gt;</code> comment, joins too, and so do its imports, all the way down.</li>
  <li><b>Type packages.</b> Every package under <code>node_modules/@types</code> joins automatically, unless <code>types</code> lists exactly which ones to load.</li>
  <li><b>Library files.</b> The built-in declarations for JavaScript and the DOM, chosen by <code>target</code> or <code>lib</code>.</li>
</ol>

<figure>
  <svg viewBox="0 0 680 400" class="dg" role="img" aria-label="Four routes into the program: files entries, include matches filtered by exclude, @types packages and lib files. Imports are followed from the program without consulting exclude.">
    <g class="rough">
      <rect class="box" x="20" y="20" width="220" height="56" rx="8" />
      <rect class="box" x="20" y="100" width="220" height="56" rx="8" />
      <rect class="box" x="20" y="180" width="220" height="56" rx="8" />
      <rect class="box" x="20" y="260" width="220" height="56" rx="8" />
      <rect class="boxy" x="275" y="100" width="150" height="56" rx="8" />
      <rect class="boxg" x="470" y="40" width="190" height="236" rx="10" />
      <rect class="boxr" x="300" y="326" width="360" height="56" rx="8" />
    </g>
    <text class="lbl" x="130" y="44" text-anchor="middle">files</text>
    <text class="sm" x="130" y="64" text-anchor="middle">exact paths; exclude never applies</text>
    <text class="lbl" x="130" y="124" text-anchor="middle">include</text>
    <text class="sm" x="130" y="144" text-anchor="middle">globs; "src" means src/**/*</text>
    <text class="lbl" x="130" y="204" text-anchor="middle">@types packages</text>
    <text class="sm" x="130" y="224" text-anchor="middle">all of them, unless types lists some</text>
    <text class="lbl" x="130" y="284" text-anchor="middle">lib files</text>
    <text class="sm" x="130" y="304" text-anchor="middle">from target, or from lib</text>
    <text class="lbl" x="350" y="124" text-anchor="middle">minus exclude</text>
    <text class="sm" x="350" y="144" text-anchor="middle">filters include only</text>
    <text class="lbl" x="565" y="140" text-anchor="middle">the program</text>
    <text class="sm" x="565" y="164" text-anchor="middle">parsed and checked</text>
    <text class="sm" x="565" y="182" text-anchor="middle">together</text>
    <text class="lbl" x="480" y="350" text-anchor="middle">imports and /// references</text>
    <text class="sm" x="480" y="370" text-anchor="middle">followed from every program file; exclude is not asked</text>
    <line class="ln" x1="240" y1="48" x2="466" y2="80" marker-end="url(#arrow)" />
    <line class="ln" x1="240" y1="128" x2="271" y2="128" marker-end="url(#arrow)" />
    <line class="ln" x1="425" y1="128" x2="466" y2="128" marker-end="url(#arrow)" />
    <line class="ln" x1="240" y1="208" x2="466" y2="208" marker-end="url(#arrow)" />
    <line class="ln" x1="240" y1="288" x2="466" y2="252" marker-end="url(#arrow)" />
    <line class="lnr dash" x1="520" y1="276" x2="520" y2="322" marker-end="url(#arrow)" />
    <line class="lng" x1="620" y1="326" x2="620" y2="280" marker-end="url(#arrow)" />
    <text class="sm" x="512" y="304" text-anchor="end">each import</text>
    <text class="sm" x="628" y="304">joins</text>
  </svg>
  <figcaption>Four routes into the program. exclude sits on one of them only, which is why an excluded file can still be checked: something imported it.</figcaption>
</figure>

<h4>The pattern rules</h4>
<p>
  <code>include</code> and <code>exclude</code> take glob patterns,
  relative to the config file's folder. <code>*</code> matches any run
  of characters except <code>/</code>, <code>?</code> matches one
  character except <code>/</code>, and <code>**/</code> matches any
  number of folders, including none. A pattern whose last part has no
  dot and no wildcard names a folder, so <code>"src"</code> means
  <code>"src/**/*"</code>. A wildcard only picks up files with a
  TypeScript extension (<code>.ts</code>, <code>.tsx</code>,
  <code>.mts</code>, <code>.cts</code>, and the <code>.d.ts</code>
  family), plus <code>.js</code> and <code>.jsx</code> when
  <code>allowJs</code> is on.
</p>
<p>
  Writing either key replaces its default. With no <code>files</code> and no <code>include</code>, include
  is <code>["**/*"]</code>; with <code>files</code> but no
  <code>include</code>, include is empty. With no <code>exclude</code>,
  exclude is <code>node_modules</code>, <code>bower_components</code>,
  <code>jspm_packages</code> and your <code>outDir</code>. Write your own
  <code>"exclude": ["scripts"]</code> and that list is gone: a stray
  <code>dist/old.ts</code> from an earlier experiment joins the program,
  as <code>tsc --listFilesOnly</code> shows. Wildcards still skip
  <code>node_modules</code>, but list <code>outDir</code> again whenever
  you write an exclude.
</p>

<h4>Dry run: why is each file in the program?</h4>
<p>
  Work out by hand which files the checker reads for this small Node
  service, then compare with <code>tsc</code>.
</p>
<pre><code>service/
  package.json            "type": "module"
  tsconfig.json           target es2022, module nodenext, outDir "dist",
                          include ["src"], exclude ["src/**/*.test.ts"]
  src/index.ts            imports ./routes/users.js and ../lib/slug.js
  src/routes/users.ts
  src/index.test.ts       imports ./routes/users.js, calls describe()
  lib/slug.ts
  scripts/seed.ts         imports ../src/routes/users.js
  dist/index.js           left over from an earlier build
  node_modules/@types/jest/index.d.ts</code></pre>
<table>
  <tr><th>Step</th><th>File</th><th>Rule that decides</th><th>In the program?</th></tr>
  <tr><td>1</td><td><code>lib.es2022.full.d.ts</code></td><td>No <code>lib</code> option, so the default library for <code>target</code> loads; "full" means it brings the DOM too</td><td>Yes, library</td></tr>
  <tr><td>2</td><td><code>src/index.ts</code></td><td>Matches <code>src/**/*</code>; no exclude pattern matches</td><td>Yes, root</td></tr>
  <tr><td>3</td><td><code>src/routes/users.ts</code></td><td>Matches include; it is also imported, so it has two reasons</td><td>Yes, root</td></tr>
  <tr><td>4</td><td><code>src/index.test.ts</code></td><td>Matches include, but <code>src/**/*.test.ts</code> excludes it, and no program file imports it</td><td>No</td></tr>
  <tr><td>5</td><td><code>lib/slug.ts</code></td><td>Outside every include pattern, but <code>src/index.ts</code> imports it</td><td>Yes, imported</td></tr>
  <tr><td>6</td><td><code>scripts/seed.ts</code></td><td>Not included. It imports a program file, but imports only pull files in the other direction</td><td>No</td></tr>
  <tr><td>7</td><td><code>dist/index.js</code></td><td>A <code>.js</code> file without <code>allowJs</code>, and inside <code>outDir</code> anyway</td><td>No</td></tr>
  <tr><td>8</td><td><code>@types/jest/index.d.ts</code></td><td>No <code>types</code> option, so every <code>@types</code> package loads</td><td>Yes, type package</td></tr>
</table>
<p>
  <code>npx tsc --explainFiles</code> prints the same verdicts, one file
  per entry with every reason under it (library files trimmed):
</p>
<pre><code>src/routes/users.ts
  Imported via "./routes/users.js" from file 'src/index.ts'
  Matched by include pattern 'src' in 'tsconfig.json'
lib/slug.ts
  Imported via "../lib/slug.js" from file 'src/index.ts'
src/index.ts
  Matched by include pattern 'src' in 'tsconfig.json'
node_modules/@types/jest/index.d.ts
  Entry point for implicit type library 'jest' with packageId '@types/jest/index.d.ts@29.5.0'</code></pre>
<p class="sub">
  It also adds a line such as "File is ECMAScript module because
  'package.json' has field "type" with value "module"" under each source
  file. Notice the order: a file is listed after the files it imports.
</p>
<p>
  Two rows hide bugs. Row 5 moves every output file, as the
  <code>rootDir</code> section shows. Row 8 makes Jest's globals visible
  in application code: a stray <code>describe("x", ...)</code> in
  <code>src/app.ts</code> compiles silently. Add
  <code>"types": []</code> and the same line fails with <code>error TS2593: Cannot find name 'describe'. Do you need to
  install type definitions for a test runner?</code>. An explicit
  <code>types</code> list never blocks an <code>import</code> of a
  package; it only stops packages loading on their own.
</p>

<h3>Asking tsc what it did</h3>
<p>
  Most config bugs are a gap between what you think the config says
  and what <code>tsc</code> resolved. Five flags print the resolved
  version (add <code>-p tsconfig.app.json</code> to read another
  config):
</p>
<table>
  <tr><th>Command</th><th>Prints</th><th>Use it when</th></tr>
  <tr><td><code>tsc --showConfig</code></td><td>The final options after every <code>extends</code>, including options implied by others, plus the computed file list</td><td>"Is strict really on?", "Which target won?"</td></tr>
  <tr><td><code>tsc --listFilesOnly</code></td><td>Every file in the program, then stops without checking</td><td>"Is this file checked at all?"</td></tr>
  <tr><td><code>tsc --listFiles</code></td><td>The same list, printed during a normal compile</td><td>Seeing the list next to the errors of a real run</td></tr>
  <tr><td><code>tsc --explainFiles</code></td><td>Each file with the reasons it joined</td><td>"Why is the test file in my build?"</td></tr>
  <tr><td><code>tsc --traceResolution</code></td><td>Every step of resolving every import</td><td>"Which file did <code>@/lib/date</code> resolve to?"</td></tr>
</table>
<p>
  <code>--showConfig</code> is the one to run first, because it shows
  options you never wrote. For a config that sets only
  <code>target</code>, <code>module</code>,
  <code>moduleResolution</code>, <code>strict</code>,
  <code>noEmit</code> and <code>skipLibCheck</code>, part of the output
  is:
</p>
<pre><code>"useDefineForClassFields": true,     <span class="c">// implied by target es2022, see below</span>
"resolveJsonModule": true,           <span class="c">// implied by moduleResolution bundler</span>
"noImplicitAny": true,               <span class="c">// strict, expanded flag by flag</span>
"strictNullChecks": true,
...
"files": ["./src/env.d.ts", "./src/main.ts"]</code></pre>
<p>
  Search the two long outputs rather than reading them: in a trace, the
  lines containing "successfully resolved" or "was not resolved" give
  each import's verdict.
</p>

<h3>target and lib: syntax out, APIs in</h3>
<p>
  These two options sound alike and do different jobs. <code>target</code>
  decides what <b>syntax</b> the emitted JavaScript may contain. Anything
  newer is rewritten. With <code>"target": "es2019"</code>, which
  predates <code>??</code>:
</p>
<pre><code><span class="c">// source</span>
return env.PORT ?? "3000";

<span class="c">// emitted for es2019</span>
var _a;
return (_a = env.PORT) !== null &amp;&amp; _a !== void 0 ? _a : "3000";</code></pre>
<p>
  <code>lib</code> decides which built-in <b>APIs</b> the checker
  believes exist: <code>Promise</code>, <code>Array.prototype.at</code>,
  <code>document</code>. It changes what is allowed, never what is
  emitted. <code>tsc</code> never adds a polyfill, so a missing
  <code>Object.groupBy</code> cannot be rewritten into older code; it
  either exists at runtime or the call throws. With
  <code>"lib": ["es2022"]</code>:
</p>
<pre><code>error TS2550: Property 'groupBy' does not exist on type 'ObjectConstructor'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2024' or later.
error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.</code></pre>
<p>
  When you leave <code>lib</code> out, it follows <code>target</code>,
  and the default includes the DOM. That is right for browser code and
  wrong for a server, where an accidental <code>document</code> or
  <code>window</code> should be a compile error, not a crash in
  production. The mismatch can also go the other way:
  <code>"target": "es2020", "lib": ["es2024"]</code> lets
  <code>Object.groupBy</code> through the checker and leaves it to
  crash on an engine that lacks it. The rules that follow:
</p>
<ul>
  <li>Set <code>target</code> to the oldest runtime you ship to, or to whatever your bundler targets, since it does the final rewriting.</li>
  <li>Set <code>lib</code> to the same ECMAScript level, plus <code>"dom"</code> and <code>"dom.iterable"</code> for browser code only.</li>
  <li>Raise <code>lib</code> above <code>target</code> only when you load a polyfill for the extra APIs.</li>
</ul>

<h4>target can change what your program does</h4>
<p>
  Rewriting syntax should not change behaviour, and mostly it does not.
  Class fields are the exception that bites. From
  <code>es2022</code> on, <code>useDefineForClassFields</code> defaults
  to true: every field declared in a class body is created on the
  instance with standard JavaScript semantics, even one with no
  initializer. Below <code>es2022</code>, such a field was a type
  annotation only and emitted nothing.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output. This box compiles with target es2022.</p>
  <pre><code>class Base {
  label: string;
  constructor() {
    this.label = "set by Base";
  }
}

class Child extends Base {
  label!: string;   <span class="c">// redeclared, no initializer</span>
}

console.log(new Child().label);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>set by Base</code></li>
    <li data-choice="b"><code>undefined</code></li>
    <li data-choice="c"><code>TypeError: Cannot redefine property: label</code></li>
    <li data-choice="d"><code>""</code></li>
  </ul>
  <div class="predict__why">
    <p>
      With define semantics, <code>Child</code>'s field is created right
      after <code>super()</code> returns, with the value
      <code>undefined</code>, on top of the value <code>Base</code>'s
      constructor just set. Compile the same file with
      <code>"target": "es2020"</code> and the field line emits nothing,
      so it prints <code>set by Base</code>. The checker warns at
      es2022: <code>error TS2612: Property 'label' will overwrite the
      base property in 'Base'. If this is intentional, add an
      initializer. Otherwise, add a 'declare' modifier or remove the
      redundant declaration.</code> Writing
      <code>declare label: string</code> narrows the type without
      creating a field.
    </p>
  </div>
</div>
<p>
  Bundlers that compile TypeScript themselves, such as Vite through
  esbuild, generally read this setting from <code>tsconfig.json</code>
  too, so raising <code>target</code> deserves a test run.
</p>

<h3>Checks beyond strict</h3>
<p>
  <code>strict</code> turns on rules that make the type system sound
  for code in general. A few valuable checks stay outside it, because
  they would flag large amounts of existing, working code. They are
  separate flags, and real configs add them:
</p>
<table>
  <tr><th>Flag</th><th>What it adds</th><th>What it costs</th></tr>
  <tr><td><code>noUncheckedIndexedAccess</code></td><td>Reading through an index signature or an array index gives <code>T | undefined</code></td><td>Checks or <code>!</code> in index-based loops</td></tr>
  <tr><td><code>exactOptionalPropertyTypes</code></td><td><code>retries?: number</code> means "may be missing", not "may hold undefined"</td><td>Writing <code>| undefined</code> where you mean it</td></tr>
  <tr><td><code>noImplicitOverride</code></td><td>A method that overrides a base method must say <code>override</code></td><td>Almost nothing</td></tr>
  <tr><td><code>noFallthroughCasesInSwitch</code></td><td>A <code>case</code> with code that runs into the next one is an error</td><td>Almost nothing</td></tr>
  <tr><td><code>noImplicitReturns</code></td><td>If a function returns a value on one path, every path must</td><td>Small</td></tr>
  <tr><td><code>noPropertyAccessFromIndexSignature</code></td><td>Keys from an index signature must be read with brackets, so <code>env.API_URL</code> looks different from a declared property</td><td>A style choice; noisy with many dictionaries</td></tr>
  <tr><td><code>noUnusedLocals</code>, <code>noUnusedParameters</code></td><td>Unused names are errors</td><td>Noisy while editing; many teams leave it to a linter</td></tr>
</table>

<h4>noUncheckedIndexedAccess</h4>
<p>
  <a href="/typescript/ts-basic-types">Basic types</a> met this flag on
  arrays. A <code>Record&lt;string, number&gt;</code> makes the same
  promise for every key, and the checker believes it, so any lookup that
  can miss is typed as if it cannot.
</p>
<div class="predict" data-answer="a" data-lang="ts">
  <p class="predict__ask">Predict the output. tsc with strict reports no errors for this code.</p>
  <pre><code>const stock: Record&lt;string, number&gt; = { apples: 4 };

function take(item: string, n: number): number {
  stock[item] -= n;
  return stock[item];
}

const queue: string[] = ["first"];

console.log(take("apples", 1));
console.log(take("pears", 1));
console.log(queue[1]?.toUpperCase() ?? "empty");</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>3</code>, <code>NaN</code>, <code>empty</code></li>
    <li data-choice="b"><code>3</code>, <code>-1</code>, <code>empty</code></li>
    <li data-choice="c"><code>3</code>, then a <code>TypeError</code></li>
    <li data-choice="d"><code>3</code>, <code>NaN</code>, then a <code>TypeError</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>stock["pears"]</code> is <code>undefined</code>, and
      <code>undefined - 1</code> is <code>NaN</code>, which the function
      returns as a "number". Nothing throws. The last line is safe only
      because it was written defensively: the type of
      <code>queue[1]</code> is plain <code>string</code>, so without the
      <code>?.</code> the checker would have allowed a crash.
    </p>
  </div>
</div>
<p>
  Turn the flag on and both lines in <code>take</code> are reported:
</p>
<pre><code>error TS2532: Object is possibly 'undefined'.
error TS2322: Type 'number | undefined' is not assignable to type 'number'.</code></pre>
<p>
  The cost is real: <code>names[i]</code> inside
  <code>for (let i = 0; i &lt; names.length; i++)</code> is also
  <code>string | undefined</code>, because the checker does not connect
  <code>i</code> to the length, and so is <code>first</code> in
  <code>const [first] = names</code>. Code written with
  <code>for...of</code> and <code>map</code> rarely notices the flag;
  index loops need a check or a <code>!</code>.
</p>

<h4>exactOptionalPropertyTypes</h4>
<p>
  <a href="/typescript/ts-interfaces-aliases">Interfaces &amp; type aliases</a>
  showed the flag with a spread over defaults. Without it,
  <code>email?: string</code> means "missing, or present holding
  <code>undefined</code>", and those two cases behave differently in
  more places than spreads:
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>interface Patch { name?: string; email?: string }

function toUpdate(patch: Patch): string {
  return Object.keys(patch).map((k) =&gt; k + " = ?").join(", ");
}

const fromForm: Patch = { name: "Ana", email: undefined };
const saved = { name: "Old", email: "ana@example.com" };

console.log(toUpdate(fromForm));
console.log(JSON.stringify(fromForm));
console.log({ ...saved, ...fromForm }.email);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>name = ?</code>, <code>{"name":"Ana"}</code>, <code>ana@example.com</code></li>
    <li data-choice="b"><code>name = ?, email = ?</code>, <code>{"name":"Ana"}</code>, <code>undefined</code></li>
    <li data-choice="c"><code>name = ?, email = ?</code>, <code>{"name":"Ana","email":null}</code>, <code>undefined</code></li>
    <li data-choice="d"><code>name = ?</code>, <code>{"name":"Ana","email":undefined}</code>, <code>ana@example.com</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The key is present, so <code>Object.keys</code> sees it and the
      update statement tries to write <code>email</code> too, wiping the
      saved address. The spread copies the <code>undefined</code> over
      the saved value for the same reason. <code>JSON.stringify</code>
      drops keys whose value is <code>undefined</code>, so a log line
      makes the object look harmless, which is why this bug survives
      debugging.
    </p>
  </div>
</div>
<p>
  With the flag on, the object literal is the error, which is the right
  place:
</p>
<pre><code>error TS2375: Type '{ name: string; email: undefined; }' is not assignable to type 'Patch' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties.
  Types of property 'email' are incompatible.
    Type 'undefined' is not assignable to type 'string'.</code></pre>
<p>
  If a property really may hold <code>undefined</code>, say so with
  <code>email?: string | undefined</code>. The flag is the most
  disruptive of the four to add late, because code that builds objects
  with <code>{ a: maybeValue }</code> is everywhere. Until it is on, the
  defensive fix is at runtime: drop the keys whose value is
  <code>undefined</code>.
</p>
<div class="try">
  <pre><code>function definedOnly(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) =&gt; value !== undefined)
  );
}

const fromForm = { name: "Ana", email: undefined };
console.log(Object.keys(fromForm).join(", "));
console.log(Object.keys(definedOnly(fromForm)).join(", "));
<span class="c">// Try email: null. Is null a missing value or a real one?</span></code></pre>
</div>

<h4>noImplicitOverride</h4>
<p>
  <a href="/typescript/ts-classes">Classes</a> explained the
  <code>override</code> keyword and this flag. In config terms: the
  keyword is always checked where written, and the flag makes it
  required:
</p>
<pre><code>class Store { save(): void {} load(): void {} }
class CachedStore extends Store {
  save(): void {}               <span class="c">// TS4114 with the flag</span>
  override flush(): void {}     <span class="c">// TS4113 always</span>
}

error TS4114: This member must have an 'override' modifier because it overrides a member in the base class 'Store'.
error TS4113: This member cannot have an 'override' modifier because it is not declared in the base class 'Store'.</code></pre>

<h4>noFallthroughCasesInSwitch</h4>
<p>
  A <code>case</code> without <code>break</code> runs straight into the
  next one. Occasionally that is intended; usually it is a forgotten
  line. The flag reports <code>error TS7029: Fallthrough case in
  switch.</code> for any case that has code and falls through. Empty
  cases that share a body, such as <code>case "a": case "b":</code>,
  are still fine.
</p>
<div class="try" data-lang="ts">
  <pre><code>function shippingDays(tier: "express" | "standard" | "economy"): number {
  let days = 0;
  switch (tier) {
    case "express":
      days = 1;
    case "standard":
      days = 3;
      break;
    case "economy":
      days = 7;
      break;
  }
  return days;
}

console.log(shippingDays("express"));   <span class="c">// express runs into standard</span>
console.log(shippingDays("economy"));
<span class="c">// Add a break after days = 1 and run it again.</span></code></pre>
</div>
<p>
  For a new project, turn on all four from the first commit. In an
  existing one, the last two are nearly free,
  <code>noUncheckedIndexedAccess</code> is worth a focused clean-up, and
  <code>exactOptionalPropertyTypes</code> is the one to weigh.
</p>

<h3>rootDir and outDir: where output lands</h3>
<p>
  <code>outDir</code> says where emitted files go, and the folder layout
  inside it mirrors the layout under <code>rootDir</code>. When you do
  not set <code>rootDir</code>, <code>tsc</code> computes it: the
  longest folder shared by every input file that produces output
  (declaration files do not count). Go back to the dry run. Before
  <code>lib/slug.ts</code> joined, every input was under
  <code>src</code>, so <code>src/index.ts</code> became
  <code>dist/index.js</code>. The moment <code>src/index.ts</code>
  imported <code>../lib/slug.js</code>, the shared folder became the
  project folder itself, and the next build wrote:
</p>
<pre><code>dist/index.js              <span class="c">// the OLD file, still there</span>
dist/lib/slug.js
dist/src/index.js          <span class="c">// the new entry point</span>
dist/src/routes/users.js</code></pre>
<p>
  The build succeeded, <code>node dist/index.js</code> still started,
  and it ran yesterday's code. Nothing in the output said a layout had
  moved.
</p>
<p>
  Setting <code>"rootDir": "src"</code> turns that silent shift into an
  error at the import that caused it:
</p>
<pre><code>src/index.ts(1,22): error TS6059: File '/service/lib/slug.ts' is not under 'rootDir' '/service/src'. 'rootDir' is expected to contain all source files.</code></pre>
<p>
  So set <code>rootDir</code> whenever you set <code>outDir</code>. Then
  decide what the error means: move the file under <code>src</code>, or
  make <code>lib</code> its own project and reference it (later in this
  chapter). Two more output surprises follow from the program rules
  rather than from <code>rootDir</code>: a test file that slips into the
  program is emitted into <code>dist</code> like any other file, and
  with <code>allowJs</code> and no <code>outDir</code>,
  <code>tsc</code> refuses with <code>error TS5055: Cannot write file
  'src/x.js' because it would overwrite input file.</code> Declaration
  files land beside the JavaScript in <code>outDir</code> unless
  <code>declarationDir</code> says otherwise; what goes into them is in
  <a href="/typescript/ts-modules-declarations">Modules, namespaces &amp; declaration files</a>.
</p>

<h3>paths and baseUrl: aliases the checker understands</h3>
<p>
  Deep relative imports such as
  <code>"../../../lib/date"</code> break whenever a file moves.
  <code>paths</code> lets a project write
  <code>"@/lib/date"</code> instead:
</p>
<pre><code>"compilerOptions": {
  "paths": {
    "@/*": ["./src/*"],
    "@/ui/*": ["./src/components/ui/*"],
    "config": ["./src/config/index.ts"]
  }
}</code></pre>
<p>
  Targets are relative to the config file that declares them. The
  checker picks a key in a fixed way. An exact key such as
  <code>config</code> wins outright. Otherwise, among keys with a
  <code>*</code>, the one with the longest text before the star wins,
  whatever order the keys are written in, so <code>@/ui/button</code>
  goes to <code>src/components/ui/button.ts</code>, not
  <code>src/ui/button.ts</code>. The text the star matched is put into
  each target in turn, and the first target that leads to a file wins.
  If none does, the checker does not fall back to a shorter key: the
  import fails with <code>TS2307: Cannot find module '@/ui/card'</code>,
  even when <code>src/ui/card.ts</code> exists.
</p>
<p>
  <code>baseUrl</code>, the older companion, does more than people
  expect: every non-relative import also resolves from that folder. With <code>"baseUrl": "src"</code>, an
  <code>import { EventEmitter } from "events"</code> resolves to
  <code>src/events.ts</code> if that file exists, shadowing the Node
  module of the same name. <code>paths</code> no longer needs it, newer
  TypeScript releases steer projects away from it, and new configs
  should leave it out.
</p>

<h4>The checker resolves aliases; nothing rewrites them</h4>
<p>
  This is the part that catches everyone once. <code>paths</code>
  changes what the checker believes. It does not change the emitted
  code:
</p>
<pre><code><span class="c">// dist/main.js, emitted by tsc</span>
import { slug } from "@/lib/slug.js";

$ node dist/main.js
Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@/lib' imported from /service/dist/main.js</code></pre>
<p>
  The editor and <code>tsc</code> are happy, and the program cannot
  start. Every tool that runs or bundles the code needs the same
  mapping in its own configuration:
</p>
<table>
  <tr><th>What runs the code</th><th>Where the alias must also be declared</th></tr>
  <tr><td>Vite (and Vitest, which reuses Vite's config)</td><td><code>resolve.alias</code> in the Vite config, or a plugin that reads <code>paths</code> from tsconfig</td></tr>
  <tr><td>Node running <code>tsc</code>'s output</td><td>Node does not read tsconfig. Use package.json <code>"imports"</code> instead of <code>paths</code></td></tr>
  <tr><td><code>tsx</code> in development</td><td>Reads <code>paths</code> itself</td></tr>
  <tr><td>Jest</td><td><code>moduleNameMapper</code> in the Jest config</td></tr>
</table>
<p>
  For Node, the cleanest answer is to have one mapping that both sides
  read. Node's subpath imports are declared in
  <code>package.json</code>, must start with <code>#</code>, and are
  understood by the checker under <code>"module": "nodenext"</code> or
  <code>"moduleResolution": "bundler"</code>:
</p>
<pre><code><span class="c">// package.json</span>
{
  "type": "module",
  "imports": { "#lib/*": "./dist/lib/*" }
}

<span class="c">// src/main.ts</span>
import { slug } from "#lib/slug.js";</code></pre>
<p>
  At runtime, Node maps <code>#lib/slug.js</code> to
  <code>dist/lib/slug.js</code>. The checker sees that the target is
  inside <code>outDir</code> and, using <code>rootDir</code>, maps it back to
  <code>src/lib/slug.ts</code> (<code>--traceResolution</code> shows
  "successfully resolved to '.../src/lib/slug.ts'"). No
  <code>paths</code> at all, and nothing to keep in sync.
</p>

<h3>skipLibCheck: what you skip</h3>
<p>
  <code>skipLibCheck</code> skips type-checking every declaration file
  in the program. The name suggests "libraries", but the rule is the
  file extension: your own <code>.d.ts</code> files are skipped too.
  Your <code>.ts</code> code is still checked <em>against</em> those
  declarations; only the declarations themselves go unexamined.
</p>
<p>
  The case for it is strong. Large <code>@types</code> packages take
  real time to check, and two packages can ship declarations that
  disagree in ways you cannot fix. Most starter templates turn it on.
</p>
<p>
  The cost is easy to miss. This hand-written declaration has a typo:
</p>
<pre><code><span class="c">// src/env.d.ts</span>
interface AppConfig {
  apiUrl: strng;
}
declare const APP_CONFIG: AppConfig;</code></pre>
<p>
  Without <code>skipLibCheck</code>, <code>tsc</code> reports
  <code>TS2552: Cannot find name 'strng'. Did you mean 'string'?</code>.
  With it, there is no error anywhere, and because the type could not be
  resolved, <code>apiUrl</code> quietly behaves as <code>any</code>:
  <code>APP_CONFIG.apiUrl.nope()</code> compiles. Keep hand-written
  declarations few, or put the <code>declare</code> statements in a
  <code>.ts</code> file, which is checked. A library that ships
  declarations has the most to lose, so the library config below leaves
  the flag off.
</p>

<h3>isolatedModules: rules for per-file compilers</h3>
<p>
  The setup chapter showed why tools such as esbuild, swc, Babel, Vite
  and Node's type stripping compile one file at a time and never look at
  types. <code>isolatedModules</code> makes the checker report every
  construct such a tool cannot compile correctly. There are two you will
  meet.
</p>
<p>
  <b>Re-exporting a type.</b> <code>export { Point } from
  "./point"</code> must be deleted if <code>Point</code> is an
  interface and kept if it is a value, and only
  <code>point.ts</code> knows which. A per-file compiler keeps the line.
  Run its output and the module fails to load:
</p>
<pre><code><span class="c">// reexp.ts, compiled alone with ts.transpileModule</span>
export { Point } from "./point.mjs";

SyntaxError: The requested module './point.mjs' does not provide an export named 'Point'</code></pre>
<p>
  With the flag on, <code>tsc</code> reports it in the source instead:
  <code>error TS1205: Re-exporting a type when 'isolatedModules' is
  enabled requires using 'export type'.</code>
</p>
<p>
  <b>Ambient const enums.</b> A <code>declare const enum</code> in a
  <code>.d.ts</code> file has no JavaScript object behind it; the full
  compiler replaces each use with the number. A per-file compiler cannot
  see the declaration, so <code>tsc</code> reports <code>error TS2748:
  Cannot access ambient const enums when 'isolatedModules' is
  enabled.</code>
</p>
<p>
  <code>verbatimModuleSyntax</code>, which the
  <a href="/typescript/ts-modules-declarations">modules chapter</a>
  covers in depth, implies <code>isolatedModules</code> (<code>--showConfig</code> lists
  <code>"isolatedModules": true</code> when only the former is set), and
  adds the stricter rule that type-only imports must say
  <code>type</code>. Turn one of them on whenever anything other than
  <code>tsc</code> produces your JavaScript, which in a modern project
  is almost always.
</p>

<h3>One config per job: app, tests, scripts</h3>
<p>
  A program has one set of assumptions: one <code>lib</code>, one list
  of global types. A web project has code for at least three
  environments. Browser code may use <code>document</code> and must not
  use <code>process</code>. Tests use the test runner's globals.
  <code>vite.config.ts</code> and build scripts run in Node and must not
  touch the DOM. With one config every file sees every global, and the
  checker passes code that will crash where it runs.
</p>
<p>
  The fix is one config per environment, sharing a base through
  <code>extends</code>:
</p>
<pre><code>tsconfig.json           { "files": [], "references": [app, test, node] }
tsconfig.base.json      strict and the extra checks, target, skipLibCheck
tsconfig.app.json       extends base; include ["src"]; exclude tests;
                        lib with "dom"; types ["vite/client"]
tsconfig.test.json      extends base; include ["src/**/*.test.ts"];
                        lib with "dom"; types ["vitest/globals"]
tsconfig.node.json      extends base; include ["vite.config.ts", "scripts"];
                        lib without "dom"; types ["node"]</code></pre>
<p>
  The root <code>tsconfig.json</code> is a <b>solution</b> file:
  <code>"files": []</code> means it owns no code itself, and its
  <code>references</code> list the real projects. <code>tsc -b</code> at
  the root checks every project in turn, which is the command for CI.
  The editor's language service follows the same references and checks
  each open file with the project that includes it, so a test file gets
  test globals and <code>vite.config.ts</code> gets Node.
</p>
<p>
  Each config sets <code>types</code> explicitly, or the automatic
  <code>@types</code> loading from the dry run gives every project every
  package's globals. The test program also pulls application files in
  through imports, so they are checked twice, under both sets of
  assumptions. That is correct and costs some time; the <a href="/typescript/ts-build-performance">Type-checking performance</a>
  chapter covers when that time matters. A library adds one more
  variant, often called <code>tsconfig.build.json</code>: it extends the
  main config, excludes tests, and is the only one that emits.
</p>

<h3>Project references, composite and incremental</h3>
<p>
  The solution file above uses <code>references</code> only to list
  projects. References do more when one project's code imports
  another's. Take a <code>server</code> project that imports from a
  <code>shared</code> project:
</p>
<pre><code><span class="c">// server/tsconfig.json</span>
{
  "compilerOptions": { "rootDir": "src", "outDir": "dist", "...": "..." },
  "include": ["src"],
  "references": [{ "path": "../shared" }]
}

<span class="c">// shared/tsconfig.json</span>
{
  "compilerOptions": { "composite": true, "rootDir": "src", "outDir": "dist" },
  "include": ["src"]
}</code></pre>
<p>
  The reference changes how <code>server</code> sees
  <code>shared</code>'s code. When <code>server/src/main.ts</code>
  imports <code>../../shared/src/money.js</code>, the checker does not
  read <code>shared</code>'s source. It reads the declaration file
  <code>shared</code> emitted, and <code>--explainFiles</code> says so:
</p>
<pre><code>shared/dist/money.d.ts
  Imported via "../../shared/src/money.js" from file 'server/src/main.ts'
  File is output of project reference source 'shared/src/money.ts'</code></pre>
<p>
  Declaration files are cheap to check, so the same source is not
  re-checked in every project that uses it. In return,
  <code>shared</code> must be built before <code>server</code> can be
  checked. Run plain
  <code>tsc -p server</code> before that and you get <code>error TS6305:
  Output file '.../shared/dist/money.d.ts' has not been built from
  source file '.../shared/src/money.ts'.</code>
</p>

<figure>
  <svg viewBox="0 0 680 320" class="dg" role="img" aria-label="A solution tsconfig references web and server. Both reference shared, which is composite. tsc -b builds shared first, then web, then server, writing a tsbuildinfo file for each.">
    <g class="rough">
      <rect class="boxy" x="230" y="20" width="220" height="56" rx="8" />
      <rect class="box" x="60" y="130" width="220" height="56" rx="8" />
      <rect class="box" x="400" y="130" width="220" height="56" rx="8" />
      <rect class="boxg" x="230" y="240" width="220" height="60" rx="8" />
    </g>
    <text class="lbl" x="340" y="44" text-anchor="middle">tsconfig.json</text>
    <text class="sm" x="340" y="64" text-anchor="middle">"files": [], references only</text>
    <text class="lbl" x="170" y="154" text-anchor="middle">web</text>
    <text class="sm" x="170" y="174" text-anchor="middle">built 2nd</text>
    <text class="lbl" x="510" y="154" text-anchor="middle">server</text>
    <text class="sm" x="510" y="174" text-anchor="middle">built 3rd</text>
    <text class="lbl" x="340" y="264" text-anchor="middle">shared (composite)</text>
    <text class="sm" x="340" y="284" text-anchor="middle">built 1st: .js, .d.ts, .tsbuildinfo</text>
    <line class="ln" x1="300" y1="76" x2="200" y2="126" marker-end="url(#arrow)" />
    <line class="ln" x1="380" y1="76" x2="480" y2="126" marker-end="url(#arrow)" />
    <line class="lng" x1="200" y1="186" x2="290" y2="236" marker-end="url(#arrow)" />
    <line class="lng" x1="480" y1="186" x2="390" y2="236" marker-end="url(#arrow)" />
    <text class="sm" x="160" y="222">reads shared's .d.ts</text>
    <text class="sm" x="430" y="222">reads shared's .d.ts</text>
  </svg>
  <figcaption>Arrows point from a project to the projects it references. tsc -b builds every referenced project before the projects that depend on it, and skips any whose .tsbuildinfo shows nothing changed.</figcaption>
</figure>

<h4>What composite promises</h4>
<p>
  A project that other projects' code references must set
  <code>"composite": true</code>; without it,
  <code>tsc -b server</code> stops with <code>error TS6306: Referenced
  project '.../shared' must have setting "composite": true.</code>
  (A solution file is the exception: with no code of its own, it can
  list non-composite projects, which is why the Vite layout works.)
  <code>composite</code> promises that the project can be built alone
  and consumed through its declarations, and switches on what that
  needs:
</p>
<ul>
  <li><code>declaration</code> and <code>incremental</code> become true; <code>--showConfig</code> lists both.</li>
  <li><code>rootDir</code> defaults to the config's folder instead of being computed from the files.</li>
  <li>Every file in the program must be matched by <code>include</code> or <code>files</code>. A file pulled in only by an import is an error: <code>TS6307: File '.../shared/extra/e.ts' is not listed within the file list of project '.../shared/tsconfig.json'. Projects must list all files or use an 'include' pattern.</code> The import route from the first figure is closed.</li>
</ul>

<h4>tsc -b and .tsbuildinfo</h4>
<p>
  <code>tsc -b</code> (build mode) walks the references depth first,
  builds each project after the ones it references, and records the
  result in a <code>.tsbuildinfo</code> file next to the config or at
  <code>tsBuildInfoFile</code>. On the next run it compares timestamps
  and recorded state and skips projects that are up to date.
  <code>--verbose</code> prints the reasoning:
</p>
<pre><code>Project 'shared/tsconfig.json' is out of date because output 'shared/tsconfig.tsbuildinfo' is older than input 'shared/src/money.ts'
Building project '/repo/shared/tsconfig.json'...
Project 'server/tsconfig.json' is out of date because output 'server/tsconfig.tsbuildinfo' is older than input 'shared'
Building project '/repo/server/tsconfig.json'...</code></pre>
<p>
  References may not form a cycle; <code>tsc -b</code> reports
  <code>TS6202: Project references may not form a circular graph.</code>
  <code>incremental</code> on its own gives a single project the same
  <code>.tsbuildinfo</code>, so the next run redoes only what changed;
  measuring the savings is the
  <a href="/typescript/ts-build-performance">Type-checking performance</a>
  chapter's subject. Wiring references across packages, with workspace
  package names instead of relative paths, belongs to
  <a href="/typescript/ts-monorepo-setups">Monorepo &amp; multi-package setups</a>.
</p>

<h3>Starting configs for three kinds of project</h3>
<p>
  Each config below compiles cleanly with TypeScript 5.9. Read them
  rather than paste them: every line answers one of the four questions.
</p>

<h4>A Vite app (browser code)</h4>
<pre><code><span class="c">// tsconfig.app.json, listed in a solution tsconfig.json</span>
{
  "compilerOptions": {
    "target": "es2022",
    "lib": ["es2022", "dom", "dom.iterable"],   <span class="c">// browser code: the DOM is real</span>
    "module": "esnext",
    "moduleResolution": "bundler",             <span class="c">// resolve like Vite does</span>
    "jsx": "react-jsx",
    "types": ["vite/client"],                  <span class="c">// import.meta.env, imports of .svg and .css</span>
    "noEmit": true,                            <span class="c">// Vite builds; tsc only checks</span>
    "verbatimModuleSyntax": true,              <span class="c">// implies isolatedModules</span>
    "allowImportingTsExtensions": true,
    "skipLibCheck": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noFallthroughCasesInSwitch": true,
    "paths": { "@/*": ["./src/*"] }            <span class="c">// mirror it in resolve.alias</span>
  },
  "include": ["src"],
  "exclude": ["src/**/*.test.ts", "src/**/*.test.tsx"]
}</code></pre>
<p>
  Vite only strips types, so the build script is usually
  <code>tsc -b &amp;&amp; vite build</code>: check everything, then
  bundle. <code>allowImportingTsExtensions</code> is allowed only
  because nothing is emitted.
</p>

<h4>A Node service</h4>
<pre><code>{
  "compilerOptions": {
    "target": "es2023",                <span class="c">// the oldest Node you deploy fully supports this</span>
    "lib": ["es2023"],                 <span class="c">// no DOM: document is an error here</span>
    "module": "nodenext",
    "types": ["node"],
    "rootDir": "src",
    "outDir": "dist",
    "sourceMap": true,                 <span class="c">// stack traces point at .ts lines</span>
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "exclude": ["src/**/*.test.ts"]
}</code></pre>
<p>
  This one emits, so <code>rootDir</code> is set and tests are
  excluded. Aliases, if any, go in package.json <code>"imports"</code>.
  With <code>"type": "module"</code> in package.json, imports name the
  emitted file, <code>"./db.js"</code>.
</p>

<h4>A library</h4>
<pre><code>{
  "compilerOptions": {
    "target": "es2022",
    "lib": ["es2022"],                 <span class="c">// add "dom" only if the library touches it</span>
    "module": "nodenext",
    "types": [],
    "rootDir": "src",
    "outDir": "dist",
    "declaration": true,               <span class="c">// users need the .d.ts files</span>
    "declarationMap": true,            <span class="c">// "go to definition" lands in your .ts</span>
    "sourceMap": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": false,             <span class="c">// your declarations ship; check them</span>
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "exclude": ["src/**/*.test.ts"]
}</code></pre>
<p>
  A library's settings leak into its users' builds through its
  declarations, so it keeps <code>lib</code> minimal and loads no
  <code>@types</code> globals by accident. What goes into the
  declaration files, and options such as
  <code>isolatedDeclarations</code>, are in
  <a href="/typescript/ts-modules-declarations">Modules, namespaces &amp; declaration files</a>;
  the package.json <code>exports</code> field that points users at
  <code>dist</code> is in the JavaScript
  <a href="/notes/modules-tooling">Modules &amp; tooling</a> chapter.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Trusting exclude to keep a file out.</b> It only filters <code>include</code>. An import, or a <code>files</code> entry, brings the file back.</li>
  <li><b>Writing an exclude and losing the defaults.</b> Your list replaces <code>outDir</code> and the rest; list <code>outDir</code> again.</li>
  <li><b>Leaving <code>types</code> unset.</b> Every <code>@types</code> package loads, so test globals and Node globals appear in browser code.</li>
  <li><b>Letting <code>lib</code> default.</b> Server code gets the DOM; <code>lib</code> above <code>target</code> lets missing APIs through.</li>
  <li><b>Raising <code>target</code> as if it were cosmetic.</b> At es2022, class fields change meaning.</li>
  <li><b><code>outDir</code> without <code>rootDir</code>.</b> One import from outside <code>src</code> silently moves every output file.</li>
  <li><b>Expecting <code>paths</code> to work at runtime.</b> Nothing rewrites the import; the runner or bundler needs the same mapping.</li>
  <li><b><code>baseUrl</code> left in a config.</b> Bare imports can resolve to your own files, shadowing packages.</li>
  <li><b><code>skipLibCheck</code> and hand-written <code>.d.ts</code> files.</b> A typo there turns a type into <code>any</code> without an error.</li>
  <li><b>One config for every environment.</b> The checker approves code against globals that do not exist where it runs.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. The editor and tsc accept an "@/lib/date" import, but the built app fails with "Cannot find package". Why?</h4>
<p>
  <b>Model answer.</b> "<code>paths</code> only tells the checker how to
  resolve the alias. <code>tsc</code> emits the import exactly as
  written, so Node or the bundler looks for a package called
  <code>@/lib</code>. Every runtime tool needs the same mapping:
  <code>resolve.alias</code> for Vite, <code>moduleNameMapper</code> for
  Jest. For Node I would replace <code>paths</code> with package.json
  <code>imports</code>, which both Node and the checker read."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "tsc rewrites the paths when it compiles". It does not rewrite
  aliases at all. A candidate who believes it also expects
  <code>paths</code> to work in <code>node dist/main.js</code>, which is
  exactly the bug in the question.
</div>
<p>
  <b>Follow-up: why prefer package.json imports for Node?</b> "One
  mapping instead of two. Node resolves <code>#lib/*</code> natively,
  and with <code>nodenext</code> or <code>bundler</code> resolution the
  checker reads the same field, even mapping a target in
  <code>dist</code> back to the source in <code>src</code>. With
  <code>paths</code> I would keep tsconfig, bundler and test runner in
  sync by hand."
</p>

<h4>2. A test file ends up in dist even though tsconfig excludes it. How do you find out why?</h4>
<p>
  <b>Model answer.</b> "<code>exclude</code> only filters what
  <code>include</code> matched. A file still joins if it is in
  <code>files</code> or if a program file imports it. I would run
  <code>tsc --explainFiles</code> and read the reasons under that file,
  which name the importer. Then I fix the import, or give the build a
  config that cannot reach the tests."
</p>
<p>
  <b>Follow-up: and if the reason is "Matched by include pattern"?</b>
  "Then the exclude pattern does not match the path I think it does.
  Usually it is relative to a different folder, since patterns are
  relative to the config that declares them, or a child config's
  <code>exclude</code> replaced the base's list.
  <code>tsc --showConfig</code> prints the final lists and settles it."
</p>

<h4>3. Should a project turn on skipLibCheck?</h4>
<p>
  <b>Model answer.</b> "For most applications, yes. It skips checking
  declaration files, which saves time and shields the build from
  conflicts inside third-party types I cannot fix. But it skips my own
  <code>.d.ts</code> files too, where an error silently becomes
  <code>any</code>. I keep hand-written declarations minimal, and for a
  library that publishes declarations I leave it off."
</p>
<p>
  <b>Follow-up: two @types packages conflict. What else can you
  do?</b> "Find out why both are in the program.
  <code>--explainFiles</code> often shows an <code>@types</code> package
  loaded automatically that this project never needed, and an explicit
  <code>types</code> list removes it. Otherwise align their versions;
  <code>skipLibCheck</code> hides the conflict instead of fixing it."
</p>

<h4>4. When would you use project references, and what does composite require?</h4>
<p>
  <b>Model answer.</b> "When parts of a codebase run in different
  environments, such as app, tests and Node scripts, or when a shared
  package is used by several others. Each part gets its own config, and
  <code>tsc -b</code> builds them in dependency order, skipping
  up-to-date ones through <code>.tsbuildinfo</code>. A referenced
  project must be <code>composite</code>: declarations and incremental
  builds on, and every file matched by <code>include</code> or
  <code>files</code>."
</p>
<p>
  <b>Follow-up: why must a composite project list all its files?</b>
  "So that build tools can tell from the config alone which files the
  project owns, and so whether its outputs are up to date. A file that
  arrives only through someone's import is not a declared input, and
  the project's declarations would depend on who imported what."
</p>

<p><b>How to recognise a tsconfig question in the wild:</b></p>
<ul>
  <li>"Works in the editor, fails at runtime" with an alias in the import.</li>
  <li><code>describe</code>, <code>process</code> or <code>document</code> type-checks where it does not exist: missing <code>types</code> or <code>lib</code> limits.</li>
  <li>Output suddenly under <code>dist/src/</code>, or a stale entry point keeps running: <code>rootDir</code> was computed.</li>
  <li>An excluded file still checked or emitted: something imports it.</li>
  <li><code>NaN</code> or <code>undefined</code> after a lookup or a spread that the types said was safe.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "A tsconfig answers four
  questions: which files are in the program, what the code may assume
  about its runtime, how strict the checker is, and where output goes.
  I prove the answers with <code>--showConfig</code> and
  <code>--explainFiles</code> rather than reading the JSON. I give each
  environment its own config with explicit <code>lib</code> and
  <code>types</code>, set <code>rootDir</code> with
  <code>outDir</code>, and remember that <code>paths</code> only
  teaches the checker, never the runtime."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the four routes into the program, and say which one <code>exclude</code> affects.</li>
    <li>Expand <code>"include": ["src"]</code>, and say what writing your own <code>exclude</code> removes.</li>
    <li>Explain the difference between <code>target</code> and <code>lib</code>, and why a server config should not load the DOM.</li>
    <li>Show how raising <code>target</code> to es2022 can change a class's behaviour.</li>
    <li>Say what <code>noUncheckedIndexedAccess</code> and <code>exactOptionalPropertyTypes</code> each catch, with a runtime example.</li>
    <li>Predict the <code>dist</code> layout when one file outside <code>src</code> joins the program, with and without <code>rootDir</code>.</li>
    <li>Resolve an import through <code>paths</code> by the longest-prefix rule, and list what must also know the alias at runtime.</li>
    <li>Weigh <code>skipLibCheck</code>, including what it does to your own <code>.d.ts</code> files.</li>
    <li>Lay out app, test and Node configs under a solution file, and say what <code>composite</code> and <code>tsc -b</code> add.</li>
  </ul>
</div>`,
};
