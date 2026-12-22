import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsconf-exclude-imported",
      chapter: "ts-tsconfig-real-projects",
      level: "intermediate",
      skill: "diagnose",
      section: "which-files-are-in-the-program",
      kind: "single",
      prompt:
        '<p>A config has <code>"include": ["src"]</code> and <code>"exclude": ["src/fixtures"]</code>. After a build, <code>dist/fixtures/users.js</code> exists. <code>tsc --explainFiles</code> lists <code>src/fixtures/users.ts</code> with the line <code>Imported via "./fixtures/users.js" from file \'src/seed.ts\'</code>. What is going on?</p>',
      choices: [
        {
          id: "a",
          text: "The exclude pattern is wrong: a folder name needs a /**/* suffix to match anything.",
          why: "A pattern whose last part has no dot and no wildcard already names a folder and means everything below it. The reason line says the file came in through an import, not through include.",
        },
        {
          id: "b",
          text: "exclude only filters include; src/seed.ts imports the file, so it joins the program anyway.",
          why: "Imports are followed from every program file without consulting exclude. Remove the import, or keep src/seed.ts out of the build's program.",
        },
        {
          id: "c",
          text: "exclude only stops type checking; files that are excluded are still compiled and emitted to outDir as usual.",
          why: "An excluded file that nothing imports is neither checked nor emitted. Being in the program, for any reason, is what makes a file both checked and emitted.",
        },
        {
          id: "d",
          text: "The fixtures file is stale output from an earlier build that tsc never cleans up.",
          why: "tsc does leave old files in outDir, but explainFiles shows the source file is in the program right now, so this build emitted it.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsconf-target-class-fields",
      chapter: "ts-tsconfig-real-projects",
      level: "intermediate",
      skill: "diagnose",
      section: "target-and-lib-syntax-out-apis-in",
      kind: "single",
      prompt:
        "<p>A team raises <code>target</code> from <code>es2020</code> to <code>es2022</code>, changing nothing else. A subclass that redeclares an inherited property as <code>config!: AppConfig</code>, with no initializer, now has <code>config === undefined</code> after construction, although the base constructor sets it. Why?</p>",
      choices: [
        {
          id: "a",
          text: "es2022 output no longer calls the base constructor before running the subclass's code.",
          why: "Subclass constructors still call super first. The difference is what happens right after super returns.",
        },
        {
          id: "b",
          text: "Under es2022 the ! assertion is emitted as a runtime check that resets the value to undefined when it is missing.",
          why: "The definite-assignment ! is type syntax and is erased. It never emits a check or an assignment.",
        },
        {
          id: "c",
          text: "useDefineForClassFields now defaults to true, so the field is defined as undefined after super returns.",
          why: "With standard define semantics every declared field exists on the instance, initializer or not, and overwrites what the base set. Write declare config: AppConfig to change only the type.",
        },
        {
          id: "d",
          text: "lib es2022 changes how Object.defineProperty behaves, which breaks inherited properties.",
          why: "lib only changes which declarations the checker believes exist. It never changes emitted code or runtime behaviour.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsconf-exact-optional",
      chapter: "ts-tsconfig-real-projects",
      level: "intermediate",
      skill: "concept",
      section: "checks-beyond-strict",
      kind: "single",
      prompt:
        "<p>With <code>strict</code> on, <code>{ ...defaults, ...opts }</code> is typed as having <code>timeout: number</code>, where <code>opts: { timeout?: number }</code>. At runtime <code>opts</code> is <code>{ timeout: undefined }</code> and the result's <code>timeout</code> is <code>undefined</code>. Which flag would have reported this, and where?</p>",
      choices: [
        {
          id: "a",
          text: "noUncheckedIndexedAccess, at the spread, because reading timeout can miss.",
          why: "That flag is about index signatures and array indexes. timeout is a declared property, not an index lookup.",
        },
        {
          id: "b",
          text: "strictNullChecks, at the spread, because undefined is spread over a number.",
          why: "strictNullChecks is already on through strict. Without the extra flag it treats an optional property as possibly missing, never as present and undefined, so it sees no problem.",
        },
        {
          id: "c",
          text: "exactOptionalPropertyTypes, where opts was built with timeout: undefined.",
          why: "With it, timeout?: number means the key may be missing but may not hold undefined, so creating { timeout: undefined } as that type is the error (TS2375).",
        },
        {
          id: "d",
          text: "No flag can catch it; spreads are always typed as if every key is present.",
          why: "The spread's type is correct once optional means missing. exactOptionalPropertyTypes makes that true by rejecting a present undefined where the object is built.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsconf-rootdir-shift",
      chapter: "ts-tsconfig-real-projects",
      level: "intermediate",
      skill: "diagnose",
      section: "rootdir-and-outdir-where-output-lands",
      kind: "single",
      prompt:
        '<p>A service\'s config sets <code>"outDir": "dist"</code> and <code>"include": ["src"]</code>; its start script is <code>node dist/index.js</code>. Someone adds <code>import { log } from "../shared/log.js"</code> to <code>src/index.ts</code>. The build passes, but the deployed service keeps behaving like the old version. What happened?</p>',
      choices: [
        {
          id: "a",
          text: "rootDir was computed and moved up a level, so the new entry is dist/src/index.js and dist/index.js is stale.",
          why: 'Without rootDir, tsc uses the longest folder shared by all inputs. One file outside src changes it, and old files in dist are never removed. Setting rootDir: "src" turns this into error TS6059.',
        },
        {
          id: "b",
          text: "tsc skipped emitting src/index.ts because the import of shared/log.ts is outside include.",
          why: "An import outside include is perfectly legal and pulls the file into the program; both files are emitted.",
        },
        {
          id: "c",
          text: "The import path should end in .ts, so Node loaded an older cached log.js instead.",
          why: "Under nodenext, imports name the emitted .js file. The problem is where the outputs were written, not the specifier.",
        },
        {
          id: "d",
          text: "outDir applies only to files matched by include, so index.js was written next to its source.",
          why: "outDir applies to every emitted file in the program, however it got in. Both files were written under dist, just one level deeper than before.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsconf-paths-runtime",
      chapter: "ts-tsconfig-real-projects",
      level: "intermediate",
      skill: "tradeoff",
      section: "paths-and-baseurl-aliases-the-checker-understands",
      kind: "multi",
      prompt:
        '<p>A Node service compiled by <code>tsc</code> uses <code>"paths": { "@/*": ["./src/*"] }</code>. The editor and <code>tsc</code> are happy, but <code>node dist/main.js</code> fails with <code>ERR_MODULE_NOT_FOUND</code>. Which changes make the alias work at runtime? Select all that apply.</p>',
      choices: [
        {
          id: "a",
          text: 'Replace paths with a package.json "imports" entry such as "#app/*": "./dist/*", and import "#app/...".',
          why: "Node resolves # subpath imports itself, and with nodenext resolution the checker reads the same field, mapping the dist target back to the source.",
        },
        {
          id: "b",
          text: 'Add baseUrl: "." so that tsc rewrites the aliases into relative paths.',
          why: "baseUrl changes only where the checker looks. tsc emits import specifiers as written; nothing rewrites aliases.",
        },
        {
          id: "c",
          text: "Bundle the service with a tool configured with the same alias, and run the bundle.",
          why: "A bundler that knows the alias resolves it at build time, so the output no longer contains it. The mapping then lives in two places and must be kept in sync.",
        },
        {
          id: "d",
          text: "Turn on isolatedModules so every file is compiled with its imports resolved.",
          why: "isolatedModules only adds checks for per-file compilers. It changes no emitted import.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "tsconf-skiplibcheck",
      chapter: "ts-tsconfig-real-projects",
      level: "intermediate",
      skill: "tradeoff",
      section: "skiplibcheck-what-you-skip",
      kind: "single",
      prompt:
        '<p>An app turns on <code>skipLibCheck</code> to speed up CI. Weeks later someone notices that <code>window.analytics.trak("x")</code>, a typo, compiles. <code>analytics</code> is declared in the team\'s own <code>src/globals.d.ts</code>. What is the most likely link?</p>',
      choices: [
        {
          id: "a",
          text: "None: skipLibCheck only affects files under node_modules, never the project's own files.",
          why: "The flag works by file extension. Every declaration file in the program is skipped, including the project's own.",
        },
        {
          id: "b",
          text: "An unreported error in globals.d.ts, such as a misspelt type name, made analytics any.",
          why: "Declaration files are not checked, so an unresolved name inside one is silent, and the type it was meant to describe degrades to any. Code using it is still checked, but against any.",
        },
        {
          id: "c",
          text: "skipLibCheck also turns off checking of property access on global objects such as window.",
          why: "Your .ts code is still fully checked against whatever the declarations say. The loss is in the declarations themselves.",
        },
        {
          id: "d",
          text: "skipLibCheck makes tsc load declaration files lazily, so globals.d.ts was never read.",
          why: "The file is still in the program and its declarations are used. Only the checking of the file itself is skipped.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsconf-build-sequence",
      chapter: "ts-tsconfig-real-projects",
      level: "intermediate",
      skill: "sequence",
      section: "project-references-composite-and-incremental",
      kind: "order",
      prompt:
        "<p>A solution <code>tsconfig.json</code> references <code>web</code> and <code>server</code>; both reference <code>shared</code>, which is composite. Only a file in <code>shared</code> changed since the last build. Put what <code>tsc -b</code> does in order.</p>",
      items: [
        { id: "a", text: "Read the solution config and walk the references depth first to find every project." },
        {
          id: "b",
          text: "See that shared's .tsbuildinfo is older than a source file, and rebuild shared, writing new .js, .d.ts and .tsbuildinfo.",
        },
        {
          id: "c",
          text: "Check web against shared's fresh .d.ts files rather than shared's source, and update web's outputs.",
        },
        { id: "d", text: "Do the same for server, the last project in the build order." },
      ],
      why: "Build mode orders projects so that every project comes after the ones it references, using each .tsbuildinfo to decide what is out of date. web and server depend on shared, so they are rebuilt after it and see its new declarations instead of re-checking its source.",
    },
  ],
};
