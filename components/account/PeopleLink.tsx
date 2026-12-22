import Link from "next/link";
import styles from "./bell.module.css";

export function PeopleLink() {
  return (
    <Link href="/people" className={styles.bell} prefetch={false} aria-label="People" title="People">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="9" cy="8.5" r="3.2" />
        <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
        <circle cx="16.5" cy="9.5" r="2.5" />
        <path d="M15.5 14.2c2.6-.3 4.5 1.3 5 4.3" />
      </svg>
    </Link>
  );
}
