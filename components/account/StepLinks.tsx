import Link from "next/link";
import type { AuthFlow } from "./useAuthFlow";
import styles from "./account.module.css";

function Switch({
  lead,
  label,
  onClick,
  disabled,
}: {
  lead?: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <p className={styles.switch}>
      {lead && <>{lead} </>}
      <button type="button" className={styles.textLink} disabled={disabled} onClick={onClick}>
        {label}
      </button>
    </p>
  );
}

function SignUpTerms({ onClose }: { onClose: () => void }) {
  return (
    <p className={styles.fine}>
      By creating an account you agree to the{" "}
      <Link href="/terms" onClick={onClose}>
        terms of use
      </Link>{" "}
      and to how we handle your data in the{" "}
      <Link href="/privacy" onClick={onClose}>
        privacy note
      </Link>
      .
    </p>
  );
}

export function StepLinks({ flow, onClose }: { flow: AuthFlow; onClose: () => void }) {
  const { busy, cooldown } = flow;
  const { step, intent, email } = flow.form;
  const sending = busy === "code";
  return (
    <>
      {step === "email" && intent === "sign-in" && (
        <>
          <Switch lead="New here?" label="Create a free account" onClick={() => flow.go("email", "sign-up")} />
          <Switch label="Sign in with a one-time code instead" onClick={() => flow.go("email", "code")} />
        </>
      )}
      {step === "email" && intent === "sign-up" && (
        <Switch lead="Already have an account?" label="Sign in" onClick={() => flow.go("email", "sign-in")} />
      )}
      {step === "email" && intent === "code" && (
        <Switch label="Use a password instead" onClick={() => flow.go("email", "sign-in")} />
      )}
      {step === "password" && (
        <>
          <Switch
            label={sending ? "Sending a code…" : "Email me a code instead"}
            disabled={busy !== null}
            onClick={flow.sendCode}
          />
          <Switch
            lead="New here?"
            label="Create an account with this email"
            onClick={() => flow.go("create", "sign-up")}
          />
        </>
      )}
      {step === "create" && (
        <>
          <Switch
            label={sending ? "Sending a code…" : "Rather not have a password? Email me a code"}
            disabled={busy !== null}
            onClick={flow.sendCode}
          />
          <Switch lead="Already have an account?" label="Sign in" onClick={() => flow.go("password", "sign-in")} />
        </>
      )}
      {step === "code" && (
        <Switch
          lead="Nothing arrived?"
          label={cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code"}
          disabled={busy !== null || cooldown > 0}
          onClick={flow.sendCode}
        />
      )}
      {step === "forgot" && (
        <Switch label="Back to sign in" onClick={() => flow.go(email ? "password" : "email", "sign-in")} />
      )}
      {((step === "email" && intent === "sign-up") || step === "create") && <SignUpTerms onClose={onClose} />}
    </>
  );
}
