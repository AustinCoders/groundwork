import type { DesignPool } from "../../quiz-types";

export const pool: DesignPool = {
  questions: [
    {
      id: "tsiface-erased-at-runtime",
      chapter: "ts-interfaces-aliases",
      level: "beginner",
      skill: "concept",
      section: "giving-a-shape-a-name",
      kind: "single",
      prompt:
        "<p>A teammate declares <code>interface User { name: string; email: string }</code> and wants a function to check, at runtime, whether data from <code>fetch</code> really is a <code>User</code>. They try <code>if (data instanceof User)</code>. What is the problem?</p>",
      choices: [
        {
          id: "a",
          text: "The interface does not exist at runtime, so the check is a compile error and a runtime check must be written by hand.",
          why: "Interfaces and aliases are descriptions for the compiler only. Data from outside must be checked with ordinary code (or a validation library), which the runtime validation chapter covers.",
        },
        {
          id: "b",
          text: "Nothing: instanceof works with interfaces as long as the data has both members.",
          why: "instanceof needs a constructor function that exists at runtime. An interface is deleted when tsc compiles the file, so there is nothing to compare against.",
        },
        {
          id: "c",
          text: "It works only if User is changed to a type alias, because aliases are kept at runtime as constructor functions that instanceof can use.",
          why: "Aliases are erased exactly like interfaces. Neither form leaves anything behind in the JavaScript output.",
        },
        {
          id: "d",
          text: "It works but is slow, because the engine compares every member of the interface.",
          why: "No engine ever sees the interface. There is nothing to compare, slowly or quickly, because the type is gone after compilation.",
        },
      ],
      answer: "a",
    },
    {
      id: "tsiface-optional-read-type",
      chapter: "ts-interfaces-aliases",
      level: "beginner",
      skill: "diagnose",
      section: "optional-members",
      kind: "single",
      prompt:
        "<p>With <code>strict</code> on, <code>interface Opts { retries?: number }</code> and <code>function f(o: Opts) { const n: number = o.retries; }</code> fails with \"Type 'number | undefined' is not assignable to type 'number'\". What is the cleanest fix?</p>",
      choices: [
        {
          id: "a",
          text: "Remove the question mark so retries is required, even though callers often leave it out.",
          why: "That moves the error to every caller that omits retries, which is the case the question mark was there to allow.",
        },
        {
          id: "b",
          text: "Turn strict off so that optional members read as plain number.",
          why: "That hides the missing case instead of handling it; at runtime o.retries is still undefined when it was left out.",
        },
        {
          id: "c",
          text: "Supply a default when reading: const n = o.retries ?? 0.",
          why: "Reading an optional member may give undefined, and ?? replaces exactly that case. The compiler sees the default and types n as number.",
        },
        {
          id: "d",
          text: "Declare it as retries?: number | null so the compiler stops adding undefined.",
          why: "Adding null makes the read type wider, not narrower. The question mark still means the member may be missing and read as undefined.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsiface-readonly-view",
      chapter: "ts-interfaces-aliases",
      level: "beginner",
      skill: "diagnose",
      section: "readonly-members",
      kind: "single",
      prompt:
        "<p>A config object is typed with <code>readonly</code> members everywhere, yet a bug report shows one of its values changed while the app ran. The code compiles with no errors. Which explanation fits?</p>",
      choices: [
        {
          id: "a",
          text: "The compiler has a bug: readonly members can never be changed in code that compiles.",
          why: "TypeScript allows a value with readonly members to be assigned to a type with writable ones, so compiling code can still change it through that other reference.",
        },
        {
          id: "b",
          text: "Some code holds the same object through a writable type, or changed a nested object, and readonly is erased at runtime anyway.",
          why: "readonly describes the view through one type, it is shallow, and it disappears on compile. Any of those three gaps lets the value change without an error.",
        },
        {
          id: "c",
          text: "readonly only applies to the first assignment after the object is created; every later assignment is allowed by design, without an error.",
          why: "Every assignment through a readonly member is rejected with TS2540. The change must have come through a different route.",
        },
      ],
      answer: "b",
    },
    {
      id: "tsiface-extends-vs-intersection",
      chapter: "ts-interfaces-aliases",
      level: "beginner",
      skill: "tradeoff",
      section: "extending-a-shape",
      kind: "single",
      prompt:
        "<p>Two shapes both declare <code>id</code>, one as <code>string</code> and one as <code>number</code>. Combining them with <code>interface C extends A, B</code> versus <code>type C = A &amp; B</code>: what is the practical difference?</p>",
      choices: [
        {
          id: "a",
          text: "None: both report the same error at the same line.",
          why: "They behave differently. extends reports the conflict at the declaration; the intersection is accepted and only fails later.",
        },
        {
          id: "b",
          text: "The intersection picks the first shape's type, string, and ignores the second.",
          why: "An intersection never picks one side. A member that must be both string and number gets the type never.",
        },
        {
          id: "c",
          text: "extends reports the conflict where the interface is declared; the intersection silently makes id never and the error appears wherever a value is checked against it.",
          why: "That is why extends gives the earlier, clearer error for shapes that are meant to be combined.",
        },
        {
          id: "d",
          text: "extends merges the types into string | number, while the intersection reports an error.",
          why: "Neither form produces a union here. extends refuses incompatible members, and the intersection produces never.",
        },
      ],
      answer: "c",
    },
    {
      id: "tsiface-alias-only",
      chapter: "ts-interfaces-aliases",
      level: "beginner",
      skill: "concept",
      section: "what-only-a-type-alias-can-name",
      kind: "multi",
      prompt:
        "<p>Which of these can be written <b>only</b> as a type alias, not as an interface? Choose every one that applies.</p>",
      choices: [
        {
          id: "a",
          text: 'A status that is one of "open" or "closed".',
          why: "That is a union of two literal types. An interface can only describe an object, so a union needs an alias.",
        },
        {
          id: "b",
          text: "A tuple holding a string then a number.",
          why: "A tuple type is not an object shape with named members you can list in an interface body, so it is written as an alias.",
        },
        {
          id: "c",
          text: "An object with a name string and an optional age number.",
          why: "Both forms describe plain object shapes, including optional members, so an interface works fine here.",
        },
        {
          id: "d",
          text: "A function that also has a count property.",
          why: "An interface can describe that with a call signature plus a count member, so this is not alias-only.",
        },
      ],
      answers: ["a", "b"],
    },
    {
      id: "tsiface-merge-breaks-elsewhere",
      chapter: "ts-interfaces-aliases",
      level: "beginner",
      skill: "diagnose",
      section: "declaration-merging",
      kind: "single",
      prompt:
        "<p>After installing a plugin, a file nobody touched, <code>defaults.ts</code>, fails with \"Property 'plugins' is missing ... but required in type 'Settings'\". The plugin's code contains <code>interface Settings { plugins: string[] }</code>. What happened, and what should the plugin have done?</p>",
      choices: [
        {
          id: "a",
          text: "The plugin's declaration replaced the app's Settings with its own one-member version; it should have given its interface a different name.",
          why: "Interfaces are not replaced. The declarations merge, which is why theme and fontSize are still required alongside plugins.",
        },
        {
          id: "b",
          text: "Settings should have been a type alias, so the plugin's declaration would be ignored.",
          why: "A second alias declaration is not ignored. It is an error, Duplicate identifier, so the plugin could not have extended the type at all.",
        },
        {
          id: "c",
          text: "defaults.ts is out of date and must be recompiled; the error disappears after a clean build.",
          why: "The type really did change. The merged Settings now requires plugins, so the error is correct until the member is made optional or supplied.",
        },
        {
          id: "d",
          text: "The two declarations merged, making plugins required for every Settings value; the plugin should add it as optional, plugins?: string[].",
          why: "Declaration merging collects members from every declaration. A required member added by one file is required everywhere, so augmentations should add optional members.",
        },
      ],
      answer: "d",
    },
    {
      id: "tsiface-choose-order",
      chapter: "ts-interfaces-aliases",
      level: "beginner",
      skill: "sequence",
      section: "which-one-to-use",
      kind: "order",
      prompt:
        '<p>Put the steps of the chapter\'s "which one to use" rule in the order you would ask them when naming a new type.</p>',
      items: [
        {
          id: "a",
          text: "Is it an object shape at all? If not (a union, tuple, function type or renamed primitive), use type.",
        },
        { id: "b", text: "It is an object shape: default to interface." },
        {
          id: "c",
          text: "Do you need it closed against merging, assignable to a Record, or built mostly with &? Then type is fine instead.",
        },
        { id: "d", text: "Whatever you chose, follow the team's single written default, enforced by a lint rule." },
      ],
      why: "The first question has a forced answer, because only aliases can name non-object types. For object shapes the default is interface, with a short list of reasons to switch. The team rule sits over all of it so the choice is never argued case by case.",
    },
  ],
};
