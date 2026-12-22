"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { AvatarArt } from "@/components/account/AvatarArt";
import { ConfirmDialog } from "@/components/Modal";
import { avatarStyle } from "@/lib/account/avatar";
import type { ChatFace } from "@/lib/account/chat";
import {
  addDays,
  cancelClass,
  CLASS_LINK,
  createClass,
  loadCatalog,
  loadClasses,
  loadPlan,
  RECORDING_LINK,
  rsvpClass,
  saveRecording,
  savePlan,
  savePlanProgress,
  updateClass,
  weekLabel,
  type CatalogEntry,
  type ClassInput,
  type GroupClass,
  type GroupPlan,
  type PlanWeek,
  type RsvpAnswer,
} from "@/lib/account/groupClasses";
import { socialChanged, useSocialRefresh } from "@/lib/account/live";
import type { NetResult } from "@/lib/account/network";
import { isAvatarArt } from "@/lib/account/profileExtras";
import type { StudyGroup } from "@/lib/account/social";
import { useClientValue, useProgressValue } from "@/lib/hooks";
import { downloadIcs } from "@/lib/peerCalendar";
import { progress } from "@/lib/storage";
import people from "@/app/people/people.module.css";
import styles from "./live.module.css";

const CLASS_TEXT: Record<string, string> = {
  created: "Class scheduled. Everyone in the group got a notification.",
  saved: "Saved.",
  cancelled: "Class cancelled. Members were told.",
  going: "See you there.",
  maybe: "Marked as maybe.",
  no: "Got it. You won't get a reminder.",
  bad_time: "Pick a time at least 5 minutes from now and within 90 days.",
  bad_link: "Use a Google Meet, Zoom, Teams, Jitsi, Whereby, Discord or YouTube link.",
  bad_length: "A class can be 15 minutes to 4 hours long.",
  no_title: "Give the class a title.",
  full: "This group already has 20 upcoming classes.",
  limit: "That is a lot of classes for one day.",
  not_owner: "Only the person who runs the group can do that.",
  not_found: "That class is gone or already over.",
  too_late: "That class is already over.",
  too_many: "A week's plan can have up to 12 chapters.",
  bad_week: "Plans can be set up to 12 weeks ahead.",
  cleared: "Plan removed for that week.",
};

const LENGTHS = [30, 45, 60, 90, 120, 180];

function nowMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function Face({ face }: { face: ChatFace }) {
  const parts = face.name.trim().split(/\s+/);
  const letters = ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "")).toUpperCase();
  return (
    <span className={styles.face} style={avatarStyle(face.color) as CSSProperties | undefined} title={face.name}>
      {isAvatarArt(face.art) ? <AvatarArt art={face.art} /> : letters || "?"}
    </span>
  );
}

function localInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function defaultStart(now: number): string {
  const d = new Date(now + 24 * 3600_000);
  d.setHours(19, 0, 0, 0);
  return localInput(d.toISOString());
}

function phase(c: GroupClass, now: number): "soon" | "live" | "later" | "over" {
  const start = Date.parse(c.at);
  const end = start + c.minutes * 60_000;
  if (now >= end) return "over";
  if (now >= start) return "live";
  if (start - now <= 15 * 60_000) return "soon";
  return "later";
}

function when(iso: string): { day: string; date: string; time: string } {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString("en-GB", { weekday: "short" }),
    date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    time: d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
  };
}

function useCatalog(): CatalogEntry[] | null {
  const [list, setList] = useState<CatalogEntry[] | null>(null);
  useEffect(() => {
    let live = true;
    void loadCatalog().then((c) => {
      if (live) setList(c);
    });
    return () => {
      live = false;
    };
  }, []);
  return list;
}

