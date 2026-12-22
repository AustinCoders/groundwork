"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "@/components/study/study.module.css";
import type { QuizBank, QuizItem, QuizLevel } from "@/content/quizzes/types";
import { cardStates } from "@/lib/flashcards/model";
import { type QuizRun, saveRun, useRuns } from "@/lib/quizRuns";
import { useClock } from "@/lib/useClock";
import q from "./quiz.module.css";

type BankChoice = "javascript" | "react" | "mixed";
type LevelChoice = QuizLevel | "any";

interface Shown {
  item: QuizItem;
  order: number[];
}

interface Answer {
  id: string;
  picked: number;
  right: boolean;
}

type Phase =
  | { kind: "setup" }
  | { kind: "run"; bank: BankChoice; list: Shown[]; at: number; answers: Answer[]; started: number }
  | { kind: "done"; bank: BankChoice; list: Shown[]; answers: Answer[]; seconds: number };

const LEVELS: { id: LevelChoice; label: string }[] = [
  { id: "any", label: "Any level" },
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

const BANK_LABEL: Record<BankChoice, string> = { javascript: "JavaScript", react: "React", mixed: "Mixed" };

function shuffle<T>(list: T[]): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function prepare(items: QuizItem[]): Shown[] {
  return items.map((item) => ({ item, order: shuffle(item.choices.map((_, i) => i)) }));
}

function clock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function looksLikeCode(text: string): boolean {
  return (
    /^[\w$."'`[\]{}()\-+*/<>=!&|:, ]+$/.test(text) && /[()[\]{}."'`]|^\d|^(true|false|null|undefined|NaN)$/.test(text)
  );
}

function when(at: number, now: number): string {
  const days = Math.floor((now - at) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function QuizView({ banks }: { banks: QuizBank[] }) {
  const runs = useRuns();
  const [bank, setBank] = useState<BankChoice>("javascript");
  const [level, setLevel] = useState<LevelChoice>("any");
  const [length, setLength] = useState(10);
  const [phase, setPhase] = useState<Phase>({ kind: "setup" });
  const [note, setNote] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const byId = useMemo(() => new Map(banks.flatMap((b) => b.items.map((i) => [i.id, i] as const))), [banks]);

  const pool = useMemo(() => {
    const items = banks.filter((b) => bank === "mixed" || b.id === bank).flatMap((b) => b.items);
    return level === "any" ? items : items.filter((i) => i.level === level);
  }, [banks, bank, level]);

  const lastMissed = useMemo(() => {
    const last = [...runs].reverse().find((r) => r.missed.length > 0);
    return last ? last.missed.filter((id) => byId.has(id)) : [];
  }, [runs, byId]);

  const now = useClock(phase.kind === "run");

  useEffect(() => {
    headingRef.current?.focus();
  }, [phase.kind]);

  const start = useCallback((items: QuizItem[], which: BankChoice) => {
    if (items.length === 0) return;
    setNote("");
    setPhase({ kind: "run", bank: which, list: prepare(items), at: 0, answers: [], started: Date.now() });
  }, []);

  const startNew = () => start(shuffle(pool).slice(0, length), bank);

  const startMissed = (ids: string[]) => {
    const items = ids.map((id) => byId.get(id)).filter((i): i is QuizItem => Boolean(i));
    const banksIn = new Set(items.map((i) => (i.id.startsWith("js-") ? "javascript" : "react")));
    start(shuffle(items), banksIn.size === 1 ? ([...banksIn][0] as BankChoice) : "mixed");
  };

  const pick = useCallback((shownIndex: number) => {
    setPhase((p) => {
      if (p.kind !== "run" || p.answers.length > p.at) return p;
      const shown = p.list[p.at];
      const picked = shown.order[shownIndex];
      return { ...p, answers: [...p.answers, { id: shown.item.id, picked, right: picked === shown.item.answer }] };
    });
  }, []);

  const next = useCallback(() => {
    setPhase((p) => {
      if (p.kind !== "run" || p.answers.length <= p.at) return p;
      if (p.at + 1 < p.list.length) return { ...p, at: p.at + 1 };
      const seconds = Math.max(1, Math.round((Date.now() - p.started) / 1000));
      const run: QuizRun = {
        id: `r${Date.now().toString(36)}`,
        bank: p.bank,
        score: p.answers.filter((a) => a.right).length,
        total: p.list.length,
        seconds,
        at: Date.now(),
        missed: p.answers.filter((a) => !a.right).map((a) => a.id),
      };
      saveRun(run);
      return { kind: "done", bank: p.bank, list: p.list, answers: p.answers, seconds };
    });
  }, []);

  useEffect(() => {
    if (phase.kind !== "run") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      const answered = phase.answers.length > phase.at;
      if (!answered && /^[1-4]$/.test(e.key)) {
        e.preventDefault();
        pick(Number(e.key) - 1);
      } else if (answered && (e.key === "Enter" || e.key === "ArrowRight")) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, pick, next]);

  const addToCards = (ids: string[]) => {
    const t = Date.now();
    cardStates.update((cur) => {
      const out = { ...cur };
      for (const id of ids) {
        const prev = out[id];
        out[id] = prev ? { ...prev, due: t, ivl: 0, at: t } : { due: t, ivl: 0, ease: 2.5, reps: 0, lapses: 0, at: t };
      }
      return out;
    });
    setNote(`${ids.length} ${ids.length === 1 ? "card is" : "cards are"} due now in Flashcards.`);
  };

  if (phase.kind === "run") {
    const shown = phase.list[phase.at];
    const answer = phase.answers[phase.at];
    const right = phase.answers.filter((a) => a.right).length;
    const elapsed = Math.max(0, Math.round((now - phase.started) / 1000));
    const plain = shown.item.choices.some((c) => !looksLikeCode(c));
    return (
      <div className={s.page}>
        <div className={`${s.narrow} ${s.stack}`}>
          <div className={s.rowBetween}>
            <div className={s.row}>
              <span className={s.chipAccent}>{BANK_LABEL[phase.bank]}</span>
              <span className={s.chip}>{shown.item.topic}</span>
              <span className={s.chip}>{shown.item.level}</span>
            </div>
            <div className={s.row}>
              <span className={q.timer} aria-label={`Time ${clock(elapsed)}`}>
                {clock(elapsed)}
              </span>
              <span className={q.timer}>
                {right}/{phase.answers.length} right
              </span>
              <button type="button" className={s.btnGhost} onClick={() => setPhase({ kind: "setup" })}>
                Quit
              </button>
            </div>
          </div>
          <div
            className={s.bar}
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={phase.list.length}
            aria-valuenow={phase.answers.length}
          >
            <div className={s.barFill} style={{ width: `${(phase.answers.length / phase.list.length) * 100}%` }} />
          </div>
          <p className={s.kicker}>
            Question {phase.at + 1} of {phase.list.length}
          </p>
          <h1 className={q.question} ref={headingRef} tabIndex={-1}>
            {shown.item.prompt}
          </h1>
          {shown.item.code && (
            <pre className={s.code} tabIndex={0} aria-label="Code for this question">
              <code>{shown.item.code}</code>
            </pre>
          )}
          <ol className={q.choices}>
            {shown.order.map((choiceIndex, i) => {
              let state: string | undefined;
              if (answer) {
                if (choiceIndex === shown.item.answer) state = "right";
                else if (choiceIndex === answer.picked) state = "wrong";
                else state = "dim";
              }
              return (
                <li key={choiceIndex}>
                  <button
                    type="button"
                    className={q.choice}
                    data-state={state}
                    disabled={Boolean(answer)}
                    onClick={() => pick(i)}
                  >
                    <span className={q.choiceKey} aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className={q.choiceText} data-plain={plain}>
                      {shown.item.choices[choiceIndex]}
                    </span>
                    {state === "right" && <span className={s.srOnly}> (correct answer)</span>}
                    {state === "wrong" && <span className={s.srOnly}> (your answer, wrong)</span>}
                  </button>
                </li>
              );
            })}
          </ol>
          <div aria-live="polite">
            {answer && (
              <div className={q.why} data-right={answer.right}>
                <span className={q.whyLead}>{answer.right ? "Right." : "Not quite."}</span>
                {shown.item.why}
              </div>
            )}
          </div>
          {answer ? (
            <div className={s.row}>
              <button type="button" className={s.btnPrimary} onClick={next} autoFocus>
                {phase.at + 1 < phase.list.length ? "Next question" : "See your score"}
              </button>
              <span className={s.hint}>
                or press <kbd className={s.kbd}>Enter</kbd>
              </span>
            </div>
          ) : (
            <p className={s.hint}>
              Press <kbd className={s.kbd}>1</kbd>–<kbd className={s.kbd}>4</kbd> to answer.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (phase.kind === "done") {
    const right = phase.answers.filter((a) => a.right).length;
    const total = phase.list.length;
    const pct = Math.round((right / total) * 100);
    const missed = phase.list.filter((sh) => phase.answers.find((a) => a.id === sh.item.id && !a.right));
    const topics = new Map<string, { right: number; total: number }>();
    for (const sh of phase.list) {
      const t = topics.get(sh.item.topic) ?? { right: 0, total: 0 };
      t.total++;
      if (phase.answers.find((a) => a.id === sh.item.id)?.right) t.right++;
      topics.set(sh.item.topic, t);
    }
    const verdict =
      pct >= 90
        ? "Interview ready on these."
        : pct >= 70
          ? "Solid. Tidy up the misses."
          : pct >= 50
            ? "Halfway there."
            : "Worth another pass.";
    return (
      <div className={s.page}>
        <div className={`${s.narrow} ${s.stack}`}>
          <div className={s.panel}>
            <p className={s.kicker}>{BANK_LABEL[phase.bank]} quiz finished</p>
            <h1 className={q.score} ref={headingRef} tabIndex={-1}>
              {right}/{total}
            </h1>
            <p className={s.lead}>
              {pct}% in {clock(phase.seconds)}. {verdict}
            </p>
            <div className={s.row} style={{ marginTop: 16 }}>
              {missed.length > 0 && (
                <button
                  type="button"
                  className={s.btnPrimary}
                  onClick={() => startMissed(missed.map((m) => m.item.id))}
                >
                  Retry the {missed.length} missed
                </button>
              )}
              {missed.length > 0 && (
                <button type="button" className={s.btn} onClick={() => addToCards(missed.map((m) => m.item.id))}>
                  Add missed to flashcards
                </button>
              )}
              <button
                type="button"
                className={missed.length ? s.btnGhost : s.btnPrimary}
                onClick={() => setPhase({ kind: "setup" })}
              >
                New quiz
              </button>
            </div>
            <p className={s.status} role="status">
              {note}{" "}
              {note && (
                <Link href="/flashcards" className={s.btnGhost}>
                  Open flashcards
                </Link>
              )}
            </p>
          </div>

          <section className={s.panel} aria-labelledby="by-topic">
            <h2 id="by-topic" className={s.sectionTitle}>
              By topic
            </h2>
            <div style={{ marginTop: 8 }}>
              {[...topics.entries()]
                .sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)
                .map(([topic, t]) => (
                  <div key={topic} className={q.topicRow}>
                    <span>{topic}</span>
                    <div className={s.bar} aria-hidden="true">
                      <div className={s.barFill} style={{ width: `${(t.right / t.total) * 100}%` }} />
                    </div>
                    <span className={t.right === t.total ? s.chipGood : t.right === 0 ? s.chipBad : s.chipWarn}>
                      {t.right}/{t.total}
                    </span>
                  </div>
                ))}
            </div>
          </section>

          {missed.length > 0 && (
            <section className={s.panel} aria-labelledby="missed">
              <h2 id="missed" className={s.sectionTitle} style={{ marginBottom: 12 }}>
                What you missed
              </h2>
              {missed.map((sh) => {
                const a = phase.answers.find((x) => x.id === sh.item.id);
                return (
                  <article key={sh.item.id} className={q.missed}>
                    <p className={q.missedPrompt}>{sh.item.prompt}</p>
                    {sh.item.code && (
                      <pre className={s.code} tabIndex={0} aria-label="Code for this question">
                        <code>{sh.item.code}</code>
                      </pre>
                    )}
                    {a && (
                      <p className={q.answerLine}>
                        You said <code>{sh.item.choices[a.picked]}</code>
                      </p>
                    )}
                    <p className={q.answerLine}>
                      Answer <code>{sh.item.choices[sh.item.answer]}</code>
                    </p>
                    <div className={q.why}>{sh.item.why}</div>
                  </article>
                );
              })}
            </section>
          )}
        </div>
      </div>
    );
  }

  const bankRuns = runs.filter((r) => r.bank === bank);
  const best = bankRuns.reduce((m, r) => Math.max(m, Math.round((r.score / r.total) * 100)), 0);
  const recent = [...runs].reverse().slice(0, 8);
  const sizes = [10, 20].filter((n) => n < pool.length);

  return (
    <div className={s.page}>
      <header className={s.hero}>
        <p className={s.kicker}>Practice</p>
        <h1 className={s.heading} ref={headingRef} tabIndex={-1}>
          JavaScript and React quizzes
        </h1>
        <p className={s.lead}>
          Short timed rounds on the things interviews poke at. Every answer comes with the reason, and the ones you miss
          can go straight into your flashcards.
        </p>
      </header>

      <div className={s.stack}>
        <section className={`${s.panel} ${s.stack}`} aria-labelledby="setup">
          <h2 id="setup" className={s.srOnly}>
            Set up a quiz
          </h2>
          <div className={s.field}>
            <span className={s.label} id="pick-bank">
              Topic
            </span>
            <div className={s.segment} role="group" aria-labelledby="pick-bank">
              {(["javascript", "react", "mixed"] as BankChoice[]).map((b) => (
                <button key={b} type="button" aria-pressed={bank === b} onClick={() => setBank(b)}>
                  {BANK_LABEL[b]}
                </button>
              ))}
            </div>
          </div>
          <div className={s.field}>
            <span className={s.label} id="pick-level">
              Level
            </span>
            <div className={s.segment} role="group" aria-labelledby="pick-level">
              {LEVELS.map((l) => (
                <button key={l.id} type="button" aria-pressed={level === l.id} onClick={() => setLevel(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <div className={s.field}>
            <span className={s.label} id="pick-length">
              Questions
            </span>
            <div className={s.segment} role="group" aria-labelledby="pick-length">
              {sizes.map((n) => (
                <button key={n} type="button" aria-pressed={length === n} onClick={() => setLength(n)}>
                  {n}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={length >= pool.length || !sizes.includes(length)}
                onClick={() => setLength(999)}
              >
                All {pool.length}
              </button>
            </div>
          </div>
          <div className={s.rowBetween}>
            <button type="button" className={s.btnPrimary} onClick={startNew} disabled={pool.length === 0}>
              Start {Math.min(length, pool.length)} questions
            </button>
            {bankRuns.length > 0 && (
              <span className={s.muted}>
                Best {BANK_LABEL[bank]} score {best}% over {bankRuns.length} {bankRuns.length === 1 ? "run" : "runs"}
              </span>
            )}
          </div>
        </section>

        {lastMissed.length > 0 && (
          <section className={`${s.panel} ${s.rowBetween}`} aria-labelledby="again">
            <div>
              <h2 id="again" className={s.sectionTitle}>
                Missed last time
              </h2>
              <p className={s.muted}>
                {lastMissed.length} {lastMissed.length === 1 ? "question" : "questions"} from your latest run with
                misses.
              </p>
            </div>
            <button type="button" className={s.btn} onClick={() => startMissed(lastMissed)}>
              Retry them
            </button>
          </section>
        )}

        <section aria-labelledby="history">
          <div className={s.sectionHead}>
            <h2 id="history" className={s.sectionTitle}>
              Recent runs
            </h2>
            <Link href="/flashcards" className={s.btnGhost}>
              Flashcards
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className={s.empty}>
              <p className={s.muted}>Your scores show up here after the first round.</p>
            </div>
          ) : (
            <ul className={`${s.panel} ${s.list}`}>
              {recent.map((r) => {
                const pct = Math.round((r.score / r.total) * 100);
                return (
                  <li key={r.id} className={s.listItem}>
                    <span className={s.row}>
                      <span className={s.chip}>{BANK_LABEL[r.bank]}</span>
                      <span className={s.muted}>
                        {when(r.at, now)} · {clock(r.seconds)}
                      </span>
                    </span>
                    <span className={pct >= 80 ? s.chipGood : pct >= 50 ? s.chipWarn : s.chipBad}>
                      {r.score}/{r.total}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
