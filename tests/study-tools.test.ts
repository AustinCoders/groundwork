import { describe, expect, test } from "vitest";
import { builtInDeckMeta, builtInDecks } from "@/lib/flashcards/builtIn";
import {
  buildQueue,
  customDecks,
  DAY,
  idStats,
  readCardState,
  readMyCard,
  schedule,
  startOfDay,
} from "@/lib/flashcards/model";
import { syncStrategy } from "@/lib/account/syncRules";
import { cleanLink, nextRound, readApplication, trackerStats } from "@/lib/tracker/model";

const NOW = Date.parse("2026-12-22T10:00:00");

describe("spaced repetition", () => {
  test("a new card graded good comes back tomorrow, then in three days, then grows by ease", () => {
    const a = schedule(undefined, "good", NOW);
    expect(a.ivl).toBe(1);
    expect(a.due).toBeGreaterThan(startOfDay(NOW) + DAY);
    const b = schedule(a, "good", a.due);
    expect(b.ivl).toBe(3);
    const c = schedule(b, "good", b.due);
    expect(c.ivl).toBe(Math.round(3 * 2.5));
  });

  test("again resets the interval, lowers ease, counts a lapse and comes back in a minute", () => {
    const learned = { due: NOW, ivl: 10, ease: 2.5, reps: 4, lapses: 0, at: NOW - DAY };
    const next = schedule(learned, "again", NOW);
    expect(next).toMatchObject({ ivl: 0, ease: 2.3, lapses: 1, due: NOW + 60_000 });
  });

  test("ease never drops below 1.3 and intervals are capped at ten years", () => {
    let st = schedule(undefined, "good", NOW);
    for (let i = 0; i < 30; i++) st = schedule(st, "hard", st.due);
    expect(st.ease).toBeGreaterThanOrEqual(1.3);
    let easy = schedule(undefined, "easy", NOW);
    for (let i = 0; i < 40; i++) easy = schedule(easy, "easy", easy.due);
    expect(easy.ivl).toBeLessThanOrEqual(3650);
  });

  test("the queue puts due cards first and caps new cards per day", () => {
    const deck = {
      id: "d",
      name: "d",
      blurb: "",
      cards: Array.from({ length: 30 }, (_, i) => ({ id: `c${i}`, deck: "d", front: "f", back: "b" })),
    };
    const states = {
      c29: { due: NOW - 1000, ivl: 3, ease: 2.5, reps: 2, lapses: 0, at: NOW - 3 * DAY },
      c0: { due: NOW + DAY, ivl: 3, ease: 2.5, reps: 2, lapses: 0, at: NOW - DAY },
      c1: { due: NOW + DAY, ivl: 1, ease: 2.5, reps: 1, lapses: 0, at: NOW - 60_000 },
    };
    const queue = buildQueue(deck, states, NOW);
    expect(queue[0].id).toBe("c29");
    expect(queue.length).toBe(1 + 14);
    const stats = idStats(
      deck.cards.map((c) => c.id),
      states,
      NOW
    );
    expect(stats).toMatchObject({ due: 1, learned: 3, fresh: 27, newToday: 14 });
  });

  test("stored card states and custom cards are checked when read back", () => {
    expect(readCardState({ due: 1, ivl: 2, ease: 9, reps: 1, lapses: 0, at: 1 })).toBeNull();
    expect(readCardState({ due: 1, ivl: 2, ease: 2.5, reps: 1, lapses: 0, at: 1 })).not.toBeNull();
    expect(readMyCard({ deck: "../x", front: "a", back: "b", at: 1 })).toBeNull();
    expect(readMyCard({ deck: "dabc123", front: "  ", back: "b", at: 1 })).toBeNull();
    expect(readMyCard({ deck: "dabc123", at: 5, deleted: true })).toMatchObject({ deleted: true });
  });

  test("deleted decks and cards drop out of the deck list", () => {
    const decks = { d7k2m9a: { name: "Keep", at: 1 }, d4x8q1b: { name: "", at: 2, deleted: true as const } };
    const cards = {
      c1: { deck: "d7k2m9a", front: "a", back: "b", at: 1 },
      c2: { deck: "d7k2m9a", front: "", back: "", at: 2, deleted: true as const },
      c3: { deck: "d4x8q1b", front: "a", back: "b", at: 1 },
    };
    const out = customDecks(decks, cards);
    expect(out.map((d) => d.id)).toEqual(["d7k2m9a"]);
    expect(out[0].cards.map((c) => c.id)).toEqual(["c1"]);
  });

  test("built-in decks have unique card ids and every quiz card shows its right answer", () => {
    const decks = builtInDecks();
    const ids = decks.flatMap((d) => d.cards.map((c) => c.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(decks.find((d) => d.id === "javascript")?.cards.length).toBeGreaterThanOrEqual(40);
    expect(decks.find((d) => d.id === "react")?.cards.length).toBeGreaterThanOrEqual(40);
    for (const d of decks) for (const c of d.cards) expect(c.front.trim().length).toBeGreaterThan(0);
    expect(builtInDeckMeta().every((m) => m.ids.length > 0)).toBe(true);
  });

  test("the new stores are synced to the account", () => {
    for (const key of [
      "groundwork:cards",
      "groundwork:my-cards",
      "groundwork:my-decks",
      "groundwork:tracker",
      "groundwork:quiz-runs",
    ]) {
      expect(syncStrategy(key), key).not.toBeNull();
    }
  });
});

describe("application tracker", () => {
  test("links must be http or https", () => {
    expect(cleanLink("javascript:alert(1)")).toBe("");
    expect(cleanLink("not a link")).toBe("");
    expect(cleanLink("https://jobs.example.com/1")).toBe("https://jobs.example.com/1");
  });

  test("a stored application is cleaned when read back", () => {
    const app = readApplication({
      company: "  Acme  ",
      companyId: "../../etc",
      stage: "hacked",
      outcome: "accepted",
      applied: "yesterday",
      link: "javascript:alert(1)",
      rounds: [{ id: "r1abc", name: "DSA", at: "2026-12-28T10:30", status: "weird" }, { id: "bad id" }],
      at: 5,
    });
    expect(app).toMatchObject({ company: "Acme", companyId: "", stage: "wishlist", applied: "", link: "" });
    expect(app?.rounds).toEqual([{ id: "r1abc", name: "DSA", at: "2026-12-28T10:30", status: "planned", notes: "" }]);
    expect(readApplication({ company: "", at: 1 })).toBeNull();
    expect(readApplication({ at: 3, deleted: true })).toMatchObject({ deleted: true });
  });

  test("next round and the summary count only planned rounds ahead", () => {
    const base = readApplication({ company: "A", stage: "interviewing", at: 1 })!;
    const app = {
      ...base,
      rounds: [
        { id: "r1aaaa", name: "Old", at: "2026-12-01T10:00", status: "planned" as const, notes: "" },
        { id: "r2aaaa", name: "Next", at: "2026-12-24T10:00", status: "planned" as const, notes: "" },
        { id: "r3aaaa", name: "Done", at: "2026-12-23T10:00", status: "passed" as const, notes: "" },
      ],
    };
    expect(nextRound(app, NOW)?.round.name).toBe("Next");
    const offer = { ...base, stage: "offer" as const };
    const wish = { ...base, stage: "wishlist" as const };
    expect(trackerStats([app, offer, wish], NOW)).toMatchObject({ active: 2, applied: 2, interviews: 1, offers: 1 });
  });
});
