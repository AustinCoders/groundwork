import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsunion-shared-members",
      chapter: "ts-union-intersection",
      level: "beginner",
      skill: "concept",
      section: "what-a-union-lets-you-do-before-you-check",
      kind: "single",
      prompt:
        "<p>Given <code>type Fish = { name: string; swim(): void }</code> and <code>type Bird = { name: string; fly(): void }</code>, a function receives <code>pet: Fish | Bird</code>. Before any check, which line compiles?</p>",
      choices: [
        {
          id: "a",
          text: "pet.swim(), because a union has the properties of both members.",
          why: "That is what an intersection gives. A union is a value that is one member or the other, and a Bird has no swim, so the compiler refuses it.",
        },
        {
          id: "b",
          text: "pet.name, because every member of the union has a name.",
          why: "An operation on a union is allowed only if it is allowed on every member. name is the one property Fish and Bird share.",
        },
        {
          id: "c",
          text: "pet.fly(), because Bird is the last member listed.",
          why: "The order of members carries no meaning; the compiler even prints them in its own order. fly is missing on Fish, so it is refused.",
        },
        {
          id: "d",
          text: "None of them: nothing can be read from a union until it is narrowed.",
          why: "Narrowing is needed only for what some members lack. Properties every member has, like name, can be read straight away.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsunion-conflict-never",
      chapter: "ts-union-intersection",
      level: "beginner",
      skill: "concept",
      section: "intersections-all-of-these-at-once",
      kind: "single",
      prompt:
        "<p>A teammate writes <code>type Rec = { id: string } &amp; { id: number }</code>. It compiles. What is the type of <code>id</code> on a <code>Rec</code>, and when does anything go wrong?</p>",
      choices: [
        {
          id: "a",
          text: "string | number; nothing goes wrong, either kind of id is accepted.",
          why: "That would be the union. An intersection asks for a value that is both at once, and no value is a string and a number.",
        },
        {
          id: "b",
          text: "number, because the later member of the intersection overrides the earlier one, the way object spread does.",
          why: "Overriding is what object spread does at run time. In the type system nothing overrides; the two types are combined.",
        },
        {
          id: "c",
          text: "never; the error appears only when someone tries to create a Rec, since no value fits.",
          why: "string & number has no values, so id becomes never. The intersection itself is accepted silently, and the failure shows up wherever a value meets the type.",
        },
        {
          id: "d",
          text: "The declaration is a compile error, like a conflicting interface extends.",
          why: "Only extends refuses a conflict at the declaration. An intersection computes the overlap instead, and the overlap here is never.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsunion-narrowing-checks",
      chapter: "ts-union-intersection",
      level: "beginner",
      skill: "concept",
      section: "a-first-look-at-narrowing",
      kind: "multi",
      prompt:
        "<p>A value <code>v</code> has type <code>number | string | null</code>. Which of these checks, as the condition of an <code>if</code>, leaves <code>v</code> typed exactly <code>number</code> inside the branch, so <code>v.toFixed(2)</code> compiles?</p>",
      choices: [
        {
          id: "a",
          text: 'typeof v === "number"',
          why: 'typeof returns "number" only for numbers, and the compiler knows that, so the branch keeps just the number member.',
        },
        {
          id: "b",
          text: "v !== null",
          why: "This removes null but leaves both number and string, so toFixed is still refused because strings lack it.",
        },
        {
          id: "c",
          text: 'typeof v !== "string" &amp;&amp; v !== null',
          why: "The first test removes string, the second removes null, and number is the only member left in the branch.",
        },
        {
          id: "d",
          text: "!!v",
          why: "A truthiness check removes null but still allows a non-empty string, and it also throws away the number 0, which you probably did not mean.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "tsunion-tag-widened",
      chapter: "ts-union-intersection",
      level: "beginner",
      skill: "diagnose",
      section: "pitfalls-and-trade-offs",
      kind: "single",
      prompt:
        '<p><code>Shape</code> is a discriminated union on <code>kind</code>. This fails: <code>const c = { kind: "circle", r: 1 }; area(c);</code> with "Type \'string\' is not assignable to type \'\\"circle\\"\'". Why, given that the value really is a circle?</p>',
      choices: [
        {
          id: "a",
          text: "The object was stored without an annotation, so its kind property was widened to string, which no member's tag accepts.",
          why: "Properties of an unannotated object literal widen, because they could be reassigned later. Annotating c as Circle, passing the literal directly, or as const keeps the tag literal.",
        },
        {
          id: "b",
          text: "area needs a default branch before it can accept circles.",
          why: "The error is about the argument's type, not the body of area. A default branch changes nothing about what the parameter accepts.",
        },
        {
          id: "c",
          text: "Discriminated unions only work with values parsed from JSON.",
          why: "They work with any value whose tag has the right literal type. The problem is that this tag was typed as string.",
        },
        {
          id: "d",
          text: "r must be declared before kind in the object literal, because the compiler matches union members by the order of their properties.",
          why: "Property order never affects whether an object matches a type. Only the types of the properties matter.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsunion-new-member",
      chapter: "ts-union-intersection",
      level: "beginner",
      skill: "diagnose",
      section: "exhaustiveness-checks-with-never",
      kind: "single",
      prompt:
        "<p>Every <code>switch</code> on <code>shape.kind</code> ends with <code>default: return assertNever(shape)</code>, where <code>assertNever(x: never): never</code>. Someone adds <code>Triangle</code> to the <code>Shape</code> union. What happens?</p>",
      choices: [
        {
          id: "a",
          text: "Nothing until run time, when a triangle reaches assertNever and it throws.",
          why: "The throw is only the backup for bad data. The compiler catches the new member first, because shape is no longer never in the default branch.",
        },
        {
          id: "b",
          text: "Only the file that declares Shape shows an error.",
          why: "The declaration is fine. The errors appear inside each switch, because that is where the unhandled member reaches the never parameter.",
        },
        {
          id: "c",
          text: "The compiler adds a triangle case to each switch automatically.",
          why: "TypeScript never writes code for you. It reports where code is missing, and you decide what a triangle should do.",
        },
        {
          id: "d",
          text: "Each switch fails to compile with \"Argument of type 'Triangle' is not assignable to parameter of type 'never'\".",
          why: "In the default branch, shape is now Triangle instead of never, so passing it to a never parameter is an error that names the missing member, in every switch that needs updating.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsunion-state-shape",
      chapter: "ts-union-intersection",
      level: "beginner",
      skill: "tradeoff",
      section: "modelling-state-with-unions-instead-of-optional-fields",
      kind: "single",
      prompt:
        "<p>A request's state is typed <code>{ loading: boolean; data?: User; error?: string }</code>. A reviewer suggests a union on <code>status</code> with idle, loading, success (with data) and error (with error) members. What is the strongest reason to switch?</p>",
      choices: [
        {
          id: "a",
          text: "The union version uses less memory at run time.",
          why: "Both are plain objects of similar size, and types are erased anyway. The gain is entirely in what the compiler can rule out.",
        },
        {
          id: "b",
          text: "The flag version allows 8 combinations when only 4 are real, and every reader must guess what, say, loading plus error means; the union makes those states impossible to write.",
          why: "Exactly: the union lists the 4 real states, data exists only after a success check, and adding a state later shows up in every exhaustive switch.",
        },
        {
          id: "c",
          text: "Optional properties are not allowed under strict mode.",
          why: "Optional properties are perfectly legal in strict mode. The problem is the combinations they allow, not the syntax.",
        },
        {
          id: "d",
          text: "The union never needs a check before reading data.",
          why: "The opposite: reading data requires checking status first, and the compiler enforces it. That forced check is the benefit.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsunion-sets",
      chapter: "ts-union-intersection",
      level: "beginner",
      skill: "concept",
      section: "types-as-sets-of-values",
      kind: "single",
      prompt:
        '<p>Thinking of types as sets of values, what is <code>("a" | "b" | "c") &amp; ("b" | "c" | "d")</code>, and what is <code>"a" | string</code>?</p>',
      choices: [
        {
          id: "a",
          text: '"a" | "b" | "c" | "d", and "a" | string stays as written.',
          why: "Combining every value is what a union does. An intersection keeps only the values in both, and a literal inside string adds nothing to it.",
        },
        {
          id: "b",
          text: "never, because the two unions are different types; and string.",
          why: "Different unions can still share values. Only when no value is in both, as with string & number, is the result never.",
        },
        {
          id: "c",
          text: '"b" | "c", and string, because "a" is already inside string.',
          why: 'The intersection keeps exactly the shared values, and the literal "a" is a subset of string, so the union collapses to string.',
        },
        {
          id: "d",
          text: '"a" | "d", and "a".',
          why: "Those are the values in only one list, the opposite of an intersection. And a union with string can never shrink to one literal.",
        },
      ],
      answer: "c",
    },
  ],
};
