import type { Metadata } from "next";
import { TopicCoverPage, topicCoverMetadata } from "@/components/reader/topicPages";
import { topicCoverParams } from "@/components/reader/topicRoutes";

type CoverProps = { params: Promise<{ topic: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return topicCoverParams();
}

export async function generateMetadata({ params }: CoverProps): Promise<Metadata> {
  const { topic } = await params;
  return topicCoverMetadata(topic);
}

export default async function Page({ params }: CoverProps) {
  const { topic } = await params;
  return <TopicCoverPage topicId={topic} />;
}
