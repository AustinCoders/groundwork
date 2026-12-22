import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsenum-derive-needs-as-const",
      chapter: "ts-enums-literals",
      level: "beginner",
      skill: "diagnose",
      section: "when-you-need-the-values-at-run-time",
      kind: "single",
      prompt:
        '<p>A file declares <code>const ROLES = ["admin", "editor"];</code> and <code>type Role = (typeof ROLES)[number];</code>. A reviewer notices that <code>const r: Role = "hacker";</code> compiles without an error. What is wrong?</p>',
      choices: [
        {
          id: "a",
          text: "(typeof ROLES)[number] only works on objects; arrays need keyof instead.",
          why: "Indexing an array type with number is exactly how you get its element type. keyof an array type gives its index and method names, not its elements.",
        },
        {
          id: "b",
          text: "The array has no as const, so its elements widened and Role is plain string.",
          why: "Without as const, ROLES is string[], so any element is a string and every string is a Role. Adding as const keeps the literal types and makes Role the union of the two.",
        },
        {
          id: "c",
          text: "typeof runs at run time, so the type is only known after the code executes.",
          why: "In a type position typeof is a compile-time query of the inferred type, and it is erased. The JavaScript typeof operator is a different use of the same word.",
        },
        {
          id: "d",
          text: "A type alias cannot share a file with the array it reads, so the checker ignores it.",
          why: "Types and values can live side by side in one file, and an alias may read any variable in scope. The problem is what the variable's type is, not where the alias is.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsenum-dropdown-extra-options",
      chapter: "ts-enums-literals",
      level: "beginner",
      skill: "diagnose",
      section: "reverse-mappings-and-what-they-cost",
      kind: "single",
      prompt:
        "<p>A settings page builds a select box from <code>Object.keys(Priority)</code>, where <code>enum Priority { Low, Medium, High }</code>. The box shows six options: <code>0</code>, <code>1</code>, <code>2</code>, <code>Low</code>, <code>Medium</code> and <code>High</code>. Why?</p>",
      choices: [
        {
          id: "a",
          text: "The emitted object also maps each number back to its name, so it has a key per number as well as per name.",
          why: 'Each member line is a double assignment, Priority[Priority["Low"] = 0] = "Low", which stores both directions. Filter out the reverse keys, or build the list from an as const array instead.',
        },
        {
          id: "b",
          text: "Object.keys lists inherited keys, and enums inherit numeric keys from Array.prototype.",
          why: "Object.keys lists only an object's own enumerable string keys, and the enum object is a plain object, not an array. The number keys are its own.",
        },
        {
          id: "c",
          text: "The page is running a debug build; a production build of an enum emits only the names.",
          why: "tsc emits the same enum object in every build. The reverse entries are part of how numeric enums work, not a debugging aid.",
        },
        {
          id: "d",
          text: "Object.keys converts every value to a key as well, so any object would show the same doubling.",
          why: "Object.keys returns keys only. A plain object such as { Low: 0 } gives one key; the doubling comes from the reverse entries the enum code stored.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsenum-numeric-accepts-number",
      chapter: "ts-enums-literals",
      level: "beginner",
      skill: "concept",
      section: "reverse-mappings-and-what-they-cost",
      kind: "single",
      prompt:
        "<p>With <code>enum Role { User = 1, Admin = 2 }</code> and <code>function grant(r: Role)</code>, which of these calls does the type checker reject?</p>",
      choices: [
        {
          id: "a",
          text: "grant(n), where n is a variable typed number that holds 7.",
          why: "Any value of type number is assignable to a numeric enum type, partly so that flag combinations made with | still fit. The checker cannot see that n is 7.",
        },
        {
          id: "b",
          text: "grant(Role.Admin | Role.User), which combines two members.",
          why: "The | of two members has type number, and number is assignable to a numeric enum type, so the call compiles even though no member is 3.",
        },
        {
          id: "c",
          text: "grant(2), because a raw number is never allowed where an enum is expected.",
          why: "A number literal that matches a member is accepted: 2 is Admin. Only literals that match no member are refused.",
        },
        {
          id: "d",
          text: "grant(7), because 7 is a literal that matches no member of Role.",
          why: "The checker refuses a number literal that no member holds, with TS2345. It is the only one of the four it can rule out.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsenum-ambient-const-enum-crash",
      chapter: "ts-enums-literals",
      level: "beginner",
      skill: "diagnose",
      section: "const-enums-inlined-then-gone",
      kind: "single",
      prompt:
        "<p>A project switches its build from <code>tsc</code> to a per-file transpiler. Now the app crashes on <code>Mode.Fast</code>, where <code>Mode</code> is imported from a library whose <code>.d.ts</code> says <code>export declare const enum Mode { Fast = 1, Safe = 2 }</code>. It worked before. What changed?</p>",
      choices: [
        {
          id: "a",
          text: "The transpiler checks types differently and decided Mode.Fast was invalid.",
          why: "Per-file transpilers do not check types at all. The crash happens at run time, not during compilation.",
        },
        {
          id: "b",
          text: "tsc used to inline 1 in place of Mode.Fast; the per-file tool cannot see the value, so it leaves a read of an object that does not exist.",
          why: "A const enum declared in a .d.ts has no runtime object. Only a compiler that reads the declaration can inline it. isolatedModules would have reported TS2748 before the switch.",
        },
        {
          id: "c",
          text: "The library's JavaScript stopped exporting the Mode object when the build changed.",
          why: "The library never exported a Mode object: a declare const enum describes values that are meant to be inlined, so there was never anything at run time to import.",
        },
        {
          id: "d",
          text: "Per-file tools emit const enums as numbers, but this one emitted strings, so 1 no longer matches.",
          why: "The tool did not inline anything. It left Mode.Fast as a property read, because it had no way to learn the value from another file.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsenum-erasable-what-it-does",
      chapter: "ts-enums-literals",
      level: "beginner",
      skill: "concept",
      section: "erasablesyntaxonly-typescript-that-strips-cleanly",
      kind: "multi",
      prompt:
        "<p>A team turns on <code>erasableSyntaxOnly</code> in a project that Node runs directly with type stripping. Which statements about the option are true? Choose all that apply.</p>",
      choices: [
        {
          id: "a",
          text: "It reports TS1294 on an ordinary enum declaration.",
          why: "An enum generates a runtime object, so deleting it would change the program. The option flags it, and the as const object is the usual replacement.",
        },
        {
          id: "b",
          text: "It rewrites each enum into an as const object in the emitted JavaScript.",
          why: "The option changes no output. It is a check, like a lint rule built into the compiler; the rewrite is left to you.",
        },
        {
          id: "c",
          text: "It also reports const enums, which would have to be inlined.",
          why: "Inlining is a rewrite, not a deletion, so const enums are flagged too. Node's type stripping refuses them with the same error as ordinary enums.",
        },
        {
          id: "d",
          text: "It reports declare const enum in a declaration file, since that is still a const enum.",
          why: "Ambient declarations generate no code, so they pass. Using an ambient const enum is caught by a different option, isolatedModules.",
        },
      ],
      answers: ["a", "c"],
    },
    {
      id: "tsenum-choose-for-stripping",
      chapter: "ts-enums-literals",
      level: "beginner",
      skill: "tradeoff",
      section: "choosing-between-the-three",
      kind: "single",
      prompt:
        "<p>A small API server is run with <code>node server.ts</code> using type stripping. It needs a fixed list of order statuses that it can loop over to build documentation, check against incoming JSON, and use as a parameter type. What fits best?</p>",
      choices: [
        {
          id: "a",
          text: "A string enum, because it is the only option with both a runtime object and a type.",
          why: "Node's type stripping refuses enums with ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX, and an as const object also gives a runtime value and a type.",
        },
        {
          id: "b",
          text: "A const enum, because it has no runtime cost and Node does not need to inline anything.",
          why: "A const enum has no object to loop over, and Node refuses it too, because inlining is a rewrite rather than a deletion.",
        },
        {
          id: "c",
          text: "A literal union type, because it is free at run time and checks every parameter.",
          why: "The union checks parameters but is erased, so there is nothing to loop over or to validate incoming JSON against at run time.",
        },
        {
          id: "d",
          text: "An as const array or object, with the union type derived from it using typeof.",
          why: "It is plain JavaScript, so it survives stripping, the server can loop over and validate against it, and the derived type cannot drift from the list.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsenum-template-member-count",
      chapter: "ts-enums-literals",
      level: "beginner",
      skill: "estimate",
      section: "template-literal-types",
      kind: "single",
      prompt:
        '<p>Given <code>type Axis = "x" | "y" | "z"</code> and <code>type Edge = "start" | "end"</code>, how many members does <code>type Key = &#96;&#36;{Axis}-&#36;{Edge}-&#36;{Axis}&#96;</code> have?</p>',
      choices: [
        {
          id: "a",
          text: "5, one for each distinct literal that appears in the placeholders, because a union used twice is pooled.",
          why: "Placeholders are not pooled. Each one independently picks one member of its union, and the choices are combined.",
        },
        {
          id: "b",
          text: "8, because Axis is used twice and counted once.",
          why: "Each placeholder chooses on its own, so the two Axis placeholders give 3 choices each, not 3 in total.",
        },
        {
          id: "c",
          text: "18: three choices, times two, times three, and every result is a different string.",
          why: "A template with unions in it has one member per combination, so the counts multiply: 3 × 2 × 3 = 18. Here no two combinations spell the same string.",
        },
        {
          id: "d",
          text: "It does not compile, because a type may appear in only one placeholder.",
          why: "Any type that can be turned into a string may appear in any number of placeholders. Only a union that is too large, 100,000 members or more, is refused.",
        },
      ],
      answer: "c",
    },
  ],
};
