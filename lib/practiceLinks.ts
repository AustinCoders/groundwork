import { chapterMetas, notesHref, topics } from "@/lib/content";

export interface ChapterLink {
  id: string;
  num: string;
  short: string;
  href: string;
  topic: { name: string; href: string };
}

export interface NeighbourLink {
  id: string;
  title: string;
}

export interface AskedAtLink {
  company: string;
  href: string;
  title: string;
}

export function practiceChapterLinks(): Record<string, ChapterLink> {
  const links: Record<string, ChapterLink> = {};
  topics().forEach((t) => {
    if (!t.levels) return;
    const base = notesHref(t.id);
    chapterMetas(t.id).forEach((ch) => {
      links[ch.id] = {
        id: ch.id,
        num: ch.num,
        short: ch.short,
        href: `${base}/${ch.id}`,
        topic: { name: t.name, href: base },
      };
    });
  });
  return links;
}

export { problemHref } from "@/lib/problemHref";
