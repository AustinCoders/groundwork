import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readCertStatus, readIssue } from "@/lib/account/certificates";
import {
  CERT_TRACKS,
  certNameProblem,
  formatCode,
  hoursLabel,
  linkedInUrl,
  parseCode,
  readCertificate,
} from "@/lib/certificates";
import { certTracks } from "@/lib/certTracks";

const RAW = {
  code: "AB2CD3EF4G",
  track: "react",
  title: "React",
  name: "Asha Rao",
  chapters: 57,
  minutes: 495,
  issued_at: "2026-12-22T10:00:00.000Z",
  revoked: false,
};

describe("certificate codes", () => {
  it("prints and reads codes in the GW-XXXXX-XXXXX form", () => {
    expect(formatCode("AB2CD3EF4G")).toBe("GW-AB2CD-3EF4G");
    expect(parseCode("gw-ab2cd-3ef4g")).toBe("AB2CD3EF4G");
    expect(parseCode("AB2CD3EF4G")).toBe("AB2CD3EF4G");
  });

  it("rejects codes with letters that are easy to misread or the wrong length", () => {
    expect(parseCode("AB2CD3EF4O")).toBeNull();
    expect(parseCode("AB2CD3EF41")).toBeNull();
    expect(parseCode("AB2CD")).toBeNull();
  });
});

describe("reading a certificate", () => {
  it("keeps a well-formed certificate", () => {
    expect(readCertificate(RAW)).toEqual({
      code: "AB2CD3EF4G",
      track: "react",
      title: "React",
      name: "Asha Rao",
      chapters: 57,
      minutes: 495,
      issuedAt: "2026-12-22T10:00:00.000Z",
      revoked: false,
    });
  });

  it("drops unknown tracks, bad codes and missing names", () => {
    expect(readCertificate({ ...RAW, track: "cobol" })).toBeNull();
    expect(readCertificate({ ...RAW, code: "short" })).toBeNull();
    expect(readCertificate({ ...RAW, name: "" })).toBeNull();
    expect(readCertificate({ ...RAW, issued_at: "yesterday" })).toBeNull();
  });

  it("reads the status and issue answers from the database", () => {
    expect(
      readCertStatus({ status: "ok", tracks: [{ track: "git", total: 18, synced: 17 }, { track: "x" }], mine: [RAW] })
    ).toMatchObject({ tracks: [{ track: "git", total: 18, synced: 17 }], mine: [{ code: "AB2CD3EF4G" }] });
    expect(readIssue({ status: "incomplete", missing: 2, total: 18 })).toEqual({
      status: "incomplete",
      missing: 2,
      total: 18,
    });
    expect(readIssue({ status: "issued", certificate: RAW })).toMatchObject({ status: "issued" });
    expect(readIssue({ status: "issued", certificate: { ...RAW, code: "x" } })).toEqual({ status: "error" });
  });
});

describe("names on certificates", () => {
  it("accepts ordinary names and refuses links, symbols and long text", () => {
    expect(certNameProblem("Asha Rao")).toBeNull();
    expect(certNameProblem("Anne-Marie O'Neil")).toBeNull();
    expect(certNameProblem("A")).not.toBeNull();
    expect(certNameProblem("visit https://spam.example")).not.toBeNull();
    expect(certNameProblem("<b>Asha</b>")).not.toBeNull();
    expect(certNameProblem("x".repeat(61))).not.toBeNull();
  });
});

describe("sharing a certificate", () => {
  it("builds a LinkedIn add-to-profile link with the issuer, date and credential", () => {
    const cert = readCertificate(RAW)!;
    const url = new URL(linkedInUrl(cert, "https://groundwork.austincoders.com"));
    expect(url.origin + url.pathname).toBe("https://www.linkedin.com/profile/add");
    expect(url.searchParams.get("startTask")).toBe("CERTIFICATION_NAME");
    expect(url.searchParams.get("name")).toBe("React track");
    expect(url.searchParams.get("organizationName")).toBe("Groundwork by Austin Coders");
    expect(url.searchParams.get("issueYear")).toBe("2026");
    expect(url.searchParams.get("issueMonth")).toBe("12");
    expect(url.searchParams.get("certUrl")).toBe("https://groundwork.austincoders.com/certificate/AB2CD3EF4G");
    expect(url.searchParams.get("certId")).toBe("GW-AB2CD-3EF4G");
  });

  it("rounds reading time to hours", () => {
    expect(hoursLabel(495)).toBe("about 8 hours");
    expect(hoursLabel(40)).toBe("about an hour");
  });
});

describe("the tracks the database checks", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261222200000_certificates.sql"), "utf8");
  const seeded = new Map(
    [...sql.matchAll(/\('([a-z-]+)', '[^']+', \d+, array\[([^\]]*)\]::text\[\]\)/g)].map((m) => [
      m[1],
      [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]),
    ])
  );

  it("seeds every certificate track", () => {
    expect([...seeded.keys()].sort()).toEqual(CERT_TRACKS.map((t) => t.id).sort());
  });

  it("only asks for chapters that still exist, so every track can still be finished", () => {
    for (const track of certTracks()) {
      const current = new Set(track.chapters);
      const missing = (seeded.get(track.id) ?? []).filter((id) => !current.has(id));
      expect(missing, track.id).toEqual([]);
    }
  });

  it("gives every track chapters and reading time", () => {
    for (const track of certTracks()) {
      expect(track.chapters.length, track.id).toBeGreaterThan(5);
      expect(track.minutes, track.id).toBeGreaterThan(60);
      expect(new Set(track.chapters).size, track.id).toBe(track.chapters.length);
    }
  });
});
