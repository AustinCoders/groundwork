import { builtInDecks } from "@/lib/flashcards/builtIn";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return builtInDecks().map((d) => ({ deck: d.id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ deck: string }> }) {
  const { deck } = await params;
  const found = builtInDecks().find((d) => d.id === deck);
  if (!found) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(found.cards, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
