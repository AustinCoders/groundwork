import { store } from "@/lib/storage";

export const EDITOR_HEIGHT_KEY = "jsnotes:editor-height";
export const LIVE_KEY = "jsnotes:playground-live";
export const STDIN_KEY = "groundwork:playground:stdin";

export const DEFAULT_EDITOR_HEIGHT = 430;
export const EDITOR_HEIGHT_MIN = 220;
export const EDITOR_HEIGHT_MAX = 900;
export const EDITOR_HEIGHT_STEP = 20;

const STORED_HEIGHT_MIN = 160;
const STORED_HEIGHT_MAX = 2000;

export function languageKey(exerciseId: string): string {
  return `jsnotes:lang:${exerciseId}`;
}

export function readText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function readHeight(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= STORED_HEIGHT_MIN && value <= STORED_HEIGHT_MAX
    ? value
    : DEFAULT_EDITOR_HEIGHT;
}

export function clampEditorHeight(height: number): number {
  return Math.min(EDITOR_HEIGHT_MAX, Math.max(EDITOR_HEIGHT_MIN, height));
}

export function savedText(key: string, fallback = ""): string {
  return readText(store.get<unknown>(key, fallback), fallback);
}

export function savedHeight(): number {
  return readHeight(store.get<unknown>(EDITOR_HEIGHT_KEY, DEFAULT_EDITOR_HEIGHT));
}

export function savedLive(): boolean {
  return store.get<unknown>(LIVE_KEY, false) === true;
}
