import type { Chapter } from "../types";

export const tsCompilerApi: Chapter = {
  id: "ts-compiler-api",
  num: "A9",
  title: "The TypeScript compiler API",
  short: "Compiler API",
  levels: ["advanced"],
  prerequisites: ["ts-setup-compiler", "ts-tsconfig-real-projects", "ts-migrating-js"],
  practice: ["ex-tsapi-tokenize", "ex-tsapi-find-kind", "ex-tsapi-apply-edits", "ex-tsapi-strip-calls"],
  ready: true,
  subtitle:
    "Use the compiler as a library: read the syntax tree, ask the checker for types and symbols, and write the analyses, transforms and codemods that text search cannot do.",
  body: `<h3>Why use the compiler as a library</h3>
<p>
  Sooner or later a team needs a program that understands its
  TypeScript code: a lint rule that knows a call returns a promise, a
  script that counts every <code>any</code>, a codemod that renames a
  deprecated function in four hundred files. Text search cannot do
  these jobs. A regular expression for <code>fetchJson(</code> also
  matches an unrelated local with the same name, and misses the
  function imported under another name. And it cannot tell you a type,
  because most types are inferred, not written.
</p>
<p>
  The <code>typescript</code> npm package is the code that
  <code>tsc</code> and your editor run, and for most of its history it
  has also exposed that code as a JavaScript library: the
  <b>compiler API</b>. A script can parse a file into a tree, load a
  whole project, and ask the checker what the editor asks when you
  hover. This chapter goes stage by stage through what the compiler
  builds, then writes analyses, transformers and codemods on top, and
  ends with what the native TypeScript 7 compiler changes.
</p>
<p>
  The API examples ran in Node with TypeScript 5.9 (the 6.0 line has
  the same functions) and sit in plain blocks, because the site's
  runner cannot load the <code>typescript</code> package; the runnable
  blocks rebuild each idea in plain JavaScript. The chapter builds on <a href="/typescript/ts-setup-compiler">Setup &amp;
  the compiler</a> (B1): one parse feeds a checker and an emitter.
  <a href="/typescript/ts-build-performance">Type-checking
  performance</a> (A6) looks at the same phases from the angle of speed.
</p>

<h3>The pipeline: five stages, one product each</h3>
<p>
  Each stage of the compiler takes what the previous one made and adds
  one kind of knowledge. Knowing which stage produces what tells you
  which API call to reach for.
</p>
<figure>
  <svg viewBox="0 0 680 330" class="dg" role="img" aria-label="Five compiler stages in a row: scanner, parser, binder, checker, emitter. Above each is what it produces; below each is the API call that exposes it. A dashed path from the parser to the emitter shows that transpiling one file on its own skips the Program-wide checker.">
    <g class="rough">
      <rect class="box" x="10" y="110" width="116" height="56" rx="8" />
      <rect class="box" x="146" y="110" width="116" height="56" rx="8" />
      <rect class="boxy" x="282" y="110" width="116" height="56" rx="8" />
      <rect class="boxy" x="418" y="110" width="116" height="56" rx="8" />
      <rect class="boxg" x="554" y="110" width="116" height="56" rx="8" />
    </g>
    <line class="ln" x1="126" y1="138" x2="143" y2="138" marker-end="url(#arrow)" />
    <line class="ln" x1="262" y1="138" x2="279" y2="138" marker-end="url(#arrow)" />
    <line class="ln" x1="398" y1="138" x2="415" y2="138" marker-end="url(#arrow)" />
    <line class="ln" x1="534" y1="138" x2="551" y2="138" marker-end="url(#arrow)" />
    <path class="ln dash" d="M204 166 L204 290 L655 290 L655 170" marker-end="url(#arrow)" />
    <text class="lbl" x="68" y="143" text-anchor="middle" style="font-size:15px">scanner</text>
    <text class="lbl" x="204" y="143" text-anchor="middle" style="font-size:15px">parser</text>
    <text class="lbl" x="340" y="143" text-anchor="middle" style="font-size:15px">binder</text>
    <text class="lbl" x="476" y="143" text-anchor="middle" style="font-size:15px">checker</text>
    <text class="lbl" x="612" y="143" text-anchor="middle" style="font-size:15px">emitter</text>
    <text class="sm" x="68" y="70" text-anchor="middle">tokens</text>
    <text class="sm" x="204" y="70" text-anchor="middle">syntax tree</text>
    <text class="sm" x="204" y="88" text-anchor="middle">(one SourceFile)</text>
    <text class="sm" x="340" y="70" text-anchor="middle">symbols, scopes,</text>
    <text class="sm" x="340" y="88" text-anchor="middle">parents, flow</text>
    <text class="sm" x="476" y="70" text-anchor="middle">types and</text>
    <text class="sm" x="476" y="88" text-anchor="middle">diagnostics</text>
    <text class="sm" x="612" y="70" text-anchor="middle">.js, .d.ts, maps</text>
    <text class="sm" x="612" y="88" text-anchor="middle">via transformers</text>
    <text class="sm" x="68" y="190" text-anchor="middle">createScanner</text>
    <text class="sm" x="204" y="190" text-anchor="middle">createSourceFile</text>
    <text class="sm" x="340" y="190" text-anchor="middle">getSymbolAtLocation</text>
    <text class="sm" x="476" y="190" text-anchor="middle">getTypeAtLocation</text>
    <text class="sm" x="605" y="190" text-anchor="middle">emit()</text>
    <text class="sm" x="408" y="282" text-anchor="middle">transpileModule and isolated-file tools: no program-wide types</text>
    <text class="sm" x="340" y="226" text-anchor="middle">Program + TypeChecker</text>
    <line class="lng" x1="282" y1="210" x2="534" y2="210" />
  </svg>
  <figcaption>Each stage adds one kind of knowledge. The API exposes each product: tokens from the scanner, the tree from the parser, symbols and types through the Program's TypeChecker, output through emit, which accepts custom transformers. The dashed path is the one-file shortcut: syntax in, JavaScript out, no checker.</figcaption>
</figure>
<p>
  <b>The scanner</b> turns characters into tokens: keywords,
  identifiers, numbers, punctuation. <b>The parser</b> pulls tokens from
  the scanner and builds a <b>syntax tree</b> (an AST, abstract syntax
  tree) for one file, rooted at a <code>SourceFile</code> node. The
  parser never refuses a file: for broken code it still returns a tree,
  with empty placeholder nodes where something was missing, and records
  the syntax errors.
</p>
<p>
  <b>The binder</b> walks each tree once. It creates a <b>symbol</b> for
  every declared name, records which scope each name lives in, sets a
  parent pointer on every node, and builds the control-flow graph that
  narrowing (<a href="/typescript/ts-narrowing">I2</a>) later reads.
  <b>The checker</b> answers "what is the type of this?" for any node,
  and reports diagnostics. It is lazy: it computes a type only when
  something asks, then caches it, which is why an editor can answer a
  hover without checking the whole project first. <b>The emitter</b>
  runs a chain of transformers over the tree (strip types, lower syntax
  for older targets, rewrite modules) and prints the result as
  JavaScript, plus declaration files and source maps if asked.
</p>
<p>
  Scanner, parser and binder work one file at a time; only the checker
  connects an import to a declaration in another file. That is the line
  the dashed path follows: esbuild, SWC and
  <code>ts.transpileModule</code> turn one file's syntax into output
  with no Program-wide checking, so they never know the types that come
  from other files.
</p>

<h3>The scanner: text into tokens</h3>
<p>
  You rarely call the scanner yourself, but its output makes the tree
  easier to read. The real scanner on one line, with trivia kept:
</p>
<pre><code>const ts = require("typescript");
const text = "let total = price * 2; // tax";
const skipTrivia = false;
const scanner = ts.createScanner(ts.ScriptTarget.Latest, skipTrivia, ts.LanguageVariant.Standard, text);
let kind;
while ((kind = scanner.scan()) !== ts.SyntaxKind.EndOfFileToken) {
  console.log(ts.SyntaxKind[kind], JSON.stringify(scanner.getTokenText()));
}</code></pre>
<pre><code>LetKeyword "let"
WhitespaceTrivia " "
Identifier "total"
WhitespaceTrivia " "
FirstAssignment "="
WhitespaceTrivia " "
Identifier "price"
WhitespaceTrivia " "
AsteriskToken "*"
WhitespaceTrivia " "
FirstLiteralToken "2"
SemicolonToken ";"
WhitespaceTrivia " "
FirstTriviaToken "// tax"</code></pre>
<p>
  Whitespace and comments are <b>trivia</b>: text that matters to a
  human but not to the grammar. The parser has the scanner skip it, so
  trivia never becomes a node, but it stays in the source text and
  every node remembers where its trivia began, which matters for
  positions.
</p>
<p>
  Three of those names look wrong: <code>FirstAssignment</code> for
  <code>=</code>, <code>FirstLiteralToken</code> for <code>2</code>,
  <code>FirstTriviaToken</code> for the comment. The tokens are right
  (<code>EqualsToken</code>, <code>NumericLiteral</code>,
  <code>SingleLineCommentTrivia</code>); the printing is misleading.
  <code>SyntaxKind</code> is a numeric enum that also defines range
  markers such as <code>FirstAssignment</code> with the same numbers,
  and the reverse lookup <code>SyntaxKind[n]</code> returns whichever
  name was assigned last.
</p>
<div class="predict" data-answer="c" data-lang="ts">
  <p class="predict__ask">Predict the output</p>
  <pre><code>enum Kind {
  NumericLiteral = 9,
  FirstLiteralToken = 9,
  EqualsToken = 64,
  FirstAssignment = 64,
}
console.log(Kind.EqualsToken === Kind.FirstAssignment);
console.log(Kind[64]);
console.log(Kind[Kind.NumericLiteral]);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>true, EqualsToken, NumericLiteral</code></li>
    <li data-choice="b"><code>false, FirstAssignment, FirstLiteralToken</code></li>
    <li data-choice="c"><code>true, FirstAssignment, FirstLiteralToken</code></li>
    <li data-choice="d"><code>true, undefined, NumericLiteral</code></li>
  </ul>
  <div class="predict__why">
    <p>
      Both names are the number 64, so they compare equal. A numeric enum
      also writes a reverse entry for each member, <code>Kind[64] =
      "EqualsToken"</code> and then <code>Kind[64] =
      "FirstAssignment"</code>; the second write wins. The real
      <code>SyntaxKind</code> uses these numbers in TypeScript 5.9, which
      is exactly why the scanner output above printed the marker names.
      Compare kinds with the enum members or the <code>ts.isX</code>
      functions, and treat printed names as hints.
    </p>
  </div>
</div>
<p>
  A scanner is a loop with a cursor: look at the current character,
  decide what token starts there, advance while it continues, record
  it. This one handles the line above:
</p>
<div class="try">
<pre><code>const KEYWORDS = new Set(["let", "const", "function", "return"]);

function scan(text) {
  const tokens = [];
  let i = 0;
  while (i &lt; text.length) {
    const pos = i;
    const ch = text[i];
    let kind;
    if (ch === " " || ch === "\\n") {
      while (i &lt; text.length &amp;&amp; (text[i] === " " || text[i] === "\\n")) i++;
      kind = "Whitespace";
    } else if (ch === "/" &amp;&amp; text[i + 1] === "/") {
      while (i &lt; text.length &amp;&amp; text[i] !== "\\n") i++;
      kind = "Comment";
    } else if (/[A-Za-z_$]/.test(ch)) {
      while (i &lt; text.length &amp;&amp; /[A-Za-z0-9_$]/.test(text[i])) i++;
      kind = KEYWORDS.has(text.slice(pos, i)) ? "Keyword" : "Identifier";
    } else if (/[0-9]/.test(ch)) {
      while (i &lt; text.length &amp;&amp; /[0-9]/.test(text[i])) i++;
      kind = "Number";
    } else {
      i++;
      kind = "Punctuation";
    }
    tokens.push({ kind, text: text.slice(pos, i), pos });
  }
  return tokens;
}

for (const t of scan("let total = price * 2; // tax")) {
  console.log(t.pos, t.kind, JSON.stringify(t.text));
}</code></pre>
</div>
<p>
  The real one differs in scale, not in kind: every operator (longest
  match first, so <code>===</code> is one token), strings, templates,
  regular expressions, JSX. The first exercise grows this loop.
</p>

<h3>Reading an AST</h3>
<p>
  <code>ts.createSourceFile</code> runs the scanner and parser over one
  file's text and returns its tree: no project, no config, no other
  files. It is enough for any tool that only needs syntax.
</p>
<pre><code>const sf = ts.createSourceFile(
  "demo.ts",
  "// running total\\nlet total = price * 2;\\n",
  ts.ScriptTarget.Latest,
  true, <span class="c">// setParentNodes</span>
);

function show(node, depth) {
  console.log("  ".repeat(depth) + ts.SyntaxKind[node.kind],
    node.pos, node.getStart(sf), node.end, JSON.stringify(node.getText(sf)));
  ts.forEachChild(node, (child) =&gt; show(child, depth + 1));
}
show(sf, 0);</code></pre>
<pre><code>SourceFile 0 17 40 "let total = price * 2;\\n"
  FirstStatement 0 17 39 "let total = price * 2;"
    VariableDeclarationList 0 17 38 "let total = price * 2"
      VariableDeclaration 20 21 38 "total = price * 2"
        Identifier 20 21 26 "total"
        BinaryExpression 28 29 38 "price * 2"
          Identifier 28 29 34 "price"
          AsteriskToken 34 35 36 "*"
          FirstLiteralToken 36 37 38 "2"
  EndOfFileToken 39 40 40 ""</code></pre>
<p>
  (<code>FirstStatement</code> is <code>VariableStatement</code> under
  another name, as above.) Every node has a <code>kind</code>, a
  <code>pos</code> and an <code>end</code>, and named fields for its
  parts that depend on the kind: a <code>VariableDeclaration</code> has
  <code>name</code>, an optional <code>type</code> and an optional
  <code>initializer</code>; a <code>BinaryExpression</code> has
  <code>left</code>, <code>operatorToken</code> and <code>right</code>.
  Nobody learns these by heart: paste code into an AST explorer such as
  <b>TypeScript AST Viewer</b> or <b>AST Explorer</b> (TypeScript parser
  selected), click a node, and read off its kind and fields. Every tool
  starts there.
</p>
<p>
  <code>ts.forEachChild(node, cb)</code> calls <code>cb</code> once per
  child, in source order. The guards <code>ts.isIdentifier(node)</code>,
  <code>ts.isCallExpression(node)</code> and hundreds more test the kind
  and narrow the node's TypeScript type, so the editor then offers
  <code>node.arguments</code>. Two details trip people up:
</p>
<ul>
  <li>
    <code>forEachChild</code> skips most punctuation: the semicolon is
    not a field of any node. <code>node.getChildren(sf)</code> rescans
    and includes such tokens (here the statement's children are
    <code>VariableDeclarationList</code> and
    <code>SemicolonToken</code>); it is slower.
  </li>
  <li>
    Without <code>setParentNodes</code>, nodes have no
    <code>parent</code>, and <code>node.getText()</code> with no
    argument throws. Pass the file (<code>getText(sf)</code>) or ask for
    parent pointers.
  </li>
</ul>
<p>
  Broken code still gives a tree. <code>const y: = 2;</code> gives a
  declaration whose <code>type</code> is an empty, zero-width
  <code>TypeReference</code>, plus syntax error 1110, "Type expected."
  Tools must cope with such nodes.
</p>

<h4>Positions: pos, start and end</h4>
<p>
  Look at the numbers again. The statement's <code>pos</code> is 0, but
  its text starts at 17. <code>pos</code> is where the node's
  <b>full</b> text begins, leading trivia included: here the comment
  and newline before <code>let</code>. <code>getStart(sf)</code> skips
  that trivia and gives the first real character. <code>end</code> is
  one past the last character, so <code>end - start</code> is the
  length. <code>getFullText(sf)</code> returns the text from
  <code>pos</code>, so for the identifier <code>total</code> it is
  <code>" total"</code> with its leading space.
</p>
<p>
  So tools report <code>getStart</code>, never <code>pos</code>, which
  would point at the comment before the code.
  <code>sf.getLineAndCharacterOfPosition(offset)</code> turns an offset
  into a location; both numbers are zero-based, so for
  <code>total</code> it returns <code>{ line: 1, character: 4 }</code>,
  shown by an editor as line 2, column 5.
</p>

<h4>Dry run: walking let total = price * 2</h4>
<p>
  The walk above is depth-first and pre-order: print a node, then visit
  its children left to right. Tracing it by hand on the source text
  <code>// running total\\nlet total = price * 2;\\n</code> (the comment
  is characters 0 to 15, the newline 16, <code>let</code> starts at 17):
</p>
<table>
  <tr><th>Step</th><th>Node</th><th>Depth</th><th>pos</th><th>start</th><th>end</th><th>Why start differs from pos</th></tr>
  <tr><td>1</td><td>SourceFile</td><td>0</td><td>0</td><td>17</td><td>40</td><td>the comment and newline are leading trivia</td></tr>
  <tr><td>2</td><td>VariableStatement</td><td>1</td><td>0</td><td>17</td><td>39</td><td>same trivia; ends after <code>;</code></td></tr>
  <tr><td>3</td><td>VariableDeclarationList</td><td>2</td><td>0</td><td>17</td><td>38</td><td>owns <code>let</code>, stops before <code>;</code></td></tr>
  <tr><td>4</td><td>VariableDeclaration</td><td>3</td><td>20</td><td>21</td><td>38</td><td>starts after <code>let</code>; the space at 20 is trivia</td></tr>
  <tr><td>5</td><td>Identifier <code>total</code></td><td>4</td><td>20</td><td>21</td><td>26</td><td>first child shares its parent's pos</td></tr>
  <tr><td>6</td><td>BinaryExpression</td><td>4</td><td>28</td><td>29</td><td>38</td><td>pos is right after <code>=</code> (27), space at 28</td></tr>
  <tr><td>7</td><td>Identifier <code>price</code></td><td>5</td><td>28</td><td>29</td><td>34</td><td>one space of trivia</td></tr>
  <tr><td>8</td><td>AsteriskToken</td><td>5</td><td>34</td><td>35</td><td>36</td><td>the operator is a child node too</td></tr>
  <tr><td>9</td><td>NumericLiteral <code>2</code></td><td>5</td><td>36</td><td>37</td><td>38</td><td>one space of trivia</td></tr>
  <tr><td>10</td><td>EndOfFileToken</td><td>1</td><td>39</td><td>40</td><td>40</td><td>the final newline is its trivia; width zero</td></tr>
</table>
<p class="sub">
  Two rules fall out of the table. A node's <code>pos</code> is the
  <code>end</code> of the token just before it, so leading trivia
  always belongs to the node that follows it; and a parent's span
  contains every child's span. The second
  rule is what lets an editor find the node under the cursor: start at
  the root and keep descending into the child whose span contains the
  offset.
</p>
<p>
  The same walk over a hand-built copy of the tree, with a
  <code>getStart</code> that skips trivia, prints the same numbers:
</p>
<div class="try">
<pre><code>const text = "// running total\\nlet total = price * 2;\\n";

function node(kind, pos, end, children = []) {
  return { kind, pos, end, children };
}
const tree = node("SourceFile", 0, 40, [
  node("VariableStatement", 0, 39, [
    node("VariableDeclarationList", 0, 38, [
      node("VariableDeclaration", 20, 38, [
        node("Identifier", 20, 26),
        node("BinaryExpression", 28, 38, [
          node("Identifier", 28, 34),
          node("AsteriskToken", 34, 36),
          node("NumericLiteral", 36, 38),
        ]),
      ]),
    ]),
  ]),
  node("EndOfFileToken", 39, 40),
]);

<span class="c">// skip leading trivia: whitespace and line comments</span>
function getStart(n) {
  let i = n.pos;
  while (i &lt; n.end) {
    if (text[i] === " " || text[i] === "\\n") i++;
    else if (text[i] === "/" &amp;&amp; text[i + 1] === "/") {
      while (i &lt; n.end &amp;&amp; text[i] !== "\\n") i++;
    } else break;
  }
  return i;
}

function walk(n, depth) {
  const start = getStart(n);
  console.log("  ".repeat(depth) + n.kind, n.pos, start, n.end, JSON.stringify(text.slice(start, n.end)));
  for (const child of n.children) walk(child, depth + 1);
}
walk(tree, 0);</code></pre>
</div>
<div class="predict" data-answer="b">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const leaf = (kind) =&gt; ({ kind, children: [] });
const decl = { kind: "VariableDeclaration", children: [
  leaf("Identifier"),
  { kind: "BinaryExpression", children: [leaf("Identifier"), leaf("AsteriskToken"), leaf("NumericLiteral")] },
] };

function walk(node, out) {
  for (const child of node.children) walk(child, out);
  out.push(node.kind);
  return out;
}
console.log(walk(decl, []).join(" "));</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>VariableDeclaration Identifier BinaryExpression Identifier AsteriskToken NumericLiteral</code></li>
    <li data-choice="b"><code>Identifier Identifier AsteriskToken NumericLiteral BinaryExpression VariableDeclaration</code></li>
    <li data-choice="c"><code>NumericLiteral AsteriskToken Identifier BinaryExpression Identifier VariableDeclaration</code></li>
  </ul>
  <div class="predict__why">
    <p>
      This walk records a node <em>after</em> its children: post-order.
      Children still go left to right, so the leaves come out in source
      order and each parent follows its last child. Post-order is the
      order transformers effectively build in: a parent is rebuilt only
      after its children have been visited, because it needs their
      results.
    </p>
  </div>
</div>

<h3>The binder: symbols and scopes</h3>
<p>
  A tree knows the text <code>total</code> appears twice, not whether
  both mean the same thing. The binder answers that with
  <b>symbols</b>. A symbol is one named entity (variable, function,
  class, interface, parameter, property, module) with the list of
  declarations that introduce it and flags saying what it is.
</p>
<p>
  Symbol tables live per container: a file's or function's
  <code>locals</code>, a module's <code>exports</code>, a class's
  <code>members</code>. For each declaration the binder looks the name
  up. New name: new symbol. Existing name whose declarations may
  <b>merge</b> (two interfaces, an interface and a class): add the
  declaration to the symbol. Otherwise a clash: two <code>let
  rate</code> in one scope give <code>TS2451: Cannot redeclare
  block-scoped variable 'rate'.</code>, raised in the binder's
  <code>declareSymbol</code>. In miniature:
</p>
<div class="try">
<pre><code><span class="c">// declarations as the parser would hand them over, in source order</span>
const declarations = [
  { kind: "InterfaceDeclaration", name: "Price", line: 1 },
  { kind: "InterfaceDeclaration", name: "Price", line: 2 },
  { kind: "FunctionDeclaration", name: "total", line: 4 },
  { kind: "VariableDeclaration", name: "rate", line: 8 },
  { kind: "VariableDeclaration", name: "rate", line: 9 },
];

<span class="c">// which kinds of declaration may share one symbol</span>
const mergeable = { InterfaceDeclaration: ["InterfaceDeclaration"] };

const symbols = new Map();
for (const decl of declarations) {
  const existing = symbols.get(decl.name);
  if (!existing) {
    symbols.set(decl.name, { name: decl.name, declarations: [decl] });
  } else if ((mergeable[decl.kind] || []).includes(existing.declarations[0].kind)) {
    existing.declarations.push(decl);
  } else {
    console.log("line " + decl.line + ": Cannot redeclare '" + decl.name + "'");
  }
}

for (const sym of symbols.values()) {
  console.log(sym.name, "-&gt;", sym.declarations.map((d) =&gt; d.kind + "@" + d.line).join(", "));
}</code></pre>
</div>
<p>
  (The real compiler reports both lines.) The binder also sets parent
  pointers and records flow nodes at branches and assignments, so the
  checker can later ask which conditions reach a use of a variable:
  that is how narrowing works.
</p>

<h3>Programs and the type checker</h3>
<p>
  Types need more than one file: your imports, the <code>lib</code>
  files that describe <code>Array</code> and <code>JSON</code>, and the
  options in <code>tsconfig.json</code>. A <b>Program</b> holds all of
  it. The usual way to build one reads the config as <code>tsc</code>
  does (<a href="/typescript/ts-tsconfig-real-projects">I8</a>):
</p>
<pre><code>const configPath = ts.findConfigFile(process.cwd(), ts.sys.fileExists, "tsconfig.json");
const { config } = ts.readConfigFile(configPath, ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config, ts.sys, process.cwd());

const program = ts.createProgram(parsed.fileNames, parsed.options);
const checker = program.getTypeChecker();

console.log(ts.getPreEmitDiagnostics(program).length); <span class="c">// what tsc --noEmit would report</span></code></pre>
<p>
  The example project has two files. <code>money.ts</code> declares
  <code>interface Price</code> twice (once with <code>amount</code>,
  once with <code>currency</code>), exports
  <code>total(prices: Price[], tax = 0.2): number</code> and an arrow
  function <code>format</code>, and has an unexported helper.
  <code>load.ts</code> imports <code>total</code> and exports
  <code>parse(text: string)</code> (returning
  <code>JSON.parse(text).items</code>), <code>sum(values: any[])</code>
  and a default-exported <code>main</code>.
</p>
<p>
  <code>createProgram</code> follows every import and <code>lib</code>
  reference from the root files, so <code>getSourceFiles()</code> held
  65 files: these two and 63 <code>lib</code> files, all parsed and
  bound. The checker is created by <code>getTypeChecker()</code> and
  then answers lazily. The two questions you will ask most are
  <code>getTypeAtLocation(node)</code> (what type is this, here?) and
  <code>getSymbolAtLocation(node)</code> (which declared thing does
  this name mean?); <code>typeToString</code> prints a type as a hover
  does. For the first use of four names in <code>load.ts</code>:
</p>
<pre><code>const sf = program.getSourceFile("src/load.ts");
const seen = new Set();
ts.forEachChild(sf, function visit(node) {
  if (ts.isIdentifier(node) &amp;&amp; !seen.has(node.text) &amp;&amp; ["total", "text", "data", "values"].includes(node.text)) {
    seen.add(node.text);
    const type = checker.getTypeAtLocation(node);
    const symbol = checker.getSymbolAtLocation(node);
    console.log(node.text, "|", checker.typeToString(type), "|", ts.SyntaxKind[symbol.declarations[0].kind]);
  }
  ts.forEachChild(node, visit);
});</code></pre>
<pre><code>total | (prices: Price[], tax?: number) =&gt; number | ImportSpecifier
text | string | Parameter
data | any | VariableDeclaration
values | any[] | Parameter</code></pre>

<h4>Symbols versus types</h4>
<p>
  A <b>symbol</b> is <em>which thing</em> a name refers to: an
  identity, with declarations. A <b>type</b> is <em>what values</em>
  are allowed there: a shape. Tools break when the two are conflated,
  because they vary independently:
</p>
<ul>
  <li>
    <b>Many symbols, one type.</b> <code>text</code> and every other
    string variable have different symbols and the same type,
    <code>string</code>.
  </li>
  <li>
    <b>One symbol, many types.</b> In
    <code>function show(id: string | number)</code>, every
    <code>id</code> has the same symbol, but
    <code>getTypeAtLocation</code> returns <code>string | number</code>
    at the <code>typeof</code> check, <code>string</code> inside the
    <code>if</code>, and <code>number</code> after it. Narrowing changes
    the type at each location, never the symbol.
  </li>
  <li>
    <b>One symbol, several declarations.</b> The symbol for
    <code>Price</code> has two declarations; its declared type
    (<code>checker.getDeclaredTypeOfSymbol</code>) has both properties,
    <code>amount</code> and <code>currency</code>.
  </li>
</ul>
<p>
  Imports add a wrinkle, visible in the output above: the symbol for
  <code>total</code> in <code>load.ts</code> is an <b>alias</b> whose
  declaration is the <code>ImportSpecifier</code>.
  <code>checker.getAliasedSymbol(alias)</code> follows it to the real
  symbol, declared by the <code>FunctionDeclaration</code> in
  <code>money.ts</code>. To ask "is this the function I want?", resolve
  aliases, then compare symbols by identity: names change on import,
  and printed types match for unrelated functions.
</p>

<h3>A first analysis: find every any</h3>
<p>
  <a href="/typescript/ts-migrating-js">Migrating a JS codebase</a>
  (A8) counted escape hatches with text search, which misses every
  inferred <code>any</code>. The API finds both kinds: a written
  <code>any</code> is a node of kind <code>AnyKeyword</code>; an
  inferred one is an unannotated declaration whose type has the
  <code>Any</code> flag.
</p>
<pre><code>const path = require("node:path");

function where(node) {
  const sf = node.getSourceFile();
  const { line, character } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
  return path.basename(sf.fileName) + ":" + (line + 1) + ":" + (character + 1);
}

for (const sf of program.getSourceFiles()) {
  if (sf.isDeclarationFile) continue; <span class="c">// skip lib and .d.ts files</span>
  ts.forEachChild(sf, function visit(node) {
    if (node.kind === ts.SyntaxKind.AnyKeyword) {
      console.log(where(node), "written any");
    } else if ((ts.isVariableDeclaration(node) || ts.isParameter(node)) &amp;&amp; !node.type) {
      const type = checker.getTypeAtLocation(node.name);
      if (type.flags &amp; ts.TypeFlags.Any) console.log(where(node.name), "inferred any:", node.name.getText());
    }
    ts.forEachChild(node, visit);
  });
}</code></pre>
<pre><code>load.ts:4:9 inferred any: data
load.ts:8:29 written any</code></pre>
<p>
  <code>data</code> is <code>any</code> because
  <code>JSON.parse</code> returns <code>any</code>; no text search finds
  that. <code>type.flags</code> is a bit set, hence the
  <code>&amp;</code>. This is a start, not an audit: return types
  (<code>parse</code> returns <code>any</code> too) and property access
  on <code>any</code> each need one more branch. Type-coverage tools do
  exactly this for every identifier.
</p>

<h3>A second analysis: exported functions and their signatures</h3>
<p>
  The second classic task lists a module's public functions for docs
  or an API report. Walking the tree for <code>export function</code>
  misses arrow functions in a <code>const</code>, re-exports and
  default exports. The checker already knows the exports, so ask it:
</p>
<pre><code>for (const sf of program.getSourceFiles()) {
  if (sf.isDeclarationFile) continue;
  const moduleSymbol = checker.getSymbolAtLocation(sf);
  if (!moduleSymbol) continue; <span class="c">// a script with no imports or exports</span>
  for (let sym of checker.getExportsOfModule(moduleSymbol)) {
    if (sym.flags &amp; ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym); <span class="c">// re-exports</span>
    const decl = sym.valueDeclaration;
    if (!decl) continue; <span class="c">// types and interfaces have no value</span>
    const type = checker.getTypeOfSymbolAtLocation(sym, decl);
    for (const sig of type.getCallSignatures()) {
      console.log(path.basename(sf.fileName), sym.name + checker.signatureToString(sig));
    }
  }
}</code></pre>
<pre><code>money.ts total(prices: Price[], tax?: number): number
money.ts format(p: Price): string
load.ts parse(text: string): any
load.ts sum(values: any[]): number
load.ts default(): void</code></pre>
<p>
  <code>format</code> is listed because its <i>type</i> has a call
  signature, however it was written. <code>Price</code> is skipped: an
  interface has no <code>valueDeclaration</code>. <code>tax =
  0.2</code> prints as <code>tax?: number</code>, the signature callers
  see. The default export is named <code>default</code>, the name it is
  exported under; <code>main</code> lives on its declaration. An
  overloaded function prints one line per overload.
</p>

<h3>Transformers: changing the tree during emit</h3>
<p>
  The emitter is a chain of <b>transformers</b>, functions from tree to
  tree, and the API lets you insert your own. A factory receives a
  <code>context</code> and returns a function from
  <code>SourceFile</code> to <code>SourceFile</code>. Inside, a visitor
  returns the node to keep it, another node to replace it, or
  <code>undefined</code> to remove it, and calls
  <code>ts.visitEachChild</code> to descend.
</p>
<pre><code>const stripDebug = (context) =&gt; (sourceFile) =&gt; {
  function visit(node) {
    if (
      ts.isExpressionStatement(node) &amp;&amp;
      ts.isCallExpression(node.expression) &amp;&amp;
      ts.isPropertyAccessExpression(node.expression.expression) &amp;&amp;
      node.expression.expression.expression.getText() === "console" &amp;&amp;
      node.expression.expression.name.text === "debug"
    ) {
      return undefined; <span class="c">// remove the statement</span>
    }
    return ts.visitEachChild(node, visit, context);
  }
  return ts.visitNode(sourceFile, visit);
};</code></pre>
<p>
  There are three slots. <code>before</code> runs ahead of the built-in
  transformers and sees TypeScript; <code>after</code> runs behind them
  and sees JavaScript already lowered to the target;
  <code>afterDeclarations</code> runs on <code>.d.ts</code> output. A
  transformer that only counts type nodes, placed in both slots, with
  target ES2015:
</p>
<pre><code>const countTypes = (label) =&gt; () =&gt; (sourceFile) =&gt; {
  let count = 0;
  (function walk(n) { if (ts.isTypeNode(n)) count++; ts.forEachChild(n, walk); })(sourceFile);
  console.log(label, "sees", count, "type nodes");
  return sourceFile; <span class="c">// unchanged</span>
};

const source = "function area(r: number): number {\\n  console.debug(\\"area\\", r);\\n  return Math.PI * r ** 2;\\n}";
const out = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2015 },
  transformers: { before: [countTypes("before"), stripDebug], after: [countTypes("after")] },
});
console.log(out.outputText);</code></pre>
<pre><code>before sees 2 type nodes
after sees 0 type nodes
function area(r) {
    return Math.PI * Math.pow(r, 2);
}</code></pre>
<p>
  <code>before</code> saw both <code>number</code> annotations; by
  <code>after</code> they were gone and <code>**</code> had become
  <code>Math.pow</code>. With a Program, the fifth argument of
  <code>program.emit</code> takes the same <code>{ before, after
  }</code> object.
</p>
<p>
  <code>visitEachChild</code> never mutates. It returns the same node
  when no child changed, and otherwise a new node that reuses every
  unchanged subtree, which makes transformers safe to chain. In
  miniature:
</p>
<div class="try">
<pre><code><span class="c">// visitEachChild in miniature: rebuild a node only if a child changed</span>
function visitEachChild(node, visit) {
  let changed = false;
  const children = [];
  for (const child of node.children) {
    const result = visit(child);
    if (result !== child) changed = true;
    if (result !== undefined) children.push(result);
  }
  return changed ? { ...node, children } : node;
}

<span class="c">// a transformer: drop every console.debug(...) statement</span>
function stripDebug(node) {
  if (node.kind === "ExpressionStatement" &amp;&amp; node.call === "console.debug") return undefined;
  return visitEachChild(node, stripDebug);
}

const ret = { kind: "ReturnStatement", children: [] };
const fn = { kind: "Block", children: [
  { kind: "ExpressionStatement", call: "console.debug", children: [] },
  ret,
] };
const file = { kind: "SourceFile", children: [fn] };

const out = stripDebug(file);
console.log(out.children[0].children.map((n) =&gt; n.kind));
console.log("new file object:", out !== file);
console.log("return statement reused:", out.children[0].children[0] === ret);
console.log("input untouched:", file.children[0].children.length);
console.log("no-op returns same tree:", stripDebug(out) === out);</code></pre>
</div>

<h4>What transformers cannot do</h4>
<ul>
  <li>
    <b>Their output is not type-checked.</b> Types were computed on the
    original tree; a call to a missing function inserted by a
    transformer throws at runtime, with no diagnostic.
  </li>
  <li>
    <b>New nodes have no source text.</b> Nodes made with
    <code>ts.factory</code> have <code>pos</code> and <code>end</code>
    of -1. Calling <code>getText()</code> on one throws, and asking the
    checker for its type returned <code>any</code> in a test, because it
    was never bound. Inspect the original node instead.
  </li>
  <li>
    <b><code>tsc</code> will not load them.</b> No
    <code>tsconfig</code> option takes a transformer
    (<code>plugins</code> is for language service plugins, below). You
    call <code>emit</code> from your own script, or use a tool that
    wraps or patches the compiler.
  </li>
  <li>
    <b>Other compilers ignore them.</b> esbuild, SWC and Babel have
    their own trees and plugins; a TypeScript transformer runs only
    where TypeScript's emitter runs.
  </li>
</ul>
<p>
  Use a transformer when a change must happen on every build and never
  appear in the source. When it should land in the source once and be
  reviewed, write a codemod.
</p>

<h3>Codemods: the API by hand, or ts-morph</h3>
<p>
  A <b>codemod</b> edits source files and writes them back. The task:
  rename <code>fetchJson</code> in <code>http.ts</code> to
  <code>getJson</code>. <code>a.ts</code> imports and calls it (with a
  comment and a blank line), <code>b.ts</code> imports it as
  <code>fetchJson as load</code>, and <code>c.ts</code> has an
  unrelated local <code>const fetchJson</code> that must not change.
  Find-and-replace breaks <code>c.ts</code>; comparing symbols does
  not. The plan: take the target symbol, visit identifiers named
  <code>fetchJson</code>, resolve aliases, and for each match record a
  <b>text edit</b> (start, end, new text).
</p>
<pre><code><span class="c">// program and checker built as before; httpPath is the absolute path of src/http.ts</span>
const http = program.getSourceFile(httpPath);
const target = checker.getSymbolAtLocation(http.statements[0].name);

for (const sf of program.getSourceFiles()) {
  if (sf.isDeclarationFile) continue;
  const edits = [];
  ts.forEachChild(sf, function visit(node) {
    if (ts.isIdentifier(node) &amp;&amp; node.text === "fetchJson") {
      let sym = checker.getSymbolAtLocation(node);
      if (sym &amp;&amp; sym.flags &amp; ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
      if (sym === target) edits.push({ start: node.getStart(sf), end: node.end });
    }
    ts.forEachChild(node, visit);
  });
  let text = sf.text;
  for (const e of edits.sort((x, y) =&gt; y.start - x.start)) { <span class="c">// last edit first</span>
    text = text.slice(0, e.start) + "getJson" + text.slice(e.end);
  }
  fs.writeFileSync(sf.fileName, text);
}</code></pre>
<p>
  The first lines of each file afterwards, with the number of edits:
</p>
<pre><code>// http.ts (1 edit)
export function getJson(url: string) {
// a.ts (2 edits)
import { getJson } from "./http";

// load the user
export const user = getJson("/user");
// b.ts (1 edit)
import { getJson as load } from "./http";
// c.ts (0 edits)
const fetchJson = (n: number) =&gt; n * 2;</code></pre>
<p>
  In <code>b.ts</code> only the imported name changed; the alias
  <code>load</code> is a symbol of its own and stays. Two choices in the
  script matter more than they look.
</p>
<p>
  <b>Edits are applied from the end of the file backwards.</b> Every
  offset was measured on the original text, and each replacement
  shifts everything after it. Back to front, earlier offsets stay
  valid:
</p>
<div class="predict" data-answer="a">
  <p class="predict__ask">Predict the output</p>
  <pre><code>const text = "fetchJson(a); fetchJson(b);";
const edits = [
  { start: 0, end: 9 },
  { start: 14, end: 23 },
];
let forward = text;
for (const e of edits) forward = forward.slice(0, e.start) + "get" + forward.slice(e.end);
console.log(forward);</code></pre>
  <ul class="predict__choices">
    <li data-choice="a"><code>get(a); fetchJget</code></li>
    <li data-choice="b"><code>get(a); get(b);</code></li>
    <li data-choice="c"><code>get(a); fetchJson(b);</code></li>
    <li data-choice="d"><code>get(a); fetchJget(b);</code></li>
  </ul>
  <div class="predict__why">
    <p>
      After the first edit the string is six characters shorter, so
      offset 14 now points inside the second <code>fetchJson</code>
      (at <code>son(b);</code>), and offset 23 is past the end. The
      slice keeps <code>get(a); fetchJ</code>, appends
      <code>get</code>, and the tail is empty. Applying the same two
      edits in reverse order gives <code>get(a); get(b);</code>, which
      is why codemods sort edits by start, descending, and refuse
      overlapping ones.
    </p>
  </div>
</div>
<p>
  <b>Editing text keeps formatting.</b> The alternative, transforming
  the tree and printing it with
  <code>ts.createPrinter().printFile(...)</code>, writes the file in the
  printer's style. The same rename on a version of <code>a.ts</code>
  with no semicolons and spaces inside the call parentheses printed:
</p>
<pre><code>import { getJson } from './http';
// load the user
export const user = getJson('/user');</code></pre>
<p>
  Semicolons appeared, the blank line went, the spacing changed. On a
  real codebase a one-word change becomes a diff of every line. Print
  only the nodes you create, splice them in as text edits, and let the
  formatter tidy up.
</p>

<h4>The same codemod with ts-morph</h4>
<p>
  <b>ts-morph</b> wraps the compiler API in an object model built for
  editing: navigation such as <code>getFunctionOrThrow(name)</code>,
  edits that update text and tree together, and the language service's
  refactorings. The codemod becomes:
</p>
<pre><code>const { Project } = require("ts-morph");
const project = new Project({ tsConfigFilePath: "tsconfig.json" });

project.getSourceFileOrThrow("src/http.ts")
  .getFunctionOrThrow("fetchJson")
  .rename("getJson"); <span class="c">// finds and updates every reference</span>

project.saveSync(); <span class="c">// writes the changed files back</span></code></pre>
<p>
  It produced the same four files as the hand-written version,
  <code>c.ts</code> untouched and <code>load</code> kept.
  <code>rename</code> uses the same find-all-references machinery as
  the editor's rename command.
</p>
<p>
  A fifth file shows where both need a human. <code>d.ts</code> imports
  <code>fetchJson</code>, exports <code>const api = { fetchJson }</code>
  (a shorthand property), and re-exports
  <code>fetchJson as legacyFetch</code>. The hand-written script renamed
  the import and the re-export but left <code>{ fetchJson }</code>
  alone: on a shorthand property, <code>getSymbolAtLocation</code>
  returns the <em>property's</em> symbol, not the variable's (the
  checker's <code>getShorthandAssignmentValueSymbol</code> gives the
  latter). The result no longer compiles, which the type check after
  the codemod catches at once. ts-morph wrote
  <code>{ getJson }</code>, which compiles but renames the property, so
  every caller of <code>api.fetchJson</code> breaks. Neither is wrong as
  a tool; a shorthand property is the place where a variable's name and
  an object's shape are the same text, and someone has to decide.
</p>
<table>
  <tr><th></th><th>Raw compiler API</th><th>ts-morph</th></tr>
  <tr><td>Reading types and symbols</td><td>full access</td><td>full access, wrapped; <code>.compilerNode</code> reaches the raw node</td></tr>
  <tr><td>Making edits</td><td>you compute offsets and splice text</td><td>methods edit the text and keep the tree in sync</td></tr>
  <tr><td>Renames and moves</td><td>you find every reference yourself</td><td>uses the language service</td></tr>
  <tr><td>Cost</td><td>verbose, every edge case is yours</td><td>an extra dependency, and slower on very large edits because it keeps the tree updated after each change</td></tr>
  <tr><td>Compiler version</td><td>the project's own <code>typescript</code></td><td>its own bundled copy (6.0.3 in ts-morph 29.1)</td></tr>
</table>
<p>
  A reasonable default: ts-morph for one-off codemods, the raw API for
  read-only analyses and tools whose speed matters. Either way,
  type-check and test before and after, read a sample of the diff, and
  commit the codemod's output apart from hand edits.
</p>

<h3>How typescript-eslint uses type information</h3>
<p>
  ESLint rules walk an <b>ESTree</b>, the AST format shared by
  JavaScript tools, not TypeScript's tree. So typescript-eslint's parser
  parses with TypeScript, converts to ESTree, and keeps maps both ways
  (<code>esTreeNodeToTSNodeMap</code>,
  <code>tsNodeToESTreeNodeMap</code>). When type information is
  configured, it also builds or reuses a Program for the file's project
  (the <code>projectService</code> option finds the right
  <code>tsconfig.json</code>) and hands it to rules as <b>parser
  services</b>. A type-aware rule maps its node across, asks the
  checker, and reports. A small version of the idea behind
  <code>no-floating-promises</code>, run with ESLint's
  <code>Linter</code> and typescript-eslint's parser:
</p>
<pre><code>const floating = {
  meta: { type: "problem", schema: [],
    messages: { floating: "This call returns {{type}}; await it or mark it with void." } },
  create(context) {
    const services = context.sourceCode.parserServices;
    const checker = services.program.getTypeChecker();
    return {
      "ExpressionStatement &gt; CallExpression"(node) {
        const tsNode = services.esTreeNodeToTSNodeMap.get(node);
        const type = checker.getTypeAtLocation(tsNode);
        if (type.getProperty("then")) {
          context.report({ node, messageId: "floating", data: { type: checker.typeToString(type) } });
        }
      },
    };
  },
};</code></pre>
<p>
  On <code>save(1); log(2); void save(3);</code> (one per line, after
  the declarations), with <code>save</code> async and <code>log</code>
  returning <code>void</code>:
</p>
<pre><code>4:1 This call returns Promise&lt;void&gt;; await it or mark it with void.</code></pre>
<p>
  <code>void save(3)</code> passed: its expression is a unary
  <code>void</code>, not a call. The parser services also offer
  <code>getTypeAtLocation(node)</code>, which does the mapping for you,
  and <code>@typescript-eslint/utils</code> exports
  <code>getParserServices(context)</code>, which fails clearly when type
  information is not configured. This is the cost noted in
  <a href="/typescript/ts-async-typing">Typing async code</a> (I10): a
  syntax rule needs one file, a type-aware rule needs the whole Program
  parsed and bound first, close to a full type-check added to lint.
</p>

<h3>Language service plugins, briefly</h3>
<p>
  The editor does not run <code>tsc</code>; it talks to a long-running
  <b>language service</b> (tsserver) that keeps a Program current as you
  type and answers completions, hovers, diagnostics and quick fixes. A
  <b>language service plugin</b>, listed in
  <code>compilerOptions.plugins</code>, wraps that service and returns a
  decorated one that can add completions, add or hide diagnostics, and
  add quick fixes: typed CSS-module class names, framework-specific
  hints, checks inside SQL or GraphQL template strings.
</p>
<p>
  The limit matters most. Plugins run only in the editor;
  <code>tsc</code> does not load them, so a plugin's error never fails a
  build. Anything that must be enforced needs a CLI check or lint rule.
</p>

<h3>TypeScript 7 and tools built on the JavaScript API</h3>
<p>
  The TypeScript team has rewritten the compiler in Go for speed
  (<a href="/typescript/ts-build-performance">A6</a> covers what that
  buys). What follows was observed by installing the packages in
  December 2026; check the current state before planning an upgrade.
</p>
<p>
  <b>The JavaScript API left the main entry point.</b> npm's
  <code>latest</code> tag for <code>typescript</code> pointed at 7.1.2,
  where <code>require("typescript")</code> returns only
  <code>version</code> and <code>versionMajorMinor</code>. Every script
  in this chapter fails against it on its first call.
</p>
<p>
  <b>A new API talks to the native compiler.</b> The package exports
  <code>typescript/sync</code> and <code>typescript/async</code> (an
  <code>API</code> class) and <code>typescript/ast</code>
  (<code>SyntaxKind</code> and node helpers). Creating an
  <code>API</code> started the bundled native <code>tsc</code> as a
  child process with an <code>--api</code> flag; each call is a request
  to it. The concepts carry over: open a project in a snapshot, take its
  program and checker.
</p>
<pre><code>import { API } from "typescript/sync";
import { SyntaxKind } from "typescript/ast";

const api = new API({ cwd: process.cwd() });
const snapshot = api.createSnapshot({ openProjects: ["tsconfig.json"] });
const { program, checker } = snapshot.getProjects()[0];
const sf = program.getSourceFile("src/cart.ts");

sf.forEachChild(function visit(node) {
  if (node.kind === SyntaxKind.Identifier) {
    console.log(node.text, "-&gt;", checker.typeToString(checker.getTypeAtLocation(node)));
  }
  node.forEachChild(visit);
});
api.close();</code></pre>
<pre><code>total -&gt; (prices: number[], tax?: number) =&gt; number
prices -&gt; number[]
...  (output trimmed)
raw -&gt; any
first -&gt; any</code></pre>
<p>
  <b>What does not carry over:</b>
</p>
<ul>
  <li>
    <b>Kind numbers changed.</b> <code>SyntaxKind.SourceFile</code> is
    308 in TypeScript 5.9 and 6.0 and 307 in 7.1; <code>Identifier</code>
    went from 80 to 79. Code that stores or compares literal numbers
    breaks silently.
  </li>
  <li>
    <b>No custom transformers in emit.</b> The new
    <code>Program</code>'s <code>emit</code> takes only an optional
    "emit only" choice; there is no transformers argument.
  </li>
  <li>
    <b>Calls cross a process boundary.</b> Every
    <code>getTypeAtLocation</code> is a message to another process
    rather than a function call, which changes what is cheap. The
    <code>API</code> class has a <code>batch</code> method for sending
    several requests at once.
  </li>
</ul>
<p>
  <b>The ecosystem is in transition.</b> typescript-eslint 8.77, current
  at the time, declared support for TypeScript below 6.1, and its parser
  stopped at load time with TypeScript 7 installed:
  <code>typescript-eslint does not support TS 7.0.</code>, plus a link
  to guidance on running TypeScript 6 side by side. ts-morph kept
  working, because it bundles its own compiler (6.0.3); its answers then
  follow 6.0, not the compiler that checks your build.
</p>
<p>
  A practical plan: keep a TypeScript 6 install for every tool that
  needs the JavaScript API, let the native compiler check, and port
  custom tools to the new API one at a time, transformers first (into a
  bundler plugin or a one-time codemod), since the new emit has no slot
  for them. Logic written against symbols, types and tree shapes ports;
  logic written against kind numbers or internal fields does not.
</p>

<h3>Pitfalls, collected</h3>
<ul>
  <li>Comparing kinds by printed name or by number: names alias, numbers change. Use the enum or <code>ts.isX</code>.</li>
  <li>Reporting <code>pos</code>, which includes trivia, instead of <code>getStart(sf)</code>.</li>
  <li>Identifying things by name or printed type instead of by symbol, after <code>getAliasedSymbol</code>.</li>
  <li>Asking a tree walk a semantic question: inferred <code>any</code> and re-exports are invisible to it.</li>
  <li>Applying edits front to back, or reprinting whole files.</li>
  <li>Relying on a transformer in a build that never runs TypeScript's emitter.</li>
</ul>

<h3>Interview questions</h3>
<p>
  These come up for roles that own tooling, linting or large refactors.
</p>

<h4>1. Walk me through what the TypeScript compiler does with a file.</h4>
<p>
  <b>Model answer.</b> "The scanner makes tokens and the parser builds a
  syntax tree per file. The binder creates symbols in per-scope tables,
  merges declarations that may merge, and records control flow. A
  Program holds all files; its checker computes types lazily and
  reports diagnostics. The emitter runs transformers that strip types
  and lower syntax, then prints JavaScript and declarations."
</p>
<p>
  <b>Follow-up: why can esbuild compile TypeScript without any of the
  checker?</b> "Emitting mostly needs syntax: delete annotations and
  print, one file at a time. A few features need other files, such as
  whether a re-exported name is only a type; <code>isolatedModules</code>
  forbids exactly those, so per-file tools stay correct."
</p>

<h4>2. What is the difference between a symbol and a type?</h4>
<p>
  <b>Model answer.</b> "A symbol is the identity of a declared thing,
  with its declarations; a type is the set of values allowed at a
  location. Many symbols share the type <code>string</code>. One symbol
  has different types where narrowing applies. And one symbol can have
  several declarations, like a merged interface."
</p>
<div class="warn">
  <span class="ttl">&#9888; The trap</span>
  The tempting way to check "is this the function I am looking for?"
  is to compare the identifier's text or <code>typeToString</code> of
  its type. Text fails for <code>import { fetchJson as load }</code> and
  for unrelated locals with the same name; printed types match for any
  two functions with the same signature. Get the symbol, follow aliases
  with <code>getAliasedSymbol</code>, and compare symbols by identity.
</div>
<p>
  <b>Follow-up: how do you get from an import to the declaration?</b>
  "<code>getSymbolAtLocation</code> on the imported name returns an
  alias symbol whose declaration is the import specifier.
  <code>getAliasedSymbol</code> follows it, through re-exports too, to
  the real symbol; its <code>declarations</code> point at the nodes in
  the declaring file, and <code>getSourceFile()</code> on one gives the
  file."
</p>

<h4>3. How would you rename a widely used function across a large codebase?</h4>
<p>
  <b>Model answer.</b> "With a symbol-aware codemod, not
  find-and-replace. Build a Program, get the target's symbol, visit
  identifiers, resolve aliases, collect edits for matches, and apply
  them from the end of each file backwards so offsets stay valid and
  formatting survives. ts-morph's <code>rename</code> does it through
  the language service in a few lines."
</p>
<p>
  <b>Follow-up: how do you know the codemod was right?</b> "Type-check
  before and after: a correct rename changes no diagnostics. Run the
  tests. Read a sample of the diff, especially aliases, re-exports and
  shorthand properties. Commit the generated change on its own, and
  keep the codemod to rerun on branches that land later."
</p>

<h4>4. Why are type-aware lint rules slower, and where do they get types?</h4>
<p>
  <b>Model answer.</b> "typescript-eslint converts TypeScript's tree to
  ESTree and keeps maps between them. For type-aware rules it builds a
  Program for the file's project; a rule maps its node across and asks
  the checker. The cost is the Program: every imported and lib file
  parsed and bound, close to a full type-check."
</p>
<p>
  <b>Follow-up: what does TypeScript 7 change here?</b> "The main
  <code>typescript</code> entry point no longer exposes the JavaScript
  API, and typescript-eslint refused to load with TypeScript 7
  installed. The new API reaches the native compiler in a separate
  process. Until tools move, teams keep TypeScript 6 for tools and the
  native compiler for checking."
</p>

<p><b>How to recognise a compiler API question in the wild:</b></p>
<ul>
  <li>"We need a lint rule or a script that knows the type of something."</li>
  <li>A refactor across hundreds of files that find-and-replace would get wrong.</li>
  <li>Words such as AST, codemod, transformer, <code>getTypeAtLocation</code> or ts-morph in a job description.</li>
  <li>A tool that breaks after a TypeScript upgrade with "is not a function" on <code>ts.createProgram</code>.</li>
</ul>

<div class="say">
  <span class="ttl">Say it like this &rarr;</span> "The parser tells me
  what the code says, the binder tells me which declaration a name
  means, and the checker tells me what type it has. Syntax questions
  need only the tree; anything about meaning needs a Program. And when I
  change code, I edit text at node positions, last edit first, so the
  diff stays small."
</div>

<div class="bx is-ref">
  <span class="ttl">Before you move on</span>
  <ul>
    <li>Name the five stages, what each produces, and which API call exposes each product.</li>
    <li>Parse a snippet with <code>createSourceFile</code>, walk it with <code>forEachChild</code>, and find a node's kind and fields in an AST explorer.</li>
    <li>Explain <code>pos</code>, <code>getStart</code> and <code>end</code>, and convert an offset to a line and column.</li>
    <li>Build a Program from a tsconfig and use <code>getTypeAtLocation</code>, <code>getSymbolAtLocation</code> and <code>typeToString</code>.</li>
    <li>Give an example of one symbol with several types, and of an alias that must be resolved.</li>
    <li>Write a visitor that finds written and inferred <code>any</code>, and one that lists exported signatures.</li>
    <li>Say where <code>before</code> and <code>after</code> transformers run and four things transformers cannot do.</li>
    <li>Choose between text edits, reprinting and ts-morph for a codemod, and apply edits in a safe order.</li>
    <li>Say what TypeScript 7 changes for tools built on the JavaScript API.</li>
  </ul>
</div>`,
};
