import { submitLabelFor } from "@/lib/account/authFlow";
import { cleanBackupCode } from "@/lib/account/backupCodes";
import { BusyLabel, CodeField, Field, FormError } from "./AuthField";
import type { AuthFlow } from "./useAuthFlow";
import styles from "./account.module.css";

function AppCodeForm({ flow }: { flow: AuthFlow }) {
  const { busy, form } = flow;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void flow.verify(form.code);
      }}
    >
      <CodeField label="Authenticator code" value={form.code} onChange={flow.typeCode} />
      <FormError message={flow.formError} />
      <button type="submit" className={styles.submit} disabled={busy !== null}>
        <BusyLabel busy={busy === "submit"} text="Checking…" label={submitLabelFor("mfa", form.intent)} />
      </button>
    </form>
  );
}

function BackupCodeForm({ flow, backup }: { flow: AuthFlow; backup: string }) {
  const { busy } = flow;
  return (
    <form
      noValidate
      className={styles.backup}
      aria-label="Sign in with a backup code"
      onSubmit={(e) => {
        e.preventDefault();
        flow.redeemBackup();
      }}
    >
      <Field
        label="Backup code"
        type="text"
        value={backup}
        onChange={flow.typeBackup}
        error={null}
        autoComplete="off"
        autoFocus
        maxLength={14}
      />
      <p className={styles.fine}>
        Using one switches two-step sign-in off, so you can set it up again on your new phone.
      </p>
      <FormError message={flow.formError} />
      <button type="submit" className={styles.submit} disabled={busy !== null || cleanBackupCode(backup).length !== 12}>
        {busy === "backup" ? "Checking…" : "Use backup code"}
      </button>
      <p className={styles.switch}>
        Found your phone?{" "}
        <button
          type="button"
          className={styles.textLink}
          disabled={busy !== null}
          onClick={() => flow.chooseBackup(null)}
        >
          Use the app code
        </button>
      </p>
    </form>
  );
}

export function SecondStepForm({ flow, onClose }: { flow: AuthFlow; onClose: () => void }) {
  const { busy } = flow;
  const { backup } = flow.form;
  return (
    <>
      {backup === null && <AppCodeForm flow={flow} />}
      {backup === null ? (
        <p className={styles.switch}>
          Lost your phone?{" "}
          <button
            type="button"
            className={styles.textLink}
            disabled={busy !== null}
            onClick={() => flow.chooseBackup("")}
          >
            Use a backup code
          </button>
        </p>
      ) : (
        <BackupCodeForm flow={flow} backup={backup} />
      )}
      <p className={styles.fine}>
        No app and no backup code?{" "}
        <button type="button" className={styles.textLink} disabled={busy !== null} onClick={onClose}>
          Sign out
        </button>{" "}
        and write to help@austincoders.com from this email address. We will help.
      </p>
    </>
  );
}
