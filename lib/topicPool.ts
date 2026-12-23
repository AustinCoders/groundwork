import type { DesignPool } from "@/content/quiz-types";

const pools = new Map<string, () => Promise<{ pool: DesignPool }>>([
  ["this-keyword", () => import("@/content/js/quiz/this-keyword")],
  ["setup-mental-model", () => import("@/content/js/quiz/setup-mental-model")],
  ["execution-context", () => import("@/content/js/quiz/execution-context")],
  ["var-let-const", () => import("@/content/js/quiz/var-let-const")],
  ["scope", () => import("@/content/js/quiz/scope")],
  ["single-thread", () => import("@/content/js/quiz/single-thread")],
  ["in-the-browser", () => import("@/content/js/quiz/in-the-browser")],
  ["types-values", () => import("@/content/js/quiz/types-values")],
  ["strings-numbers-math", () => import("@/content/js/quiz/strings-numbers-math")],
  ["operators-flow", () => import("@/content/js/quiz/operators-flow")],
  ["functions-basics", () => import("@/content/js/quiz/functions-basics")],
  ["closures", () => import("@/content/js/quiz/closures")],
  ["objects-arrays-basics", () => import("@/content/js/quiz/objects-arrays-basics")],
  ["dom-events", () => import("@/content/js/quiz/dom-events")],
  ["basic-async", () => import("@/content/js/quiz/basic-async")],
  ["errors-tools", () => import("@/content/js/quiz/errors-tools")],
  ["scope-functions", () => import("@/content/js/quiz/scope-functions")],
  ["guided-project-todo", () => import("@/content/js/quiz/guided-project-todo")],
  ["objects-deep", () => import("@/content/js/quiz/objects-deep")],
  ["prototypes-oop", () => import("@/content/js/quiz/prototypes-oop")],
  ["async-properly", () => import("@/content/js/quiz/async-properly")],
  ["ts-basic-types", () => import("@/content/typescript/quiz/ts-basic-types")],
  ["ts-setup-compiler", () => import("@/content/typescript/quiz/ts-setup-compiler")],
  ["ts-functions", () => import("@/content/typescript/quiz/ts-functions")],
  ["ts-interfaces-aliases", () => import("@/content/typescript/quiz/ts-interfaces-aliases")],
  ["ts-union-intersection", () => import("@/content/typescript/quiz/ts-union-intersection")],
  ["ts-enums-literals", () => import("@/content/typescript/quiz/ts-enums-literals")],
  ["ts-classes", () => import("@/content/typescript/quiz/ts-classes")],
  ["ts-dom-json", () => import("@/content/typescript/quiz/ts-dom-json")],
  ["ts-narrowing", () => import("@/content/typescript/quiz/ts-narrowing")],
  ["ts-structural-typing", () => import("@/content/typescript/quiz/ts-structural-typing")],
  ["ts-runtime-validation", () => import("@/content/typescript/quiz/ts-runtime-validation")],
  ["ts-generics", () => import("@/content/typescript/quiz/ts-generics")],
  ["ts-utility-types", () => import("@/content/typescript/quiz/ts-utility-types")],
  ["ts-mapped-conditional", () => import("@/content/typescript/quiz/ts-mapped-conditional")],
  ["ts-modules-declarations", () => import("@/content/typescript/quiz/ts-modules-declarations")],
  ["ts-tsconfig-real-projects", () => import("@/content/typescript/quiz/ts-tsconfig-real-projects")],
  ["ts-third-party-types", () => import("@/content/typescript/quiz/ts-third-party-types")],
  ["ts-async-typing", () => import("@/content/typescript/quiz/ts-async-typing")],
  ["ts-testing-typed-code", () => import("@/content/typescript/quiz/ts-testing-typed-code")],
  ["ts-conditional-recursive-types", () => import("@/content/typescript/quiz/ts-conditional-recursive-types")],
  ["ts-advanced-generics", () => import("@/content/typescript/quiz/ts-advanced-generics")],
  ["ts-type-level-programming", () => import("@/content/typescript/quiz/ts-type-level-programming")],
  ["ts-structural-vs-nominal", () => import("@/content/typescript/quiz/ts-structural-vs-nominal")],
  ["ts-decorators", () => import("@/content/typescript/quiz/ts-decorators")],
  ["ts-migrating-js", () => import("@/content/typescript/quiz/ts-migrating-js")],
  ["ts-monorepo-setups", () => import("@/content/typescript/quiz/ts-monorepo-setups")],
  ["ts-compiler-api", () => import("@/content/typescript/quiz/ts-compiler-api")],
  ["ts-fullstack-type-safety", () => import("@/content/typescript/quiz/ts-fullstack-type-safety")],
  ["ts-build-performance", () => import("@/content/typescript/quiz/ts-build-performance")],
  ["html-document-structure", () => import("@/content/html/quiz/html-document-structure")],
  ["html-semantic-elements", () => import("@/content/html/quiz/html-semantic-elements")],
  ["html-links-images-media", () => import("@/content/html/quiz/html-links-images-media")],
  ["html-forms-basics", () => import("@/content/html/quiz/html-forms-basics")],
  ["html-tables", () => import("@/content/html/quiz/html-tables")],
  ["html-attributes", () => import("@/content/html/quiz/html-attributes")],
]);

export function topicPoolChapterIds(): string[] {
  return [...pools.keys()];
}

export async function loadTopicPool(chapterId: string): Promise<DesignPool | null> {
  const load = pools.get(chapterId);
  return load ? (await load()).pool : null;
}
