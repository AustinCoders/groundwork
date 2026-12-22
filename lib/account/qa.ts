import { isPlainObject } from "@/lib/storage";
import { readList, readSidebar, readThread } from "@/lib/qa/model";
import { call } from "./social";

const status = (data: unknown): string => (isPlainObject(data) && typeof data.status === "string" ? data.status : "");
const withId = (data: unknown) => ({
  status: status(data),
  id: isPlainObject(data) && typeof data.id === "number" && Number.isSafeInteger(data.id) ? data.id : null,
});

export type QaKind = "q" | "a";

export const loadQaThread = (questionId: number) =>
  call("qa_get", { question_id: questionId }, (d) => ({ status: status(d), thread: readThread(d) }));
export const loadQaList = (sort: string, tag: string, query: string, page: number) =>
  call("qa_list", { sort, tag: tag || null, query: query || null, page }, readList);
export const loadQaSidebar = () => call("qa_sidebar", undefined, readSidebar);
export const countQaView = (questionId: number) => call("qa_view", { question_id: questionId }, () => null);
export const askQuestion = (title: string, body: string, tags: string[]) =>
  call("qa_ask", { title, body, tags }, withId);
export const answerQuestion = (questionId: number, body: string) =>
  call("qa_answer", { question_id: questionId, body }, withId);
export const editPost = (kind: QaKind, target: number, title: string, body: string, tags: string[]) =>
  call("qa_edit", { kind, target, title, body, tags }, status);
export const deletePost = (kind: QaKind, target: number) => call("qa_delete", { kind, target }, status);
export const votePost = (kind: QaKind, target: number, value: -1 | 0 | 1) =>
  call("qa_vote", { kind, target, value }, (d) => ({
    status: status(d),
    score: isPlainObject(d) && typeof d.score === "number" ? d.score : null,
    vote: isPlainObject(d) && (d.vote === 1 || d.vote === -1 || d.vote === 0) ? d.vote : null,
  }));
export const acceptAnswer = (answerId: number) => call("qa_accept", { answer_id: answerId }, status);
export const reportPost = (kind: QaKind, target: number, reason: string, note: string) =>
  call("qa_report", { kind, target, reason, note }, status);

export interface QaUserSummary {
  rep: number;
  questions: number;
  answers: number;
  accepted: number;
  top: { id: number; title: string; score: number; accepted: boolean }[];
}

export const loadQaUser = (name: string) =>
  call("qa_user", { name }, (d): QaUserSummary | null => {
    if (!isPlainObject(d) || d.status !== "ok") return null;
    const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
    return {
      rep: n(d.rep),
      questions: n(d.questions),
      answers: n(d.answers),
      accepted: n(d.accepted),
      top: (Array.isArray(d.top) ? d.top : [])
        .filter(isPlainObject)
        .map((t) => ({
          id: typeof t.id === "number" && Number.isSafeInteger(t.id) ? t.id : 0,
          title: typeof t.title === "string" ? t.title.slice(0, 150) : "",
          score: typeof t.score === "number" ? Math.round(t.score) : 0,
          accepted: t.accepted === true,
        }))
        .filter((t) => t.id > 0 && t.title)
        .slice(0, 5),
    };
  });
