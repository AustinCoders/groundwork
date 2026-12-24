import { useEffect, useState } from "react";
import { ACCOUNT_SECTIONS, mostVisibleSection } from "@/lib/account/accountPage";
import styles from "./account.module.css";

function useActiveSection(): string {
  const [active, setActive] = useState<string>(ACCOUNT_SECTIONS[0].id);
  useEffect(() => {
    const seen = new Map<string, number>();
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) seen.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        const best = mostVisibleSection(seen);
        if (best) setActive(best);
      },
      { rootMargin: "-20% 0px -45% 0px", threshold: [0, 0.2, 0.5, 1] }
    );
    for (const section of ACCOUNT_SECTIONS) {
      const el = document.getElementById(section.id);
      if (el) watcher.observe(el);
    }
    return () => watcher.disconnect();
  }, []);
  return active;
}

export function AccountNav() {
  const active = useActiveSection();
  return (
    <nav className={styles.side} aria-label="Account sections">
      <ol>
        {ACCOUNT_SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className={styles.sideLink}
              aria-current={active === section.id ? "true" : undefined}
              data-tone={section.id === "account-delete" ? "danger" : undefined}
            >
              <span className={styles.sideIcon} aria-hidden="true">
                {section.icon}
              </span>
              {section.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
