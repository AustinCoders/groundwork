import { useState } from "react";
import {
  emailChangeProblem,
  emailChangeSentText,
  passwordChecklist,
  passwordSavedText,
} from "@/lib/account/accountPage";
import { passwordProblem } from "@/lib/account/errors";
import { useFormStatus, type FormMessage } from "@/lib/account/formStatus";
import { changeEmail, updatePassword } from "@/lib/account/session";
import styles from "./account.module.css";

function SubmitRow({ busy, label, message }: { busy: boolean; label: string; message: FormMessage | null }) {
  return (
    <div className={styles.row}>
      <button type="submit" className={`${styles.btn} ${styles.primary}`} disabled={busy}>
        {label}
      </button>
      {message && (
        <span className={message.ok ? styles.ok : styles.error} role="status">
          {message.text}
        </span>
      )}
    </div>
  );
}

export function PasswordForm({ setting }: { setting: boolean }) {
  const [password, setPassword] = useState("");
  const [status, dispatch] = useFormStatus();
  const error = status.tried ? passwordProblem(password) : null;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "try" });
    if (passwordProblem(password)) return;
    dispatch({ type: "start" });
    const result = await updatePassword(password);
    if (result.ok) setPassword("");
    dispatch({
      type: "finish",
      resetTried: result.ok,
      message: result.ok ? { ok: true, text: passwordSavedText(setting) } : { ok: false, text: result.error },
    });
  }

  return (
    <form className={styles.card} onSubmit={save} noValidate>
      <label className={styles.field}>
        <span className={styles.label}>New password</span>
        <input
          className={styles.input}
          type="password"
          value={password}
          maxLength={72}
          autoComplete="new-password"
          aria-invalid={error ? true : undefined}
          onChange={(e) => {
            setPassword(e.target.value);
            dispatch({ type: "clear" });
          }}
        />
        <span className={error ? styles.error : styles.hint}>{error ?? passwordChecklist(password)}</span>
      </label>
      <SubmitRow
        busy={status.busy}
        label={status.busy ? "Saving…" : setting ? "Set password" : "Change password"}
        message={status.message}
      />
    </form>
  );
}

export function EmailForm({ current }: { current: string }) {
  const [email, setEmail] = useState("");
  const [status, dispatch] = useFormStatus();
  const error = status.tried ? emailChangeProblem(email, current) : null;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "try" });
    if (emailChangeProblem(email, current)) return;
    dispatch({ type: "start" });
    const result = await changeEmail(email);
    dispatch({
      type: "finish",
      message: result.ok ? { ok: true, text: emailChangeSentText(current, email) } : { ok: false, text: result.error },
    });
  }

  return (
    <form className={styles.card} onSubmit={save} noValidate>
      <p className={styles.meta}>
        Your email now: <strong>{current}</strong>
      </p>
      <label className={styles.field}>
        <span className={styles.label}>New email</span>
        <input
          className={styles.input}
          type="email"
          value={email}
          maxLength={254}
          autoComplete="email"
          inputMode="email"
          aria-invalid={error ? true : undefined}
          onChange={(e) => {
            setEmail(e.target.value);
            dispatch({ type: "clear" });
          }}
        />
        {error && <span className={styles.error}>{error}</span>}
      </label>
      <SubmitRow busy={status.busy} label={status.busy ? "Sending…" : "Change email"} message={status.message} />
    </form>
  );
}
