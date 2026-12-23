"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import s from "@/components/study/study.module.css";
import { type Trackable, useDoneIds } from "@/lib/companyQuestionsProgress";
import { downloadIcs } from "@/lib/peerCalendar";
import {
  type Application,
  cleanLink,
  LIMITS,
  newKey,
  nextRound,
  OUTCOMES,
  type Round,
  ROUND_STATUS,
  roundTime,
  type Stage,
  STAGES,
  tracker,
  trackerStats,
} from "@/lib/tracker/model";
import { useClock } from "@/lib/useClock";
import t from "./tracker.module.css";

export interface CompanyInfo {
  id: string;
  name: string;
  weeks: string;
  rounds: string[];
  items: Trackable[];
}

const STAGE_LABEL = Object.fromEntries(STAGES.map((st) => [st.id, st.label])) as Record<Stage, string>;

function blank(): Application {
  return {
    company: "",
    companyId: "",
    role: "",
    stage: "wishlist",
    outcome: "",
    applied: "",
    link: "",
    referral: "",
    salary: "",
    notes: "",
    rounds: [],
    at: 0,
  };
}

function matchCompany(name: string, companies: CompanyInfo[]): string {
  const n = name.trim().toLowerCase();
  return companies.find((c) => c.name.toLowerCase() === n)?.id ?? "";
}

function shortDate(time: number): string {
  return new Date(time).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
}

