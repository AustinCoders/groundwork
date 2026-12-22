import { isPlainObject } from "@/lib/storage";
import { isCertTrack, readCertificate, type Certificate, type CertTrackId } from "@/lib/certificates";
import { call } from "./social";

export interface SyncedTrack {
  track: CertTrackId;
  total: number;
  synced: number;
}

export interface CertStatus {
  tracks: SyncedTrack[];
  mine: Certificate[];
}

const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.min(10_000, Math.floor(value)) : 0;

export function readCertStatus(value: unknown): CertStatus | null {
  if (!isPlainObject(value) || value.status !== "ok") return null;
  const tracks = (Array.isArray(value.tracks) ? value.tracks : [])
    .filter(isPlainObject)
    .filter((t) => isCertTrack(t.track))
    .map((t) => ({ track: t.track as CertTrackId, total: count(t.total), synced: count(t.synced) }));
  const mine = (Array.isArray(value.mine) ? value.mine : [])
    .map(readCertificate)
    .filter((c): c is Certificate => c !== null);
  return { tracks, mine };
}

export type IssueResult =
  | { status: "issued"; certificate: Certificate }
  | { status: "incomplete"; missing: number; total: number }
  | { status: "bad_name" | "slow" | "not_found" | "error" };

export function readIssue(value: unknown): IssueResult {
  if (!isPlainObject(value)) return { status: "error" };
  if (value.status === "issued") {
    const certificate = readCertificate(value.certificate);
    return certificate ? { status: "issued", certificate } : { status: "error" };
  }
  if (value.status === "incomplete")
    return { status: "incomplete", missing: count(value.missing), total: count(value.total) };
  if (value.status === "bad_name" || value.status === "slow" || value.status === "not_found")
    return { status: value.status };
  return { status: "error" };
}

export const loadCertStatus = () => call("cert_status", undefined, readCertStatus);
export const issueCertificate = (track: CertTrackId, name: string) =>
  call("cert_issue", { track, name: name.trim().replace(/\s+/g, " ") }, readIssue);
