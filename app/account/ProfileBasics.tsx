import Link from "next/link";
import { useState } from "react";
import { GOALS, LEVELS, ROLES } from "@/components/account/profileOptions";
import { nameProblem } from "@/lib/account/errors";
import { resultMessage, useFormStatus } from "@/lib/account/formStatus";
import { updateProfile, type Experience, type Goal, type Profile, type TargetRole } from "@/lib/account/session";
import styles from "./account.module.css";

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T | null) => void;
}) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select
        className={styles.input}
        value={value ?? ""}
        onChange={(e) => onChange((e.target.value || null) as T | null)}
      >
        <option value="">Not set</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

interface ProfileDraft {
  name: string;
  goal: Goal | null;
  experience: Experience | null;
  role: TargetRole | null;
}

function ProfileForm({ profile, fallbackName }: { profile: Profile | null; fallbackName: string }) {
  const [draft, setDraft] = useState<ProfileDraft>(() => ({
    name: profile?.displayName ?? fallbackName,
    goal: profile?.goal ?? null,
    experience: profile?.experience ?? null,
    role: profile?.targetRole ?? null,
  }));
  const [status, dispatch] = useFormStatus();
  const nameError = status.tried ? nameProblem(draft.name) : null;
  const change = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) =>
    setDraft((now) => ({ ...now, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "try" });
    if (nameProblem(draft.name)) return;
    dispatch({ type: "start" });
    const result = await updateProfile({
      displayName: draft.name,
      goal: draft.goal,
      experience: draft.experience,
      targetRole: draft.role,
    });
    dispatch({ type: "finish", message: resultMessage(result, "Saved.") });
  }

  return (
    <form className={styles.card} onSubmit={save} noValidate>
      <label className={styles.field}>
        <span className={styles.label}>Name</span>
        <input
          className={styles.input}
          value={draft.name}
          maxLength={60}
          autoComplete="name"
          aria-invalid={nameError ? true : undefined}
          onChange={(e) => {
            change("name", e.target.value);
            dispatch({ type: "clear" });
          }}
        />
        {nameError && <span className={styles.error}>{nameError}</span>}
      </label>
      <div className={styles.grid}>
        <Select label="Your goal" value={draft.goal} options={GOALS} onChange={(v) => change("goal", v)} />
        <Select
          label="Your level"
          value={draft.experience}
          options={LEVELS}
          onChange={(v) => change("experience", v)}
        />
        <Select
          label="Role you are aiming for"
          value={draft.role}
          options={ROLES}
          onChange={(v) => change("role", v)}
        />
      </div>
      <div className={styles.row}>
        <button type="submit" className={`${styles.btn} ${styles.primary}`} disabled={status.busy}>
          {status.busy ? "Saving…" : "Save profile"}
        </button>
        {status.message && (
          <span className={status.message.ok ? styles.ok : styles.error} role="status">
            {status.message.text}
          </span>
        )}
      </div>
    </form>
  );
}

export function ProfileBasics({ profile, fallbackName }: { profile: Profile | null; fallbackName: string }) {
  return (
    <>
      <Link href="/account/profile" className={styles.profileLink} prefetch={false}>
        <span aria-hidden="true">✎</span>
        <span>
          <strong>Open the full profile editor</strong>
          <small>Headline, location, links and avatar colour, with a live preview</small>
        </span>
        <span aria-hidden="true">→</span>
      </Link>
      <ProfileForm key={profile ? "loaded" : "empty"} profile={profile} fallbackName={fallbackName} />
    </>
  );
}
