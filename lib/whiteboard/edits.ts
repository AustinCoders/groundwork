import {
  duplicate,
  removeEls,
  restyle,
  routeArrows,
  setLocked,
  setRoute,
  textBox,
  type El,
  type Style,
} from "@/lib/whiteboard/model";

export const PASTE_OFFSET = 24;

export function pasteCopies(all: El[], source: El[], round: number): { els: El[]; created: string[] } {
  const ids = new Set(source.map((e) => e.id));
  const { els: withCopies, created } = duplicate(
    [...all, ...source.filter((s) => !all.some((a) => a.id === s.id))],
    ids,
    PASTE_OFFSET * round
  );
  const cleaned = withCopies.filter((e) => !(ids.has(e.id) && !all.some((a) => a.id === e.id)));
  return { els: routeArrows(cleaned, new Set(created)), created };
}

export function clipboardJson(els: El[]): string {
  return JSON.stringify({ type: "groundwork-board", version: 1, elements: els });
}

export function looksLikeBoard(text: string | undefined): boolean {
  return Boolean(text?.includes('"groundwork-board"'));
}

export function selectedEls(all: El[], sel: ReadonlySet<string>): El[] {
  return all.filter((el) => sel.has(el.id));
}

export function keptSelection(sel: ReadonlySet<string>, next: El[]): Set<string> {
  return new Set([...sel].filter((id) => next.some((e) => e.id === id)));
}

export function lockToggle(all: El[], sel: ReadonlySet<string>): { next: El[]; lock: boolean } {
  const lock = !all.filter((e) => sel.has(e.id)).every((e) => e.locked);
  return { next: setLocked(all, sel, lock), lock };
}

export type TextCommit =
  { kind: "none" } | { kind: "drop" } | { kind: "remove"; next: El[] } | { kind: "update"; next: El[] };

export function textCommit(all: El[], id: string, text: string, isFresh: boolean): TextCommit {
  const el = all.find((e) => e.id === id);
  if (!el) return { kind: "none" };
  if (el.kind === "text" && !text.trim())
    return isFresh ? { kind: "drop" } : { kind: "remove", next: removeEls(all, new Set([id])) };
  if ((el.text ?? "") === text) return { kind: "none" };
  const size = el.kind === "text" ? textBox(text, el.style.fontSize) : null;
  return {
    kind: "update",
    next: all.map((e) => (e.id === id ? { ...e, text, ...(size ? { w: size.w, h: size.h } : {}) } : e)),
  };
}

export function styledSelection(present: El[], sel: ReadonlySet<string>, patch: Partial<Style>): El[] {
  const next = patch.route ? setRoute(present, sel, patch.route) : restyle(present, sel, patch);
  if (!patch.fontSize || patch.opacity !== undefined) return next;
  return next.map((e) =>
    sel.has(e.id) && e.kind === "text" && e.text ? { ...e, ...textBox(e.text, e.style.fontSize) } : e
  );
}

export function opacityKey(sel: ReadonlySet<string>): string {
  return `opacity:${[...sel].join()}`;
}
