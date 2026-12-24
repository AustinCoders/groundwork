import type { Box, El } from "@/lib/whiteboard/model";

export interface Walk {
  captions: string[];
  spans: Record<string, [number, number]>;
  focus: string[][];
  views: Box[];
}

export interface CompanyBoard {
  title: string;
  els: El[];
  walk?: Walk;
}

export const BOARD_SOURCES = ["design", "lld", "coding"] as const;

export type BoardSource = (typeof BOARD_SOURCES)[number];

export function boardPath(source: BoardSource, id: string): string {
  return `/company-boards/${source}/${id}`;
}

export function whiteboardLink(source: BoardSource, id: string): string {
  return `/whiteboard?from=${source}/${id}`;
}

export function parseSource(value: string | null): { source: BoardSource; id: string } | null {
  const match = /^(design|lld|coding)\/([a-z0-9-]{1,80})$/.exec(value ?? "");
  return match ? { source: match[1] as BoardSource, id: match[2] } : null;
}

export function visibleAt(walk: Walk, step: number, id: string): boolean {
  const span = walk.spans[id];
  return !span || (step >= span[0] && step <= span[1]);
}

export function isWalk(value: unknown): value is Walk {
  if (!value || typeof value !== "object") return false;
  const walk = value as Walk;
  return (
    Array.isArray(walk.captions) &&
    walk.captions.length > 0 &&
    walk.captions.every((caption) => typeof caption === "string") &&
    Array.isArray(walk.focus) &&
    Array.isArray(walk.views) &&
    walk.focus.length === walk.captions.length &&
    walk.views.length === walk.captions.length &&
    !!walk.spans &&
    typeof walk.spans === "object"
  );
}

export function clampStep(walk: Walk, step: number): number {
  return Math.min(walk.captions.length, Math.max(1, step));
}

export function walkKey(key: string): number | "exit" | null {
  if (key === "ArrowRight" || key === "ArrowDown") return 1;
  if (key === "ArrowLeft" || key === "ArrowUp") return -1;
  if (key === "Escape") return "exit";
  return null;
}

export function walkFraming(
  view: Box,
  near: Box | null,
  screen: { width: number; height: number } | null
): { box: Box; tight: boolean } {
  const whole = { ...view, y: view.y - 90, h: view.h + 320 };
  if (!screen) return { box: whole, tight: false };
  const readable = Math.min(screen.width / (whole.w + 160), screen.height / (whole.h + 200)) >= 0.55;
  if (readable || !near) return { box: whole, tight: false };
  if (screen.width < 720) return { box: { x: near.x, y: near.y - 90, w: near.w, h: near.h + 320 }, tight: true };
  return { box: { x: near.x - 260, y: near.y - 250, w: near.w + 520, h: near.h + 710 }, tight: false };
}
