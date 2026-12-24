import styles from "./account.module.css";

export function Panel({
  id,
  title,
  sub,
  tone,
  children,
}: {
  id: string;
  title: string;
  sub?: string;
  tone?: "danger";
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={styles.panel} data-tone={tone} aria-labelledby={`${id}-title`}>
      <header className={styles.panelHead}>
        <h2 id={`${id}-title`} className={styles.panelTitle}>
          {title}
        </h2>
        {sub && <p className={styles.panelSub}>{sub}</p>}
      </header>
      {children}
    </section>
  );
}
