import { LANG_ORDER, LANGUAGES, type LanguageKey } from "@/lib/codeLanguages";
import { PAGE_SCRIPT } from "@/lib/playgroundTemplates";
import { langForName, makeFile, starterCode, uniqueName, type PgFile, type Project } from "@/lib/playgroundProject";

export interface Opened {
  project: Project;
  file: PgFile;
}

export interface SharedFile {
  name: string;
  lang: LanguageKey;
  code: string;
}

export const CLOSED_UNDO_MS = 10_000;

const baseName = (name: string) => name.replace(/\.[^.]+$/, "");

export function activeFileOf(project: Project | null): PgFile | null {
  return project?.files.find((f) => f.id === project.active) ?? null;
}

export function isTouched(file: PgFile): boolean {
  return Boolean(file.code.trim()) && !LANG_ORDER.some((l) => starterCode(l) === file.code);
}

export function withCode(project: Project, code: string): Project {
  return { ...project, files: project.files.map((f) => (f.id === project.active ? { ...f, code } : f)) };
}

export function newPage(files: PgFile[]): Opened {
  const page = makeFile(files, "html", undefined, "index");
  const next = [...files, page];
  if (!next.some((f) => f.name === "style.css")) next.push(makeFile(next, "css", undefined, "style"));
  if (!next.some((f) => f.name === "script.js")) next.push(makeFile(next, "javascript", PAGE_SCRIPT, "script"));
  return { project: { files: next, active: page.id }, file: page };
}

export function openLanguageIn(project: Project, lang: LanguageKey): Opened | null {
  if (activeFileOf(project)?.lang === lang) return null;
  const existing = project.files.find((f) => f.lang === lang);
  if (existing) return { project, file: existing };
  if (lang === "html") return newPage(project.files);
  const file = makeFile(project.files, lang, undefined, lang === "css" ? "style" : "scratch");
  return { project: { ...project, files: [...project.files, file] }, file };
}

export function withFile(project: Project, file: PgFile): Opened {
  return { project: { ...project, files: [...project.files, file] }, file };
}

export function createdFile(project: Project, name: string, lang: LanguageKey): Opened {
  return withFile(project, { ...makeFile(project.files, lang), name });
}

export function reopenedRun(project: Project, run: { file: string; lang: LanguageKey; code: string }): Opened {
  return withFile(project, makeFile(project.files, run.lang, run.code, `${baseName(run.file)}-earlier`));
}

export function withShared(project: Project, shared: readonly SharedFile[]): Opened & { added: PgFile[] } {
  const files = [...project.files];
  const added = shared.map((f) => {
    const file = { ...makeFile(files, f.lang, f.code, baseName(f.name) || "shared") };
    files.push(file);
    return file;
  });
  return { project: { ...project, files }, file: added[0], added };
}

export function withReopened(project: Project, closed: readonly PgFile[]): Opened {
  const files = [...project.files];
  const back = closed.map((f) => {
    const file = { ...f, name: uniqueName(files, baseName(f.name), LANGUAGES[f.lang].ext) };
    files.push(file);
    return file;
  });
  return { project: { ...project, files }, file: back[0] };
}

export type Closing =
  | { kind: "kept"; project: Project; closed: PgFile[] }
  | { kind: "moved"; project: Project; file: PgFile; closed: PgFile[] };

export function withoutFile(project: Project, id: string): Closing | null {
  const file = project.files.find((f) => f.id === id);
  if (!file || project.files.length < 2) return null;
  const index = project.files.indexOf(file);
  const files = project.files.filter((f) => f.id !== id);
  if (id !== project.active) return { kind: "kept", project: { ...project, files }, closed: [file] };
  return {
    kind: "moved",
    project: { ...project, files },
    file: files[Math.min(index, files.length - 1)],
    closed: [file],
  };
}

export function withoutFiles(project: Project, ids: readonly string[], fallback: LanguageKey): Closing | null {
  const closing = project.files.filter((f) => ids.includes(f.id));
  if (!closing.length) return null;
  const kept = project.files.filter((f) => !ids.includes(f.id));
  const files = kept.length ? kept : [makeFile([], fallback)];
  const file = files.find((f) => f.id === project.active) ?? files[0];
  return { kind: "moved", project: { ...project, files }, file, closed: closing.filter(isTouched) };
}

export function cleanFileName(name: string): string {
  return name.trim().replace(/[\\/]/g, "");
}

export function withRenamed(
  project: Project,
  id: string,
  name: string
): { project: Project; file: PgFile; languageChanged: boolean } | null {
  const file = project.files.find((f) => f.id === id);
  const clean = cleanFileName(name);
  if (!file || !clean || clean === file.name || project.files.some((f) => f.id !== id && f.name === clean)) return null;
  const lang = langForName(clean) ?? file.lang;
  const renamed = { ...file, name: clean, lang };
  return {
    project: { ...project, files: project.files.map((f) => (f.id === id ? renamed : f)) },
    file: renamed,
    languageChanged: lang !== file.lang,
  };
}

export function closePrompt(files: readonly PgFile[]): { title: string; written: PgFile[]; label: string } {
  const written = files.filter(isTouched);
  return {
    title: files.length === 1 ? `Close ${files[0].name}?` : `Close ${files.length} files?`,
    written,
    label: files.length === 1 ? "Close file" : "Close files",
  };
}

export function reopenLabel(closed: readonly PgFile[]): string {
  return closed.length === 1 ? closed[0].name : `${closed.length} files`;
}

export function shareLinkFiles(project: Project): SharedFile[] {
  return project.files.map(({ name, lang, code }) => ({ name, lang, code }));
}

export const SHARE_URL_LIMIT = 60_000;

export type ShareState = "idle" | "copied" | "failed" | "too-big";

export function shareLabel(state: ShareState): string {
  if (state === "copied") return "Link copied";
  if (state === "failed") return "Could not copy";
  if (state === "too-big") return "Too big for a link";
  return "Share";
}
