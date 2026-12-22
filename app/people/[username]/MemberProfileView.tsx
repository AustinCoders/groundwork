"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { AvatarArt } from "@/components/account/AvatarArt";
import { SignInGate } from "@/components/account/SignInGate";
import { ConfirmDialog, ReportDialog } from "@/components/Modal";
import { avatarStyle } from "@/lib/account/avatar";
import { socialChanged, useSocialRefresh } from "@/lib/account/live";
import {
  blockPerson,
  cheer,
  removeConnection,
  reportPerson,
  requestConnection,
  respondConnection,
  weekCount,
  type CheerKind,
  type NetResult,
  type NetworkFace,
} from "@/lib/account/network";
import { isAvatarArt } from "@/lib/account/profileExtras";
import { useAccount } from "@/lib/account/session";
import { loadQaUser, type QaUserSummary } from "@/lib/account/qa";
import { askBuddy, loadMemberProfile, type MemberProfile } from "@/lib/account/social";
import { questionHref } from "@/lib/qa/model";
import { useClientValue } from "@/lib/hooks";
import { ROLE_TITLE } from "@/lib/profile/roles";
import type { RoleId } from "@/lib/profile/roleTracks";
import { dayKey } from "@/lib/storage";
import people from "../people.module.css";
import styles from "./profile.module.css";

const CHEERS: { kind: CheerKind; mark: string; label: string }[] = [
  { kind: "clap", mark: "👏", label: "Clap" },
  { kind: "fire", mark: "🔥", label: "Keep it up" },
  { kind: "nudge", mark: "⏰", label: "Nudge" },
];

const REASONS = [
  { id: "spam", label: "Spam or advertising" },
  { id: "harassment", label: "Harassment or bullying" },
  { id: "fake", label: "Fake account or pretending to be someone" },
  { id: "inappropriate", label: "Rude or inappropriate profile" },
  { id: "other", label: "Something else" },
] as const;

const DONE: Record<string, { ok: boolean; text: string }> = {
  sent: { ok: true, text: "Request sent." },
  connected: { ok: true, text: "You are connected." },
  declined: { ok: true, text: "Request declined." },
  removed: { ok: true, text: "Removed." },
  blocked: { ok: true, text: "Blocked. They can't find you, see you or send you requests." },
  reported: { ok: true, text: "Thanks for telling us. We'll look into it." },
  cheered: { ok: true, text: "Sent." },
  buddy_sent: { ok: true, text: "Asked. They will see it in their notifications." },
  active: { ok: true, text: "You are study buddies now." },
  busy: { ok: false, text: "One of you already has a study buddy." },
  not_found: { ok: false, text: "We couldn't find that person any more." },
  limit: { ok: false, text: "That is a lot for one day. Try again tomorrow." },
  already: { ok: false, text: "You already sent that one today." },
  not_connected: { ok: false, text: "Connect first." },
  full: { ok: false, text: "You have reached 500 connections." },
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "")).toUpperCase() || "?";
}

function Face({ face, size }: { face: Pick<NetworkFace, "name" | "color" | "art">; size?: "big" }) {
  return (
    <span
      className={size === "big" ? styles.bigFace : people.avatar}
      style={avatarStyle(face.color) as CSSProperties | undefined}
      aria-hidden="true"
    >
      {isAvatarArt(face.art) ? <AvatarArt art={face.art} /> : initials(face.name)}
    </span>
  );
}

