import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsapi-pipeline-order",
      chapter: "ts-compiler-api",
      level: "advanced",
      skill: "sequence",
      section: "the-pipeline-five-stages-one-product-each",
      kind: "order",
      prompt:
        "<p>Put the compiler's stages in the order they handle a file, from source text to JavaScript output.</p>",
      items: [
        { id: "scan", text: "Scanner: characters into tokens" },
        { id: "parse", text: "Parser: tokens into a syntax tree for the file" },
        { id: "bind", text: "Binder: symbols, scopes, parent pointers and flow nodes" },
        { id: "check", text: "Checker: types and diagnostics, computed on demand" },
        { id: "emit", text: "Emitter: transformers, then printing .js and .d.ts" },
      ],
      why: "Each stage consumes the previous one's product: the parser pulls tokens from the scanner, the binder walks the tree to create symbols, the checker needs symbols to connect names to declarations and compute types, and the emitter transforms the tree and prints it. The emitter does not need the checker for plain syntax, which is why transpile-only tools can skip it.",
    },
    {
      id: "tsapi-pos-vs-start",
      chapter: "ts-compiler-api",
      level: "advanced",
      skill: "diagnose",
      section: "reading-an-ast",
      kind: "single",
      prompt:
        "<p>A custom check reports problems at <code>node.pos</code>. For a statement preceded by a comment line, the editor highlights the comment instead of the statement. What is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "Add 1 to node.pos, because positions are zero-based.",
          why: "Zero-basing explains a one-character offset, not a whole comment line. The gap is the leading trivia, whose length varies.",
        },
        {
          id: "b",
          text: "Report node.getStart(sourceFile), which skips the node's leading whitespace and comments.",
          why: "Right. pos is where the node's full text starts, leading trivia included; getStart is the first real character, which is what an error location should point at.",
        },
        {
          id: "c",
          text: "Report node.end, which marks where the node's own text starts.",
          why: "end is one past the node's last character, so reporting it points after the statement, not at its start.",
        },
        {
          id: "d",
          text: "Parse with setParentNodes set to true, so that pos skips the leading comments and points at the statement.",
          why: "Parent pointers change what methods can find, not the positions. pos includes trivia with or without parents.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsapi-symbol-identity",
      chapter: "ts-compiler-api",
      level: "advanced",
      skill: "concept",
      section: "programs-and-the-type-checker",
      kind: "single",
      prompt:
        '<p>A tool must find every call to <code>track</code> exported from <code>analytics.ts</code>. Some files import it as <code>import { track as log } from "./analytics"</code>, and one file has its own unrelated <code>function track()</code> with the same signature. Which test is reliable?</p>',
      choices: [
        {
          id: "a",
          text: 'The callee identifier\'s text is "track".',
          why: "This misses the aliased import named log and matches the unrelated local function.",
        },
        {
          id: "b",
          text: "checker.typeToString of the callee's type equals the exported function's printed type.",
          why: "The unrelated function has the same signature, so its printed type is identical. Types describe shape, not identity.",
        },
        {
          id: "c",
          text: "The callee's symbol, after getAliasedSymbol when it is an alias, is the same object as the exported function's symbol.",
          why: "Right. The import gives an alias symbol; resolving it yields the declaring symbol, and comparing symbols by identity separates the real function from a look-alike.",
        },
        {
          id: "d",
          text: "The callee's type has exactly one call signature.",
          why: "Countless functions have one call signature. That says nothing about which declaration the name refers to.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsapi-find-any-tradeoff",
      chapter: "ts-compiler-api",
      level: "advanced",
      skill: "tradeoff",
      section: "a-first-analysis-find-every-any",
      kind: "single",
      prompt:
        "<p>A team wants a CI number for how much <code>any</code> the code has. One engineer proposes counting <code>AnyKeyword</code> nodes with <code>createSourceFile</code> only, because it needs no Program and runs fast. What does that approach miss?</p>",
      choices: [
        {
          id: "a",
          text: "Values that are any by inference, such as const data = JSON.parse(text), which only the checker can see.",
          why: "Right. A syntax walk sees only the written keyword. Inferred any has no node of its own; finding it needs getTypeAtLocation and the Any type flag, which needs a Program.",
        },
        {
          id: "b",
          text: "Nothing: under strict, every any in a TypeScript file is written out as the any keyword somewhere in that file.",
          why: "JSON.parse returns any from a lib file, so data is any with no keyword in the user's file at all.",
        },
        {
          id: "c",
          text: "Uses of any inside type aliases, which createSourceFile does not parse.",
          why: "createSourceFile parses the whole file, type aliases included. Written any inside them is an AnyKeyword node and is counted.",
        },
        {
          id: "d",
          text: "any in .tsx files, which need a separate parser.",
          why: "The same parser handles .tsx when the file name or script kind says so; JSX is not the gap here.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsapi-transformer-not-run",
      chapter: "ts-compiler-api",
      level: "advanced",
      skill: "diagnose",
      section: "transformers-changing-the-tree-during-emit",
      kind: "single",
      prompt:
        "<p>A transformer that strips <code>console.debug</code> calls works in a script that calls <code>program.emit</code> with it. The production build uses esbuild, and the debug calls are still in the bundle. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The transformer was registered in the after slot instead of before, so it only saw emitted JavaScript and matched nothing.",
          why: "Either slot can see console.debug calls; they exist in both TypeScript and JavaScript. The slot is not why nothing happened.",
        },
        {
          id: "b",
          text: "esbuild type-checks first and discards transformed output that fails the check.",
          why: "esbuild does not type-check at all. It compiles each file from syntax with its own compiler.",
        },
        {
          id: "c",
          text: "The transformer must also be listed in tsconfig's plugins option.",
          why: "plugins lists language service plugins for the editor. No tsconfig option loads emit transformers, and esbuild ignores both.",
        },
        {
          id: "d",
          text: "esbuild has its own parser and emitter, so a transformer written for TypeScript's emitter never runs in that build.",
          why: "Right. TypeScript transformers run only where TypeScript's emit runs. In an esbuild build the change needs an esbuild plugin, or a codemod that removes the calls from the source.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsapi-edit-order",
      chapter: "ts-compiler-api",
      level: "advanced",
      skill: "diagnose",
      section: "codemods-the-api-by-hand-or-ts-morph",
      kind: "single",
      prompt:
        "<p>A codemod collects edits for every <code>oldName</code> in a file, each as a start and end offset measured on the original text, then applies them in source order. The first replacement in each file is right and later ones land in the wrong places. What is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "Re-parse the file after every edit and recompute all offsets.",
          why: "That works but repeats the parse once per edit. Applying the same edits in the reverse order gives the same result with one parse.",
        },
        {
          id: "b",
          text: "Sort the edits by start, descending, so each replacement only shifts text after the edits still to be applied.",
          why: "Right. An edit changes the length of everything after it, so earlier offsets stay valid only if later positions are edited first. Overlapping edits should be rejected.",
        },
        {
          id: "c",
          text: "Use node.pos instead of getStart so the offsets include trivia.",
          why: "Using pos would replace the leading whitespace too; it does not stop each edit from shifting the ones after it.",
        },
        {
          id: "d",
          text: "Print the whole tree with ts.createPrinter after renaming the identifiers, instead of applying text edits by offset.",
          why: "That avoids offsets but reformats the entire file, turning a rename into a diff of every line.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsapi-ts7-tools",
      chapter: "ts-compiler-api",
      level: "advanced",
      skill: "diagnose",
      section: "typescript-7-and-tools-built-on-the-javascript-api",
      kind: "single",
      prompt:
        "<p>After upgrading <code>typescript</code> to 7, a team's in-house API report script fails with <code>ts.createProgram is not a function</code>, and lint stops with <code>typescript-eslint does not support TS 7.0.</code> What is the sound first step?</p>",
      choices: [
        {
          id: "a",
          text: "Downgrade permanently to TypeScript 5, since the compiler API no longer exists.",
          why: "An API still exists, reached through typescript/sync and typescript/async and the native compiler; it has a different shape, not zero capability.",
        },
        {
          id: "b",
          text: "Replace every ts. call with the same name imported from typescript/ast.",
          why: "typescript/ast has syntax helpers, not createProgram or the checker, and the new API's programs come from snapshots of a running native process. A name swap does not port the script.",
        },
        {
          id: "c",
          text: "Keep a TypeScript 6 install for the tools that use the JavaScript API, check with the native compiler, and port each tool to the new API over time.",
          why: "Right. In TypeScript 7 the main entry exposes only the version, so tools built on the old API need a TypeScript 6 copy until they are ported; typescript-eslint's own error points at running the two side by side.",
        },
      ],
      answer: "c",
    },
  ],
};
