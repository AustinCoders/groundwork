import { isPlainObject } from "@/lib/storage";
import { readChatFace, type ChatFace } from "./chat";
import { call } from "./social";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const CHAPTER = /^[a-z0-9][a-z0-9:_-]{0,79}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const CLASS_LINK =
  /^https:\/\/(meet\.google\.com|([a-z0-9-]+\.)?zoom\.us|teams\.microsoft\.com|teams\.live\.com|meet\.jit\.si|whereby\.com|discord\.gg|discord\.com|(www\.)?youtube\.com|youtu\.be)\/[^\s<>"]*$/;
export const RECORDING_LINK =
  /^https:\/\/((www\.)?youtube\.com|youtu\.be|drive\.google\.com|(www\.)?loom\.com|([a-z0-9-]+\.)?zoom\.us)\/[^\s<>"]*$/;

export type RsvpAnswer = "going" | "maybe" | "no";

export interface GroupClass {
  id: string;
  title: string;
  about: string;
  at: string;
  minutes: number;
  link: string;
  recording: string | null;
  chapter: string | null;
  cancelled: boolean;
  host: ChatFace | null;
  mine: RsvpAnswer | null;
  going: number;
  maybe: number;
  people: ChatFace[];
}

const text = (value: unknown, max: number): string =>
  typeof value === "string"
    ? value
        .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
        .slice(0, max)
        .trim()
    : "";

const num = (value: unknown, max: number): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.min(max, Math.floor(value)) : 0;

const status = (data: unknown): string => (isPlainObject(data) && typeof data.status === "string" ? data.status : "");

export function readClasses(value: unknown): GroupClass[] {
  return (Array.isArray(value) ? value : [])
    .filter(isPlainObject)
    .map((c): GroupClass | null => {
      const at = typeof c.at === "string" && !Number.isNaN(Date.parse(c.at)) ? c.at : null;
      const link = typeof c.link === "string" && CLASS_LINK.test(c.link) ? c.link : null;
      const title = text(c.title, 80);
      if (typeof c.id !== "string" || !UUID.test(c.id) || !at || !link || !title) return null;
      const mine = (["going", "maybe", "no"] as const).find((a) => a === c.mine) ?? null;
      return {
        id: c.id,
        title,
        about: text(c.about, 500),
        at,
        minutes: Math.max(15, num(c.minutes, 240)),
        link,
        recording: typeof c.recording === "string" && RECORDING_LINK.test(c.recording) ? c.recording : null,
        chapter: typeof c.chapter === "string" && CHAPTER.test(c.chapter) ? c.chapter : null,
        cancelled: c.status === "cancelled",
        host: readChatFace(c.host),
        mine,
        going: num(c.going, 999),
        maybe: num(c.maybe, 999),
        people: (Array.isArray(c.people) ? c.people : [])
          .map(readChatFace)
          .filter((f): f is ChatFace => f !== null)
          .slice(0, 30),
      };
    })
    .filter((c): c is GroupClass => c !== null)
    .slice(0, 40);
}

export interface PlanMember extends ChatFace {
  me: boolean;
  done: string[];
}

export interface PlanWeek {
  week: string;
  chapters: string[];
  note: string;
  members: PlanMember[];
}

export interface GroupPlan {
  thisWeek: string;
  weeks: PlanWeek[];
}

const chapters = (value: unknown, max: number): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((x): x is string => typeof x === "string" && CHAPTER.test(x)))].slice(0, max)
    : [];

export function readPlan(value: unknown): GroupPlan | null {
  if (!isPlainObject(value) || value.status !== "ok") return null;
  const thisWeek = typeof value.this_week === "string" && DAY.test(value.this_week) ? value.this_week : null;
  if (!thisWeek) return null;
  const weeks = (Array.isArray(value.weeks) ? value.weeks : [])
    .filter(isPlainObject)
    .map((w): PlanWeek | null => {
      const week = typeof w.week === "string" && DAY.test(w.week) ? w.week : null;
      const list = chapters(w.chapters, 12);
      if (!week || list.length === 0) return null;
      const members = (Array.isArray(w.members) ? w.members : [])
        .filter(isPlainObject)
        .map((m): PlanMember | null => {
          const face = readChatFace(m);
          if (!face) return null;
          return { ...face, me: m.me === true, done: chapters(m.done, 12).filter((id) => list.includes(id)) };
        })
        .filter((m): m is PlanMember => m !== null)
        .slice(0, 20);
      return { week, chapters: list, note: text(w.note, 300), members };
    })
    .filter((w): w is PlanWeek => w !== null)
    .slice(0, 14);
  return { thisWeek, weeks };
}

export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function weekLabel(week: string, thisWeek: string): string {
  if (week === thisWeek) return "This week";
  if (week === addDays(thisWeek, 7)) return "Next week";
  if (week === addDays(thisWeek, -7)) return "Last week";
  const [y, m, d] = week.split("-").map(Number);
  return `Week of ${new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}`;
}

export interface ClassInput {
  title: string;
  about: string;
  at: string;
  minutes: number;
  link: string;
  chapter: string | null;
}

export const loadClasses = (groupId: string) => call("group_classes", { group_id: groupId }, readClasses);
export const createClass = (groupId: string, c: ClassInput) =>
  call(
    "class_create",
    {
      group_id: groupId,
      title: c.title,
      about: c.about,
      at: c.at,
      minutes: c.minutes,
      link: c.link,
      chapter: c.chapter,
    },
    status
  );
export const updateClass = (classId: string, c: ClassInput) =>
  call(
    "class_update",
    {
      class_id: classId,
      title: c.title,
      about: c.about,
      at: c.at,
      minutes: c.minutes,
      link: c.link,
      chapter: c.chapter,
    },
    status
  );
export const cancelClass = (classId: string) => call("class_cancel", { class_id: classId }, status);
export const saveRecording = (classId: string, recording: string) =>
  call("class_recording", { class_id: classId, recording }, status);
export const rsvpClass = (classId: string, answer: RsvpAnswer) =>
  call("class_rsvp", { class_id: classId, answer }, status);
export const loadPlan = (groupId: string) => call("group_plan", { group_id: groupId }, readPlan);
export const savePlan = (groupId: string, week: string, list: string[], note: string) =>
  call("plan_set", { group_id: groupId, week, chapters: list, note }, status);
export const savePlanProgress = (groupId: string, week: string, done: string[]) =>
  call("plan_progress", { group_id: groupId, week, done }, status);

export interface CatalogEntry {
  id: string;
  num: string;
  title: string;
  topic: string;
  href: string;
}

let catalog: Promise<CatalogEntry[]> | null = null;

export function loadCatalog(): Promise<CatalogEntry[]> {
  catalog ??= fetch("/api/chapters")
    .then((r) => (r.ok ? r.json() : []))
    .then((data: unknown) =>
      (Array.isArray(data) ? data : [])
        .filter(isPlainObject)
        .map((c) => ({
          id: typeof c.id === "string" && CHAPTER.test(c.id) ? c.id : "",
          num: text(c.num, 12),
          title: text(c.title, 120),
          topic: text(c.topic, 60),
          href: typeof c.href === "string" && c.href.startsWith("/") && !c.href.startsWith("//") ? c.href : "",
        }))
        .filter((c) => c.id && c.title && c.href)
    )
    .catch(() => {
      catalog = null;
      return [];
    });
  return catalog;
}
