"use client";

import { useEffect, useMemo, useState } from "react";
import { loadQaList } from "@/lib/account/qa";
import { MIN_QUERY, readSearchEntries, searchEntries, type SearchEntry, type SearchGroup } from "@/lib/globalSearch";
import { questionHref } from "@/lib/qa/model";

let loaded: SearchEntry[] | null = null;
let loading: Promise<SearchEntry[]> | null = null;

function loadIndex(): Promise<SearchEntry[]> {
  if (loaded) return Promise.resolve(loaded);
  if (!loading) {
    loading = fetch("/global-index.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: unknown) => {
        loaded = readSearchEntries(data);
        return loaded;
      })
      .catch(() => {
        loading = null;
        return [];
      });
  }
  return loading;
}

const QA_DELAY_MS = 350;
const QA_LIMIT = 5;

export interface GlobalSearch {
  groups: SearchGroup[];
  ready: boolean;
}

export function useGlobalSearch(query: string): GlobalSearch {
  const q = query.trim();
  const wanted = q.length >= MIN_QUERY;
  const [index, setIndex] = useState<SearchEntry[] | null>(loaded);
  const [qa, setQa] = useState<{ query: string; entries: SearchEntry[] }>({ query: "", entries: [] });

  useEffect(() => {
    if (!wanted || index) return;
    let alive = true;
    void loadIndex().then((entries) => {
      if (alive) setIndex(entries);
    });
    return () => {
      alive = false;
    };
  }, [wanted, index]);

  useEffect(() => {
    if (q.length < 3) return;
    let alive = true;
    const timer = setTimeout(() => {
      void loadQaList("relevant", "", q, 1).then((res) => {
        if (!alive || !res.ok) return;
        setQa({
          query: q,
          entries: res.value.items.slice(0, QA_LIMIT).map((item) => ({
            k: "question",
            t: item.title,
            m: `${item.answers === 1 ? "1 answer" : `${item.answers} answers`}${item.accepted ? " · accepted" : ""}`,
            h: questionHref(item.id, item.title),
          })),
        });
      });
    }, QA_DELAY_MS);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [q]);

  const groups = useMemo(() => {
    const found = index && wanted ? searchEntries(index, q) : [];
    const fromQa = qa.query === q && qa.entries.length > 0 ? qa.entries : [];
    return fromQa.length > 0 ? [...found, { kind: "qa" as const, label: "Q&A", entries: fromQa }] : found;
  }, [index, wanted, q, qa]);

  return { groups, ready: !wanted || index !== null };
}
