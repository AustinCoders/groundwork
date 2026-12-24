import type { Polyglot } from "@/lib/polyglot/types";

const polyglotCache = new Map<string, Promise<Polyglot>>();

export function polyglotUrl(id: string): string {
  return `/problems/${id}/cases`;
}

export function loadPolyglot(id: string): Promise<Polyglot> {
  let p = polyglotCache.get(id);
  if (!p) {
    p = fetch(polyglotUrl(id))
      .then((r) => (r.ok ? (r.json() as Promise<Polyglot>) : { ok: false as const, reason: "Could not load it." }))
      .catch(() => ({ ok: false as const, reason: "Could not load it — are you offline?" }));
    polyglotCache.set(id, p);
  }
  return p;
}
