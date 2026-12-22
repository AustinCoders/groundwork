import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsmod-elision-side-effect",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "diagnose",
      section: "type-only-imports-and-exports",
      kind: "single",
      prompt:
        '<p><code>main.ts</code> contains <code>import { plugin } from "./register";</code> but never uses <code>plugin</code>. <code>register.ts</code> registers a date-picker when it loads. Compiled with tsc and default settings, the date-picker never appears, and the emitted <code>main.js</code> has no import of <code>./register</code> at all. Why?</p>',
      choices: [
        {
          id: "a",
          text: "tsc elided the import: no imported name was used as a value, so the whole declaration was dropped.",
          why: 'Classic import elision removes names not used as values and then removes an import with nothing left, side effects included. import "./register" or verbatimModuleSyntax keeps it.',
        },
        {
          id: "b",
          text: "tsc decided plugin was a type, because register.ts exports nothing but types.",
          why: "plugin is a value export. tsc dropped it because main.ts never used it as a value, not because of what kind of export it is.",
        },
        {
          id: "c",
          text: "Node caches modules, so register.ts ran once while tsc compiled the build and was not run again at run time.",
          why: "Nothing from the build runs at run time. The import is simply missing from main.js, so register.ts is never loaded.",
        },
        {
          id: "d",
          text: "ES modules only run a dependency when one of its bindings is read for the first time.",
          why: "ES modules evaluate every imported module once, whether or not its bindings are read. The module was never imported in the output.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsmod-verbatim-inline",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "concept",
      section: "verbatimmodulesyntax-what-you-write-is-what-you-get",
      kind: "single",
      prompt:
        '<p>With <code>verbatimModuleSyntax</code> on, a file contains exactly one import: <code>import { type Theme } from "./theme";</code>. <code>theme.ts</code> also injects a stylesheet when it loads. What does the emitted JavaScript contain for this line?</p>',
      choices: [
        {
          id: "a",
          text: "Nothing: Theme is a type, so the line is removed and theme.ts never loads.",
          why: "That is what import type { Theme } would do. The inline type modifier removes only the name, not the declaration.",
        },
        {
          id: "b",
          text: 'import { Theme } from "./theme"; which fails because theme.js has no Theme export.',
          why: "verbatimModuleSyntax always deletes names marked type; it never keeps them. Unmarked type names are what the checker rejects with TS1484.",
        },
        {
          id: "c",
          text: 'import {} from "./theme"; so theme.js still loads and its stylesheet is injected.',
          why: "The marked name goes and the declaration stays. An empty import still loads and evaluates the module, so side effects survive.",
        },
        {
          id: "d",
          text: 'import "./theme"; with the braces removed, because empty braces are not valid syntax.',
          why: "import {} from is valid JavaScript, and tsc writes it that way. It has the same effect as a bare import.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsmod-js-extension",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "diagnose",
      section: "why-you-import-a-ts-file-as-js",
      kind: "single",
      prompt:
        '<p>A Node service has <code>"type": "module"</code> and <code>"module": "nodenext"</code>. The line <code>import { db } from "./db";</code> gives <code>TS2835 ... Did you mean \'./db.js\'?</code>, although the file is <code>src/db.ts</code> and there is no <code>db.js</code> in <code>src</code>. What is the right fix?</p>',
      choices: [
        {
          id: "a",
          text: 'Write "./db.ts", because that is the file that exists in src.',
          why: "tsc does not rewrite specifiers, so the emitted file would import ./db.ts, which is not in dist. tsc also refuses .ts imports without allowImportingTsExtensions (TS5097).",
        },
        {
          id: "b",
          text: 'Write "./db.js": Node will run dist/db.js, and the checker maps .js back to db.ts.',
          why: "The specifier must name the file that exists after compiling. At check time TypeScript strips .js and finds db.ts, so both lookups agree.",
        },
        {
          id: "c",
          text: 'Switch to "moduleResolution": "bundler" so the extension can stay off.',
          why: "That silences the checker, but Node still runs the output and refuses ./db with ERR_MODULE_NOT_FOUND. bundler is for code a bundler builds.",
        },
        {
          id: "d",
          text: "Create an empty src/db.js next to db.ts so the checker can find the file it is asking for.",
          why: "The checker is not asking for a db.js in src: once the specifier ends in .js it strips the extension and finds db.ts. The db.js that matters is the one tsc writes to dist.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsmod-probe-order",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "sequence",
      section: "why-you-import-a-ts-file-as-js",
      kind: "order",
      prompt:
        '<p>Under <code>"moduleResolution": "nodenext"</code>, a file imports <code>"./format.js"</code>. Put the files the checker tries in the order it tries them, first to last. It stops at the first that exists.</p>',
      items: [
        { id: "ts", text: "format.ts" },
        { id: "tsx", text: "format.tsx" },
        { id: "dts", text: "format.d.ts" },
        { id: "js", text: "format.js" },
      ],
      why: "TypeScript strips the .js and tries its own source extensions first, then the declaration file, and only then the JavaScript file itself. That is why a format.d.ts beside format.js is what the checker reads.",
    },
    {
      id: "tsmod-synthetic-default-crash",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "diagnose",
      section: "commonjs-interop-and-esmoduleinterop",
      kind: "single",
      prompt:
        '<p>A project compiles to CommonJS with <code>allowSyntheticDefaultImports: true</code> and <code>esModuleInterop: false</code>. <code>import greet from "greet"</code> type-checks, where the package does <code>module.exports = function greet() {...}</code>. At run time Node prints <code>TypeError: (0 , greet_1.default) is not a function</code>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "allowSyntheticDefaultImports changes only the checker; the emitted code still reads .default, which a plain CommonJS module lacks.",
          why: 'Only esModuleInterop changes the output, wrapping the module with __importDefault so .default is module.exports. Without it, require("greet").default is undefined.',
        },
        {
          id: "b",
          text: "The (0, ...) wrapper calls greet with this set to 0, and greet cannot run with a number as this.",
          why: "(0, fn)() calls fn with no receiver; the 0 is discarded. The error says the value is not a function at all.",
        },
        {
          id: "c",
          text: "The package's declaration file is wrong; with correct types the default import would work.",
          why: "The types correctly say export =. The problem is the emitted JavaScript, which no declaration file can change.",
        },
        {
          id: "d",
          text: "Node cannot require a module that exports a function; it must export an object.",
          why: "module.exports can be any value, and functions are common. Node returns it as is from require.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsmod-wildcard-tie",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "concept",
      section: "ambient-modules-and-wildcard-declarations",
      kind: "single",
      prompt:
        '<p><code>env.d.ts</code> declares <code>declare module "*.css"</code> (default export <code>string</code>) and then, below it, <code>declare module "*.module.css"</code> (default export a map of class names). What type does <code>import s from "./card.module.css"</code> give <code>s</code>?</p>',
      choices: [
        {
          id: "a",
          text: "The map of class names, because *.module.css is the longer and more specific of the two matching patterns.",
          why: "Specificity of the whole pattern is not the rule. Only the text before the star counts, and both patterns have none.",
        },
        {
          id: "b",
          text: "string, because the two patterns tie on the text before the star and the first declared wins.",
          why: "Patterns are ranked by prefix length. Both prefixes are empty, so the tie goes to *.css, declared first. Declaring *.module.css first fixes it.",
        },
        {
          id: "c",
          text: "An intersection of both, because declarations for matching modules merge.",
          why: "Pattern declarations are alternatives; the checker picks one and uses only that one.",
        },
        {
          id: "d",
          text: "An error, because two patterns match the same import.",
          why: "Overlapping patterns are allowed; the checker resolves them with its ranking rule and reports nothing.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsmod-augment-script",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "diagnose",
      section: "augmenting-globals-and-other-people-s-modules",
      kind: "single",
      prompt:
        '<p>A developer creates <code>src/types/webkit.d.ts</code> containing only <code>declare module "webkit" { interface Request { user?: { id: string } } }</code>. Immediately, <code>import { handle } from "webkit"</code> elsewhere fails with <code>TS2305: Module \'"webkit"\' has no exported member \'handle\'</code>. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "The file is not included in tsconfig.json, so the checker cannot see the package any more.",
          why: "An excluded file would have no effect at all. The error shows the file is seen and is changing what webkit exports.",
        },
        {
          id: "b",
          text: "Request must be written as a type alias for an augmentation to merge with it.",
          why: "It is the other way round: interfaces merge, type aliases cannot be reopened (TS2300).",
        },
        {
          id: "c",
          text: "The file has no import or export, so it is a script, and the block declares an ambient module that replaces the package's types.",
          why: 'In a script, declare module with an exact name is an ambient declaration, used before the real package. Adding import "webkit" makes the file a module and the block an augmentation.',
        },
        {
          id: "d",
          text: "Declaration files cannot mention packages; augmentations must live in .ts files.",
          why: "Augmentations work in .d.ts and .ts files alike. What matters is whether the file is a module.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsmod-what-emits",
      chapter: "ts-modules-declarations",
      level: "intermediate",
      skill: "concept",
      section: "namespaces-when-they-still-matter",
      kind: "multi",
      prompt:
        "<p>Which of these leave something in the emitted JavaScript? Assume <code>verbatimModuleSyntax</code> is on. Select all that apply.</p>",
      choices: [
        {
          id: "a",
          text: "declare const BUILD_ID: string;",
          why: "declare promises the value exists elsewhere and emits nothing; at run time the name is not defined.",
        },
        {
          id: "b",
          text: "namespace Units { export const factor = 2.54; }",
          why: "A namespace with a value compiles to a var and a function that runs immediately, which is why erasableSyntaxOnly refuses it.",
        },
        {
          id: "c",
          text: "namespace Shapes { export interface Square { side: number } }",
          why: "A namespace holding only types has nothing to build at run time, so it is erased completely.",
        },
        {
          id: "d",
          text: 'import { type Theme } from "./theme";',
          why: 'The name is removed but the declaration stays as import {} from "./theme", which still loads the module.',
        },
        {
          id: "e",
          text: 'import type { Theme } from "./theme";',
          why: "A top-level type-only import is deleted entirely.",
        },
      ],
      answers: ["b", "d"],
    },
  ],
};
