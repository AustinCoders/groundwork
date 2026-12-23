import { TEMPLATES, type Template } from "@/lib/whiteboard/templates";
import styles from "./whiteboard.module.css";

export function EmptyState({ onPick }: { onPick: (t: Template) => void }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>Pick a tool and draw — or double-click anywhere to write.</p>
      <p className={styles.emptyKeys} aria-hidden="true">
        <kbd>R</kbd> box · <kbd>A</kbd> arrow · <kbd>P</kbd> pen · <kbd>T</kbd> text · <kbd>Space</kbd> + drag to pan ·{" "}
        <kbd>?</kbd> all shortcuts
      </p>
      <div className={styles.emptyStart}>
        <span>Or start from</span>
        {TEMPLATES.slice(0, 4).map((t) => (
          <button key={t.id} type="button" onClick={() => onPick(t)}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
