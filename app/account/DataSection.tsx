import { SYNC_TEXT, when } from "@/lib/account/accountPage";
import { syncAccountNow } from "@/lib/account/session";
import type { SyncStatus } from "@/lib/account/sync";
import { downloadMyData } from "./downloadData";
import { Panel } from "./Panel";
import styles from "./account.module.css";

export function DataSection({ sync, onErase }: { sync: SyncStatus; onErase: () => void }) {
  return (
    <Panel
      id="account-sync"
      title="Sync and your data"
      sub="Progress, review marks, quiz results, mock history, boards and code drafts are saved to your account and merged across devices."
    >
      <div className={styles.split}>
        <div className={styles.card}>
          <dl className={styles.facts}>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={styles.dot} data-state={sync.state} aria-hidden="true" /> {SYNC_TEXT[sync.state]}
              </dd>
            </div>
            <div>
              <dt>Last synced</dt>
              <dd>{when(sync.lastSyncedAt)}</dd>
            </div>
            <div>
              <dt>Items saved</dt>
              <dd>{sync.keys}</dd>
            </div>
          </dl>
          {sync.error && sync.state === "error" && <p className={styles.error}>{sync.error}</p>}
          <div className={styles.row}>
            <button type="button" className={`${styles.btn} ${styles.primary}`} onClick={() => void syncAccountNow()}>
              Sync now
            </button>
          </div>
        </div>
        <div className={styles.card}>
          <p className={styles.cardTitle}>Your data</p>
          <p className={styles.meta}>
            Download everything as one JSON file, or erase what is saved to your account and this device.
          </p>
          <div className={styles.row}>
            <button type="button" className={styles.btn} onClick={downloadMyData}>
              Download my data
            </button>
            <button type="button" className={`${styles.btn} ${styles.ghostDanger}`} onClick={onErase}>
              Erase saved progress
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
