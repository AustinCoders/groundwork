export type SearchKind = "chapter" | "problem" | "company" | "question";

export interface SearchEntry {
  k: SearchKind;
  t: string;
  m: string;
  h: string;
}

export interface SearchGroup {
  kind: SearchKind | "qa";
  label: string;
  entries: SearchEntry[];
}

export const KIND_LABEL: Record<SearchKind | "qa", string> = {
  chapter: "Chapters",
  problem: "Problems",
  company: "Company questions",
  question: "Interview questions",
  qa: "Q&A",
};

export const KIND_ORDER: SearchKind[] = ["chapter", "problem", "company", "question"];

export const PER_KIND = 6;
export const MIN_QUERY = 2;

export function words(query: string): string[] {
  return query
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9+#.]+/)
    .filter((w) => w.length > 0)
    .slice(0, 8);
}

function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function scoreEntry(entry: SearchEntry, terms: string[], phrase: string): number {
  if (terms.length === 0) return 0;
  const title = fold(entry.t);
  const meta = fold(entry.m);
  let score = 0;
  for (const term of terms) {
    const at = title.indexOf(term);
    if (at === 0) score += 6;
    else if (at > 0 && /[^a-z0-9]/.test(title[at - 1])) score += 4;
    else if (at > 0) score += 2;
    else if (meta.includes(term)) score += 1;
    else return 0;
  }
  if (phrase.length > 2 && title.includes(phrase)) score += 5;
  if (title === phrase) score += 10;
  return score;
}

export function searchEntries(entries: readonly SearchEntry[], query: string, perKind = PER_KIND): SearchGroup[] {
  const phrase = fold(query.trim());
  const terms = words(query);
  if (phrase.length < MIN_QUERY || terms.length === 0) return [];
  const buckets = new Map<SearchKind, { entry: SearchEntry; score: number }[]>();
  for (const entry of entries) {
    const score = scoreEntry(entry, terms, phrase);
    if (score === 0) continue;
    const list = buckets.get(entry.k) ?? [];
    list.push({ entry, score });
    buckets.set(entry.k, list);
  }
  return KIND_ORDER.filter((kind) => buckets.has(kind)).map((kind) => ({
    kind,
    label: KIND_LABEL[kind],
    entries: (buckets.get(kind) ?? [])
      .sort((a, b) => b.score - a.score || a.entry.t.length - b.entry.t.length || a.entry.t.localeCompare(b.entry.t))
      .slice(0, perKind)
      .map((hit) => hit.entry),
  }));
}

export function readSearchEntries(value: unknown): SearchEntry[] {
  if (!Array.isArray(value)) return [];
  const out: SearchEntry[] = [];
  for (const item of value.slice(0, 20_000)) {
    if (!item || typeof item !== "object") continue;
    const { k, t, m, h } = item as Record<string, unknown>;
    if (k !== "chapter" && k !== "problem" && k !== "company" && k !== "question") continue;
    if (typeof t !== "string" || typeof m !== "string" || typeof h !== "string") continue;
    if (!h.startsWith("/") || h.startsWith("//")) continue;
    out.push({ k, t: t.slice(0, 160), m: m.slice(0, 120), h });
  }
  return out;
}
