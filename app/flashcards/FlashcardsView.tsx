"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RichHtml } from "@/components/check/RichHtml";
import s from "@/components/study/study.module.css";
import type { DeckMeta } from "@/lib/flashcards/builtIn";
import {
  BACK_MAX,
  buildQueue,
  type Card,
  type CardState,
  cardStates,
  customDecks,
  type Deck,
  FRONT_MAX,
  type Grade,
  idStats,
  myCards,
  myDecks,
  newId,
  nextLabel,
  reviewedToday,
  schedule,
} from "@/lib/flashcards/model";
import { inline, Markdown } from "@/lib/qa/Markdown";
import { useClock } from "@/lib/useClock";
import c from "./cards.module.css";

const GRADES: { id: Grade; label: string; key: string }[] = [
  { id: "again", label: "Again", key: "1" },
  { id: "hard", label: "Hard", key: "2" },
  { id: "good", label: "Good", key: "3" },
  { id: "easy", label: "Easy", key: "4" },
];

const loaded = new Map<string, Promise<Card[]>>();

function loadDeck(id: string): Promise<Card[]> {
  let p = loaded.get(id);
  if (!p) {
    p = fetch(`/api/flashcards/${encodeURIComponent(id)}`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Card[]>;
      })
      .catch((e: unknown) => {
        loaded.delete(id);
        throw e;
      });
    loaded.set(id, p);
  }
  return p;
}

type View =
  | { kind: "home" }
  | { kind: "loading"; title: string }
  | { kind: "study"; title: string; queue: Card[]; done: number; flipped: boolean; history: Undo[] }
  | { kind: "finished"; title: string; done: number }
  | { kind: "edit"; deck: string };

interface Undo {
  queue: Card[];
  id: string;
  prev: CardState | undefined;
}

