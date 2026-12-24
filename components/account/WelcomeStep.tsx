import { useState } from "react";
import { useAsyncAction } from "@/lib/account/asyncAction";
import { markOnboardingDone } from "@/lib/account/onboarding";
import { updateProfile, useAccount, type Experience, type Goal, type TargetRole } from "@/lib/account/session";
import { Choice } from "./Choice";
import { FormError } from "./AuthField";
import { GOALS, LEVELS, ROLES } from "./profileOptions";
import styles from "./account.module.css";

interface WelcomeChoices {
  goal: Goal | null;
  experience: Experience | null;
  targetRole: TargetRole | null;
}

export function WelcomeStep({ onDone }: { onDone: () => void }) {
  const { user, profile } = useAccount();
  const [choices, setChoices] = useState<WelcomeChoices>(() => ({
    goal: profile?.goal ?? null,
    experience: profile?.experience ?? null,
    targetRole: profile?.targetRole ?? null,
  }));
  const { pending, error, run } = useAsyncAction();
  const pick = <K extends keyof WelcomeChoices>(key: K, value: WelcomeChoices[K]) =>
    setChoices((now) => ({ ...now, [key]: value }));

  function finish() {
    if (user) markOnboardingDone(user.id);
    onDone();
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!choices.goal && !choices.experience && !choices.targetRole) {
      finish();
      return;
    }
    const result = await run("busy", () => updateProfile(choices));
    if (result.ok) finish();
  }

  return (
    <form noValidate onSubmit={save}>
      {user && (
        <p className={styles.welcomeHello}>
          Signed in as <strong>{profile?.displayName || user.email}</strong>.
        </p>
      )}
      <Choice legend="What brings you here?" options={GOALS} value={choices.goal} onChange={(v) => pick("goal", v)} />
      <Choice
        legend="How much have you built so far?"
        options={LEVELS}
        value={choices.experience}
        onChange={(v) => pick("experience", v)}
      />
      <Choice
        legend="Which role are you aiming for?"
        options={ROLES}
        value={choices.targetRole}
        onChange={(v) => pick("targetRole", v)}
      />
      <FormError message={error} />
      <button type="submit" className={styles.submit} disabled={pending !== null}>
        {pending !== null ? "Saving…" : "Save and continue"}
      </button>
      <p className={styles.switch}>
        <button type="button" className={styles.textLink} onClick={finish}>
          Skip for now
        </button>
      </p>
    </form>
  );
}
