import { cache } from "react";
import { accountConfig } from "@/lib/account/config";
import { readList, readSidebar, readThread, type QaList, type QaSidebar, type QaThread } from "./model";

async function rpc(fn: string, args: Record<string, unknown>, tags: string[]): Promise<unknown> {
  const config = accountConfig();
  if (!config) return null;
  try {
    const res = await fetch(`${config.url}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      next: { revalidate: 60, tags },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    return await res.json().catch(() => null);
  } catch {
    return null;
  }
}

export const fetchQaList = cache(
  async (sort: string, tag: string, query: string, page: number): Promise<QaList | null> => {
    const data = await rpc("qa_list", { sort, tag: tag || null, query: query || null, page }, ["qa-list"]);
    return data === null ? null : readList(data);
  }
);

export const fetchQaSidebar = cache(async (): Promise<QaSidebar | null> => {
  const data = await rpc("qa_sidebar", {}, ["qa-sidebar"]);
  return data === null ? null : readSidebar(data);
});

export const fetchQaThread = cache(async (questionId: number): Promise<QaThread | "missing" | null> => {
  const data = await rpc("qa_get", { question_id: questionId }, [`qa-question:${questionId}`]);
  if (data === null) return null;
  return readThread(data) ?? "missing";
});
