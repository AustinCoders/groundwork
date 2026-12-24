import { useId } from "react";
import styles from "./account.module.css";

export interface FieldProps {
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  autoComplete: string;
  autoFocus?: boolean;
  hint?: React.ReactNode;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
  code?: boolean;
  onBlur?: () => void;
  after?: React.ReactNode;
}

export function Field({
  label,
  type,
  value,
  onChange,
  error,
  autoComplete,
  autoFocus,
  hint,
  inputMode,
  maxLength,
  code,
  onBlur,
  after,
}: FieldProps) {
  const id = useId();
  const noteId = useId();
  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      </div>
      <input
        id={id}
        className={code ? `${styles.input} ${styles.codeInput}` : styles.input}
        type={type}
        value={value}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        inputMode={inputMode}
        maxLength={maxLength}
        spellCheck={false}
        autoCapitalize="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
      />
      <div id={noteId} className={error ? styles.fieldError : styles.fieldHint} aria-live="polite">
        {error ?? hint ?? ""}
      </div>
      {after}
    </div>
  );
}

export function CodeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field
      label={label}
      type="text"
      value={value}
      onChange={onChange}
      error={null}
      autoComplete="one-time-code"
      inputMode="numeric"
      autoFocus
      maxLength={6}
      code
    />
  );
}

export function EmailChip({ email, onChange }: { email: string; onChange: () => void }) {
  return (
    <div className={styles.emailChip}>
      <span className={styles.emailChipText}>{email.trim()}</span>
      <button type="button" className={styles.textLink} onClick={onChange}>
        Change
      </button>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className={styles.formError} role="alert">
      {message}
    </p>
  );
}

export function BusyLabel({ busy, text, label }: { busy: boolean; text: string; label: React.ReactNode }) {
  if (!busy) return <>{label}</>;
  return (
    <>
      <span className={styles.spinner} aria-hidden="true" />
      {text}
    </>
  );
}
