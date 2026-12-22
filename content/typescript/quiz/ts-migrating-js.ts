import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsmigr-allowjs-any",
      chapter: "ts-migrating-js",
      level: "advanced",
      skill: "concept",
      section: "allowjs-one-program-two-languages",
      kind: "single",
      prompt:
        '<p>A project has <code>allowJs</code> and <code>strict</code> on. <code>text.js</code> exports <code>function slug(title) { return title.toLowerCase(); }</code> with no JSDoc. In <code>main.ts</code>, the line <code>const id: number = slug("Hi")</code> compiles with no error. Why?</p>',
      choices: [
        {
          id: "a",
          text: "strict does not apply to lines that call into JavaScript files.",
          why: "strict applies to the whole TypeScript file, calls included. The call is checked; it is checked against a type that accepts anything.",
        },
        {
          id: "b",
          text: "allowJs turns off type checking for every TypeScript file that imports from a JavaScript file, main.ts included.",
          why: "allowJs only puts JavaScript files into the program. The importing TypeScript file is checked as usual, which is why other mistakes in it would still be reported.",
        },
        {
          id: "c",
          text: "title has no type to infer from, so it is any, and so is the return value, which is assignable to number.",
          why: "Right. Inference inside a JavaScript file stops at an untyped parameter, so slug returns any. One JSDoc @param {string} would make it return string and expose the bug.",
        },
        {
          id: "d",
          text: "toLowerCase is typed as returning any in the standard library.",
          why: "On a string, toLowerCase returns string. The problem is that title is not known to be a string, so the call is on any and returns any.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsmigr-leaf-first",
      chapter: "ts-migrating-js",
      level: "advanced",
      skill: "tradeoff",
      section: "choosing-an-order-leaf-first-or-entry-first",
      kind: "single",
      prompt:
        "<p>A team argues about order. One side wants to convert <code>app.js</code> and the route handlers first, because that is where most bugs are. The other wants to start with files that import nothing from the codebase. What is the strongest argument for starting with the leaves?</p>",
      choices: [
        {
          id: "a",
          text: "A file converted after its imports sees real types at its edges, so it is checked properly at once and is not reopened when files below it change.",
          why: "Right. A file converted on top of JavaScript sees mostly any from its imports, gets little checking, and its types shift as the files below are converted later.",
        },
        {
          id: "b",
          text: "The compiler refuses to compile a TypeScript file that imports a JavaScript file.",
          why: "With allowJs on, TypeScript files import JavaScript freely; that is what makes incremental migration possible in either order.",
        },
        {
          id: "c",
          text: "Leaf files are the largest, so converting them first removes the most code.",
          why: "Size has nothing to do with it. Leaves are chosen for their position in the import graph, and many are small utilities.",
        },
        {
          id: "d",
          text: "Entry points cannot be converted until allowJs is turned off.",
          why: "Entry points can be converted at any time. The cost of converting them early is weak checking, not a compiler restriction.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsmigr-closure",
      chapter: "ts-migrating-js",
      level: "advanced",
      skill: "diagnose",
      section: "turning-on-strict-in-stages",
      kind: "single",
      prompt:
        '<p>To turn on <code>strictNullChecks</code> gradually, a developer adds <code>src/billing/tsconfig.json</code>, which extends the root config, sets the flag and includes only <code>"."</code>. Running it reports errors in <code>src/shared/date.ts</code>, outside billing. Adding <code>"exclude": ["../shared"]</code> does not help. What is going on?</p>',
      choices: [
        {
          id: "a",
          text: "extends copies the parent's include list, so the whole of src is checked.",
          why: "include is not merged with the parent's; the child's include replaces it. The extra file arrives another way.",
        },
        {
          id: "b",
          text: "strictNullChecks always applies to the whole repository, whichever config sets it.",
          why: "Flags apply per program. The root config without the flag reports none of these errors; only this program has the flag.",
        },
        {
          id: "c",
          text: "The path in exclude is written wrong for a nested config; with the right relative path to src/shared, the errors in date.ts would go away.",
          why: "exclude only removes files from the starting set. A file that an included file imports is loaded and checked whatever exclude says.",
        },
        {
          id: "d",
          text: "Billing imports date.ts, so it is part of the program and gets checked; billing can go strict only once date.ts passes too.",
          why: "Right. A program is its included files plus everything they import, and the checker reports errors in all of them. Fix the imported file first, which is the leaf-first rule again.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsmigr-expect-error",
      chapter: "ts-migrating-js",
      level: "advanced",
      skill: "concept",
      section: "handling-any-honestly",
      kind: "single",
      prompt:
        "<p>During a migration, a file has two suppressed errors, one under <code>// @ts-ignore</code> and one under <code>// @ts-expect-error</code>. A later commit fixes the cause of both. What does the compiler do on the next build?</p>",
      choices: [
        {
          id: "a",
          text: "It reports both comments as unused.",
          why: "@ts-ignore never reports anything, used or not. That is exactly why it is risky to leave in a codebase.",
        },
        {
          id: "b",
          text: "It reports TS2578, an unused '@ts-expect-error' directive, and says nothing about the @ts-ignore.",
          why: "Right. @ts-expect-error insists that an error is there to suppress, so it flags itself once the error is gone. The @ts-ignore stays silently, and will also hide any new error that appears on that line.",
        },
        {
          id: "c",
          text: "It reports nothing; both comments are only hints for the editor.",
          why: "Both are read by the compiler. @ts-expect-error in particular is checked: if no error follows it, that is an error itself.",
        },
        {
          id: "d",
          text: "It deletes the now unused @ts-expect-error comment from the file automatically and leaves the @ts-ignore in place.",
          why: "tsc does not edit source files. It reports the unused directive, and a person or a fix-all command removes it.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsmigr-ratchet-total",
      chapter: "ts-migrating-js",
      level: "advanced",
      skill: "diagnose",
      section: "handling-any-honestly",
      kind: "single",
      prompt:
        "<p>CI fails a build when the total number of explicit <code>any</code> in the codebase rises above a committed baseline. A pull request removes five <code>any</code> from <code>cart.ts</code> and adds three to <code>auth.ts</code>, which had none. The reviewer objects although CI is green. Who is right, and what should the check do?</p>",
      choices: [
        {
          id: "a",
          text: "CI is right: the total went down, which is all a migration needs.",
          why: "The total hides that a clean file got worse. Three new any are three new holes, whatever was fixed elsewhere in the same pull request.",
        },
        {
          id: "b",
          text: "Nobody: counting any is pointless because inferred any cannot be counted.",
          why: "A text count misses inferred any, but it still measures the explicit ones well. A tool that asks the checker can count the rest; neither replaces a per-file check.",
        },
        {
          id: "c",
          text: "The reviewer: the ratchet should compare counts per file, so auth.ts going from 0 to 3 fails even though the total fell.",
          why: "Right. A per-file ratchet names exactly the file that regressed, and the improvement in cart.ts is still written into the baseline once the build passes.",
        },
        {
          id: "d",
          text: "The reviewer: CI should require the total to fall by at least ten in every pull request.",
          why: "A quota punishes feature work that touches no migration code and does not catch the problem here, which is a regression in one file.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsmigr-mixin",
      chapter: "ts-migrating-js",
      level: "advanced",
      skill: "tradeoff",
      section: "dynamic-patterns-the-checker-rejects",
      kind: "single",
      prompt:
        "<p>After renaming <code>doc.js</code> to <code>doc.ts</code>, <code>Object.assign(Doc.prototype, Serializable)</code> still runs at startup, but <code>new Doc(\"a\").toJSON()</code> now fails with TS2339, <code>Property 'toJSON' does not exist on type 'Doc'</code>. The team wants the rename commit to change no behaviour. Which fix fits that commit?</p>",
      choices: [
        {
          id: "a",
          text: "Declare interface Doc { toJSON(): { id: string } } next to the class, so it merges into the class type and the runtime is untouched.",
          why: "Right. Interface merging describes what Object.assign adds without changing any code that runs. Rewriting the mixin as a function that returns a subclass can come later, in a typing commit.",
        },
        {
          id: "b",
          text: "Rewrite Serializable as a mixin function that returns a typed subclass of Doc, and use that subclass at every call site in the same commit.",
          why: "That is the better end state, but it changes how Doc is built and every place it is created, which is not a behaviour-free rename.",
        },
        {
          id: "c",
          text: "Cast at each call site: (doc as any).toJSON().",
          why: "It compiles, but it spreads an escape hatch to every caller and checks nothing. One declaration next to the class fixes all callers at once.",
        },
        {
          id: "d",
          text: "Delete the Object.assign line, because TypeScript classes cannot receive methods at runtime.",
          why: "Classes can receive methods at runtime, exactly as before; types are erased. Deleting the line would remove toJSON and break the program.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsmigr-overall-order",
      chapter: "ts-migrating-js",
      level: "advanced",
      skill: "sequence",
      section: "how-to-know-it-is-done",
      kind: "order",
      prompt:
        "<p>Put these milestones of a whole migration in the order they should happen, from the first week to the last.</p>",
      items: [
        { id: "allowjs", text: "Turn on allowJs and make tsc --noEmit a required CI check" },
        { id: "waves", text: "Convert files leaf-first in waves, a rename commit then a typing commit each" },
        { id: "folders", text: "Turn on the larger strict flags folder by folder, low folders in the graph first" },
        { id: "root", text: "Move every strict flag into the root config and delete the per-folder configs" },
        { id: "remove", text: "Remove allowJs from the config and keep the ratchet in CI" },
      ],
      why: "Nothing can be converted incrementally until both languages share one program and the checker guards main. Folders can only go strict once their files, and everything they import, are TypeScript that passes. The root config takes the flags once every folder has them, and allowJs goes last, when no JavaScript is left to load.",
    },
  ],
};
