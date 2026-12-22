"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { openAuth } from "@/lib/account/config";
import { askQuestion, loadQaList, loadQaSidebar } from "@/lib/account/qa";
import { useAccount } from "@/lib/account/session";
import { Markdown } from "@/lib/qa/Markdown";
import {
  BODY_MAX,
  parseTags,
  QUESTION_MIN,
  questionHref,
  TAGS_MAX,
  TITLE_MAX,
  TITLE_MIN,
  type QaListItem,
} from "@/lib/qa/model";
import styles from "../qa.module.css";

const PROBLEM: Record<string, string> = {
  bad_title: `The title needs ${TITLE_MIN} to ${TITLE_MAX} characters.`,
  bad_body: `Describe the problem in at least ${QUESTION_MIN} characters.`,
  bad_tags: `Add 1 to ${TAGS_MAX} tags, like javascript or react.`,
  limit: "You have asked a lot today. Try again tomorrow.",
  duplicate: "You already asked a question with this title.",
};

const STARTER = ["javascript", "react", "typescript", "node", "css", "system-design", "dsa", "interview"];

export function AskView() {
  const account = useAccount();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagText, setTagText] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [popular, setPopular] = useState<string[]>(STARTER);
  const [similar, setSimilar] = useState<QaListItem[]>([]);
  const tags = parseTags(tagText);

  useEffect(() => {
    let live = true;
    void loadQaSidebar().then((r) => {
      if (live && r.ok && r.value.tags.length) setPopular(r.value.tags.map((t) => t.tag).slice(0, 12));
    });
    return () => {
      live = false;
    };
  }, []);

  const lookup = title.trim();
  useEffect(() => {
    if (lookup.length < TITLE_MIN) return;
    let live = true;
    const t = window.setTimeout(() => {
      void loadQaList("relevant", "", lookup, 1).then((r) => {
        if (live && r.ok) setSimilar(r.value.items.slice(0, 5));
      });
    }, 600);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [lookup]);

  const shownSimilar = useMemo(() => (lookup.length < TITLE_MIN ? [] : similar), [lookup, similar]);

  async function submit() {
    if (account.status !== "in") {
      openAuth("sign-in");
      return;
    }
    if (title.trim().length < TITLE_MIN || title.trim().length > TITLE_MAX) return setError(PROBLEM.bad_title);
    if (body.trim().length < QUESTION_MIN) return setError(PROBLEM.bad_body);
    if (tags.length < 1) return setError(PROBLEM.bad_tags);
    setBusy(true);
    setError("");
    const r = await askQuestion(title.trim(), body.trim(), tags);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    if (r.value.status !== "posted" || !r.value.id)
      return setError(PROBLEM[r.value.status] ?? "That did not post. Try again.");
    router.push(questionHref(r.value.id, title.trim()));
  }

  function addTag(t: string) {
    if (tags.includes(t) || tags.length >= TAGS_MAX) return;
    setTagText([...tags, t].join(" "));
  }

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <form
          className={`${styles.main} ${styles.askForm}`}
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <h1 className={styles.heading}>Ask a question</h1>

          <label className={styles.field}>
            <span>Title</span>
            <small>Be specific, as if you were asking a friend who knows the answer.</small>
            <input
              className={styles.input}
              value={title}
              maxLength={TITLE_MAX}
              placeholder="Why does useEffect run twice in development?"
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          {shownSimilar.length > 0 && (
            <div className={styles.similar}>
              <p>Already asked? These look close:</p>
              <ul>
                {shownSimilar.map((s) => (
                  <li key={s.id}>
                    <Link href={questionHref(s.id, s.title)} target="_blank" prefetch={false}>
                      {s.title}
                    </Link>{" "}
                    <span className={styles.muted}>
                      {s.answers} {s.answers === 1 ? "answer" : "answers"}
                      {s.accepted ? " · solved" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.field}>
            <span>What did you try, and what happened?</span>
            <small>Include the code, the error and what you expected. Wrap code in ``` lines.</small>
            <div className={styles.editor}>
              <div className={styles.editorTabs} role="tablist" aria-label="Question editor">
                <button type="button" role="tab" aria-selected={!preview} onClick={() => setPreview(false)}>
                  Write
                </button>
                <button type="button" role="tab" aria-selected={preview} onClick={() => setPreview(true)}>
                  Preview
                </button>
              </div>
              {preview ? (
                <div className={styles.previewBox}>
                  {body.trim() ? (
                    <Markdown source={body} className={styles.prose} />
                  ) : (
                    <p className={styles.muted}>Nothing to preview yet.</p>
                  )}
                </div>
              ) : (
                <textarea
                  className={styles.textarea}
                  aria-label="Question details"
                  rows={12}
                  value={body}
                  maxLength={BODY_MAX}
                  placeholder={"I expected …\n\n```js\n// your code\n```\n\nBut instead …"}
                  onChange={(e) => setBody(e.target.value)}
                />
              )}
              <p className={styles.counter} data-low={body.trim().length < QUESTION_MIN || undefined}>
                {body.trim().length < QUESTION_MIN
                  ? `At least ${QUESTION_MIN} characters (${body.trim().length} so far)`
                  : `${body.length} / ${BODY_MAX}`}
              </p>
            </div>
          </div>

          <label className={styles.field}>
            <span>Tags</span>
            <small>Up to {TAGS_MAX}, separated by spaces. Lowercase, like react or system-design.</small>
            <input
              className={styles.input}
              value={tagText}
              placeholder="react hooks"
              onChange={(e) => setTagText(e.target.value)}
            />
          </label>
          <div className={styles.tagPick}>
            {popular
              .filter((t) => !tags.includes(t))
              .map((t) => (
                <button
                  key={t}
                  type="button"
                  className={styles.tag}
                  onClick={() => addTag(t)}
                  disabled={tags.length >= TAGS_MAX}
                >
                  + {t}
                </button>
              ))}
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.rowBtns}>
            <button type="submit" className={styles.btnPrimary} disabled={busy}>
              {busy ? "Posting…" : account.status === "in" ? "Post your question" : "Sign in to post"}
            </button>
          </div>
        </form>

        <aside className={styles.side}>
          <section className={styles.card} aria-labelledby="ask-tips">
            <h2 id="ask-tips" className={styles.cardTitle}>
              Get a good answer faster
            </h2>
            <ol className={styles.how}>
              <li>Search first. Someone may have asked already.</li>
              <li>Show the smallest code that still breaks.</li>
              <li>Paste the exact error message.</li>
              <li>Say what you expected and what you got.</li>
              <li>Mark the answer that solved it with ✓.</li>
              <li>
                Keep to the <Link href="/terms#posting">posting rules</Link>: no confidential interview questions, no
                one&rsquo;s private details.
              </li>
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
