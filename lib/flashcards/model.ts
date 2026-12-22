import { createRecordStore } from "@/lib/recordStore";
import { isPlainObject } from "@/lib/storage";

export type Grade = "again" | "hard" | "good" | "easy";

export interface CardState {
  due: number;
  ivl: number;
  ease: number;
  reps: number;
  lapses: number;
  at: number;
}

export interface MyCard {
  deck: string;
  front: string;
  back: string;
  at: number;
  deleted?: true;
}

export interface MyDeck {
  name: string;
  at: number;
  deleted?: true;
}

export interface Card {
  id: string;
  deck: string;
  front: string;
  code?: string;
  back: string;
  extra?: string;
  mine?: boolean;
}

export interface Deck {
  id: string;
  name: string;
  blurb: string;
  mine?: boolean;
  cards: Card[];
}

export const DAY = 86_400_000;
const MIN_EASE = 1.3;
const MAX_IVL = 3650;
export const NEW_PER_DAY = 15;
export const FRONT_MAX = 600;
export const BACK_MAX = 2000;

const finite = (v: unknown, min: number, max: number): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : null;

export function readCardState(value: unknown): CardState | null {
  if (!isPlainObject(value)) return null;
  const due = finite(value.due, 0, 1e14);
  const ivl = finite(value.ivl, 0, MAX_IVL);
  const ease = finite(value.ease, MIN_EASE, 4);
  const reps = finite(value.reps, 0, 100_000);
  const lapses = finite(value.lapses, 0, 100_000);
  const at = finite(value.at, 0, 1e14);
  if (due === null || ivl === null || ease === null || reps === null || lapses === null || at === null) return null;
  return { due, ivl, ease, reps: Math.floor(reps), lapses: Math.floor(lapses), at };
}

const clip = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, max) : "";

export function readMyCard(value: unknown): MyCard | null {
  if (!isPlainObject(value)) return null;
  const at = finite(value.at, 0, 1e14);
  const deck = clip(value.deck, 40);
  if (at === null || !/^d[a-z0-9]{4,30}$/.test(deck)) return null;
  if (value.deleted === true) return { deck, front: "", back: "", at, deleted: true };
  const front = clip(value.front, FRONT_MAX).trim();
  const back = clip(value.back, BACK_MAX).trim();
  if (!front || !back) return null;
  return { deck, front, back, at };
}

export function readMyDeck(value: unknown): MyDeck | null {
  if (!isPlainObject(value)) return null;
  const at = finite(value.at, 0, 1e14);
  if (at === null) return null;
  if (value.deleted === true) return { name: "", at, deleted: true };
  const name = clip(value.name, 60).trim();
  return name ? { name, at } : null;
}

export const cardStates = createRecordStore("groundwork:cards", readCardState, 20_000);
export const myCards = createRecordStore("groundwork:my-cards", readMyCard, 5000);
export const myDecks = createRecordStore("groundwork:my-decks", readMyDeck, 200);

export function newId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  return `${prefix}${Date.now().toString(36)}${rand}`.slice(0, 32);
}

export function schedule(prev: CardState | undefined, grade: Grade, now: number): CardState {
  const base: CardState = prev ?? { due: now, ivl: 0, ease: 2.5, reps: 0, lapses: 0, at: now };
  let { ivl, ease, lapses } = base;
  const reps = base.reps + 1;
  if (grade === "again") {
    lapses += base.reps > 0 ? 1 : 0;
    ease = Math.max(MIN_EASE, ease - 0.2);
    return { due: now + 60_000, ivl: 0, ease, reps, lapses, at: now };
  }
  if (grade === "hard") {
    ease = Math.max(MIN_EASE, ease - 0.15);
    ivl = ivl === 0 ? 1 : Math.max(ivl + 1, Math.round(ivl * 1.2));
  } else if (grade === "good") {
    ivl = ivl === 0 ? 1 : ivl === 1 ? 3 : Math.round(ivl * ease);
  } else {
    ease = Math.min(4, ease + 0.15);
    ivl = ivl === 0 ? 4 : Math.round(Math.max(ivl + 1, ivl * ease * 1.3));
  }
  ivl = Math.min(MAX_IVL, ivl);
  return {
    due: startOfDay(now) + ivl * DAY + 4 * 3600_000,
    ivl,
    ease: Math.round(ease * 100) / 100,
    reps,
    lapses,
    at: now,
  };
}

