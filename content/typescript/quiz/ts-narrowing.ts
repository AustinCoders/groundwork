import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsnarrow-declared-vs-narrowed",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "concept",
      section: "what-the-compiler-is-doing-when-it-narrows",
      kind: "single",
      prompt:
        '<p>A function contains <code>let x: string | number | null = "hi";</code> followed later by <code>x = 42;</code>. On the line right after <code>x = 42</code>, what are the declared type and the narrowed type of <code>x</code>?</p>',
      choices: [
        {
          id: "a",
          text: "Declared string | number | null; narrowed number.",
          why: "The declared type is fixed when the variable is created. An assignment replaces the narrowed type with the type of the value assigned, cut down to fit the declared type.",
        },
        {
          id: "b",
          text: "Declared number; narrowed number, because the assignment redeclares x.",
          why: "Assignments never change the declared type. If they did, x = null on a later line would be an error, and it is not.",
        },
        {
          id: "c",
          text: 'Declared string; narrowed string | number, because "hi" set the type at creation.',
          why: "The annotation, not the first value, sets the declared type. And the assignment of 42 replaces what was known before rather than adding to it.",
        },
        {
          id: "d",
          text: "Both are string | number | null until x is checked with typeof.",
          why: "Assignments narrow without any check. Right after x = 42 the compiler knows x is a number, so x.toFixed() compiles.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsnarrow-retries-zero",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "diagnose",
      section: "the-built-in-guards-and-their-traps",
      kind: "single",
      prompt:
        "<p>A client reads <code>const retries = options.retries || 3</code>, where <code>retries</code> is typed <code>number | undefined</code>. A user sets <code>retries: 0</code> to turn retrying off, yet requests are still retried three times. The code compiles cleanly. What is wrong?</p>",
      choices: [
        {
          id: "a",
          text: "The type should be number | null; || only replaces undefined when null is part of the union.",
          why: "|| does not look at types at all. It replaces any falsy value at run time, and 0 is falsy whatever the declared type says.",
        },
        {
          id: "b",
          text: "0 is falsy, so || replaces it; ?? would replace only null and undefined.",
          why: "Truthiness treats 0, an empty string and false as missing. The compiler accepts it because the result is a number either way; ?? says what was meant.",
        },
        {
          id: "c",
          text: "The compiler narrowed options.retries to undefined because 0 is not a valid number literal there.",
          why: "0 is an ordinary number and fits number | undefined. Nothing is narrowed away; the bug is in what || does at run time.",
        },
        {
          id: "d",
          text: "Property narrowing on options.retries was lost, so the default always wins.",
          why: "No narrowing is involved: || evaluates its left side at run time, finds 0, treats it as falsy, and returns 3.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsnarrow-property-across-call",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "diagnose",
      section: "assignments-and-what-resets-a-narrowing",
      kind: "single",
      prompt:
        "<p>This compiles, then crashes in production with <code>Cannot read properties of null (reading 'amount')</code>:</p><pre><code>if (order.coupon !== null) {\n  applyDiscounts(order);\n  total -= order.coupon.amount;\n}</code></pre><p>Why did the compiler allow the last line, and what is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "The compiler does not track properties at all; adding a ! after coupon fixes it.",
          why: "It does track properties: the check is what made coupon non-null on the last line. Adding ! only repeats the same unchecked claim.",
        },
        {
          id: "b",
          text: "applyDiscounts must be declared to return void; giving it a return type fixes it.",
          why: "Return types have nothing to do with it. The compiler never looks inside a called function to see which properties it changes.",
        },
        {
          id: "c",
          text: "Property narrowing survives calls by design; copy coupon into a const before the call and use the copy.",
          why: "TypeScript assumes calls do not change properties, so that every call does not wipe every narrowing. A const copy cannot be changed by applyDiscounts.",
        },
        {
          id: "d",
          text: "strictNullChecks is off for property access; turning it on would report the line.",
          why: "Under strictNullChecks the narrowing is exactly what makes the line compile. The setting does not change how calls are treated.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsnarrow-callback-fix",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "concept",
      section: "callbacks-why-narrowing-is-lost",
      kind: "single",
      prompt:
        "<p>Inside <code>if (state.user !== null) { ids.forEach((id) =&gt; send(state.user.name, id)); }</code> the compiler reports <code>'state.user' is possibly 'null'</code> on the arrow function, just below the check. Which change makes it compile and stay correct?</p>",
      choices: [
        {
          id: "a",
          text: "Write state.user!.name inside the arrow, since the check just above proves it.",
          why: "The ! silences the error but proves nothing: if anything sets state.user to null before the callback runs, the code still crashes.",
        },
        {
          id: "b",
          text: "Repeat the null check inside the arrow, before every use.",
          why: "That compiles and is safe, but it moves the decision about a missing user into every callback. Copying the value once keeps the check in one place.",
        },
        {
          id: "c",
          text: "Declare state with const, which freezes its properties for the compiler.",
          why: "const stops the variable state from being reassigned. Its properties can still change, so the compiler still drops property narrowings in callbacks.",
        },
        {
          id: "d",
          text: "Copy the user into a const inside the if, and read the copy in the arrow.",
          why: "A const local cannot change between the check and the callback, so its narrowing is kept, and the callback reads the value that was checked.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsnarrow-predicate-else",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "diagnose",
      section: "type-predicates-guards-you-write",
      kind: "single",
      prompt:
        '<p>A helper is written as <code>function isValidId(v: unknown): v is string { return typeof v === "string" &amp;&amp; v.length === 8; }</code>. A caller with <code>id: string | number</code> writes <code>if (isValidId(id)) { ... } else { return id.toFixed(); }</code>, and it compiles. What happens when <code>id</code> is <code>"abc"</code>?</p>',
      choices: [
        {
          id: "a",
          text: "A TypeError: the false branch treats id as a number, but it is a short string.",
          why: 'The predicate claims false means not a string, so the compiler narrows id to number in the else. "abc" is a string that fails the length test.',
        },
        {
          id: "b",
          text: "Nothing goes wrong: the compiler checks the predicate's body against its type.",
          why: "The compiler checks only that the body returns a boolean. It cannot know that the length test makes false mean something other than not a string.",
        },
        {
          id: "c",
          text: 'The else branch runs "abc".toFixed(), which returns "NaN".',
          why: "Strings have no toFixed method. Reading it gives undefined, and calling undefined throws rather than returning NaN.",
        },
        {
          id: "d",
          text: "It cannot happen: the compiler refuses the else branch because id could still be a string.",
          why: "That would be the safe behaviour, but the compiler trusts the predicate in both branches, so it removes string from the else.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsnarrow-inferred-which",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "concept",
      section: "inferred-type-predicates",
      kind: "multi",
      prompt:
        "<p>With no return type written, which of these functions does TypeScript (5.5 or later) infer a type predicate for, so that calling it in an <code>if</code> narrows its argument?</p>",
      choices: [
        {
          id: "a",
          text: '<code>(v: unknown) =&gt; typeof v === "string"</code>',
          why: "One return, no assignment to v, and false really does mean not a string, so the compiler infers v is string.",
        },
        {
          id: "b",
          text: "<code>(x: number | null) =&gt; x !== null</code>",
          why: "False means x is null and true means x is a number, so it infers x is number, which is why filter with it gives number[].",
        },
        {
          id: "c",
          text: "<code>(x: number | null) =&gt; !!x</code>",
          why: "False could mean null or the number 0, so false does not prove not a number. The compiler refuses to infer a predicate that would lie.",
        },
        {
          id: "d",
          text: '<code>(x: number | string) =&gt; typeof x === "number" &amp;&amp; x &gt; 0</code>',
          why: "A negative number makes it return false while still being a number, so no predicate is inferred.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "tsnarrow-predicate-or-assert",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "tradeoff",
      section: "assertion-functions",
      kind: "single",
      prompt:
        "<p>At start-up, a server reads its configuration from environment variables. If <code>DATABASE_URL</code> is missing or not a string, there is nothing useful the program can do. Which tool fits the check best?</p>",
      choices: [
        {
          id: "a",
          text: "A type predicate, so that the caller can choose what to do in each branch.",
          why: "A predicate suits checks with useful work on both sides. Here the false branch would just throw anyway, so every caller would repeat the same if.",
        },
        {
          id: "b",
          text: "An as string on the value, since the deployment is known to set it.",
          why: "as runs no check, so a missing variable would surface later as a confusing crash far from start-up, instead of a clear message at the line that read it.",
        },
        {
          id: "c",
          text: "An assertion function that throws a clear error and narrows every later line.",
          why: "asserts value is string fits fail-fast checks: the program stops with a useful message, and after the call the value is a string with no if around the rest.",
        },
        {
          id: "d",
          text: "A satisfies string check on the variable, which validates the value once when the program starts.",
          why: "satisfies is a compile-time check on an expression the compiler can see. It never runs, so it cannot inspect an environment variable at start-up.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsnarrow-satisfies-record",
      chapter: "ts-narrowing",
      level: "intermediate",
      skill: "tradeoff",
      section: "satisfies-check-without-widening",
      kind: "single",
      prompt:
        "<p>A team keeps a fixed table of routes in one object literal, each value a <code>Route</code>. One version annotates it as <code>const routes: Record&lt;string, Route&gt; = {...}</code>, the other writes <code>const routes = {...} satisfies Record&lt;string, Route&gt;</code>. What does the satisfies version give that the annotation does not?</p>",
      choices: [
        {
          id: "a",
          text: "Validation of the routes at run time, when the module is loaded.",
          why: "satisfies is erased like every other piece of type syntax. Both versions do exactly the same thing at run time.",
        },
        {
          id: "b",
          text: "Nothing: both check the literal and give routes the same type.",
          why: "Both check the literal, but the annotation makes Record&lt;string, Route&gt; the declared type, so every string key looks present and specific facts are lost.",
        },
        {
          id: "c",
          text: "Permission to add new routes later with routes.extra = {...}.",
          why: "The opposite: with satisfies the declared type is the literal's own shape, so a new key is an error. If keys must be added later, the annotation is the right choice.",
        },
        {
          id: "d",
          text: "A typo such as routes.hmoe is an error, and each route keeps its exact inferred shape.",
          why: "The declared type is the inferred one, so only the written keys exist and each value keeps its own details, while the literal is still checked against Route.",
        },
      ],
      answer: "d",
    },
  ],
};
