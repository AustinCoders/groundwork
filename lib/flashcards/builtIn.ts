import { gitQuiz } from "@/content/quizzes/git";
import { javascriptQuiz } from "@/content/quizzes/javascript";
import { reactQuiz } from "@/content/quizzes/react";
import { systemDesignQuiz } from "@/content/quizzes/system-design";
import type { QuizBank } from "@/content/quizzes/types";
import { bankQuestions, PARTS } from "@/lib/interviewBook";
import type { Card, Deck } from "./model";

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function quizDeck(bank: QuizBank): Deck {
  return {
    id: bank.id,
    name: bank.name,
    blurb: bank.blurb,
    cards: bank.items.map((item): Card => ({
      id: item.id,
      deck: bank.id,
      front: item.prompt,
      code: item.code,
      back: item.choices[item.answer],
      extra: escape(item.why),
    })),
  };
}

function interviewDecks(): Deck[] {
  const all = bankQuestions().filter((q) => q.test || q.say);
  return PARTS.map((part) => ({
    id: `interview-${part.id}`,
    name: `Interview: ${part.title}`,
    blurb: part.blurb,
    cards: all
      .filter((q) => q.part === part.id)
      .map((q): Card => {
        const pieces = [
          q.test ? `<p><strong>What they are testing:</strong> ${q.test}</p>` : "",
          q.say ?? "",
          q.trap ? `<p><strong>Trap:</strong> ${q.trap}</p>` : "",
          q.fu.length
            ? `<p><strong>Follow-ups:</strong></p><ul>${q.fu
                .slice(0, 4)
                .map((f) => `<li>${f}</li>`)
                .join("")}</ul>`
            : "",
        ];
        return {
          id: `iv:${q.id}`,
          deck: `interview-${part.id}`,
          front: q.q.replace(/<[^>]+>/g, ""),
          back: `${q.roundCode} · ${q.roundTitle}`,
          extra: pieces.join(""),
        };
      }),
  })).filter((d) => d.cards.length > 0);
}

export function builtInDecks(): Deck[] {
  return [
    quizDeck(javascriptQuiz),
    quizDeck(reactQuiz),
    quizDeck(systemDesignQuiz),
    quizDeck(gitQuiz),
    ...interviewDecks(),
  ];
}

export interface DeckMeta {
  id: string;
  name: string;
  blurb: string;
  ids: string[];
}

export function builtInDeckMeta(): DeckMeta[] {
  return builtInDecks().map((d) => ({ id: d.id, name: d.name, blurb: d.blurb, ids: d.cards.map((c) => c.id) }));
}
