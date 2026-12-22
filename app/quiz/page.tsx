import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { javascriptQuiz } from "@/content/quizzes/javascript";
import { reactQuiz } from "@/content/quizzes/react";
import { pageMetadata } from "@/lib/metadata";
import { QuizView } from "./QuizView";

export const metadata: Metadata = pageMetadata({
  title: "JavaScript and React quizzes",
  description:
    "Timed JavaScript and React quizzes with an explanation for every answer: closures, the event loop, this, hooks, effects, keys and rendering.",
  path: "/quiz",
});

export default function QuizPage() {
  return (
    <PageFrame title="Quiz" mark="✓" accent="green" layout="reader" skipLabel="Skip to the quiz">
      <QuizView banks={[javascriptQuiz, reactQuiz]} />
    </PageFrame>
  );
}
