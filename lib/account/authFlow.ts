import type { AuthMode, OAuthProviderId } from "./config";
import { emailProblem, emailSuggestion, nameProblem, passwordProblem } from "./errors";
import type { EmailStatus } from "./session";
import { isCommonPassword } from "./strength";

export type AuthStep = "email" | "password" | "create" | "code" | "forgot" | "confirm" | "reset" | "welcome" | "mfa";
export type AuthIntent = "sign-in" | "sign-up" | "code";
export type AuthSide = "left" | "right";
export type AuthField = "name" | "email" | "password";

export const RESEND_SECONDS = 60;

export const PROVIDER_NAMES: Record<OAuthProviderId, string> = { google: "Google", github: "GitHub" };

export const BACKUP_LEAD = "Type one of the ten backup codes you saved when you turned on two-step sign-in.";

export const TAKEN_EMAIL: EmailStatus = { status: "exists", password: true, confirmed: true, providers: ["email"] };

export function startFor(mode: AuthMode): { step: AuthStep; intent: AuthIntent } {
  if (mode === "sign-up") return { step: "email", intent: "sign-up" };
  if (mode === "magic") return { step: "email", intent: "code" };
  if (mode === "forgot") return { step: "forgot", intent: "sign-in" };
  if (mode === "welcome") return { step: "welcome", intent: "sign-in" };
  if (mode === "mfa") return { step: "mfa", intent: "sign-in" };
  return { step: "email", intent: "sign-in" };
}

export function titleFor(step: AuthStep, intent: AuthIntent): string {
  switch (step) {
    case "email":
      return intent === "sign-up"
        ? "Create your free account"
        : intent === "code"
          ? "Sign in with a code"
          : "Sign in to Groundwork";
    case "password":
      return "Welcome back";
    case "create":
      return "Set up your account";
    case "code":
      return "Check your email";
    case "forgot":
      return "Reset your password";
    case "confirm":
      return "Confirm your email";
    case "reset":
      return "Check your email";
    case "welcome":
      return "Make it yours";
    case "mfa":
      return "One more step";
  }
}

export function leadFor(step: AuthStep, intent: AuthIntent, usingBackup = false): string | null {
  switch (step) {
    case "email":
      return intent === "sign-up"
        ? "Start with your email. You can use a password or a one-time code."
        : intent === "code"
          ? "We email you a 6-digit code. No password needed, and it works for new accounts too."
          : "Use the email you signed up with.";
    case "create":
      return "Two more details and you are in.";
    case "forgot":
      return "Enter the email you signed up with and we will send a link to choose a new password.";
    case "mfa":
      return usingBackup
        ? BACKUP_LEAD
        : "Open your authenticator app and type the 6-digit code it shows for Groundwork.";
    case "welcome":
      return "Three quick choices so Groundwork can point you at the right chapters. You can change them later on your account page.";
    default:
      return null;
  }
}

export function submitLabelFor(step: AuthStep, intent: AuthIntent): string {
  switch (step) {
    case "email":
      return intent === "code" ? "Email me a code" : "Continue";
    case "password":
      return "Sign in";
    case "create":
      return "Create account";
    case "code":
    case "mfa":
      return "Verify and sign in";
    case "forgot":
      return "Send reset link";
    default:
      return "";
  }
}

export function checksEmail(step: AuthStep, intent: AuthIntent): boolean {
  return (step === "email" && intent !== "code") || step === "forgot";
}

export function emailKey(email: string): string {
  return email.trim().toLowerCase();
}

export function emailBlocker(result: EmailStatus | null, step: AuthStep, intent: AuthIntent): boolean {
  if (!result || result.status === "unknown") return false;
  if (step === "forgot") return result.status === "none" || !result.password;
  if (intent === "sign-in") return result.status === "none" || !result.password;
  if (intent === "sign-up") return result.status === "exists";
  return false;
}

export function codeDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 6);
}

export function slidesBetween(intent: AuthIntent, nextIntent?: AuthIntent): boolean {
  return ((nextIntent ?? intent) === "sign-up") !== (intent === "sign-up");
}

export function sideFor(intent: AuthIntent): AuthSide {
  return intent === "sign-up" ? "right" : "left";
}

export type NoteAction =
  | { kind: "provider"; provider: OAuthProviderId; label: string }
  | { kind: "code"; label: string }
  | { kind: "go"; step: AuthStep; intent: AuthIntent; label: string };

export interface EmailNote {
  ok: boolean;
  text: string;
  actions: NoteAction[];
}

