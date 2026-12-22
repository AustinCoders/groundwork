import { chapterCatalog } from "@/lib/chapterCatalog";

export const dynamic = "force-static";

export function GET() {
  const list = chapterCatalog().map(({ id, num, title, topicName, href }) => ({
    id,
    num,
    title,
    topic: topicName,
    href,
  }));
  return Response.json(list, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
