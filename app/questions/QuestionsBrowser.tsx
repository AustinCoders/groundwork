"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { AvatarArt } from "@/components/account/AvatarArt";
import { avatarStyle } from "@/lib/account/avatar";
import { isAvatarArt } from "@/lib/account/profileExtras";
import { loadQaList, loadQaSidebar } from "@/lib/account/qa";
import { useClientValue } from "@/lib/hooks";
import { questionHref, relative, SORTS, type QaAuthor, type QaList, type QaSidebar } from "@/lib/qa/model";
import styles from "./qa.module.css";

export interface BrowseParams {
  sort: string;
  tag: string;
  query: string;
  page: number;
}

function hrefFor(p: BrowseParams, change: Partial<BrowseParams>): string {
  const next = { ...p, ...change };
  const q = new URLSearchParams();
  if (next.query) q.set("q", next.query);
  if (next.tag) q.set("tag", next.tag);
  if (next.sort && next.sort !== (next.query ? "relevant" : "active")) q.set("sort", next.sort);
  if (next.page > 1) q.set("page", String(next.page));
  const s = q.toString();
  return s ? `/questions?${s}` : "/questions";
}

function nowMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

export function AuthorChip({
  author,
  prefix,
  at,
  now,
}: {
  author: QaAuthor | null;
  prefix: string;
  at: string;
  now: number;
}) {
  return (
    <span className={styles.chip}>
      {author ? (
        <>
          <span
            className={styles.chipFace}
            style={avatarStyle(author.color) as CSSProperties | undefined}
            aria-hidden="true"
          >
            {isAvatarArt(author.art) ? <AvatarArt art={author.art} /> : author.name[0]?.toUpperCase()}
          </span>
          <span className={styles.chipName}>{author.name}</span>
          <span className={styles.rep} title="Reputation">
            {author.rep.toLocaleString("en-IN")}
          </span>
        </>
      ) : (
        <span className={styles.chipName}>A former member</span>
      )}
      <span className={styles.chipWhen}>
        {prefix} <time dateTime={at}>{now ? relative(at, now) : ""}</time>
      </span>
    </span>
  );
}

