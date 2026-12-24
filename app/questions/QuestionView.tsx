"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog, ReportDialog } from "@/components/Modal";
import { openAuth } from "@/lib/account/config";
import type { NetResult } from "@/lib/account/network";
import {
  acceptAnswer,
  answerQuestion,
  countQaView,
  deletePost,
  editPost,
  loadQaThread,
  reportPost,
  votePost,
  type QaKind,
} from "@/lib/account/qa";
import { useAccount } from "@/lib/account/session";
import { useClientValue } from "@/lib/hooks";
import { Markdown } from "@/lib/qa/Markdown";
import {
  ANSWER_MIN,
  BODY_MAX,
  parseTags,
  QUESTION_MIN,
  questionHref,
  relative,
  TITLE_MAX,
  TITLE_MIN,
  type QaPost,
  type QaThread,
} from "@/lib/qa/model";
import { AuthorChip } from "./QuestionsBrowser";
import styles from "./qa.module.css";

const REASONS = [
  { id: "spam", label: "Spam or advertising" },
  { id: "harassment", label: "Rude or abusive" },
  { id: "inappropriate", label: "Off-topic or inappropriate" },
  { id: "other", label: "Something else" },
] as const;

const PROBLEM: Record<string, string> = {
  own: "You can't vote on your own post.",
  need_rep: "Voting down needs 15 reputation. Answer a few questions first.",
  limit: "That is a lot for one day. Try again tomorrow.",
  not_found: "That post is gone.",
  bad_body: "Write a bit more so it is useful.",
  bad_title: `The title needs ${TITLE_MIN} to ${TITLE_MAX} characters.`,
  bad_tags: "Add 1 to 5 tags, like javascript or react.",
  already: "You already answered this. Edit your answer instead.",
  has_answers: "Others have answered with upvoted answers, so this question stays. You can still edit it.",
  not_owner: "Only the person who asked can accept an answer.",
};

function nowMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function Editor({
  value,
  onChange,
  min,
  label,
  placeholder,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  min: number;
  label: string;
  placeholder: string;
  id: string;
}) {
  const [preview, setPreview] = useState(false);
  return (
    <div className={styles.editor}>
      <div className={styles.editorTabs} role="tablist" aria-label={`${label} editor`}>
        <button type="button" role="tab" aria-selected={!preview} onClick={() => setPreview(false)}>
          Write
        </button>
        <button type="button" role="tab" aria-selected={preview} onClick={() => setPreview(true)}>
          Preview
        </button>
        <span className={styles.editorHint}>`code`, ```blocks```, **bold**, - lists, [links](https://…)</span>
      </div>
      {preview ? (
        <div className={styles.previewBox}>
          {value.trim() ? (
            <Markdown source={value} className={styles.prose} />
          ) : (
            <p className={styles.muted}>Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <>
          <label className="visually-hidden" htmlFor={id}>
            {label}
          </label>
          <textarea
            id={id}
            className={styles.textarea}
            value={value}
            maxLength={BODY_MAX}
            rows={8}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        </>
      )}
      <p className={styles.counter} data-low={value.trim().length < min || undefined}>
        {value.trim().length < min
          ? `At least ${min} characters (${value.trim().length} so far)`
          : `${value.length} / ${BODY_MAX}`}
      </p>
    </div>
  );
}

function Votes({
  post,
  kind,
  busy,
  onVote,
  accept,
}: {
  post: QaPost;
  kind: QaKind;
  busy: boolean;
  onVote: (value: -1 | 0 | 1) => void;
  accept?: { canAccept: boolean; accepted: boolean; onAccept: () => void };
}) {
  return (
    <div className={styles.votes}>
      <button
        type="button"
        className={styles.voteBtn}
        aria-label={post.vote === 1 ? "Remove your upvote" : `Vote up this ${kind === "q" ? "question" : "answer"}`}
        aria-pressed={post.vote === 1}
        disabled={busy}
        onClick={() => onVote(post.vote === 1 ? 0 : 1)}
      >
        ▲
      </button>
      <span className={styles.score} aria-label={`Score ${post.score}`}>
        {post.score}
      </span>
      <button
        type="button"
        className={styles.voteBtn}
        aria-label={
          post.vote === -1 ? "Remove your downvote" : `Vote down this ${kind === "q" ? "question" : "answer"}`
        }
        aria-pressed={post.vote === -1}
        disabled={busy}
        onClick={() => onVote(post.vote === -1 ? 0 : -1)}
      >
        ▼
      </button>
      {accept && (accept.canAccept || accept.accepted) && (
        <button
          type="button"
          className={styles.acceptBtn}
          data-on={accept.accepted || undefined}
          disabled={!accept.canAccept || busy}
          aria-pressed={accept.accepted}
          aria-label={
            accept.accepted ? (accept.canAccept ? "Unaccept this answer" : "Accepted answer") : "Accept this answer"
          }
          title={accept.accepted ? "Accepted answer" : "Mark as the answer that solved it"}
          onClick={accept.onAccept}
        >
          ✓
        </button>
      )}
    </div>
  );
}

export function QuestionView({ id, initial }: { id: number; initial: QaThread | null }) {
  const account = useAccount();
  const router = useRouter();
  const signedIn = account.status === "in";
  const now = useClientValue(nowMinute, 0);
  const [thread, setThread] = useState<QaThread | null>(initial);
  const [state, setState] = useState<"ok" | "loading" | "missing" | "error">(initial ? "ok" : "loading");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<{ kind: QaKind; id: number } | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editTags, setEditTags] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<{ kind: QaKind; id: number } | null>(null);
  const [reporting, setReporting] = useState<{ kind: QaKind; id: number } | null>(null);

  const reload = useCallback(async () => {
    const r = await loadQaThread(id);
    if (!r.ok) {
      setState((s) => (s === "ok" ? s : "error"));
      return;
    }
    if (r.value.thread) {
      setThread(r.value.thread);
      setState("ok");
    } else if (r.value.status === "not_found") setState("missing");
  }, [id]);

  useEffect(() => {
    if (initial && !signedIn) return;
    if (account.status === "loading") return;
    let live = true;
    void loadQaThread(id).then((r) => {
      if (!live) return;
      if (r.ok && r.value.thread) {
        setThread(r.value.thread);
        setState("ok");
      } else if (r.ok && r.value.status === "not_found") setState("missing");
      else if (!initial) setState("error");
    });
    return () => {
      live = false;
    };
  }, [id, initial, signedIn, account.status]);

  useEffect(() => {
    try {
      const key = `gw:qa-viewed:${id}`;
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      return;
    }
    void countQaView(id);
  }, [id]);

  function needSignIn(): boolean {
    if (signedIn) return false;
    openAuth("sign-in");
    return true;
  }

  async function vote(kind: QaKind, target: number, value: -1 | 0 | 1) {
    if (needSignIn() || !thread) return;
    setNote(null);
    setBusy(true);
    const r = await votePost(kind, target, value);
    setBusy(false);
    if (!r.ok) return setNote({ ok: false, text: r.error });
    if (r.value.status !== "voted")
      return setNote({ ok: false, text: PROBLEM[r.value.status] ?? "That vote did not count." });
    const patch = <T extends QaPost>(p: T): T =>
      p.id === target ? { ...p, score: r.value.score ?? p.score, vote: (r.value.vote ?? value) as -1 | 0 | 1 } : p;
    setThread((t) =>
      t ? (kind === "q" ? { ...t, question: patch(t.question) } : { ...t, answers: t.answers.map((a) => patch(a)) }) : t
    );
  }

  async function run(task: () => Promise<NetResult<string>>, okStates: string[], okText: string) {
    setBusy(true);
    setNote(null);
    const r = await task();
    setBusy(false);
    if (!r.ok) {
      setNote({ ok: false, text: r.error });
      return false;
    }
    if (!okStates.includes(r.value)) {
      setNote({ ok: false, text: PROBLEM[r.value] ?? "That did not work. Try again." });
      return false;
    }
    setNote({ ok: true, text: okText });
    await reload();
    return true;
  }

  async function postAnswer() {
    if (needSignIn()) return;
    const body = draft.trim();
    if (body.length < ANSWER_MIN) return setNote({ ok: false, text: PROBLEM.bad_body });
    setBusy(true);
    setNote(null);
    const r = await answerQuestion(id, body);
    setBusy(false);
    if (!r.ok) return setNote({ ok: false, text: r.error });
    if (r.value.status !== "posted")
      return setNote({ ok: false, text: PROBLEM[r.value.status] ?? "That did not post." });
    setDraft("");
    setNote({ ok: true, text: "Answer posted. Thanks for helping." });
    await reload();
    if (r.value.id)
      document.getElementById(`answer-${r.value.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function startEdit(kind: QaKind, post: QaPost) {
    setEditing({ kind, id: post.id });
    setEditBody(post.body);
    if (kind === "q" && thread) {
      setEditTitle(thread.question.title);
      setEditTags(thread.question.tags.join(" "));
    }
  }

  if (state === "loading") return <div className={styles.wait} aria-busy="true" aria-label="Loading the question" />;
  if (state === "missing" || (state === "error" && !thread)) {
    return (
      <div className={styles.page}>
        <div className={styles.empty}>
          <p>
            {state === "missing"
              ? "This question was removed or never existed."
              : "The question could not load. Refresh to try again."}
          </p>
          <Link href="/questions" className={styles.btnPrimary} prefetch={false}>
            Browse questions
          </Link>
        </div>
      </div>
    );
  }
  if (!thread) return null;

  const q = thread.question;
  const asker = q.mine;

  const postActions = (kind: QaKind, post: QaPost) => (
    <div className={styles.postActions}>
      <button
        type="button"
        onClick={() => {
          const url = `${window.location.origin}${questionHref(q.id, q.title)}${kind === "a" ? `#answer-${post.id}` : ""}`;
          void navigator.clipboard?.writeText(url).then(() => setNote({ ok: true, text: "Link copied." }));
        }}
      >
        Share
      </button>
      {post.mine ? (
        <>
          <button type="button" onClick={() => startEdit(kind, post)}>
            Edit
          </button>
          <button type="button" onClick={() => setConfirmDelete({ kind, id: post.id })}>
            Delete
          </button>
        </>
      ) : (
        signedIn && (
          <button type="button" onClick={() => setReporting({ kind, id: post.id })}>
            Report
          </button>
        )
      )}
    </div>
  );

  const editForm = (kind: QaKind) => (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (!editing) return;
        void run(
          () => editPost(kind, editing.id, editTitle.trim(), editBody.trim(), parseTags(editTags)),
          ["saved"],
          "Saved."
        ).then((ok) => ok && setEditing(null));
      }}
    >
      {kind === "q" && (
        <label className={styles.field}>
          <span>Title</span>
          <input
            className={styles.input}
            value={editTitle}
            maxLength={TITLE_MAX}
            onChange={(e) => setEditTitle(e.target.value)}
          />
        </label>
      )}
      <Editor
        id={`edit-${kind}-${editing?.id}`}
        value={editBody}
        onChange={setEditBody}
        min={kind === "q" ? QUESTION_MIN : ANSWER_MIN}
        label="Edit"
        placeholder=""
      />
      {kind === "q" && (
        <label className={styles.field}>
          <span>Tags (space separated, up to 5)</span>
          <input className={styles.input} value={editTags} onChange={(e) => setEditTags(e.target.value)} />
        </label>
      )}
      <div className={styles.rowBtns}>
        <button type="submit" className={styles.btnPrimary} disabled={busy}>
          Save edits
        </button>
        <button type="button" className={styles.btn} onClick={() => setEditing(null)}>
          Cancel
        </button>
      </div>
    </form>
  );

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <article className={styles.main} aria-labelledby="qa-title">
          <header className={styles.qHead}>
            <h1 id="qa-title" className={styles.qTitle}>
              {q.title}
            </h1>
            <p className={styles.qMeta}>
              <span>Asked {now ? relative(q.at, now) : ""}</span>
              {q.edited && <span>Edited {now ? relative(q.edited, now) : ""}</span>}
              <span>Viewed {q.views.toLocaleString("en-IN")} times</span>
            </p>
          </header>

          <section className={styles.post}>
            <Votes post={q} kind="q" busy={busy} onVote={(v) => void vote("q", q.id, v)} />
            <div className={styles.postBody}>
              {editing?.kind === "q" ? (
                editForm("q")
              ) : (
                <>
                  <Markdown source={q.body} className={styles.prose} />
                  <ul className={styles.tags} aria-label="Tags">
                    {q.tags.map((t) => (
                      <li key={t}>
                        <Link href={`/questions?tag=${encodeURIComponent(t)}`} className={styles.tag} prefetch={false}>
                          {t}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className={styles.postFoot}>
                    {postActions("q", q)}
                    <AuthorChip author={q.author} prefix="asked" at={q.at} now={now} />
                  </div>
                </>
              )}
            </div>
          </section>

          {note && (
            <p className={note.ok ? styles.ok : styles.error} role={note.ok ? "status" : "alert"}>
              {note.text}
            </p>
          )}

          <h2 className={styles.answersHead}>
            {thread.answers.length} {thread.answers.length === 1 ? "answer" : "answers"}
          </h2>
          {asker && thread.answers.length > 0 && !q.accepted && (
            <p className={styles.tip}>Did one of these solve it? Tap ✓ next to it so others know.</p>
          )}

          <ol className={styles.answers}>
            {thread.answers.map((a) => (
              <li key={a.id} id={`answer-${a.id}`} className={styles.post} data-accepted={a.accepted || undefined}>
                <Votes
                  post={a}
                  kind="a"
                  busy={busy}
                  onVote={(v) => void vote("a", a.id, v)}
                  accept={{
                    canAccept: asker,
                    accepted: a.accepted,
                    onAccept: () =>
                      void run(
                        () => acceptAnswer(a.id),
                        ["accepted", "unaccepted"],
                        a.accepted ? "Unmarked." : "Marked as the answer."
                      ),
                  }}
                />
                <div className={styles.postBody}>
                  {a.accepted && <p className={styles.acceptedTag}>✓ Accepted answer</p>}
                  {editing?.kind === "a" && editing.id === a.id ? (
                    editForm("a")
                  ) : (
                    <>
                      <Markdown source={a.body} className={styles.prose} />
                      <div className={styles.postFoot}>
                        {postActions("a", a)}
                        <AuthorChip author={a.author} prefix="answered" at={a.at} now={now} />
                      </div>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <section className={styles.answerBox} aria-labelledby="qa-your-answer">
            <h2 id="qa-your-answer" className={styles.answersHead}>
              Your answer
            </h2>
            {signedIn ? (
              <form
                className={styles.form}
                onSubmit={(e) => {
                  e.preventDefault();
                  void postAnswer();
                }}
              >
                <Editor
                  id="qa-answer"
                  value={draft}
                  onChange={setDraft}
                  min={ANSWER_MIN}
                  label="Your answer"
                  placeholder="Explain the why, not just the fix. Code blocks help."
                />
                <div className={styles.rowBtns}>
                  <button
                    type="submit"
                    className={styles.btnPrimary}
                    disabled={busy || draft.trim().length < ANSWER_MIN}
                  >
                    {busy ? "Posting…" : "Post your answer"}
                  </button>
                </div>
              </form>
            ) : (
              <div className={styles.signIn}>
                <p>Know the answer? Sign in to post it and earn reputation.</p>
                <button type="button" className={styles.btnPrimary} onClick={() => openAuth("sign-in")}>
                  Sign in to answer
                </button>
              </div>
            )}
          </section>
        </article>

        <aside className={styles.side}>
          <section className={styles.card}>
            <Link href="/questions/ask" className={styles.askBtn} prefetch={false}>
              Ask your own question
            </Link>
          </section>
          {thread.related.length > 0 && (
            <section className={styles.card} aria-labelledby="qa-related">
              <h2 id="qa-related" className={styles.cardTitle}>
                Related
              </h2>
              <ul className={styles.related}>
                {thread.related.map((r) => (
                  <li key={r.id}>
                    <span className={styles.relatedCount} data-accepted={r.accepted || undefined}>
                      {r.answers}
                    </span>
                    <Link href={questionHref(r.id, r.title)} prefetch={false}>
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title={confirmDelete.kind === "q" ? "Delete your question?" : "Delete your answer?"}
          body="It disappears for everyone. This can't be undone."
          confirmLabel="Delete"
          danger
          onConfirm={() => {
            const target = confirmDelete;
            setConfirmDelete(null);
            void run(() => deletePost(target.kind, target.id), ["deleted"], "Deleted.").then((ok) => {
              if (ok && target.kind === "q") router.push("/questions");
            });
          }}
          onClose={() => setConfirmDelete(null)}
        />
      )}
      {reporting && (
        <ReportDialog
          title={reporting.kind === "q" ? "Report this question" : "Report this answer"}
          reasons={REASONS}
          onSubmit={(reason, text) => {
            const target = reporting;
            setReporting(null);
            void run(
              () => reportPost(target.kind, target.id, reason, text),
              ["reported"],
              "Thanks. We'll take a look."
            );
          }}
          onClose={() => setReporting(null)}
        />
      )}
    </div>
  );
}
