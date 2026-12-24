import { emailProblem, passwordChecks } from "./errors";
import type { LinkedIdentity } from "./session";

export const PROVIDER_NAME: Record<string, string> = {
  email: "Email and password",
  google: "Google",
  github: "GitHub",
};

export const SYNC_TEXT: Record<string, string> = {
  idle: "Up to date",
  syncing: "Syncing…",
  error: "Last sync failed",
  offline: "Offline: changes are kept and sent when you are back online",
  off: "Not syncing",
};

export const ACCOUNT_SECTIONS = [
  { id: "account-profile", label: "Profile", icon: "◉" },
  { id: "account-plan", label: "Interview plan", icon: "◎" },
  { id: "account-look", label: "Look and feel", icon: "✎" },
  { id: "account-sign-in", label: "Ways to sign in", icon: "⇄" },
  { id: "account-two-step", label: "Two-step sign-in", icon: "⛨" },
  { id: "account-security", label: "Sign-in activity", icon: "⚿" },
  { id: "account-emails", label: "Emails", icon: "✉" },
  { id: "account-notifications", label: "Notifications", icon: "🔔" },
  { id: "account-sync", label: "Sync and data", icon: "↻" },
  { id: "account-session", label: "Sign out", icon: "⏻" },
  { id: "account-delete", label: "Delete account", icon: "✕" },
] as const;

export type AccountSectionId = (typeof ACCOUNT_SECTIONS)[number]["id"];

export function mostVisibleSection(seen: ReadonlyMap<string, number>): string | null {
  let best: string | null = null;
  let ratio = 0;
  for (const section of ACCOUNT_SECTIONS) {
    const r = seen.get(section.id) ?? 0;
    if (r > ratio) {
      ratio = r;
      best = section.id;
    }
  }
  return best;
}

export function when(at: number | null): string {
  if (!at) return "not yet";
  return new Date(at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function sinceLabel(at: number | null, now: number = Date.now()): string {
  if (!at) return "not synced yet";
  const minutes = Math.round((now - at) / 60000);
  if (minutes < 1) return "synced just now";
  if (minutes < 60) return `synced ${minutes} min ago`;
  return `synced ${when(at)}`;
}

export function firstName(name: string): string {
  return name.split(/\s+/)[0] || name;
}

export function signInMethodsText(providers: readonly string[]): string {
  return providers.map((p) => PROVIDER_NAME[p] ?? p).join(", ") || "Email";
}

export interface LevelProgress {
  xpIntoLevel: number;
  xpForNextLevel: number;
  level: number;
}

export function levelPercent(stats: LevelProgress | null): number {
  return stats && stats.xpForNextLevel ? Math.round((stats.xpIntoLevel / stats.xpForNextLevel) * 100) : 0;
}

export function nextLevelText(stats: LevelProgress | null): string {
  return stats
    ? `${stats.xpForNextLevel - stats.xpIntoLevel} XP to level ${stats.level + 1}`
    : "Read a chapter to start";
}

export function exportFileName(at: Date): string {
  return `groundwork-data-${at.toISOString().slice(0, 10)}.json`;
}

export function groupSecret(secret: string): string {
  return secret.replace(/(.{4})/g, "$1 ").trim();
}

export function passwordChecklist(password: string): string {
  return passwordChecks(password)
    .map((c) => `${c.met ? "●" : "○"} ${c.label}`)
    .join("   ");
}

export function passwordSavedText(setting: boolean): string {
  return setting ? "Password set. You can now sign in with your email too." : "Password changed.";
}

export function sameEmail(email: string, current: string): boolean {
  return email.trim().toLowerCase() === current.toLowerCase();
}

export function emailChangeSentText(current: string, email: string): string {
  return `We sent a link to ${current} and to ${email.trim()}. Open both and the change is done.`;
}

export interface MethodRow {
  id: string;
  name: string;
}

export function methodRows(providers: readonly string[]): MethodRow[] {
  return [
    { id: "email", name: "Email and password" },
    ...providers.map((id) => ({ id, name: PROVIDER_NAME[id] ?? id })),
  ];
}

export function methodStatus(row: MethodRow, identities: readonly LinkedIdentity[] | null): string {
  if (identities === null) return "Checking…";
  const found = identities.find((item) => item.provider === row.id);
  if (found) return `Connected${found.email ? ` as ${found.email}` : ""}`;
  return row.id === "email" ? "No password yet. Set one below to sign in with your email." : "Not connected";
}

export function canRemoveMethod(row: MethodRow, identities: readonly LinkedIdentity[]): boolean {
  return identities.some((item) => item.provider === row.id) && row.id !== "email" && identities.length > 1;
}

export function emailChangeProblem(email: string, current: string): string | null {
  return emailProblem(email) ?? (sameEmail(email, current) ? "That is already your email." : null);
}