export function FlashcardsView({ decks }: { decks: DeckMeta[] }) {
  const states = cardStates.useAll();
  const mineDecks = myDecks.useAll();
  const mineCards = myCards.useAll();
  const now = useClock(true, 30_000);
  const [view, setView] = useState<View>({ kind: "home" });
  const [error, setError] = useState("");
  const [newDeck, setNewDeck] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const custom = useMemo(() => customDecks(mineDecks, mineCards), [mineDecks, mineCards]);

  const rows = useMemo(
    () => [
      ...decks.map((d) => ({ id: d.id, name: d.name, blurb: d.blurb, ids: d.ids, mine: false })),
      ...custom.map((d) => ({ id: d.id, name: d.name, blurb: d.blurb, ids: d.cards.map((x) => x.id), mine: true })),
    ],
    [decks, custom]
  );

  const stats = useMemo(() => new Map(rows.map((r) => [r.id, idStats(r.ids, states, now)])), [rows, states, now]);
  const totalDue = [...stats.values()].reduce((n, st) => n + st.due, 0);
  const totalNew = [...stats.values()].reduce((n, st) => n + st.newToday, 0);
  const learned = [...stats.values()].reduce((n, st) => n + st.learned, 0);
  const today = reviewedToday(states, now);

  useEffect(() => {
    headingRef.current?.focus();
  }, [view.kind]);

  const deckCards = useCallback(
    async (id: string): Promise<Deck> => {
      const mine = custom.find((d) => d.id === id);
      if (mine) return mine;
      const meta = decks.find((d) => d.id === id);
      if (!meta) throw new Error("missing");
      return { id, name: meta.name, blurb: meta.blurb, cards: await loadDeck(id) };
    },
    [custom, decks]
  );

  const study = async (ids: string[], title: string) => {
    setError("");
    setView({ kind: "loading", title });
    try {
      const at = Date.now();
      const all = await Promise.all(ids.map(deckCards));
      const current = cardStates.read();
      const queue = all.flatMap((d) => buildQueue(d, current, at));
      if (queue.length === 0) {
        setView({ kind: "finished", title, done: 0 });
        return;
      }
      setView({ kind: "study", title, queue, done: 0, flipped: false, history: [] });
    } catch {
      setError("The cards did not load. Check your connection and try again.");
      setView({ kind: "home" });
    }
  };

  const flip = useCallback(() => {
    setView((v) => (v.kind === "study" && !v.flipped ? { ...v, flipped: true } : v));
  }, []);

  const grade = useCallback(
    (g: Grade) => {
      if (view.kind !== "study" || !view.flipped) return;
      const card = view.queue[0];
      const at = Date.now();
      const prev = cardStates.read()[card.id];
      cardStates.update((cur) => ({ ...cur, [card.id]: schedule(prev, g, at) }));
      const rest = view.queue.slice(1);
      const queue = g === "again" ? [...rest, card] : rest;
      const history = [...view.history.slice(-19), { queue: view.queue, id: card.id, prev }];
      if (queue.length === 0) setView({ kind: "finished", title: view.title, done: view.done + 1 });
      else setView({ ...view, queue, done: view.done + 1, flipped: false, history });
    },
    [view]
  );

  const undo = useCallback(() => {
    if (view.kind !== "study" || view.history.length === 0) return;
    const last = view.history[view.history.length - 1];
    cardStates.update((cur) => {
      const out = { ...cur };
      if (last.prev) out[last.id] = last.prev;
      else delete out[last.id];
      return out;
    });
    setView({
      ...view,
      queue: last.queue,
      done: Math.max(0, view.done - 1),
      flipped: true,
      history: view.history.slice(0, -1),
    });
  }, [view]);

  useEffect(() => {
    if (view.kind !== "study") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (!view.flipped && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        flip();
        return;
      }
      if (view.flipped) {
        const g = GRADES.find((x) => x.key === e.key);
        if (g) {
          e.preventDefault();
          grade(g.id);
          return;
        }
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          grade("good");
          return;
        }
      }
      if (e.key === "u" || e.key === "z") {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, flip, grade, undo]);

  const createDeck = () => {
    const name = newDeck.trim().slice(0, 60);
    if (!name) return;
    const id = newId("d");
    myDecks.update((cur) => ({ ...cur, [id]: { name, at: Date.now() } }));
    setNewDeck("");
    setView({ kind: "edit", deck: id });
  };

  if (view.kind === "loading") {
    return (
      <div className={s.page}>
        <div className={`${s.narrow} ${s.empty}`} role="status">
          <h1 className={s.sectionTitle} ref={headingRef} tabIndex={-1}>
            {view.title}
          </h1>
          <p className={s.muted}>Shuffling the cards…</p>
        </div>
      </div>
    );
  }

  if (view.kind === "finished") {
    return (
      <div className={s.page}>
        <div className={`${s.narrow} ${s.panel} ${s.stack}`}>
          <p className={s.kicker}>{view.title}</p>
          <h1 className={s.heading} ref={headingRef} tabIndex={-1}>
            {view.done > 0 ? "Done for now" : "Nothing due here"}
          </h1>
          <p className={s.lead}>
            {view.done > 0
              ? `You went through ${view.done} ${view.done === 1 ? "card" : "cards"}. The ones you knew come back later; the hard ones come back sooner.`
              : "Every card in this deck is scheduled for later, and today’s new cards are used up. Come back tomorrow."}
          </p>
          <div className={s.row}>
            <button type="button" className={s.btnPrimary} onClick={() => setView({ kind: "home" })}>
              Back to decks
            </button>
            <Link href="/quiz" className={s.btn}>
              Take a quiz
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (view.kind === "study") {
    const card = view.queue[0];
    const st = states[card.id];
    const remaining = view.queue.length;
    const isNew = !st;
    return (
      <div className={s.page}>
        <div className={`${s.narrow} ${s.stack}`}>
          <div className={s.rowBetween}>
            <div className={c.counts}>
              <span className={s.chipAccent}>{view.title}</span>
              <span className={s.chip}>{remaining} left</span>
              {isNew ? (
                <span className={s.chipWarn}>New</span>
              ) : st.lapses > 2 ? (
                <span className={s.chipBad}>Tricky</span>
              ) : null}
            </div>
            <div className={s.row}>
              <button type="button" className={s.btnGhost} onClick={undo} disabled={view.history.length === 0}>
                Undo
              </button>
              <button type="button" className={s.btnGhost} onClick={() => setView({ kind: "home" })}>
                Stop
              </button>
            </div>
          </div>
          <div
            className={s.bar}
            role="progressbar"
            aria-label="Session progress"
            aria-valuemin={0}
            aria-valuemax={view.done + remaining}
            aria-valuenow={view.done}
          >
            <div className={s.barFill} style={{ width: `${(view.done / (view.done + remaining)) * 100}%` }} />
          </div>
          <article className={c.face} aria-live="polite">
            <h1 className={c.front} data-mine={Boolean(card.mine)} ref={headingRef} tabIndex={-1}>
              {card.mine ? inline(card.front, "front") : card.front}
            </h1>
            {card.code && (
              <pre className={s.code} tabIndex={0} aria-label="Code on this card">
                <code>{card.code}</code>
              </pre>
            )}
            {view.flipped && (
              <>
                <hr className={c.divider} />
                {card.mine ? (
                  <Markdown source={card.back} className={s.prose} />
                ) : (
                  <>
                    <p className={c.answer}>{card.back}</p>
                    {card.extra && <RichHtml html={card.extra} label="Answer notes" className={s.prose} />}
                  </>
                )}
              </>
            )}
          </article>
          {view.flipped ? (
            <div className={c.grades} role="group" aria-label="How well did you know it?">
              {GRADES.map((g) => (
                <button key={g.id} type="button" className={c.grade} data-grade={g.id} onClick={() => grade(g.id)}>
                  <span className={c.gradeName}>{g.label}</span>
                  <span className={c.gradeWhen}>
                    <kbd className={s.kbd}>{g.key}</kbd> {nextLabel(st, g.id, now)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className={s.row}>
              <button type="button" className={s.btnPrimary} onClick={flip} autoFocus>
                Show answer
              </button>
              <span className={s.hint}>
                or press <kbd className={s.kbd}>Space</kbd>
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view.kind === "edit") {
    const deck = custom.find((d) => d.id === view.deck);
    if (!deck) {
      return (
        <div className={s.page}>
          <div className={`${s.narrow} ${s.empty}`}>
            <h1 className={s.sectionTitle} ref={headingRef} tabIndex={-1}>
              This deck is gone
            </h1>
            <button type="button" className={s.btn} onClick={() => setView({ kind: "home" })}>
              Back to decks
            </button>
          </div>
        </div>
      );
    }
    return (
      <DeckEditor
        deck={deck}
        headingRef={headingRef}
        onBack={() => setView({ kind: "home" })}
        onStudy={() => study([deck.id], deck.name)}
      />
    );
  }

  return (
    <div className={s.page}>
      <header className={s.hero}>
        <p className={s.kicker}>Practice</p>
        <h1 className={s.heading} ref={headingRef} tabIndex={-1}>
          Flashcards
        </h1>
        <p className={s.lead}>
          Spaced repetition: a card you know comes back in days, then weeks; a card you miss comes back in a minute. Ten
          minutes a day keeps the whole interview bank warm.
        </p>
      </header>

      <div className={s.stack}>
        <section className={`${s.panel} ${s.stack}`} aria-labelledby="today">
          <h2 id="today" className="visually-hidden">
            Today
          </h2>
          <div className={s.stats}>
            <div className={s.stat}>
              <span className={s.statValue}>{totalDue}</span>
              <span className={s.statLabel}>Due for review</span>
            </div>
            <div className={s.stat}>
              <span className={s.statValue}>{totalNew}</span>
              <span className={s.statLabel}>New today</span>
            </div>
            <div className={s.stat}>
              <span className={s.statValue}>{today}</span>
              <span className={s.statLabel}>Reviewed today</span>
            </div>
            <div className={s.stat}>
              <span className={s.statValue}>{learned}</span>
              <span className={s.statLabel}>Cards learned</span>
            </div>
          </div>
          <div className={s.row}>
            <button
              type="button"
              className={s.btnPrimary}
              disabled={totalDue === 0}
              onClick={() =>
                study(
                  rows.filter((r) => (stats.get(r.id)?.due ?? 0) > 0).map((r) => r.id),
                  "All due cards"
                )
              }
            >
              {totalDue > 0 ? `Review ${totalDue} due` : "No reviews due"}
            </button>
            <Link href="/quiz" className={s.btn}>
              Take a quiz
            </Link>
          </div>
          {error && (
            <p className={s.status} role="alert">
              {error}
            </p>
          )}
        </section>

        <section aria-labelledby="decks">
          <div className={s.sectionHead}>
            <h2 id="decks" className={s.sectionTitle}>
              Decks
            </h2>
            <span className={s.muted}>Up to 15 new cards a day per deck</span>
          </div>
          <div className={s.grid}>
            {rows.map((r) => {
              const st = stats.get(r.id);
              if (!st) return null;
              const ready = st.due + st.newToday;
              return (
                <article key={r.id} className={s.tile}>
                  <div className={s.rowBetween}>
                    <h3 className={s.tileTitle}>{r.name}</h3>
                    {r.mine && <span className={s.chip}>Yours</span>}
                  </div>
                  <p className={s.muted}>{r.blurb}</p>
                  <div className={c.counts}>
                    <span className={st.due ? s.chipBad : s.chip}>{st.due} due</span>
                    <span className={st.newToday ? s.chipWarn : s.chip}>{st.newToday} new</span>
                    <span className={s.chipGood}>
                      {st.learned}/{st.total} seen
                    </span>
                  </div>
                  <div className={s.bar} role="img" aria-label={`${st.mature} of ${st.total} cards well known`}>
                    <div className={s.barFill} style={{ width: `${st.total ? (st.learned / st.total) * 100 : 0}%` }} />
                  </div>
                  <div className={s.tileFoot}>
                    <button
                      type="button"
                      className={ready ? s.btnPrimary : s.btn}
                      disabled={ready === 0}
                      onClick={() => study([r.id], r.name)}
                    >
                      {ready ? `Study ${ready}` : st.total ? "Done today" : "No cards yet"}
                    </button>
                    {r.mine && (
                      <button
                        type="button"
                        className={s.btnGhost}
                        onClick={() => setView({ kind: "edit", deck: r.id })}
                      >
                        Edit cards
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className={`${s.panel} ${s.stack}`} aria-labelledby="make">
          <div>
            <h2 id="make" className={s.sectionTitle}>
              Make your own deck
            </h2>
            <p className={s.muted}>
              For the things you keep forgetting: a company’s values, SQL syntax, your project numbers.
            </p>
          </div>
          <form
            className={s.row}
            onSubmit={(e) => {
              e.preventDefault();
              createDeck();
            }}
          >
            <label className="visually-hidden" htmlFor="deck-name">
              Deck name
            </label>
            <input
              id="deck-name"
              className={s.input}
              style={{ flex: "1 1 220px", width: "auto" }}
              value={newDeck}
              maxLength={60}
              placeholder="e.g. System design numbers"
              onChange={(e) => setNewDeck(e.target.value)}
            />
            <button type="submit" className={s.btnPrimary} disabled={!newDeck.trim()}>
              Create deck
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

function DeckEditor({
  deck,
  headingRef,
  onBack,
  onStudy,
}: {
  deck: Deck;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onStudy: () => void;
}) {
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState(deck.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [status, setStatus] = useState("");
  const frontRef = useRef<HTMLTextAreaElement>(null);

  const save = () => {
    const f = front.trim().slice(0, FRONT_MAX);
    const b = back.trim().slice(0, BACK_MAX);
    if (!f || !b) return;
    const id = editing ?? newId("c");
    const at = Date.now();
    myCards.update((cur) => ({
      ...cur,
      [id]: { deck: deck.id, front: f, back: b, at: editing ? (cur[id]?.at ?? at) : at },
    }));
    setStatus(editing ? "Card updated." : "Card added.");
    setFront("");
    setBack("");
    setEditing(null);
    frontRef.current?.focus();
  };

  const remove = (id: string) => {
    myCards.update((cur) => ({ ...cur, [id]: { deck: deck.id, front: "", back: "", at: Date.now(), deleted: true } }));
    cardStates.update((cur) => {
      const out = { ...cur };
      delete out[id];
      return out;
    });
    if (editing === id) {
      setEditing(null);
      setFront("");
      setBack("");
    }
    setStatus("Card deleted.");
  };

  const rename = () => {
    const n = name.trim().slice(0, 60);
    if (!n || n === deck.name) return;
    myDecks.update((cur) => ({ ...cur, [deck.id]: { name: n, at: cur[deck.id]?.at ?? Date.now() } }));
    setStatus("Deck renamed.");
  };

  const removeDeck = () => {
    const at = Date.now();
    myCards.update((cur) => {
      const out = { ...cur };
      for (const card of deck.cards) out[card.id] = { deck: deck.id, front: "", back: "", at, deleted: true };
      return out;
    });
    myDecks.update((cur) => ({ ...cur, [deck.id]: { name: "", at, deleted: true } }));
    onBack();
  };

  return (
    <div className={s.page}>
      <div className={`${s.narrow} ${s.stack}`}>
        <div className={s.rowBetween}>
          <button type="button" className={s.btnGhost} onClick={onBack}>
            ← All decks
          </button>
          <button type="button" className={s.btnPrimary} onClick={onStudy} disabled={deck.cards.length === 0}>
            Study this deck
          </button>
        </div>
        <header>
          <p className={s.kicker}>Your deck · {deck.cards.length} cards</p>
          <h1 className={s.heading} ref={headingRef} tabIndex={-1}>
            {deck.name}
          </h1>
        </header>

        <form
          className={`${s.panel} ${s.stack}`}
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <h2 className={s.sectionTitle}>{editing ? "Edit card" : "Add a card"}</h2>
          <div className={c.formGrid}>
            <label className={s.field}>
              <span className={s.label}>Front</span>
              <textarea
                ref={frontRef}
                className={s.textarea}
                value={front}
                maxLength={FRONT_MAX}
                placeholder="The question"
                onChange={(e) => setFront(e.target.value)}
              />
            </label>
            <label className={s.field}>
              <span className={s.label}>Back</span>
              <textarea
                className={s.textarea}
                value={back}
                maxLength={BACK_MAX}
                placeholder="The answer. `code` and ``` blocks work."
                onChange={(e) => setBack(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    save();
                  }
                }}
              />
            </label>
          </div>
          <div className={s.row}>
            <button type="submit" className={s.btnPrimary} disabled={!front.trim() || !back.trim()}>
              {editing ? "Save card" : "Add card"}
            </button>
            {editing && (
              <button
                type="button"
                className={s.btnGhost}
                onClick={() => {
                  setEditing(null);
                  setFront("");
                  setBack("");
                }}
              >
                Cancel
              </button>
            )}
            <span className={s.hint}>
              <kbd className={s.kbd}>Ctrl</kbd> + <kbd className={s.kbd}>Enter</kbd> saves
            </span>
          </div>
          <p className={s.status} role="status">
            {status}
          </p>
        </form>

        <section className={s.panel} aria-labelledby="deck-cards">
          <h2 id="deck-cards" className={s.sectionTitle} style={{ marginBottom: 8 }}>
            Cards
          </h2>
          {deck.cards.length === 0 ? (
            <p className={s.muted}>No cards yet. Add the first one above.</p>
          ) : (
            <div>
              {deck.cards.map((card) => (
                <div key={card.id} className={c.cardRow}>
                  <p className={c.cardCell}>{card.front}</p>
                  <p className={`${c.cardCell} ${c.cardCellSoft}`}>{card.back}</p>
                  <div className={s.row} style={{ gap: 2 }}>
                    <button
                      type="button"
                      className={s.btnGhost}
                      aria-label={`Edit card: ${card.front.slice(0, 40)}`}
                      onClick={() => {
                        setEditing(card.id);
                        setFront(card.front);
                        setBack(card.back);
                        frontRef.current?.focus();
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={s.btnDanger}
                      aria-label={`Delete card: ${card.front.slice(0, 40)}`}
                      onClick={() => remove(card.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className={`${s.panel} ${s.stack}`} aria-labelledby="deck-settings">
          <h2 id="deck-settings" className={s.sectionTitle}>
            Deck settings
          </h2>
          <form
            className={s.row}
            onSubmit={(e) => {
              e.preventDefault();
              rename();
            }}
          >
            <label className="visually-hidden" htmlFor="rename-deck">
              Deck name
            </label>
            <input
              id="rename-deck"
              className={s.input}
              style={{ flex: "1 1 220px", width: "auto" }}
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
            />
            <button type="submit" className={s.btn} disabled={!name.trim() || name.trim() === deck.name}>
              Rename
            </button>
          </form>
          {confirmDelete ? (
            <div className={s.row} role="alert">
              <span className={s.muted}>
                Delete “{deck.name}” and its {deck.cards.length} cards? This cannot be undone.
              </span>
              <button type="button" className={s.btnDanger} onClick={removeDeck}>
                Delete deck
              </button>
              <button type="button" className={s.btnGhost} onClick={() => setConfirmDelete(false)}>
                Keep it
              </button>
            </div>
          ) : (
            <div>
              <button type="button" className={s.btnDanger} onClick={() => setConfirmDelete(true)}>
                Delete this deck
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
