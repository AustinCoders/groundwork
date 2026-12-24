"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/Modal";
import { SignInGate } from "@/components/account/SignInGate";
import { AppearancePicker } from "@/components/AppearancePicker";
import { Completeness } from "@/components/account/Completeness";
import { useAsyncAction, type ActionOutcome } from "@/lib/account/asyncAction";
import { deleteAccount, eraseSavedProgress, signOut, useAccount, useSyncStatus } from "@/lib/account/session";
import type { CompanyChoice } from "@/lib/profile/companies";
import { TwoStepSection } from "./TwoStepSection";
import { AccountHero } from "./AccountHero";
import { AccountNav } from "./AccountNav";
import { DataSection } from "./DataSection";
import { Panel } from "./Panel";
import { PlanPanel } from "./PlanPanel";
import { ProfileBasics } from "./ProfileBasics";
import { PushPanel } from "./PushPanel";
import { EmailPanel, SecurityPanel } from "./SafetyPanels";
import { DeleteSection, SignOutSection, type PendingConfirm, type RunAccountTask } from "./SessionSections";
import { SignInSection } from "./SignInSection";
import styles from "./account.module.css";

function AccountConfirms({
  pending,
  act,
  onClose,
}: {
  pending: PendingConfirm;
  act: RunAccountTask;
  onClose: () => void;
}) {
  if (pending === "erase")
    return (
      <ConfirmDialog
        title="Erase saved progress?"
        body={
          <p>
            This removes your progress, review marks, quiz results, mock history, boards and code drafts from your
            account and from this device. Other devices keep their copy until they sync. It cannot be undone.
          </p>
        }
        confirmLabel="Erase progress"
        danger
        onConfirm={() => act(eraseSavedProgress)}
        onClose={onClose}
      />
    );
  if (pending === "sign-out-clear")
    return (
      <ConfirmDialog
        title="Sign out and clear this device?"
        body={<p>Your account keeps everything. This browser forgets your progress, boards and code drafts.</p>}
        confirmLabel="Sign out and clear"
        onConfirm={() => act(() => signOut({ clearDevice: true }))}
        onClose={onClose}
      />
    );
  if (pending === "everywhere")
    return (
      <ConfirmDialog
        title="Sign out on every device?"
        body={<p>Every browser where you are signed in will need to sign in again.</p>}
        confirmLabel="Sign out everywhere"
        onConfirm={() => act(() => signOut({ everywhere: true }))}
        onClose={onClose}
      />
    );
  if (pending === "delete")
    return (
      <ConfirmDialog
        title="Delete your account for good?"
        body={<p>Your account and everything saved to it are deleted now. This cannot be undone.</p>}
        confirmLabel="Delete account"
        danger
        onConfirm={() => act(deleteAccount)}
        onClose={onClose}
      />
    );
  return null;
}

function Signed({ companies }: { companies: CompanyChoice[] }) {
  const account = useAccount();
  const sync = useSyncStatus();
  const [pending, setPending] = useState<PendingConfirm>(null);
  const { pending: running, error, run } = useAsyncAction();
  const user = account.user;
  if (!user) return null;
  const name = account.profile?.displayName || user.name;
  const busy = running !== null;
  const act = (task: () => Promise<ActionOutcome>) => void run("busy", task);

  return (
    <div className={styles.dash}>
      <AccountHero user={user} account={account} name={name} sync={sync} />

      <div className={styles.layout}>
        <AccountNav />

        <div className={styles.sections}>
          <Panel id="account-profile" title="About you" sub="Used to suggest where to start. Optional.">
            <Completeness compact />
            <ProfileBasics profile={account.profile} fallbackName={user.name} />
          </Panel>

          <Panel
            id="account-plan"
            title="Interview plan"
            sub="Your interview date, a daily goal, the companies you are aiming for and how sure you are of your skills."
          >
            <PlanPanel companies={companies} />
          </Panel>

          <Panel
            id="account-look"
            title="Look and feel"
            sub="The theme and handwriting on this device. Changes apply as you click."
          >
            <div className={`${styles.card} ${styles.lookCard}`}>
              <AppearancePicker idPrefix="account-look" headingClass={styles.lookHeading} />
            </div>
          </Panel>

          <SignInSection email={user.email} usesPassword={user.providers.includes("email")} />

          <TwoStepSection />

          <Panel
            id="account-security"
            title="Sign-in activity"
            sub="Where your account is signed in right now, and the latest sign-ins and changes."
          >
            <SecurityPanel />
          </Panel>

          <Panel
            id="account-emails"
            title="Emails"
            sub="Choose what Groundwork may email you about. All off unless you turn them on."
          >
            <EmailPanel />
          </Panel>

          <Panel
            id="account-notifications"
            title="Notifications"
            sub="Reminders and news on this phone or computer, even when Groundwork is closed."
          >
            <PushPanel />
          </Panel>

          <DataSection sync={sync} onErase={() => setPending("erase")} />

          <SignOutSection busy={busy} error={error} act={act} ask={setPending} />

          <DeleteSection busy={busy} ask={setPending} />
        </div>
      </div>

      <AccountConfirms pending={pending} act={act} onClose={() => setPending(null)} />
    </div>
  );
}

export function AccountView({ companies }: { companies: CompanyChoice[] }) {
  return (
    <SignInGate feature="account">
      <Signed companies={companies} />
    </SignInGate>
  );
}