function relative(time: number, now: number): string {
  const days = Math.round((new Date(time).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86_400_000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1 && days < 7) return `In ${days} days`;
  return new Date(time).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function saveIcs(app: Application, round: Round) {
  const time = roundTime(round);
  if (time === null) return;
  const origin = window.location.origin;
  downloadIcs(
    {
      id: round.id,
      at: new Date(time).toISOString(),
      minutes: 60,
      title: `${app.company}: ${round.name || "Interview"}`,
      link: app.link || null,
      note: round.notes,
      pageUrl: app.companyId ? `${origin}/company-questions/${app.companyId}` : `${origin}/tracker`,
    },
    `${app.company.replace(/[^\w-]+/g, "-").toLowerCase() || "interview"}-${(round.name || "round").replace(/[^\w-]+/g, "-").toLowerCase()}.ics`
  );
}

export function TrackerView({ companies }: { companies: CompanyInfo[] }) {
  const all = tracker.useAll();
  const now = useClock(true, 60_000);
  const [editing, setEditing] = useState<{ id: string; fresh: boolean } | null>(null);
  const [status, setStatus] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const apps = useMemo(
    () =>
      Object.entries(all)
        .filter(([, a]) => !a.deleted)
        .sort((a, b) => b[1].at - a[1].at),
    [all]
  );

  const byCompany = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const tracked = useMemo(() => {
    const ids = new Set(apps.map(([, a]) => a.companyId).filter(Boolean));
    return companies.filter((c) => ids.has(c.id)).flatMap((c) => c.items);
  }, [apps, companies]);
  const done = useDoneIds(tracked);

  const readiness = (companyId: string): { done: number; total: number } | null => {
    const info = byCompany.get(companyId);
    if (!info || info.items.length === 0) return null;
    return { done: info.items.filter((i) => done.has(i.id)).length, total: info.items.length };
  };

  const stats = trackerStats(
    apps.map(([, a]) => a),
    now
  );

  const upcoming = apps
    .flatMap(([id, a]) =>
      a.rounds
        .filter((r) => r.status === "planned")
        .map((r) => ({ id, app: a, round: r, time: roundTime(r) }))
        .filter(
          (x): x is { id: string; app: Application; round: Round; time: number } =>
            x.time !== null && x.time >= now - 2 * 3600_000
        )
    )
    .sort((a, b) => a.time - b.time)
    .slice(0, 6);

  useEffect(() => {
    if (!editing) headingRef.current?.focus();
  }, [editing]);

  const move = (id: string, stage: Stage) => {
    tracker.update((cur) => (cur[id] ? { ...cur, [id]: { ...cur[id], stage, at: Date.now() } } : cur));
    setStatus(`Moved ${all[id]?.company ?? "it"} to ${STAGE_LABEL[stage]}.`);
  };

  if (editing) {
    return (
      <Editor
        key={editing.id}
        id={editing.id}
        initial={all[editing.id] && !all[editing.id].deleted ? all[editing.id] : blank()}
        fresh={editing.fresh}
        companies={companies}
        readiness={readiness}
        onClose={(message) => {
          setEditing(null);
          setStatus(message);
        }}
      />
    );
  }

  return (
    <div className={`${s.page} ${t.wide}`}>
      <header className={`${s.hero} ${s.rowBetween}`} style={{ alignItems: "flex-end" }}>
        <div>
          <p className={s.kicker}>Job hunt</p>
          <h1 className={s.heading} ref={headingRef} tabIndex={-1}>
            Application tracker
          </h1>
          <p className={s.lead}>
            Every company you are talking to, where it stands, and when the next round is. Rounds go into your calendar
            and each company links to the questions it is known to ask.
          </p>
        </div>
        <button type="button" className={s.btnPrimary} onClick={() => setEditing({ id: newKey("a"), fresh: true })}>
          Add application
        </button>
      </header>

      <p className={s.status} role="status">
        {status}
      </p>

      {apps.length === 0 ? (
        <div className={s.empty}>
          <h2 className={s.sectionTitle}>Nothing tracked yet</h2>
          <p className={s.muted} style={{ margin: "8px auto 16px", maxWidth: 460 }}>
            Add the companies you want or have applied to. Start with a wishlist; move each one along as you hear back.
          </p>
          <button type="button" className={s.btnPrimary} onClick={() => setEditing({ id: newKey("a"), fresh: true })}>
            Add your first application
          </button>
        </div>
      ) : (
        <div className={s.stack}>
          <section className={s.stats} aria-label="Summary">
            <div className={s.stat}>
              <span className={s.statValue}>{stats.active}</span>
              <span className={s.statLabel}>In progress</span>
            </div>
            <div className={s.stat}>
              <span className={s.statValue}>{stats.interviews}</span>
              <span className={s.statLabel}>Rounds in the next 7 days</span>
            </div>
            <div className={s.stat}>
              <span className={s.statValue}>
                {stats.applied ? `${Math.round((stats.heardBack / stats.applied) * 100)}%` : "–"}
              </span>
              <span className={s.statLabel}>Heard back</span>
            </div>
            <div className={s.stat}>
              <span className={s.statValue}>{stats.offers}</span>
              <span className={s.statLabel}>Offers</span>
            </div>
          </section>

          {upcoming.length > 0 && (
            <section className={s.panel} aria-labelledby="next-up">
              <h2 id="next-up" className={s.sectionTitle} style={{ marginBottom: 8 }}>
                Next up
              </h2>
              <div>
                {upcoming.map(({ id, app, round, time }) => {
                  const d = new Date(time);
                  const ready = app.companyId ? readiness(app.companyId) : null;
                  return (
                    <div key={`${id}-${round.id}`} className={t.upcoming}>
                      <div className={t.date} aria-hidden="true">
                        <span className={t.dateDay}>{d.getDate()}</span>
                        <span className={t.dateMonth}>{d.toLocaleDateString(undefined, { month: "short" })}</span>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <p className={t.upTitle}>
                          {app.company} · {round.name || "Interview"}
                        </p>
                        <p className={s.muted}>
                          {relative(time, now)}, {shortDate(time)}
                          {ready && ` · ${ready.done}/${ready.total} of their questions practised`}
                        </p>
                      </div>
                      <div className={s.row} style={{ gap: 2 }}>
                        {app.companyId && ready && (
                          <Link href={`/company-questions/${app.companyId}`} className={s.btnGhost}>
                            Prepare
                          </Link>
                        )}
                        <button
                          type="button"
                          className={s.btnGhost}
                          onClick={() => saveIcs(app, round)}
                          aria-label={`Add ${app.company} ${round.name || "interview"} to calendar`}
                        >
                          .ics
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section aria-labelledby="pipeline">
            <div className={s.sectionHead}>
              <h2 id="pipeline" className={s.sectionTitle}>
                Pipeline
              </h2>
              <span className={s.muted}>{apps.length} tracked</span>
            </div>
            <div className={t.board}>
              {STAGES.map((stage, si) => {
                const list = apps.filter(([, a]) => a.stage === stage.id);
                const next = STAGES[si + 1];
                return (
                  <section key={stage.id} className={t.column} aria-label={`${stage.label}, ${list.length}`}>
                    <div className={t.columnHead}>
                      <h3 className={t.columnTitle}>{stage.label}</h3>
                      <span className={t.columnCount}>{list.length}</span>
                    </div>
                    {list.length === 0 && <p className={t.columnHint}>{stage.hint}</p>}
                    {list.map(([id, a]) => {
                      const nr = nextRound(a, now);
                      const ready = a.companyId ? readiness(a.companyId) : null;
                      const outcome = OUTCOMES.find((o) => o.id === a.outcome);
                      return (
                        <article key={id} className={t.card}>
                          <button type="button" className={t.cardOpen} onClick={() => setEditing({ id, fresh: false })}>
                            <span className={t.company}>{a.company}</span>
                            {a.role && <span className={t.role}>{a.role}</span>}
                          </button>
                          <div className={t.cardMeta}>
                            {nr && <span className={s.chipAccent}>{relative(nr.time, now)}</span>}
                            {outcome && (
                              <span
                                className={
                                  a.outcome === "accepted" ? s.chipGood : a.outcome === "declined" ? s.chip : s.chipBad
                                }
                              >
                                {outcome.label}
                              </span>
                            )}
                            {a.referral && <span className={s.chip}>Referral</span>}
                            {ready && (
                              <span className={ready.done / ready.total >= 0.6 ? s.chipGood : s.chip}>
                                {Math.round((ready.done / ready.total) * 100)}% ready
                              </span>
                            )}
                          </div>
                          {(next || si > 0) && (
                            <div className={t.cardActions}>
                              {si > 0 ? (
                                <button
                                  type="button"
                                  className={t.move}
                                  onClick={() => move(id, STAGES[si - 1].id)}
                                  aria-label={`Move ${a.company} back to ${STAGES[si - 1].label}`}
                                >
                                  ←
                                </button>
                              ) : (
                                <span />
                              )}
                              {next && (
                                <button
                                  type="button"
                                  className={t.move}
                                  onClick={() => move(id, next.id)}
                                  aria-label={`Move ${a.company} to ${next.label}`}
                                >
                                  {next.label} →
                                </button>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </section>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Editor({
  id,
  initial,
  fresh,
  companies,
  readiness,
  onClose,
}: {
  id: string;
  initial: Application;
  fresh: boolean;
  companies: CompanyInfo[];
  readiness: (companyId: string) => { done: number; total: number } | null;
  onClose: (message: string) => void;
}) {
  const [draft, setDraft] = useState<Application>(initial);
  const [saved, setSaved] = useState(!fresh);
  const [confirm, setConfirm] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listId = `companies-${id}`;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const commit = (next: Application) => {
    setDraft(next);
    if (!next.company.trim()) return;
    tracker.update((cur) => ({ ...cur, [id]: { ...next, at: Date.now() } }));
    setSaved(true);
  };

  const change = (patch: Partial<Application>) => commit({ ...draft, ...patch });

  const changeRound = (rid: string, patch: Partial<Round>) =>
    change({ rounds: draft.rounds.map((r) => (r.id === rid ? { ...r, ...patch } : r)) });

  const addRound = (name = "") => {
    if (draft.rounds.length >= LIMITS.rounds) return;
    change({ rounds: [...draft.rounds, { id: newKey("r"), name, at: "", status: "planned", notes: "" }] });
  };

  const info = draft.companyId ? companies.find((c) => c.id === draft.companyId) : undefined;
  const ready = draft.companyId ? readiness(draft.companyId) : null;
  const linkBad = draft.link.trim() !== "" && !cleanLink(draft.link);

  const remove = () => {
    tracker.update((cur) => ({ ...cur, [id]: { ...blank(), at: Date.now(), deleted: true } }));
    onClose(`Deleted ${draft.company || "the application"}.`);
  };

  return (
    <div className={s.page}>
      <div className={`${s.narrow} ${s.stack}`}>
        <div className={s.rowBetween}>
          <button
            type="button"
            className={s.btnGhost}
            onClick={() => onClose(saved && draft.company ? `Saved ${draft.company}.` : "")}
          >
            ← Back to the board
          </button>
          <span className={s.hint} role="status">
            {draft.company.trim() ? (saved ? "Saved" : "") : "Type a company name to save"}
          </span>
        </div>
        <header>
          <p className={s.kicker}>{fresh && !saved ? "New application" : STAGE_LABEL[draft.stage]}</p>
          <h1 className={s.heading} ref={headingRef} tabIndex={-1}>
            {draft.company.trim() || "New application"}
          </h1>
        </header>

        <section className={`${s.panel} ${t.formGrid}`} aria-label="Application details">
          <label className={s.field}>
            <span className={s.label}>Company</span>
            <input
              className={s.input}
              value={draft.company}
              list={listId}
              maxLength={LIMITS.company}
              autoComplete="off"
              placeholder="e.g. Razorpay"
              onChange={(e) => change({ company: e.target.value, companyId: matchCompany(e.target.value, companies) })}
            />
            <datalist id={listId}>
              {companies.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
          </label>
          <label className={s.field}>
            <span className={s.label}>Role</span>
            <input
              className={s.input}
              value={draft.role}
              maxLength={LIMITS.role}
              placeholder="e.g. Senior Frontend Engineer"
              onChange={(e) => change({ role: e.target.value })}
            />
          </label>
          <label className={s.field}>
            <span className={s.label}>Stage</span>
            <select
              className={s.select}
              value={draft.stage}
              onChange={(e) => change({ stage: e.target.value as Stage })}
            >
              {STAGES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </label>
          {draft.stage === "closed" ? (
            <label className={s.field}>
              <span className={s.label}>How it ended</span>
              <select
                className={s.select}
                value={draft.outcome}
                onChange={(e) => change({ outcome: e.target.value as Application["outcome"] })}
              >
                <option value="">Not set</option>
                {OUTCOMES.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className={s.field}>
              <span className={s.label}>Applied on</span>
              <input
                className={s.input}
                type="date"
                value={draft.applied}
                onChange={(e) => change({ applied: e.target.value })}
              />
            </label>
          )}
          <label className={`${s.field} ${t.full}`}>
            <span className={s.label}>Job post or portal link</span>
            <input
              className={s.input}
              type="url"
              inputMode="url"
              value={draft.link}
              maxLength={LIMITS.link}
              placeholder="https://"
              aria-invalid={linkBad}
              aria-describedby={linkBad ? `${id}-link` : undefined}
              onChange={(e) => change({ link: e.target.value })}
            />
            {linkBad && (
              <span id={`${id}-link`} className={s.hint}>
                Use a full link that starts with https://
              </span>
            )}
          </label>
          <label className={s.field}>
            <span className={s.label}>Referral</span>
            <input
              className={s.input}
              value={draft.referral}
              maxLength={LIMITS.referral}
              placeholder="Who referred you"
              onChange={(e) => change({ referral: e.target.value })}
            />
          </label>
          <label className={s.field}>
            <span className={s.label}>Salary notes</span>
            <input
              className={s.input}
              value={draft.salary}
              maxLength={LIMITS.salary}
              placeholder="Range asked, expected, offered"
              onChange={(e) => change({ salary: e.target.value })}
            />
          </label>
          <label className={`${s.field} ${t.full}`}>
            <span className={s.label}>Notes</span>
            <textarea
              className={s.textarea}
              value={draft.notes}
              maxLength={LIMITS.notes}
              placeholder="Recruiter name, what they said, what to ask next time"
              onChange={(e) => change({ notes: e.target.value })}
            />
          </label>
        </section>

        {ready && info && (
          <section className={`${s.panel} ${t.ready}`} aria-labelledby={`${id}-ready`}>
            <div>
              <h2 id={`${id}-ready`} className={s.sectionTitle}>
                Ready for {info.name}?
              </h2>
              <p className={s.muted}>
                {ready.done} of {ready.total} questions they are known to ask are practised.
              </p>
              {info.weeks && <p className={s.hint}>How long it takes: {info.weeks.replace(/\.+$/, ".")}</p>}
            </div>
            <Link href={`/company-questions/${info.id}`} className={s.btn}>
              Practise {info.name} questions
            </Link>
          </section>
        )}

        <section className={`${s.panel} ${s.stack}`} aria-labelledby={`${id}-rounds`}>
          <div className={s.rowBetween}>
            <h2 id={`${id}-rounds`} className={s.sectionTitle}>
              Rounds
            </h2>
            <div className={s.row}>
              {info && info.rounds.length > 0 && draft.rounds.length === 0 && draft.company.trim() && (
                <button
                  type="button"
                  className={s.btn}
                  onClick={() =>
                    change({
                      rounds: info.rounds.slice(0, LIMITS.rounds).map((name, i) => ({
                        id: `${newKey("r")}${i}`.slice(0, 40),
                        name,
                        at: "",
                        status: "planned",
                        notes: "",
                      })),
                    })
                  }
                >
                  Add {info.name}’s usual {info.rounds.length} rounds
                </button>
              )}
              <button
                type="button"
                className={s.btn}
                onClick={() => addRound()}
                disabled={!draft.company.trim() || draft.rounds.length >= LIMITS.rounds}
              >
                Add round
              </button>
            </div>
          </div>
          {draft.rounds.length === 0 ? (
            <p className={s.muted}>
              No rounds yet. Add one when it is scheduled, and download the calendar file so you get a reminder.
            </p>
          ) : (
            <div>
              {draft.rounds.map((r, i) => (
                <div key={r.id} className={t.roundRow}>
                  <label className={s.field}>
                    <span className={s.label}>Round {i + 1}</span>
                    <input
                      className={s.input}
                      value={r.name}
                      maxLength={LIMITS.roundName}
                      placeholder="e.g. DSA round"
                      onChange={(e) => changeRound(r.id, { name: e.target.value })}
                    />
                  </label>
                  <label className={s.field}>
                    <span className={s.label}>When</span>
                    <input
                      className={s.input}
                      type="datetime-local"
                      value={r.at.length === 10 ? `${r.at}T09:00` : r.at}
                      onChange={(e) => changeRound(r.id, { at: e.target.value.slice(0, 16) })}
                    />
                  </label>
                  <label className={s.field}>
                    <span className={s.label}>Result</span>
                    <select
                      className={s.select}
                      value={r.status}
                      onChange={(e) => changeRound(r.id, { status: e.target.value as Round["status"] })}
                    >
                      {ROUND_STATUS.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className={t.roundTools}>
                    <button
                      type="button"
                      className={s.btnGhost}
                      disabled={!r.at}
                      onClick={() => saveIcs(draft, r)}
                      aria-label={`Download calendar file for round ${i + 1}`}
                    >
                      .ics
                    </button>
                    <button
                      type="button"
                      className={s.btnDanger}
                      onClick={() => change({ rounds: draft.rounds.filter((x) => x.id !== r.id) })}
                      aria-label={`Remove round ${i + 1}`}
                    >
                      Remove
                    </button>
                  </div>
                  <label className={`${s.field} ${t.roundNotes}`}>
                    <span className="visually-hidden">Notes for round {i + 1}</span>
                    <input
                      className={s.input}
                      value={r.notes}
                      maxLength={LIMITS.roundNotes}
                      placeholder="Interviewer, topics asked, how it went"
                      onChange={(e) => changeRound(r.id, { notes: e.target.value })}
                    />
                  </label>
                </div>
              ))}
            </div>
          )}
        </section>

        {saved && draft.company.trim() && (
          <section className={s.panel} aria-label="Delete">
            {confirm ? (
              <div className={s.row} role="alert">
                <span className={s.muted}>Delete {draft.company} and its rounds? This cannot be undone.</span>
                <button type="button" className={s.btnDanger} onClick={remove}>
                  Delete application
                </button>
                <button type="button" className={s.btnGhost} onClick={() => setConfirm(false)}>
                  Keep it
                </button>
              </div>
            ) : (
              <button type="button" className={s.btnDanger} onClick={() => setConfirm(true)}>
                Delete this application
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
