import { searchIndexResponse } from "@/components/reader/searchIndex";
import { topicSearchIndexParams } from "@/components/reader/topicRoutes";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return topicSearchIndexParams();
}

export async function GET(_req: Request, { params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  return searchIndexResponse(topic);
}
