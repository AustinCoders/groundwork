export const CERT_TRACKS = [
  { id: "javascript", title: "JavaScript", topic: "js" },
  { id: "react", title: "React", topic: "react" },
  { id: "dsa", title: "Data Structures and Algorithms", topic: "dsa" },
  { id: "system-design", title: "System Design", topic: "system-design" },
  { id: "git", title: "Git", topic: "git" },
] as const;

export type CertTrackId = (typeof CERT_TRACKS)[number]["id"];

export const CERT_ISSUER = "Groundwork by Austin Coders";
export const CERT_CODE = /^[A-HJ-NP-Z2-9]{10}$/;

export interface CertTrack {
  id: CertTrackId;
  title: string;
  href: string;
  chapters: string[];
  minutes: number;
}

export interface Certificate {
  code: string;
  track: CertTrackId;
  title: string;
  name: string;
  chapters: number;
  minutes: number;
  issuedAt: string;
  revoked: boolean;
}

export function isCertTrack(value: unknown): value is CertTrackId {
  return CERT_TRACKS.some((t) => t.id === value);
}

export function formatCode(code: string): string {
  return CERT_CODE.test(code) ? `GW-${code.slice(0, 5)}-${code.slice(5)}` : code;
}

export function parseCode(input: string): string | null {
  const plain = input
    .toUpperCase()
    .replace(/^GW-?/, "")
    .replace(/[^A-Z0-9]/g, "");
  return CERT_CODE.test(plain) ? plain : null;
}

const text = (value: unknown, max: number): string =>
  typeof value === "string"
    ? value
        .replace(/[\u0000-\u001f\u007f]/g, " ")
        .trim()
        .slice(0, max)
    : "";

const whole = (value: unknown, max: number): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.min(max, Math.floor(value)) : 0;

export function readCertificate(value: unknown): Certificate | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const code = typeof v.code === "string" ? v.code : "";
  const issuedAt = typeof v.issued_at === "string" && !Number.isNaN(Date.parse(v.issued_at)) ? v.issued_at : null;
  const name = text(v.name, 60);
  if (!CERT_CODE.test(code) || !isCertTrack(v.track) || !issuedAt || name.length < 2) return null;
  return {
    code,
    track: v.track,
    title: text(v.title, 80) || CERT_TRACKS.find((t) => t.id === v.track)!.title,
    name,
    chapters: whole(v.chapters, 10_000),
    minutes: whole(v.minutes, 1_000_000),
    issuedAt,
    revoked: v.revoked === true,
  };
}

export function certNameProblem(name: string): string | null {
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length < 2) return "Write the name you want on the certificate.";
  if (clean.length > 60) return "Keep the name under 60 characters.";
  if (/[<>{}[\]\\/@#$%^*=+|~`_]|https?:|\d{3,}/i.test(clean)) return "Use your name only, without links or symbols.";
  return null;
}

export function hoursLabel(minutes: number): string {
  const hours = Math.round(minutes / 60);
  return hours <= 1 ? "about an hour" : `about ${hours} hours`;
}

export function certUrl(origin: string, code: string): string {
  return `${origin.replace(/\/$/, "")}/certificate/${code}`;
}

export function linkedInUrl(cert: Certificate, origin: string): string {
  const issued = new Date(cert.issuedAt);
  const query = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: `${cert.title} track`,
    organizationName: CERT_ISSUER,
    issueYear: String(issued.getUTCFullYear()),
    issueMonth: String(issued.getUTCMonth() + 1),
    certUrl: certUrl(origin, cert.code),
    certId: formatCode(cert.code),
  });
  return `https://www.linkedin.com/profile/add?${query.toString()}`;
}

export function missingChapters(required: string[], done: (id: string) => boolean): string[] {
  return required.filter((id) => !done(id));
}
