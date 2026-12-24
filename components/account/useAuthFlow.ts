import { useEffect, useReducer, useRef, useState, type RefObject } from "react";
import { useAsyncAction } from "@/lib/account/asyncAction";
import {
  RESEND_SECONDS,
  TAKEN_EMAIL,
  authFieldErrors,
  authFormReducer,
  checksEmail,
  codeDigits,
  createBlocked,
  emailBlocker,
  emailKey,
  emailNote,
  initialAuthForm,
  sideFor,
  slidesBetween,
  type AuthField,
  type AuthIntent,
  type AuthSide,
  type AuthStep,
  type NoteAction,
} from "@/lib/account/authFlow";
import { formatBackupCode, redeemBackupCode } from "@/lib/account/backupCodes";
import { authProviders, type AuthMode } from "@/lib/account/config";
import { codeProblem, emailProblem } from "@/lib/account/errors";
import { lastSignInMethod, rememberSignInMethod, type SignInMethod } from "@/lib/account/lastMethod";
import {
  resendSignupEmail,
  sendMagicLink,
  sendPasswordReset,
  signInWithPassword,
  signInWithProvider,
  signUpWithPassword,
  verifyEmailCode,
  verifySignupCode,
  verifyTotpSignIn,
  type OAuthProvider,
} from "@/lib/account/session";
import type { CaptchaHandle } from "./Captcha";
import { useEmailLookup } from "./useEmailLookup";

const SLIDE_MS = 750;
const COVER_MS = 270;
const SLIDE_QUERY = "(min-width: 761px) and (prefers-reduced-motion: no-preference)";

function useCooldown() {
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);
  return [cooldown, setCooldown] as const;
}

export interface AuthFlowOptions {
  initialMode: AuthMode;
  next: string;
  onClose: () => void;
  captcha: RefObject<CaptchaHandle | null>;
  freeze: (ms: number) => void;
}

