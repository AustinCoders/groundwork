import { commit, historyOf, redo, sameEls, undo, type El, type History } from "@/lib/whiteboard/model";

export type HistoryAction =
  | { type: "apply"; next: El[] }
  | { type: "coalesce"; next: El[]; merge: boolean }
  | { type: "replace"; next: El[] }
  | { type: "dropLast" }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset"; present: El[] };

export interface Touch {
  key: string;
  t: number;
}

export const COALESCE_MS = 900;

export function historyReducer(h: History, action: HistoryAction): History {
  switch (action.type) {
    case "apply":
      return action.next === h.present || sameEls(action.next, h.present) ? h : commit(h, action.next);
    case "coalesce":
      return action.merge ? { ...h, present: action.next, future: [] } : commit(h, action.next);
    case "replace":
      return { ...h, present: action.next };
    case "dropLast":
      return h.past.length ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [] } : h;
    case "undo":
      return undo(h);
    case "redo":
      return redo(h);
    case "reset":
      return historyOf(action.present);
  }
}

export function mergesWith(prev: Touch | null, key: string, now: number): boolean {
  return Boolean(prev && prev.key === key && now - prev.t < COALESCE_MS);
}
