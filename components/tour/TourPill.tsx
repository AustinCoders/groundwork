"use client";

import styles from "./pill.module.css";

export function TourPill({ onOpen, onDismiss }: { onOpen: () => void; onDismiss: () => void }) {
  return (
    <section className={styles.pill} aria-label="Welcome">
      <p className={styles.text}>New here? Make it yours.</p>
      <button type="button" className={styles.open} onClick={onOpen}>
        Pick my look
      </button>
      <button type="button" className={styles.close} aria-label="Dismiss" onClick={onDismiss}>
        ✕
      </button>
    </section>
  );
}