export function useAuthFlow({ initialMode, next, onClose, captcha, freeze }: AuthFlowOptions) {
  const [form, dispatch] = useReducer(authFormReducer, initialMode, initialAuthForm);
  const { step, intent, email, password, name, code, backup } = form;
  const action = useAsyncAction<string>();
  const { pending: busy, setPending, setError, run } = action;
  const [cooldown, setCooldown] = useCooldown();
  const [sweep, setSweep] = useState<{ id: number; to: AuthSide } | null>(null);
  const [lastUsed] = useState<SignInMethod | null>(() => lastSignInMethod());
  const cover = useRef(0);
  const checking = checksEmail(step, intent);
  const key = emailKey(email);
  const lookup = useEmailLookup(checking, key);
  const showAside = step !== "welcome";
  const providers = authProviders();

  useEffect(() => () => window.clearTimeout(cover.current), []);

  function human(): Promise<string | undefined> {
    return captcha.current?.token() ?? Promise.resolve(undefined);
  }

  function apply(nextStep: AuthStep, nextIntent: AuthIntent | undefined, slides: boolean) {
    dispatch({ type: "apply", step: nextStep, intent: nextIntent, slides });
    setError(null);
  }

  function go(nextStep: AuthStep, nextIntent?: AuthIntent) {
    const slides = slidesBetween(intent, nextIntent);
    window.clearTimeout(cover.current);
    const animate = slides && showAside && window.matchMedia(SLIDE_QUERY).matches;
    if (!animate) {
      setSweep(null);
      apply(nextStep, nextIntent, slides);
      return;
    }
    freeze(SLIDE_MS);
    setSweep((now) => ({ id: (now?.id ?? 0) + 1, to: sideFor(nextIntent ?? intent) }));
    cover.current = window.setTimeout(() => apply(nextStep, nextIntent, true), COVER_MS);
  }

  async function sendCode() {
    if ((await run("code", async () => sendMagicLink(email, next, await human()))).ok) {
      setCooldown(RESEND_SECONDS);
      go("code");
    }
  }

  async function verify(value: string) {
    if (codeProblem(value)) {
      setError(codeProblem(value));
      return;
    }
    if (step === "mfa") {
      await run("submit", () => verifyTotpSignIn(value));
      return;
    }
    const check = step === "confirm" ? verifySignupCode : verifyEmailCode;
    if ((await run("submit", () => check(email, value))).ok) {
      rememberSignInMethod("code");
      onClose();
    }
  }

  async function lookUpBlocked(): Promise<boolean> {
    setPending("submit");
    const result = await lookup.lookUp(email);
    setPending(null);
    return emailBlocker(result, step, intent);
  }

  async function createAccount() {
    if (createBlocked(name, email, password)) return;
    setPending("submit");
    setError(null);
    const result = await signUpWithPassword(name, email, password, next, await human());
    setPending(null);
    if (!result.ok) setError(result.error);
    else if (result.value.taken) {
      lookup.remember(key, TAKEN_EMAIL);
      go("email");
    } else if (result.value.confirm) {
      setCooldown(RESEND_SECONDS);
      go("confirm");
    } else {
      rememberSignInMethod("password");
      onClose();
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    dispatch({ type: "try" });
    if (busy) return;
    if (step === "email") {
      if (emailProblem(email)) return;
      if (intent === "code") {
        await sendCode();
        return;
      }
      if (await lookUpBlocked()) return;
      go(intent === "sign-up" ? "create" : "password");
      return;
    }
    if (step === "password") {
      if (!password) return;
      if ((await run("submit", async () => signInWithPassword(email, password, await human()))).ok) {
        rememberSignInMethod("password");
        onClose();
      }
      return;
    }
    if (step === "create") {
      await createAccount();
      return;
    }
    if (step === "code" || step === "mfa") {
      await verify(code);
      return;
    }
    if (step === "forgot") {
      if (emailProblem(email)) return;
      if (await lookUpBlocked()) return;
      if ((await run("submit", async () => sendPasswordReset(email, await human()))).ok) go("reset");
    }
  }

  async function onProvider(provider: OAuthProvider) {
    rememberSignInMethod(provider);
    await run(provider, () => signInWithProvider(provider, next));
  }

  async function resend() {
    if ((await run("resend", async () => resendSignupEmail(email, next, await human()))).ok)
      setCooldown(RESEND_SECONDS);
  }

  function typeCode(raw: string) {
    const digits = codeDigits(raw);
    dispatch({ type: "set", field: "code", value: digits });
    setError(null);
    if (digits.length === 6 && busy === null) void verify(digits);
  }

  function chooseBackup(value: string | null) {
    dispatch({ type: "backup", value });
    setError(null);
  }

  function runNote(note: NoteAction) {
    if (note.kind === "provider") void onProvider(note.provider);
    else if (note.kind === "code") void sendCode();
    else go(note.step, note.intent);
  }

  const errors = authFieldErrors(form);

  return {
    form,
    errors,
    note: emailNote(lookup.status, { step, intent, providers, emailError: errors.emailError }),
    providers,
    lastUsed,
    busy,
    formError: action.error,
    cooldown,
    sweep,
    showAside,
    side: sideFor(intent),
    usingBackup: backup !== null,
    set: (field: AuthField, value: string) => dispatch({ type: "set", field, value }),
    touch: (field: AuthField) => dispatch({ type: "touch", field }),
    endSweep: (id: number) => setSweep((now) => (now?.id === id ? null : now)),
    go,
    sendCode,
    verify,
    onSubmit,
    onProvider,
    resend,
    typeCode,
    chooseBackup,
    typeBackup: (value: string) => chooseBackup(formatBackupCode(value)),
    redeemBackup: () => void run("backup", () => redeemBackupCode(backup ?? "")),
    runNote,
  };
}

export type AuthFlow = ReturnType<typeof useAuthFlow>;