export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function nextLabel(state: CardState | undefined, grade: Grade, now: number): string {
  const next = schedule(state, grade, now);
  if (next.ivl === 0) return "1 min";
  if (next.ivl === 1) return "1 day";
  if (next.ivl < 30) return `${next.ivl} days`;
  if (next.ivl < 365) return `${Math.round(next.ivl / 30)} mo`;
  return `${Math.round((next.ivl / 365) * 10) / 10} yr`;
}

export interface DeckStats {
  total: number;
  fresh: number;
  due: number;
  learned: number;
  mature: number;
}

export function deckStats(deck: Deck, states: Readonly<Record<string, CardState>>, now: number): DeckStats {
  let fresh = 0;
  let due = 0;
  let learned = 0;
  let mature = 0;
  for (const c of deck.cards) {
    const s = states[c.id];
    if (!s) {
      fresh++;
      continue;
    }
    learned++;
    if (s.ivl >= 21) mature++;
    if (s.due <= now) due++;
  }
  return { total: deck.cards.length, fresh, due, learned, mature };
}

export function introducedToday(states: Readonly<Record<string, CardState>>, ids: Set<string>, now: number): number {
  const start = startOfDay(now);
  let n = 0;
  for (const id of ids) {
    const s = states[id];
    if (s && s.reps === 1 && s.at >= start) n++;
  }
  return n;
}

export function buildQueue(
  deck: Deck,
  states: Readonly<Record<string, CardState>>,
  now: number,
  newLimit = NEW_PER_DAY
): Card[] {
  const due = deck.cards
    .filter((c) => states[c.id] && states[c.id].due <= now)
    .sort((a, b) => states[a.id].due - states[b.id].due);
  const ids = new Set(deck.cards.map((c) => c.id));
  const room = Math.max(0, newLimit - introducedToday(states, ids, now));
  const fresh = deck.cards.filter((c) => !states[c.id]).slice(0, room);
  return [...due, ...fresh];
}

export function customDecks(decks: Readonly<Record<string, MyDeck>>, cards: Readonly<Record<string, MyCard>>): Deck[] {
  return Object.entries(decks)
    .filter(([, d]) => !d.deleted)
    .sort((a, b) => a[1].at - b[1].at)
    .map(([id, d]) => ({
      id,
      name: d.name,
      blurb: "Your own cards.",
      mine: true,
      cards: Object.entries(cards)
        .filter(([, c]) => c.deck === id && !c.deleted)
        .sort((a, b) => a[1].at - b[1].at)
        .map(([cid, c]) => ({ id: cid, deck: id, front: c.front, back: c.back, mine: true })),
    }));
}

export function idStats(
  ids: readonly string[],
  states: Readonly<Record<string, CardState>>,
  now: number,
  newLimit = NEW_PER_DAY
): DeckStats & { newToday: number } {
  let fresh = 0;
  let due = 0;
  let learned = 0;
  let mature = 0;
  for (const id of ids) {
    const st = states[id];
    if (!st) {
      fresh++;
      continue;
    }
    learned++;
    if (st.ivl >= 21) mature++;
    if (st.due <= now) due++;
  }
  const room = Math.max(0, newLimit - introducedToday(states, new Set(ids), now));
  return { total: ids.length, fresh, due, learned, mature, newToday: Math.min(fresh, room) };
}

export function reviewedToday(states: Readonly<Record<string, CardState>>, now: number): number {
  const start = startOfDay(now);
  let n = 0;
  for (const st of Object.values(states)) if (st.at >= start && st.reps > 0) n++;
  return n;
}
