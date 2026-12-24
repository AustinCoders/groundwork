import { useEffect, useState } from "react";
import { codeDigits } from "@/lib/account/authFlow";
import { useAsyncAction } from "@/lib/account/asyncAction";
import { clearBackupUsed, readBackupUsed } from "@/lib/account/backupCodes";
import { codeProblem } from "@/lib/account/errors";
import {
  confirmTotp,
  removeTotp,
  startTotp,
  totpFactors,
  type TotpEnrollment,
  type TotpFactor,
} from "@/lib/account/session";
import { useClientValue } from "@/lib/hooks";

export const TWO_STEP_CODE_ERROR = "Enter the 6-digit code from your authenticator app.";

export interface TwoStepSetupState {
  enrollment: TotpEnrollment;
  code: string;
}

export function useTwoStep() {
  const [factors, setFactors] = useState<TotpFactor[] | null>(null);
  const [setup, setSetup] = useState<TwoStepSetupState | null>(null);
  const [asking, setAsking] = useState(false);
  const [reload, setReload] = useState(0);
  const [copied, setCopied] = useState(false);
  const [justOn, setJustOn] = useState(false);
  const { pending, error, setError, run } = useAsyncAction();
  const usedBackup = useClientValue(readBackupUsed, false);
  const busy = pending !== null;

  useEffect(() => {
    let live = true;
    void totpFactors().then((result) => {
      if (!live) return;
      if (result.ok) setFactors(result.value);
      else setError(result.error);
    });
    return () => {
      live = false;
    };
  }, [reload, setError]);

  async function begin() {
    const result = await run("busy", startTotp);
    if (result.ok) setSetup({ enrollment: result.value, code: "" });
  }

  async function confirm(value: string) {
    if (!setup) return;
    if (codeProblem(value)) {
      setError(TWO_STEP_CODE_ERROR);
      return;
    }
    const result = await run("busy", () => confirmTotp(setup.enrollment.factorId, value));
    if (result.ok) {
      setSetup(null);
      setJustOn(true);
      clearBackupUsed();
      setReload((n) => n + 1);
    }
  }

  async function turnOff() {
    const factor = factors?.[0];
    if (!factor) return;
    const result = await run("busy", () => removeTotp(factor.id));
    setAsking(false);
    if (result.ok) setReload((n) => n + 1);
  }

  async function copyKey() {
    if (!setup) return;
    try {
      await navigator.clipboard.writeText(setup.enrollment.secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function typeCode(raw: string) {
    const digits = codeDigits(raw);
    setSetup((now) => (now ? { ...now, code: digits } : now));
    setError(null);
    if (digits.length === 6 && !busy) void confirm(digits);
  }

  return {
    factors,
    setup,
    asking,
    copied,
    justOn,
    usedBackup,
    busy,
    error,
    begin,
    confirm,
    turnOff,
    copyKey,
    typeCode,
    cancelSetup: () => setSetup(null),
    ask: setAsking,
  };
}

export type TwoStepController = ReturnType<typeof useTwoStep>;
