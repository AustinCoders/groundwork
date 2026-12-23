import { describe, expect, it } from "vitest";
import { chapters, hasNotes } from "@/lib/content";
import { chapterHref, notesHref, topics } from "@/lib/topics";

const withNotes = topics().filter((topic) => hasNotes(topic.id));
const notesRoots = new Set(withNotes.map((topic) => notesHref(topic.id)));
const chapterPaths = new Set(
  withNotes.flatMap((topic) => chapters(topic.id).map((chapter) => chapterHref(topic.id, chapter.id)))
);

function brokenLinks(html: string): string[] {
  const broken: string[] = [];
  for (const match of html.matchAll(/<a\s[^>]*href="(\/[^"#?]*)/g)) {
    const path = match[1];
    const root = path.slice(0, path.indexOf("/", 1));
    if (path.indexOf("/", 1) > 0 && notesRoots.has(root) && !chapterPaths.has(path)) broken.push(path);
  }
  return broken;
}

describe("links between chapters", () => {
  it("knows the chapter routes", () => {
    expect(chapterPaths.size).toBeGreaterThan(100);
    expect(brokenLinks('<a href="/notes/ts-basic-types">x</a>')).toEqual(["/notes/ts-basic-types"]);
    expect(brokenLinks('<a href="/typescript/ts-basic-types#top">x</a>')).toEqual([]);
    expect(brokenLinks('<code>&lt;link rel="stylesheet" href="/css/main.css"&gt;</code>')).toEqual([]);
  });

  it.each(withNotes.map((topic) => [topic.id]))("every chapter link in %s points at a real chapter", (topicId) => {
    const broken = chapters(topicId).flatMap((chapter) =>
      brokenLinks(chapter.body).map((path) => `${chapter.id} → ${path}`)
    );
    expect(broken).toEqual([]);
  });

  it.each(withNotes.map((topic) => [topic.id]))("no chapter subtitle in %s carries an HTML entity", (topicId) => {
    const escaped = chapters(topicId)
      .filter((chapter) => /&(#\d+|[a-z]+);/.test(chapter.subtitle ?? ""))
      .map((chapter) => chapter.id);
    expect(escaped).toEqual([]);
  });
});
