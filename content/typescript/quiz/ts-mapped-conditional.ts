import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsmap-alias-loses-modifiers",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "diagnose",
      section: "homomorphic-mapped-types-keep-what-they-copy",
      kind: "single",
      prompt:
        "<p>A file has <code>interface Settings { readonly id: string; theme?: string }</code>, then <code>type Keys = keyof Settings;</code> and <code>type Draft = { [K in Keys]: Settings[K] };</code>. In <code>Draft</code>, <code>id</code> is writable and <code>theme</code> is required with type <code>string | undefined</code>. Why did the modifiers disappear?</p>",
      choices: [
        {
          id: "a",
          text: "Indexed access types such as Settings[K] always drop readonly and ? from the property.",
          why: "Settings[K] is only the value type. Modifiers live on the property, and a mapping written as [K in keyof Settings] keeps them with the same Settings[K] on the right.",
        },
        {
          id: "b",
          text: "Mapped types never copy modifiers; they must be written with + every time.",
          why: "Homomorphic mapped types do copy them. Errors&lt;User&gt; in the chapter kept readonly id and the optional email without any modifier written.",
        },
        {
          id: "c",
          text: "Through the alias the key set is a plain union, so the mapping is not homomorphic.",
          why: "Modifiers are copied only when the compiler can see the keys come from keyof T, written inline, or from a K constrained to keyof T. Writing [K in keyof Settings] restores them.",
        },
        {
          id: "d",
          text: "Interfaces lose their modifiers when used in a type alias; a type literal would keep them.",
          why: "Interfaces and type aliases describe the same object types here. The difference is entirely in how the mapped type names its keys.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsmap-is-string-union",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "concept",
      section: "distribution-over-unions",
      kind: "single",
      prompt:
        '<p>Given <code>type IsString&lt;T&gt; = T extends string ? "yes" : "no";</code>, what is <code>IsString&lt;"a" | 1&gt;</code>?</p>',
      choices: [
        {
          id: "a",
          text: '"no", because the union "a" | 1 as a whole is not assignable to string.',
          why: "That is the answer for the non-distributive form [T] extends [string]. With a bare T, the check runs on each member separately.",
        },
        {
          id: "b",
          text: '"yes" | "no", one result for "a" and one for 1.',
          why: 'T is a bare type parameter filled with a union, so the conditional distributes: IsString&lt;"a"&gt; | IsString&lt;1&gt;, which is "yes" | "no".',
        },
        {
          id: "c",
          text: '"yes", because at least one member of the union is a string.',
          why: "A conditional type has no 'any member' rule. Distribution keeps one result per member and joins them.",
        },
        {
          id: "d",
          text: "never, because a union cannot appear on the left of extends.",
          why: "A union can appear there. never comes out only when the input is never, the union with no members.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsmap-is-never-trap",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "diagnose",
      section: "distribution-over-unions",
      kind: "single",
      prompt:
        "<p>A helper is written as <code>type IsNever&lt;T&gt; = T extends never ? true : false;</code>. A test expects <code>IsNever&lt;never&gt;</code> to be <code>true</code>, but the compiler says the type is <code>never</code>. What is happening, and what is the fix?</p>",
      choices: [
        {
          id: "a",
          text: "never is not assignable to never, so the fix is to test T extends unknown instead.",
          why: "never is assignable to every type, including itself. And T extends unknown is true for everything, so it could not tell never apart.",
        },
        {
          id: "b",
          text: "Conditional types cannot test for never at all; a runtime check is needed.",
          why: "They can, once distribution is switched off. Types do not exist at run time, so a runtime check could not help anyway.",
        },
        {
          id: "c",
          text: "The compiler simplifies true | false to never; write the branches as 1 and 0 instead.",
          why: "true | false is boolean, not never. The branch values are not the problem; neither branch ran.",
        },
        {
          id: "d",
          text: "It distributes over never, the empty union, so no branch runs; use [T] extends [never].",
          why: "Distribution maps over the members of the union, and never has none, so the result is the empty join, never. Tuples stop T being bare, so the check runs once on the whole type.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsmap-readonly-runtime",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "concept",
      section: "modifiers-readonly-and-added-and-removed",
      kind: "single",
      prompt:
        "<p>A cache returns <code>Readonly&lt;Product&gt;</code>. A caller casts it with <code>as Product</code> and sets <code>price</code>. Another part of the app reads the same object from the cache later. What does it see?</p>",
      choices: [
        {
          id: "a",
          text: "The new price: Readonly is erased and the object was never frozen.",
          why: "Mapped modifiers exist only for the checker. The emitted object is ordinary and writable, so the write lands on the shared object. Object.freeze would protect it at run time.",
        },
        {
          id: "b",
          text: "The old price, because Readonly makes the compiler emit a frozen copy of the object.",
          why: "The compiler emits no code for a type. Readonly&lt;T&gt; produces nothing at run time, frozen or otherwise.",
        },
        {
          id: "c",
          text: "Nothing: the write throws a TypeError in strict mode because the property is read-only.",
          why: "It would throw only if the object were actually frozen or the property non-writable, and a type cannot make it so.",
        },
        {
          id: "d",
          text: "The old price, because the cast creates a separate object that the caller then changes.",
          why: "A cast changes only what the checker believes. Both names still point to one object.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsmap-filter-methods",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "tradeoff",
      section: "key-remapping-with-as",
      kind: "single",
      prompt:
        '<p>A class <code>Order</code> has data fields and methods, and new methods are added every few weeks. You need a type for the JSON snapshot: the data fields only. One option is <code>Omit&lt;Order, "save" | "cancel"&gt;</code>. The other is <code>{ [K in keyof Order as Order[K] extends Function ? never : K]: Order[K] }</code>. Which fits better, and why?</p>',
      choices: [
        {
          id: "a",
          text: "Omit, because key remapping with as drops the readonly and optional markers of the fields.",
          why: "An as clause over keyof T is still homomorphic, so modifiers are kept. That is not a reason to prefer Omit.",
        },
        {
          id: "b",
          text: "Omit, because a conditional inside an as clause distributes and splits each field into a union.",
          why: "K is a single key at each step of the loop, so there is nothing to split. The filter gives one property per kept key.",
        },
        {
          id: "c",
          text: "The as filter: it judges each value's type, so a new method drops out unaided.",
          why: "Omit needs every method named; the next method added silently appears in the snapshot type. Filtering on T[K] extends Function keeps the type correct as the class grows.",
        },
        {
          id: "d",
          text: "Either: they always produce the same type, and the choice is only a matter of style.",
          why: "They agree only while the Omit list happens to name every method. The first new method makes them differ.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsmap-readonly-array-infer",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "diagnose",
      section: "infer-reading-types-out-of-patterns",
      kind: "single",
      prompt:
        '<p><code>type ElementOf&lt;T&gt; = T extends (infer E)[] ? E : never;</code> works for <code>string[]</code>, but <code>ElementOf&lt;typeof ROLES&gt;</code> is <code>never</code>, where <code>const ROLES = ["admin", "editor"] as const</code>. Why?</p>',
      choices: [
        {
          id: "a",
          text: "infer cannot read literal types; it widens them to string, and string then fails the check.",
          why: "infer reads whatever type fills the hole, literals included. The match never happened, so nothing was read.",
        },
        {
          id: "b",
          text: "as const gives a readonly tuple, which does not match the mutable (infer E)[].",
          why: "Readonly arrays cannot be used where a mutable array is expected, so the check fails and the false branch gives never. Writing T extends readonly (infer E)[] matches both kinds.",
        },
        {
          id: "c",
          text: "typeof cannot be used inside a type argument, so the compiler substitutes never for it.",
          why: "typeof ROLES is a normal type query and works anywhere a type is expected. Its result, a readonly tuple, is what fails to match.",
        },
        {
          id: "d",
          text: "Tuples are not arrays to the type system, so no array pattern can ever match one.",
          why: "Tuples are assignable to array types of their element union. The problem is readonly, not the tuple.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsmap-conditional-return",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "tradeoff",
      section: "costs-and-limits",
      kind: "single",
      prompt:
        '<p>A function is declared <code>function parse&lt;T extends "json" | "text"&gt;(kind: T, raw: string): T extends "json" ? object : string</code>. Each <code>return</code> in the body fails with TS2322, even inside <code>if (kind === "json")</code>. Which change keeps the precise types for callers and lets the body type-check honestly?</p>',
      choices: [
        {
          id: "a",
          text: 'Overloads for "json" and "text", over an implementation returning object | string.',
          why: "Overloads give callers the exact result per argument, and the implementation is checked against its own general signature, which the narrowed returns satisfy.",
        },
        {
          id: "b",
          text: "Add a second type parameter R for the result, and type every returned value as R.",
          why: "Nothing ties R to T, so callers could pick any R. That is a type assertion in disguise, not a check.",
        },
        {
          id: "c",
          text: "Change the constraint to T extends string, so the conditional can be resolved inside the body.",
          why: "The conditional stays deferred for any unresolved T, whatever the constraint. Widening the constraint only loses checking at the call site.",
        },
        {
          id: "d",
          text: "Make both branches of the conditional return the union object | string.",
          why: "That gives callers the union for both kinds, which throws away the precision the conditional was written to provide.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsmap-distribution-steps",
      chapter: "ts-mapped-conditional",
      level: "intermediate",
      skill: "sequence",
      section: "distribution-over-unions",
      kind: "order",
      prompt:
        '<p>Put the steps the checker takes to evaluate <code>Exclude&lt;"a" | "b" | null, null&gt;</code> in order, given <code>type Exclude&lt;T, U&gt; = T extends U ? never : T</code>.</p>',
      items: [
        { id: "split", text: "See that T is a bare type parameter filled with a union, and split it into its members" },
        { id: "check", text: "Check each member on its own against null" },
        { id: "branch", text: "Take the branch for each member, with T standing for that member" },
        { id: "join", text: "Join the pieces into one union" },
        { id: "drop", text: 'Drop the never pieces, leaving "a" | "b"' },
      ],
      why: 'Distribution is decided first, from the shape of the check, because it decides how many checks run. Each member is then checked and given its branch, null becoming never and "a" and "b" staying as themselves. Joining the pieces is where never disappears, since never is the empty union.',
    },
  ],
};
