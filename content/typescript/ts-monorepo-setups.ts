import type { Chapter } from "../types";

export const tsMonorepoSetups: Chapter = {
  id: "ts-monorepo-setups",
  num: "A7",
  title: "Monorepo & multi-package setups",
  short: "Monorepo setups",
  levels: ["advanced"],
  prerequisites: [
    "ts-modules-declarations",
    "ts-tsconfig-real-projects",
    "ts-third-party-types",
    "ts-structural-vs-nominal",
  ],
  practice: [
    "ex-tsmono-build-order",
    "ex-tsmono-affected",
    "ex-tsmono-workspace-protocol",
    "ex-tsmono-version-drift",
    "ex-tsmono-task-hash",
  ],
  ready: true,
  subtitle:
    "Several TypeScript packages in one repository: linking them by name, choosing between source and built output, building in the right order, and checking only what a change can break.",
  body: `<h3>Why one repository holds several packages</h3>
<p>
  A React app lives in one repository, a Node API in another, and both
  need a <code>User</code> type.
  The API returns it as JSON; the app reads it. The cheapest way to
  share the type is to copy it, and the copy is correct exactly until
  someone adds a field on one side. From then on the two definitions
  drift, the compiler on each side is happy, and the mismatch shows up
  at run time, as an <code>undefined</code> on a screen.
</p>
<p>
  The next fix is to publish the type as a package. Now every change to
  <code>User</code> means: edit the types repository, bump its version,
  publish, then upgrade the app and the API, each in its own pull
  request. People stop doing that for small changes, and the drift comes
  back in slower motion.
</p>
<p>
  A <b>monorepo</b> puts the app, the API and the shared code in one
  repository as separate <b>packages</b>, each with its own
  <code>package.json</code>. The shared type lives in one package, and
  both the app and the API import it by name. One pull request can
  change the type and every use of it, and the type checker sees all of
  them at once: if the API stops sending a field the app reads, the app
  fails to compile in the same change. That is the main reason
  TypeScript teams reach for a monorepo.
</p>
<p>
  Two smaller reasons follow: <b>atomic changes</b> (renaming a shared
  function and fixing its forty callers is one commit) and a <b>one
  version policy</b> (every package uses the same React, Zod and
  TypeScript, so no type works in one package and fails in the next).
  The costs are real too: every tool must understand several packages,
  a CI that checks everything on every push slows down with each package
  added, and boundaries are easy to cross by accident. Most of this
  chapter is about paying those costs well.
</p>
<p>
  The running example has five packages:
</p>
<pre><code>acme/
  package.json              <span class="c">// the root: private, lists the workspaces</span>
  tsconfig.base.json
  packages/
    shared/                 <span class="c">// @acme/shared: Money, User, validation</span>
    ui/                     <span class="c">// @acme/ui: React components, uses shared</span>
    api-client/             <span class="c">// @acme/api-client: typed fetch calls, uses shared</span>
  apps/
    web/                    <span class="c">// @acme/web: the React app, uses ui and api-client</span>
    server/                 <span class="c">// @acme/server: the Node API, uses shared</span></code></pre>

<h3>Workspaces: packages linked by name</h3>
<p>
  The first job is to make <code>import { format } from "@acme/shared"</code>
  work inside <code>apps/server</code> without publishing anything. A
  <b>workspace</b> manager does it. You tell the package manager which
  folders hold packages, and on install it links each one into
  <code>node_modules</code> under its package name. npm and Yarn read a
  <code>"workspaces"</code> field in the root <code>package.json</code>;
  pnpm reads a <code>pnpm-workspace.yaml</code> file:
</p>
<pre><code><span class="c">// package.json at the root (npm, Yarn)</span>
{ "name": "acme", "private": true, "workspaces": ["packages/*", "apps/*"] }

<span class="c"># pnpm-workspace.yaml at the root (pnpm)</span>
packages:
  - "packages/*"
  - "apps/*"</code></pre>
<p>
  After <code>npm install</code>, the root <code>node_modules</code>
  holds symbolic links, not copies:
</p>
<pre><code>$ ls -l node_modules/@acme
server -&gt; ../../apps/server
shared -&gt; ../../packages/shared</code></pre>
<p>
  Node and TypeScript both walk up from the importing file looking for
  <code>node_modules/@acme/shared</code>, find the link, and follow it to
  the live folder, so an edit in <code>packages/shared</code> is visible
  to every consumer with no reinstall. The link is named after the
  <code>name</code> field in the package's <code>package.json</code>,
  not after its folder.
</p>
<p>
  The managers differ in <em>where</em> they put links. npm
  <b>hoists</b> every workspace package into the root
  <code>node_modules</code>, so any package can import any other,
  declared or not. pnpm links a package only into the
  <code>node_modules</code> of packages that declare it: in the pnpm
  version of the example, <code>apps/web/node_modules/@acme</code>
  contains only <code>ui</code>. An undeclared import of
  <code>@acme/shared</code> from <code>web</code>, a <b>phantom
  dependency</b>, works by accident under npm and fails at once under
  pnpm. Failing is better: the graph in the <code>package.json</code>
  files is then the real graph, and every tool in this chapter reads it.
</p>

<h4>The workspace: protocol</h4>
<p>
  How should <code>apps/server/package.json</code> declare its
  dependency on <code>@acme/shared</code>? With npm workspaces you write
  an ordinary range such as <code>"*"</code> or <code>"^1.0.0"</code>,
  and npm links the workspace copy if its version satisfies the range.
  If it does not, npm may quietly install a copy from the registry
  instead, which is rarely what anyone meant.
</p>
<p>
  pnpm and Yarn (version 2 and later) add the <b>workspace protocol</b>,
  which says "this must be the workspace package, never the registry":
</p>
<pre><code>"dependencies": {
  "@acme/shared": "workspace:^",
  "@acme/ui": "workspace:*"
}</code></pre>
<p>
  If no workspace package has that name, install fails instead of
  downloading something. npm does not understand the protocol at all:
</p>
<pre><code>$ npm install
npm error code EUNSUPPORTEDPROTOCOL
npm error Unsupported URL Type "workspace:": workspace:*</code></pre>
<p>
  So the protocol is tied to the manager. The classic Yarn 1 does not
  accept it either. What the protocol turns into when a package is
  published is covered in the publishing section below.
</p>

<h4>One version policy</h4>
<p>
  External dependencies drift too. If <code>web</code> declares
  <code>zod</code> at <code>^3.22.0</code> and <code>server</code> at
  <code>^4.0.0</code>, a schema built with one copy may reach code that
  expects the other. A one version policy declares each external
  dependency with one range across the repository. pnpm's
  <b>catalogs</b> enforce it: the range is written once in
  <code>pnpm-workspace.yaml</code>, packages write
  <code>"zod": "catalog:"</code>, and packing replaces that with the real
  range. Elsewhere, a script that reports differing ranges does the job;
  it is one of the exercises.
</p>

<h3>Two ways to consume an internal package</h3>
<p>
  Once <code>@acme/shared</code> resolves, a second question decides
  almost everything else: when <code>server</code> imports it, what does
  the compiler read? There are two answers, and the package's
  <code>exports</code> field (from
  <a href="/typescript/ts-third-party-types">Working with third-party
  types</a>) is where you choose.
</p>
<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="Two routes from an import of @acme/shared. The source route resolves exports to src/index.ts, and the consumer checks and compiles that source itself. The built route resolves exports to dist/index.d.ts and dist/index.js, which tsc -b wrote earlier from src.">
    <g class="rough">
      <rect class="boxy" x="220" y="16" width="240" height="52" rx="8" />
      <rect class="box" x="30" y="120" width="270" height="52" rx="8" />
      <rect class="box" x="380" y="120" width="270" height="52" rx="8" />
      <rect class="boxg" x="30" y="240" width="270" height="70" rx="8" />
      <rect class="boxg" x="380" y="240" width="270" height="70" rx="8" />
    </g>
    <text class="lbl" x="340" y="40" text-anchor="middle">import { format } from</text>
    <text class="lbl" x="340" y="60" text-anchor="middle">"@acme/shared"</text>
    <text class="lbl" x="165" y="143" text-anchor="middle">exports "." points at</text>
    <text class="lbl" x="165" y="163" text-anchor="middle">./src/index.ts</text>
    <text class="lbl" x="515" y="143" text-anchor="middle">exports "." points at</text>
    <text class="lbl" x="515" y="163" text-anchor="middle">./dist/index.d.ts + .js</text>
    <text class="lbl" x="165" y="264" text-anchor="middle">consumer reads the source</text>
    <text class="sm" x="165" y="284" text-anchor="middle">checked with the consumer's options;</text>
    <text class="sm" x="165" y="300" text-anchor="middle">the consumer's bundler compiles it</text>
    <text class="lbl" x="515" y="264" text-anchor="middle">consumer reads declarations</text>
    <text class="sm" x="515" y="284" text-anchor="middle">must be built first (tsc -b);</text>
    <text class="sm" x="515" y="300" text-anchor="middle">can be stale if it is not</text>
    <line class="ln" x1="290" y1="68" x2="190" y2="116" marker-end="url(#arrow)" />
    <line class="ln" x1="390" y1="68" x2="490" y2="116" marker-end="url(#arrow)" />
    <line class="lng" x1="165" y1="172" x2="165" y2="236" marker-end="url(#arrow)" />
    <line class="lng" x1="515" y1="172" x2="515" y2="236" marker-end="url(#arrow)" />
    <text class="sm" x="110" y="96">source route</text>
    <text class="sm" x="470" y="96">built route</text>
  </svg>
  <figcaption>The same import, two package.json files. Which one the package has decides what the consumer's compiler reads, what must run first, and what can go stale.</figcaption>
</figure>

<h3>Consuming source</h3>
<p>
  In the source route, the package points its <code>exports</code> at
  its own TypeScript files:
</p>
<pre><code><span class="c">// packages/shared/package.json</span>
{
  "name": "@acme/shared",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    ".": { "types": "./src/index.ts", "default": "./src/index.ts" }
  }
}</code></pre>
<p>
  There is no build step for <code>shared</code>. When
  <code>server</code>'s compiler resolves the import,
  <code>--traceResolution</code> shows it landing on the source:
</p>
<pre><code>File '.../node_modules/@acme/shared/src/index.ts' exists - use it as a name resolution result.
Resolving real path for '.../node_modules/@acme/shared/src/index.ts', result '.../packages/shared/src/index.ts'.
======== Module name '@acme/shared' was successfully resolved to '.../packages/shared/src/index.ts' with Package ID '@acme/shared/src/index.ts@1.0.0'. ========</code></pre>
<p>
  This needs a <code>moduleResolution</code> that reads
  <code>exports</code> (<code>node16</code>, <code>nodenext</code> or
  <code>bundler</code>, as <a href="/typescript/ts-modules-declarations">Modules
  &amp; declaration files</a> explained). The appeal: edit
  <code>shared</code> and the app sees it on the next keystroke, and
  "go to definition" lands in real source. Three consequences are less
  obvious.
</p>
<p>
  <b>The consumer's options apply to the package's code.</b> The source
  file becomes part of <code>server</code>'s program, so
  <code>server</code>'s tsconfig decides how strictly it is checked. Turn
  on <code>noUncheckedIndexedAccess</code> in <code>server</code> only,
  and an error appears in a file <code>server</code> does not own:
</p>
<pre><code>packages/shared/src/index.ts(3,63): error TS18048: 'x' is possibly 'undefined'.</code></pre>
<p>
  The same goes for module rules. <code>server</code> uses
  <code>nodenext</code>, which requires file extensions on relative
  imports; <code>web</code> uses <code>bundler</code>, which does not. A
  file in <code>shared</code> that writes <code>"./cur"</code> passes in
  <code>web</code> and fails in <code>server</code>:
</p>
<pre><code>packages/shared/src/index.ts(3,21): error TS2835: Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './cur.js'?</code></pre>
<p>
  So a source package must satisfy the strictest of its consumers: one
  shared base for strictness, and the stricter module rules in shared
  code (<code>bundler</code> accepts the <code>.js</code> extensions too).
</p>
<p>
  <b>Every consumer checks it again.</b> Each consumer parses and checks
  <code>shared</code>'s source in its own program. For a small package
  that is nothing; ten apps consuming a large one check it ten times.
</p>
<p>
  <b>Something must compile it at run time.</b> <code>tsc</code> treats a
  file reached through <code>node_modules</code> as a library: it checks
  it but does not emit it, so <code>server</code>'s
  <code>dist</code> contains only <code>server</code>'s own files, and
  the emitted <code>import ... from "@acme/shared"</code> still points
  at a <code>.ts</code> file. A bundled app is fine, because the bundler
  compiles what it imports (some, such as Next.js, must be told which
  workspace packages to compile). A plain Node server is the awkward
  case. Node 24 strips types itself, and here it even works, because the
  link resolves to a real path outside <code>node_modules</code>. Copy
  the package into <code>node_modules</code>, as a registry install
  would, and Node refuses:
</p>
<pre><code>Error [ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING]: Stripping types is currently unsupported for files under node_modules, for "file:///.../node_modules/@acme/shared/src/index.ts"</code></pre>
<p>
  Leaning on that detail is fragile, and a source package can never be
  published as it is. Both point at the second route.
</p>

<h3>Consuming built output with project references</h3>
<p>
  In the built route, <code>shared</code> compiles itself and its
  <code>exports</code> point at the output:
</p>
<pre><code><span class="c">// packages/shared/package.json</span>
"exports": {
  ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" }
}

<span class="c">// packages/shared/tsconfig.json</span>
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "composite": true, "rootDir": "src", "outDir": "dist" },
  "include": ["src"]
}

<span class="c">// apps/server/tsconfig.json</span>
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "rootDir": "src", "outDir": "dist" },
  "include": ["src"],
  "references": [{ "path": "../../packages/shared" }]
}</code></pre>
<p>
  This is the project references machinery from
  <a href="/typescript/ts-tsconfig-real-projects">tsconfig for real
  projects</a>, now crossing package boundaries: <code>composite</code>
  on the referenced side, <code>references</code> on the consuming side.
  The one change from that chapter is that <code>server</code> imports
  <code>"@acme/shared"</code> by package name, not by a relative path
  into another folder, so the code reads exactly as it would if
  <code>shared</code> came from the registry.
</p>
<p>
  Now <code>server</code>'s compiler reads <code>shared</code>'s
  declaration files, which are cheap to check and are produced once,
  however many packages consume them. The price is order: the
  declarations must exist before anyone reads them. Check
  <code>server</code> on a fresh clone with plain
  <code>tsc -p</code> and the import does not resolve at all, because
  <code>dist/index.d.ts</code> is not there yet:
</p>
<pre><code>$ tsc -p apps/server
apps/server/src/main.ts(1,36): error TS2307: Cannot find module '@acme/shared' or its corresponding type declarations.</code></pre>
<p>
  <code>tsc -b</code> (build mode) reads the references, builds
  <code>shared</code> first and then <code>server</code>:
</p>
<pre><code>$ tsc -b apps/server --verbose
Projects in this build:
    * packages/shared/tsconfig.json
    * apps/server/tsconfig.json
Project 'packages/shared/tsconfig.json' is out of date because output file 'packages/shared/tsconfig.tsbuildinfo' does not exist
Building project '.../packages/shared/tsconfig.json'...
Project 'apps/server/tsconfig.json' is out of date because output file 'apps/server/tsconfig.tsbuildinfo' does not exist
Building project '.../apps/server/tsconfig.json'...</code></pre>
<p>
  At the root, a solution config lists every package so one command
  builds the whole repository:
</p>
<pre><code><span class="c">// tsconfig.json at the root</span>
{
  "files": [],
  "references": [
    { "path": "packages/shared" }, { "path": "packages/ui" },
    { "path": "packages/api-client" }, { "path": "apps/web" }, { "path": "apps/server" }
  ]
}</code></pre>
<p>
  Notice the duplication: <code>server</code>'s
  <code>package.json</code> and its <code>references</code> both say it
  depends on <code>shared</code>. The compiler does not read
  <code>package.json</code>, so the two lists must be kept in step by
  hand or by a script.
</p>

<h4>Stale declarations</h4>
<p>
  The built route has one quiet failure. Add a required field to
  <code>Money</code> in <code>shared/src</code>, forget to rebuild, and
  check <code>server</code> on its own:
</p>
<pre><code><span class="c">// packages/shared/src/index.ts, just edited</span>
export type Money = { cents: number; currency: "INR" | "USD"; scale: 100 | 1000 };

<span class="c">// apps/server/src/main.ts, unchanged</span>
const m: Money = { cents: 1250, currency: "INR" };

$ tsc -p apps/server --noEmit
$ echo $?
0</code></pre>
<p>
  No error, because <code>server</code> read
  <code>shared/dist/index.d.ts</code>, which still describes yesterday's
  <code>Money</code>. Run build mode instead, and it notices the source
  is newer than the output, rebuilds <code>shared</code>, and then
  reports the real problem:
</p>
<pre><code>Project 'packages/shared/tsconfig.json' is out of date because output 'packages/shared/tsconfig.tsbuildinfo' is older than input 'packages/shared/src/index.ts'
Building project '.../packages/shared/tsconfig.json'...
Project 'apps/server/tsconfig.json' is out of date because output 'apps/server/dist/main.js' is older than input 'packages/shared'
Building project '.../apps/server/tsconfig.json'...
apps/server/src/main.ts(2,7): error TS2741: Property 'scale' is missing in type '{ cents: number; currency: "INR"; }' but required in type 'Money'.</code></pre>
<p>
  So with built output, every check goes through something that knows
  the order: <code>tsc -b</code>, or a task runner that builds
  dependencies first. A per-package <code>"typecheck": "tsc --noEmit"</code>
  script is a trap in this layout. (Editors can read a referenced
  project's sources directly, so the editor is often right while the
  command line is stale, which makes the bug more confusing.)
</p>
<p>
  Build mode also has a useful shortcut. Change only a function body in
  <code>shared</code>, such as <code>toFixed(2)</code> to
  <code>toFixed(1)</code>, and the declaration file comes out
  identical. <code>tsc -b</code> notices, and does not re-check
  <code>server</code>:
</p>
<pre><code>Building project '.../packages/shared/tsconfig.json'...
Project 'apps/server/tsconfig.json' is up to date with .d.ts files from its dependencies
Updating output timestamps of project '.../apps/server/tsconfig.json'...</code></pre>
<p>
  Change the signature instead, and <code>server</code> is rebuilt.
  That is the whole case for declarations as the interface between
  packages: a change that cannot affect a consumer's types does not
  cost the consumer anything.
</p>

<h3>A custom condition for source in development</h3>
<p>
  The two routes are not exclusive. An <code>exports</code> conditions
  object is read in key order, and a tool takes the first key whose
  condition it has. So a package can offer both, with a condition name
  of its own in front:
</p>
<pre><code><span class="c">// packages/shared/package.json</span>
"exports": {
  ".": {
    "@acme/source": "./src/index.ts",
    "types": "./dist/index.d.ts",
    "default": "./dist/index.js"
  }
}

<span class="c">// tsconfig.base.json, for packages that want the source</span>
"compilerOptions": { "customConditions": ["@acme/source"] }</code></pre>
<p>
  <code>customConditions</code> adds names to the set of conditions the
  compiler matches, and only works with <code>node16</code>,
  <code>nodenext</code> or <code>bundler</code> resolution. With it, the
  trace shows the new condition winning:
</p>
<pre><code>Resolving in ESM mode with conditions 'import', 'types', 'node', '@acme/source'.
Matched 'exports' condition '@acme/source'.
Resolved under condition '@acme/source'.
======== Module name '@acme/shared' was successfully resolved to '.../packages/shared/src/index.ts' ...</code></pre>
<p>
  Other tools take the same idea their own way. Node accepts
  <code>--conditions=@acme/source</code> (or <code>-C</code>), after
  which <code>import.meta.resolve("@acme/shared")</code> returns the
  <code>src</code> file instead of the <code>dist</code> one, and
  bundlers have a setting for extra conditions, such as Vite's
  <code>resolve.conditions</code>. Outside users never set the
  condition, so a published copy gives them the built files. A scoped
  name avoids collisions: a generic one such as <code>source</code>
  could switch some third-party package to its source too.
</p>

<div class="predict" data-answer="c">
  <p class="predict__ask">Predict the output</p>
  <pre><code>function resolve(entry, conditions) {
  for (const [key, target] of Object.entries(entry)) {
    if (key === "default" || conditions.includes(key)) return target;
  }
  return null;
}

const good = { "@acme/source": "src", types: "dist .d.ts", default: "dist .js" };
const late = { types: "dist .d.ts", "@acme/source": "src", default: "dist .js" };

const tsc = ["import", "types", "node", "@acme/source"];
const node = ["import", "node"];

console.log(resolve(good, tsc), "|", resolve(good, node));
console.log(resolve(late, tsc), "|", resolve(late, node));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>src | src</code> then <code>src | src</code></li>
    <li data-choice="b"><code>src | dist .js</code> then <code>src | dist .js</code></li>
    <li data-choice="c"><code>src | dist .js</code> then <code>dist .d.ts | dist .js</code></li>
    <li data-choice="d"><code>dist .d.ts | dist .js</code> then <code>src | dist .js</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The loop goes through the keys in the order they were written and
      stops at the first one the tool has. In <code>good</code>, the
      compiler has <code>@acme/source</code> and stops at it; Node does not,
      skips it and the <code>types</code> key, and lands on
      <code>default</code>. In <code>late</code>, <code>types</code> comes
      first and the compiler always has <code>types</code>, so it stops
      there and the custom condition is never reached. A custom condition
      only works in front of <code>types</code>.
    </p>
  </div>
</div>

<h3>Build order across packages</h3>
<p>
  <code>tsc -b</code> and every task runner need an order in which each
  package comes after everything it depends on: a <b>topological
  sort</b> of the dependency graph. The standard method is <b>Kahn's
  algorithm</b>. Count, for every package, its unbuilt dependencies;
  packages at zero are ready. Repeatedly take a ready package, place it,
  and lower the count of every package that depends on it; a count that
  reaches zero joins the ready list. Taking the alphabetically smallest
  ready package makes the answer the same on every machine.
</p>
<figure>
  <svg viewBox="0 0 680 300" class="dg" role="img" aria-label="Dependency graph of the five packages. shared is at the bottom. ui, api-client and server each depend on shared. web depends on ui and api-client. The packages fall into three build waves: shared, then ui, api-client and server, then web.">
    <g class="rough">
      <rect class="boxg" x="260" y="226" width="160" height="50" rx="8" />
      <rect class="box" x="40" y="126" width="160" height="50" rx="8" />
      <rect class="box" x="260" y="126" width="160" height="50" rx="8" />
      <rect class="box" x="480" y="126" width="160" height="50" rx="8" />
      <rect class="boxy" x="150" y="26" width="160" height="50" rx="8" />
    </g>
    <text class="lbl" x="340" y="256" text-anchor="middle">shared</text>
    <text class="lbl" x="120" y="156" text-anchor="middle">ui</text>
    <text class="lbl" x="340" y="156" text-anchor="middle">api-client</text>
    <text class="lbl" x="560" y="156" text-anchor="middle">server</text>
    <text class="lbl" x="230" y="56" text-anchor="middle">web</text>
    <line class="ln" x1="140" y1="176" x2="296" y2="222" marker-end="url(#arrow)" />
    <line class="ln" x1="340" y1="176" x2="340" y2="222" marker-end="url(#arrow)" />
    <line class="ln" x1="540" y1="176" x2="384" y2="222" marker-end="url(#arrow)" />
    <line class="ln" x1="200" y1="76" x2="136" y2="122" marker-end="url(#arrow)" />
    <line class="ln" x1="260" y1="76" x2="320" y2="122" marker-end="url(#arrow)" />
    <text class="sm" x="660" y="256" text-anchor="end">wave 1</text>
    <text class="sm" x="660" y="110" text-anchor="end">wave 2</text>
    <text class="sm" x="420" y="56">wave 3</text>
  </svg>
  <figcaption>An arrow points from a package to one it depends on. Building goes against the arrows: shared first, then the three packages that need only shared, then web.</figcaption>
</figure>

<h4>Dry run: Kahn's algorithm on the five packages</h4>
<p>
  Starting counts: <code>shared</code> 0, <code>ui</code> 1,
  <code>api-client</code> 1, <code>server</code> 1, <code>web</code> 2
  (it waits for <code>ui</code> and <code>api-client</code>).
</p>
<table>
  <tr><th>Step</th><th>Ready list before</th><th>Take</th><th>Counts lowered</th><th>Order so far</th></tr>
  <tr><td>1</td><td><code>shared</code></td><td><code>shared</code></td><td><code>ui</code> 1&rarr;0, <code>api-client</code> 1&rarr;0, <code>server</code> 1&rarr;0</td><td>shared</td></tr>
  <tr><td>2</td><td><code>api-client, server, ui</code></td><td><code>api-client</code></td><td><code>web</code> 2&rarr;1</td><td>shared, api-client</td></tr>
  <tr><td>3</td><td><code>server, ui</code></td><td><code>server</code></td><td>none (nothing depends on server)</td><td>shared, api-client, server</td></tr>
  <tr><td>4</td><td><code>ui</code></td><td><code>ui</code></td><td><code>web</code> 1&rarr;0</td><td>shared, api-client, server, ui</td></tr>
  <tr><td>5</td><td><code>web</code></td><td><code>web</code></td><td>none</td><td>shared, api-client, server, ui, web</td></tr>
</table>
<p class="sub">
  Five packages placed, ready list empty: done. Each package is taken
  once and each dependency edge lowers a count once, so the work is
  O(V + E) for V packages and E edges, plus the cost of keeping the
  ready list sorted.
</p>
<p>
  Two things fall out of the trace. First, <b>waves</b>: the packages
  that became ready together (<code>api-client</code>,
  <code>server</code>, <code>ui</code>) do not depend on each other, so
  a task runner can build them in parallel. The run takes as long as
  the longest chain, here three steps, however many workers you add.
</p>
<p>
  Second, <b>cycles</b>. Make <code>shared</code> import a helper from
  <code>ui</code>, and each waits for the other: no count starts at
  zero, and the algorithm stops with all five unplaced. That is how
  tools detect a cycle, and why the leftovers include innocent packages
  that merely depend on it; naming the cycle itself takes a depth-first
  search. <code>tsc -b</code> refuses with <code>TS6202: Project
  references may not form a circular graph</code>, and pnpm warns on
  install:
</p>
<pre><code> WARN  There are cyclic workspace dependencies: /repo/packages/shared, /repo/packages/ui</code></pre>
<p>
  No tool setting fixes it: move the code both need into a package
  below both, or move the helper down into <code>shared</code>.
</p>

<h3>Shared base tsconfigs</h3>
<p>
  Five packages with five hand-written configs will drift just like the
  copied <code>User</code> type did. Put the options every package must
  agree on in one base and extend it:
</p>
<pre><code><span class="c">// tsconfig.base.json</span>
{
  "compilerOptions": {
    "target": "es2022",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "declaration": true,
    "declarationMap": true,
    "skipLibCheck": true
  }
}</code></pre>
<p>
  The base holds rules: strictness, module semantics, declaration
  output. Each package keeps what is about <em>its</em> files:
  <code>rootDir</code>, <code>outDir</code>, <code>include</code>,
  <code>references</code>, and anything genuinely different, such as
  bundler resolution, <code>"lib": ["dom"]</code> and <code>"jsx"</code>
  for <code>web</code>.
  Repositories often keep a few bases (node, browser, library); since
  TypeScript 5.0 <code>extends</code> also takes an array.
</p>
<p>
  The bases can live in a workspace package of their own,
  <code>@acme/tsconfig</code>, and be extended by package name:
  <code>"extends": "@acme/tsconfig/node.json"</code>. The compiler
  resolves that through <code>node_modules</code> like an import. That
  move exposes the rule behind the "only rules in the base" advice:
  relative paths in a config are resolved from <em>the file that
  writes them</em>. Put <code>"include": ["src"]</code> in the shared
  base and every package now includes the base package's own
  <code>src</code> folder:
</p>
<pre><code>error TS18003: No inputs were found in config file '.../apps/server/tsconfig.json'. Specified 'include' paths were '["../../packages/tsconfig/src"]' and 'exclude' paths were '["/repo/packages/tsconfig/dist"]'.</code></pre>
<p>
  TypeScript 5.5 added a way out: the template
  <code>&#36;{configDir}</code> in a path means "the folder of the config
  that started this", the extending package, not the base. With
  <code>"outDir": "&#36;{configDir}/dist"</code> and
  <code>"include": ["&#36;{configDir}/src"]</code> in the base,
  <code>--showConfig</code> for <code>server</code> prints
  <code>"outDir": "./dist"</code> and an include of
  <code>apps/server/src</code>.
</p>

<h3>Path aliases versus package names</h3>
<p>
  An older way to share code is a <code>paths</code> alias:
  <code>"@acme/shared": ["../../packages/shared/src/index.ts"]</code>.
  It looks like a package import, but it only tells the checker where
  to look; it creates no package and changes no emitted code. Three
  things go wrong.
</p>
<p>
  <b>The other package's source joins your program as your own
  file.</b> Unlike a file reached through <code>node_modules</code>, an
  aliased file is treated as one of <code>server</code>'s sources, so
  <code>server</code>'s <code>rootDir</code> no longer contains every
  source:
</p>
<pre><code>apps/server/src/main.ts(1,36): error TS6059: File '/repo/packages/shared/src/index.ts' is not under 'rootDir' '/repo/apps/server/src'. 'rootDir' is expected to contain all source files.</code></pre>
<p>
  Remove <code>rootDir</code> to silence it, and the output changes
  shape: <code>tsc</code> now emits <code>shared</code>'s file as part of
  <code>server</code>, under a common parent folder:
</p>
<pre><code>apps/server/dist/apps/server/src/main.js
apps/server/dist/packages/shared/src/index.js</code></pre>
<p>
  Every start script pointing at <code>dist/main.js</code> breaks, and
  <code>shared</code> is compiled again inside every consumer.
</p>
<p>
  <b>Runtime still sees the original specifier.</b> The emitted
  <code>main.js</code> still imports <code>"@acme/shared"</code>, which
  Node resolves only if a real package has that name: the
  <a href="/typescript/ts-tsconfig-real-projects">tsconfig for real
  projects</a> trap of an alias only the checker knows.
</p>
<p>
  <b>Boundaries disappear.</b> An alias can reach any file, so nothing
  stops <code>web</code> importing <code>shared</code>'s internals. A
  package name goes through <code>exports</code>, which lists exactly
  what the package offers.
</p>
<p>
  The guidance is short. Between packages, use real package names
  through workspaces. Inside one package, an alias for its own folders
  is fine, ideally as package.json <code>"imports"</code> (the
  <code>#</code> specifiers) so the runtime understands it too.
</p>

<h3>Task runners and caching</h3>
<p>
  Five packages, each with <code>build</code>, <code>typecheck</code>,
  <code>test</code> and <code>lint</code>. Running them in a loop gets
  the order wrong, runs nothing in parallel, and repeats work done last
  time. A <b>task runner</b> fixes all three. The workspace managers
  include a basic one: <code>pnpm -r run build</code> runs a script in
  every package in topological order, and
  <code>--filter "...@acme/shared"</code> selects <code>shared</code>
  and everything that depends on it. Dedicated runners such as
  Turborepo and Nx add a cache.
</p>
<p>
  Before running a task, the runner computes a <b>hash</b> of everything
  that could change its result: the package's files and config, its
  external dependency versions from the lockfile, declared environment
  variables, and the hashes of the same task in its dependencies. A
  known hash means a known result: restore the saved outputs
  (<code>dist</code>, the logs) instead of running. A Turborepo config
  has this shape:
</p>
<pre><code><span class="c">// turbo.json</span>
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "typecheck": { "dependsOn": ["^build"] },
    "test": { "dependsOn": ["^build"] }
  }
}</code></pre>
<p>
  <code>"^build"</code> means "the <code>build</code> task of every
  package I depend on, first": the dry run's order as a rule.
  <code>outputs</code> lists what to save. Nx has the same ideas, with
  <code>dependsOn: ["^build"]</code> in its target defaults. Both can
  share the cache between machines (a remote cache), so a build done in
  CI is a hit on every laptop. The model below keys each package on its
  content and its dependencies' keys, as a runner does with hashes.
</p>
<div class="try">
  <pre><code>const graph = { shared: [], ui: ["shared"], "api-client": ["shared"], server: ["shared"], web: ["ui", "api-client"] };
const order = ["shared", "api-client", "server", "ui", "web"];   <span class="c">// from the dry run</span>
const cache = new Map();                                          <span class="c">// key -&gt; saved output</span>

function run(files) {
  const keys = {};
  const log = [];
  for (const name of order) {
    keys[name] = name + "(" + files[name] + "; " + graph[name].map((d) =&gt; keys[d]).join(", ") + ")";
    if (cache.has(keys[name])) {
      log.push(name + " hit");
    } else {
      cache.set(keys[name], "dist of " + name);
      log.push(name + " BUILT");
    }
  }
  console.log(log.join(", "));
}

const v1 = { shared: "v1", ui: "v1", "api-client": "v1", server: "v1", web: "v1" };
run(v1);                       <span class="c">// cold cache</span>
run(v1);                       <span class="c">// nothing changed</span>
run({ ...v1, ui: "v2" });      <span class="c">// edit ui</span>
run({ ...v1, shared: "v2" });  <span class="c">// edit shared</span>
run(v1);                       <span class="c">// revert everything</span></code></pre>
</div>
<p class="sub">
  The third run rebuilds <code>ui</code> and <code>web</code> only. The
  fourth rebuilds all five, because every key contains
  <code>shared</code>'s. The last run is all hits: the cache is keyed by
  content, not by "the last build", so going back to a state that was
  ever built costs nothing. Try adding a <code>docs</code> package with
  no dependencies and see which edits touch it.
</p>
<p>
  Compare the fourth run with <code>tsc -b</code>'s shortcut. A runner
  hashing source files must assume any change in <code>shared</code>
  affects its dependents, even one inside a function body;
  <code>tsc -b</code> looks at the resulting declaration file and skips
  dependents when it did not change. They combine: the runner picks the
  packages, and <code>tsc -b</code> inside each skips what its restored
  <code>.tsbuildinfo</code> says is done (measured in
  <a href="/typescript/ts-build-performance">Type-checking performance</a>).
  And a cache is only as correct as its inputs: a build that reads an
  undeclared environment variable or root file can be handed another
  build's output.
</p>

<h3>Type-checking only what changed</h3>
<p>
  On a pull request, the question is narrower than "is the repository
  fine?". It is "what could this change have broken?". The answer comes
  from the same graph, read in the other direction. A change in
  <code>ui</code> can break <code>ui</code> and anything that imports
  it, directly or indirectly. It cannot break <code>shared</code>,
  which never sees <code>ui</code>'s code. So the set to check is: the
  packages that own the changed files, plus all of their
  <b>dependents</b>, transitively. That is what
  <code>pnpm --filter "...[origin/main]"</code> selects (the packages
  changed since <code>origin/main</code>, plus their dependents),
  and what Turborepo's affected filters and <code>nx affected</code>
  compute.
</p>
<p>
  Two details matter. Map each file to the package whose folder
  contains it (<code>packages/ui-kit/x.ts</code> is not inside
  <code>packages/ui</code>). And files that belong to no package but
  affect all, such as the lockfile and the base tsconfig, must select
  everything, or a branch that breaks the build passes.
</p>

<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const deps = { shared: [], ui: ["shared"], "api-client": ["shared"], server: ["shared"], web: ["ui", "api-client"] };

function affected(changed) {
  const out = new Set([changed]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [name, list] of Object.entries(deps)) {
      if (!out.has(name) &amp;&amp; list.some((d) =&gt; out.has(d))) {
        out.add(name);
        grew = true;
      }
    }
  }
  return [...out].sort().join(" ");
}

console.log(affected("api-client"));
console.log(affected("web"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>api-client shared web</code> then <code>api-client shared ui web</code></li>
    <li data-choice="b"><code>api-client web</code> then <code>web</code></li>
    <li data-choice="c"><code>api-client web</code> then <code>api-client shared ui web</code></li>
    <li data-choice="d"><code>api-client server web</code> then <code>web</code></li>
  </ul>
  <div class="predict__why">
    <p>
      A package is added when one of its dependencies is already in the
      set, so the set grows toward dependents only.
      <code>api-client</code> pulls in <code>web</code>, which depends on
      it, and nothing else: <code>shared</code> is a dependency, not a
      dependent, and <code>server</code> never imports
      <code>api-client</code>. Nothing depends on <code>web</code>, so a
      change there affects <code>web</code> alone. The wrong answers walk
      the arrows the wrong way.
    </p>
  </div>
</div>

<p>
  CI then has three layers: the affected filter skips packages the
  change cannot reach, the task cache skips affected packages whose
  exact inputs were checked before, and <code>tsc -b</code> skips
  dependents whose dependencies' declarations did not change. A fresh
  checkout has no previous outputs, so the last two help only if CI
  restores the cache.
</p>

<h3>Publishing some packages from the monorepo</h3>
<p>
  Most packages in a monorepo are never published; mark them
  <code>"private": true</code> and the package manager refuses to publish
  them. The ones you do publish, a UI kit or an SDK, need three things.
</p>
<p>
  <b>Built output.</b> Outside users set no conditions and may not
  compile TypeScript in <code>node_modules</code>, so
  <code>exports</code> must point at JavaScript and declarations. A
  package on the source route can swap fields at publish time: pnpm
  replaces top-level fields with those in <code>publishConfig</code>
  when packing. With <code>exports</code> pointing at <code>src</code>
  and <code>publishConfig.exports</code> at <code>dist</code>,
  <code>pnpm pack</code> shipped only the <code>dist</code> version.
</p>
<p>
  <b>Real version ranges.</b> A <code>workspace:</code> range means
  nothing outside the repository, so pnpm and Yarn rewrite it when they
  pack. With <code>@acme/shared</code> at 1.4.2 and
  <code>@acme/other</code> at 2.0.1, <code>pnpm pack</code> wrote these
  into the published manifest:
</p>
<table>
  <tr><th>In the workspace</th><th>In the published package.json</th></tr>
  <tr><td><code>"@acme/other": "workspace:*"</code></td><td><code>"@acme/other": "2.0.1"</code> (exact)</td></tr>
  <tr><td><code>"@acme/shared": "workspace:^"</code></td><td><code>"@acme/shared": "^1.4.2"</code></td></tr>
  <tr><td><code>"@acme/shared": "workspace:~"</code></td><td><code>"@acme/shared": "~1.4.2"</code></td></tr>
  <tr><td><code>"@acme/other": "workspace:^2.0.0"</code></td><td><code>"@acme/other": "^2.0.0"</code></td></tr>
</table>
<p>
  So the protocol says two things: "link the local copy now" and "this
  is the range to publish later". <code>workspace:^</code> is the usual
  choice for published packages, because exact pins in a library force
  duplicate copies on its users.
</p>

<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const versions = { "@acme/shared": "1.4.2", "@acme/icons": "0.9.0" };

function publishRange(name, range) {
  if (!range.startsWith("workspace:")) return range;
  const rest = range.slice("workspace:".length);
  if (rest === "*") return versions[name];
  if (rest === "^" || rest === "~") return rest + versions[name];
  return rest;
}

console.log(publishRange("@acme/shared", "workspace:*"));
console.log(publishRange("@acme/icons", "workspace:^"));
console.log(publishRange("@acme/icons", "workspace:~0.8.0"));
console.log(publishRange("react", "^19.0.0"));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>1.4.2</code>, <code>^0.9.0</code>, <code>~0.8.0</code>, <code>^19.0.0</code></li>
    <li data-choice="b"><code>*</code>, <code>^0.9.0</code>, <code>~0.9.0</code>, <code>^19.0.0</code></li>
    <li data-choice="c"><code>1.4.2</code>, <code>^0.9.0</code>, <code>~0.9.0</code>, <code>^19.0.0</code></li>
    <li data-choice="d"><code>^1.4.2</code>, <code>^0.9.0</code>, <code>~0.8.0</code>, <code>^19.0.0</code></li>
  </ul>
  <div class="predict__why">
    <p>
      The model follows the table. A bare <code>*</code> becomes the exact
      current version, with no operator. A bare <code>^</code> or
      <code>~</code> gets the current version appended. A real range after
      the prefix, <code>~0.8.0</code>, is published as written, even
      though the workspace copy is 0.9.0, which no longer satisfies it.
      Nothing in the rewrite checks that, so the published package would
      promise users a version of <code>@acme/icons</code> older than the
      one it was tested with; an explicit range after
      <code>workspace:</code> needs updating by hand. A registry range
      passes through untouched.
    </p>
  </div>
</div>

<p>
  <b>Published dependencies all the way down.</b> If
  <code>@acme/ui</code> is published and its declaration files mention
  a type from <code>@acme/shared</code>, its <code>.d.ts</code> contains
  an import of <code>@acme/shared</code>. Users can only resolve that if
  <code>shared</code> is published too and listed in <code>ui</code>'s
  <code>dependencies</code> (not <code>devDependencies</code>). A
  private package cannot sit underneath a public one unless its code and
  types are bundled into the public package's output.
</p>
<p>
  Release tools such as Changesets handle versioning several published
  packages: each pull request records which packages changed and how,
  and a release step bumps versions and dependents, writes changelogs
  and publishes, dependencies first.
</p>

<h3>The failures, collected</h3>
<h4>Duplicate type identities</h4>
<p>
  Most types compare by shape, so two copies of the same declaration
  are interchangeable. Classes with <code>private</code> or
  <code>#</code> members, and <code>unique symbol</code> brands, are not:
  as <a href="/typescript/ts-structural-vs-nominal">Structural vs nominal
  typing</a> showed, they only match their own declaration. When two
  copies of a package are installed, say <code>money</code> 1.2.0 at the
  root and 1.1.0 nested under <code>billing</code>, a value from one
  copy does not fit the other:
</p>
<pre><code>src/main.ts(3,8): error TS2345: Argument of type 'import(".../node_modules/money/index").Money' is not assignable to parameter of type 'import(".../node_modules/billing/node_modules/money/index").Money'.
  Types have separate declarations of a private property 'cents'.</code></pre>
<p>
  The tell is two different paths to a type with one name. TypeScript
  helps a little: when both copies have the same package name
  <em>and</em> version, it treats them as one package and the error
  disappears (setting both to 1.2.0 in this example made it compile).
  Different versions get no such help. The fix is a single version:
  the one version policy, the package manager's dedupe or override
  feature, and in a monorepo, internal packages declared as
  <code>peerDependencies</code> when they carry identity, as React
  component libraries do with React.
</p>

<h4>The others, in one line each</h4>
<ul>
  <li><b>Cycles between packages:</b> no build order exists; <code>tsc -b</code> refuses with TS6202 and pnpm warns. Move the shared code down.</li>
  <li><b>Stale declarations:</b> built output read without building first, or a <code>references</code> list missing a package. Check through <code>tsc -b</code> or a runner with <code>^build</code>.</li>
  <li><b>Phantom dependencies and leaking aliases:</b> imports that work because npm hoisted something or a <code>paths</code> alias reached into another folder break when the layout changes. Declare every dependency; import by package name.</li>
  <li><b>A consumer stricter than the package:</b> with source consumption, errors land in files the failing package does not own. Share one base config.</li>
</ul>

<h3>Interview questions</h3>

<h4>1. Why would a TypeScript team move an app and its API into one repository?</h4>
<p>
  <b>Model answer.</b> "So shared types have one definition that the
  compiler checks on both sides. Across repositories they are copied,
  and drift, or published, and every change becomes a release plus two
  upgrades. In a monorepo the type and every use of it change in one
  pull request, so if the server stops sending a field the client reads,
  the client fails to compile in that change. The cost is tooling: build
  order, caching and affected-only CI."
</p>
<p>
  <b>Follow-up: what goes in the shared package?</b> "Shapes of data
  that cross the boundary, ideally as runtime schemas the server
  validates with and the client infers types from, plus pure helpers
  both sides need. Not server-only code such as database access, or the
  client bundle pulls it in."
</p>

<h4>2. Should internal packages be consumed as source or as built output?</h4>
<p>
  <b>Model answer.</b> "Source means <code>exports</code> point at
  <code>.ts</code>: no build step, but every consumer re-checks it under
  its own options, something must compile it at run time, and it cannot
  be published as is. Built output means <code>composite</code>,
  references and <code>tsc -b</code>: consumers read declarations made
  once, but must respect the build order or read stale ones. Source for
  small packages in bundled apps, built output for large or published
  ones, a custom condition for both."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  Saying "source packages are free because there is no build". The
  check is not skipped; it is repeated in every consumer, under that
  consumer's options, so a stricter app reports errors in a package it
  does not own.
</div>
<p>
  <b>Follow-up: how does a custom condition give you both?</b> "The
  package lists its own condition, such as <code>@acme/source</code>,
  first in <code>exports</code>, pointing at <code>src</code>, then
  <code>types</code> and <code>default</code> pointing at
  <code>dist</code>. Inside the repo, <code>customConditions</code>, the
  bundler's conditions and Node's <code>--conditions</code> select it;
  outside users get <code>dist</code>. It must precede
  <code>types</code>, which the compiler always matches."
</p>

<h4>3. CI type-checks all forty packages on every pull request and takes twenty minutes. What do you do?</h4>
<p>
  <b>Model answer.</b> "Check only affected packages: owners of changed
  files plus their transitive dependents, with lockfile or base config
  changes selecting everything. Cache results by a hash of their inputs,
  shared between CI and developers. Use <code>tsc -b</code> so a change
  that leaves declarations alone does not re-check dependents. Then look
  at the graph: if everything depends on one package, every change
  affects everything, and splitting it beats any tool."
</p>
<p>
  <b>Follow-up: why dependents and not dependencies?</b> "Type errors
  flow from a package to the code that imports it. If <code>ui</code>
  changes, <code>web</code> may now call it wrongly. <code>shared</code>
  never imports <code>ui</code>, so nothing in <code>ui</code> can
  change whether <code>shared</code> compiles. Dependencies may still
  need building first, but a cache hit covers that."
</p>

<h4>4. A call fails with "Types have separate declarations of a private property". What is going on?</h4>
<p>
  <b>Model answer.</b> "Two copies of one package are installed, and the
  type is a class with a private member, which only matches its own
  declaration. The two paths in the message show the copies, often one
  nested under another package. I find who pulls in the second version
  and align them, with a one version policy, an override, or a peer
  dependency. Same name and version would have been deduplicated, so
  the versions differ."
</p>
<p>
  <b>Follow-up: why not with plain object types?</b> "They compare by
  shape, so identical copies are interchangeable. Private and protected
  members, <code>#</code> fields and <code>unique symbol</code> keys
  compare by declaration, which makes them good brands and makes
  duplicate copies incompatible."
</p>

<p><b>How to recognise a monorepo question in the wild:</b></p>
<ul>
  <li>A type copied between frontend and backend with a "keep in sync" comment.</li>
  <li>"Cannot find module '@org/...'" on a fresh clone that goes away after a build.</li>
  <li>An error naming one type at two different <code>node_modules</code> paths.</li>
  <li>CI time that grows with every package added, whatever the change.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "Workspaces link each
  package into node_modules under its name, so packages import each
  other as if from the registry. An internal package exposes either its
  source, which every consumer checks and compiles, or built
  declarations, which tsc -b produces first. The dependency graph
  decides the rest: build order is a topological sort, a change affects
  its package and every dependent, and a cache keyed on inputs plus
  dependency hashes skips work already done."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Explain why a shared package catches a mismatch that a copied type misses.</li>
    <li>Say what <code>workspace:^</code> means in the repository and after publishing, and which managers accept it.</li>
    <li>Write <code>exports</code> for a source package, a built package, and one with a custom condition, and say why the condition goes first.</li>
    <li>Explain the stale <code>.d.ts</code> bug and why <code>tsc -b</code> fixes it.</li>
    <li>Run Kahn's algorithm by hand on a package graph, find the waves, and say how it detects a cycle.</li>
    <li>Say what belongs in a shared base tsconfig and why relative paths do not.</li>
    <li>Give three reasons a <code>paths</code> alias into another package is worse than a package name.</li>
    <li>Compute an affected set, including for a lockfile change, and say what goes into a task hash.</li>
  </ul>
</div>`,
};
