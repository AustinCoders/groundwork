import { ConfirmDialog } from "@/components/Modal";
import type { TotpFactor } from "@/lib/account/session";
import { BackupCodes } from "./BackupCodes";
import { Panel } from "./Panel";
import { TwoStepSetup } from "./TwoStepSetup";
import { useTwoStep, type TwoStepController } from "./useTwoStep";
import styles from "./account.module.css";

function TwoStepOn({ factor, two }: { factor: TotpFactor; two: TwoStepController }) {
  return (
    <>
      <div className={styles.twoStepHead}>
        <span className={styles.stateBadge} data-on="true">
          <span className={styles.dot} data-state="idle" aria-hidden="true" />
          On
        </span>
        <span className={styles.meta}>
          Since {new Date(factor.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
        </span>
      </div>
      <p className={styles.body}>
        Each time you sign in, you also type the 6&#8209;digit code from your authenticator app.
      </p>
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.btn} ${styles.ghostDanger}`}
          disabled={two.busy}
          onClick={() => two.ask(true)}
        >
          Turn off
        </button>
      </div>
      <BackupCodes fresh={two.justOn} />
    </>
  );
}

function TwoStepOff({ two }: { two: TwoStepController }) {
  return (
    <>
      <div className={styles.twoStepHead}>
        <span className={styles.stateBadge}>
          <span className={styles.dot} aria-hidden="true" />
          Off
        </span>
      </div>
      {two.usedBackup && (
        <p className={styles.notice} role="status">
          You signed in with a backup code, so two-step sign-in is off now. Set it up again with your new phone.
        </p>
      )}
      <p className={styles.body}>
        Turn it on and every sign-in also asks for a 6&#8209;digit code from an app on your phone, so a stolen password
        alone is not enough.
      </p>
      <div className={styles.row}>
        <button type="button" className={`${styles.btn} ${styles.primary}`} disabled={two.busy} onClick={two.begin}>
          {two.busy ? "Preparing…" : "Set up an authenticator app"}
        </button>
      </div>
    </>
  );
}

function TwoStep() {
  const two = useTwoStep();
  const { factors, setup } = two;
  return (
    <div className={styles.card}>
      {factors === null ? (
        <p className={styles.meta}>Checking…</p>
      ) : factors.length > 0 ? (
        <TwoStepOn factor={factors[0]} two={two} />
      ) : setup ? (
        <TwoStepSetup setup={setup} two={two} />
      ) : (
        <TwoStepOff two={two} />
      )}
      {two.error && (
        <p className={styles.error} role="alert">
          {two.error}
        </p>
      )}
      {two.asking && (
        <ConfirmDialog
          title="Turn off two-step sign-in?"
          body={<p>Signing in will need only your password or email code again.</p>}
          confirmLabel="Turn off"
          danger
          onConfirm={() => void two.turnOff()}
          onClose={() => two.ask(false)}
        />
      )}
    </div>
  );
}

export function TwoStepSection() {
  return (
    <Panel id="account-two-step" title="Two-step sign-in" sub="A second check from an app on your phone. Optional.">
      <TwoStep />
    </Panel>
  );
}
