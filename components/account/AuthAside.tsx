import type { AuthSide } from "@/lib/account/authFlow";
import styles from "./account.module.css";

const ASIDE_COPY: Record<AuthSide, { kicker: string; title: string }> = {
  left: { kicker: "Welcome back", title: "Your notebook is where you left it" },
  right: { kicker: "Optional, and free", title: "Your notebook, on every device" },
};

const BENEFITS = [
  { title: "Progress that follows you", body: "Chapters read and exercises solved, on every device you sign in on." },
  { title: "A review queue that remembers", body: "Notes you marked for later come back when they are due." },
  { title: "Mock interview history", body: "Every run, with the scores, kept in one place." },
  { title: "Saved whiteboards", body: "Your system design boards, ready to reopen." },
];

function SyncDoodle() {
  return (
    <svg viewBox="0 0 220 110" className={styles.doodle} aria-hidden="true">
      <rect x="10" y="18" width="92" height="60" rx="6" />
      <path d="M2 86h108" />
      <path d="M22 34h50M22 46h66M22 58h40" />
      <rect x="160" y="22" width="44" height="72" rx="8" />
      <path d="M172 40h20M172 52h16M172 64h20" />
      <path className={styles.doodleArrow} d="M112 38c14-12 30-12 42-2" />
      <path className={styles.doodleArrow} d="M148 30l7 6-8 4" />
      <path className={styles.doodleArrow} d="M154 72c-14 12-30 12-42 2" />
      <path className={styles.doodleArrow} d="M118 80l-7-6 8-4" />
    </svg>
  );
}

export function AuthAside({ side }: { side: AuthSide }) {
  const copy = ASIDE_COPY[side];
  return (
    <aside className={styles.aside} aria-label="What an account adds">
      <div className={styles.asideContent}>
        <div key={`head-${side}`} className={styles.asideHead}>
          <p className={styles.asideKicker}>{copy.kicker}</p>
          <p className={styles.asideTitle}>{copy.title}</p>
        </div>
        <SyncDoodle />
        <ul key={`list-${side}`} className={styles.benefits}>
          {BENEFITS.map((b) => (
            <li key={b.title}>
              <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" className={styles.benefitTick}>
                <path d="M3 8.5 6.5 12 13 4.5" />
              </svg>
              <span>
                <strong>{b.title}</strong>
                <span className={styles.benefitBody}>{b.body}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.asideNote}>Every chapter and exercise still works without an account.</p>
      </div>
    </aside>
  );
}
