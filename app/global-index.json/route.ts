import { globalIndex } from "@/lib/globalIndex";

export const dynamic = "force-static";

export function GET() {
  return Response.json(globalIndex(), {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