function ChapterPicker({
  catalog,
  chosen,
  max,
  onPick,
  label,
}: {
  catalog: CatalogEntry[] | null;
  chosen: string[];
  max: number;
  onPick: (id: string) => void;
  label: string;
}) {
  const [q, setQ] = useState("");
  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!catalog || term.length < 2) return [];
    return catalog
      .filter((c) => !chosen.includes(c.id) && `${c.title} ${c.topic}`.toLowerCase().includes(term))
      .slice(0, 8);
  }, [catalog, q, chosen]);
  const full = chosen.length >= max;
  return (
    <div className={styles.picker}>
      <input
        className={people.input}
        type="search"
        value={q}
        disabled={full || catalog === null}
        placeholder={
          full ? `Up to ${max} chapters` : catalog === null ? "Loading chapters…" : "Search chapters, e.g. closures"
        }
        aria-label={label}
        onChange={(e) => setQ(e.target.value)}
      />
      {matches.length > 0 && (
        <ul className={styles.matches}>
          {matches.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  onPick(c.id);
                  setQ("");
                }}
              >
                <span className={styles.matchTopic}>{c.topic}</span> {c.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ClassForm({
  initial,
  catalog,
  now,
  busy,
  onSave,
  onCancel,
}: {
  initial: GroupClass | null;
  catalog: CatalogEntry[] | null;
  now: number;
  busy: boolean;
  onSave: (input: ClassInput) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [start, setStart] = useState(initial ? localInput(initial.at) : defaultStart(now));
  const [minutes, setMinutes] = useState(initial?.minutes ?? 60);
  const [link, setLink] = useState(initial?.link ?? "");
  const [about, setAbout] = useState(initial?.about ?? "");
  const [chapter, setChapter] = useState<string | null>(initial?.chapter ?? null);
  const [error, setError] = useState("");
  const chapterInfo = catalog?.find((c) => c.id === chapter);

  function submit() {
    const at = new Date(start);
    if (!title.trim()) return setError(CLASS_TEXT.no_title);
    if (Number.isNaN(at.getTime())) return setError("Pick a date and time.");
    if (!initial && at.getTime() < Date.now() + 5 * 60_000) return setError(CLASS_TEXT.bad_time);
    if (!CLASS_LINK.test(link.trim())) return setError(CLASS_TEXT.bad_link);
    setError("");
    onSave({ title: title.trim(), about: about.trim(), at: at.toISOString(), minutes, link: link.trim(), chapter });
  }

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className={styles.field}>
        <span>Title</span>
        <input
          className={people.input}
          value={title}
          maxLength={80}
          placeholder="Closures deep dive"
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>
      <div className={styles.twoUp}>
        <label className={styles.field}>
          <span>Starts</span>
          <input
            className={people.input}
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          <span>Length</span>
          <select className={people.input} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
            {LENGTHS.map((m) => (
              <option key={m} value={m}>
                {m < 60 ? `${m} min` : `${m / 60} ${m === 60 ? "hour" : "hours"}`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={styles.field}>
        <span>Call or stream link</span>
        <input
          className={people.input}
          type="url"
          value={link}
          maxLength={300}
          placeholder="Google Meet, Zoom, Teams, Jitsi or YouTube Live link"
          onChange={(e) => setLink(e.target.value)}
          required
        />
      </label>
      <div className={styles.field}>
        <span>Chapter (optional)</span>
        {chapter ? (
          <p className={styles.chosen}>
            {chapterInfo ? `${chapterInfo.topic}: ${chapterInfo.title}` : chapter}
            <button type="button" className={people.btnQuiet} onClick={() => setChapter(null)}>
              Remove
            </button>
          </p>
        ) : (
          <ChapterPicker
            catalog={catalog}
            chosen={[]}
            max={1}
            onPick={setChapter}
            label="Search a chapter for this class"
          />
        )}
      </div>
      <label className={styles.field}>
        <span>What to bring (optional)</span>
        <textarea
          className={styles.area}
          value={about}
          maxLength={500}
          rows={2}
          placeholder="Read the chapter first and bring one question."
          onChange={(e) => setAbout(e.target.value)}
        />
      </label>
      {error && (
        <p className={people.error} role="alert">
          {error}
        </p>
      )}
      <div className={people.row}>
        <button type="submit" className={people.btnPrimary} disabled={busy}>
          {busy ? "Saving…" : initial ? "Save changes" : "Schedule class"}
        </button>
        <button type="button" className={people.btn} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function GroupClasses({ group }: { group: StudyGroup }) {
  const owner = group.role === "owner";
  const now = useClientValue(nowMinute, 0);
  const catalog = useCatalog();
  const [classes, setClasses] = useState<GroupClass[] | null>(null);
  const [mode, setMode] = useState<{ kind: "new" } | { kind: "edit"; c: GroupClass } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [cancelling, setCancelling] = useState<GroupClass | null>(null);
  const [recordingFor, setRecordingFor] = useState<string | null>(null);
  const [recording, setRecording] = useState("");
  const [tick, setTick] = useState(now);

  const refresh = useCallback(async () => {
    const r = await loadClasses(group.id);
    if (r.ok) setClasses(r.value);
  }, [group.id]);

  useEffect(() => {
    let live = true;
    void loadClasses(group.id).then((r) => {
      if (live) setClasses(r.ok ? r.value : []);
    });
    return () => {
      live = false;
    };
  }, [group.id]);
  useSocialRefresh(refresh);

  useEffect(() => {
    const t = window.setInterval(() => setTick(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const clock = Math.max(now, tick);

  async function act(task: () => Promise<NetResult<string>>) {
    setBusy(true);
    setNote(null);
    const r = await task();
    setBusy(false);
    if (!r.ok) {
      setNote({ ok: false, text: r.error });
      return false;
    }
    const ok = ["created", "saved", "cancelled", "going", "maybe", "no"].includes(r.value);
    setNote({ ok, text: CLASS_TEXT[r.value] ?? "Done." });
    if (ok) {
      socialChanged();
      await refresh();
    }
    return ok;
  }

  const upcoming = (classes ?? []).filter((c) => !c.cancelled && phase(c, clock) !== "over");
  const past = (classes ?? []).filter((c) => phase(c, clock) === "over" && !c.cancelled);
  const cancelled = (classes ?? []).filter((c) => c.cancelled && phase(c, clock) !== "over");

  return (
    <section className={styles.block} aria-labelledby={`classes-${group.id}`}>
      <div className={people.cardHead}>
        <h3 id={`classes-${group.id}`} className={styles.blockTitle}>
          <span aria-hidden="true">🎓</span> Live classes
        </h3>
        {owner && !mode && (
          <button type="button" className={people.btnQuiet} onClick={() => setMode({ kind: "new" })}>
            + Schedule
          </button>
        )}
      </div>

      {mode && (
        <ClassForm
          key={mode.kind === "edit" ? mode.c.id : "new"}
          initial={mode.kind === "edit" ? mode.c : null}
          catalog={catalog}
          now={clock}
          busy={busy}
          onCancel={() => setMode(null)}
          onSave={async (input) => {
            const ok = await act(() =>
              mode.kind === "edit" ? updateClass(mode.c.id, input) : createClass(group.id, input)
            );
            if (ok) setMode(null);
          }}
        />
      )}

      {classes === null ? (
        <div className={people.wait} aria-busy="true" aria-label="Loading classes" />
      ) : upcoming.length === 0 && past.length === 0 && !mode ? (
        <p className={styles.empty}>
          {owner
            ? "No classes yet. Schedule one: pick a time, paste a Meet or YouTube Live link, and everyone gets a reminder."
            : "No classes scheduled yet. The person who runs the group can add one."}
        </p>
      ) : (
        <ul className={styles.classes}>
          {upcoming.map((c) => {
            const t = when(c.at);
            const p = phase(c, clock);
            const chapter = catalog?.find((x) => x.id === c.chapter);
            const mins = Math.max(1, Math.round((Date.parse(c.at) - clock) / 60_000));
            return (
              <li key={c.id} className={styles.classCard} data-phase={p}>
                <div className={styles.dateBlock} aria-hidden="true">
                  <span>{t.day}</span>
                  <strong>{t.date}</strong>
                  <span>{t.time}</span>
                </div>
                <div className={styles.classBody}>
                  <div className={styles.classTop}>
                    <strong className={styles.classTitle}>{c.title}</strong>
                    {p === "live" && <span className={styles.liveTag}>● Live now</span>}
                    {p === "soon" && <span className={styles.soonTag}>Starts in {mins} min</span>}
                  </div>
                  <p className={styles.classMeta}>
                    {t.day} {t.date}, {t.time} · {c.minutes} min
                    {c.host && <> · with {c.host.name}</>}
                  </p>
                  {chapter && (
                    <p className={styles.classMeta}>
                      Chapter:{" "}
                      <Link href={chapter.href} prefetch={false}>
                        {chapter.title}
                      </Link>
                    </p>
                  )}
                  {c.about && <p className={styles.classAbout}>{c.about}</p>}
                  {c.people.length > 0 && (
                    <div className={styles.going}>
                      <span className={styles.faces}>
                        {c.people.slice(0, 6).map((f) => (
                          <Face key={f.username} face={f} />
                        ))}
                      </span>
                      <span>
                        {c.going} going{c.maybe ? `, ${c.maybe} maybe` : ""}
                      </span>
                    </div>
                  )}
                  <div className={styles.rsvp} role="group" aria-label="Are you coming?">
                    {(["going", "maybe", "no"] as RsvpAnswer[]).map((a) => (
                      <button
                        key={a}
                        type="button"
                        aria-pressed={c.mine === a}
                        disabled={busy}
                        onClick={() => void act(() => rsvpClass(c.id, a))}
                      >
                        {a === "going" ? "Going" : a === "maybe" ? "Maybe" : "Can't make it"}
                      </button>
                    ))}
                  </div>
                  <div className={people.row}>
                    {p === "live" || p === "soon" ? (
                      <a className={people.btnPrimary} href={c.link} target="_blank" rel="noopener noreferrer">
                        Join class ↗
                      </a>
                    ) : (
                      <span className={styles.joinLater}>The join button opens 15 minutes before</span>
                    )}
                    <button
                      type="button"
                      className={people.btn}
                      onClick={() =>
                        downloadIcs(
                          {
                            id: c.id,
                            at: c.at,
                            minutes: c.minutes,
                            title: `${c.title} · ${group.name}`,
                            link: c.link,
                            note: c.about,
                            pageUrl: `${window.location.origin}/groups#group-${group.id}`,
                          },
                          "groundwork-class.ics"
                        )
                      }
                    >
                      Add to calendar
                    </button>
                    {owner && (
                      <>
                        <button type="button" className={people.btnQuiet} onClick={() => setMode({ kind: "edit", c })}>
                          Edit
                        </button>
                        <button type="button" className={people.btnQuiet} onClick={() => setCancelling(c)}>
                          Cancel class
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
          {cancelled.map((c) => (
            <li key={c.id} className={styles.cancelled}>
              <s>{c.title}</s> · {when(c.at).date} — cancelled
            </li>
          ))}
        </ul>
      )}

      {past.length > 0 && (
        <details className={styles.past}>
          <summary>Past classes and recordings ({past.length})</summary>
          <ul>
            {past
              .slice()
              .reverse()
              .map((c) => (
                <li key={c.id}>
                  <span>
                    <strong>{c.title}</strong> · {when(c.at).date}
                  </span>
                  {c.recording ? (
                    <a className={people.btn} href={c.recording} target="_blank" rel="noopener noreferrer">
                      ▶ Watch recording
                    </a>
                  ) : owner ? (
                    recordingFor === c.id ? (
                      <form
                        className={styles.recForm}
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!RECORDING_LINK.test(recording.trim())) {
                            setNote({ ok: false, text: "Use a YouTube, Google Drive, Loom or Zoom recording link." });
                            return;
                          }
                          void act(() => saveRecording(c.id, recording.trim())).then((ok) => {
                            if (ok) {
                              setRecordingFor(null);
                              setRecording("");
                            }
                          });
                        }}
                      >
                        <input
                          className={people.input}
                          type="url"
                          value={recording}
                          placeholder="Recording link"
                          aria-label={`Recording link for ${c.title}`}
                          onChange={(e) => setRecording(e.target.value)}
                        />
                        <button type="submit" className={people.btnPrimary} disabled={busy}>
                          Save
                        </button>
                      </form>
                    ) : (
                      <button type="button" className={people.btnQuiet} onClick={() => setRecordingFor(c.id)}>
                        + Add recording
                      </button>
                    )
                  ) : (
                    <span className={styles.joinLater}>No recording</span>
                  )}
                </li>
              ))}
          </ul>
        </details>
      )}

      {note && (
        <p className={note.ok ? people.ok : people.error} role={note.ok ? "status" : "alert"}>
          {note.text}
        </p>
      )}

      {cancelling && (
        <ConfirmDialog
          title={`Cancel "${cancelling.title}"?`}
          body="Everyone in the group gets a notification that it is off."
          confirmLabel="Cancel class"
          danger
          onConfirm={() => {
            const c = cancelling;
            setCancelling(null);
            void act(() => cancelClass(c.id));
          }}
          onClose={() => setCancelling(null)}
        />
      )}
    </section>
  );
}

function PlanEditor({
  week,
  initial,
  catalog,
  busy,
  onSave,
  onCancel,
}: {
  week: string;
  initial: PlanWeek | null;
  catalog: CatalogEntry[] | null;
  busy: boolean;
  onSave: (chapters: string[], note: string) => void;
  onCancel: () => void;
}) {
  const [list, setList] = useState<string[]>(initial?.chapters ?? []);
  const [noteText, setNoteText] = useState(initial?.note ?? "");
  const byId = useMemo(() => new Map((catalog ?? []).map((c) => [c.id, c])), [catalog]);
  return (
    <div className={styles.form}>
      <ol className={styles.planList}>
        {list.map((id, i) => (
          <li key={id}>
            <span>
              {byId.get(id)?.topic ? <span className={styles.matchTopic}>{byId.get(id)?.topic}</span> : null}{" "}
              {byId.get(id)?.title ?? id}
            </span>
            <span className={styles.planTools}>
              <button
                type="button"
                aria-label="Move up"
                disabled={i === 0}
                onClick={() => setList((l) => l.map((x, j) => (j === i - 1 ? l[i] : j === i ? l[i - 1] : x)))}
              >
                ↑
              </button>
              <button type="button" aria-label="Remove" onClick={() => setList((l) => l.filter((x) => x !== id))}>
                ✕
              </button>
            </span>
          </li>
        ))}
      </ol>
      <ChapterPicker
        catalog={catalog}
        chosen={list}
        max={12}
        onPick={(id) => setList((l) => [...l, id])}
        label={`Add a chapter for the week of ${week}`}
      />
      <label className={styles.field}>
        <span>Note for the group (optional)</span>
        <textarea
          className={styles.area}
          rows={2}
          maxLength={300}
          value={noteText}
          placeholder="Finish these before Saturday's class."
          onChange={(e) => setNoteText(e.target.value)}
        />
      </label>
      <div className={people.row}>
        <button
          type="button"
          className={people.btnPrimary}
          disabled={busy || list.length === 0}
          onClick={() => onSave(list, noteText.trim())}
        >
          {busy ? "Saving…" : "Save plan"}
        </button>
        {initial && (
          <button type="button" className={people.btnQuiet} disabled={busy} onClick={() => onSave([], "")}>
            Remove plan
          </button>
        )}
        <button type="button" className={people.btn} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function PlanWeekView({
  groupId,
  week,
  thisWeek,
  catalog,
}: {
  groupId: string;
  week: PlanWeek;
  thisWeek: string;
  catalog: CatalogEntry[] | null;
}) {
  const doneKey = useProgressValue(() => week.chapters.filter((id) => progress.isChapterDone(id)).join(","), "");
  const myDone = useMemo(() => (doneKey ? doneKey.split(",") : []), [doneKey]);
  const me = week.members.find((m) => m.me);
  const serverMine = me ? [...me.done].sort().join(",") : "";

  useEffect(() => {
    if (!me || [...myDone].sort().join(",") === serverMine) return;
    void savePlanProgress(groupId, week.week, myDone);
  }, [groupId, week.week, myDone, serverMine, me]);

  const byId = new Map((catalog ?? []).map((c) => [c.id, c]));
  const total = week.chapters.length;
  const members = week.members
    .map((m) => ({ ...m, count: m.me ? myDone.length : m.done.length }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className={styles.week}>
      <p className={styles.weekHead}>
        <strong>{weekLabel(week.week, thisWeek)}</strong>
        <span>
          {myDone.length}/{total} done by you
        </span>
      </p>
      {week.note && <p className={styles.classAbout}>{week.note}</p>}
      <ol className={styles.planList}>
        {week.chapters.map((id) => {
          const c = byId.get(id);
          const done = myDone.includes(id);
          return (
            <li key={id} data-done={done || undefined}>
              <span className={styles.tick} aria-label={done ? "Done" : "Not done yet"}>
                {done ? "✓" : ""}
              </span>
              {c ? (
                <Link href={c.href} prefetch={false}>
                  <span className={styles.matchTopic}>{c.topic}</span> {c.title}
                </Link>
              ) : (
                <span>{id}</span>
              )}
            </li>
          );
        })}
      </ol>
      <ul className={styles.memberBars} aria-label="Group progress">
        {members.map((m) => (
          <li key={m.username}>
            <Face face={m} />
            <span className={styles.memberName}>{m.me ? "You" : m.name.split(" ")[0]}</span>
            <span className={styles.bar} aria-hidden="true">
              <span style={{ width: `${Math.round((m.count / total) * 100)}%` }} />
            </span>
            <span className={styles.barCount}>
              {m.count}/{total}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GroupPlanPanel({ group }: { group: StudyGroup }) {
  const owner = group.role === "owner";
  const catalog = useCatalog();
  const [plan, setPlan] = useState<GroupPlan | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const refresh = useCallback(async () => {
    const r = await loadPlan(group.id);
    if (r.ok && r.value) setPlan(r.value);
  }, [group.id]);

  useEffect(() => {
    let live = true;
    void loadPlan(group.id).then((r) => {
      if (!live) return;
      if (r.ok && r.value) setPlan(r.value);
      else setFailed(true);
    });
    return () => {
      live = false;
    };
  }, [group.id]);
  useSocialRefresh(refresh);

  if (!plan) {
    return failed ? null : <div className={people.wait} aria-busy="true" aria-label="Loading the chapter plan" />;
  }

  const current = plan.weeks.find((w) => w.week === plan.thisWeek) ?? null;
  const nextWeek = addDays(plan.thisWeek, 7);
  const next = plan.weeks.find((w) => w.week === nextWeek) ?? null;
  const later = plan.weeks.filter((w) => w.week > nextWeek);

  async function save(week: string, chapters: string[], text: string) {
    setBusy(true);
    setNote(null);
    const r = await savePlan(group.id, week, chapters, text);
    setBusy(false);
    if (!r.ok) return setNote({ ok: false, text: r.error });
    const ok = r.value === "saved" || r.value === "cleared";
    setNote({
      ok,
      text: r.value === "saved" ? "Plan saved. The group can see it now." : (CLASS_TEXT[r.value] ?? "Done."),
    });
    if (ok) {
      setEditing(null);
      socialChanged();
      await refresh();
    }
  }

  return (
    <section className={styles.block} aria-labelledby={`plan-${group.id}`}>
      <div className={people.cardHead}>
        <h3 id={`plan-${group.id}`} className={styles.blockTitle}>
          <span aria-hidden="true">📚</span> Chapter plan
        </h3>
        {owner && !editing && (
          <span className={people.row}>
            <button type="button" className={people.btnQuiet} onClick={() => setEditing(plan.thisWeek)}>
              {current ? "Edit this week" : "Plan this week"}
            </button>
            <button type="button" className={people.btnQuiet} onClick={() => setEditing(nextWeek)}>
              {next ? "Edit next week" : "Plan next week"}
            </button>
          </span>
        )}
      </div>

      {editing && (
        <>
          <p className={styles.weekHead}>
            <strong>{weekLabel(editing, plan.thisWeek)}</strong>
          </p>
          <PlanEditor
            key={editing}
            week={editing}
            initial={plan.weeks.find((w) => w.week === editing) ?? null}
            catalog={catalog}
            busy={busy}
            onCancel={() => setEditing(null)}
            onSave={(chapters, text) => void save(editing, chapters, text)}
          />
        </>
      )}

      {!editing && !current && !next && (
        <p className={styles.empty}>
          {owner
            ? "Pick the chapters everyone reads this week. Each member's ticks show up here as they finish them."
            : "No plan for this week yet."}
        </p>
      )}
      {!editing && current && (
        <PlanWeekView groupId={group.id} week={current} thisWeek={plan.thisWeek} catalog={catalog} />
      )}
      {!editing && next && <PlanWeekView groupId={group.id} week={next} thisWeek={plan.thisWeek} catalog={catalog} />}
      {!editing && later.length > 0 && (
        <p className={styles.joinLater}>
          Also planned: {later.map((w) => weekLabel(w.week, plan.thisWeek)).join(", ")}
        </p>
      )}
      {note && (
        <p className={note.ok ? people.ok : people.error} role={note.ok ? "status" : "alert"}>
          {note.text}
        </p>
      )}
    </section>
  );
}
