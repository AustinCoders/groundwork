import type { Metadata } from "next";
import { TopicChapterPage, topicChapterMetadata } from "@/components/reader/topicPages";
import { topicChapterRouteParams } from "@/components/reader/topicRoutes";

type ChapterProps = { params: Promise<{ topic: string; chapter: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return topicChapterRouteParams();
}

export async function generateMetadata({ params }: ChapterProps): Promise<Metadata> {
  const { topic, chapter } = await params;
  return topicChapterMetadata(topic, chapter);
}

export default async function Page({ params }: ChapterProps) {
  const { topic, chapter } = await params;
  return <TopicChapterPage topicId={topic} chapterId={chapter} />;
}
