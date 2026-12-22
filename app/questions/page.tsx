import type { Metadata } from "next";
import { PageFrame } from "@/components/frame/PageFrame";
import { pageMetadata } from "@/lib/metadata";
import { fetchQaList, fetchQaSidebar } from "@/lib/qa/fetchServer";
import { TAG } from "@/lib/qa/model";
import { QuestionsBrowser, type BrowseParams } from "./QuestionsBrowser";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? (v[0] ?? "") : (v ?? ""));

function readParams(raw: Record<string, string | string[] | undefined>): BrowseParams {
  const sortRaw = one(raw.sort);
  const query = one(raw.q).trim().slice(0, 120);
  const tag = one(raw.tag).trim().toLowerCase();
  const page = Math.min(50, Math.max(1, Number.parseInt(one(raw.page), 10) || 1));
  const sort = ["active", "new", "top", "unanswered", "relevant"].includes(sortRaw)
    ? sortRaw
    : query
      ? "relevant"
      : "active";
  return { sort, tag: TAG.test(tag) ? tag : "", query, page };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = readParams(await searchParams);
  const filtered = Boolean(p.tag || p.query || p.page > 1 || p.sort !== "active");
  return pageMetadata({
    title: p.tag ? `${p.tag} questions` : "Questions and answers",
    description: p.tag
      ? `Developer questions tagged ${p.tag}, answered by the Groundwork community.`
      : "Ask developer questions, get answers from people preparing for the same interviews, and vote up the best ones.",
    path: p.tag ? `/questions?tag=${encodeURIComponent(p.tag)}` : "/questions",
    index: !filtered || (Boolean(p.tag) && !p.query && p.page === 1 && p.sort === "active"),
  });
}

export default async function QuestionsPage({ searchParams }: Props) {
  const params = readParams(await searchParams);
  const [list, sidebar] = await Promise.all([
    fetchQaList(params.sort, params.tag, params.query, params.page),
    fetchQaSidebar(),
  ]);
  return (
    <PageFrame title="Q&A" mark="?" accent="orange" layout="reader" skipLabel="Skip to the questions">
      <QuestionsBrowser key={JSON.stringify(params)} params={params} initial={list} sidebar={sidebar} />
    </PageFrame>
  );
}
