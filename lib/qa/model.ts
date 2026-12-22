import { AVATAR_COLORS, isAvatarArt } from "@/lib/account/profileExtras";
import { isPlainObject } from "@/lib/storage";

export const TAG = /^[a-z0-9][a-z0-9.+#-]{0,24}$/;
const NAME = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

export const TITLE_MIN = 15;
export const TITLE_MAX = 150;
export const QUESTION_MIN = 30;
export const ANSWER_MIN = 20;
export const BODY_MAX = 10000;
export const TAGS_MAX = 5;

export const SORTS = [
  { id: "active", label: "Active" },
  { id: "new", label: "Newest" },
  { id: "top", label: "Top" },
  { id: "unanswered", label: "Unanswered" },
] as const;

export type QaSort = (typeof SORTS)[number]["id"] | "relevant";

export interface QaAuthor {
  username: string;
  name: string;
  color: (typeof AVATAR_COLORS)[number];
  art: string;
  rep: number;
}

export interface QaListItem {
  id: number;
  title: string;
  excerpt: string;
  tags: string[];
  score: number;
  answers: number;
  accepted: boolean;
  views: number;
  at: string;
  last: string;
  author: QaAuthor | null;
}

export interface QaList {
  items: QaListItem[];
  more: boolean;
  total: number;
}

export interface QaPost {
  id: number;
  body: string;
  score: number;
  at: string;
  edited: string | null;
  author: QaAuthor | null;
  mine: boolean;
  vote: -1 | 0 | 1;
}

export interface QaQuestion extends QaPost {
  title: string;
  tags: string[];
  views: number;
  accepted: number | null;
}

export interface QaAnswer extends QaPost {
  accepted: boolean;
}

export interface QaThread {
  question: QaQuestion;
  answers: QaAnswer[];
  related: { id: number; title: string; answers: number; accepted: boolean }[];
  signedIn: boolean;
}

export interface QaSidebar {
  tags: { tag: string; count: number }[];
  top: QaAuthor[];
  questions: number;
  answers: number;
}

const clean = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, max) : "";

const line = (value: unknown, max: number): string => clean(value, max).replace(/\s+/g, " ").trim();

const int = (value: unknown, min: number, max: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(min, Math.min(max, Math.round(value))) : 0;

const date = (value: unknown): string | null =>
  typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;

const id = (value: unknown): number | null =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;

export function readTags(value: unknown): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((t): t is string => typeof t === "string" && TAG.test(t)))].slice(0, TAGS_MAX)
    : [];
}

export function readAuthor(value: unknown): QaAuthor | null {
  if (!isPlainObject(value) || typeof value.username !== "string" || !NAME.test(value.username)) return null;
  return {
    username: value.username,
    name: line(value.name, 60) || value.username,
    color: AVATAR_COLORS.find((c) => c === value.color) ?? "blue",
    art: isAvatarArt(value.art) ? value.art : "",
    rep: int(value.rep, 0, 10_000_000),
  };
}

export function readList(value: unknown): QaList {
  if (!isPlainObject(value)) return { items: [], more: false, total: 0 };
  const items = (Array.isArray(value.items) ? value.items : [])
    .filter(isPlainObject)
    .map((q): QaListItem | null => {
      const qid = id(q.id);
      const at = date(q.at);
      const title = line(q.title, 150);
      if (!qid || !at || !title) return null;
      return {
        id: qid,
        title,
        excerpt: line(q.excerpt, 240),
        tags: readTags(q.tags),
        score: int(q.score, -1_000_000, 1_000_000),
        answers: int(q.answers, 0, 1_000_000),
        accepted: q.accepted === true,
        views: int(q.views, 0, 1_000_000_000),
        at,
        last: date(q.last) ?? at,
        author: readAuthor(q.author),
      };
    })
    .filter((q): q is QaListItem => q !== null)
    .slice(0, 20);
  return { items, more: value.more === true, total: int(value.total, 0, 10_000_000) };
}

function readPost(value: Record<string, unknown>): QaPost | null {
  const pid = id(value.id);
  const at = date(value.at);
  const body = clean(value.body, BODY_MAX);
  if (!pid || !at || !body) return null;
  const vote = value.vote === 1 || value.vote === -1 ? value.vote : 0;
  return {
    id: pid,
    body,
    score: int(value.score, -1_000_000, 1_000_000),
    at,
    edited: date(value.edited),
    author: readAuthor(value.author),
    mine: value.mine === true,
    vote,
  };
}

export function readThread(value: unknown): QaThread | null {
  if (!isPlainObject(value) || value.status !== "ok" || !isPlainObject(value.question)) return null;
  const q = value.question;
  const post = readPost(q);
  const title = line(q.title, 150);
  if (!post || !title) return null;
  const question: QaQuestion = {
    ...post,
    title,
    tags: readTags(q.tags),
    views: int(q.views, 0, 1_000_000_000),
    accepted: id(q.accepted),
  };
  const answers = (Array.isArray(value.answers) ? value.answers : [])
    .filter(isPlainObject)
    .map((a): QaAnswer | null => {
      const p = readPost(a);
      return p ? { ...p, accepted: a.accepted === true } : null;
    })
    .filter((a): a is QaAnswer => a !== null)
    .slice(0, 200);
  const related = (Array.isArray(value.related) ? value.related : [])
    .filter(isPlainObject)
    .map((r) => ({
      id: id(r.id) ?? 0,
      title: line(r.title, 150),
      answers: int(r.answers, 0, 1_000_000),
      accepted: r.accepted === true,
    }))
    .filter((r) => r.id > 0 && r.title)
    .slice(0, 6);
  return { question, answers, related, signedIn: value.signed_in === true };
}

export function readSidebar(value: unknown): QaSidebar {
  if (!isPlainObject(value)) return { tags: [], top: [], questions: 0, answers: 0 };
  return {
    tags: (Array.isArray(value.tags) ? value.tags : [])
      .filter(isPlainObject)
      .map((t) => ({
        tag: typeof t.tag === "string" && TAG.test(t.tag) ? t.tag : "",
        count: int(t.count, 0, 10_000_000),
      }))
      .filter((t) => t.tag)
      .slice(0, 30),
    top: (Array.isArray(value.top) ? value.top : [])
      .map(readAuthor)
      .filter((a): a is QaAuthor => a !== null)
      .slice(0, 8),
    questions: int(value.questions, 0, 10_000_000),
    answers: int(value.answers, 0, 10_000_000),
  };
}

export function parseTags(input: string): string[] {
  return [
    ...new Set(
      input
        .toLowerCase()
        .split(/[\s,]+/)
        .map((t) => t.trim())
        .filter((t) => TAG.test(t))
    ),
  ].slice(0, TAGS_MAX);
}

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 70)
      .replace(/-+$/, "") || "question"
  );
}

export function questionHref(qid: number, title: string): string {
  return `/questions/${qid}/${slugify(title)}`;
}

export function plainText(body: string, max: number): string {
  return body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_>#-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function relative(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? "hour" : "hours"} ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} ${d === 1 ? "day" : "days"} ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
