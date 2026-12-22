import type { NotesFile } from "./types";
import { tsTsconfigRealProjects } from "./typescript/ts-tsconfig-real-projects";
import { tsModulesDeclarations } from "./typescript/ts-modules-declarations";
import { tsMappedConditional } from "./typescript/ts-mapped-conditional";
import { tsUtilityTypes } from "./typescript/ts-utility-types";
import { tsGenerics } from "./typescript/ts-generics";
import { tsRuntimeValidation } from "./typescript/ts-runtime-validation";
import { tsStructuralTyping } from "./typescript/ts-structural-typing";
import { tsNarrowing } from "./typescript/ts-narrowing";
import { tsDomJson } from "./typescript/ts-dom-json";
import { tsClasses } from "./typescript/ts-classes";
import { tsEnumsLiterals } from "./typescript/ts-enums-literals";
import { tsUnionIntersection } from "./typescript/ts-union-intersection";
import { tsInterfacesAliases } from "./typescript/ts-interfaces-aliases";
import { tsFunctions } from "./typescript/ts-functions";
import { tsSetupCompiler } from "./typescript/ts-setup-compiler";
import { tsBasicTypes } from "./typescript/ts-basic-types";

export const typescriptNotes: NotesFile = {
  meta: {
    title: "TypeScript — the whole map",
    subtitle: "29 sections across three levels. The shelf is up — the notes aren't written yet.",
    lead: "Pick a level and you'll get these sections in the order that makes sense. Each one opens here the moment it's written; until then it just says so.",
    author: "Akshat",
    updated: "August 2026",
  },

  hero: { figure: "" },

  chapters: [
    tsSetupCompiler,
    tsBasicTypes,
    tsFunctions,
    tsInterfacesAliases,
    tsUnionIntersection,
    tsEnumsLiterals,
    tsClasses,
    tsDomJson,

    tsStructuralTyping,
    tsNarrowing,
    tsRuntimeValidation,
    tsGenerics,
    tsUtilityTypes,
    tsMappedConditional,
    tsModulesDeclarations,
    tsTsconfigRealProjects,
    {
      id: "ts-third-party-types",
      num: "I9",
      title: "Working with third-party types",
      short: "Third-party types",
      levels: ["intermediate"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-async-typing",
      num: "I10",
      title: "Typing async code",
      short: "Typing async code",
      levels: ["intermediate"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-testing-typed-code",
      num: "I11",
      title: "Testing typed code",
      short: "Testing typed code",
      levels: ["intermediate"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },

    {
      id: "ts-advanced-generics",
      num: "A1",
      title: "Advanced generics",
      short: "Advanced generics",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-conditional-recursive-types",
      num: "A2",
      title: "Conditional & recursive types",
      short: "Conditional & recursive types",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-type-level-programming",
      num: "A3",
      title: "Type-level programming",
      short: "Type-level programming",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-decorators",
      num: "A4",
      title: "Decorators & metadata",
      short: "Decorators & metadata",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-structural-vs-nominal",
      num: "A5",
      title: "Structural vs nominal typing tradeoffs",
      short: "Structural vs nominal",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-build-performance",
      num: "A6",
      title: "Type-checking performance",
      short: "Type-check performance",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-monorepo-setups",
      num: "A7",
      title: "Monorepo & multi-package setups",
      short: "Monorepo setups",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-migrating-js",
      num: "A8",
      title: "Migrating a JS codebase to TypeScript",
      short: "Migrating from JS",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-compiler-api",
      num: "A9",
      title: "The TypeScript compiler API",
      short: "Compiler API",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
    {
      id: "ts-fullstack-type-safety",
      num: "A10",
      title: "End-to-end type safety",
      short: "End-to-end type safety",
      levels: ["advanced"],
      practice: [],
      ready: false,
      subtitle: "",
      body: "",
    },
  ],
};