export function emailNote(
  result: EmailStatus | null,
  context: { step: AuthStep; intent: AuthIntent; providers: readonly OAuthProviderId[]; emailError: string | null }
): EmailNote | null {
  const { step, intent, providers, emailError } = context;
  if (!checksEmail(step, intent) || emailError || !result || result.status === "unknown") return null;
  const linked = result.status === "exists" ? providers.filter((p) => result.providers.includes(p)) : [];
  const providerActions: NoteAction[] = linked.map((provider) => ({
    kind: "provider",
    provider,
    label: `Continue with ${PROVIDER_NAMES[provider]}`,
  }));
  const codeAction: NoteAction = { kind: "code", label: "Email me a code" };
  const how = linked.length
    ? `It signs in with ${linked.map((p) => PROVIDER_NAMES[p]).join(" or ")}, or with a code we email you.`
    : "It signs in with a code we email you.";
  if (result.status === "none") {
    if (intent === "sign-up") return { ok: true, text: "This email is free to use.", actions: [] };
    return {
      ok: false,
      text: "No Groundwork account uses this email.",
      actions: [{ kind: "go", step: "create", intent: "sign-up", label: "Create an account with it" }],
    };
  }
  if (intent === "sign-up" && step === "email") {
    const signIn: NoteAction[] = result.password
      ? [{ kind: "go", step: "password", intent: "sign-in", label: "Sign in instead" }]
      : [];
    return {
      ok: false,
      text: "An account already uses this email.",
      actions: [...signIn, ...providerActions, codeAction],
    };
  }
  if (!result.password) {
    return {
      ok: false,
      text:
        step === "forgot"
          ? `This account has no password to reset. ${how}`
          : `This account does not use a password. ${how}`,
      actions: [...providerActions, codeAction],
    };
  }
  if (step === "forgot") return null;
  return { ok: true, text: "Account found. Continue to enter your password.", actions: [] };
}

export interface AuthFormState {
  step: AuthStep;
  intent: AuthIntent;
  slid: boolean;
  tried: boolean;
  touched: Partial<Record<AuthField, boolean>>;
  name: string;
  email: string;
  password: string;
  code: string;
  backup: string | null;
}

export type AuthFormEvent =
  | { type: "apply"; step: AuthStep; intent?: AuthIntent; slides: boolean }
  | { type: "set"; field: AuthField | "code"; value: string }
  | { type: "backup"; value: string | null }
  | { type: "touch"; field: AuthField }
  | { type: "try" };

export function initialAuthForm(mode: AuthMode): AuthFormState {
  return {
    ...startFor(mode),
    slid: false,
    tried: false,
    touched: {},
    name: "",
    email: "",
    password: "",
    code: "",
    backup: null,
  };
}

export function authFormReducer(state: AuthFormState, event: AuthFormEvent): AuthFormState {
  switch (event.type) {
    case "apply":
      return {
        ...state,
        slid: event.slides,
        step: event.step,
        intent: event.intent ?? state.intent,
        tried: false,
        touched: {},
        code: event.step === "code" ? state.code : "",
      };
    case "set":
      return state[event.field] === event.value ? state : { ...state, [event.field]: event.value };
    case "backup":
      return state.backup === event.value ? state : { ...state, backup: event.value };
    case "touch": {
      const value = event.field === "password" ? state.password.length > 0 : state[event.field].trim().length > 0;
      return { ...state, touched: { ...state.touched, [event.field]: value } };
    }
    case "try":
      return state.tried ? state : { ...state, tried: true };
  }
}

export function createBlocked(name: string, email: string, password: string): boolean {
  return Boolean(nameProblem(name) || passwordProblem(password, [email, name]) || isCommonPassword(password));
}

export interface AuthFieldErrors {
  emailError: string | null;
  nameError: string | null;
  passwordError: string | null;
  suggestion: string | null;
}

export function authFieldErrors(state: AuthFormState): AuthFieldErrors {
  const { step, tried, touched, name, email, password } = state;
  const emailError = tried || touched.email ? emailProblem(email) : null;
  const nameError = (tried || touched.name) && step === "create" ? nameProblem(name) : null;
  const passwordError =
    (tried || touched.password) && step === "create" && password
      ? (passwordProblem(password, [email, name]) ??
        (isCommonPassword(password) ? "That password is too common. Choose another." : null))
      : tried && step === "create" && !password
        ? "Choose a password."
        : tried && step === "password" && !password
          ? "Enter your password."
          : null;
  const suggestion =
    checksEmail(step, state.intent) || step === "email" ? (emailError ? null : emailSuggestion(email)) : null;
  return { emailError, nameError, passwordError, suggestion };
}
