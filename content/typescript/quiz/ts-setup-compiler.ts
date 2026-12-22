import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tssetup-erased-json",
      chapter: "ts-setup-compiler",
      level: "beginner",
      skill: "concept",
      section: "types-are-erased-what-runs-is-plain-javascript",
      kind: "single",
      prompt:
        '<p>A service declares <code>interface Order { total: number }</code> and writes <code>const order: Order = await res.json()</code>. tsc reports no errors. In production the API sends <code>{ "total": "19.99" }</code>. What happens when the code runs <code>order.total + 1</code>?</p>',
      choices: [
        {
          id: "a",
          text: "A TypeError is thrown at the assignment, because the value does not match Order.",
          why: "Nothing can throw at the assignment: the annotation was deleted when the file was compiled, so no check of the value exists at runtime.",
        },
        {
          id: "b",
          text: "The value is converted to the number 19.99 when it is assigned to an Order.",
          why: "Annotations never convert anything. Only real code that survives compilation, such as Number(x), changes a value.",
        },
        {
          id: "c",
          text: 'It evaluates to the string "19.991", because the string passes through unchecked.',
          why: "The type was erased, res.json() returns an unchecked value, and + with a string concatenates. Outside data needs a runtime check to be trusted.",
        },
        {
          id: "d",
          text: "tsc would have caught this, because it checks the API's responses during the build.",
          why: "tsc only reads source code. It cannot see what a server will send later, so it trusts the annotation you wrote.",
        },
      ],
      answer: "c",
    },
    {
      id: "tssetup-emit-despite-errors",
      chapter: "ts-setup-compiler",
      level: "beginner",
      skill: "diagnose",
      section: "installing-tsc-and-running-it",
      kind: "single",
      prompt:
        "<p>A deploy script runs <code>npx tsc</code> and then copies <code>dist/</code> to the server. Last night tsc printed two TS2322 errors, yet <code>dist/</code> was full of fresh .js files and the broken code shipped. The config has <code>outDir</code> but nothing else about emitting. What explains it, and what is the smallest fix?</p>",
      choices: [
        {
          id: "a",
          text: "tsc emits JavaScript even with type errors; set noEmitOnError, or stop the script on a non-zero exit.",
          why: "Checking and emitting are independent by default. noEmitOnError makes tsc write nothing on errors, and checking the exit status stops the copy.",
        },
        {
          id: "b",
          text: "The errors must have been warnings, since tsc never writes output for real errors.",
          why: "TS2322 is a real error. tsc writes output anyway unless noEmitOnError is set; that is the default behaviour, not a sign the errors were minor.",
        },
        {
          id: "c",
          text: "The .js files were left over from an older build, since tsc deletes dist when it fails.",
          why: "tsc does not clean or delete outDir. It wrote fresh files that include the broken lines, because emit does not wait for the checker.",
        },
        {
          id: "d",
          text: "outDir disables type checking, so the errors were printed by the editor, not by tsc.",
          why: "outDir only chooses where files go. The errors came from tsc itself; it simply emitted alongside them.",
        },
      ],
      answer: "a",
    },
    {
      id: "tssetup-extends-include",
      chapter: "ts-setup-compiler",
      level: "beginner",
      skill: "diagnose",
      section: "extends-one-base-many-configs",
      kind: "single",
      prompt:
        '<p><code>configs/base.json</code> has <code>"include": ["../lib"]</code> and <code>"paths": { "@lib/*": ["../lib/*"] }</code>. The app\'s <code>tsconfig.json</code> extends it and adds <code>"paths": { "@app/*": ["./src/*"] }</code>, with no include. Now imports from <code>@lib/...</code> fail to resolve, and errors in <code>src/</code> are never reported. Why?</p>',
      choices: [
        {
          id: "a",
          text: "extends only copies compilerOptions, so neither include nor paths came across from the base.",
          why: "include is inherited when the child sets none, which is exactly why src/ is not checked: the project still covers only lib.",
        },
        {
          id: "b",
          text: "The child's paths replaced the base's whole, and the child inherited the base's include.",
          why: "compilerOptions merge one option at a time, so an object-valued option like paths is replaced, not merged; include is inherited unless the child sets its own.",
        },
        {
          id: "c",
          text: "Relative paths in the base are resolved from the app's folder, so ../lib points outside the repository.",
          why: "Paths are resolved relative to the config file that wrote them, so ../lib in configs/base.json still means the lib folder next to configs.",
        },
        {
          id: "d",
          text: "Both paths and include are merged from the two files, so lib shadows everything under src.",
          why: "Neither is merged. paths is replaced whole, and include lists are replaced or inherited, never combined.",
        },
      ],
      answer: "b",
    },
    {
      id: "tssetup-strict-family",
      chapter: "ts-setup-compiler",
      level: "beginner",
      skill: "concept",
      section: "strict-mode-what-the-checker-is-allowed-to-assume",
      kind: "multi",
      prompt:
        '<p>A config says <code>"strict": true, "noImplicitAny": false</code> and nothing else about checks. Which of these does tsc now report? Choose all that apply.</p>',
      choices: [
        {
          id: "a",
          text: "TS18048, 'found' is possibly 'undefined', after users.find(...)",
          why: "strictNullChecks is part of the family and was not turned off, so a possibly-undefined value must be handled.",
        },
        {
          id: "b",
          text: "TS7006, Parameter 'prices' implicitly has an 'any' type",
          why: "That is noImplicitAny's error, and the explicit false beats the strict umbrella, so it is not reported.",
        },
        {
          id: "c",
          text: "Property 'owner' has no initializer and is not definitely assigned in the constructor",
          why: "strictPropertyInitialization is on via strict, and it works because strictNullChecks is on too.",
        },
        {
          id: "d",
          text: "An error for every variable that has no type annotation at all",
          why: "No flag demands annotations everywhere. Most variables get their type by inference from their value.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "tssetup-node-strip",
      chapter: "ts-setup-compiler",
      level: "beginner",
      skill: "diagnose",
      section: "running-typescript-without-a-build-step",
      kind: "single",
      prompt:
        "<p>A script that ran fine with <code>tsx</code> fails under <code>node main.ts</code> with <code>ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX: TypeScript enum is not supported in strip-only mode</code>. What is going on, and what catches this before anyone runs the script?</p>",
      choices: [
        {
          id: "a",
          text: "Node found a type error in the enum; running tsc --noEmit first would fix the enum automatically.",
          why: "Node never type-checks. It refused because an enum generates code, and tsc does not rewrite your source either.",
        },
        {
          id: "b",
          text: "Node needs a tsconfig.json to understand enums; adding one next to main.ts makes it work.",
          why: "Node does not read tsconfig.json at all, so no config option changes what it can strip.",
        },
        {
          id: "c",
          text: "The installed Node is too old for TypeScript; any newer release understands enums and runs them in strip-only mode.",
          why: "Strip-only mode refuses enums by design, because they cannot be deleted. The version is not the issue.",
        },
        {
          id: "d",
          text: "An enum generates an object, which stripping cannot produce; erasableSyntaxOnly flags it at check time.",
          why: "tsx compiles with esbuild and can generate the enum's object; Node only blanks type syntax. erasableSyntaxOnly reports TS1294 when tsc checks.",
        },
      ],
      answer: "d",
    },
    {
      id: "tssetup-build-check-split",
      chapter: "ts-setup-compiler",
      level: "beginner",
      skill: "tradeoff",
      section: "build-and-check-are-separate-jobs",
      kind: "single",
      prompt:
        "<p>A team builds with a bundler that strips types in milliseconds, and asks whether they still need <code>tsc</code> at all, since the bundler already understands TypeScript. What is the best answer?</p>",
      choices: [
        {
          id: "a",
          text: "No: the bundler parses TypeScript, so it reports the same type errors as tsc, only faster.",
          why: "Parsing is not checking. A per-file stripper never works out types, so it builds code full of type errors without a word.",
        },
        {
          id: "b",
          text: "Yes, but only to emit the JavaScript; the bundler's output cannot be trusted in production.",
          why: "The bundler's output is fine to ship. What it does not do is check types, which is the part tsc is still needed for.",
        },
        {
          id: "c",
          text: "Yes: the bundler builds, and tsc --noEmit runs in the editor and as a required CI step.",
          why: "Stripping is local and fast; checking is global and slower. Splitting them keeps builds fast without letting type errors ship; isolatedModules keeps files strippable.",
        },
        {
          id: "d",
          text: "Yes: replace the bundler with tsc, because only tsc can produce correct JavaScript from TypeScript.",
          why: "That gives up the speed for no gain. The two jobs are independent, so each can go to the tool best at it.",
        },
      ],
      answer: "c",
    },
    {
      id: "tssetup-extends-order",
      chapter: "ts-setup-compiler",
      level: "beginner",
      skill: "sequence",
      section: "extends-one-base-many-configs",
      kind: "order",
      prompt:
        '<p>A <code>tsconfig.json</code> says <code>"extends": ["./a.json", "./b.json"]</code> and sets options of its own; <code>a.json</code> itself extends <code>root.json</code>. Put the layers in the order tsc applies them, first to last, so that a later layer wins any conflict.</p>',
      items: [
        { id: "root", text: "root.json" },
        { id: "a", text: "a.json" },
        { id: "b", text: "b.json" },
        { id: "own", text: "the tsconfig.json's own settings" },
      ],
      why: "Each base is resolved completely before the next is laid on top, so root.json sits under a.json. The bases go in array order, a then b, and the config's own settings come last, which is why they win any conflict.",
    },
  ],
};
