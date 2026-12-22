import type { DesignPool } from "@/content/quiz-types";

const pools = new Map<string, () => Promise<{ pool: DesignPool }>>([
  ["this-keyword", () => import("@/content/js/quiz/this-keyword")],
]);

export function topicPoolChapterIds(): string[] {
  return [...pools.keys()];
}

export async function loadTopicPool(chapterId: string): Promise<DesignPool | null> {
  const load = pools.get(chapterId);
  return load ? (await load()).pool : null;
}
