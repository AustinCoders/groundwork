import { submitLabelFor } from "@/lib/account/authFlow";
import { BusyLabel, CodeField, EmailChip, FormError } from "./AuthField";
import { CreateEntry, EmailEntry, PasswordEntry } from "./CredentialEntries";
import { ProviderButtons } from "./ProviderButtons";
import { StepLinks } from "./StepLinks";
import type { AuthFlow } from "./useAuthFlow";
import styles from "./account.module.css";

function CodeEntry({ flow }: { flow: AuthFlow }) {
  return (
    <>
      <p className={styles.notice} role="status">
        We sent a 6-digit code to <strong>{flow.form.email.trim()}</strong>. The same email has a link you can open on
        this device instead.
      </p>
      <CodeField label="6-digit code" value={flow.form.code} onChange={flow.typeCode} />
    </>
  );
}

export function CredentialsStep({ flow, onClose }: { flow: AuthFlow; onClose: () => void }) {
  const { busy, providers } = flow;
  const { step, intent, email } = flow.form;
  const showProviders = step === "email" && intent !== "code" && providers.length > 0;
  return (
    <>
      {showProviders && (
        <ProviderButtons
          providers={providers}
          busy={busy}
          lastUsed={flow.lastUsed}
          onProvider={(provider) => void flow.onProvider(provider)}
        />
      )}

      <form key={step} noValidate onSubmit={flow.onSubmit}>
        {(step === "email" || step === "forgot") && <EmailEntry flow={flow} />}
        {(step === "password" || step === "create" || step === "code") && (
          <EmailChip email={email} onChange={() => flow.go("email")} />
        )}
        {step === "password" && <PasswordEntry flow={flow} />}
        {step === "create" && <CreateEntry flow={flow} />}
        {step === "code" && <CodeEntry flow={flow} />}
        <FormError message={flow.formError} />
        <button type="submit" className={styles.submit} disabled={busy !== null}>
          <BusyLabel
            busy={busy === "submit" || (busy === "code" && step === "email")}
            text="Please wait…"
            label={submitLabelFor(step, intent)}
          />
        </button>
      </form>

      <StepLinks flow={flow} onClose={onClose} />
    </>
  );
}
