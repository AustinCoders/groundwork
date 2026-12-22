import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsbasic-erasure",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "concept",
      section: "an-annotation-is-a-claim-the-compiler-checks",
      kind: "single",
      prompt:
        '<p>A colleague writes <code>let price: number = readPrice();</code> and says the annotation means "if <code>readPrice</code> ever returns a string, the program will throw at that line". What actually happens to the annotation?</p>',
      choices: [
        {
          id: "a",
          text: "It is compiled into a typeof check that runs at that line and throws when the value is not a number.",
          why: "tsc adds no checks. Every type is removed from the JavaScript it writes out, so nothing at run time looks at the annotation.",
        },
        {
          id: "b",
          text: "The compiler checks it before the program runs, then erases it from the output.",
          why: "The claim is checked against the declared return type of readPrice while compiling. After that it is gone: the emitted line is let price = readPrice();",
        },
        {
          id: "c",
          text: "It converts whatever readPrice returns into a number, as Number() would.",
          why: "Types never convert values. A string that reaches price at run time stays a string; only code such as Number(x) converts.",
        },
        {
          id: "d",
          text: "It stays in the output as a comment that debuggers use to show warnings.",
          why: "Type information is not kept in the emitted JavaScript at all, as a comment or otherwise. Source maps link lines, not types.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsbasic-index-read",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "diagnose",
      section: "arrays-and-tuples",
      kind: "single",
      prompt:
        '<p>Under <code>strict</code>, this compiles: <code>const tags: string[] = loadTags(); const top = tags[0].toUpperCase();</code>. In production, an empty list crashes it with "Cannot read properties of undefined". Why did the compiler not warn?</p>',
      choices: [
        {
          id: "a",
          text: "strict does not include strictNullChecks, so undefined was never tracked.",
          why: "strict does turn on strictNullChecks. The gap is narrower: it is about what an index read is typed as.",
        },
        {
          id: "b",
          text: "loadTags must have returned any, which switched checking off for tags.",
          why: "tags is annotated string[], so even an any from loadTags is checked against that from here on. The read itself is the problem.",
        },
        {
          id: "c",
          text: "Reading an array by index is typed as the element type, with no undefined added.",
          why: "tags[0] has type string whatever the length. The option noUncheckedIndexedAccess, which is not part of strict, adds undefined and would have flagged the call.",
        },
        {
          id: "d",
          text: "toUpperCase is not checked because methods on strings are only looked up and resolved at run time.",
          why: "The compiler does check method calls on strings. It allowed this one because the type said string, which the empty array could not deliver.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsbasic-readonly-direction",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "concept",
      section: "arrays-and-tuples",
      kind: "single",
      prompt:
        "<p>Given <code>const a: number[] = [1, 2]</code> and <code>const r: readonly number[] = [3, 4]</code>, which line does the compiler refuse?</p>",
      choices: [
        {
          id: "a",
          text: "const view: readonly number[] = a;",
          why: "A read-only view of a mutable array breaks no promise, so this is allowed. It is how a readonly parameter accepts ordinary arrays.",
        },
        {
          id: "b",
          text: "const copy: number[] = r.slice();",
          why: "slice returns a new, ordinary array, so assigning it to number[] is fine. Readonly arrays keep every method that does not mutate.",
        },
        {
          id: "c",
          text: "const sum = r.reduce((x, y) => x + y, 0);",
          why: "reduce only reads the array, so it is still available on readonly number[].",
        },
        {
          id: "d",
          text: "const back: number[] = r;",
          why: "This would give a mutable window onto an array promised to be read-only, so it is refused with TS4104.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsbasic-optional-vs-undefined",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "tradeoff",
      section: "object-types-and-optional-properties",
      kind: "single",
      prompt:
        '<p>An <code>Invoice</code> type has a <code>dueDate</code>. A bug report says several places built invoices and simply forgot the field. You want every place that creates an invoice to decide explicitly, even if the decision is "no due date". Which property type fits?</p>',
      choices: [
        {
          id: "a",
          text: "dueDate?: string",
          why: "The question mark lets callers leave the key out entirely, which is exactly how the field was forgotten.",
        },
        {
          id: "b",
          text: "dueDate: string | undefined",
          why: "The key must now be written in every object literal, even when its value is undefined, so forgetting it is a compile error (TS2741).",
        },
        {
          id: "c",
          text: "dueDate: any",
          why: "any keeps the key required, but it switches checking off for the value and loses the string type, trading one bug for several new ones.",
        },
        {
          id: "d",
          text: "readonly dueDate?: string",
          why: "readonly stops reassignment after creation, but the question mark still allows leaving the field out.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsbasic-unknown-input",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "tradeoff",
      section: "any-unknown-and-never",
      kind: "single",
      prompt:
        "<p>A webhook handler receives a body from a third party whose format changes without notice. You must pick a type for the parsed body before your code reads <code>body.amount</code>. Which choice gives the compiler the most to work with?</p>",
      choices: [
        {
          id: "a",
          text: "unknown, then check the shape with typeof before reading amount.",
          why: "Anything can be assigned to unknown, but nothing can be read from it until a check narrows it, so every assumption about the payload is written down and tested.",
        },
        {
          id: "b",
          text: "any, because the format is not under your control anyway.",
          why: "any accepts the payload but also lets every later line use it unchecked, and the any spreads into everything computed from it.",
        },
        {
          id: "c",
          text: "The expected type, applied with as, because the provider documents it.",
          why: "An assertion is a promise nobody verifies. When the provider changes the format, the code breaks far from the boundary instead of at it.",
        },
        {
          id: "d",
          text: "never, so that any use of the body is flagged until it is fixed.",
          why: "never means no value can exist. A real payload does exist, and assigning it to never is itself an error.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsbasic-widening-fix",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "diagnose",
      section: "literal-types-and-widening",
      kind: "multi",
      prompt:
        '<p>With <code>function setMode(m: "light" | "dark")</code>, the code <code>const settings = { mode: "dark" }; setMode(settings.mode);</code> fails with "Argument of type \'string\' is not assignable". Which changes fix the error without weakening any check? Choose every one that does.</p>',
      choices: [
        {
          id: "a",
          text: 'const settings = { mode: "dark" } as const;',
          why: 'as const keeps the literal "dark" and makes the property readonly, so settings.mode has type "dark", which fits the parameter.',
        },
        {
          id: "b",
          text: 'const settings: { mode: "light" | "dark" } = { mode: "dark" };',
          why: "The annotation stops the property from widening to string while still allowing it to change between the two allowed values.",
        },
        {
          id: "c",
          text: "setMode(settings.mode as any);",
          why: 'This silences the error by switching checking off. A later settings.mode = "dim" would then reach setMode unnoticed.',
        },
        {
          id: "d",
          text: 'let settings = { mode: "dark" };',
          why: "Changing const to let changes nothing here: object properties widen with either keyword, so mode is still string.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "tsbasic-assertion-crash",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "diagnose",
      section: "type-assertions-and-why-they-are-dangerous",
      kind: "single",
      prompt:
        '<p>A function does <code>const user = JSON.parse(text) as User;</code> where <code>User</code> is <code>{ name: string; age: number }</code>. The text is <code>{"name":"Ana"}</code>. Later, <code>user.age.toFixed(0)</code> throws. What went wrong?</p>',
      choices: [
        {
          id: "a",
          text: "The compiler should have rejected the assertion, because age is missing.",
          why: "The compiler never sees the text, only types. JSON.parse returns any, and asserting any to User is always allowed.",
        },
        {
          id: "b",
          text: "as User only works on object literals, not on the result of a call.",
          why: "Assertions work on any expression. The problem is not where it was used but that it checks nothing.",
        },
        {
          id: "c",
          text: "The assertion told the compiler the value was a User without checking it.",
          why: "Assertions are erased and verify nothing, so user.age was typed number while really undefined. Parsing to unknown and checking the shape would have caught it at the boundary.",
        },
        {
          id: "d",
          text: "JSON.parse converts numbers to strings, so age arrived as the wrong type.",
          why: "JSON.parse keeps numbers as numbers. Here age was not in the text at all, so it was undefined.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsbasic-excess-where",
      chapter: "ts-basic-types",
      level: "beginner",
      skill: "concept",
      section: "excess-property-checks",
      kind: "multi",
      prompt:
        '<p>With <code>function greet(u: { name: string })</code> and <code>const extra = { name: "Ana", admin: true }</code>, which of these lines are compile errors? Choose every one that is.</p>',
      choices: [
        {
          id: "a",
          text: "greet(extra);",
          why: "extra is a variable, not a fresh literal. It has a string name, so it fits structurally and the admin property is allowed.",
        },
        {
          id: "b",
          text: 'greet({ name: "Ana", admin: true });',
          why: "A fresh object literal with a property the parameter type does not list is an excess property error (TS2353).",
        },
        {
          id: "c",
          text: 'const list: { name: string }[] = [{ name: "Ana", admin: true }];',
          why: "Elements of an annotated array literal are fresh literals too, so the excess property check fires on admin.",
        },
        {
          id: "d",
          text: 'greet({ name: "Ana", admin: true } as { name: string });',
          why: "An assertion skips the check, as assertions always do, so this compiles.",
        },
      ],
      answers: ["b", "c"],
    },
  ],
};