function monthYear(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

function dayMonth(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function heatLevel(n: number): number {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  if (n <= 3) return 2;
  if (n <= 6) return 3;
  return 4;
}

function PersonTile({ face }: { face: NetworkFace }) {
  return (
    <li>
      <Link href={`/people/${face.username}`} className={styles.tile} prefetch={false}>
        <Face face={face} />
        <span className={styles.tileName}>{face.name}</span>
        <span className={styles.tileMeta}>
          Lv {face.level}
          {face.streak > 0 ? ` · 🔥 ${face.streak}` : ""}
        </span>
      </Link>
    </li>
  );
}

export function MemberProfileView({ username }: { username: string }) {
  return (
    <SignInGate feature="people">
      <Profile username={username} />
    </SignInGate>
  );
}

function Profile({ username }: { username: string }) {
  const account = useAccount();
  const signedIn = account.status === "in";
  const today = useClientValue(dayKey, "");
  const [view, setView] = useState<MemberProfile | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "not_found" | "not_member" | "error">("loading");
  const [errorText, setErrorText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState<"remove" | "block" | "cancel" | null>(null);
  const [reporting, setReporting] = useState(false);
  const [qa, setQa] = useState<QaUserSummary | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    void loadQaUser(username).then((r) => {
      if (live && r.ok) setQa(r.value);
    });
    return () => {
      live = false;
    };
  }, [signedIn, username]);

  const apply = useCallback((result: Awaited<ReturnType<typeof loadMemberProfile>>) => {
    if (!result.ok) {
      setErrorText(result.error);
      setState(result.code === "not_member" ? "not_member" : "error");
      return;
    }
    if (result.value.profile) {
      setView(result.value.profile);
      setState("ok");
    } else {
      setState(result.value.status === "not_member" ? "not_member" : "not_found");
    }
  }, []);

  const load = useCallback(async () => apply(await loadMemberProfile(username)), [apply, username]);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    void loadMemberProfile(username).then((result) => {
      if (live) apply(result);
    });
    return () => {
      live = false;
    };
  }, [signedIn, username, apply]);
  useSocialRefresh(load, signedIn);

  async function act(key: string, task: () => Promise<NetResult<string | null>>, fallback = "Done.") {
    setBusy(key);
    setNote(null);
    const result = await task();
    setBusy(null);
    if (!result.ok) {
      setNote({ ok: false, text: result.error });
      return;
    }
    setNote(DONE[result.value ?? ""] ?? { ok: true, text: fallback });
    socialChanged();
    await load();
  }

  if (state === "loading") return <div className={people.wait} aria-busy="true" aria-label="Loading profile" />;

  if (state === "not_member") {
    return (
      <div className={styles.page}>
        <section className={people.card}>
          <h1 className={people.title}>Join People first</h1>
          <p className={people.hint}>Profiles of other developers are visible once you join People.</p>
          <div className={people.row}>
            <Link href="/people" className={people.btnPrimary} prefetch={false}>
              Go to People
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (state !== "ok" || !view) {
    return (
      <div className={styles.page}>
        <section className={people.card}>
          <h1 className={people.title}>{state === "error" ? "Something went wrong" : "Profile not found"}</h1>
          <p className={people.hint}>
            {state === "error" ? errorText : `@${username} is not on People, keeps their profile private, or has left.`}
          </p>
          <div className={people.row}>
            {state === "error" && (
              <button type="button" className={people.btn} onClick={() => void load()}>
                Try again
              </button>
            )}
            <Link href="/people" className={people.btn} prefetch={false}>
              Back to People
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const { face, relation } = view;
  const isSelf = relation === "self";
  const close = isSelf || relation === "connected";
  const heat = [...Array(Math.max(0, 28 - face.heat.length)).fill(0), ...face.heat.slice(-28)] as number[];
  const week = today ? weekCount(face, today) : 0;
  const stats = [
    { label: "Level", value: face.level },
    { label: "XP", value: face.xp },
    { label: "Day streak", value: face.streak },
    { label: "This week", value: week },
    { label: "Chapters", value: face.chapters },
    { label: "Exercises", value: face.exercises },
  ];

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="profile-name">
        <Face face={face} size="big" />
        <div className={styles.heroText}>
          <h1 id="profile-name" className={styles.name}>
            {face.name}
            {face.mentor && <span className={people.mentorTag}>Mentor</span>}
          </h1>
          <p className={styles.handle}>@{face.username}</p>
          {(face.headline || face.role) && (
            <p className={styles.headline}>{face.headline || ROLE_TITLE[face.role as RoleId]}</p>
          )}
          {face.mentor && face.mentorNote && <p className={styles.mentorNote}>“{face.mentorNote}”</p>}
          <p className={styles.meta}>
            {view.joined && <span>Joined {monthYear(view.joined)}</span>}
            <span>
              {view.counts.connections} {view.counts.connections === 1 ? "connection" : "connections"}
            </span>
            <span>
              {view.counts.groups} {view.counts.groups === 1 ? "group" : "groups"}
            </span>
            <span>
              {view.counts.mocks} mock {view.counts.mocks === 1 ? "interview" : "interviews"}
            </span>
          </p>
          {relation === "connected" && view.since && (
            <p className={styles.relation}>✓ Connected since {dayMonth(view.since)}</p>
          )}

          <div className={styles.actions}>
            {isSelf && (
              <>
                <Link href="/account/profile" className={people.btnPrimary} prefetch={false}>
                  Edit profile
                </Link>
                <Link href={`/u/${face.username}`} className={people.btn} prefetch={false}>
                  Public page
                </Link>
              </>
            )}
            {relation === "none" && (
              <button
                type="button"
                className={people.btnPrimary}
                disabled={busy !== null}
                onClick={() => void act("connect", () => requestConnection(face.username))}
              >
                {busy === "connect" ? "Sending…" : "Connect"}
              </button>
            )}
            {relation === "sent" && (
              <>
                <span className={styles.pill}>Request sent</span>
                <button
                  type="button"
                  className={people.btn}
                  disabled={busy !== null}
                  onClick={() => setConfirm("cancel")}
                >
                  Cancel request
                </button>
              </>
            )}
            {relation === "received" && (
              <>
                <button
                  type="button"
                  className={people.btnPrimary}
                  disabled={busy !== null}
                  onClick={() => void act("accept", () => respondConnection(face.username, true))}
                >
                  {busy === "accept" ? "Accepting…" : "Accept request"}
                </button>
                <button
                  type="button"
                  className={people.btn}
                  disabled={busy !== null}
                  onClick={() => void act("decline", () => respondConnection(face.username, false))}
                >
                  Decline
                </button>
              </>
            )}
            {relation === "connected" && (
              <>
                <Link href={`/messages?to=${face.username}`} className={people.btnPrimary} prefetch={false}>
                  💬 Message
                </Link>
                {CHEERS.map((c) => (
                  <button
                    key={c.kind}
                    type="button"
                    className={people.btn}
                    disabled={busy !== null}
                    onClick={() =>
                      void act(`cheer:${c.kind}`, async () => {
                        const r = await cheer(face.username, c.kind);
                        return r.ok && r.value === "sent" ? { ok: true, value: "cheered" } : r;
                      })
                    }
                  >
                    <span aria-hidden="true">{c.mark}</span> {c.label}
                  </button>
                ))}
                <Link href={`/mock/peer?with=${face.username}`} className={people.btn} prefetch={false}>
                  🎙 Mock interview
                </Link>
                {!view.buddy && (
                  <button
                    type="button"
                    className={people.btn}
                    disabled={busy !== null}
                    onClick={() => void act("buddy", () => askBuddy(face.username))}
                  >
                    🤝 Ask to be study buddies
                  </button>
                )}
              </>
            )}
            {!isSelf && (
              <details className={styles.more}>
                <summary className={people.btnQuiet} aria-label="More actions">
                  ⋯
                </summary>
                <div className={styles.moreMenu}>
                  {relation === "connected" && (
                    <button type="button" onClick={() => setConfirm("remove")}>
                      Remove connection
                    </button>
                  )}
                  <button type="button" onClick={() => setConfirm("block")}>
                    Block
                  </button>
                  <button type="button" onClick={() => setReporting(true)}>
                    Report
                  </button>
                </div>
              </details>
            )}
          </div>
          {note && (
            <p className={note.ok ? people.ok : people.error} role={note.ok ? "status" : "alert"}>
              {note.text}
            </p>
          )}
        </div>
      </section>

      <div className={styles.grid}>
        <div className={styles.main}>
          <section className={people.card} aria-labelledby="profile-stats">
            <h2 id="profile-stats" className={people.title}>
              Progress
            </h2>
            <dl className={styles.stats}>
              {stats.map((s) => (
                <div key={s.label} className={styles.stat}>
                  <dt>{s.label}</dt>
                  <dd>{s.value.toLocaleString("en-IN")}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className={people.hint}>Last four weeks</p>
              <div
                className={styles.heat}
                role="img"
                aria-label={`Studied on ${heat.filter((n) => n > 0).length} of the last 28 days`}
              >
                {heat.map((n, i) => (
                  <span key={i} className={styles.cell} data-level={heatLevel(n)} />
                ))}
              </div>
            </div>
          </section>

          <section className={people.card} aria-labelledby="profile-activity">
            <h2 id="profile-activity" className={people.title}>
              Recent activity
            </h2>
            {!close ? (
              <p className={people.empty}>Connect with {face.name} to see what they have been up to.</p>
            ) : view.feed.length === 0 ? (
              <p className={people.empty}>Nothing shared yet.</p>
            ) : (
              <ul className={styles.feed}>
                {view.feed.map((f) => (
                  <li key={f.id}>
                    <span>
                      {isSelf ? "You" : face.name} {f.text}
                    </span>
                    <time dateTime={f.at}>{dayMonth(f.at)}</time>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={people.card} aria-labelledby="profile-connections">
            <h2 id="profile-connections" className={people.title}>
              Connections <span className={styles.count}>{view.counts.connections}</span>
            </h2>
            {!close ? (
              <p className={people.empty}>Only {face.name}&apos;s connections can see their full list.</p>
            ) : view.connections.length === 0 ? (
              <p className={people.empty}>No other connections yet.</p>
            ) : (
              <ul className={styles.tiles}>
                {view.connections.map((c) => (
                  <PersonTile key={c.username} face={c} />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className={styles.side}>
          {!isSelf && (
            <section className={people.card} aria-labelledby="profile-mutual">
              <h2 id="profile-mutual" className={people.title}>
                Mutual <span className={styles.count}>{view.mutual.length}</span>
              </h2>
              {view.mutual.length === 0 ? (
                <p className={people.empty}>No connections in common yet.</p>
              ) : (
                <ul className={styles.tiles}>
                  {view.mutual.map((c) => (
                    <PersonTile key={c.username} face={c} />
                  ))}
                </ul>
              )}
            </section>
          )}

          {qa && (qa.rep > 0 || qa.answers > 0 || qa.questions > 0) && (
            <section className={people.card} aria-labelledby="profile-qa">
              <h2 id="profile-qa" className={people.title}>
                Q&amp;A
              </h2>
              <dl className={styles.stats}>
                <div className={styles.stat}>
                  <dt>Reputation</dt>
                  <dd>{qa.rep.toLocaleString("en-IN")}</dd>
                </div>
                <div className={styles.stat}>
                  <dt>Answers</dt>
                  <dd>{qa.answers}</dd>
                </div>
                <div className={styles.stat}>
                  <dt>Accepted</dt>
                  <dd>{qa.accepted}</dd>
                </div>
              </dl>
              {qa.top.length > 0 && (
                <ul className={styles.groups}>
                  {qa.top.map((t) => (
                    <li key={t.id}>
                      <Link href={questionHref(t.id, t.title)} prefetch={false}>
                        {t.accepted ? "✓ " : ""}
                        {t.title} <span className={styles.count}>{t.score}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {view.buddy && (
            <section className={people.card} aria-labelledby="profile-buddy">
              <h2 id="profile-buddy" className={people.title}>
                Study buddy
              </h2>
              <ul className={styles.tiles}>
                <PersonTile face={view.buddy} />
              </ul>
            </section>
          )}

          <section className={people.card} aria-labelledby="profile-groups">
            <h2 id="profile-groups" className={people.title}>
              {isSelf ? "Your groups" : "Groups you share"}
            </h2>
            {view.groups.length === 0 ? (
              <p className={people.empty}>{isSelf ? "You are not in a group yet." : "No shared groups."}</p>
            ) : (
              <ul className={styles.groups}>
                {view.groups.map((g) => (
                  <li key={g.id}>
                    <Link href={`/groups#group-${g.id}`} prefetch={false}>
                      {g.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      {confirm && (
        <ConfirmDialog
          title={
            confirm === "block"
              ? `Block ${face.name}?`
              : confirm === "cancel"
                ? "Cancel your request?"
                : `Remove ${face.name}?`
          }
          body={
            confirm === "block"
              ? "They won't be able to find you, see you or message you. You can unblock them from People."
              : confirm === "cancel"
                ? "They won't see the request any more."
                : "You will stop seeing each other's progress. You can connect again later."
          }
          confirmLabel={confirm === "block" ? "Block" : confirm === "cancel" ? "Cancel request" : "Remove"}
          danger={confirm !== "cancel"}
          onConfirm={() => {
            const kind = confirm;
            setConfirm(null);
            if (kind === "block") void act("block", () => blockPerson(face.username));
            else void act("remove", () => removeConnection(face.username));
          }}
          onClose={() => setConfirm(null)}
        />
      )}
      {reporting && (
        <ReportDialog
          title={`Report ${face.name}`}
          reasons={REASONS}
          onSubmit={(reason, text) => {
            setReporting(false);
            void act("report", () => reportPerson(face.username, reason, text));
          }}
          onClose={() => setReporting(false)}
        />
      )}
    </div>
  );
}
