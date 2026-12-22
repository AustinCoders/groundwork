import type { GroupClass } from "@/lib/account/groupClasses";
import { PEER_TOPICS, type PeerMock } from "@/lib/account/social";
import type { CardState } from "@/lib/flashcards/model";
import { nextRound, type Application } from "@/lib/tracker/model";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const HORIZON_DAYS = 14;
export const UPCOMING_LIMIT = 8;

export type UpcomingKind = "class" | "mock" | "round" | "interview";

export interface UpcomingItem {
  id: string;
  kind: UpcomingKind;
  at: number;
  title: string;
  detail: string;
  href: string;
  live: boolean;
}

export interface GroupClassEntry {
  group: { id: string; name: string };
  cls: GroupClass;
}

export interface UpcomingInput {
  classes: readonly GroupClassEntry[];
  mocks: readonly PeerMock[];
  apps: readonly Application[];
  interviewDate: string | null;
  now: number;
  horizonDays?: number;
}

function localDay(date: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const t = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 9).getTime();
  return Number.isFinite(t) ? t : null;
}

function peerTopic(id: string): string {
  return PEER_TOPICS.find((t) => t.id === id)?.label ?? "Mock interview";
}

export function upcomingItems(input: UpcomingInput): UpcomingItem[] {
  const horizon = input.now + (input.horizonDays ?? HORIZON_DAYS) * DAY;
  const items: UpcomingItem[] = [];

  for (const { group, cls } of input.classes) {
    if (cls.cancelled || cls.mine === "no") continue;
    const at = Date.parse(cls.at);
    if (!Number.isFinite(at)) continue;
    const end = at + cls.minutes * 60_000;
    if (end < input.now || at > horizon) continue;
    items.push({
      id: `class:${cls.id}`,
      kind: "class",
      at,
      title: cls.title,
      detail: `${group.name} · ${cls.minutes} min class`,
      href: `/groups#group-${group.id}`,
      live: at <= input.now && input.now < end,
    });
  }

  for (const mock of input.mocks) {
    if (mock.status !== "accepted" && mock.status !== "invited") continue;
    const at = Date.parse(mock.at);
    if (!Number.isFinite(at)) continue;
    const end = at + mock.minutes * 60_000;
    if (end < input.now || at > horizon) continue;
    const who = mock.other?.name ?? "a friend";
    const role = mock.interviewer ? "You ask" : "You answer";
    items.push({
      id: `mock:${mock.id}`,
      kind: "mock",
      at,
      title: `${peerTopic(mock.topic)} mock with ${who}`,
      detail: mock.status === "invited" ? `${role} · waiting for an answer` : `${role} · ${mock.minutes} min`,
      href: `/mock/peer/${mock.id}`,
      live: at <= input.now && input.now < end,
    });
  }

  for (const app of input.apps) {
    if (app.deleted || app.outcome) continue;
    const next = nextRound(app, input.now);
    if (!next || next.time > horizon) continue;
    items.push({
      id: `round:${app.companyId || app.company}:${next.round.id}`,
      kind: "round",
      at: next.time,
      title: `${next.round.name || "Interview round"} at ${app.company}`,
      detail: app.role ? `${app.role} · from your job tracker` : "From your job tracker",
      href: "/tracker",
      live: false,
    });
  }

  const interviewAt = input.interviewDate ? localDay(input.interviewDate) : null;
  if (interviewAt !== null && interviewAt + 15 * HOUR >= input.now && interviewAt <= horizon) {
    items.push({
      id: "interview",
      kind: "interview",
      at: interviewAt,
      title: "Your interview day",
      detail: "The date in your study plan",
      href: "/account#account-plan",
      live: false,
    });
  }

  return items.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id)).slice(0, UPCOMING_LIMIT);
}

function startOfDay(t: number): number {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function clockLabel(t: number): string {
  const d = new Date(t);
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const twelve = hours % 12 === 0 ? 12 : hours % 12;
  return `${twelve}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
}

export function dayLabel(t: number, now: number): string {
  const diff = Math.round((startOfDay(t) - startOfDay(now)) / DAY);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  const d = new Date(t);
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function whenLabel(item: Pick<UpcomingItem, "at" | "kind" | "live">, now: number): string {
  if (item.live) return "Happening now";
  if (item.kind === "interview") return dayLabel(item.at, now);
  return `${dayLabel(item.at, now)}, ${clockLabel(item.at)}`;
}

export function cardsDue(states: Readonly<Record<string, CardState>>, now: number): number {
  let due = 0;
  for (const state of Object.values(states)) if (state.due <= now) due++;
  return due;
}

export type WaitingKind = "review" | "cards" | "daily" | "messages" | "notes";

export interface WaitingCard {
  kind: WaitingKind;
  count: number;
  title: string;
  body: string;
  href: string;
  action: string;
}

export interface WaitingInput {
  reviewDue: number;
  cardsDue: number;
  daily: { title: string; href: string; done: boolean } | null;
  unreadChats: number | null;
  unreadNotes: number | null;
}

function many(count: number, one: string, more = `${one}s`): string {
  return `${count} ${count === 1 ? one : more}`;
}

export function waitingCards(input: WaitingInput): WaitingCard[] {
  const cards: WaitingCard[] = [];
  if (input.reviewDue > 0) {
    cards.push({
      kind: "review",
      count: input.reviewDue,
      title: `${many(input.reviewDue, "chapter")} to review`,
      body: "A short pass now stops them fading.",
      href: "/review",
      action: "Open review",
    });
  }
  if (input.cardsDue > 0) {
    cards.push({
      kind: "cards",
      count: input.cardsDue,
      title: `${many(input.cardsDue, "flashcard")} due`,
      body: "Spaced repetition works best on the day cards come due.",
      href: "/flashcards",
      action: "Study cards",
    });
  }
  if (input.daily && !input.daily.done) {
    cards.push({
      kind: "daily",
      count: 1,
      title: input.daily.title,
      body: "Today's problem, the same one for everyone.",
      href: input.daily.href,
      action: "Solve it",
    });
  }
  if (input.unreadChats && input.unreadChats > 0) {
    cards.push({
      kind: "messages",
      count: input.unreadChats,
      title: `${many(input.unreadChats, "chat")} with new messages`,
      body: "Your connections and study groups wrote while you were away.",
      href: "/messages",
      action: "Open messages",
    });
  }
  if (input.unreadNotes && input.unreadNotes > 0) {
    cards.push({
      kind: "notes",
      count: input.unreadNotes,
      title: `${many(input.unreadNotes, "new notification")}`,
      body: "Requests, cheers, group news and mock invites.",
      href: "/people",
      action: "See them",
    });
  }
  return cards;
}

export function greeting(hour: number): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function firstName(name: string | null | undefined): string {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  return first.slice(0, 30);
}
