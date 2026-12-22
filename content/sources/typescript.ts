import type { TopicSources } from "./types";

export const typescriptSources: TopicSources = {
  "ts-basic-types": [
    {
      label: "TypeScript Handbook: Everyday Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html",
      kind: "docs",
      backs:
        "Covers the primitives, arrays, any and noImplicitAny, annotations and inference, object types, optional properties, type assertions, literal types, literal inference with as const, and strictNullChecks.",
    },
    {
      label: "TypeScript Handbook: Object Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/objects.html",
      kind: "docs",
      backs:
        "Covers optional and readonly properties, excess property checks on object literals, the ReadonlyArray type, tuple types with optional elements, and readonly tuples.",
    },
    {
      label: "TypeScript Handbook: Narrowing",
      url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
      kind: "docs",
      backs:
        "Explains narrowing with typeof and equality checks, the never type, and exhaustiveness checking by assigning the leftover value to a variable of type never.",
    },
    {
      label: "TypeScript 3.0 release notes: the unknown type",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html",
      kind: "docs",
      backs:
        "Introduces unknown as the type-safe counterpart of any: anything is assignable to it, but it can only be used after narrowing to a more specific type.",
    },
    {
      label: "TSConfig reference: strictNullChecks",
      url: "https://www.typescriptlang.org/tsconfig/#strictNullChecks",
      kind: "docs",
      backs:
        "Describes how null and undefined are ignored by the checker when the option is off, and become distinct types that must be handled when it is on.",
    },
    {
      label: "TSConfig reference: noUncheckedIndexedAccess",
      url: "https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess",
      kind: "docs",
      backs:
        "Describes the option that adds undefined to the type of values read through an index signature, so that a value that may not be there has to be handled before use.",
    },
  ],
  "ts-setup-compiler": [
    {
      label: "TypeScript Handbook: The Basics",
      url: "https://www.typescriptlang.org/docs/handbook/2/basic-types.html",
      kind: "docs",
      backs:
        "Introduces tsc, shows that it emits JavaScript even when there are type errors (and noEmitOnError), that types are erased, and the noImplicitAny and strictNullChecks flags.",
    },
    {
      label: "TypeScript docs: What is a tsconfig.json",
      url: "https://www.typescriptlang.org/docs/handbook/tsconfig-json.html",
      kind: "docs",
      backs:
        "Explains how tsc finds tsconfig.json by searching up from the current folder, that naming input files on the command line ignores it, and the project file layout.",
    },
    {
      label: "TSConfig Reference",
      url: "https://www.typescriptlang.org/tsconfig/",
      kind: "docs",
      backs:
        "Documents every option used here: extends and its inheritance rules, strict and its family, isolatedModules, verbatimModuleSyntax, erasableSyntaxOnly and noEmit.",
    },
    {
      label: "Node.js documentation: Modules: TypeScript",
      url: "https://nodejs.org/api/typescript.html",
      kind: "docs",
      backs:
        "Describes Node's type stripping: types replaced with whitespace, no type checking, tsconfig.json ignored, enums and similar syntax refused, file extensions required.",
    },
    {
      label: "TypeScript 5.8 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html",
      kind: "docs",
      backs:
        "Introduces the erasableSyntaxOnly flag for code run by Node's type stripping, which reports enums, namespaces with values and parameter properties.",
    },
  ],
  "ts-functions": [
    {
      label: "TypeScript Handbook: More on Functions",
      url: "https://www.typescriptlang.org/docs/handbook/2/functions.html",
      kind: "docs",
      backs:
        "Function type expressions, call signatures, contextual typing of callbacks, optional parameters, overloads and implementation signatures, declaring this, rest parameters, and void return types.",
    },
    {
      label: "TypeScript Handbook: Declaration Files, Do's and Don'ts",
      url: "https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html",
      kind: "docs",
      backs:
        "Use void for ignored callback results, avoid optional callback parameters, order overloads from specific to general, and prefer union parameters to overloads.",
    },
    {
      label: "TSConfig Reference: strictFunctionTypes",
      url: "https://www.typescriptlang.org/tsconfig/#strictFunctionTypes",
      kind: "docs",
      backs:
        "With the flag on, function parameters are checked contravariantly instead of bivariantly; members written in method syntax are exempt.",
    },
    {
      label: "TypeScript 2.6 release notes: strict function types",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-6.html",
      kind: "docs",
      backs:
        "Why parameters were bivariant, how strictFunctionTypes makes them contravariant, and why method and constructor declarations keep the old check (for example Array<T>).",
    },
    {
      label: "MDN: Function: length",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/length",
      kind: "docs",
      backs: "length counts the parameters before the first one with a default value, and excludes a rest parameter.",
    },
  ],
  "ts-interfaces-aliases": [
    {
      label: "TypeScript Handbook: Object Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/objects.html",
      kind: "docs",
      backs:
        "Covers optional properties, readonly properties, index signatures, extending types with extends, intersection types, and how interfaces compare with intersections.",
    },
    {
      label: "TypeScript Handbook: Everyday Types, type aliases and interfaces",
      url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces",
      kind: "docs",
      backs:
        "Lists the differences between type aliases and interfaces, including that interfaces can be reopened to add members while an alias cannot be changed after it is created.",
    },
    {
      label: "TypeScript Handbook: Declaration Merging",
      url: "https://www.typescriptlang.org/docs/handbook/declaration-merging.html",
      kind: "docs",
      backs:
        "Defines how interface declarations merge, that non-function members must have the same type, and that later declarations' overloads are ordered first.",
    },
    {
      label: "TypeScript Handbook: More on Functions",
      url: "https://www.typescriptlang.org/docs/handbook/2/functions.html",
      kind: "docs",
      backs:
        "Documents function type expressions, call signatures for functions with properties, and construct signatures written with new.",
    },
    {
      label: "TypeScript Handbook: Classes, implements clauses",
      url: "https://www.typescriptlang.org/docs/handbook/2/classes.html#implements-clauses",
      kind: "docs",
      backs:
        "States that implements only checks a class against an interface and does not change the class's types, so method parameters are not typed from it.",
    },
    {
      label: "TypeScript wiki: Performance, preferring interfaces over intersections",
      url: "https://github.com/microsoft/TypeScript/wiki/Performance#preferring-interfaces-over-intersections",
      kind: "docs",
      backs:
        "Recommends interfaces that extend over intersections of object types, because interface relationships are cached and conflicts are reported.",
    },
  ],
  "ts-union-intersection": [
    {
      label: "TypeScript Handbook: Everyday Types (Union Types)",
      url: "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types",
      kind: "docs",
      backs:
        "Defines union types and their members, and explains that TypeScript only allows an operation on a union if it is valid for every member, until the value is narrowed.",
    },
    {
      label: "TypeScript Handbook: Narrowing",
      url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
      kind: "docs",
      backs:
        "Covers typeof, equality and in narrowing, control flow analysis, discriminated unions, the never type and exhaustiveness checking in a switch default.",
    },
    {
      label: "TypeScript Handbook: Object Types (Intersection Types)",
      url: "https://www.typescriptlang.org/docs/handbook/2/objects.html#intersection-types",
      kind: "docs",
      backs:
        "Introduces intersection types written with &, and compares combining object types by intersection with extending interfaces, including how conflicts are handled.",
    },
    {
      label: "TypeScript 3.9 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html",
      kind: "docs",
      backs:
        "Describes intersections reduced by discriminant properties: an intersection whose members have conflicting literal-typed properties is reduced to never.",
    },
    {
      label: "TypeScript 4.6 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html",
      kind: "docs",
      backs:
        "Introduces control flow analysis for destructured discriminated unions, so checking a tag destructured into a const narrows the related properties.",
    },
    {
      label: "TypeScript wiki: Performance",
      url: "https://github.com/microsoft/TypeScript/wiki/Performance",
      kind: "docs",
      backs:
        "Recommends preferring interfaces that extend each other over intersections of object types, because relationships between interfaces are cached by the checker.",
    },
  ],
  "ts-enums-literals": [
    {
      label: "TypeScript Handbook: Enums",
      url: "https://www.typescriptlang.org/docs/handbook/enums.html",
      kind: "docs",
      backs:
        "Numeric and string enums, auto-incrementing members, reverse mappings for numeric members only, const enums and their pitfalls, and as const objects as an alternative.",
    },
    {
      label: "TypeScript Handbook: Indexed Access Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html",
      kind: "docs",
      backs:
        "Indexed access with a property name, a union of names or keyof, and typeof combined with number to get the element type of an array.",
    },
    {
      label: "TypeScript Handbook: Template Literal Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html",
      kind: "docs",
      backs:
        "Template literal types, unions in placeholders producing every combination, and the intrinsic Uppercase, Lowercase, Capitalize and Uncapitalize types.",
    },
    {
      label: "TSConfig Reference: isolatedModules",
      url: "https://www.typescriptlang.org/tsconfig/#isolatedModules",
      kind: "docs",
      backs:
        "Why single-file transpilers cannot handle some constructs, including references to ambient const enum members, and how isolatedModules reports them.",
    },
    {
      label: "TypeScript 5.8 release notes: erasableSyntaxOnly",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html",
      kind: "docs",
      backs:
        "Introduces the erasableSyntaxOnly option, which reports enums, namespaces with runtime code, parameter properties and import aliases so files suit type stripping.",
    },
    {
      label: "Node.js documentation: Modules: TypeScript",
      url: "https://nodejs.org/api/typescript.html",
      kind: "docs",
      backs:
        "Node's type stripping replaces type syntax with whitespace and rejects syntax that needs transformation, such as enums, unless type transformation is turned on.",
    },
  ],
  "ts-classes": [
    {
      label: "TypeScript Handbook: Classes",
      url: "https://www.typescriptlang.org/docs/handbook/2/classes.html",
      kind: "docs",
      backs:
        "Covers class fields, strictPropertyInitialization and the ! assertion, readonly, implements, extends, member visibility, static members, this types, parameter properties and abstract classes.",
    },
    {
      label: "TSConfig reference: strictPropertyInitialization",
      url: "https://www.typescriptlang.org/tsconfig/#strictPropertyInitialization",
      kind: "docs",
      backs:
        "Defines the check that a class property declared but not set in the constructor is an error, and the ways to satisfy it.",
    },
    {
      label: "TSConfig reference: noImplicitOverride",
      url: "https://www.typescriptlang.org/tsconfig/#noImplicitOverride",
      kind: "docs",
      backs:
        "Explains that with this option a subclass member replacing a base member must be marked with the override keyword, catching renamed base methods.",
    },
    {
      label: "TSConfig reference: useDefineForClassFields",
      url: "https://www.typescriptlang.org/tsconfig/#useDefineForClassFields",
      kind: "docs",
      backs:
        "Describes the switch to standard class field semantics and that it defaults to true when the target is ES2022 or higher, including ESNext.",
    },
    {
      label: "MDN: Private properties (# names)",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties",
      kind: "docs",
      backs:
        "Documents JavaScript # private fields and methods, that accessing them outside the class is a syntax error, and the #x in obj brand check.",
    },
  ],
  "ts-dom-json": [
    {
      label: "TypeScript Handbook: DOM Manipulation",
      url: "https://www.typescriptlang.org/docs/handbook/dom-manipulation.html",
      kind: "docs",
      backs:
        "Explains lib.dom.d.ts, the HTMLElement type chain, and how querySelector's overloads use HTMLElementTagNameMap to return a specific element type or Element.",
    },
    {
      label: "TSConfig reference: lib",
      url: "https://www.typescriptlang.org/tsconfig/#lib",
      kind: "docs",
      backs:
        "Describes the lib option: which built-in declaration files (es20xx, dom, dom.iterable, webworker) are loaded, and that the default list depends on target.",
    },
    {
      label: "MDN: Document.querySelector()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector",
      kind: "docs",
      backs:
        "States that querySelector returns the first Element matching the selectors, or null when there is no match.",
    },
    {
      label: "MDN: Event.currentTarget",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget",
      kind: "docs",
      backs:
        "Defines currentTarget as the element the listener is attached to, unlike target, and notes it is only available while the event is being handled.",
    },
    {
      label: "MDN: JSON.parse()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse",
      kind: "docs",
      backs:
        "Describes JSON.parse, the SyntaxError it throws on invalid text, and the reviver function called for each key and value, innermost first.",
    },
    {
      label: "MDN: Response.json()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Response/json",
      kind: "docs",
      backs:
        "States that response.json() reads the body to completion and returns a promise of the parsed result, rejecting with a SyntaxError if the body is not JSON.",
    },
  ],
  "ts-narrowing": [
    {
      label: "TypeScript Handbook: Narrowing",
      url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
      kind: "docs",
      backs:
        "Covers typeof, truthiness, equality, in and instanceof narrowing, assignments, control flow analysis, type predicates, discriminated unions and never.",
    },
    {
      label: "TypeScript 5.5 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html",
      kind: "docs",
      backs:
        "Introduces inferred type predicates, the conditions under which they are inferred, and the rule that false must mean the value is not the narrowed type.",
    },
    {
      label: "TypeScript 3.7 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html",
      kind: "docs",
      backs:
        "Introduces assertion functions in both forms, asserts condition and asserts value is Type, and how they narrow the code after the call.",
    },
    {
      label: "TypeScript 5.4 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html",
      kind: "docs",
      backs:
        "Describes preserved narrowing in closures created after the last assignment to a let variable or parameter.",
    },
    {
      label: "TypeScript 4.9 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html",
      kind: "docs",
      backs:
        "Introduces the satisfies operator, which checks an expression against a type while keeping the expression's own inferred type.",
    },
    {
      label: "MDN: Array.isArray()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray",
      kind: "docs",
      backs:
        "Explains that Array.isArray works across realms such as iframes, where instanceof Array fails because each realm has its own Array constructor.",
    },
  ],
  "ts-structural-typing": [
    {
      label: "TypeScript Handbook: Type Compatibility",
      url: "https://www.typescriptlang.org/docs/handbook/type-compatibility.html",
      kind: "docs",
      backs:
        "Structural typing, the member-by-member assignability rule, comparing functions (parameter count, parameter bivariance, return types), optional and rest parameters, and any, unknown and never.",
    },
    {
      label: "TypeScript Handbook: Object Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/objects.html",
      kind: "docs",
      backs:
        "Optional and readonly properties, index signatures, excess property checks on object literals, and the ReadonlyArray type behind readonly arrays.",
    },
    {
      label: "TypeScript 2.4 release notes: Weak Type Detection",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-4.html",
      kind: "docs",
      backs:
        "The weak type check: a type whose properties are all optional must share at least one property with the value assigned to it.",
    },
    {
      label: "TypeScript Handbook: Type Inference",
      url: "https://www.typescriptlang.org/docs/handbook/type-inference.html",
      kind: "docs",
      backs:
        "How types are inferred from initialisers, the best common type of several candidates, and contextual typing from the location of an expression.",
    },
    {
      label: "TSConfig reference: strictFunctionTypes",
      url: "https://www.typescriptlang.org/tsconfig/#strictFunctionTypes",
      kind: "docs",
      backs:
        "With strictFunctionTypes, function parameters are checked contravariantly, while parameters of members written with method syntax stay bivariant.",
    },
  ],
  "ts-runtime-validation": [
    {
      label: "TypeScript Handbook: The Basics (Erased Types)",
      url: "https://www.typescriptlang.org/docs/handbook/2/basic-types.html",
      kind: "docs",
      backs:
        "Shows that type annotations are not part of JavaScript and are erased when tsc compiles, so they never change the program's behaviour at run time.",
    },
    {
      label: "Zod documentation: Basic usage",
      url: "https://zod.dev/basics",
      kind: "docs",
      backs:
        "Defines schemas with z.object, parsing with .parse (throws ZodError) and .safeParse (returns a success/error result), the issues array, and inferring types with z.infer.",
    },
    {
      label: "Zod documentation: Defining schemas (API)",
      url: "https://zod.dev/api",
      kind: "docs",
      backs:
        "Documents z.coerce, z.stringbool, z.strictObject and z.looseObject, .refine and .superRefine, .transform and .pipe, and defaults.",
    },
    {
      label: "Zod documentation: Formatting errors",
      url: "https://zod.dev/error-formatting",
      kind: "docs",
      backs:
        "Describes z.treeifyError, z.flattenError and z.prettifyError for turning a ZodError's issues into nested, flat or human-readable forms.",
    },
    {
      label: "Standard Schema specification",
      url: "https://standardschema.dev/",
      kind: "spec",
      backs:
        "Defines the shared ~standard interface (validate returning value or issues, possibly as a promise) implemented by Zod, Valibot, ArkType and other libraries.",
    },
    {
      label: "Node.js documentation: process.env",
      url: "https://nodejs.org/api/process.html#processenv",
      kind: "docs",
      backs:
        "States that process.env holds the user environment and that assigning a property on it implicitly converts the value to a string.",
    },
  ],
  "ts-generics": [
    {
      label: "TypeScript Handbook: Generics",
      url: "https://www.typescriptlang.org/docs/handbook/2/generics.html",
      kind: "docs",
      backs:
        "Generic functions and type arguments, generic interfaces and classes (statics cannot use the type parameter), constraints with extends, and constraining one type parameter by another with keyof.",
    },
    {
      label: "TypeScript Handbook: More on Functions",
      url: "https://www.typescriptlang.org/docs/handbook/2/functions.html",
      kind: "docs",
      backs:
        "Inference of type arguments, specifying them explicitly, and the guidelines: push type parameters down, use fewer of them, and a type parameter should appear twice.",
    },
    {
      label: "TypeScript Handbook: Indexed Access Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html",
      kind: "docs",
      backs:
        "T[K] looks up the type of a property, a union of keys gives a union of property types, and keyof can be used as the index.",
    },
    {
      label: "TypeScript 2.3 release notes: generic parameter defaults",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-3.html",
      kind: "docs",
      backs:
        "Rules for type parameter defaults: required parameters may not follow optional ones, defaults must satisfy constraints, and defaults may refer to earlier parameters.",
    },
    {
      label: "TypeScript 5.0 release notes: const type parameters",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html",
      kind: "docs",
      backs:
        "The const modifier on a type parameter infers as if the caller wrote as const, applies only to literals written in the call, and works best with a readonly array constraint.",
    },
    {
      label: "TypeScript 5.4 release notes: the NoInfer utility type",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html",
      kind: "docs",
      backs:
        "NoInfer<T> blocks inference from the position it wraps, so a value is checked against T without widening it; the older workaround is a second type parameter.",
    },
  ],
  "ts-utility-types": [
    {
      label: "TypeScript Handbook: Utility Types",
      url: "https://www.typescriptlang.org/docs/handbook/utility-types.html",
      kind: "docs",
      backs:
        "Reference for every built-in utility: Partial, Required, Readonly, Record, Pick, Omit, Exclude, Extract, NonNullable, Parameters, ReturnType, InstanceType, Awaited and the string helpers.",
    },
    {
      label: "TypeScript Handbook: Typeof Type Operator",
      url: "https://www.typescriptlang.org/docs/handbook/2/typeof-types.html",
      kind: "docs",
      backs:
        "Explains typeof in a type position, shows ReturnType<typeof f>, and the error when a function value is passed where a type is expected.",
    },
    {
      label: "TypeScript Handbook: Indexed Access Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html",
      kind: "docs",
      backs:
        'Covers reading a property type with T["key"], indexing with unions and keyof, and T[number] for the element type of an array.',
    },
    {
      label: "TypeScript Handbook: Template Literal Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html",
      kind: "docs",
      backs:
        "Describes the intrinsic string manipulation types Uppercase, Lowercase, Capitalize and Uncapitalize, built into the compiler.",
    },
    {
      label: "TypeScript 3.5 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-5.html",
      kind: "docs",
      backs:
        "Announces the Omit helper type in the standard library, defined in terms of Pick and Exclude over keyof T.",
    },
    {
      label: "MDN: Object.freeze()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze",
      kind: "docs",
      backs:
        "Explains that freezing is shallow, that writes to a frozen object throw a TypeError in strict mode, and shows a deep freeze written by recursion.",
    },
  ],
  "ts-mapped-conditional": [
    {
      label: "TypeScript Handbook: Mapped Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/mapped-types.html",
      kind: "docs",
      backs:
        "Mapped types over keyof, the readonly and ? modifiers removed or added with - and +, key remapping with an as clause, and filtering keys by producing never.",
    },
    {
      label: "TypeScript Handbook: Conditional Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/conditional-types.html",
      kind: "docs",
      backs:
        "The T extends U ? X : Y syntax, inferring parts of a type with infer, and distribution over unions, switched off by wrapping each side of extends in square brackets.",
    },
    {
      label: "TypeScript Handbook: Utility Types",
      url: "https://www.typescriptlang.org/docs/handbook/utility-types.html",
      kind: "docs",
      backs:
        "What the built-in Partial, Required, Readonly, Pick, Record, Exclude, Extract, Omit, Parameters, ReturnType and Awaited produce, with examples of each.",
    },
    {
      label: "TypeScript 2.8 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-8.html",
      kind: "docs",
      backs:
        "Introduced conditional types, distributive conditional types, type inference with infer, the predefined Exclude, Extract and ReturnType, and the + and - mapped type modifiers.",
    },
    {
      label: "TypeScript 4.1 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-1.html",
      kind: "docs",
      backs:
        "Key remapping in mapped types with as, combined with template literal types and Capitalize to rename keys, and never to filter keys out.",
    },
    {
      label: "MDN: await operator",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await",
      kind: "docs",
      backs:
        "await waits for a promise or a thenable object by calling its then method, and gives back a value that is not a thenable as it is.",
    },
  ],
  "ts-modules-declarations": [
    {
      label: "TypeScript Handbook: Modules Reference",
      url: "https://www.typescriptlang.org/docs/handbook/modules/reference.html",
      kind: "docs",
      backs:
        "The module and moduleResolution options, format detection from extensions and the package.json type field, required extensions for relative ES imports under nodenext, and .js to .ts substitution.",
    },
    {
      label: "TSConfig Reference: verbatimModuleSyntax",
      url: "https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax",
      kind: "docs",
      backs:
        "Imports and exports without a type modifier are kept and those with it are dropped; import { type A } becomes import {} while import type is removed; the option replaces importsNotUsedAsValues and preserveValueImports.",
    },
    {
      label: "TSConfig Reference: esModuleInterop",
      url: "https://www.typescriptlang.org/tsconfig/#esModuleInterop",
      kind: "docs",
      backs:
        "Explains why namespace imports of CommonJS modules break the ES module spec, the __importDefault and __importStar helpers it emits, and that allowSyntheticDefaultImports affects only type checking.",
    },
    {
      label: "TypeScript Handbook: Declaration Merging",
      url: "https://www.typescriptlang.org/docs/handbook/declaration-merging.html",
      kind: "docs",
      backs:
        "Interface and namespace merging, merging a namespace with a function or class to add properties, module augmentation with declare module, and global augmentation with declare global.",
    },
    {
      label: "TypeScript Handbook: Triple-Slash Directives",
      url: "https://www.typescriptlang.org/docs/handbook/triple-slash-directives.html",
      kind: "docs",
      backs:
        "The reference path, reference types and reference lib directives, and that they are only valid at the top of a file before any statement.",
    },
    {
      label: "TSConfig Reference: declaration",
      url: "https://www.typescriptlang.org/tsconfig/#declaration",
      kind: "docs",
      backs:
        "Generating .d.ts files for every TypeScript or JavaScript file, alongside the related emitDeclarationOnly, declarationMap and isolatedDeclarations options on the same reference page.",
    },
  ],
  "ts-tsconfig-real-projects": [
    {
      label: "TSConfig Reference",
      url: "https://www.typescriptlang.org/tsconfig/",
      kind: "docs",
      backs:
        "Documents every option discussed: files, include, exclude and their defaults, types, target, lib, rootDir, outDir, paths, baseUrl, skipLibCheck, isolatedModules and the extra checks.",
    },
    {
      label: "TypeScript Handbook: Project References",
      url: "https://www.typescriptlang.org/docs/handbook/project-references.html",
      kind: "docs",
      backs:
        "Explains references, what composite requires (declarations, every file listed by include or files), build mode with tsc -b, and up-to-date checks.",
    },
    {
      label: "TypeScript Modules Reference: module resolution and paths",
      url: "https://www.typescriptlang.org/docs/handbook/modules/reference.html",
      kind: "docs",
      backs:
        "Describes how paths and baseUrl take part in module resolution, that paths does not change emitted import specifiers, and support for package.json imports.",
    },
    {
      label: "Node.js documentation: Packages, subpath imports",
      url: "https://nodejs.org/api/packages.html#subpath-imports",
      kind: "docs",
      backs:
        'Defines the package.json "imports" field: private mappings whose keys start with #, resolved by Node at runtime for imports inside the package.',
    },
    {
      label: "Vite guide: Features, TypeScript",
      url: "https://vite.dev/guide/features.html#typescript",
      kind: "docs",
      backs:
        "States that Vite only transpiles TypeScript without type-checking, recommends isolatedModules, discusses useDefineForClassFields, and documents the vite/client types.",
    },
  ],
  "ts-third-party-types": [
    {
      label: "TypeScript Handbook: Modules reference",
      url: "https://www.typescriptlang.org/docs/handbook/modules/reference.html",
      kind: "docs",
      backs:
        "How each moduleResolution mode reads package.json: exports conditions and their order, the types condition, declaration files beside JavaScript targets, and node_modules/@types lookup.",
    },
    {
      label: "TSConfig Reference",
      url: "https://www.typescriptlang.org/tsconfig/",
      kind: "docs",
      backs:
        "The options used here: types, typeRoots, allowJs, checkJs, declaration, emitDeclarationOnly, customConditions, skipLibCheck and moduleResolution.",
    },
    {
      label: "TypeScript Handbook: Publishing declaration files",
      url: "https://www.typescriptlang.org/docs/handbook/declaration-files/publishing.html",
      kind: "docs",
      backs:
        "Bundling declarations with a package through the types (or typings) field, publishing to @types via DefinitelyTyped, and listing @types packages your declarations need as dependencies.",
    },
    {
      label: "TypeScript Handbook: JSDoc Reference",
      url: "https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html",
      kind: "docs",
      backs:
        "The JSDoc tags TypeScript understands in JavaScript files, including @param, @returns, @type, @typedef with @property, and @import.",
    },
    {
      label: "Node.js documentation: Packages",
      url: "https://nodejs.org/api/packages.html",
      kind: "docs",
      backs:
        "The exports field, subpath patterns, and conditional exports matched in object order, with guidance that the types condition should come first.",
    },
    {
      label: "DefinitelyTyped repository README",
      url: "https://github.com/DefinitelyTyped/DefinitelyTyped",
      kind: "docs",
      backs:
        "How @types packages are written, tested and published from the repository, and that their major.minor version tracks the library version they describe.",
    },
  ],
  "ts-async-typing": [
    {
      label: "TypeScript 4.5 release notes: the Awaited type",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html",
      kind: "docs",
      backs:
        "Introduces Awaited, which models what await does to nested promises and thenables, and its use in the typings of Promise.all and related methods.",
    },
    {
      label: "TSConfig reference: useUnknownInCatchVariables",
      url: "https://www.typescriptlang.org/tsconfig/#useUnknownInCatchVariables",
      kind: "docs",
      backs:
        "Explains that this flag, part of strict, types catch clause variables as unknown instead of any, so they must be narrowed before use.",
    },
    {
      label: "typescript-eslint: no-floating-promises",
      url: "https://typescript-eslint.io/rules/no-floating-promises/",
      kind: "docs",
      backs:
        "Defines floating promises, the type information the rule needs, and the accepted ways to handle one: await, return, catch, or the void operator.",
    },
    {
      label: "typescript-eslint: no-misused-promises",
      url: "https://typescript-eslint.io/rules/no-misused-promises/",
      kind: "docs",
      backs:
        "Reports promises used in conditions and async functions passed where a callback returning void is expected, such as forEach and event handlers.",
    },
    {
      label: "MDN: AbortSignal",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal",
      kind: "docs",
      backs:
        "Documents aborted, reason and throwIfAborted, and the static AbortSignal.timeout() and AbortSignal.any() methods, including the AbortError and TimeoutError names.",
    },
    {
      label: "MDN: Promise.allSettled()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled",
      kind: "docs",
      backs:
        "Describes the result objects, each with a status of fulfilled or rejected and a value or reason, returned in input order once every promise settles.",
    },
  ],
  "ts-testing-typed-code": [
    {
      label: "Vitest guide: Testing Types",
      url: "https://vitest.dev/guide/testing-types",
      kind: "docs",
      backs:
        "Explains expectTypeOf and assertType, that type tests in *.test-d.ts files are checked by tsc in typecheck mode, and the use of @ts-expect-error for negative tests.",
    },
    {
      label: "Vitest API reference: vi",
      url: "https://vitest.dev/api/vi",
      kind: "docs",
      backs:
        "Documents vi.fn, vi.mock with a dynamic import for a typed factory and importOriginal, and vi.mocked as a type helper that returns the object it was given.",
    },
    {
      label: "Vite guide: Features, TypeScript",
      url: "https://vite.dev/guide/features#typescript",
      kind: "docs",
      backs:
        "States that Vite only transpiles .ts files and does not type-check them, suggests running tsc --noEmit separately, and explains isolatedModules for per-file transpiling.",
    },
    {
      label: "Jest docs: Getting Started, using TypeScript",
      url: "https://jestjs.io/docs/getting-started#using-typescript",
      kind: "docs",
      backs:
        "Shows TypeScript support through Babel, notes that Jest does not type-check tests as they run, and points to ts-jest or a separate tsc run for type checking.",
    },
    {
      label: "TypeScript 3.9 release notes: // @ts-expect-error comments",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html",
      kind: "docs",
      backs:
        "Introduces // @ts-expect-error, which suppresses an error on the next line and reports an unused directive when there is none, and compares it with // @ts-ignore.",
    },
    {
      label: "expect-type on GitHub (mmkal/expect-type)",
      url: "https://github.com/mmkal/expect-type",
      kind: "code",
      backs:
        "The library behind Vitest's expectTypeOf: documents toEqualTypeOf, toExtend, toMatchObjectType, toBeCallableWith and the deprecation of toMatchTypeOf.",
    },
  ],
  "ts-conditional-recursive-types": [
    {
      label: "TypeScript Handbook: Conditional Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/conditional-types.html",
      kind: "docs",
      backs:
        "The T extends U ? X : Y form, inferring parts of a matched type with infer, and how conditional types distribute over union members.",
    },
    {
      label: "TypeScript Handbook: Template Literal Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html",
      kind: "docs",
      backs:
        "Template literal types built from string literal unions, their use in key remapping, and the intrinsic string types such as Capitalize.",
    },
    {
      label: "TypeScript 3.7 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-7.html",
      kind: "docs",
      backs:
        "More recursive type aliases: an alias may refer to itself inside array types, tuple types and object types, with a recursive JSON value type as the example.",
    },
    {
      label: "TypeScript 4.1 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-1.html",
      kind: "docs",
      backs:
        "Introduced template literal types, inference from template literal patterns with infer, and recursive conditional types.",
    },
    {
      label: "TypeScript 4.5 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html",
      kind: "docs",
      backs:
        "Tail-recursion elimination on conditional types: a branch that is just another conditional type instantiation is evaluated without deeper nesting.",
    },
    {
      label: "TypeScript 4.7 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html",
      kind: "docs",
      backs:
        "extends constraints on infer type variables, so a pattern matches only when the captured type satisfies the constraint.",
    },
  ],
  "ts-advanced-generics": [
    {
      label: "TypeScript 4.7 release notes: optional variance annotations",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-7.html",
      kind: "docs",
      backs:
        "The in and out modifiers on type parameters, what covariance and contravariance mean for them, that annotations are checked, and that they are for specific cases rather than everyday use.",
    },
    {
      label: "TypeScript 3.4 release notes: higher order type inference from generic functions",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html",
      kind: "docs",
      backs:
        "Passing generic functions to a generic function such as pipe or compose keeps the result generic instead of inferring unknown, and the conditions under which this applies.",
    },
    {
      label: "TypeScript 2.6 release notes: strict function types",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-6.html",
      kind: "docs",
      backs:
        "strictFunctionTypes checks parameters contravariantly, while parameters of method and constructor declarations stay bivariant.",
    },
    {
      label: "TypeScript Handbook: More on Functions",
      url: "https://www.typescriptlang.org/docs/handbook/2/functions.html",
      kind: "docs",
      backs:
        "Overload signatures and the implementation signature, preferring union parameters to overloads where possible, and inference of type arguments in generic calls.",
    },
    {
      label: "TypeScript Handbook: Generics",
      url: "https://www.typescriptlang.org/docs/handbook/2/generics.html",
      kind: "docs",
      backs: "Generic constraints with extends and using one type parameter in the constraint of another.",
    },
    {
      label: "TypeScript wiki: Performance",
      url: "https://github.com/microsoft/TypeScript/wiki/Performance",
      kind: "docs",
      backs:
        "Measuring type-check cost with --extendedDiagnostics and traces, and writing types that are cheaper to check, such as named interfaces and explicit return types.",
    },
  ],
  "ts-type-level-programming": [
    {
      label: "TypeScript Handbook: Template Literal Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html",
      kind: "docs",
      backs:
        "Template literal types built from unions, and inference with infer inside a template, shown on an event-name example that derives listener names and payload types from an object type.",
    },
    {
      label: "TypeScript Handbook: Conditional Types",
      url: "https://www.typescriptlang.org/docs/handbook/2/conditional-types.html",
      kind: "docs",
      backs:
        "Conditional types as if/else over types, infer for pulling parts out of a type, and distribution over unions, switched off by wrapping both sides of extends in brackets.",
    },
    {
      label: "TypeScript 4.6 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html",
      kind: "docs",
      backs:
        "Control-flow analysis for dependent parameters: a rest parameter typed as a union of tuples lets a check on one parameter narrow the type of another.",
    },
    {
      label: "TypeScript 4.5 release notes",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-5.html",
      kind: "docs",
      backs:
        "Tail-recursion elimination on conditional types, which lets accumulator-style recursive types such as BuildTuple run to much greater depth.",
    },
    {
      label: "type-challenges repository",
      url: "https://github.com/type-challenges/type-challenges",
      kind: "code",
      backs:
        "The type challenges collection, whose test cases are written as tuples of Expect<Equal<...>> checks, with @ts-expect-error marking inputs that must be rejected.",
    },
  ],
  "ts-structural-vs-nominal": [
    {
      label: "TypeScript Handbook: Type Compatibility",
      url: "https://www.typescriptlang.org/docs/handbook/type-compatibility.html",
      kind: "docs",
      backs:
        "TypeScript compares types structurally; private and protected class members must come from the same class to be compatible; enum values from different enum types are incompatible while numbers fit numeric enums.",
    },
    {
      label: "TypeScript Handbook: Symbols (unique symbol)",
      url: "https://www.typescriptlang.org/docs/handbook/symbols.html",
      kind: "docs",
      backs:
        "unique symbol is a subtype of symbol allowed on const declarations, and each reference to a unique symbol has its own identity, so two of them are not interchangeable.",
    },
    {
      label: "TypeScript Handbook: Classes",
      url: "https://www.typescriptlang.org/docs/handbook/2/classes.html",
      kind: "docs",
      backs:
        "TypeScript private is checked at compile time only and can be reached with bracket access, while JavaScript #private fields stay private at run time.",
    },
    {
      label: "MDN: Private properties",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_properties",
      kind: "docs",
      backs:
        "Private fields exist only on objects the class constructed, and the #field in obj check tells real instances from look-alikes without throwing.",
    },
    {
      label: "TypeScript Handbook: Narrowing (type predicates)",
      url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
      kind: "docs",
      backs:
        "A function returning a type predicate such as s is Email narrows its argument in the branch where it returned true.",
    },
    {
      label: "Zod documentation: branded types",
      url: "https://zod.dev/api",
      kind: "docs",
      backs:
        "A schema's .brand() attaches a brand to the inferred output type only; parse returns the same run-time value, and the brand is a static construct.",
    },
  ],
  "ts-decorators": [
    {
      label: "TypeScript 5.0 release notes: Decorators",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html",
      kind: "docs",
      backs:
        "TypeScript 5.0 supports the standard decorators proposal: the (value, context) signature, typing decorators with ClassMethodDecoratorContext, and how they differ from experimentalDecorators.",
    },
    {
      label: "TypeScript 5.2 release notes: Decorator Metadata",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-2.html",
      kind: "docs",
      backs:
        "Decorator metadata: the context.metadata object, its attachment as Symbol.metadata on the class, and the need for a Symbol.metadata polyfill where the runtime lacks it.",
    },
    {
      label: "TypeScript Handbook: Decorators (experimentalDecorators)",
      url: "https://www.typescriptlang.org/docs/handbook/decorators.html",
      kind: "docs",
      backs:
        "The legacy decorator signatures, parameter decorators, evaluation top-down and application bottom-up, and emitDecoratorMetadata with reflect-metadata.",
    },
    {
      label: "TC39 proposal: Decorators",
      url: "https://github.com/tc39/proposal-decorators",
      kind: "spec",
      backs:
        "The standard decorator design: the context object (kind, name, static, private, access, addInitializer), field initializers, and the accessor keyword.",
    },
    {
      label: "TC39 proposal: Decorator Metadata",
      url: "https://github.com/tc39/proposal-decorator-metadata",
      kind: "spec",
      backs:
        "A metadata object shared by a class's decorators, exposed as Symbol.metadata, with a subclass's object inheriting from its parent's through the prototype chain.",
    },
  ],
  "ts-migrating-js": [
    {
      label: "TypeScript Handbook: Migrating from JavaScript",
      url: "https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html",
      kind: "docs",
      backs:
        "Mixing JavaScript and TypeScript with allowJs, setting outDir so output does not overwrite sources, and tightening checks such as noImplicitAny and strictNullChecks gradually.",
    },
    {
      label: "TypeScript Handbook: Type Checking JavaScript Files",
      url: "https://www.typescriptlang.org/docs/handbook/type-checking-javascript-files.html",
      kind: "docs",
      backs:
        "How the checker reads .js files differently: constructor functions treated as classes, functions that use arguments treated as variadic, and properties inferred from assignments.",
    },
    {
      label: "TypeScript Handbook: JS Projects Utilizing TypeScript",
      url: "https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html",
      kind: "docs",
      backs:
        "Checking JavaScript with checkJs or a per-file // @ts-check comment, and turning it off for one file with // @ts-nocheck.",
    },
    {
      label: "TSConfig Reference",
      url: "https://www.typescriptlang.org/tsconfig/",
      kind: "docs",
      backs:
        "The options used here: allowJs, checkJs, outDir, noEmit, strict and the flags it enables, extends, include, exclude and erasableSyntaxOnly.",
    },
    {
      label: "TypeScript 3.9 release notes: // @ts-expect-error comments",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-9.html",
      kind: "docs",
      backs:
        "The @ts-expect-error comment, which suppresses an error like @ts-ignore but is itself reported when no error follows it, and when to prefer it.",
    },
    {
      label: "ts-migrate (Airbnb) source repository",
      url: "https://github.com/airbnb/ts-migrate",
      kind: "code",
      backs:
        "A codemod tool that converts a JavaScript project to TypeScript that compiles, by renaming files and adding types, any, and suppression comments through plugins.",
    },
  ],
  "ts-monorepo-setups": [
    {
      label: "TypeScript Handbook: Project References",
      url: "https://www.typescriptlang.org/docs/handbook/project-references.html",
      kind: "docs",
      backs:
        "references and composite across projects, consuming a referenced project through its declaration files, build mode (tsc -b) with its up-to-date checks, and the ban on circular references.",
    },
    {
      label: "TSConfig reference: customConditions",
      url: "https://www.typescriptlang.org/tsconfig/#customConditions",
      kind: "docs",
      backs:
        "customConditions adds extra condition names that the compiler matches when it reads a package's exports or imports field, under node16, nodenext or bundler resolution.",
    },
    {
      label: "Node.js documentation: Modules, Packages",
      url: "https://nodejs.org/api/packages.html",
      kind: "docs",
      backs:
        "The exports field and conditional exports matched in key order, the default condition, and user-defined conditions enabled with the --conditions flag.",
    },
    {
      label: "pnpm documentation: Workspace",
      url: "https://pnpm.io/workspaces",
      kind: "docs",
      backs:
        "pnpm-workspace.yaml, the workspace: protocol, and how workspace:*, workspace:^ and workspace:~ ranges are replaced with real versions when a package is packed or published.",
    },
    {
      label: "npm documentation: Workspaces",
      url: "https://docs.npmjs.com/cli/v11/using-npm/workspaces",
      kind: "docs",
      backs:
        "The workspaces field in the root package.json, linking each workspace into node_modules by package name on install, and running scripts in workspaces.",
    },
  ],
  "ts-compiler-api": [
    {
      label: "TypeScript wiki: Using the Compiler API",
      url: "https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API",
      kind: "docs",
      backs:
        "Building a Program with createProgram, reading diagnostics, parsing with createSourceFile, walking nodes with forEachChild, and querying types and symbols through the TypeChecker.",
    },
    {
      label: "TypeScript wiki: Writing a Language Service Plugin",
      url: "https://github.com/microsoft/TypeScript/wiki/Writing-a-Language-Service-Plugin",
      kind: "docs",
      backs:
        "Plugins listed in compilerOptions.plugins decorate the language service used by editors, and are not run by tsc on the command line.",
    },
    {
      label: "typescript-eslint: Custom Rules (typed rules)",
      url: "https://typescript-eslint.io/developers/custom-rules",
      kind: "docs",
      backs:
        "Type-aware rules get parser services with the TypeScript program and the ESTree-to-TypeScript node maps, and use the type checker to inspect node types.",
    },
    {
      label: "ts-morph documentation",
      url: "https://ts-morph.com/",
      kind: "docs",
      backs:
        "ts-morph wraps the TypeScript compiler API for navigating and changing code, including renaming through the language service and saving changed files.",
    },
    {
      label: "A 10x Faster TypeScript (TypeScript blog)",
      url: "https://devblogs.microsoft.com/typescript/typescript-native-port/",
      kind: "article",
      backs:
        "The TypeScript team's announcement that the compiler and language service are being ported to native code written in Go, for large speed-ups.",
    },
  ],
  "ts-fullstack-type-safety": [
    {
      label: "MDN: JSON.stringify()",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify",
      kind: "docs",
      backs:
        "Documents that toJSON is called (how a Date becomes a string), that undefined and functions are dropped from objects, and that a BigInt value throws a TypeError.",
    },
    {
      label: "RFC 9457: Problem Details for HTTP APIs",
      url: "https://www.rfc-editor.org/rfc/rfc9457",
      kind: "spec",
      backs:
        "Defines a standard JSON error body (type, title, status, detail, instance, plus extension members) for HTTP APIs, served as application/problem+json.",
    },
    {
      label: "tRPC documentation: Data transformers",
      url: "https://trpc.io/docs/server/data-transformers",
      kind: "docs",
      backs:
        "Shows configuring a transformer such as superjson on the server and the client link so values like Date survive the JSON round trip.",
    },
    {
      label: "OpenAPI TypeScript (openapi-typescript and openapi-fetch)",
      url: "https://openapi-ts.dev/",
      kind: "docs",
      backs:
        "Describes generating TypeScript types (paths, components) from an OpenAPI document and calling the API through openapi-fetch's typed GET/POST client.",
    },
    {
      label: "Kysely documentation: Getting started",
      url: "https://kysely.dev/docs/getting-started",
      kind: "docs",
      backs:
        "Shows the Database interface with one entry per table, Generated and ColumnType column helpers, and query results typed from the selected columns.",
    },
    {
      label: "Zod documentation: Codecs",
      url: "https://zod.dev/codecs",
      kind: "docs",
      backs:
        "Describes z.codec with decode and encode functions, and z.decode / z.encode for converting between a wire format such as an ISO string and a Date.",
    },
  ],
  "ts-build-performance": [
    {
      label: "TypeScript wiki: Performance",
      url: "https://github.com/microsoft/TypeScript/wiki/Performance",
      kind: "docs",
      backs:
        "Advice to prefer interfaces over intersections, annotate return types, use incremental builds and skipLibCheck, and investigate with --extendedDiagnostics and --generateTrace.",
    },
    {
      label: "TypeScript wiki: Performance Tracing",
      url: "https://github.com/microsoft/TypeScript/wiki/Performance-Tracing",
      kind: "docs",
      backs:
        "How to produce trace.json and types.json with --generateTrace, open them in a trace viewer, and read checker events to find slow types.",
    },
    {
      label: "microsoft/typescript-analyze-trace",
      url: "https://github.com/microsoft/typescript-analyze-trace",
      kind: "code",
      backs:
        "The @typescript/analyze-trace tool: reports hot spots and duplicate packages from a --generateTrace directory, with thresholds set by --forceMillis and --skipMillis.",
    },
    {
      label: "TSConfig Reference: incremental and tsBuildInfoFile",
      url: "https://www.typescriptlang.org/tsconfig/#incremental",
      kind: "docs",
      backs:
        "Documents incremental, tsBuildInfoFile, assumeChangesOnlyAffectDirectDependencies, isolatedDeclarations and the other options this chapter sets.",
    },
    {
      label: "TypeScript 5.5 release notes: isolated declarations",
      url: "https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html",
      kind: "docs",
      backs:
        "Introduces isolatedDeclarations: exported declarations must have types readable from the file alone, so tools other than tsc can generate declaration files.",
    },
    {
      label: "microsoft/typescript-go repository",
      url: "https://github.com/microsoft/typescript-go",
      kind: "code",
      backs:
        "Source of the native port of the TypeScript compiler and language service to Go, the code behind @typescript/native-preview and TypeScript 7.",
    },
  ],
};
