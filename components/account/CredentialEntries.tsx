import type { EmailNote } from "@/lib/account/authFlow";
import { Field } from "./AuthField";
import { PasswordField } from "./PasswordField";
import type { AuthFlow } from "./useAuthFlow";
import styles from "./account.module.css";

function EmailNoteBox({ note, flow }: { note: EmailNote; flow: AuthFlow }) {
  return (
    <div className={note.ok ? styles.emailOk : styles.emailIssue} role="status">
      <p>{note.text}</p>
      {note.actions.length > 0 && (
        <div className={styles.emailActions}>
          {note.actions.map((action) => (
            <button
              key={action.label}
              type="button"
              className={styles.emailAction}
              disabled={flow.busy !== null}
              onClick={() => flow.runNote(action)}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function EmailEntry({ flow }: { flow: AuthFlow }) {
  const { email } = flow.form;
  const { emailError, suggestion } = flow.errors;
  return (
    <Field
      label="Email"
      type="email"
      value={email}
      onChange={(value) => flow.set("email", value)}
      error={emailError}
      autoComplete="email"
      autoFocus
      inputMode="email"
      maxLength={254}
      onBlur={() => flow.touch("email")}
      hint={
        suggestion ? (
          <>
            Did you mean{" "}
            <button type="button" className={styles.textLink} onClick={() => flow.set("email", suggestion)}>
              {suggestion}
            </button>
            ?
          </>
        ) : undefined
      }
      after={flow.note && <EmailNoteBox note={flow.note} flow={flow} />}
    />
  );
}

export function PasswordEntry({ flow }: { flow: AuthFlow }) {
  return (
    <PasswordField
      label="Password"
      value={flow.form.password}
      onChange={(value) => flow.set("password", value)}
      error={flow.errors.passwordError}
      autoComplete="current-password"
      autoFocus
      aside={
        <button type="button" className={styles.textLink} onClick={() => flow.go("forgot")}>
          Forgot password?
        </button>
      }
    />
  );
}

export function CreateEntry({ flow }: { flow: AuthFlow }) {
  const { name, email, password } = flow.form;
  return (
    <>
      <Field
        label="Name"
        type="text"
        value={name}
        onChange={(value) => flow.set("name", value)}
        error={flow.errors.nameError}
        onBlur={() => flow.touch("name")}
        autoComplete="name"
        autoFocus
        maxLength={60}
        hint="Shown on your progress page. You can change it later."
      />
      <PasswordField
        label="Password"
        value={password}
        onChange={(value) => flow.set("password", value)}
        error={flow.errors.passwordError}
        autoComplete="new-password"
        strengthHints={[email, name]}
        onBlur={() => flow.touch("password")}
      />
    </>
  );
}
