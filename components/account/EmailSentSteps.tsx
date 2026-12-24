import { BusyLabel, CodeField, FormError } from "./AuthField";
import type { AuthFlow } from "./useAuthFlow";
import styles from "./account.module.css";

export function ConfirmStep({ flow }: { flow: AuthFlow }) {
  const { busy, cooldown, form } = flow;
  return (
    <>
      <p className={styles.notice} role="status">
        We sent a 6-digit code to <strong>{form.email.trim()}</strong>. Type it here, or open the link in the same email
        on this device.
      </p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void flow.verify(form.code);
        }}
      >
        <CodeField label="6-digit code" value={form.code} onChange={flow.typeCode} />
        <FormError message={flow.formError} />
        <button type="submit" className={styles.submit} disabled={busy !== null}>
          <BusyLabel busy={busy === "submit"} text="Checking…" label="Verify and continue" />
        </button>
      </form>
      <p className={styles.switch}>
        Nothing arrived?{" "}
        <button
          type="button"
          className={styles.textLink}
          disabled={busy !== null || cooldown > 0}
          onClick={() => void flow.resend()}
        >
          {busy === "resend" ? "Sending…" : cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code"}
        </button>
      </p>
      <p className={styles.switch}>
        Already confirmed?{" "}
        <button type="button" className={styles.textLink} onClick={() => flow.go("password", "sign-in")}>
          Sign in
        </button>
      </p>
    </>
  );
}

export function ResetSentStep({ flow }: { flow: AuthFlow }) {
  const { email } = flow.form;
  return (
    <>
      <p className={styles.notice} role="status">
        If an account uses <strong>{email.trim()}</strong>, a reset link is on its way. Open it on this device to choose
        a new password.
      </p>
      <p className={styles.switch}>
        <button
          type="button"
          className={styles.textLink}
          onClick={() => flow.go(email ? "password" : "email", "sign-in")}
        >
          Back to sign in
        </button>
      </p>
    </>
  );
}
