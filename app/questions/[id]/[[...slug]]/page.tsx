import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PageFrame } from "@/components/frame/PageFrame";
import { pageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { fetchQaThread } from "@/lib/qa/fetchServer";
import { plainText, questionHref, slugify, type QaThread } from "@/lib/qa/model";
import { QuestionView } from "../../QuestionView";

type Props = { params: Promise<{ id: string; slug?: string[] }> };

function readId(raw: string): number | null {
  if (!/^\d{1,15}$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const qid = readId(id);
  const thread = qid ? await fetchQaThread(qid) : "missing";
  if (!thread || thread === "missing") {
    return pageMetadata({
      title: "Question",
      description: "A question on Groundwork Q&A.",
      path: `/questions/${id}`,
      index: false,
    });
  }
  const q = thread.question;
  return pageMetadata({
    title: q.title,
    description: plainText(q.body, 155) || q.title,
    path: questionHref(q.id, q.title),
    index: q.score >= 0,
    type: "article",
  });
}

function jsonLd(thread: QaThread, origin: string): string {
  const q = thread.question;
  const answer = (a: QaThread["answers"][number]) => ({
    "@type": "Answer",
    text: a.body.slice(0, 5000),
    upvoteCount: Math.max(0, a.score),
    dateCreated: a.at,
    url: `${origin}${questionHref(q.id, q.title)}#answer-${a.id}`,
    author: { "@type": "Person", name: a.author?.name ?? "Groundwork member" },
  });
  const accepted = thread.answers.find((a) => a.accepted);
  const data = {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: q.title,
      text: q.body.slice(0, 5000),
      answerCount: thread.answers.length,
      upvoteCount: Math.max(0, q.score),
      dateCreated: q.at,
      author: { "@type": "Person", name: q.author?.name ?? "Groundwork member" },
      ...(accepted ? { acceptedAnswer: answer(accepted) } : {}),
      suggestedAnswer: thread.answers
        .filter((a) => !a.accepted)
        .slice(0, 10)
        .map(answer),
    },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function QuestionPage({ params }: Props) {
  const { id, slug } = await params;
  const qid = readId(id);
  if (!qid) notFound();
  const thread = await fetchQaThread(qid);
  if (thread === "missing") notFound();
  if (thread && slug?.[0] !== slugify(thread.question.title))
    permanentRedirect(questionHref(qid, thread.question.title));
  return (
    <PageFrame
      title="Q&A"
      mark="?"
      accent="orange"
      layout="reader"
      back={{ href: "/questions", label: "Questions" }}
      skipLabel="Skip to the question"
    >
      {thread && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(thread, SITE_URL) }} />}
      <QuestionView id={qid} initial={thread} />
    </PageFrame>
  );
}
