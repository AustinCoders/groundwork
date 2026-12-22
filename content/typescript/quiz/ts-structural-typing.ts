import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsstruct-target-drives-check",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "concept",
      section: "fitting-a-type-means-having-at-least-its-members",
      kind: "single",
      prompt:
        "<p><code>Contact</code> is <code>{ name: string; address: { city: string } }</code>. A variable <code>row</code> has type <code>{ name: string; address: { city: number; zip: string }; age: number }</code>. What does <code>const c: Contact = row</code> report?</p>",
      choices: [
        {
          id: "a",
          text: "Three problems: age and address.zip are extra, and address.city has the wrong type.",
          why: "Extra members are never visited, because the check walks the target's members. Only members Contact asks for can cause an error.",
        },
        {
          id: "b",
          text: "Nothing, because row has at least every member Contact lists.",
          why: "Having the member is not enough: its type must fit as well, checked recursively. address.city is a number where a string is wanted.",
        },
        {
          id: "c",
          text: "One problem, at address.city, because number does not fit string.",
          why: "The check visits name, then address, then recurses into address.city and fails there. zip and age are never looked at, so the message names only that path.",
        },
        {
          id: "d",
          text: "An excess property error for age, because the assignment adds a member Contact lacks.",
          why: "The excess property check applies only to fresh object literals. row is a variable, so only the structural rule runs.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsstruct-public-leak",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "diagnose",
      section: "extra-members-travel-with-the-value",
      kind: "single",
      prompt:
        "<p>A handler declares <code>function toPublic(u: DbUser): PublicUser { return u; }</code> and sends <code>JSON.stringify(toPublic(user))</code>. <code>PublicUser</code> has only <code>id</code> and <code>name</code>, yet responses contain <code>passwordHash</code>. The code compiles. What is going on?</p>",
      choices: [
        {
          id: "a",
          text: "The return type only limits what callers may read; the same object, hash included, is returned and serialised.",
          why: "Types are erased and assignability ignores extra members, so u fits PublicUser and nothing removes properties. The fix is to build a new object from the fields you mean to send.",
        },
        {
          id: "b",
          text: "The PublicUser return type should have stripped passwordHash from the object, so this is a compiler bug in strict mode.",
          why: "No type annotation changes a value at run time. TypeScript never adds code to remove properties that a type does not mention.",
        },
        {
          id: "c",
          text: "JSON.stringify ignores the declared type unless the object is created with a class.",
          why: "JSON.stringify never sees types at all, with or without classes. It walks whatever properties the real object has.",
        },
        {
          id: "d",
          text: "The excess property check should have caught it, but it is turned off by default.",
          why: "The excess property check is always on, but it only looks at fresh object literals, and u is a parameter, not a literal.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsstruct-fresh-literal",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "concept",
      section: "excess-property-checks-exactly",
      kind: "multi",
      prompt:
        "<p>With <code>type T = { id: number }</code> and <code>const base = { id: 1, extra: 2 }</code>, which of these lines report an excess property error under <code>tsc --strict</code>? Choose all that apply.</p>",
      choices: [
        {
          id: "a",
          text: "function mk(): T { return { id: 1, extra: 2 }; }",
          why: "A literal returned from a function with a declared return type is fresh and has a typed slot, so extra is reported.",
        },
        {
          id: "b",
          text: "const t: T = { ...base };",
          why: "Members that arrive through a spread are not checked, so extra from base passes without an error.",
        },
        {
          id: "c",
          text: "const v = { id: 1, extra: 2 } satisfies T;",
          why: "satisfies runs the excess check on the literal while keeping its own type, so extra is reported.",
        },
        {
          id: "d",
          text: "const rows: T[] = [1].map((id) => ({ id, extra: 1 }));",
          why: "The callback's return type is inferred from the literal, so there is no typed slot when the literal is created. Annotating the callback's return as T brings the check back.",
        },
        {
          id: "e",
          text: "const u: T = base;",
          why: "base is a variable, so its type is no longer fresh; it has at least id, and the extra member is assumed to be deliberate.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "tsstruct-weak-type",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "diagnose",
      section: "weak-types-when-every-member-is-optional",
      kind: "single",
      prompt:
        "<p><code>type Opts = { retries?: number; timeoutMs?: number }</code>. Passing a variable holding <code>{ timout: 500 }</code> to a parameter of type <code>Opts</code> fails with <em>has no properties in common with type 'Opts'</em>, but a variable holding <code>{ retries: 3, timout: 500 }</code> compiles. Why the difference?</p>",
      choices: [
        {
          id: "a",
          text: "The second object is fresh, so the excess property check lets the typo through.",
          why: "Both come from variables, so neither is fresh, and the excess check would report typos rather than allow them.",
        },
        {
          id: "b",
          text: "Opts is a weak type, and the weak type check only requires at least one shared property; retries is shared, so the typo slips by.",
          why: "Every member of Opts is optional, so the compiler demands some overlap. The first object has none and fails; the second overlaps on retries and passes, typo included.",
        },
        {
          id: "c",
          text: "timout is a known misspelling, and the compiler only suggests a fix when it is alone.",
          why: "The compiler does suggest names in some messages, but that does not decide whether an assignment is allowed. The rule here is about overlap.",
        },
        {
          id: "d",
          text: "Optional members make Opts accept only objects with all members present or none of them.",
          why: "Optional members can be present or missing independently; there is no all-or-nothing rule.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsstruct-unknown-vs-any",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "tradeoff",
      section: "where-any-unknown-and-never-sit",
      kind: "single",
      prompt:
        "<p>A shared helper parses messages from a socket. One teammate wants it to return <code>any</code> so callers can write <code>const m: Message = parse(raw)</code> directly; another wants <code>unknown</code>. In terms of assignability, what is the real difference?</p>",
      choices: [
        {
          id: "a",
          text: "None at run time or compile time; unknown is just the newer spelling of any.",
          why: "They behave very differently in the checker. unknown fits only unknown and any, so it cannot flow into Message without a check; any flows anywhere.",
        },
        {
          id: "b",
          text: "any is safer, because it still refuses assignment to never and so keeps exhaustiveness checks working.",
          why: "Refusing never is the only limit on any; it still flows unchecked into Message and every other type, which is the risk being weighed.",
        },
        {
          id: "c",
          text: "unknown forces each caller to check or validate before the value fits Message; any lets it fit with no check, so a wrong message only fails later, wherever a field is read.",
          why: "unknown is the top of the graph, so moving it down to Message needs narrowing or a validator. any switches the check off, so the annotation becomes a claim nothing has tested.",
        },
        {
          id: "d",
          text: "unknown cannot be stored in a variable typed Message even after a check, so callers would need an assertion every time.",
          why: "After narrowing or a validator that returns Message, the value fits normally. Only an unchecked unknown is refused.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsstruct-readonly-param",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "tradeoff",
      section: "readonly-and-assignability",
      kind: "single",
      prompt:
        "<p>A library function <code>summarise(items)</code> only reads its array. Its author is choosing between <code>items: string[]</code> and <code>items: readonly string[]</code>. What does the read-only version change for callers?</p>",
      choices: [
        {
          id: "a",
          text: "Callers holding a mutable string[] can no longer pass it without an assertion.",
          why: "A mutable array has every member a read-only one has, plus more, so it fits readonly string[] with no assertion.",
        },
        {
          id: "b",
          text: "Callers can now pass both mutable and read-only arrays, and the compiler stops summarise from changing them.",
          why: "Mutable fits read-only, read-only fits read-only, and inside the function push and sort do not exist. With string[], callers holding a readonly array would be refused (TS4104).",
        },
        {
          id: "c",
          text: "Nothing, because readonly is ignored by assignability in both directions.",
          why: "That is true of readonly on a property. A read-only array is a different type without the mutating methods, so it does change what fits where.",
        },
        {
          id: "d",
          text: "The array is frozen with Object.freeze at run time, so any caller that mutates it after the call gets a TypeError.",
          why: "readonly is erased like every other type. Nothing is frozen; only code that sees the array through the read-only type is stopped from changing it.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsstruct-reduce-never",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "diagnose",
      section: "inference-in-depth",
      kind: "single",
      prompt:
        "<p><code>[1, 2, 3].reduce((acc, n) =&gt; { acc.push(n); return acc; }, [])</code> fails with <em>Argument of type 'number' is not assignable to parameter of type 'never'</em>. What is the cause, and which fix gives the compiler what it was missing?</p>",
      choices: [
        {
          id: "a",
          text: "The empty array was inferred as never[]; pass the type, as in reduce&lt;number[]&gt;(..., []) or [] as number[].",
          why: "An empty literal passed into a call has no elements to infer from and no evolving variable, so it becomes never[]. Supplying the type at that one place fixes acc and the result.",
        },
        {
          id: "b",
          text: "reduce cannot build arrays; switch to filter or a for loop.",
          why: "reduce can build any value. The problem is only the inferred type of the initial value, not the method.",
        },
        {
          id: "c",
          text: "push returns the new length, a number, so the callback's return type is wrong; return acc.concat(n) from it instead.",
          why: "The callback already returns acc. With an initial value of never[], concat would fail for the same reason, because n still does not fit never.",
        },
        {
          id: "d",
          text: "acc needs an assertion inside the callback: (acc as any).push(n).",
          why: "That silences this line but leaves the result typed never[], and any spreads further. The missing information belongs on the initial value.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsstruct-generic-callback-order",
      chapter: "ts-structural-typing",
      level: "intermediate",
      skill: "sequence",
      section: "inference-in-generic-calls",
      kind: "order",
      prompt:
        "<p>Given <code>function apply&lt;T, R&gt;(fn: (v: T) =&gt; R, x: T): R</code>, the call <code>apply((n) =&gt; n.toFixed(2), 5)</code> compiles and returns <code>string</code>. Put the compiler's steps in order.</p>",
      items: [
        { id: "a", text: "Set aside the arrow, because its parameter has no annotation and needs context" },
        { id: "b", text: "Infer T = number from the argument 5" },
        { id: "c", text: "Type the arrow's parameter n as number, using T" },
        { id: "d", text: "Infer R = string from what the arrow returns" },
      ],
      why: "Arguments that need context are typed after the others, even when they come first. So T comes from 5, the arrow is then typed with it, and only then can its return type supply R. If the compiler typed the arrow first, n would have no type to take.",
    },
  ],
};
