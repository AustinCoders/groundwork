import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsperf-files-count",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "diagnose",
      section: "measuring-with-extendeddiagnostics",
      kind: "single",
      prompt:
        "<p>A service has 300 <code>.ts</code> files in <code>src</code>. <code>tsc --noEmit --extendedDiagnostics</code> reports <code>Files: 2412</code> and <code>Lines of Definitions: 410000</code>, and <code>Check time</code> is most of the total. What should you look at first?</p>",
      choices: [
        {
          id: "a",
          text: "Why 2,100 extra files, mostly declarations, are in the program (use --explainFiles).",
          why: "The program is eight times bigger than the source folder and most of the extra lines are declarations. --explainFiles names the reason for each file: automatic @types packages, a barrel, a library's types, build output caught by include.",
        },
        {
          id: "b",
          text: "Rewriting the slowest functions in src, since Check time dominates the total.",
          why: "Check time covers every file in the program, including those 410,000 lines of declarations. Until you know why they are there, you cannot tell how much of the check is your code.",
        },
        {
          id: "c",
          text: "Nothing: Files always counts every file in node_modules, so the number is normal.",
          why: "Files counts only files in the program: roots, their imports, library files and included type packages. A package that nothing reaches is never counted.",
        },
        {
          id: "d",
          text: "Raising the editor's memory cap, because the report shows the checker ran out of memory.",
          why: "Nothing in the report says memory ran out. The numbers point at program size, which also makes the editor slow, so fixing the size helps both.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsperf-noop-incremental",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "concept",
      section: "incremental-builds-and-tsbuildinfo",
      kind: "single",
      prompt:
        "<p>On a 1,000-module project, <code>tsc --noEmit --incremental</code> with nothing changed takes 1.4 s, and its report shows parse and bind time but no check time. <code>tsc -b</code> with nothing changed takes 0.16 s. What explains the difference?</p>",
      choices: [
        {
          id: "a",
          text: "The incremental run is quietly re-checking every file, because noEmit stops the .tsbuildinfo being written.",
          why: "With noEmit the .tsbuildinfo is still written, and the report shows no check time, so nothing was re-checked.",
        },
        {
          id: "b",
          text: "The .tsbuildinfo holds hashes, not syntax trees, so every file is reparsed; build mode skips by timestamps.",
          why: "Incremental mode saves checking, not reading. Build mode decides from file timestamps that the project is up to date and never builds the program at all.",
        },
        {
          id: "c",
          text: "tsc -b runs the native TypeScript 7 compiler, while tsc --incremental runs the JavaScript one.",
          why: "Both commands run whichever compiler is installed; -b is a mode of the same compiler, not a different one.",
        },
        {
          id: "d",
          text: "tsc -b keeps the syntax trees in memory between runs, and --incremental throws them away each time.",
          why: "Each tsc run is a new process with no memory of the last; only files on disk carry information from one run to the next.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsperf-trace-next-step",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "diagnose",
      section: "finding-the-hot-spot-with-generatetrace",
      kind: "single",
      prompt:
        "<p><code>analyze-trace</code> prints <code>Check file src/routes.ts (1650ms)</code>, under it <code>Check variable declaration</code> (1610 ms), and under that <code>Check expression</code> (1600 ms) at <code>buildRoutes(appConfig)</code>, a call to a generic function whose return type walks every key of its argument. What is the best next step?</p>",
      choices: [
        {
          id: "a",
          text: "Split routes.ts into several smaller files so that each of them can be checked faster and in parallel.",
          why: "The file's own work is about 50 ms; nearly all of its time is the one call. Moving the call to another file moves the cost with it.",
        },
        {
          id: "b",
          text: "Turn on skipLibCheck, since a type this slow almost certainly comes from a library declaration.",
          why: "skipLibCheck skips checking declaration files themselves. The time here is spent instantiating a type for a call in your own file, which still happens.",
        },
        {
          id: "c",
          text: "Count the instantiations of buildRoutes's return type for that argument, then simplify or cap it.",
          why: "Self time puts the cost in the expression, and the expression is one generic call. The return type's computation is the hot spot; measuring Instantiations before and after a change confirms a fix.",
        },
        {
          id: "d",
          text: "Rerun with --skipMillis 0 so the trace records every short event inside the call.",
          why: "--skipMillis only changes what analyze-trace prints, and the trace itself samples short events. The hot spot is already identified; more detail on cheap events will not change that.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsperf-intersection-models",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "tradeoff",
      section: "what-makes-checking-slow",
      kind: "single",
      prompt:
        "<p>A code generator emits 300 model types, each defined from the previous one, as in <code>type Invoice = Order &amp; { invoiceNo: string }</code>. Check time grows much faster than the number of models, and <code>Assignability cache size</code> is in the hundreds of thousands. Which change to the generator is most likely to help, and why?</p>",
      choices: [
        {
          id: "a",
          text: "Emit interfaces extending their base: one merged type, one cached relation per pair.",
          why: "Intersections flatten, so the later models are intersections of hundreds of parts, each related separately. Interfaces merge members once, so the cache grows linearly instead of with the square of the chain.",
        },
        {
          id: "b",
          text: "Emit all 300 models into one single file so that the checker can read them together.",
          why: "Which file a type lives in does not change how it is related. The chain of intersections costs the same in one file or many.",
        },
        {
          id: "c",
          text: "Emit each model as one big object type with all fields inlined, never naming the base.",
          why: "This removes the intersections but repeats every field in every model, making declarations much larger and losing the named relationships that make errors and hovers readable. extends gets the speed without that cost.",
        },
        {
          id: "d",
          text: "Keep the intersections and add skipLibCheck, since generated code is not worth checking.",
          why: "Generated .ts files are source files, which skipLibCheck does not skip. And the cost appears wherever the models are used, not only where they are declared.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsperf-overload-attempts",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "estimate",
      section: "what-makes-checking-slow",
      kind: "single",
      prompt:
        "<p>A function has 60 overloads. A codebase has 1,000 calls to it, and each call's argument fits only the 50th overload, which accepts it on the first (subtype) pass. Using the chapter's model of overload resolution, about how many signature attempts do those calls make?</p>",
      choices: [
        {
          id: "a",
          text: "About 1,000: one per call, because the checker looks up the right overload directly.",
          why: "Overloads have no index. The checker tries them in declaration order until one fits, which is why a discriminated union parameter is faster.",
        },
        {
          id: "b",
          text: "About 50,000: fifty attempts per call, the 50th succeeding on the first pass.",
          why: "The first 49 fail and the 50th succeeds, all within the subtype pass, so the assignability pass never starts.",
        },
        {
          id: "c",
          text: "About 120,000: both passes run over all 60 overloads for every single call.",
          why: "Both full passes happen only when no overload fits. These calls stop at the 50th signature of the first pass.",
        },
        {
          id: "d",
          text: "About 60,000: every one of the 60 overloads is checked once for every call.",
          why: "The search stops at the first signature that fits, so the last ten overloads are never tried for these calls.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsperf-shape-edit-count",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "estimate",
      section: "incremental-builds-and-tsbuildinfo",
      kind: "single",
      prompt:
        "<p>In a 400-file project with a warm <code>.tsbuildinfo</code>, <code>a.ts</code> is imported by <code>b.ts</code>, <code>c.ts</code> and <code>d.ts</code>. Twenty other files import one of those three, and nothing imports those twenty. You add an optional property to an interface that <code>a.ts</code> exports. With default options, how many files does the next <code>tsc --incremental</code> re-check?</p>",
      choices: [
        {
          id: "a",
          text: "1: only a.ts, because adding an optional property cannot break anyone.",
          why: "The incremental builder does not reason about which edits are safe. The declaration output of a.ts changed, so its signature changed.",
        },
        {
          id: "b",
          text: "4: a.ts and its three direct importers, whose own signatures did not change.",
          why: "That is what assumeChangesOnlyAffectDirectDependencies would do. By default the re-check reaches files that import a.ts through other files too.",
        },
        {
          id: "c",
          text: "24: a.ts, its three importers and the twenty files that import them.",
          why: "A changed signature re-checks every file that imports the changed file directly or transitively: 1 + 3 + 20.",
        },
        {
          id: "d",
          text: "400: any change to an exported type re-checks the whole project.",
          why: "Only option changes, global-scope files and builds without a .tsbuildinfo re-check everything. The other 376 files cannot see the types of a.ts.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsperf-routine-order",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "sequence",
      section: "a-routine-for-a-slow-project",
      kind: "order",
      prompt:
        "<p>A team asks you to speed up a type-check that has crept from 40 seconds to four minutes. Put these steps in the order the chapter recommends.</p>",
      items: [
        { id: "measure", text: "Run --extendedDiagnostics several times and record the medians and counts" },
        { id: "size", text: "Explain any surprising file count with --explainFiles" },
        { id: "trace", text: "Generate a trace and run analyze-trace to find the slowest expressions" },
        { id: "fix", text: "Fix the worst hot spot and compare Types and Instantiations with the first run" },
        { id: "guard", text: "Add a CI budget on the counters so the problem cannot creep back" },
      ],
      why: "Measure first so every later number has a baseline. Program size is cheap to explain and can dwarf everything else, so it comes before the trace. The trace finds the hot spot; the counters, not the clock, confirm the fix; and a budget on those deterministic counters keeps it fixed.",
    },
    {
      id: "tsperf-ts7-expectation",
      chapter: "ts-build-performance",
      level: "advanced",
      skill: "tradeoff",
      section: "typescript-7-the-native-compiler",
      kind: "single",
      prompt:
        "<p>One file in your project contains a type-level parser that takes 40 seconds to check, and its instantiation count grows with the square of its input. A teammate proposes upgrading to TypeScript 7 instead of touching the type. What is the most accurate response?</p>",
      choices: [
        {
          id: "a",
          text: "Upgrade, and the problem disappears: the native compiler caches instantiations across checkers and skips repeats.",
          why: "The port keeps the checker's algorithms, so it creates essentially the same types and instantiations. They are produced faster, not avoided.",
        },
        {
          id: "b",
          text: "Do not upgrade: TypeScript 7 is slower on type-level code, because each of its parallel checkers redoes the work.",
          why: "In the chapter's measurements the native compiler was faster on every workload, including the quadratic one; parallel checkers do not make it slower.",
        },
        {
          id: "c",
          text: "Upgrade if tools allow, but fix the type too: 7 divides time by a constant; the cost still grows quadratically.",
          why: "In the chapter's measurement the intersection chain stayed about 80 times slower than the interface chain under 7. A larger input will outgrow any constant speed-up, so the type needs the fix either way.",
        },
        {
          id: "d",
          text: "Upgrade and also turn on skipLibCheck, which together remove the checking cost of the parser type.",
          why: "skipLibCheck skips declaration files; a parser in your own source file is checked either way.",
        },
      ],
      answer: "c",
    },
  ],
};