export function QuestionsBrowser({
  params,
  initial,
  sidebar: initialSidebar,
}: {
  params: BrowseParams;
  initial: QaList | null;
  sidebar: QaSidebar | null;
}) {
  const now = useClientValue(nowMinute, 0);
  const [list, setList] = useState<QaList | null>(initial);
  const [sidebar, setSidebar] = useState<QaSidebar | null>(initialSidebar);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState(params.query);

  useEffect(() => {
    if (initial) return;
    let live = true;
    void loadQaList(params.sort, params.tag, params.query, params.page).then((r) => {
      if (!live) return;
      if (r.ok) setList(r.value);
      else setFailed(true);
    });
    return () => {
      live = false;
    };
  }, [initial, params.sort, params.tag, params.query, params.page]);

  useEffect(() => {
    if (initialSidebar) return;
    let live = true;
    void loadQaSidebar().then((r) => {
      if (live && r.ok) setSidebar(r.value);
    });
    return () => {
      live = false;
    };
  }, [initialSidebar]);

  const sorts = params.query ? [{ id: "relevant", label: "Best match" }, ...SORTS] : SORTS;

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={styles.kicker}>Community Q&amp;A</p>
          <h1 className={styles.heading}>
            {params.tag ? (
              <>
                Questions tagged <span className={styles.tagBig}>{params.tag}</span>
              </>
            ) : (
              "Ask. Answer. Get unstuck."
            )}
          </h1>
          <p className={styles.lead}>
            Stuck on a closure, a hook or a system design trade-off? Ask the people preparing for the same interviews.
            The best answers rise to the top.
          </p>
        </div>
        <Link href="/questions/ask" className={styles.askBtn} prefetch={false}>
          Ask a question
        </Link>
      </header>

      <div className={styles.layout}>
        <section className={styles.main} aria-label="Questions">
          <form className={styles.search} action="/questions" role="search">
            {params.tag && <input type="hidden" name="tag" value={params.tag} />}
            <label className="visually-hidden" htmlFor="qa-search">
              Search questions
            </label>
            <input
              id="qa-search"
              className={styles.searchInput}
              type="search"
              name="q"
              value={query}
              maxLength={120}
              placeholder="Search questions, e.g. useEffect runs twice"
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className={styles.btn}>
              Search
            </button>
          </form>

          <div className={styles.toolbar}>
            <p className={styles.count}>
              {list ? `${list.total.toLocaleString("en-IN")} ${list.total === 1 ? "question" : "questions"}` : " "}
              {params.query && (
                <>
                  {" "}
                  for “{params.query}”{" "}
                  <Link href={hrefFor(params, { query: "", sort: "active", page: 1 })} prefetch={false}>
                    Clear
                  </Link>
                </>
              )}
              {params.tag && (
                <>
                  {" "}
                  ·{" "}
                  <Link href={hrefFor(params, { tag: "", page: 1 })} prefetch={false}>
                    All tags
                  </Link>
                </>
              )}
            </p>
            <nav className={styles.sorts} aria-label="Sort questions">
              {sorts.map((s) => (
                <Link
                  key={s.id}
                  href={hrefFor(params, { sort: s.id, page: 1 })}
                  aria-current={params.sort === s.id ? "page" : undefined}
                  prefetch={false}
                >
                  {s.label}
                </Link>
              ))}
            </nav>
          </div>

          {list === null ? (
            failed ? (
              <p className={styles.empty}>Questions could not load. Check your connection and refresh.</p>
            ) : (
              <div className={styles.wait} aria-busy="true" aria-label="Loading questions" />
            )
          ) : list.items.length === 0 ? (
            <div className={styles.empty}>
              <p>
                {params.query || params.tag
                  ? "No questions match that yet."
                  : "No questions yet. Be the first to ask one."}
              </p>
              <Link href="/questions/ask" className={styles.btnPrimary} prefetch={false}>
                Ask a question
              </Link>
            </div>
          ) : (
            <ol className={styles.list}>
              {list.items.map((q) => (
                <li key={q.id} className={styles.row}>
                  <div className={styles.stats} aria-hidden="true">
                    <span>
                      <strong>{q.score}</strong> {Math.abs(q.score) === 1 ? "vote" : "votes"}
                    </span>
                    <span
                      className={styles.answerStat}
                      data-answered={q.answers > 0 || undefined}
                      data-accepted={q.accepted || undefined}
                    >
                      {q.accepted && "✓ "}
                      <strong>{q.answers}</strong> {q.answers === 1 ? "answer" : "answers"}
                    </span>
                    <span>
                      {q.views.toLocaleString("en-IN")} {q.views === 1 ? "view" : "views"}
                    </span>
                  </div>
                  <div className={styles.rowBody}>
                    <h2 className={styles.rowTitle}>
                      <Link href={questionHref(q.id, q.title)} prefetch={false}>
                        {q.title}
                      </Link>
                    </h2>
                    <p className="visually-hidden">
                      {q.score} votes, {q.answers} answers{q.accepted ? ", one accepted" : ""}, {q.views} views
                    </p>
                    {q.excerpt && <p className={styles.excerpt}>{q.excerpt}</p>}
                    <div className={styles.rowFoot}>
                      <ul className={styles.tags} aria-label="Tags">
                        {q.tags.map((t) => (
                          <li key={t}>
                            <Link href={hrefFor(params, { tag: t, page: 1 })} className={styles.tag} prefetch={false}>
                              {t}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <AuthorChip author={q.author} prefix="asked" at={q.at} now={now} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {list && (params.page > 1 || list.more) && (
            <nav className={styles.pager} aria-label="Pages">
              {params.page > 1 ? (
                <Link href={hrefFor(params, { page: params.page - 1 })} className={styles.btn} prefetch={false}>
                  ← Newer
                </Link>
              ) : (
                <span />
              )}
              <span className={styles.count}>Page {params.page}</span>
              {list.more ? (
                <Link href={hrefFor(params, { page: params.page + 1 })} className={styles.btn} prefetch={false}>
                  More →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </section>

        <aside className={styles.side}>
          <section className={styles.card} aria-labelledby="qa-how">
            <h2 id="qa-how" className={styles.cardTitle}>
              How it works
            </h2>
            <ul className={styles.how}>
              <li>
                <span aria-hidden="true">▲</span> Vote up answers that helped. The best ones rise.
              </li>
              <li>
                <span aria-hidden="true">✓</span> The person who asked marks the answer that solved it.
              </li>
              <li>
                <span aria-hidden="true">★</span> Earn reputation: +10 for an upvoted answer, +15 when it is accepted,
                +5 for an upvoted question.
              </li>
            </ul>
            {sidebar && (
              <p className={styles.count}>
                {sidebar.questions.toLocaleString("en-IN")} questions · {sidebar.answers.toLocaleString("en-IN")}{" "}
                answers
              </p>
            )}
          </section>

          {sidebar && sidebar.tags.length > 0 && (
            <section className={styles.card} aria-labelledby="qa-tags">
              <h2 id="qa-tags" className={styles.cardTitle}>
                Popular tags
              </h2>
              <ul className={styles.tags}>
                {sidebar.tags.map((t) => (
                  <li key={t.tag}>
                    <Link
                      href={hrefFor(params, { tag: t.tag, page: 1, query: "", sort: "active" })}
                      className={styles.tag}
                      aria-current={params.tag === t.tag ? "page" : undefined}
                      prefetch={false}
                    >
                      {t.tag} <span className={styles.tagCount}>×{t.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {sidebar && sidebar.top.length > 0 && (
            <section className={styles.card} aria-labelledby="qa-top">
              <h2 id="qa-top" className={styles.cardTitle}>
                Top helpers
              </h2>
              <ol className={styles.top}>
                {sidebar.top.map((a, i) => (
                  <li key={a.username}>
                    <span className={styles.topRank}>{i + 1}</span>
                    <span className={styles.chipName}>{a.name}</span>
                    <span className={styles.rep}>{a.rep.toLocaleString("en-IN")}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
