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
]);

export function topicPoolChapterIds(): string[] {
  return [...pools.keys()];
}

export async function loadTopicPool(chapterId: string): Promise<DesignPool | null> {
  const load = pools.get(chapterId);
  return load ? (await load()).pool : null;
}
