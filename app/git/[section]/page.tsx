import { chapterSources } from "@/content/sources";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChapterView } from "@/components/series/ChapterView";
import { PlayIsland } from "@/components/play/PlayIsland";
import { GIT_CHAPTERS, GIT_PARTS } from "@/content/git-body";
import { GIT_BASE, GIT_PROGRESS_PREFIX, gitCards } from "@/lib/gitSeries";
import { splitIslands } from "@/lib/chapterIslands";
import { withHeadingIds } from "@/lib/headingToc";
import { pageMetadata } from "@/lib/metadata";
import { frameTopic } from "@/lib/topics";

export const dynamicParams = false;

export function generateStaticParams() {
  return GIT_CHAPTERS.map((s) => ({ section: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  const s = GIT_CHAPTERS.find((c) => c.id === section);
  if (!s) return {};
  return pageMetadata({
    title: `${s.title} · Git`,
    description: s.subtitle || `${s.title}: part of the Git guide, fresher to senior.`,
    path: `${GIT_BASE}/${s.id}`,
    type: "article",
  });
}

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const index = GIT_CHAPTERS.findIndex((s) => s.id === section);
  if (index === -1) notFound();
  const s = GIT_CHAPTERS[index];
  const { html, toc } = withHeadingIds(s.body);
  const cards = gitCards();
  const segments = splitIslands(html) ?? undefined;
  return (
    <ChapterView
      topic={frameTopic("git", GIT_BASE)}
      seriesTitle="Git"
      homeLabel="All Git chapters"
      parts={GIT_PARTS}
      progressPrefix={GIT_PROGRESS_PREFIX}
      basePath={GIT_BASE}
      chapter={cards[index]}
      html={segments ? "" : html}
      segments={segments}
      islands={segments?.map((segment, i) =>
        segment.kind === "island" ? <PlayIsland key={i} id={segment.id} /> : null
      )}
      toc={toc}
      chapters={cards}
      byline={{ author: "Akshat", updated: "October 2026" }}
      sources={chapterSources("git", s.id)}
      diagrams={(s.body.match(/<svg[^>]*class="dg"/g) ?? []).length}
    />
  );
}
