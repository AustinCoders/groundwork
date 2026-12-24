"use client";

import { useEffect, useId, useRef } from "react";
import { leadFor, titleFor } from "@/lib/account/authFlow";
import type { AuthMode } from "@/lib/account/config";
import { AuthAside } from "./AuthAside";
import { Captcha, type CaptchaHandle } from "./Captcha";
import { CredentialsStep } from "./CredentialsStep";
import { ConfirmStep, ResetSentStep } from "./EmailSentSteps";
import { SecondStepForm } from "./SecondStepForm";
import { useAuthFlow, type AuthFlow } from "./useAuthFlow";
import { useDialogTilt } from "./useDialogTilt";
import { WelcomeStep } from "./WelcomeStep";
import styles from "./account.module.css";

function StepBody({ flow, onClose }: { flow: AuthFlow; onClose: () => void }) {
  switch (flow.form.step) {
    case "welcome":
      return <WelcomeStep onDone={onClose} />;
    case "mfa":
      return <SecondStepForm flow={flow} onClose={onClose} />;
    case "confirm":
      return <ConfirmStep flow={flow} />;
    case "reset":
      return <ResetSentStep flow={flow} />;
    default:
      return <CredentialsStep flow={flow} onClose={onClose} />;
  }
}

export function AuthDialog({
  initialMode,
  next,
  onClose,
}: {
  initialMode: AuthMode;
  next: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>("input[type=email], input[type=text], input[type=password]")?.focus();
  }, []);

  const captcha = useRef<CaptchaHandle>(null);
  const { tilt, resetTilt, freeze } = useDialogTilt(ref);
  const flow = useAuthFlow({ initialMode, next, onClose, captcha, freeze });
  const { showAside, side, sweep, form } = flow;
  const { step, intent, slid } = form;
  const lead = leadFor(step, intent, flow.usingBackup);

  return (
    <dialog
      ref={ref}
      className={showAside ? `${styles.dialog} ${styles.dialogWide}` : styles.dialog}
      aria-labelledby={titleId}
      data-side={showAside ? side : undefined}
      onPointerMove={(e) => tilt(e, showAside)}
      onPointerLeave={resetTilt}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
        ×
      </button>
      <div
        className={showAside ? styles.shell : undefined}
        data-side={showAside ? side : undefined}
        data-slid={showAside && slid ? "" : undefined}
      >
        {showAside && <AuthAside side={side} />}
        {showAside && sweep && (
          <span
            key={sweep.id}
            className={styles.sweep}
            data-to={sweep.to}
            aria-hidden="true"
            onAnimationEnd={() => flow.endSweep(sweep.id)}
          />
        )}
        <div className={styles.inner}>
          <div key={step + intent} className={`${styles.body} ${slid ? styles.sideIn : styles.stepIn}`}>
            <h2 id={titleId} className={styles.title}>
              {titleFor(step, intent)}
            </h2>
            {lead && <p className={styles.lead}>{lead}</p>}
            <StepBody flow={flow} onClose={onClose} />
          </div>
          {step !== "welcome" && step !== "mfa" && <Captcha ref={captcha} />}
        </div>
      </div>
    </dialog>
  );
}
