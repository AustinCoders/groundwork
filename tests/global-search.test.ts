import { describe, expect, it } from "vitest";
import { globalIndex } from "@/lib/globalIndex";
import { PER_KIND, readSearchEntries, scoreEntry, searchEntries, words, type SearchEntry } from "@/lib/globalSearch";

const index = globalIndex();

const entry = (k: SearchEntry["k"], t: string, m = ""): SearchEntry => ({ k, t, m, h: `/x/${encodeURIComponent(t)}` });

describe("the global search index", () => {
  it("covers chapters, problems, company questions and interview questions", () => {
    const kinds = new Set(index.map((e) => e.k));
    expect([...kinds].sort()).toEqual(["chapter", "company", "problem", "question"]);
    expect(index.filter((e) => e.k === "problem").length).toBeGreaterThan(900);
    expect(index.filter((e) => e.k === "chapter").length).toBeGreaterThan(200);
  });

  it("links only to pages on this site, once each, with plain-text titles", () => {
    const seen = new Set<string>();
    for (const e of index) {
      expect(e.h, e.t).toMatch(/^\/(?!\/)/);
      expect(seen.has(e.h), e.h).toBe(false);
      seen.add(e.h);
      expect(e.t, e.h).not.toMatch(/<[a-z/]/i);
      expect(e.t.trim().length, e.h).toBeGreaterThan(0);
    }
  });

  it("stays small enough to fetch on the first keystroke", () => {
    expect(JSON.stringify(index).length).toBeLessThan(300_000);
  });

  it("finds a well-known chapter, problem and company question", () => {
    const groups = searchEntries(index, "closure");
    expect(groups.find((g) => g.kind === "chapter")?.entries.length).toBeGreaterThan(0);
    const design = searchEntries(index, "leaderboard").find((g) => g.kind === "company");
    expect(design?.entries.some((e) => e.h.startsWith("/company-questions/"))).toBe(true);
    const about = searchEntries(index, "tell me about yourself").find((g) => g.kind === "question");
    expect(about?.entries[0].h).toMatch(/^\/interview\/[a-z0-9-]+#/);
  });
});

describe("searchEntries", () => {
  const entries = [
    entry("chapter", "Closures", "JavaScript · B13"),
    entry("chapter", "Scope and closures in loops", "JavaScript · I4"),
    entry("chapter", "Event loop", "JavaScript · I9"),
    entry("problem", "Counter with a closure", "Beginner · JavaScript"),
    entry("company", "Design a rate limiter", "Stripe · system design"),
  ];

  it("needs every word, in the title or the line under it", () => {
    expect(searchEntries(entries, "closure loops").flatMap((g) => g.entries.map((e) => e.t))).toEqual([
      "Scope and closures in loops",
    ]);
    expect(searchEntries(entries, "stripe limiter")[0].entries[0].t).toBe("Design a rate limiter");
    expect(searchEntries(entries, "closure kafka")).toEqual([]);
  });

  it("puts a title that starts with the word first and groups by kind in a fixed order", () => {
    const groups = searchEntries(entries, "closure");
    expect(groups.map((g) => g.kind)).toEqual(["chapter", "problem"]);
    expect(groups[0].entries.map((e) => e.t)).toEqual(["Closures", "Scope and closures in loops"]);
  });

  it("ignores one-letter queries and caps each group", () => {
    expect(searchEntries(entries, "c")).toEqual([]);
    const many = Array.from({ length: 20 }, (_, i) => entry("problem", `Two sum ${i}`));
    expect(searchEntries(many, "two sum")[0].entries).toHaveLength(PER_KIND);
  });

  it("scores a whole-phrase title above a scattered match", () => {
    const terms = words("rate limiter");
    expect(scoreEntry(entry("company", "Rate limiter"), terms, "rate limiter")).toBeGreaterThan(
      scoreEntry(entry("company", "Limiter for a rate table"), terms, "rate limiter")
    );
  });
});

describe("readSearchEntries", () => {
  it("drops anything that is not a well-formed entry or points off the site", () => {
    expect(
      readSearchEntries([
        { k: "chapter", t: "Closures", m: "JS", h: "/js/closures" },
        { k: "chapter", t: "Bad", m: "JS", h: "https://evil.example" },
        { k: "chapter", t: "Bad", m: "JS", h: "//evil.example" },
        { k: "video", t: "Nope", m: "", h: "/v" },
        { k: "problem", t: 3, m: "", h: "/p" },
        null,
      ])
    ).toEqual([{ k: "chapter", t: "Closures", m: "JS", h: "/js/closures" }]);
    expect(readSearchEntries({})).toEqual([]);
  });
});
