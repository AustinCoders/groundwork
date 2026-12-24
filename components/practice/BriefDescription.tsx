import Link from "next/link";
import { Underlined } from "@/components/topic/TopicKit";
import type { PracticeExercise } from "@/lib/practiceFree";
import type { AskedAtLink, ChapterLink } from "@/lib/practiceLinks";
import styles from "./workbench.module.css";

function TitleTail({ title }: { title: string }) {
  const cut = title.lastIndexOf(" ");
  if (cut < 0) return <Underlined>{title}</Underlined>;
  return (
    <>
      {title.slice(0, cut)} <Underlined>{title.slice(cut + 1)}</Underlined>
    </>
  );
}

export function BriefDescription({
  exercise,
  isFree,
  interview,
  chapter,
  askedAt,
  solved,
}: {
  exercise: PracticeExercise;
  isFree: boolean;
  interview: boolean;
  chapter: ChapterLink | null;
  askedAt: AskedAtLink[];
  solved: boolean;
}) {
  return (
    <>
      {!interview && (
        <nav className={styles.crumbs} id="crumbs" aria-label="Breadcrumb">
          <Link href="/">All topics</Link>
          <span aria-hidden="true">›</span>
          <Link href={chapter ? chapter.topic.href : "/notes"}>{chapter ? chapter.topic.name : "JavaScript"}</Link>
          <span aria-hidden="true">›</span>
          <span>{chapter ? `${chapter.num} ${chapter.short}` : "Playground"}</span>
        </nav>
      )}
      <h1 className={styles.briefTitle} id="ex-title">
        <TitleTail title={exercise.title} />
      </h1>
      <div className={styles.meta} id="ex-meta">
        {isFree ? (
          <span className={styles.chip}>no tests · nothing to pass</span>
        ) : (
          <>
            <span className={styles.chip} data-level={exercise.level}>
              {exercise.level}
            </span>
            {chapter && (
              <span className={styles.chip}>
                layer {chapter.num} · {chapter.short}
              </span>
            )}
            <span className={styles.chip}>
              {exercise.tests.length} {exercise.tests.length === 1 ? "test" : "tests"}
            </span>
            {solved && !interview && <span className={`${styles.chip} ${styles.chipDone}`}>solved ✓</span>}
          </>
        )}
      </div>
      <div
        className={styles.briefBody}
        id="ex-body"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: exercise.brief }}
      />
      {!interview && !isFree && askedAt.length > 0 && (
        <p className={styles.briefFoot}>
          <span className={styles.briefFootTitle}>Asked at {askedAt.map((entry) => entry.company).join(", ")}</span>
          <Link className={styles.briefFootLink} href={askedAt[0].href}>
            Read the explained answer <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
      {!interview && !isFree && chapter && (
        <p className={styles.briefFoot}>
          <span className={styles.briefFootTitle}>Stuck on the idea?</span>
          <Link className={styles.briefFootLink} href={chapter.href}>
            Read {chapter.num} {chapter.short} first <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </>
  );
}
