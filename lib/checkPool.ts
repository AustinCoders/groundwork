import type { CheckQuestion } from "@/content/quiz-types";
import { designPoolChapterIds, loadDesignPool } from "@/lib/designPool";
import { loadPool, poolChapterIds } from "@/lib/quizPool";
import { loadTopicPool, topicPoolChapterIds } from "@/lib/topicPool";

export function checkChapterIds(): string[] {
  return [...poolChapterIds(), ...designPoolChapterIds(), ...topicPoolChapterIds()];
}

export async function loadCheckQuestions(chapterId: string): Promise<CheckQuestion[] | null> {
  const dsa = await loadPool(chapterId);
  if (dsa) return dsa.questions;
  const design = await loadDesignPool(chapterId);
  if (design) return design.questions;
  const topic = await loadTopicPool(chapterId);
  return topic ? topic.questions : null;
}
