export type QuizLevel = "beginner" | "intermediate" | "advanced";

export type QuizBankId = "javascript" | "react" | "system-design" | "git";

export interface QuizItem {
  id: string;
  topic: string;
  level: QuizLevel;
  prompt: string;
  code?: string;
  choices: string[];
  answer: number;
  why: string;
  logs?: true;
}

export interface QuizBank {
  id: QuizBankId;
  name: string;
  blurb: string;
  items: QuizItem[];
}
