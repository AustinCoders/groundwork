import type { QuizBankId } from "@/content/quizzes/types";

export const QUIZ_BANKS: readonly { id: QuizBankId; label: string; prefix: string }[] = [
  { id: "javascript", label: "JavaScript", prefix: "js" },
  { id: "react", label: "React", prefix: "react" },
  { id: "system-design", label: "System Design", prefix: "sd" },
  { id: "git", label: "Git", prefix: "git" },
];

export const QUIZ_ITEM_ID = /^(js|react|sd|git)-\d{3}$/;

export function isQuizBankId(value: unknown): value is QuizBankId {
  return QUIZ_BANKS.some((b) => b.id === value);
}

export function bankOfItem(itemId: string): QuizBankId | null {
  const prefix = itemId.slice(0, itemId.lastIndexOf("-"));
  return QUIZ_BANKS.find((b) => b.prefix === prefix)?.id ?? null;
}

export function bankLabel(id: QuizBankId | "mixed"): string {
  return id === "mixed" ? "Mixed" : (QUIZ_BANKS.find((b) => b.id === id)?.label ?? id);
}
