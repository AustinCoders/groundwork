import { useState } from "react";
import type { ActionOutcome } from "@/lib/account/asyncAction";
import { signOut } from "@/lib/account/session";
import { Panel } from "./Panel";
import styles from "./account.module.css";

export type PendingConfirm = "erase" | "delete" | "sign-out-clear" | "everywhere" | null;

export type RunAccountTask = (task: () => Promise<ActionOutcome>) => void;

export function SignOutSection({
  busy,
  error,
  act,
  ask,
}: {
  busy: boolean;
  error: string | null;
  act: RunAccountTask;
  ask: (pending: PendingConfirm) => void;
}) {
  return (
    <Panel id="account-session" title="Sign out">
      <div className={styles.card}>
        <p className={styles.meta}>
          On a shared computer, remove this device&rsquo;s copy when you sign out. Your account keeps everything.
        </p>
        <div className={styles.row}>
          <button type="button" className={styles.btn} disabled={busy} onClick={() => act(() => signOut())}>
            Sign out
          </button>
          <button type="button" className={styles.btn} disabled={busy} onClick={() => ask("sign-out-clear")}>
            Sign out and remove this device&rsquo;s copy
          </button>
          <button type="button" className={styles.btn} disabled={busy} onClick={() => ask("everywhere")}>
            Sign out on every device
          </button>
        </div>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>
    </Panel>
  );
}

export function DeleteSection({ busy, ask }: { busy: boolean; ask: (pending: PendingConfirm) => void }) {
  const [typed, setTyped] = useState("");
  return (
    <Panel id="account-delete" title="Delete account" tone="danger">
      <div className={`${styles.card} ${styles.dangerCard}`}>
        <p className={styles.meta}>
          Deletes your account, your profile and everything saved to it, right away. This cannot be undone. The copy on
          this device stays until you clear it.
        </p>
        <label className={styles.field}>
          <span className={styles.label}>Type DELETE to confirm</span>
          <input
            className={styles.input}
            value={typed}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setTyped(e.target.value)}
          />
        </label>
        <div className={styles.row}>
          <button
            type="button"
            className={`${styles.btn} ${styles.danger}`}
            disabled={typed !== "DELETE" || busy}
            onClick={() => ask("delete")}
          >
            Delete my account
          </button>
        </div>
      </div>
    </Panel>
  );
}
