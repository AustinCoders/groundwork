import type { Chapter } from "../types";

export const tsSetupCompiler: Chapter = {
  id: "ts-setup-compiler",
  num: "B1",
  title: "Setup & the compiler",
  short: "Setup & compiler",
  levels: ["beginner"],
  prerequisites: ["modules-tooling"],
  practice: ["ex-tsconfig-extends", "ex-strip-annotations", "ex-ts-diagnostics", "ex-strict-flags"],
  ready: true,
  subtitle: "A type checker and a type eraser sharing one command, and how to make them work for you.",
  body: `<h3>Two programs in one command</h3>
<p>
  You know JavaScript's most common runtime failure: a value has a
  different shape than the code assumed. A function expecting a number
  gets the string <code>"8080"</code>; a lookup that can miss returns
  <code>undefined</code> and the next line reads a property of it. The
  program runs until the bad value arrives, then throws or quietly
  computes the wrong thing.
</p>
<p>
  TypeScript lets you write down what shape each value should have, and
  checks those promises <em>before the program runs</em>, by reading the
  source. That needs new syntax, which browsers and Node do not
  understand, so a second job follows: turn the file back into plain
  JavaScript.
</p>
<pre><code><span class="c">// greet.ts: JavaScript plus annotations after a colon</span>
function area(r: number): number {
  return Math.PI * r * r;
}

interface User {
  name: string;
  age: number;
}

const u: User = { name: "ana", age: 31 };
console.log(area(2).toFixed(2), u.name);</code></pre>
<p>
  The words after each colon are <b>type annotations</b>: "the parameter
  <code>r</code> is a number", "this function returns a number". An
  <code>interface</code> names a shape so it can be reused. Neither of
  them does anything at runtime. They exist only for the checker.
</p>
<p>
  So the <code>tsc</code> command, the TypeScript compiler, is really two
  programs sharing one front end. Both start by <b>parsing</b> the file
  into a syntax tree. Then:
</p>
<ul>
  <li>
    The <b>checker</b> walks the tree, works out the type of every
    expression, and reports every place where a value cannot be what the
    code says it is. Its output is a list of <b>diagnostics</b>: error
    messages with a file, a position and a code.
  </li>
  <li>
    The <b>emitter</b> walks the same tree and prints JavaScript: the
    annotations and interfaces are deleted, and newer syntax can be
    rewritten for older engines if you ask for that. Its output is
    <code>.js</code> files.
  </li>
</ul>
<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="A .ts file is parsed once; the syntax tree feeds a checker that produces errors and, separately, an emitter that produces JavaScript with the types removed">
    <g class="rough">
      <rect class="box" x="20" y="126" width="110" height="48" rx="8" />
      <rect class="box" x="175" y="126" width="130" height="48" rx="8" />
      <rect class="boxy" x="370" y="40" width="150" height="48" rx="8" />
      <rect class="boxy" x="370" y="212" width="150" height="48" rx="8" />
      <rect class="boxr" x="555" y="40" width="110" height="48" rx="8" />
      <rect class="boxg" x="555" y="212" width="110" height="48" rx="8" />
    </g>
    <line class="ln" x1="130" y1="150" x2="171" y2="150" marker-end="url(#arrow)" />
    <line class="ln" x1="305" y1="140" x2="366" y2="70" marker-end="url(#arrow)" />
    <line class="ln" x1="305" y1="160" x2="366" y2="230" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="64" x2="551" y2="64" marker-end="url(#arrow)" />
    <line class="ln" x1="520" y1="236" x2="551" y2="236" marker-end="url(#arrow)" />
    <text class="lbl" x="75" y="155" text-anchor="middle" style="font-size:15px">greet.ts</text>
    <text class="lbl" x="240" y="155" text-anchor="middle" style="font-size:15px">parse</text>
    <text class="lbl" x="445" y="69" text-anchor="middle" style="font-size:15px">checker</text>
    <text class="lbl" x="445" y="241" text-anchor="middle" style="font-size:15px">emitter</text>
    <text class="lbl" x="610" y="69" text-anchor="middle" style="font-size:15px">errors</text>
    <text class="lbl" x="610" y="241" text-anchor="middle" style="font-size:15px">greet.js</text>
    <text class="sm" x="240" y="196" text-anchor="middle">one syntax tree</text>
    <text class="sm" x="455" y="140">no arrow here:</text>
    <text class="sm" x="455" y="158">emit does not wait</text>
    <text class="sm" x="455" y="176">for the checker</text>
    <text class="sm" x="445" y="284" text-anchor="middle">types deleted, syntax lowered to the target</text>
    <text class="sm" x="610" y="112" text-anchor="middle">TS2322, TS7006...</text>
  </svg>
  <figcaption>One parse, two independent jobs. The checker reports problems; the emitter writes JavaScript. Nothing connects them unless you ask for it, which is why a file full of type errors still produces a .js file by default.</figcaption>
</figure>
<p>
  Every practical decision in this chapter falls out of that picture.
  Errors and output are separate products. Other tools can delete types
  far faster than <code>tsc</code>, precisely because they skip the
  checking. And nothing about the types survives into the running
  program.
</p>

<h3>Types are erased: what runs is plain JavaScript</h3>
<p>
  Compile the file above (installing <code>tsc</code> is the next
  section) and look at what comes out. With no configuration at all,
  <code>tsc greet.ts</code> writes <code>greet.js</code> next to it:
</p>
<pre><code>function area(r) {
    return Math.PI * r * r;
}
var u = { name: "ana", age: 31 };
console.log(area(2).toFixed(2), u.name);</code></pre>
<p>
  The annotations are gone, and so is the <code>interface</code>: there
  was nothing in it to run. (<code>const</code> became <code>var</code>
  because, with no settings, <code>tsc</code> targets an old flavour of
  JavaScript; a config file fixes that.) This is <b>type erasure</b>,
  and its consequence surprises almost everyone: <b>types cannot check
  anything while the program runs</b>. There is no type left to check
  against.
</p>
<p>
  That matters most where data enters from outside: a JSON response, a
  form field, a file. <code>JSON.parse</code> returns a value of type
  <code>any</code>, which means "do not check this at all". Assign that
  to a <code>User</code> and the checker believes you.
</p>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output. tsc reports no errors for this file, even with strict mode on.</p>
  <pre><code>interface User {
  name: string;
  age: number;
}

const raw = '{"name":"ana","age":"31"}';
const user: User = JSON.parse(raw);

console.log(typeof user.age);
console.log(user.age + 1);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>number, 32</code></li>
    <li data-choice="b"><code>string, 311</code></li>
    <li data-choice="c"><code>TypeError: age must be a number</code></li>
    <li data-choice="d"><code>number, NaN</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The JSON holds <code>"31"</code> in quotes, so <code>age</code> is
      a string at runtime. The annotation <code>: User</code> converted
      nothing and checked nothing: it was deleted before the code ran,
      so <code>+ 1</code> concatenates. The checker still believes
      <code>age</code> is a number and would let you call
      <code>user.age.toFixed(1)</code>, which throws. Checking outside
      data is a runtime job; the
      <a href="/typescript/ts-runtime-validation">runtime validation</a>
      chapter covers the tools.
    </p>
  </div>
</div>

<p>
  The same rule covers syntax you will meet constantly.
  <code>value as Type</code> is a <b>type assertion</b>: it tells the
  checker "treat this value as that type, I know better". The type
  <code>unknown</code> means "a value we know nothing about yet", the
  safe opposite of <code>any</code>;
  <a href="/typescript/ts-basic-types">Basic types</a> covers both. Here
  the only question is what an assertion does at runtime.
</p>

<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const input: unknown = "42";
const n = input as number;
const m = Number(input);

console.log(n + 1, m + 1);
console.log(typeof n, typeof m);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>43 43</code>, then <code>number number</code></li>
    <li data-choice="b"><code>NaN 43</code>, then <code>number number</code></li>
    <li data-choice="c"><code>421 43</code>, then <code>string number</code></li>
    <li data-choice="d"><code>421 421</code>, then <code>string string</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>as number</code> is erased like every other piece of type
      syntax, so <code>n</code> is the very same string
      <code>"42"</code>, and <code>n + 1</code> concatenates.
      <code>Number(input)</code> is a real call that survives
      compilation and converts. An assertion is a promise to the
      checker, not a conversion; if it is false, nothing catches it.
    </p>
  </div>
</div>

<h4>The few things that are not erased</h4>
<p>
  Almost all TypeScript syntax is annotation that can be deleted. A few
  older features <em>generate</em> JavaScript instead. An
  <code>enum</code> becomes a real object; a <code>namespace</code> with
  values becomes code that fills an object; a constructor parameter
  written <code>public x: number</code> becomes
  <code>this.x = x</code>. Deleting those would change the program, so a
  tool that only deletes types must reject them. This comes back when we
  run TypeScript directly in Node.
</p>
<div class="try" data-lang="ts">
  <pre><code>enum Level { Low, High }

<span class="c">// An enum is not erased: TypeScript generated an object for it.</span>
console.log(Level);
console.log(Level.High, Level[1]);</code></pre>
</div>
<p class="sub">
  Run it: the generated object maps each name to a number and each number
  back to its name. The <a href="/typescript/ts-enums-literals">Enums
  &amp; literal types</a> chapter looks at when that is worth it.
</p>

<h3>Installing tsc and running it</h3>
<p>
  TypeScript ships as an npm package called <code>typescript</code>, and
  it belongs in each project as a development dependency, not installed
  globally:
</p>
<pre><code>npm install --save-dev typescript
npx tsc --version</code></pre>
<p>
  Why per project? Every release changes the checker a little: new
  errors appear, inference improves, defaults move. A pinned version
  gives the same errors on every laptop and in CI; a global install is
  whatever each person happened to install. <code>npx tsc</code> runs the
  project's copy from <code>node_modules/.bin</code>. Install
  <code>typescript</code> first: in an empty folder <code>npx</code> may
  offer to download an unrelated package called <code>tsc</code>.
</p>

<h4>Two ways to call it</h4>
<pre><code>npx tsc bad.ts        <span class="c"># compile the files named; ignore any tsconfig.json</span>
npx tsc               <span class="c"># find tsconfig.json and compile the whole project</span>
npx tsc -p apps/web   <span class="c"># use the tsconfig.json in that folder (or that file)</span></code></pre>
<p>
  Naming a file is handy for a first experiment. Now feed it a mistake:
</p>
<pre><code><span class="c">// bad.ts</span>
let port: number = 3000;
port = "8080";
console.log(port);</code></pre>
<pre><code>$ npx tsc bad.ts
bad.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'.
$ echo $?
2
$ cat bad.js
var port = 3000;
port = "8080";
console.log(port);</code></pre>
<p>
  Three facts. The error points at line 2, column 1, with a code,
  <code>TS2322</code>. The exit status is non-zero, so a CI job can tell
  the check failed. And <code>bad.js</code> was written anyway: the
  figure's missing arrow, in action. That is deliberate. It lets you keep
  running a half-converted project while you fix types.
</p>
<p>
  When you want the gate, <code>noEmitOnError</code> makes
  <code>tsc</code> write nothing if any error was found. The same command
  then writes no <code>bad.js</code> and exits with 1 instead of 2
  (1 means "errors, nothing written", 2 "errors, output written anyway").
  Scripts should treat any non-zero status as failure.
</p>

<div class="try" data-lang="ts">
  <pre><code>function total(prices: number[]): number {
  return prices.reduce((sum, p) =&gt; sum + p, 0);
}

console.log(total([5, 10, 20]));

<span class="c">// This box deletes the types and runs the result, the way Node and tsx do.</span>
<span class="c">// Uncomment the next line. tsc rejects it (TS2322, once per string),</span>
<span class="c">// but here it runs anyway. Predict what it prints first.</span>
<span class="c">// console.log(total(["5", "10"]));</span></code></pre>
</div>
<p class="sub">
  The uncommented line prints <code>0510</code>: the reduce starts at
  <code>0</code> and then concatenates. The checker exists to stop that
  line before anyone runs it; a tool that only strips types never looks.
</p>

<h4>Why you need a config file from the first day</h4>
<p>
  Bare <code>tsc</code> uses built-in defaults chosen long ago for
  compatibility, which is why <code>const</code> became <code>var</code>.
  The checker also assumes an old runtime library:
</p>
<pre><code>const users = [{ name: "ana" }, { name: "raj" }];
const found = users.find((u) =&gt; u.name === "zoe");</code></pre>
<pre><code>error TS2550: Property 'find' does not exist on type '{ name: string; }[]'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2015' or later.</code></pre>
<p>
  <code>find</code> exists in every engine you will ship to, but the
  defaults describe an older one. Defaults also change between major
  releases, so do not depend on them: write a <code>tsconfig.json</code>
  and say what you mean.
</p>

<h3>tsconfig.json: the project file</h3>
<p>
  A <code>tsconfig.json</code> says <b>which files make up the
  project</b> and sets the <b>compiler options</b> for all of them. Run
  <code>tsc</code> with no file names and it looks for one in the current
  folder, then in each parent folder, and uses the first it finds.
</p>
<pre><code>{
  <span class="c">// comments and trailing commas are allowed in this file</span>
  "compilerOptions": {
    "target": "es2022",          <span class="c">// which JavaScript syntax to emit</span>
    "module": "nodenext",        <span class="c">// which module system the output uses</span>
    "strict": true,              <span class="c">// the strict family of checks, below</span>
    "outDir": "dist",            <span class="c">// write .js files here, not next to the .ts</span>
    "rootDir": "src",            <span class="c">// mirror the folders under src into dist</span>
    "sourceMap": true,           <span class="c">// .js.map files so stack traces point at .ts lines</span>
    "skipLibCheck": true         <span class="c">// do not re-check the .d.ts files of dependencies</span>
  },
  "include": ["src"]
}</code></pre>
<p>
  The file is JSON with comments, so the comments above are legal there
  but would break a plain <code>JSON.parse</code>. The options worth
  understanding on day one:
</p>
<table>
  <tr><th>Option</th><th>What it decides</th></tr>
  <tr><td><code>target</code></td><td>The JavaScript version of the output; newer syntax is rewritten. It also picks a default <code>lib</code>.</td></tr>
  <tr><td><code>lib</code></td><td>Which built-in APIs the checker believes exist (<code>find</code>, <code>Promise</code>, the DOM). Changes what is allowed, never what is emitted.</td></tr>
  <tr><td><code>module</code></td><td>Whether output uses <code>import</code> or <code>require</code>, and how imports resolve. <code>nodenext</code> follows Node's rules; bundled projects often use <code>"preserve"</code> or <code>"esnext"</code> with <code>"moduleResolution": "bundler"</code>.</td></tr>
  <tr><td><code>outDir</code>, <code>rootDir</code></td><td>Where emitted files go, and which folder's layout they copy.</td></tr>
  <tr><td><code>noEmit</code></td><td>Check only; write nothing. Common when another tool builds.</td></tr>
  <tr><td><code>sourceMap</code></td><td>Maps from output positions back to <code>.ts</code> lines, for debuggers.</td></tr>
  <tr><td><code>skipLibCheck</code></td><td>Skip checking <code>.d.ts</code> files, mostly dependencies'. Faster, and you cannot fix their errors anyway.</td></tr>
</table>
<p class="sub">
  The <a href="/typescript/ts-tsconfig-real-projects">tsconfig for real
  projects</a> chapter goes through <code>target</code>,
  <code>module</code>, <code>lib</code> and <code>paths</code> one by
  one. Here, know what question each answers.
</p>

<h4>Which files are in the project</h4>
<p>
  <code>files</code> lists exact paths. <code>include</code> lists
  folders or globs such as <code>"src/**/*"</code>. <code>exclude</code>
  removes matches from <code>include</code>, and only from it: a file
  imported by an included file still joins the project. With none of
  them, every TypeScript file under the config's folder is included,
  except <code>node_modules</code> and the <code>outDir</code>.
</p>
<p>
  <code>npx tsc --init</code> writes a starter config (recent versions
  write a short, strict one; read it rather than trusting it). Two
  commands answer "what is <code>tsc</code> actually using?":
  <code>npx tsc --showConfig</code> prints the final, resolved options,
  and <code>npx tsc --listFilesOnly</code> prints every file in the
  project.
</p>
<div class="warn">
  <span class="ttl">&#9888; Naming a file skips the config</span>
  <code>npx tsc src/c.ts</code> does not read <code>tsconfig.json</code>
  at all. It uses the built-in defaults: no strict mode, the old target,
  and it writes <code>src/c.js</code> even if your config says
  <code>noEmit</code>. A file that fails under <code>npx tsc</code> can
  pass under <code>npx tsc src/c.ts</code>. Newer releases may refuse
  the mix with an error; either way, check a project by running
  <code>tsc</code> with no file names, or with <code>-p</code>.
</div>

<h3>extends: one base, many configs</h3>
<p>
  Real repositories hold several configs: app, tests, one per package.
  Copying twenty options into each invites drift, so a config can start
  from another:
</p>
<pre><code>{
  "extends": "./configs/base.json",
  "compilerOptions": { "noEmit": true }
}</code></pre>
<p>
  <code>extends</code> can also be an array, or the name of an npm
  package that ships a config. The combining rules:
</p>
<ol>
  <li>
    <b>Bases first, in order.</b> Each base is resolved completely (it may
    extend something itself), then the next base is laid on top, then the
    config's own settings. Later layers win.
  </li>
  <li>
    <b><code>compilerOptions</code> merge one option at a time.</b> An
    option a later layer sets replaces the earlier value <em>whole</em>,
    even when the value is an object. <code>paths</code> is not merged
    key by key: the child's <code>paths</code> replaces the base's.
  </li>
  <li>
    <b><code>files</code>, <code>include</code> and <code>exclude</code>
    are replaced, never merged.</b> If the child sets
    <code>include</code>, the base's <code>include</code> is gone; if not,
    the base's is inherited.
  </li>
  <li>
    <b>Relative paths stay relative to the file that wrote them.</b>
    <code>"outDir": "../dist"</code> written in
    <code>configs/base.json</code> means the <code>dist</code> next to
    <code>configs</code>, whichever config inherits it.
  </li>
  <li>
    <b><code>references</code> are not inherited.</b> They describe how
    one project depends on another, which only makes sense for the
    config that declares them.
  </li>
</ol>
<p>
  Rule 4 lets a shared base mean the same folders wherever it is
  inherited. Rule 3 exists because a merged list would leave a child no
  way to shrink what the base included.
</p>

<h4>Dry run: resolving a config that extends two bases</h4>
<pre><code><span class="c">// configs/base.json</span>
{ "compilerOptions": { "target": "es2022", "strict": true, "outDir": "../dist",
                       "paths": { "@lib/*": ["../lib/*"] } },
  "include": ["../lib"] }

<span class="c">// configs/strictest.json</span>
{ "compilerOptions": { "strict": true, "noUncheckedIndexedAccess": true, "target": "es2020" } }

<span class="c">// tsconfig.json</span>
{ "extends": ["./configs/base.json", "./configs/strictest.json"],
  "compilerOptions": { "strictNullChecks": false, "noEmit": true } }</code></pre>
<table>
  <tr><th>Step</th><th>Layer applied</th><th>compilerOptions after this step</th><th>include after</th></tr>
  <tr><td>0</td><td>(start)</td><td>empty</td><td>not set</td></tr>
  <tr><td>1</td><td><code>configs/base.json</code></td><td><code>target: es2022</code>, <code>strict: true</code>, <code>outDir: ./dist</code> (resolved from <code>configs/</code>), <code>paths: { @lib/* }</code></td><td><code>lib</code> (resolved from <code>configs/</code>)</td></tr>
  <tr><td>2</td><td><code>configs/strictest.json</code></td><td><code>target</code> becomes <b>es2020</b> (later wins); <code>strict</code> stays true; adds <code>noUncheckedIndexedAccess: true</code>; the rest unchanged</td><td><code>lib</code> (strictest sets none, so nothing replaces it)</td></tr>
  <tr><td>3</td><td><code>tsconfig.json</code> itself</td><td>adds <code>strictNullChecks: false</code> and <code>noEmit: true</code></td><td><code>lib</code> (still inherited)</td></tr>
  <tr><td>end</td><td>result</td><td><code>target: es2020</code>, strict family on except <code>strictNullChecks</code>, <code>outDir: ./dist</code>, <code>paths</code> from base, <code>noEmit</code></td><td><code>lib</code>: so <code>src</code> is <b>not</b> checked</td></tr>
</table>
<p class="sub">
  This matches what <code>npx tsc --showConfig</code> printed for these
  files. The last row holds the bug a dry run exists to find: the
  project covers only <code>lib</code>, because the root config never
  said <code>"include": ["src"]</code>. Adding that line replaces the
  base's list (rule 3). Note also that <code>strict: true</code> and
  <code>strictNullChecks: false</code> coexist: an explicit flag beats
  the umbrella.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Here are rules 2 and 3 written as JavaScript. Predict the output.</p>
  <pre><code>const base = {
  compilerOptions: { strict: true, target: "es2022", paths: { "@lib/*": ["lib/*"] } },
  include: ["lib"],
};
const app = {
  compilerOptions: { target: "es2020", paths: { "@app/*": ["src/*"] } },
};

const merged = {
  compilerOptions: { ...base.compilerOptions, ...app.compilerOptions },
  include: app.include ?? base.include,
};

console.log(merged.compilerOptions.strict, merged.compilerOptions.target);
console.log(Object.keys(merged.compilerOptions.paths).join(","));
console.log(merged.include.join(","));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true es2020</code>, <code>@app/*</code>, <code>lib</code></li>
    <li data-choice="b"><code>true es2020</code>, <code>@lib/*,@app/*</code>, <code>lib</code></li>
    <li data-choice="c"><code>undefined es2020</code>, <code>@app/*</code>, <code>lib</code></li>
    <li data-choice="d"><code>true es2020</code>, <code>@app/*</code>, then a TypeError</li>
  </ul>
  <div class="predict__why">
    <p>
      Spreading two objects copies top-level keys, later ones winning, so
      <code>strict</code> survives from the base and <code>target</code>
      comes from the app. <code>paths</code> is one key whose value is
      an object, so the app's replaces the base's whole and
      <code>@lib/*</code> is lost: the classic way an alias "stops
      working" after someone adds one alias to a child config.
      <code>app.include</code> is undefined, so <code>??</code> falls
      back to the base's list.
    </p>
  </div>
</div>

<h3>Strict mode: what the checker is allowed to assume</h3>
<p>
  Out of the box the checker is forgiving, so that existing JavaScript
  is accepted with few complaints. This file has two real bugs:
</p>
<pre><code>function total(prices) {
  return prices.reduce((sum, p) =&gt; sum + p, 0);
}

const users = [{ name: "ana" }, { name: "raj" }];
const found = users.find((u) =&gt; u.name === "zoe");
console.log(found.name);</code></pre>
<p>
  With a modern target and no other settings, <code>tsc</code> reports
  <b>nothing</b>. <code>prices</code> has nothing to infer a type from,
  so it silently gets <code>any</code> and nothing touching it is
  checked. <code>find</code> can return <code>undefined</code>, but in
  forgiving mode <code>undefined</code> may stand in for every type, so
  <code>found.name</code> passes, and crashes at runtime. With
  <code>"strict": true</code>:
</p>
<pre><code>s1.ts(1,16): error TS7006: Parameter 'prices' implicitly has an 'any' type.
s1.ts(2,25): error TS7006: Parameter 'sum' implicitly has an 'any' type.
s1.ts(2,30): error TS7006: Parameter 'p' implicitly has an 'any' type.
s1.ts(7,13): error TS18048: 'found' is possibly 'undefined'.</code></pre>
<p>
  Both bugs found. Annotate <code>prices: number[]</code> and the first
  three errors vanish, since <code>sum</code> and <code>p</code> are
  then inferred; handle the miss with <code>found?.name</code> and the
  fourth goes.
</p>
<p>
  <code>strict</code> is not one check. It is a switch for a family of
  flags, each of which can also be set on its own:
</p>
<table>
  <tr><th>Flag</th><th>What it stops</th></tr>
  <tr><td><code>noImplicitAny</code></td><td>Silently giving <code>any</code> to a parameter or variable whose type cannot be worked out.</td></tr>
  <tr><td><code>strictNullChecks</code></td><td>Letting <code>null</code> and <code>undefined</code> pass as every type. Without it, the single most useful check TypeScript has is off.</td></tr>
  <tr><td><code>strictFunctionTypes</code></td><td>Unsafe substitution when one function is passed where another is expected.</td></tr>
  <tr><td><code>strictBindCallApply</code></td><td>Unchecked arguments to <code>.bind</code>, <code>.call</code> and <code>.apply</code>.</td></tr>
  <tr><td><code>strictPropertyInitialization</code></td><td>Class properties that the constructor never assigns. It only works together with <code>strictNullChecks</code>.</td></tr>
  <tr><td><code>noImplicitThis</code></td><td>Using <code>this</code> where its type would silently be <code>any</code>.</td></tr>
  <tr><td><code>alwaysStrict</code></td><td>Code checked and emitted outside JavaScript's strict mode.</td></tr>
  <tr><td><code>useUnknownInCatchVariables</code></td><td>Treating the <code>err</code> in <code>catch (err)</code> as <code>any</code>; it becomes <code>unknown</code>, because anything can be thrown.</td></tr>
  <tr><td><code>strictBuiltinIteratorReturn</code></td><td>An <code>any</code> hiding in the return value of built-in iterators.</td></tr>
</table>
<p class="sub">
  These nine are the family as of TypeScript 5.9, the version used to
  check this chapter. Each flag gets its own chapter later in the course
  where it matters.
</p>
<p>
  Three rules follow. An explicit flag beats the umbrella:
  <code>"strict": true, "noImplicitAny": false</code> is everything
  except <code>noImplicitAny</code>, which lets a JavaScript migration
  turn strict on without a flood of errors. The family grows: a new
  strict check joins <code>strict: true</code> automatically, so an
  upgrade can surface new errors in unchanged code (another reason to
  pin the version). And flags can depend on each other: asking for
  <code>strictPropertyInitialization</code> by name without
  <code>strictNullChecks</code> is itself an error, <code>TS5052</code>.
</p>
<p>
  For a new project, turn <code>strict</code> on from the first line;
  every flag is far cheaper to satisfy in small code than to retrofit.
  The <a href="/typescript/ts-migrating-js">migration</a> chapter covers
  tightening an existing codebase one flag at a time.
</p>

<h3>Reading compiler errors</h3>
<p>
  A diagnostic has a fixed anatomy; read it in order:
</p>
<pre><code>s5.ts(6,7): error TS2322: Type '{ port: number; db: { host: string; retries: string; }; }' is not assignable to type 'Settings'.
  The types of 'db.retries' are incompatible between these types.
    Type 'string' is not assignable to type 'number'.</code></pre>
<ul>
  <li><b>Where</b>: file, line 6, column 7.</li>
  <li><b>Code</b>: <code>TS2322</code>. Codes are stable and searchable, unlike the wording.</li>
  <li><b>Headline</b>: names the whole value and the whole target type. For a large object it tells you little.</li>
  <li><b>Elaboration chain</b>: each indented line zooms in one level. <b>The last line is usually the actual problem</b>: <code>retries</code> is a string where a number was expected.</li>
</ul>
<p>
  It came from this code:
</p>
<pre><code>interface Settings {
  port: number;
  db: { host: string; retries: number };
}
const fromFile = { port: 3000, db: { host: "localhost", retries: "3" } };
const settings: Settings = fromFile;</code></pre>
<p>
  In a terminal, <code>tsc</code> prints a <em>pretty</em> format:
  <code>s5.ts:6:7 - error TS2322: ...</code> plus the source line with
  the span underlined. Some errors carry <b>related information</b>, a
  second location such as "The expected type comes from property
  'retries' which is declared here", which is often where the fix
  belongs. Piped into a file or CI log, the output uses the plain
  one-line format, which is easy to parse:
</p>
<div class="try">
  <pre><code>const line = "bad.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'.";
const m = line.match(/^(.+)\\((\\d+),(\\d+)\\): error TS(\\d+): (.*)$/);

console.log(m[1], "line", m[2], "col", m[3]);
console.log("code", Number(m[4]));
console.log(m[5]);</code></pre>
</div>
<p class="sub">
  Try a pretty-format line and watch <code>match</code> return
  <code>null</code>. The "Parse and sort tsc's error output" exercise
  handles both formats and counts a whole log.
</p>

<h4>The errors you will see most</h4>
<table>
  <tr><th>Code</th><th>Message, shortened</th><th>Usually means</th></tr>
  <tr><td><code>TS2322</code></td><td>Type 'X' is not assignable to type 'Y'.</td><td>A value is stored where its type does not fit.</td></tr>
  <tr><td><code>TS2345</code></td><td>Argument of type 'X' is not assignable to parameter of type 'Y'.</td><td>The same mismatch, at a function call.</td></tr>
  <tr><td><code>TS2339</code></td><td>Property 'prot' does not exist on type 'Settings'.</td><td>A typo, or the property really is not on that type.</td></tr>
  <tr><td><code>TS2554</code></td><td>Expected 2 arguments, but got 1.</td><td>Wrong number of arguments.</td></tr>
  <tr><td><code>TS2304</code> / <code>TS2552</code></td><td>Cannot find name 'consol'. (Did you mean 'console'?)</td><td>An undeclared name, often a typo or a missing import.</td></tr>
  <tr><td><code>TS7006</code></td><td>Parameter 'x' implicitly has an 'any' type.</td><td>Strict mode wants an annotation here.</td></tr>
  <tr><td><code>TS18048</code></td><td>'x' is possibly 'undefined'.</td><td>Handle the missing case first.</td></tr>
</table>
<p>
  The numbers are grouped loosely: 1000s syntax and grammar (including
  rules tied to a flag), 2000s type checking proper, 5000s options and
  the config file, 6000s mostly informational plus unused-code errors
  such as <code>TS6133</code>, 7000s implicit <code>any</code>, 18000s
  newer additions of every kind. It is a first sort, not a rule: "no
  inputs were found", a config error, is <code>TS18003</code>.
</p>

<h4>Three habits that make errors cheap</h4>
<ol>
  <li>
    <b>Fix syntax errors first.</b> When any file in the project has a
    syntax error, <code>tsc</code> reports the syntax errors and does not
    type-check at all. One missing bracket can hide twenty type errors
    that appear the moment it is fixed. They were always there.
  </li>
  <li>
    <b>Fix the first error, then rerun.</b> One missing annotation caused
    three <code>TS7006</code> lines above; fixing the root removes the
    rest.
  </li>
  <li>
    <b>Read the chain to the bottom, then the related location.</b> The
    headline says where the mismatch was noticed; the last line and
    "declared here" say what is wrong.
  </li>
</ol>
<p>
  To silence an error you cannot fix yet, prefer
  <code>// @ts-expect-error</code> with a reason over
  <code>// @ts-ignore</code>. Both suppress the next line's error, but
  <code>@ts-expect-error</code> itself becomes an error
  (<code>TS2578: Unused '@ts-expect-error' directive</code>) once there
  is nothing to suppress, so the workaround cannot quietly outlive the
  problem.
</p>

<h3>Running TypeScript without a build step</h3>
<p>
  So far, running TypeScript meant two steps: <code>tsc</code> writes
  <code>.js</code>, then Node runs it. Tools now run a <code>.ts</code>
  file directly, and every one does the same thing: the emitter's job
  (delete the types) on the fly, <b>skipping the checker entirely</b>.
</p>

<h4>Node's built-in type stripping</h4>
<p>
  Current Node releases run TypeScript files themselves:
</p>
<pre><code>$ node greet.ts
12.57 ana</code></pre>
<p>
  Node <b>overwrites every piece of type syntax with spaces</b>, leaving
  everything else where it was. The experimental
  <code>stripTypeScriptTypes</code> function in <code>node:module</code>
  shows it:
</p>
<pre><code><span class="c">// input</span>
function area(r: number): number {
const u = JSON.parse(s) as User;

<span class="c">// output: same length, same columns</span>
function area(r        )         {
const u = JSON.parse(s)        ;</code></pre>
<p>
  Spaces rather than removal keep every line and column identical, so a
  stack trace points at the right place with no source map. The "Strip
  type annotations" exercise builds a small version. Every limit Node
  has follows from "delete, never rewrite":
</p>
<ul>
  <li>
    <b>No type checking.</b> A file with type errors runs.
    <code>node bad.ts</code> prints <code>8080</code> without a word of
    complaint.
  </li>
  <li>
    <b>No syntax that generates code.</b> Enums, namespaces with values
    and parameter properties cannot be deleted, so Node refuses them:
    <code>ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX</code>, "TypeScript enum is
    not supported in strip-only mode". A separate, experimental flag
    transforms them instead.
  </li>
  <li>
    <b>No path rewriting.</b> Node does not read
    <code>tsconfig.json</code>, so <code>paths</code> aliases and every
    other option are ignored. Imports name the real file, extension
    included: <code>"./util.ts"</code>. Without it you get
    <code>ERR_MODULE_NOT_FOUND</code>.
  </li>
  <li>
    <b>Type-only imports must say so.</b> Node strips each file without
    looking at the files it imports. In
    <code>import { len, Point } from "./util.ts"</code> it cannot know
    <code>Point</code> is an interface, keeps it, and the import fails:
    <code>util.ts</code> exports no runtime <code>Point</code>.
    <code>import { len, type Point }</code> marks it deletable.
  </li>
  <li>
    <b>Not inside <code>node_modules</code>, and not <code>.tsx</code>.</b>
    Packages should publish JavaScript, and JSX is not type syntax.
  </li>
</ul>
<p>
  Because Node will not tell you about these until the program runs, let
  the checker enforce them ahead of time. A config for a project that
  Node runs directly looks like this (with <code>"type": "module"</code>
  in <code>package.json</code>, so the files are ES modules), and the
  last three options each map to a limit in the list above:
</p>
<pre><code>{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,                     <span class="c">// Node runs the .ts; tsc only checks</span>
    "allowImportingTsExtensions": true, <span class="c">// accept "./util.ts" in imports</span>
    "erasableSyntaxOnly": true,         <span class="c">// error on enums, namespaces, parameter properties</span>
    "verbatimModuleSyntax": true        <span class="c">// require "type" on type-only imports</span>
  }
}</code></pre>
<p>
  With it, <code>npx tsc</code> catches the enum before Node does:
  <code>error TS1294: This syntax is not allowed when 'erasableSyntaxOnly'
  is enabled.</code> And the missing <code>type</code> keyword becomes
  <code>TS1484: 'Point' is a type and must be imported using a
  type-only import when 'verbatimModuleSyntax' is enabled.</code>
</p>
<p class="sub">
  Type stripping has been on by default since Node 23.6, and on the 22
  line since 22.18; earlier releases needed a flag and printed an
  experimental warning. Every Node behaviour shown here was run on
  Node 24.
</p>

<h4>tsx, ts-node, and runtimes that do it for you</h4>
<table>
  <tr><th>Tool</th><th>Checks types?</th><th>Reads tsconfig?</th><th>Enums and other generated code?</th><th>Good for</th></tr>
  <tr><td><code>node file.ts</code></td><td>No</td><td>No</td><td>Refused by default</td><td>Scripts and servers with no extra dependency</td></tr>
  <tr><td><code>npx tsx file.ts</code></td><td>No</td><td>Some options, such as <code>paths</code></td><td>Yes, compiled with esbuild</td><td>Development servers (<code>tsx watch</code>), scripts in existing projects</td></tr>
  <tr><td><code>ts-node</code></td><td>Yes by default, which makes it slow</td><td>Yes</td><td>Yes</td><td>Older projects that already use it</td></tr>
  <tr><td>Deno, Bun</td><td>No, when running</td><td>Partly, each by its own rules</td><td>Yes</td><td>Projects built on those runtimes</td></tr>
</table>
<p>
  <code>tsx</code> compiles each file with esbuild, a very fast
  transpiler, so it accepts what Node refuses. <code>ts-node</code> was
  the original tool; running the checker on every start makes it slower,
  ES modules need extra setup, and many projects have moved to the
  faster options. Deno has a separate <code>deno check</code> command.
  Wherever the table says "No", you still need <code>tsc</code>
  somewhere else.
</p>

<h3>Your editor runs the same checker</h3>
<p>
  The red squiggles in your editor come from TypeScript itself. It ships
  a <b>language service</b>, a long-running process that keeps the
  project in memory and answers questions as you type: errors in this
  file, the type under the cursor, completions, definitions. VS Code
  uses it for <code>.ts</code> and <code>.js</code> files; other editors
  reach it through plugins. Same checker, same codes, as long as both
  sides use the same version and config. Those are the two ways they
  disagree:
</p>
<ul>
  <li>
    <b>Version.</b> VS Code bundles its own TypeScript. If your project
    pins a different one, run the command "TypeScript: Select TypeScript
    Version" while a <code>.ts</code> file is open and choose the
    workspace version, so the editor uses the copy in
    <code>node_modules</code>.
  </li>
  <li>
    <b>Config.</b> The editor looks for a <code>tsconfig.json</code> in
    the opened file's folder and its parents, and uses the project that
    includes the file. A file that no config includes is checked as a
    loose file with default options. If a file passes in the editor but
    fails in CI (or the reverse), check it is in the project at all with
    <code>npx tsc --listFilesOnly</code>.
  </li>
</ul>
<p>
  After changing the config or installing packages, "TypeScript:
  Restart TS Server" reloads everything. You can also borrow the checker
  in a plain <code>.js</code> file with <code>// @ts-check</code> on its
  first line; types are inferred from the code and JSDoc comments:
</p>
<pre><code><span class="c">// @ts-check</span>
const port = 3000;
port.toUpperCase();
<span class="c">// error TS2339: Property 'toUpperCase' does not exist on type '3000'.</span></code></pre>

<h3>Build and check are separate jobs</h3>
<p>
  Since the checker and the emitter are independent, a project can hand
  them to different tools, and most do:
</p>
<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="The same source files go to three places: the editor's language service for live errors, tsc with noEmit for a pass or fail check in CI, and a fast transpiler or runtime that strips types and produces runnable JavaScript">
    <g class="rough">
      <rect class="box" x="20" y="126" width="120" height="48" rx="8" />
      <rect class="boxy" x="220" y="30" width="230" height="48" rx="8" />
      <rect class="boxy" x="220" y="126" width="230" height="48" rx="8" />
      <rect class="boxg" x="220" y="222" width="230" height="48" rx="8" />
      <rect class="boxr" x="520" y="30" width="140" height="48" rx="8" />
      <rect class="boxr" x="520" y="126" width="140" height="48" rx="8" />
      <rect class="boxg" x="520" y="222" width="140" height="48" rx="8" />
    </g>
    <line class="ln" x1="140" y1="140" x2="216" y2="60" marker-end="url(#arrow)" />
    <line class="ln" x1="140" y1="150" x2="216" y2="150" marker-end="url(#arrow)" />
    <line class="ln" x1="140" y1="160" x2="216" y2="240" marker-end="url(#arrow)" />
    <line class="ln" x1="450" y1="54" x2="516" y2="54" marker-end="url(#arrow)" />
    <line class="ln" x1="450" y1="150" x2="516" y2="150" marker-end="url(#arrow)" />
    <line class="ln" x1="450" y1="246" x2="516" y2="246" marker-end="url(#arrow)" />
    <text class="lbl" x="80" y="155" text-anchor="middle" style="font-size:15px">src/*.ts</text>
    <text class="lbl" x="335" y="59" text-anchor="middle" style="font-size:15px">editor language service</text>
    <text class="lbl" x="335" y="155" text-anchor="middle" style="font-size:15px">tsc --noEmit</text>
    <text class="lbl" x="335" y="251" text-anchor="middle" style="font-size:15px">bundler, tsx or node</text>
    <text class="lbl" x="590" y="59" text-anchor="middle" style="font-size:15px">squiggles</text>
    <text class="lbl" x="590" y="155" text-anchor="middle" style="font-size:15px">pass / fail</text>
    <text class="lbl" x="590" y="251" text-anchor="middle" style="font-size:15px">runnable .js</text>
    <text class="sm" x="335" y="96" text-anchor="middle">checks while you type</text>
    <text class="sm" x="335" y="192" text-anchor="middle">checks the whole project, in CI</text>
    <text class="sm" x="335" y="290" text-anchor="middle">strips types file by file, never checks</text>
  </svg>
  <figcaption>The usual division of labour. Two of the three paths check; only one produces the code that runs, and it never looks at a type.</figcaption>
</figure>
<pre><code>"scripts": {
  "dev": "tsx watch src/server.ts",
  "typecheck": "tsc --noEmit",
  "build": "vite build"
}</code></pre>
<p>
  The jobs have different costs. Deleting types is local: one file, no
  other reads, milliseconds. Checking is global: to judge
  <code>total(prices)</code> the checker reads the file declaring
  <code>total</code>, its imports, and so on. Doing that on every save of
  a dev server would make it slow; doing it in the editor and in CI is
  much cheaper.
</p>
<p>
  The danger: if nobody runs the check, type errors ship, because the
  build tool builds them happily. Make <code>tsc --noEmit</code> a
  required CI step and treat red like a failing test;
  <code>npx tsc --noEmit --watch</code> in a spare terminal gives the
  same feedback while you work.
</p>

<h4>isolatedModules: keep files strippable on their own</h4>
<p>
  A per-file tool is blind to other files, and a few constructs need
  that knowledge to compile. Re-exporting is the usual example:
</p>
<pre><code><span class="c">// index.ts</span>
export { Point } from "./util";   <span class="c">// is Point a value or a type? only util.ts knows</span></code></pre>
<p>
  <code>tsc</code> reads <code>util.ts</code>, sees an interface, and
  deletes the line. A per-file tool cannot. <code>isolatedModules</code>
  makes the checker flag every construct a per-file tool cannot handle:
</p>
<pre><code>error TS1205: Re-exporting a type when 'isolatedModules' is enabled requires using 'export type'.</code></pre>
<p>
  The fix is to say it in the source: <code>export type { Point } from
  "./util"</code>. <code>verbatimModuleSyntax</code>, from the Node
  config, goes further: imports and exports not marked
  <code>type</code> are kept exactly as written. Turn on at least
  <code>isolatedModules</code> whenever another tool produces your
  JavaScript; most framework starters already do.
</p>
<p class="sub">
  The TypeScript team has also been porting the compiler to Go for
  large speed-ups, publishing previews of the native version. The
  commands, options and error codes here are meant to carry over.
</p>

<h3>The traps, collected</h3>
<ul>
  <li><b>Expecting types to check data at runtime.</b> They are erased; outside data arrives unchecked.</li>
  <li><b>Treating <code>as</code> as a conversion.</b> It changes what the checker believes, never the value.</li>
  <li><b>Assuming errors block output.</b> By default <code>tsc</code> writes <code>.js</code> anyway.</li>
  <li><b>Running <code>tsc file.ts</code> in a project.</b> The config is ignored, so the result means little.</li>
  <li><b>Expecting <code>extends</code> to merge lists or nested options.</b> <code>include</code> and <code>paths</code> are replaced whole; relative paths stay relative to the file that wrote them.</li>
  <li><b>A fast runner with no checker anywhere.</b> <code>node</code>, <code>tsx</code> and bundlers never report a type error.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. Does TypeScript make a program safer at runtime?</h4>
<p>
  <b>Model answer.</b> "Not directly. It checks the source before it
  runs, then erases every type, so the running program is plain
  JavaScript. It prevents the bugs it can see in the code, such as a
  possibly-undefined value or a wrong argument, which is a large share of
  real bugs. It cannot check values that arrive at runtime, like JSON
  from an API, unless I validate them at that boundary."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying TypeScript "throws a type error" when a function gets the wrong
  type at runtime. Nothing throws: the annotation is gone. Only code that
  survives compilation, a real <code>if</code> or a validation library,
  can reject a bad value while the program runs.
</div>
<p>
  <b>Follow-up: then how do you make an API response safe?</b> "Treat it
  as <code>unknown</code>, not the type I hope it is, and check it with
  code: hand-written checks for something small, a schema library such
  as Zod for anything larger. A schema can also produce the static type,
  so the two cannot drift apart."
</p>

<h4>2. What is the difference between tsc and esbuild, swc or tsx?</h4>
<p>
  <b>Model answer.</b> "<code>tsc</code> does two jobs: it type-checks the
  whole project and it emits JavaScript. esbuild, swc, tsx and Node's
  type stripping only do the second job, file by file, without reading
  types, which is why they are so much faster. So a typical project
  builds with the fast tool and runs <code>tsc --noEmit</code> in the
  editor and in CI for the checking."
</p>
<p>
  <b>Follow-up: what does isolatedModules have to do with it?</b> "A
  per-file transpiler cannot see other files, so it cannot tell whether a
  re-exported name is a type or a value. <code>isolatedModules</code> makes
  <code>tsc</code> report every construct like that, so the code stays
  safe to compile one file at a time. The fix is usually to write
  <code>export type</code> or <code>import type</code> explicitly."
</p>

<h4>3. What does strict: true do, and would you turn it on?</h4>
<p>
  <b>Model answer.</b> "It switches on a family of checks, the important
  ones being <code>noImplicitAny</code> and <code>strictNullChecks</code>:
  no silent <code>any</code>, and <code>null</code> and
  <code>undefined</code> must be handled. For a new project, always, from
  the first commit. Each flag can still be turned off individually if
  there is a reason."
</p>
<p>
  <b>Follow-up: and for a large JavaScript codebase being migrated?</b>
  "I would still aim for strict, but get there in steps: start with
  <code>strict</code> on and <code>noImplicitAny</code> off, or the
  reverse, fix one flag's errors at a time, and keep CI green throughout.
  I would also pin the TypeScript version, because new releases can add
  checks to the strict family."
</p>

<h4>4. The editor shows no errors, but CI's type check fails. Why?</h4>
<p>
  <b>Model answer.</b> "They run different checkers or configs. Usually
  the editor uses its bundled TypeScript instead of the workspace
  version; or the file is not included by the config CI uses, so the
  editor checks it as a loose file with defaults; or one side runs
  <code>tsc</code> with file names, which ignores the config."
</p>
<p>
  <b>Follow-up: how do you make them agree?</b> "Pin
  <code>typescript</code> in devDependencies and point the editor at the
  workspace version. Run the same command locally that CI runs, ideally
  an npm script such as <code>npm run typecheck</code>. Confirm the file
  is in the project with <code>tsc --listFilesOnly</code>, and check the
  resolved options with <code>tsc --showConfig</code>."
</p>

<p><b>How to recognise a setup question in the wild:</b></p>
<ul>
  <li>"It works in the editor but fails in CI", or the reverse: version or config mismatch.</li>
  <li>A path alias stopped resolving after a config was split: <code>paths</code> replaced, not merged.</li>
  <li><code>ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX</code> or <code>ERR_MODULE_NOT_FOUND</code> from <code>node file.ts</code>: strip-only limits.</li>
  <li>Production crashed on a value whose type "was" correct: erased types and unvalidated input.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "TypeScript is a type
  checker plus a type eraser. The checker reads the whole project and
  reports errors; the eraser turns each file into plain JavaScript, and
  fast tools do only that part. Types never reach runtime. So I run
  <code>tsc --noEmit</code> with <code>strict</code> on, in the editor
  and in CI, and I let the bundler or Node do the stripping."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Draw the parse, check and emit picture, and explain why a file with type errors still produces a <code>.js</code> file.</li>
    <li>Say what <code>value as number</code> and <code>const u: User = JSON.parse(raw)</code> do at runtime, and why.</li>
    <li>Write a starter <code>tsconfig.json</code> from memory and say what <code>target</code>, <code>lib</code>, <code>outDir</code> and <code>noEmit</code> each decide.</li>
    <li>Resolve an <code>extends</code> chain by hand, including what happens to <code>include</code> and <code>paths</code>.</li>
    <li>Name four flags in the strict family, and explain why an explicit flag beats <code>strict</code>.</li>
    <li>Read a diagnostic in order: location, code, headline, the last line of the chain, the related location.</li>
    <li>Explain why <code>node file.ts</code> rejects enums and needs <code>.ts</code> in import paths, and which tsconfig options catch those problems early.</li>
    <li>Explain the build-versus-check split, and why <code>isolatedModules</code> matters once another tool emits the JavaScript.</li>
  </ul>
</div>`,
};
