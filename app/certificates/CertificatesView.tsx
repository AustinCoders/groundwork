"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import s from "@/components/study/study.module.css";
import { issueCertificate, loadCertStatus, type CertStatus } from "@/lib/account/certificates";
import { openAuth } from "@/lib/account/config";
import { syncAccountNow, useAccount } from "@/lib/account/session";
import {
  certNameProblem,
  formatCode,
  hoursLabel,
  type Certificate,
  type CertTrack,
  type CertTrackId,
} from "@/lib/certificates";
import { useProgressValue } from "@/lib/hooks";
import { progress } from "@/lib/storage";
import c from "./certificates.module.css";

const ISSUE_PROBLEM: Record<string, string> = {
  bad_name: "Use your name only, between 2 and 60 letters, without links or symbols.",
  slow: "That is a lot of certificates for one day. Try again tomorrow.",
  not_found: "That track is not offering certificates right now.",
  error: "Something went wrong. Try again in a moment.",
};

function issuedOn(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function TrackCard({
  track,
  read,
  cert,
  signedIn,
  defaultName,
  onIssued,
}: {
  track: CertTrack;
  read: number;
  cert: Certificate | null;
  signedIn: boolean;
  defaultName: string;
  onIssued: (cert: Certificate) => void;
}) {
  const total = track.chapters.length;
  const done = read >= total;
  const [name, setName] = useState(defaultName);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const id = `cert-${track.id}`;

  async function issue() {
    const problem = certNameProblem(name);
    if (problem) {
      setNote({ ok: false, text: problem });
      return;
    }
    setBusy(true);
    setNote(null);
    await syncAccountNow();
    const result = await issueCertificate(track.id, name);
    setBusy(false);
    if (!result.ok) {
      setNote({ ok: false, text: result.error });
      return;
    }
    const value = result.value;
    if (value.status === "issued") {
      onIssued(value.certificate);
      setNote({ ok: true, text: "Your certificate is ready." });
    } else if (value.status === "incomplete") {
      setNote({
        ok: false,
        text: `Your account still shows ${value.missing} of ${value.total} chapters unread. If you read them on another device, open them there once while signed in, then try again.`,
      });
    } else setNote({ ok: false, text: ISSUE_PROBLEM[value.status] });
  }

  return (
    <section className={`${s.panel} ${c.track}`} aria-labelledby={id} data-done={done || undefined}>
      <div className={s.rowBetween}>
        <h2 id={id} className={s.sectionTitle}>
          {track.title}
        </h2>
        {cert ? (
          <span className={s.chipGood}>Earned</span>
        ) : done ? (
          <span className={s.chipAccent}>Ready to claim</span>
        ) : (
          <span className={s.chip}>
            {read} of {total} read
          </span>
        )}
      </div>
      <div
        className={s.bar}
        role="progressbar"
        aria-label={`${track.title} chapters read`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(read, total)}
      >
        <div className={s.barFill} style={{ width: `${Math.round((Math.min(read, total) / total) * 100)}%` }} />
      </div>
      <p className={s.muted}>
        {total} chapters, {hoursLabel(track.minutes)} of reading. Mark each chapter as read to finish the track.
      </p>

      {cert ? (
        <div className={s.row}>
          <Link href={`/certificate/${cert.code}`} className={s.btnPrimary}>
            Open your certificate
          </Link>
          <span className={s.muted}>
            {formatCode(cert.code)} · issued {issuedOn(cert.issuedAt)}
          </span>
        </div>
      ) : done ? (
        signedIn ? (
          <form
            className={c.claim}
            onSubmit={(e) => {
              e.preventDefault();
              void issue();
            }}
          >
            <label className={s.field}>
              <span className={s.label}>Name on the certificate</span>
              <input
                className={s.input}
                value={name}
                maxLength={60}
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <button type="submit" className={s.btnPrimary} disabled={busy}>
              {busy ? "Checking your progress…" : "Get your certificate"}
            </button>
          </form>
        ) : (
          <div className={s.row}>
            <button type="button" className={s.btnPrimary} onClick={() => openAuth("sign-in", "/certificates")}>
              Sign in to claim it
            </button>
            <span className={s.muted}>Certificates are kept with your account so anyone can check them.</span>
          </div>
        )
      ) : (
        <div className={s.row}>
          <Link href={track.href} className={s.btn}>
            Keep reading {track.title}
          </Link>
          <span className={s.muted}>{total - read} chapters to go</span>
        </div>
      )}
      {note && (
        <p className={note.ok ? c.ok : c.problem} role={note.ok ? "status" : "alert"}>
          {note.text}
        </p>
      )}
    </section>
  );
}

export function CertificatesView({ tracks }: { tracks: CertTrack[] }) {
  const account = useAccount();
  const signedIn = account.status === "in";
  const counts = useProgressValue(
    () => tracks.map((t) => t.chapters.filter((id) => progress.isChapterDone(id)).length).join(","),
    ""
  );
  const read = useMemo(() => counts.split(",").map((n) => Number(n) || 0), [counts]);
  const [status, setStatus] = useState<CertStatus | null>(null);

  const refresh = useCallback(async () => {
    const result = await loadCertStatus();
    if (result.ok && result.value) setStatus(result.value);
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    void loadCertStatus().then((result) => {
      if (live && result.ok && result.value) setStatus(result.value);
    });
    return () => {
      live = false;
    };
  }, [signedIn]);

  const mine = new Map<CertTrackId, Certificate>((status?.mine ?? []).map((cert) => [cert.track, cert]));
  const earned = tracks.filter((t) => mine.has(t.id)).length;
  const defaultName = account.profile?.displayName ?? "";

  return (
    <div className={s.page}>
      <header className={s.hero}>
        <p className={s.kicker}>Certificates</p>
        <h1 className={s.heading}>Finish a track, get a certificate</h1>
        <p className={s.lead}>
          Read every chapter of a track and claim a free certificate with your name on it. Each one has a public page
          anyone can open to check it, and a button that adds it to your LinkedIn profile.
        </p>
        {signedIn && status && (
          <p className={s.muted}>
            {earned === 0
              ? "No certificates yet."
              : `${earned} of ${tracks.length} ${earned === 1 ? "certificate" : "certificates"} earned.`}
          </p>
        )}
      </header>
      <div className={s.stack}>
        {tracks.map((track, i) => (
          <TrackCard
            key={`${track.id}:${defaultName}`}
            track={track}
            read={read[i] ?? 0}
            cert={mine.get(track.id) ?? null}
            signedIn={signedIn}
            defaultName={defaultName}
            onIssued={() => void refresh()}
          />
        ))}
        <p className={s.muted}>
          A Groundwork certificate says that the person read and marked as done every chapter of the track while signed
          in. It is a record of self-paced study, not a proctored exam.
        </p>
      </div>
    </div>
  );
}
