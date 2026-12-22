import type { Chapter } from "../types";

export const tsModulesDeclarations: Chapter = {
  id: "ts-modules-declarations",
  num: "I7",
  title: "Modules, namespaces & declaration files",
  short: "Modules & .d.ts",
  levels: ["intermediate"],
  prerequisites: ["ts-setup-compiler", "ts-interfaces-aliases", "ts-enums-literals", "modules-tooling"],
  practice: ["ex-tsmod-resolve", "ex-tsmod-emit-imports", "ex-tsmod-ambient-match", "ex-tsmod-import-star"],
  ready: true,
  subtitle:
    "Every import is looked up twice, once for types and once for code; this chapter keeps the two answers the same.",
  body: `<h3>Two lookups for one import line</h3>
<p>
  The JavaScript chapter <a href="/notes/modules-tooling">Modules &amp;
  tooling</a> covers what <code>import</code> and <code>export</code>
  mean when code runs: live bindings, the load, link and evaluate
  phases, CommonJS, and the <code>exports</code> field of
  <code>package.json</code>. This chapter assumes all of that. It is
  about what TypeScript adds, and almost all of it follows from one
  fact.
</p>
<p>
  When you write <code>import { fmt } from "./format.js"</code> in a
  TypeScript file, two different programs look that string up. The
  <b>checker</b> (tsc, or the same checker inside your editor) needs to
  know what <code>fmt</code>'s type is, so it searches for a file that
  describes it. Later the <b>runtime</b> (Node, the browser, or a
  bundler building for the browser) needs the actual code, so it
  searches for a file to run. The two searches follow their own rules
  and never consult each other.
</p>
<figure>
  <svg viewBox="0 0 680 380" class="dg" role="img" aria-label="One import line looked up twice: the checker finds format.d.ts and reads a type, the runtime finds format.js and runs it, and nothing checks the two agree">
    <g class="rough">
      <rect class="boxy" x="150" y="16" width="380" height="46" rx="8" />
      <rect class="box" x="40" y="120" width="260" height="110" rx="8" />
      <rect class="box" x="380" y="120" width="260" height="110" rx="8" />
      <rect class="boxg" x="40" y="268" width="260" height="62" rx="8" />
      <rect class="boxg" x="380" y="268" width="260" height="62" rx="8" />
    </g>
    <text class="lbl" x="340" y="45" text-anchor="middle" style="font-size:15px">import { fmt } from "./format.js"</text>
    <line class="ln" x1="250" y1="62" x2="180" y2="116" marker-end="url(#arrow)" />
    <line class="ln" x1="430" y1="62" x2="500" y2="116" marker-end="url(#arrow)" />
    <text class="sm" x="170" y="100" text-anchor="middle">the checker (tsc, your editor)</text>
    <text class="sm" x="510" y="100" text-anchor="middle">the runtime (Node or a bundler)</text>
    <text class="lbl" x="170" y="150" text-anchor="middle" style="font-size:15px">format.ts</text>
    <text class="sm rd" x="250" y="150">no</text>
    <text class="lbl" x="170" y="178" text-anchor="middle" style="font-size:15px">format.tsx</text>
    <text class="sm rd" x="250" y="178">no</text>
    <text class="lbl" x="170" y="206" text-anchor="middle" style="font-size:15px">format.d.ts</text>
    <text class="sm gr" x="250" y="206">found</text>
    <text class="lbl" x="510" y="165" text-anchor="middle" style="font-size:15px">format.js</text>
    <text class="sm gr" x="590" y="165">found</text>
    <text class="sm" x="510" y="200" text-anchor="middle">never looks for .ts or .d.ts</text>
    <line class="ln" x1="170" y1="230" x2="170" y2="264" marker-end="url(#arrow)" />
    <line class="ln" x1="510" y1="230" x2="510" y2="264" marker-end="url(#arrow)" />
    <text class="lbl" x="170" y="295" text-anchor="middle" style="font-size:14px">fmt(n: number): string</text>
    <text class="sm" x="170" y="317" text-anchor="middle">checks every call</text>
    <text class="lbl" x="510" y="295" text-anchor="middle" style="font-size:14px">function fmt(n) { ... }</text>
    <text class="sm" x="510" y="317" text-anchor="middle">actually runs</text>
    <line class="lnr dash" x1="300" y1="299" x2="380" y2="299" />
    <text class="sm rd" x="340" y="362" text-anchor="middle">nothing checks that these two agree</text>
  </svg>
  <figcaption>The checker and the runtime resolve the same specifier separately. A declaration file is a promise about the JavaScript the runtime will find.</figcaption>
</figure>
<p>
  So two different things can go wrong. The checker can find types while
  the runtime finds no file, which gives a clean build and a crash on
  start-up. Or the runtime finds a file while the checker finds nothing,
  which gives an error about a module that plainly exists. Most module
  settings in <code>tsconfig.json</code> exist to make the checker's
  search copy the runtime's, and most declaration features exist to
  describe JavaScript the checker cannot read. Keep the picture in mind;
  every section below is one part of it.
</p>

<h3>Module or script: how TypeScript decides</h3>
<p>
  Before it resolves anything, TypeScript decides what kind of file it
  is reading. A file with at least one top-level <code>import</code> or
  <code>export</code> is a <b>module</b>: its top-level names belong to
  it alone. A file with neither is a <b>script</b>: its top-level
  declarations go into one global scope shared by every other script in
  the program, the way plain <code>&lt;script&gt;</code> tags share
  <code>window</code>.
</p>
<pre><code><span class="c">// a.ts</span>
const count = 1;

<span class="c">// b.ts</span>
const count = 2;

<span class="c">a.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'count'.
b.ts(1,7): error TS2451: Cannot redeclare block-scoped variable 'count'.</span></code></pre>
<p>
  Neither file imports anything, so both are scripts and the two
  <code>count</code>s collide. Adding <code>export {};</code> to each
  file, an export of nothing, turns them into modules and the error
  disappears. The <code>moduleDetection</code> option changes the rule:
  <code>"force"</code> treats every non-declaration file as a module. In
  TypeScript 5.9, the version this chapter was checked with,
  <code>module: "nodenext"</code> switches that on by itself, and the
  same two files compile cleanly there.
</p>
<p>
  This looks like trivia, and it matters for two later sections. A
  <code>.d.ts</code> file with no imports is a script, which is how
  <code>lib.dom.d.ts</code> puts <code>window</code> and
  <code>document</code> in every file's scope. And the meaning of
  <code>declare module</code> and <code>declare global</code> flips
  depending on whether the file around them is a module.
</p>

<h3>Type-only imports and exports</h3>
<p>
  An imported name can be a value (a function or a constant), a type (an
  interface or a type alias), or both at once (a class, or an enum,
  which is a type and an object). Types are erased when the file is
  compiled, as <a href="/typescript/ts-setup-compiler">Setup &amp; the
  compiler</a> showed. So what should happen to an import whose names
  turn out to be types only?
</p>
<p>
  tsc's original answer is called <b>import elision</b>: drop every
  imported name that the file never uses as a value, and if no names are
  left, drop the whole import. Here is what that does to two
  innocent-looking lines:
</p>
<pre><code><span class="c">// main.ts</span>
import { Point, len } from "./util";      <span class="c">// Point is an interface</span>
import { plugin } from "./register";      <span class="c">// register.ts logs and registers on load</span>
const p: Point = { x: 3, y: 4 };
console.log(len(p));

<span class="c">// main.js, as tsc emits it with default settings</span>
import { len } from "./util";
const p = { x: 3, y: 4 };
console.log(len(p));</code></pre>
<p>
  Dropping <code>Point</code> is right: <code>util.js</code> has no
  runtime <code>Point</code> to import. But the second import vanished
  too, because <code>plugin</code> is never used as a value, and with it
  went the reason someone wrote it: <code>register.ts</code> no longer
  runs. Polyfills, plugin registration and CSS imports all depend on a
  module running for its side effects, and elision can silently remove
  them. (The bare form, <code>import "./register"</code>, is always
  kept, because it names nothing to drop.)
</p>
<p>
  There is a second problem. To decide that <code>Point</code> is a type,
  tsc read <code>util.ts</code>. A tool that compiles one file at a time,
  such as esbuild, swc or Node's type stripping, cannot do that, so it
  cannot know which names to drop. TypeScript's fix for both problems is
  to let you say it in the source:
</p>
<pre><code>import type { Point } from "./util";       <span class="c">// the whole import is type-only</span>
import { len, type Point } from "./util";  <span class="c">// one name is type-only</span>
export type { Point } from "./util";       <span class="c">// a type-only re-export</span>
export type { Cart, Line };                <span class="c">// type-only local exports</span></code></pre>
<p>
  A type-only import is always removed and may only be used in type
  positions. Use it as a value and the checker stops you, because there
  will be nothing to call:
</p>
<pre><code>import type { len } from "./util";
console.log(len({ x: 1, y: 1 }));

<span class="c">error TS1361: 'len' cannot be used as a value because it was imported using 'import type'.</span></code></pre>

<h3>verbatimModuleSyntax: what you write is what you get</h3>
<p>
  Writing <code>type</code> by hand only helps if you never forget it.
  The <code>verbatimModuleSyntax</code> option makes the rule simple
  enough for any tool to follow: an import or export marked
  <code>type</code> is deleted, and every other import or export is
  emitted exactly as written. No usage analysis, no reading other files.
  The checker then enforces your half of the bargain:
</p>
<pre><code>import { Point, len } from "./util";

<span class="c">error TS1484: 'Point' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.</span></code></pre>
<p>
  With the same option, the side-effect import from the last section
  survives untouched, because <code>plugin</code> is not marked
  <code>type</code>. The two spellings of a type-only import also stop
  being interchangeable. Compare what each one compiles to:
</p>
<pre><code><span class="c">// source</span>
import { type Point as P2 } from "./util";
import type { Point as P3 } from "./util";

<span class="c">// emitted with verbatimModuleSyntax</span>
import {} from "./util";</code></pre>
<p>
  The inline <code>type</code> removes the name but keeps the
  declaration, so <code>util.js</code> is still loaded and its side
  effects still run. The top-level <code>import type</code> removes the
  line completely. Pick the top-level form when you want nothing at run
  time, and the inline form when you also import values from the same
  file.
</p>
<p>
  Re-exports follow the same rule:
  <code>export { Point } from "./util"</code> is an error (TS1205)
  until you write <code>export type</code>. And because the output must
  match the input, the option refuses ES module syntax in a file that
  will be emitted as CommonJS, since that would need rewriting
  <code>import</code> into <code>require</code>:
</p>
<pre><code><span class="c">error TS1295: ECMAScript imports and exports cannot be written in a CommonJS file under 'verbatimModuleSyntax'. ...</span></code></pre>
<p>
  In such a file you write the CommonJS forms TypeScript has always had,
  which compile one to one:
</p>
<pre><code>import util = require("./util");     <span class="c">// emits: const util = require("./util");</span>
export = { ok: true };               <span class="c">// emits: module.exports = { ok: true };</span></code></pre>
<p>
  <code>verbatimModuleSyntax</code> also switches on
  <code>isolatedModules</code>, so it includes the per-file checks from
  B1, and it replaced two older flags that controlled elision
  piecemeal. It suits code that is written as ES modules and compiled by
  any tool; the price is a <code>type</code> keyword on every type-only
  import, which editors add for you.
</p>

<h3>module and moduleResolution</h3>
<p>
  Two options control the checker's half of the picture.
  <code>module</code> says what kind of module system the output targets
  and how each file's format is decided. <code>moduleResolution</code>
  says which algorithm turns a specifier into a file. They come in
  matched pairs, and current compilers reject most mismatches:
</p>
<pre><code><span class="c">error TS5095: Option 'bundler' can only be used when 'module' is set to 'preserve' or to 'es2015' or later.
error TS5110: Option 'module' must be set to 'NodeNext' when option 'moduleResolution' is set to 'NodeNext'.</span></code></pre>
<table>
  <tr><th>Who runs the output</th><th>Settings</th><th>What the checker imitates</th></tr>
  <tr><td>Node, directly</td><td><code>"module": "nodenext"</code> (resolution follows)</td><td>Node's own rules: ES module files need real file names, CommonJS files may guess</td></tr>
  <tr><td>A bundler (Vite, webpack, esbuild and the like)</td><td><code>"module": "preserve"</code>, or <code>"esnext"</code> with <code>"moduleResolution": "bundler"</code></td><td>The forgiving rules bundlers share: no extension needed, folders resolve to <code>index</code></td></tr>
  <tr><td>Older projects</td><td><code>"moduleResolution": "node10"</code> (also spelled <code>"node"</code>)</td><td>Node before ES modules; it ignores the <code>exports</code> field, and newer releases deprecate it</td></tr>
</table>
<p>
  <code>node16</code> and <code>nodenext</code> are the same idea;
  <code>node16</code> is frozen at the behaviour of that Node line, while
  <code>nodenext</code> follows newer Node features as TypeScript adds
  them. Choosing a whole configuration is the job of
  <a href="/typescript/ts-tsconfig-real-projects">Configuring tsconfig for
  real projects</a>; this chapter only needs the difference in how files
  are found.
</p>
<h4>Which format is each file?</h4>
<p>
  Node decides whether a file is an ES module or CommonJS from its
  extension and the nearest <code>package.json</code>, and under
  <code>nodenext</code> the checker copies that: <code>.mts</code> files
  are ES modules and compile to <code>.mjs</code>; <code>.cts</code>
  files are CommonJS and compile to <code>.cjs</code>; a plain
  <code>.ts</code> file follows the <code>"type"</code> field, like a
  <code>.js</code> file would. The same <code>import</code> statement
  is then emitted as <code>import</code> in one project and as
  <code>require</code> in another. Removing <code>"type": "module"</code>
  from a test project turned its output into
  <code>const util_1 = require("./util");</code> with no change to the
  source.
</p>

<h3>Why you import a .ts file as .js</h3>
<p>
  The rule that surprises everyone first: in an ES module under
  <code>nodenext</code>, a file called <code>util.ts</code> is imported
  as <code>"./util.js"</code>. Leave the extension off and the checker
  refuses:
</p>
<pre><code>import { util } from "./util";
import { idx } from "./lib";

<span class="c">error TS2835: Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './util.js'?
error TS2834: Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Consider adding an extension to the import path.</span></code></pre>
<p>
  Two facts produce this rule. First, tsc does not rewrite import
  specifiers when it emits: the string you write is the string Node
  receives. Second, Node's ES module loader does not guess. It does not
  try adding <code>.js</code> and it does not look for
  <code>index.js</code> inside a folder: Node 24 answers
  <code>"./util"</code> with <code>ERR_MODULE_NOT_FOUND</code> and
  <code>"./lib"</code> with <code>ERR_UNSUPPORTED_DIR_IMPORT</code>. So the specifier must
  already name the file that will exist after compiling, and that file
  is <code>util.js</code>. At check time TypeScript maps the name back:
  it strips <code>.js</code> and tries <code>.ts</code>,
  <code>.tsx</code> and <code>.d.ts</code> before <code>.js</code>
  itself. For <code>.mjs</code> it tries <code>.mts</code> and
  <code>.d.mts</code> first, and for <code>.cjs</code> the
  <code>.cts</code> forms.
</p>
<p>
  Bundlers kept the guessing that CommonJS <code>require</code> always
  did, so <code>moduleResolution: "bundler"</code> accepts both
  forms. An extensionless specifier is tried with each extension in turn,
  and if none exists, as a folder with an <code>index</code> file. That
  is why the same import can be correct in a Vite app and an error in a
  Node service.
</p>

<h4>Dry run: six imports from src/app/main.ts</h4>
<p>
  The project holds <code>src/app/util.ts</code>,
  <code>src/lib/index.ts</code>, <code>src/lib/format.d.ts</code> with
  <code>src/lib/format.js</code>, <code>src/config.mts</code> and
  <code>src/date.utils.ts</code>, with <code>"type": "module"</code>.
  Each row traces the checker's search, as
  <code>tsc --traceResolution</code> printed it.
</p>
<table>
  <tr><th>Specifier</th><th><code>nodenext</code> (ES module file)</th><th><code>bundler</code></th></tr>
  <tr><td><code>"./util.js"</code></td><td>strip <code>.js</code>; <code>src/app/util.ts</code> exists: found</td><td>same: <code>util.ts</code></td></tr>
  <tr><td><code>"./util"</code></td><td>no extension: TS2835, "Did you mean './util.js'?"</td><td>try <code>util.ts</code>: found</td></tr>
  <tr><td><code>"../lib"</code></td><td>a folder: TS2834</td><td><code>lib.ts</code>, <code>.tsx</code>, <code>.d.ts</code>, <code>.js</code>, <code>.jsx</code> all missing; then <code>lib/index.ts</code>: found</td></tr>
  <tr><td><code>"../lib/format.js"</code></td><td><code>format.ts</code> no, <code>format.tsx</code> no, <code>format.d.ts</code>: found</td><td>same: <code>format.d.ts</code></td></tr>
  <tr><td><code>"../config.mjs"</code></td><td>strip <code>.mjs</code>; <code>config.mts</code>: found</td><td>same</td></tr>
  <tr><td><code>"../date.utils"</code></td><td><code>.utils</code> is not a file extension Node knows: TS2307, cannot find module</td><td>try <code>date.utils.ts</code>: found</td></tr>
</table>
<p class="sub">
  Two rows deserve a second look. The <code>format.js</code> row shows
  that the checker reads the <code>.d.ts</code> and never the
  <code>.js</code> beside it, which is the picture from the first
  section. The last row shows that a dot in a file name is not an
  extension: under <code>nodenext</code> you must write
  <code>"../date.utils.js"</code>. The "Resolve an import" exercise
  builds this table's logic.
</p>
<p>
  Two options exist for people who want to write <code>.ts</code> in
  their imports. <code>allowImportingTsExtensions</code> accepts
  <code>"./util.ts"</code> but only with <code>noEmit</code> or
  <code>emitDeclarationOnly</code> (TS5096 otherwise), because the
  emitted <code>.js</code> would point at a file that does not exist; it
  suits Node's type stripping and bundlers, which run the
  <code>.ts</code> files themselves. <code>rewriteRelativeImportExtensions</code>
  is the single exception to "tsc never rewrites specifiers": with it,
  <code>"./util.ts"</code> in the source becomes
  <code>"./util.js"</code> in the output. It touches relative paths only.
</p>

<h3>CommonJS interop and esModuleInterop</h3>
<p>
  A CommonJS module exports one value, <code>module.exports</code>, and
  that value can be anything, often a single function:
</p>
<pre><code><span class="c">// node_modules/greet/index.js</span>
module.exports = function greet(name) { return "hi " + name; };
module.exports.version = "1.0";</code></pre>
<p>
  An ES module has a namespace of named exports, one of which may be
  called <code>default</code>. When ES code imports this package, Node
  and bundlers agree on a mapping: the default import is
  <code>module.exports</code> itself. TypeScript's own CommonJS output,
  without the option below, uses a different mapping. It compiles <code>import greet from "greet"</code>
  to <code>require("greet").default</code>, which works for a module
  that tsc compiled (tsc writes <code>exports.default</code> and marks
  the object with <code>__esModule: true</code>) and fails for a
  hand-written one like this, which has no <code>default</code>
  property. It also compiles <code>import * as greet</code> to the bare
  <code>require("greet")</code>, which makes a namespace callable, and no
  real ES module namespace is.
</p>
<p>
  <code>esModuleInterop</code> changes the emitted code to follow the
  Node and bundler mapping, using small helper functions. The default
  import goes through <code>__importDefault</code>:
</p>
<pre><code>var __importDefault = function (mod) {
  return (mod &amp;&amp; mod.__esModule) ? mod : { "default": mod };
};
var greet_1 = __importDefault(require("greet"));
console.log((0, greet_1.default)("ana"));   <span class="c">// hi ana</span></code></pre>
<p>
  A module that tsc compiled carries the flag and is returned as it is.
  Anything else is wrapped, so <code>.default</code> is the whole
  <code>module.exports</code>. (The <code>(0, fn)()</code> call is the
  comma trick from <a href="/notes/this-keyword">The this keyword</a>:
  it calls the function without the module object as
  <code>this</code>.) Namespace imports go through
  <code>__importStar</code>, which copies the module's own properties
  onto a fresh object, as live getters, and sets <code>default</code> to
  the module itself.
</p>
<figure>
  <svg viewBox="0 0 680 250" class="dg" role="img" aria-label="__importDefault returns a module compiled by tsc unchanged, and wraps any other CommonJS value as the default property of a new object">
    <g class="rough">
      <rect class="box" x="20" y="30" width="200" height="70" rx="8" />
      <rect class="boxy" x="250" y="30" width="180" height="70" rx="8" />
      <rect class="boxg" x="460" y="30" width="200" height="70" rx="8" />
      <rect class="box" x="20" y="150" width="200" height="70" rx="8" />
      <rect class="boxy" x="250" y="150" width="180" height="70" rx="8" />
      <rect class="boxg" x="460" y="150" width="200" height="70" rx="8" />
    </g>
    <line class="ln" x1="220" y1="65" x2="246" y2="65" marker-end="url(#arrow)" />
    <line class="ln" x1="430" y1="65" x2="456" y2="65" marker-end="url(#arrow)" />
    <line class="ln" x1="220" y1="185" x2="246" y2="185" marker-end="url(#arrow)" />
    <line class="ln" x1="430" y1="185" x2="456" y2="185" marker-end="url(#arrow)" />
    <text class="lbl" x="120" y="62" text-anchor="middle" style="font-size:15px">module.exports = greet</text>
    <text class="sm" x="120" y="84" text-anchor="middle">hand-written CommonJS</text>
    <text class="lbl" x="340" y="62" text-anchor="middle" style="font-size:15px">__esModule?</text>
    <text class="sm rd" x="340" y="84" text-anchor="middle">no: wrap it</text>
    <text class="lbl" x="560" y="62" text-anchor="middle" style="font-size:15px">{ default: greet }</text>
    <text class="sm gr" x="560" y="84" text-anchor="middle">.default is the function</text>
    <text class="lbl" x="120" y="182" text-anchor="middle" style="font-size:15px">exports.default = fn</text>
    <text class="sm" x="120" y="204" text-anchor="middle">compiled by tsc, flag set</text>
    <text class="lbl" x="340" y="182" text-anchor="middle" style="font-size:15px">__esModule?</text>
    <text class="sm gr" x="340" y="204" text-anchor="middle">yes: leave it</text>
    <text class="lbl" x="560" y="182" text-anchor="middle" style="font-size:15px">the same object</text>
    <text class="sm gr" x="560" y="204" text-anchor="middle">.default already exists</text>
  </svg>
  <figcaption>The flag tells the helper whether the module already speaks ES module shape. Without it, the whole CommonJS value becomes the default export.</figcaption>
</figure>
<p>
  The option also changes the checker, so it agrees with the new output.
  For a package typed with <code>export =</code>, a default import
  without the option is refused (TS1259, "can only be default-imported
  using the 'esModuleInterop' flag"), and with it a namespace import can
  no longer be called (TS2349, "This expression is not callable"),
  because at run time it will be an object. A related flag,
  <code>allowSyntheticDefaultImports</code>, changes only the checker.
  Turned on alone, it let the default import type-check, tsc still
  emitted <code>greet_1.default</code>, and Node printed
  <code>TypeError: (0 , greet_1.default) is not a function</code>. That
  combination only makes sense when another tool, such as a bundler,
  does the conversion. <code>module: "nodenext"</code> and
  <code>"preserve"</code> both turn <code>esModuleInterop</code> on,
  so in new projects you mostly meet it as a default to leave alone.
</p>
<p>
  This block runs both versions of the compiled JavaScript against a
  fake <code>require</code>. Change <code>greetPackage</code> into a module
  compiled by tsc (an object with <code>__esModule: true</code> and a
  <code>default</code>) and both versions work.
</p>
<div class="try">
  <pre><code><span class="c">// A hand-written CommonJS package: one function with a property on it.</span>
const greetPackage = function greet(name) {
  return "hi " + name;
};
greetPackage.version = "1.0";

function require(name) {
  if (name === "greet") return greetPackage;
  throw new Error("Cannot find module " + name);
}

<span class="c">// import greet from "greet", compiled with no interop</span>
const greet_1 = require("greet");
try {
  console.log(greet_1.default("ana"));
} catch (err) {
  console.log("without interop:", err.message);
}

<span class="c">// the same import, compiled with esModuleInterop</span>
function __importDefault(mod) {
  return mod &amp;&amp; mod.__esModule ? mod : { default: mod };
}
const greet_2 = __importDefault(require("greet"));
console.log("with interop:", greet_2.default("ana"), greet_2.default.version);</code></pre>
</div>

<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function importDefault(mod: any) {
  return mod &amp;&amp; mod.__esModule ? mod : { default: mod };
}

const fromTsc = { __esModule: true, default: "built by tsc" };
const plainFn = function legacy() {};
const handRolled = { default: "set by hand" };

console.log(importDefault(fromTsc).default);
console.log(typeof importDefault(plainFn).default);
console.log(typeof importDefault(handRolled).default);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>built by tsc / function / string</code></li>
    <li data-choice="b"><code>built by tsc / function / object</code></li>
    <li data-choice="c"><code>undefined / function / string</code></li>
    <li data-choice="d"><code>built by tsc / object / object</code></li>
  </ul>
  <div class="predict__why">
    <p>
      <code>fromTsc</code> has the flag, so it comes back unchanged and
      its own <code>default</code> is read. <code>plainFn</code> has no
      flag, so it is wrapped and <code>.default</code> is the function.
      <code>handRolled</code> has a <code>default</code> property but no
      flag, so it is wrapped too: <code>.default</code> is the whole
      object, and the string sits at <code>.default.default</code>. That
      "default of a default" is what you meet when a CommonJS package
      sets <code>exports.default</code> by hand without
      <code>__esModule</code>.
    </p>
  </div>
</div>

<h3>Declaration files and what declare means</h3>
<p>
  A <b>declaration file</b>, ending in <code>.d.ts</code>, contains
  types and nothing else. It produces no output; it describes JavaScript
  that exists somewhere else. You have used them since B1 without
  looking: <code>lib.dom.d.ts</code> describes the browser, and every
  package with types ships some.
</p>
<p>
  The keyword that makes this possible is <code>declare</code>. It tells
  the checker "this exists at run time, but something other than this
  file creates it: check uses of it, and emit nothing". Inside a
  <code>.d.ts</code> every declaration is in that "ambient" state, so a
  value has a type but no body, and an attempt to give it one is an
  error:
</p>
<pre><code><span class="c">// bad.d.ts</span>
export declare const limit: number = 10;
export function twice(n: number): number { return n * 2; }

<span class="c">error TS1039: Initializers are not allowed in ambient contexts.
error TS1183: An implementation cannot be declared in ambient contexts.</span></code></pre>
<p>
  You can also use <code>declare</code> in an ordinary <code>.ts</code>
  file, for a global that a build tool or a <code>&lt;script&gt;</code>
  tag provides. It costs nothing at run time, and it also protects
  nothing at run time:
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>declare const BUILD_ID: string;

console.log(typeof BUILD_ID);
try {
  console.log(BUILD_ID.length);
} catch (err) {
  console.log(err.name);
}</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>string / 0</code></li>
    <li data-choice="b"><code>undefined / TypeError</code></li>
    <li data-choice="c"><code>undefined / ReferenceError</code></li>
    <li data-choice="d"><code>It does not compile: BUILD_ID is never assigned</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The <code>declare</code> line compiles to nothing, so at run time
      there is no <code>BUILD_ID</code> anywhere. <code>typeof</code> is
      the one operator allowed on an undeclared name and gives
      <code>"undefined"</code>; reading the name itself throws a
      <code>ReferenceError</code>. The checker accepted both lines,
      because <code>declare</code> told it the variable exists. A
      declaration is a promise you make, and only the running program
      finds out whether it was true.
    </p>
  </div>
</div>
<h4>Writing one by hand</h4>
<p>
  The usual reason to write a <code>.d.ts</code> is a JavaScript file
  you cannot or will not convert. Put the declaration next to it with
  the same base name, and the checker reads it whenever something
  imports the <code>.js</code> (the <code>format.js</code> row of the
  dry run):
</p>
<pre><code><span class="c">// src/lib/format.js (unchanged JavaScript)</span>
export function fmt(n, opts) { ... }
export const VERSION = "2.1";

<span class="c">// src/lib/format.d.ts</span>
export interface FmtOptions {
  digits?: number;
  currency?: string;
}
export declare function fmt(n: number, opts?: FmtOptions): string;
export declare function fmt(n: bigint): string;     <span class="c">// overloads work as in B3</span>
export declare const VERSION: string;</code></pre>
<p>
  Nothing compares this file with <code>format.js</code>. If someone
  renames <code>fmt</code> in the JavaScript, the build stays green and
  the call fails when it runs: the dashed line in the first figure. Keep
  hand-written declarations small and close to the code, and prefer
  converting the file when it changes often. For a CommonJS file whose
  <code>module.exports</code> is a single value, the declaration uses
  <code>export =</code>, as the <code>greet</code> package's does:
</p>
<pre><code>declare function greet(name: string): string;
declare namespace greet {
  const version: string;
}
export = greet;</code></pre>
<p>
  The <code>namespace</code> there adds <code>version</code> to the
  function; the namespaces section explains why that works. Types for
  packages that ship none, through <code>@types</code> and
  DefinitelyTyped, are covered in
  <a href="/typescript/ts-third-party-types">Working with third-party
  types</a>.
</p>

<h3>Ambient modules and wildcard declarations</h3>
<p>
  Bundlers can import files that are not JavaScript at all. In a Vite or
  webpack project, <code>import logo from "./logo.svg"</code> gives you
  a URL string. The checker knows nothing about that and searches for a
  TypeScript file:
</p>
<pre><code><span class="c">error TS2307: Cannot find module './logo.svg' or its corresponding type declarations.</span></code></pre>
<p>
  An <b>ambient module declaration</b> describes a module by name
  instead of by file. With a <code>*</code> in the name it describes
  every module whose name matches:
</p>
<pre><code><span class="c">// src/env.d.ts: no imports or exports, so this file is a script</span>
declare module "*.svg" {
  const src: string;
  export default src;
}
declare module "*.module.css" {
  const classes: { readonly [name: string]: string };
  export default classes;
}
declare module "legacy-lib";     <span class="c">// shorthand: everything imported from it is any</span></code></pre>
<p>
  Now <code>logo</code> is a <code>string</code>. The last line is an
  escape hatch for an untyped package: it silences TS2307 and gives up
  all checking of that package, so use it as a stopgap only. Many
  bundler starter projects ship a file like this already, often pulled
  in with a triple-slash directive (two sections down).
</p>
<p>
  The checker picks between declarations by a fixed rule. An exact name,
  such as <code>declare module "legacy-lib"</code>, is used before any
  file is searched for. A pattern is used only when the search finds
  nothing: with <code>declare module "*"</code> in scope, a real package
  still got its own types. Among matching patterns, the one with the
  longest text <em>before</em> the star wins, and ties go to the one
  declared first. So <code>"icons/*.svg"</code> beats <code>"*.svg"</code>
  wherever they sit, but <code>"*.module.css"</code> and
  <code>"*.css"</code> tie (both start with nothing), and if
  <code>"*.css"</code> comes first in the file it wins for
  <code>styles.module.css</code> too. Declare the narrower pattern
  first. The "Pick the ambient module" exercise implements the rule.
</p>
<p>
  One condition trips people up: these declarations must live in a
  script. In a file with an import or export, <code>declare module</code>
  means something else (the next section) and a pattern fails with
  <code>TS2664: Invalid module name in augmentation, module '*.svg'
  cannot be found</code>. The file must also be part of the program,
  through <code>include</code> or <code>files</code> in
  <code>tsconfig.json</code>.
</p>

<h3>Augmenting globals and other people's modules</h3>
<p>
  <a href="/typescript/ts-interfaces-aliases">Interfaces &amp; type
  aliases</a> introduced declaration merging and added
  <code>appVersion</code> to <code>Window</code> inside
  <code>declare global</code>, and <a href="/typescript/ts-dom-json">Working
  with the DOM &amp; JSON</a> used it for custom events. The rule behind
  both: <code>declare global</code> reaches out of a module into the
  global scope, so it is only allowed in a module. In a script you are
  already global, and the checker says so: <code>TS2669: Augmentations
  for the global scope can only be directly nested in external modules
  or ambient module declarations.</code>
</p>
<p>
  <b>Module augmentation</b> does the same for a package's exports. A
  common case is a web framework whose middleware attaches the logged-in
  user to the request object. The framework's <code>Request</code>
  interface has no <code>user</code>, so you add one:
</p>
<pre><code><span class="c">// src/types/webkit.d.ts</span>
import "webkit";                  <span class="c">// makes this file a module</span>

declare module "webkit" {
  interface Request {
    user?: { id: string };        <span class="c">// merged into the package's Request</span>
  }
}

<span class="c">// src/app.ts</span>
import { handle } from "webkit";
handle((req) =&gt; console.log(req.url, req.user?.id));   <span class="c">// both known</span></code></pre>
<p>
  Inside a module, <code>declare module "webkit"</code> means "add to
  the module that <code>"webkit"</code> resolves to", and the name must
  resolve (TS2664 otherwise). Only declarations that can merge can be
  extended, which in practice means interfaces (a class can be extended
  through an interface of the same name), namespaces and enums. A type
  alias cannot be reopened, so augmenting <code>type Options</code> gives
  <code>TS2300: Duplicate identifier 'Options'</code>. And like every
  declaration, the augmentation is a promise: some middleware must
  really set <code>req.user</code>, which is why the property is
  optional.
</p>
<p>
  Now remove the first line. Without <code>import "webkit"</code> the
  file is a script, and in a script <code>declare module "webkit"</code>
  is an ambient module declaration: an exact name, which the previous
  section said is used before any file is searched. It replaces the
  package's types instead of adding to them, and every other import
  breaks:
</p>
<pre><code><span class="c">app.ts(1,10): error TS2305: Module '"webkit"' has no exported member 'handle'.</span></code></pre>
<p>
  One missing line changes "add a field" into "this package exports only
  an interface". When an augmentation behaves oddly, check first whether
  its file is a module.
</p>

<h3>Namespaces: when they still matter</h3>
<p>
  TypeScript is older than ES modules, and it had its own way to group
  code: the <code>namespace</code> (originally called an internal
  module). A namespace is a named object built by a function that runs
  immediately; exported members become properties of the object, and
  everything else stays private inside the function.
</p>
<pre><code><span class="c">// source</span>
namespace Units {
  const factor = 2.54;
  export function toCm(inches: number) { return inches * factor; }
}

<span class="c">// emitted</span>
var Units;
(function (Units) {
    const factor = 2.54;
    function toCm(inches) { return inches * factor; }
    Units.toCm = toCm;
})(Units || (Units = {}));</code></pre>
<p>
  The <code>Units || (Units = {})</code> part lets a second
  <code>namespace Units</code> block, even in another script file, add
  to the same object. Each block gets its own function, so a
  non-exported member of one block is invisible to the other.
</p>
<div class="predict" data-answer="b" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>namespace Units {
  const factor = 2.54;
  export function toCm(inches: number) {
    return inches * factor;
  }
}
namespace Units {
  export const label = "units";
}

console.log(Object.keys(Units).join(","));
console.log(Units.toCm(2));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>factor,toCm,label / 5.08</code></li>
    <li data-choice="b"><code>toCm,label / 5.08</code></li>
    <li data-choice="c"><code>label / TypeError: Units.toCm is not a function</code></li>
    <li data-choice="d"><code>toCm / 5.08</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both blocks write onto the same object, so it holds both exported
      names: <code>toCm</code> first, then <code>label</code>.
      <code>factor</code> is a local of the first block's function and
      never becomes a property, yet <code>toCm</code> still reads it
      through its closure. The second block does not replace the first;
      it reuses the object, thanks to <code>Units || (Units = {})</code>.
    </p>
  </div>
</div>
<p>
  ES modules replaced namespaces for application code. A module is a
  real file in a dependency graph that Node, browsers and bundlers all
  understand, a bundler can drop exports nobody imports, and modules are
  part of JavaScript rather than TypeScript. A value namespace, on the
  other hand, is code that TypeScript generates, so it is refused by
  <code>erasableSyntaxOnly</code> (TS1294) and by Node's type stripping,
  just like the enums in <a href="/typescript/ts-enums-literals">Enums &amp;
  literal types</a>. A namespace that holds only types emits nothing and
  passes both.
</p>
<p>
  Three uses remain, all about describing rather than organising:
</p>
<ul>
  <li><b>Declarations for global libraries.</b> A library loaded with a
  script tag that defines <code>google.maps.Map</code> is described with
  <code>declare namespace google.maps { ... }</code> in a
  <code>.d.ts</code>. Nothing is emitted.</li>
  <li><b>Adding properties to a function or class.</b> A namespace merges
  with a function or class of the same name, which is how the
  <code>greet</code> declaration gave a function a
  <code>version</code> property.</li>
  <li><b>Grouping related types</b> under one name, such as
  <code>Api.Request</code> and <code>Api.Response</code>. Type-only, so
  erasable, though a module with named type exports usually reads just
  as well.</li>
</ul>

<h3>Triple-slash directives</h3>
<p>
  A triple-slash directive is a comment of a special form at the very
  top of a file, before any statement, that adds something to the
  program. Elsewhere in the file it is an ordinary comment.
</p>
<pre><code>/// &lt;reference types="node" /&gt;           <span class="c">// include an @types package (here @types/node)</span>
/// &lt;reference path="./globals.d.ts" /&gt;   <span class="c">// include another file</span>
/// &lt;reference lib="es2022" /&gt;            <span class="c">// include a built-in lib file</span></code></pre>
<p>
  They come from before ES modules, when a file had no other way to say
  what it depended on. In application code, imports and the
  <code>types</code>, <code>lib</code> and <code>include</code> options
  in <code>tsconfig.json</code> do the same job in one visible place.
  You still meet directives in published <code>.d.ts</code> files, which
  use them to pull in the types they rely on, and in files that
  frameworks generate to load their ambient declarations.
</p>

<h3>Generating declaration files</h3>
<p>
  You rarely write a <code>.d.ts</code> for your own TypeScript. With
  <code>"declaration": true</code>, tsc writes one beside every
  <code>.js</code> it emits:
</p>
<pre><code><span class="c">// cart.ts</span>
const TAX = 0.2;
interface Line { price: number; qty: number }
export interface Cart { lines: Line[] }
export function total(cart: Cart) {
  return cart.lines.reduce((s, l) =&gt; s + l.price * l.qty, 0) * (1 + TAX);
}
export class Basket {
  private items: string[] = [];
  add(item: string) { this.items.push(item); return this; }
}

<span class="c">// cart.d.ts, as tsc wrote it</span>
interface Line {
    price: number;
    qty: number;
}
export interface Cart {
    lines: Line[];
}
export declare function total(cart: Cart): number;
export declare class Basket {
    private items;
    add(item: string): this;
}
export {};</code></pre>
<p>
  Bodies are gone. The inferred return types are written out
  (<code>number</code>, <code>this</code>), which is why generating
  declarations needs the full checker. <code>TAX</code> is gone because
  no exported type mentions it; <code>Line</code> stays, unexported,
  because <code>Cart</code> does. The private field keeps its name but
  loses its type: other code may not use it, but the checker still
  needs to know it exists, because a private member changes which
  objects count as a <code>Basket</code>.
</p>
<p>
  Three related options. <code>emitDeclarationOnly</code> writes the
  <code>.d.ts</code> files and no JavaScript, for projects where a
  bundler or another compiler produces the code.
  <code>declarationMap</code> writes <code>.d.ts.map</code> files so
  "go to definition" in an editor lands in your <code>.ts</code> source,
  not in the declaration. <code>isolatedDeclarations</code> requires an
  explicit type on every export whose type would otherwise have to be
  inferred, so a tool can write each
  <code>.d.ts</code> from one file without running the checker:
</p>
<pre><code><span class="c">cart.ts(4,17): error TS9007: Function must have an explicit return type annotation with --isolatedDeclarations.
cart.ts(10,3): error TS9008: Method must have an explicit return type annotation with --isolatedDeclarations.</span></code></pre>
<p>
  It is the declaration version of <code>isolatedModules</code>: more
  typing for you, and in return any fast per-file tool can do the work.
  Pointing <code>package.json</code> at the generated files is part of
  publishing a package, covered in
  <a href="/typescript/ts-third-party-types">Working with third-party
  types</a>.
</p>

<h3>Interview questions</h3>
<p>
  Module questions are usually asked as "why did this break", because
  most people meet these rules through an error. Each answer below
  names the mechanism first and the fix second.
</p>

<h4>1. What does verbatimModuleSyntax do, and why turn it on?</h4>
<p>
  <b>Model answer.</b> "It makes the emitted imports and exports match
  the source exactly. Anything marked <code>type</code> is deleted;
  everything else stays, even if it looks unused. That removes the old
  elision guesswork, which could silently drop a side-effect import, and
  it means a per-file tool such as esbuild or Node's type stripping
  produces the same output tsc would. The cost is marking every
  type-only import, and the checker tells you where with TS1484."
</p>
<p>
  <b>Follow-up: what is the difference between <code>import type { A }</code>
  and <code>import { type A }</code>?</b> "Under
  <code>verbatimModuleSyntax</code> the first disappears completely.
  The second removes <code>A</code> but keeps the declaration, so it
  becomes <code>import {} from "./a"</code> and the module still loads
  and runs its side effects. I use the top-level form when I want
  nothing at run time, and the inline form when the same line also
  imports values."
</p>

<h4>2. Why does a TypeScript file import "./util.js" when the file is util.ts?</h4>
<p>
  <b>Model answer.</b> "Because tsc does not rewrite specifiers, so the
  string I write is the string Node sees, and Node runs
  <code>util.js</code>, the compiled file. Node's ES module loader does
  not guess extensions. At check time TypeScript strips the
  <code>.js</code> and finds <code>util.ts</code>, so both lookups agree.
  That is <code>moduleResolution: nodenext</code>."
</p>
<p>
  <b>Follow-up: when can you leave the extension off?</b> "When a
  bundler builds the code. Bundlers try extensions and
  <code>index</code> files, and <code>moduleResolution: "bundler"</code>
  tells the checker to do the same. In a CommonJS file under
  <code>nodenext</code> it also works, because <code>require</code>
  guesses. If Node runs <code>.ts</code> directly, I can write
  <code>.ts</code> with <code>allowImportingTsExtensions</code> and
  <code>noEmit</code>, or let <code>rewriteRelativeImportExtensions</code>
  turn them into <code>.js</code> on emit."
</p>

<h4>3. You added user to a framework's Request type, and now every import from the framework fails. Why?</h4>
<p>
  <b>Model answer.</b> "The file with <code>declare module "webkit"</code>
  has no import or export, so it is a script. In a script that line
  declares an ambient module, which takes priority over the real
  package, so the package now exports only my interface. Adding
  <code>import "webkit"</code> or <code>export {}</code> makes the
  file a module, and the block becomes an augmentation that merges into
  the real <code>Request</code>."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Candidates often answer "the augmentation file is not included in the
  build". That gives a different symptom: <code>req.user</code> is
  unknown while everything else still works. Errors on imports that
  worked before, such as TS2305 "has no exported member", point at the
  script-versus-module problem.
</div>
<p>
  <b>Follow-up: how do you make sure an augmentation is picked up?</b>
  "Keep it in a file under the <code>include</code> paths, often
  <code>src/types/</code>, make sure it is a module, and use the exact
  name the imports use. Then extend only interfaces, because type
  aliases cannot merge, and keep added fields optional unless something
  guarantees they are set."
</p>

<h4>4. What does esModuleInterop change?</h4>
<p>
  <b>Model answer.</b> "Both the output and the checker. In CommonJS
  output, default imports go through <code>__importDefault</code>,
  which wraps a module without the <code>__esModule</code> flag as
  <code>{ default: module.exports }</code>, and namespace imports go
  through <code>__importStar</code>, which builds a fresh object. That
  matches how Node and bundlers import CommonJS. The checker then allows
  default imports of <code>export =</code> modules and stops you calling
  a namespace import."
</p>
<p>
  <b>Follow-up: why does <code>import * as express from "express";
  express()</code> fail?</b> "A namespace import is an object of
  exports, never a function. Without the flag tsc compiled it to the
  bare <code>require</code> result, which happened to be callable, so
  old code did this. With the flag, TS2349 stops it, and at run time
  <code>__importStar</code> returns an object. The fix is
  <code>import express from "express"</code>."
</p>

<p><b>How to recognise a module question in the wild:</b></p>
<ul>
  <li>TS2307 "Cannot find module" for a file or package you can see on disk, or for an asset such as <code>.svg</code> or <code>.css</code>.</li>
  <li>TS2835 or TS2834 asking for an extension, or <code>ERR_MODULE_NOT_FOUND</code> from Node after a clean build.</li>
  <li><code>x.default is not a function</code>, or <code>.default.default</code> in code: a CommonJS interop mismatch.</li>
  <li>A side effect (a plugin, a polyfill, a stylesheet) that stopped happening after a compiler or bundler change.</li>
  <li>An augmentation that is ignored, or one that breaks every other import from the same package.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Every import is
  resolved twice: by the checker for types and by the runtime for code.
  <code>moduleResolution</code> makes the checker copy the runtime, which
  is why Node projects write <code>.js</code> and bundler projects need
  not. Type-only imports and <code>verbatimModuleSyntax</code> decide
  what survives erasure. A <code>.d.ts</code> and anything
  <code>declare</code>d is a promise about JavaScript the checker cannot
  see, and whether <code>declare module</code> adds to a package or
  replaces it depends on whether its file is a module."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Say what makes a file a module or a script, and name two features whose meaning changes with it.</li>
    <li>Explain how import elision lost a side-effect import, and what <code>import type</code>, <code>import { type X }</code> and <code>verbatimModuleSyntax</code> each do about it.</li>
    <li>Trace an extensionless import, a folder import and a <code>.js</code> import under <code>nodenext</code> and under <code>bundler</code>.</li>
    <li>Explain why a <code>.ts</code> file is imported as <code>.js</code>, and name the two options that let you write <code>.ts</code>.</li>
    <li>Write <code>__importDefault</code> from memory and say what <code>esModuleInterop</code> changes in the checker.</li>
    <li>Say what <code>declare</code> emits and what happens at run time when the promise is false.</li>
    <li>Declare a wildcard module for an asset type, and say which declaration wins when several patterns match.</li>
    <li>Augment a package's interface and explain why the same block in a script replaces the package's types.</li>
    <li>Say what a value namespace compiles to, why it fails <code>erasableSyntaxOnly</code>, and where namespaces are still the right tool.</li>
    <li>Read a generated <code>.d.ts</code> and explain what <code>isolatedDeclarations</code> asks of you.</li>
  </ul>
</div>`,
};
