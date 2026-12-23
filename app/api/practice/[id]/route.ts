import { exercise, exercises } from "@/lib/content";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return exercises().map((ex) => ({ id: ex.id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = exercise(id);
  if (!found) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(found, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
