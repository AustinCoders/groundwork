import { LANGUAGES, type LanguageKey } from "@/lib/codeLanguages";
import { canGrade, type HarnessLanguage } from "@/lib/polyglot/grade";
import { starterFor } from "@/lib/polyglot/starters";
import type { Polyglot } from "@/lib/polyglot/types";
import { templatesFor } from "@/lib/playgroundTemplates";

export const QUICK_LANGS: readonly LanguageKey[] = ["javascript", "typescript", "python", "sql", "html", "css"];

const LIVE_LANGS: readonly LanguageKey[] = ["javascript", "typescript", "html", "css"];
const INLINE_LANGS: readonly LanguageKey[] = ["javascript", "python", "ruby", "lua", "c", "cpp"];
const WARM_LANGS: readonly LanguageKey[] = ["c", "cpp", "ruby", "php", "lua"];
const DEBUG_LANGS: readonly LanguageKey[] = ["javascript", "typescript", "python"];
const HARNESS_KINDS: readonly string[] = ["python", "ruby", "php", "lua", "c", "cpp"];

export type WarmLanguage = "c" | "cpp" | "ruby" | "php" | "lua";

export const runsLive = (lang: LanguageKey) => LIVE_LANGS.includes(lang);
export const showsInlineResults = (lang: LanguageKey) => INLINE_LANGS.includes(lang);
export const canDebug = (lang: LanguageKey) => DEBUG_LANGS.includes(lang);
export const needsWarmUp = (lang: LanguageKey): lang is WarmLanguage => WARM_LANGS.includes(lang);
export const isHarnessKind = (kind: string | null): kind is HarnessLanguage =>
  kind !== null && HARNESS_KINDS.includes(kind);

export function needsCases(lang: LanguageKey, isFree: boolean): boolean {
  return !isFree && lang !== "javascript" && lang !== "sql";
}

export function gradesIn(lang: LanguageKey, polyglot: Polyglot | null): boolean {
  return polyglot?.ok === true && canGrade(lang, polyglot.signature);
}

export function showsSubmit(lang: LanguageKey, hasTests: boolean, polyglot: Polyglot | null): boolean {
  return hasTests && (lang === "javascript" || lang === "typescript" || gradesIn(lang, polyglot));
}

export function skippedIn(lang: LanguageKey, polyglot: Polyglot | null): number {
  return gradesIn(lang, polyglot) && polyglot?.ok ? polyglot.skipped : 0;
}

export interface StarterSource {
  isFree: boolean;
  title: string;
  starter: string;
}

export function starterIn(lang: LanguageKey, poly: Polyglot | null, source: StarterSource): string {
  if (source.isFree) return templatesFor(lang)[0]?.code ?? `${LANGUAGES[lang].comment} Playground — write anything.\n`;
  if (lang === "javascript" || lang === "sql") return lang === "sql" ? "" : source.starter;
  if (lang === "html" || lang === "css") return "";
  if (poly?.ok) return starterFor(lang, poly.signature, source.title);
  if (lang === "typescript") return source.starter;
  const c = LANGUAGES[lang].comment;
  return `${c} ${source.title}\n${c} ${poly ? poly.reason : "Loading…"}\n${c} Switch to JavaScript to solve it with its tests.\n`;
}

export function withFirstCaseCall(code: string, lang: LanguageKey, poly: Polyglot): string {
  const first = poly.ok ? poly.tests[0]?.cases[0] : undefined;
  if (!poly.ok || !first) return code;
  if (lang === "python")
    return `${code}\n${poly.signature.name}(*__import__("json").loads(${JSON.stringify(JSON.stringify(first.args))}))\n`;
  return `${code}\n${poly.signature.name}(${first.args.map((a) => JSON.stringify(a)).join(", ")});\n`;
}
