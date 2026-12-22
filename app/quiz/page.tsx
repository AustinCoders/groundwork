import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { gitQuiz } from "@/content/quizzes/git";
import { javascriptQuiz } from "@/content/quizzes/javascript";
import { reactQuiz } from "@/content/quizzes/react";
import { systemDesignQuiz } from "@/content/quizzes/system-design";
import { pageMetadata } from "@/lib/metadata";
import { QuizView } from "./QuizView";

export const metadata: Metadata = pageMetadata({
  title: "JavaScript, React, System Design and Git quizzes",
  description:
    "Timed interview quizzes with an explanation for every answer: closures, the event loop, hooks, caching, sharding, consistency, rebase, reset and more.",
  path: "/quiz",
});

export default function QuizPage() {
  return (
    <PageFrame title="Quiz" mark="✓" accent="green" layout="reader" skipLabel="Skip to the quiz">
      <QuizView banks={[javascriptQuiz, reactQuiz, systemDesignQuiz, gitQuiz]} />
    </PageFrame>
  );
}
