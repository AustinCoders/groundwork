export type QuizLevel = "beginner" | "intermediate" | "advanced";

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
  id: "javascript" | "react";
  name: string;
  blurb: string;
  items: QuizItem[];
}
