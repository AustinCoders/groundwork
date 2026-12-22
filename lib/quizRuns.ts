import { useSyncExternalStore } from "react";
import type { QuizBankId } from "@/content/quizzes/types";
import { isQuizBankId, QUIZ_ITEM_ID } from "@/lib/quizBanks";
import { isPlainObject, store } from "@/lib/storage";

export const RUNS_KEY = "groundwork:quiz-runs";
const MAX_RUNS = 100;

export interface QuizRun {
  id: string;
  bank: QuizBankId | "mixed";
  score: number;
  total: number;
  seconds: number;
  at: number;
  missed: string[];
}

function readRun(value: unknown): QuizRun | null {
  if (!isPlainObject(value)) return null;
  const { id, bank, score, total, seconds, at, missed } = value;
  if (typeof id !== "string" || id.length > 40) return null;
  if (bank !== "mixed" && !isQuizBankId(bank)) return null;
  const n = (v: unknown, max: number) =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max ? Math.floor(v) : null;
  const s = n(score, 1000);
  const t = n(total, 1000);
  const sec = n(seconds, 86_400);
  const when = n(at, 1e14);
  if (s === null || t === null || t === 0 || s > t || sec === null || when === null) return null;
  const miss = Array.isArray(missed)
    ? missed.filter((m): m is string => typeof m === "string" && QUIZ_ITEM_ID.test(m)).slice(0, 100)
    : [];
  return { id, bank, score: s, total: t, seconds: sec, at: when, missed: miss };
}

let cachedRaw: string | null | undefined;
let cached: QuizRun[] = [];
const listeners = new Set<() => void>();

export function readRuns(): QuizRun[] {
  if (typeof window === "undefined") return [];
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(RUNS_KEY);
  } catch {
    raw = null;
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  const parsed = raw ? store.get<unknown>(RUNS_KEY, []) : [];
  cached = (Array.isArray(parsed) ? parsed : [])
    .map(readRun)
    .filter((r): r is QuizRun => r !== null)
    .sort((a, b) => a.at - b.at)
    .slice(-MAX_RUNS);
  return cached;
}

export function saveRun(run: QuizRun): void {
  store.set(RUNS_KEY, [...readRuns(), run].slice(-MAX_RUNS));
  cachedRaw = undefined;
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === RUNS_KEY || e.key === null) {
      cachedRaw = undefined;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

const NONE: QuizRun[] = [];

export function useRuns(): QuizRun[] {
  return useSyncExternalStore(subscribe, readRuns, () => NONE);
}
