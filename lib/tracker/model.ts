import { createRecordStore } from "@/lib/recordStore";
import { isPlainObject } from "@/lib/storage";

export const STAGES = [
  { id: "wishlist", label: "Wishlist", hint: "Want to apply" },
  { id: "applied", label: "Applied", hint: "Waiting to hear" },
  { id: "test", label: "Online test", hint: "Assessment or take-home" },
  { id: "interviewing", label: "Interviewing", hint: "Rounds in progress" },
  { id: "offer", label: "Offer", hint: "Deciding" },
  { id: "closed", label: "Closed", hint: "Done either way" },
] as const;

export type Stage = (typeof STAGES)[number]["id"];

export const OUTCOMES = [
  { id: "accepted", label: "Accepted the offer" },
  { id: "declined", label: "Declined the offer" },
  { id: "rejected", label: "Rejected" },
  { id: "withdrew", label: "Withdrew" },
  { id: "ghosted", label: "No reply" },
] as const;

export type Outcome = (typeof OUTCOMES)[number]["id"];

export const ROUND_STATUS = [
  { id: "planned", label: "Planned" },
  { id: "passed", label: "Cleared" },
  { id: "failed", label: "Did not clear" },
  { id: "cancelled", label: "Cancelled" },
] as const;

export type RoundStatus = (typeof ROUND_STATUS)[number]["id"];

export interface Round {
  id: string;
  name: string;
  at: string;
  status: RoundStatus;
  notes: string;
}

export interface Application {
  company: string;
  companyId: string;
  role: string;
  stage: Stage;
  outcome: Outcome | "";
  applied: string;
  link: string;
  referral: string;
  salary: string;
  notes: string;
  rounds: Round[];
  at: number;
  deleted?: true;
}

export const LIMITS = {
  company: 80,
  role: 100,
  link: 500,
  referral: 100,
  salary: 200,
  notes: 4000,
  roundName: 80,
  roundNotes: 1000,
  rounds: 20,
};

const stageIds = new Set<string>(STAGES.map((st) => st.id));
const outcomeIds = new Set<string>(OUTCOMES.map((o) => o.id));
const statusIds = new Set<string>(ROUND_STATUS.map((r) => r.id));

const clip = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, max) : "";

export function cleanLink(v: unknown): string {
  const raw = clip(v, LIMITS.link).trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;

function readRound(value: unknown): Round | null {
  if (!isPlainObject(value)) return null;
  const id = clip(value.id, 40);
  if (!/^[a-z0-9]{4,40}$/.test(id)) return null;
  const at = clip(value.at, 16);
  const status = clip(value.status, 20);
  return {
    id,
    name: clip(value.name, LIMITS.roundName),
    at: DATETIME.test(at) ? at : "",
    status: statusIds.has(status) ? (status as RoundStatus) : "planned",
    notes: clip(value.notes, LIMITS.roundNotes),
  };
}

export function readApplication(value: unknown): Application | null {
  if (!isPlainObject(value)) return null;
  const at = typeof value.at === "number" && Number.isFinite(value.at) && value.at >= 0 ? value.at : null;
  if (at === null) return null;
  const blank: Application = {
    company: "",
    companyId: "",
    role: "",
    stage: "wishlist",
    outcome: "",
    applied: "",
    link: "",
    referral: "",
    salary: "",
    notes: "",
    rounds: [],
    at,
  };
  if (value.deleted === true) return { ...blank, deleted: true };
  const company = clip(value.company, LIMITS.company).trim();
  if (!company) return null;
  const stage = clip(value.stage, 20);
  const outcome = clip(value.outcome, 20);
  const applied = clip(value.applied, 10);
  const companyId = clip(value.companyId, 40);
  return {
    ...blank,
    company,
    companyId: /^[a-z0-9-]{1,40}$/.test(companyId) ? companyId : "",
    role: clip(value.role, LIMITS.role),
    stage: stageIds.has(stage) ? (stage as Stage) : "wishlist",
    outcome: outcomeIds.has(outcome) ? (outcome as Outcome) : "",
    applied: DATE.test(applied) ? applied : "",
    link: cleanLink(value.link),
    referral: clip(value.referral, LIMITS.referral),
    salary: clip(value.salary, LIMITS.salary),
    notes: clip(value.notes, LIMITS.notes),
    rounds: Array.isArray(value.rounds)
      ? value.rounds
          .slice(0, LIMITS.rounds)
          .map(readRound)
          .filter((r): r is Round => r !== null)
      : [],
  };
}

export const tracker = createRecordStore("groundwork:tracker", readApplication, 500);

export function roundTime(round: Round): number | null {
  if (!round.at) return null;
  const t = Date.parse(round.at.length === 10 ? `${round.at}T09:00` : round.at);
  return Number.isFinite(t) ? t : null;
}

export function nextRound(app: Application, now: number): { round: Round; time: number } | null {
  let best: { round: Round; time: number } | null = null;
  for (const round of app.rounds) {
    if (round.status !== "planned") continue;
    const time = roundTime(round);
    if (time === null || time < now - 2 * 3600_000) continue;
    if (!best || time < best.time) best = { round, time };
  }
  return best;
}

export interface TrackerStats {
  active: number;
  applied: number;
  heardBack: number;
  interviews: number;
  offers: number;
}

export function trackerStats(apps: Application[], now: number): TrackerStats {
  const weekEnd = now + 7 * 86_400_000;
  let active = 0;
  let applied = 0;
  let heardBack = 0;
  let interviews = 0;
  let offers = 0;
  for (const a of apps) {
    if (a.stage !== "closed" && a.stage !== "wishlist") active++;
    if (a.stage !== "wishlist") applied++;
    if (
      ["test", "interviewing", "offer"].includes(a.stage) ||
      a.outcome === "accepted" ||
      a.outcome === "declined" ||
      a.outcome === "rejected" ||
      a.rounds.length > 0
    )
      heardBack++;
    if (a.stage === "offer" || a.outcome === "accepted" || a.outcome === "declined") offers++;
    for (const r of a.rounds) {
      const t = roundTime(r);
      if (r.status === "planned" && t !== null && t >= now - 2 * 3600_000 && t <= weekEnd) interviews++;
    }
  }
  return { active, applied, heardBack, interviews, offers };
}

export function newKey(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 32);
}
