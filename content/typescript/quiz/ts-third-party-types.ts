import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tstypes-bundled-wins",
      chapter: "ts-third-party-types",
      level: "intermediate",
      skill: "concept",
      section: "how-typescript-finds-the-types-for-an-import",
      kind: "single",
      prompt:
        '<p>A project has <code>tiny-slug</code> installed, which ships its own <code>dist/index.d.ts</code> through a <code>types</code> condition. Someone also installed <code>@types/tiny-slug</code>, whose declarations are different. Which declaration does <code>import { slugify } from "tiny-slug"</code> use?</p>',
      choices: [
        {
          id: "a",
          text: "The @types package, because DefinitelyTyped is checked before the package itself.",
          why: "The order is the other way round. The compiler asks the package first and only tries node_modules/@types when the package has no declaration.",
        },
        {
          id: "b",
          text: "The package's own dist/index.d.ts; @types/tiny-slug is not used for this import.",
          why: "Right. Bundled types win for imports. The @types package is still loaded as an implicit type library, which is why it should be uninstalled rather than left behind.",
        },
        {
          id: "c",
          text: "Both, merged together, so either declaration's functions can be imported.",
          why: "Module resolution picks one file per import. The two declarations are never merged into one module.",
        },
        {
          id: "d",
          text: "Neither: the compiler reports a conflict and asks you to remove one.",
          why: "No error is reported for this. The package's own types are chosen silently, which is why a stale @types package often goes unnoticed.",
        },
      ],
      answer: "b",
    },
    {
      id: "tstypes-stale-sibling",
      chapter: "ts-third-party-types",
      level: "intermediate",
      skill: "diagnose",
      section: "the-exports-map-and-the-types-condition",
      kind: "single",
      prompt:
        '<p>A package\'s map is <code>"exports": { ".": { "import": "./dist/index.js", "types": "./types/index.d.ts" } }</code>. The current API is in <code>types/index.d.ts</code>, but your ESM project gets <code>TS2554: Expected 1 arguments, but got 2</code> for a call the docs show. The package also contains an old <code>dist/index.d.ts</code>. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "The compiler matched import first, found dist/index.d.ts beside dist/index.js, and used that stale file.",
          why: "Right. Keys are tried in written order, and a JavaScript target is turned into the declaration beside it. Putting types first would have stopped the lookup at types/index.d.ts.",
        },
        {
          id: "b",
          text: "TypeScript ignores the types condition in exports unless it is also listed by name in tsconfig's customConditions.",
          why: "types is always part of TypeScript's condition set under nodenext and bundler; customConditions only adds extra names.",
        },
        {
          id: "c",
          text: "The two declaration files were merged and the older signature took priority.",
          why: "One import resolves to one file. Nothing merges dist/index.d.ts with types/index.d.ts.",
        },
        {
          id: "d",
          text: "The project must be on node10 resolution, which reads only the top-level types field.",
          why: "node10 ignores exports completely and this package has no top-level types field, so node10 would not reach dist/index.d.ts through this map at all.",
        },
      ],
      answer: "a",
    },
    {
      id: "tstypes-version-behind",
      chapter: "ts-third-party-types",
      level: "intermediate",
      skill: "diagnose",
      section: "when-a-library-and-its-types-disagree",
      kind: "single",
      prompt:
        '<p>The changelog of <code>no-types</code> 3.5 announces <code>padEnd</code>. You have <code>no-types@3.5.0</code> and <code>@types/no-types@3.4.9</code>, and <code>import { padEnd } from "no-types"</code> fails with TS2305. Calling it from plain JavaScript works. What is the most likely cause, and the fix that lasts?</p>',
      choices: [
        {
          id: "a",
          text: "The library release is broken; downgrade it to 3.4 and pin that version so it keeps matching the installed types.",
          why: "The JavaScript works. Downgrading throws away the feature to satisfy a description that is simply out of date.",
        },
        {
          id: "b",
          text: "skipLibCheck is off; turning it on will make the error go away.",
          why: "skipLibCheck only skips checking .d.ts files. The import is in your code and is still checked against the declaration, which lacks padEnd.",
        },
        {
          id: "c",
          text: "The types describe 3.4. Add padEnd by augmentation for now, and move to @types 3.5 once it is published.",
          why: "Right. @types versions follow the library's major.minor, so 3.4.9 describes 3.4.x. Augmentation fills the gap; a matching @types release replaces it.",
        },
        {
          id: "d",
          text: "The import needs a .js extension because the project uses nodenext.",
          why: "Extensions matter for relative imports under nodenext, not for bare package names. The module resolved; only the export is missing from its declaration.",
        },
      ],
      answer: "c",
    },
    {
      id: "tstypes-types-option",
      chapter: "ts-third-party-types",
      level: "intermediate",
      skill: "diagnose",
      section: "global-types-typeroots-and-types",
      kind: "multi",
      prompt:
        '<p>A project adds <code>"types": []</code> to its tsconfig. It has <code>@types/node</code>, <code>@types/jest</code> and <code>@types/lodash</code> installed. Which of these lines now fail to compile? Pick every one that applies.</p>',
      choices: [
        {
          id: "a",
          text: 'describe("sum", () => {}) in a test file, with no import.',
          why: "describe is a global from @types/jest, which only reached the program through automatic loading. An empty types list stops that.",
        },
        {
          id: "b",
          text: 'import { chunk } from "lodash" in src/math.ts.',
          why: "The types option does not affect how a package import is resolved. The import still finds @types/lodash through the normal lookup.",
        },
        {
          id: "c",
          text: "process.env.PORT in a server file, with no import.",
          why: "process is a global declared by @types/node. Like describe, it was only there through automatic loading.",
        },
        {
          id: "d",
          text: 'import { readFile } from "node:fs/promises" in a server file.',
          why: 'This fails too, with TS2307. Node\'s built-in modules are ambient modules declared inside @types/node, not packages found by lookup, so they vanish with it. List "node" in types.',
        },
      ],
      answers: ["a", "c", "d"],
    },
    {
      id: "tstypes-augment-or-patch",
      chapter: "ts-third-party-types",
      level: "intermediate",
      skill: "tradeoff",
      section: "wrong-types-patch-then-report-upstream",
      kind: "single",
      prompt:
        "<p>A library's <code>PadOptions</code> declares <code>fill: string</code>, but its JavaScript also accepts a number, and your code passes <code>fill: 0</code>. You need it to compile today. Which fix fits best?</p>",
      choices: [
        {
          id: "a",
          text: "A module augmentation in a .d.ts file that redeclares fill on PadOptions as string | number.",
          why: "Augmentation can only add. Redeclaring an existing property with a different type fails with TS2717: Subsequent property declarations must have the same type.",
        },
        {
          id: "b",
          text: "Edit the file in node_modules by hand and leave a note in the README.",
          why: "The next install restores the original file, so the fix disappears on every fresh clone and in CI.",
        },
        {
          id: "c",
          text: "Patch the .d.ts with patch-package or pnpm patch, and report the bug upstream.",
          why: "Right. Changing an existing type needs an edit to the declaration; a recorded patch is reapplied after each install, and the upstream fix lets you delete it later.",
        },
        {
          id: "d",
          text: "Switch to a shorthand declare module so the whole package becomes any.",
          why: "It compiles, but it removes checking from every use of the package to fix one property. That trades a precise problem for a much bigger one.",
        },
      ],
      answer: "c",
    },
    {
      id: "tstypes-missing-steps",
      chapter: "ts-third-party-types",
      level: "intermediate",
      skill: "sequence",
      section: "missing-types-a-minimal-local-declaration",
      kind: "order",
      prompt:
        "<p>An import fails with TS7016: the package ships only JavaScript. Put these steps in the order you should try them, the most reliable source first.</p>",
      items: [
        {
          id: "a",
          text: "Check whether a newer version of the package ships its own types (a types field or condition).",
        },
        {
          id: "b",
          text: "Look for the @types package (folded for scoped names) and install it at the library's major.minor.",
        },
        {
          id: "c",
          text: "Write a minimal declare module covering only the functions you call, using unknown where unsure.",
        },
        {
          id: "d",
          text: "Contribute types upstream: JSDoc and generated declarations in the library, or a DefinitelyTyped package.",
        },
      ],
      why: "Types maintained with the code are best, then community types matched to your version. Only when neither exists do you write your own, kept small so it is easy to check and delete. Contributing upstream takes longest, but it is what lets everyone, including you, delete local declarations.",
    },
    {
      id: "tstypes-jsdoc-library",
      chapter: "ts-third-party-types",
      level: "intermediate",
      skill: "tradeoff",
      section: "typing-your-own-javascript-with-jsdoc-and-checkjs",
      kind: "single",
      prompt:
        "<p>A team owns a small JavaScript utility library used by several TypeScript apps. They want the apps to get accurate types but do not want a compile step for the library's code. What fits?</p>",
      choices: [
        {
          id: "a",
          text: "Write a hand-maintained index.d.ts next to the JavaScript and publish it.",
          why: "It works, but nothing checks it against the code, so it drifts like documentation. Generated declarations avoid that.",
        },
        {
          id: "b",
          text: "Let each app add a shorthand declare module for the library in its own project.",
          why: "Every app then treats the whole library as any, which gives up the accurate types the team asked for.",
        },
        {
          id: "c",
          text: "Add // @ts-check to the library's files, so the apps read the JSDoc directly.",
          why: "@ts-check checks the library's own files. Apps importing the published package still need declaration files unless they compile its JavaScript themselves with allowJs.",
        },
        {
          id: "d",
          text: "Add JSDoc and checkJs to the library, and emit .d.ts files with allowJs, declaration and emitDeclarationOnly.",
          why: "Right. The JavaScript still runs as written, the checker verifies the JSDoc, and the generated declarations ship with the package, so they cannot drift from the code.",
        },
      ],
      answer: "d",
    },
  ],
};
