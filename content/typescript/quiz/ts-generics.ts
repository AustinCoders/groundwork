import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsgen-why-not-unknown",
      chapter: "ts-generics",
      level: "intermediate",
      skill: "concept",
      section: "why-generics-exist",
      kind: "single",
      prompt:
        "<p>A helper is written as <code>function last(items: unknown[]): unknown</code>. A teammate proposes <code>function last&lt;T&gt;(items: T[]): T | undefined</code> instead. What does the generic version give callers that the <code>unknown</code> version does not?</p>",
      choices: [
        {
          id: "a",
          text: "A run-time check that every item in the array has the same type.",
          why: "Type parameters are erased, so the compiled function is identical in both versions. Nothing is checked at run time.",
        },
        {
          id: "b",
          text: "Nothing: T and unknown both accept any array and mean the same thing here.",
          why: "They would be equivalent if T appeared once. Here T appears in the parameter and in the result, and that link is what callers gain.",
        },
        {
          id: "c",
          text: "A result whose type follows the argument, so number[] in gives number | undefined out.",
          why: "T is inferred from the argument at each call and flows into the return type, so the information the caller already had is not lost.",
        },
        {
          id: "d",
          text: "Strict checks switched off on the result, so callers can call any method on it.",
          why: "That describes any. A type parameter keeps full checking: calling a string method on a number | undefined result is still an error.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsgen-partial-type-args",
      chapter: "ts-generics",
      level: "intermediate",
      skill: "diagnose",
      section: "explicit-type-arguments",
      kind: "single",
      prompt:
        '<p>Given <code>function pair&lt;T, U&gt;(a: T, b: U): [T, U]</code>, a developer writes <code>pair&lt;string&gt;("a", 1)</code>, hoping to fix <code>T</code> and let the compiler infer <code>U</code>. What happens?</p>',
      choices: [
        {
          id: "a",
          text: "It compiles, and U is inferred as number from the second argument.",
          why: "TypeScript has no partial inference. Once angle brackets are written, inference is off for that call.",
        },
        {
          id: "b",
          text: "Error TS2558: Expected 2 type arguments, but got 1.",
          why: "Type arguments are all or nothing: every type parameter without a default must be given. A default on U, or splitting the function, would allow the shorter form.",
        },
        {
          id: "c",
          text: "It compiles, and U falls back to unknown because it was not given.",
          why: "Falling back to unknown happens when inference finds no candidates, not when type arguments are missing. Missing ones are an error.",
        },
        {
          id: "d",
          text: "It compiles, and U is set to string too, copying the last type argument.",
          why: "Type arguments are matched by position and never copied. Only a declared default such as U = T would make U follow T.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsgen-subtype-of-constraint",
      chapter: "ts-generics",
      level: "intermediate",
      skill: "diagnose",
      section: "constraints-with-extends",
      kind: "single",
      prompt:
        "<p><code>function reset&lt;T extends { count: number }&gt;(x: T): T { return { count: 0 }; }</code> fails with \"'{ count: number; }' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint\". Why?</p>",
      choices: [
        {
          id: "a",
          text: "The constraint must be written as an interface, not an object type literal.",
          why: "How the constraint is spelled does not matter. Any object type gives the same error, because the problem is in the return statement.",
        },
        {
          id: "b",
          text: "count must be marked readonly in the constraint before a new object can be returned in place of x.",
          why: "readonly would change what the body may write, not what it may return. The returned object is still not a T.",
        },
        {
          id: "c",
          text: "Returning an object literal from a generic function always needs an as T assertion.",
          why: "Returning x itself needs no assertion. The rule is about what is returned: it must be a T for every possible T, and only the inputs are.",
        },
        {
          id: "d",
          text: "The caller picks T, which may be richer than the constraint, so a fresh object is not a T.",
          why: 'Called with { count: 1, name: "a" }, T includes name, and the literal lacks it. Return x, or declare the return type as { count: number }.',
        },
      ],
      answer: "d",
    },
    {
      id: "tsgen-separate-key-param",
      chapter: "ts-generics",
      level: "intermediate",
      skill: "tradeoff",
      section: "type-parameters-that-depend-on-each-other",
      kind: "single",
      prompt:
        '<p>Two versions of a property reader: <code>get1&lt;T&gt;(obj: T, key: keyof T)</code> and <code>get2&lt;T, K extends keyof T&gt;(obj: T, key: K): T[K]</code>. For <code>user = { id: 1, name: "ana" }</code>, what does <code>get2(user, "name")</code> give that <code>get1(user, "name")</code> does not?</p>',
      choices: [
        {
          id: "a",
          text: 'Rejection of a misspelled key such as "nmae", which get1 accepts.',
          why: "Both versions reject a misspelled key, because both constrain the key to keyof T. The difference is in the result type.",
        },
        {
          id: "b",
          text: "A result typed string rather than string | number.",
          why: 'get1 only knows the key is some key of T, so it returns T[keyof T], the union of all property types. K holds the literal "name", so T[K] is string.',
        },
        {
          id: "c",
          text: "Faster property reads, because the compiler emits a direct property access.",
          why: "Both compile to the same obj[key] line. Type parameters change only what the checker knows.",
        },
        {
          id: "d",
          text: "The ability to read keys that only exist at run time, such as ones added later.",
          why: "Neither version allows that: keyof T is computed from the static type. A key added later is not in it.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsgen-resolution-order",
      chapter: "ts-generics",
      level: "intermediate",
      skill: "sequence",
      section: "default-type-parameters",
      kind: "order",
      prompt:
        "<p>At a call to a generic function, the compiler settles each type parameter from the first source that supplies one. Put the sources in the order they are consulted, first to last.</p>",
      items: [
        { id: "explicit", text: "A type argument written in angle brackets at the call" },
        { id: "inferred", text: "Candidates inferred from the arguments and the result's slot" },
        { id: "default", text: "The type parameter's default, such as T = string" },
        { id: "constraint", text: "The type parameter's constraint" },
        { id: "unknown", text: "unknown" },
      ],
      why: "Explicit type arguments switch inference off entirely. Otherwise inference wins whenever it finds a candidate, which is why wrap&lt;T = string&gt;(5) gives number. Only with no candidates does the default speak, then the constraint, and unknown is the last resort.",
    },
    {
      id: "tsgen-noinfer-typo",
      chapter: "ts-generics",
      level: "intermediate",
      skill: "diagnose",
      section: "noinfer-keeping-an-argument-out-of-inference",
      kind: "single",
      prompt:
        '<p><code>function pick&lt;C extends string&gt;(options: C[], selected: C): C</code> is called as <code>pick(["red", "blue"], "gren")</code>. It compiles. Why, and what is the smallest fix that makes the typo an error?</p>',
      choices: [
        {
          id: "a",
          text: 'selected is an inference site too, so C widens to include "gren"; write selected: NoInfer&lt;C&gt;.',
          why: 'Both parameters vote on C, so the typo becomes part of C. NoInfer keeps selected out of the vote, so it is checked against "red" | "blue" instead.',
        },
        {
          id: "b",
          text: "Literals widen to string inside generics; add const before C.",
          why: 'C extends string keeps literals already. const would change how the array is inferred, but selected would still add "gren" to C.',
        },
        {
          id: "c",
          text: "Type parameters are not checked in strict mode; call it as pick&lt;string&gt;.",
          why: "Type parameters are checked. pick&lt;string&gt; would make things worse: every string becomes a valid selection.",
        },
        {
          id: "d",
          text: 'The constraint is too loose; change it to C extends "red" | "blue".',
          why: "That hard-codes the options into the function, so it is no longer reusable. The problem is where C is inferred from, not its bound.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsgen-return-only-param",
      chapter: "ts-generics",
      level: "intermediate",
      skill: "tradeoff",
      section: "common-mistakes",
      kind: "single",
      prompt:
        '<p>A codebase has <code>function getJson&lt;T&gt;(key: string): T { return JSON.parse(localStorage.getItem(key) ?? "null"); }</code>, called as <code>getJson&lt;Settings&gt;("settings")</code>. In review, which change makes the type honest?</p>',
      choices: [
        {
          id: "a",
          text: "Add a constraint, T extends object, so that primitives cannot be returned.",
          why: "A constraint still lets the caller pick any object type, and nothing checks the stored data against it. The lie just gets narrower.",
        },
        {
          id: "b",
          text: "Keep it: the caller writes Settings explicitly, so the result is typed and checked.",
          why: "T appears only in the return type, so nothing establishes it. getJson&lt;Settings&gt; is JSON.parse(...) as Settings in different clothes.",
        },
        {
          id: "c",
          text: "Return unknown, or take a type guard so the body checks the data first.",
          why: "Either way something real backs the type: the caller narrows unknown, or a guard (v: unknown) =&gt; v is T supplies T and checks the value at run time.",
        },
        {
          id: "d",
          text: "Give T a default of any so callers who forget the type argument still compile.",
          why: "That widens the hole: a forgotten type argument now gives any and switches checking off for everything downstream.",
        },
      ],
      answer: "c",
    },
  ],
};
