import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { builtInDeckMeta } from "@/lib/flashcards/builtIn";
import { pageMetadata } from "@/lib/metadata";
import { FlashcardsView } from "./FlashcardsView";

export const metadata: Metadata = pageMetadata({
  title: "Flashcards with spaced repetition",
  description:
    "Spaced-repetition flashcards for JavaScript, React, System Design, Git and interview answers, plus decks you write yourself. Review what is due and the rest waits.",
  path: "/flashcards",
});

export default function FlashcardsPage() {
  return (
    <PageFrame title="Flashcards" mark="▤" accent="purple" layout="reader" skipLabel="Skip to the flashcards">
      <FlashcardsView decks={builtInDeckMeta()} />
    </PageFrame>
  );
}
