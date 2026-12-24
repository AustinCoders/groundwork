import { describe, expect, it } from "vitest";
import {
  BACKUP_LEAD,
  authFieldErrors,
  authFormReducer,
  checksEmail,
  codeDigits,
  createBlocked,
  emailBlocker,
  emailKey,
  emailNote,
  initialAuthForm,
  leadFor,
  sideFor,
  slidesBetween,
  startFor,
  submitLabelFor,
  titleFor,
  type AuthFormState,
} from "@/lib/account/authFlow";
import type { EmailStatus } from "@/lib/account/session";

const withPassword: EmailStatus = { status: "exists", password: true, confirmed: true, providers: ["email"] };
const oauthOnly: EmailStatus = { status: "exists", password: false, confirmed: true, providers: ["google", "github"] };
const none: EmailStatus = { status: "none" };
const unknown: EmailStatus = { status: "unknown" };

function form(patch: Partial<AuthFormState> = {}): AuthFormState {
  return { ...initialAuthForm("sign-in"), ...patch };
}

describe("startFor", () => {
  it("maps every dialog mode to its first step and intent", () => {
    expect(startFor("sign-in")).toEqual({ step: "email", intent: "sign-in" });
    expect(startFor("sign-up")).toEqual({ step: "email", intent: "sign-up" });
    expect(startFor("magic")).toEqual({ step: "email", intent: "code" });
    expect(startFor("forgot")).toEqual({ step: "forgot", intent: "sign-in" });
    expect(startFor("welcome")).toEqual({ step: "welcome", intent: "sign-in" });
    expect(startFor("mfa")).toEqual({ step: "mfa", intent: "sign-in" });
  });
});

describe("dialog copy", () => {
  it("titles the email step by intent", () => {
    expect(titleFor("email", "sign-in")).toBe("Sign in to Groundwork");
    expect(titleFor("email", "sign-up")).toBe("Create your free account");
    expect(titleFor("email", "code")).toBe("Sign in with a code");
    expect(titleFor("reset", "sign-in")).toBe("Check your email");
    expect(titleFor("mfa", "sign-in")).toBe("One more step");
  });

  it("swaps the second-step lead when a backup code is used", () => {
    expect(leadFor("mfa", "sign-in")).toMatch(/authenticator app/);
    expect(leadFor("mfa", "sign-in", true)).toBe(BACKUP_LEAD);
    expect(leadFor("password", "sign-in", true)).toBeNull();
    expect(leadFor("confirm", "sign-up")).toBeNull();
  });

  it("labels the submit button for each step", () => {
    expect(submitLabelFor("email", "code")).toBe("Email me a code");
    expect(submitLabelFor("email", "sign-up")).toBe("Continue");
    expect(submitLabelFor("password", "sign-in")).toBe("Sign in");
    expect(submitLabelFor("create", "sign-up")).toBe("Create account");
    expect(submitLabelFor("code", "code")).toBe("Verify and sign in");
    expect(submitLabelFor("mfa", "sign-in")).toBe("Verify and sign in");
    expect(submitLabelFor("forgot", "sign-in")).toBe("Send reset link");
    expect(submitLabelFor("confirm", "sign-up")).toBe("");
  });
});

describe("email checks", () => {
  it("looks emails up only where an account decides the next step", () => {
    expect(checksEmail("email", "sign-in")).toBe(true);
    expect(checksEmail("email", "sign-up")).toBe(true);
    expect(checksEmail("email", "code")).toBe(false);
    expect(checksEmail("forgot", "sign-in")).toBe(true);
    expect(checksEmail("password", "sign-in")).toBe(false);
  });

  it("normalises the lookup key", () => {
    expect(emailKey("  Ada@Example.COM ")).toBe("ada@example.com");
  });

  it("blocks sign-in and reset without a password, and sign-up for a taken email", () => {
    expect(emailBlocker(none, "email", "sign-in")).toBe(true);
    expect(emailBlocker(oauthOnly, "email", "sign-in")).toBe(true);
    expect(emailBlocker(withPassword, "email", "sign-in")).toBe(false);
    expect(emailBlocker(oauthOnly, "forgot", "sign-in")).toBe(true);
    expect(emailBlocker(withPassword, "email", "sign-up")).toBe(true);
    expect(emailBlocker(none, "email", "sign-up")).toBe(false);
    expect(emailBlocker(unknown, "email", "sign-in")).toBe(false);
    expect(emailBlocker(null, "forgot", "sign-in")).toBe(false);
    expect(emailBlocker(none, "email", "code")).toBe(false);
  });
});

describe("emailNote", () => {
  const base = { providers: ["google", "github"] as const, emailError: null };

  it("says nothing while the email is invalid, unknown or not checked", () => {
    expect(emailNote(withPassword, { ...base, step: "email", intent: "sign-in", emailError: "bad" })).toBeNull();
    expect(emailNote(unknown, { ...base, step: "email", intent: "sign-in" })).toBeNull();
    expect(emailNote(withPassword, { ...base, step: "email", intent: "code" })).toBeNull();
  });

  it("offers to create an account for an unused email when signing in", () => {
    expect(emailNote(none, { ...base, step: "email", intent: "sign-in" })).toEqual({
      ok: false,
      text: "No Groundwork account uses this email.",
      actions: [{ kind: "go", step: "create", intent: "sign-up", label: "Create an account with it" }],
    });
    expect(emailNote(none, { ...base, step: "email", intent: "sign-up" })).toEqual({
      ok: true,
      text: "This email is free to use.",
      actions: [],
    });
  });

  it("lists sign in, linked providers and a code for a taken email on sign-up", () => {
    const note = emailNote(
      { ...withPassword, providers: ["email", "github"] },
      { ...base, step: "email", intent: "sign-up" }
    );
    expect(note?.text).toBe("An account already uses this email.");
    expect(note?.actions.map((a) => a.label)).toEqual(["Sign in instead", "Continue with GitHub", "Email me a code"]);
  });

  it("explains password-less accounts with only the providers that are turned on", () => {
    const note = emailNote(oauthOnly, { ...base, providers: ["google"], step: "email", intent: "sign-in" });
    expect(note?.text).toBe(
      "This account does not use a password. It signs in with Google, or with a code we email you."
    );
    expect(note?.actions).toEqual([
      { kind: "provider", provider: "google", label: "Continue with Google" },
      { kind: "code", label: "Email me a code" },
    ]);
    const reset = emailNote(oauthOnly, { ...base, providers: [], step: "forgot", intent: "sign-in" });
    expect(reset?.text).toBe("This account has no password to reset. It signs in with a code we email you.");
  });

  it("confirms a found account, but stays quiet on the reset step", () => {
    expect(emailNote(withPassword, { ...base, step: "email", intent: "sign-in" })?.text).toBe(
      "Account found. Continue to enter your password."
    );
    expect(emailNote(withPassword, { ...base, step: "forgot", intent: "sign-in" })).toBeNull();
  });
});

describe("authFormReducer", () => {
  it("resets tried, touched and the code when moving to a step", () => {
    const start = form({ tried: true, touched: { email: true }, code: "123456", email: "a@b.co" });
    const moved = authFormReducer(start, { type: "apply", step: "password", slides: false });
    expect(moved).toMatchObject({ step: "password", intent: "sign-in", tried: false, touched: {}, code: "" });
    expect(moved.email).toBe("a@b.co");
  });

  it("keeps the code on the code step and switches intent only when given", () => {
    const start = form({ code: "12", intent: "code" });
    const moved = authFormReducer(start, { type: "apply", step: "code", slides: true });
    expect(moved).toMatchObject({ step: "code", intent: "code", code: "12", slid: true });
    expect(authFormReducer(start, { type: "apply", step: "email", intent: "sign-up", slides: true }).intent).toBe(
      "sign-up"
    );
  });

  it("marks a field touched only when it holds something", () => {
    const blank = authFormReducer(form({ email: "  " }), { type: "touch", field: "email" });
    expect(blank.touched.email).toBe(false);
    const filled = authFormReducer(form({ password: " " }), { type: "touch", field: "password" });
    expect(filled.touched.password).toBe(true);
  });

  it("returns the same state when nothing changes", () => {
    const tried = form({ tried: true });
    expect(authFormReducer(tried, { type: "try" })).toBe(tried);
    expect(authFormReducer(tried, { type: "set", field: "email", value: "" })).toBe(tried);
    expect(authFormReducer(tried, { type: "backup", value: null })).toBe(tried);
    expect(authFormReducer(tried, { type: "backup", value: "" }).backup).toBe("");
  });
});

describe("field errors", () => {
  it("shows no errors before the first try or blur", () => {
    expect(authFieldErrors(form({ step: "create", intent: "sign-up" }))).toMatchObject({
      emailError: null,
      nameError: null,
      passwordError: null,
    });
  });

  it("asks for missing values after a try", () => {
    expect(authFieldErrors(form({ tried: true })).emailError).toBe("Enter your email address.");
    expect(authFieldErrors(form({ tried: true, step: "password" })).passwordError).toBe("Enter your password.");
    expect(authFieldErrors(form({ tried: true, step: "create" })).passwordError).toBe("Choose a password.");
  });

  it("checks the password rules, personal words and common passwords on create", () => {
    const create = { step: "create" as const, intent: "sign-up" as const, touched: { password: true } };
    expect(authFieldErrors(form({ ...create, password: "short" })).passwordError).toMatch(/10 characters/);
    expect(authFieldErrors(form({ ...create, password: "Password123" })).passwordError).toBe(
      "That password is too common. Choose another."
    );
    expect(authFieldErrors(form({ ...create, name: "Grace", password: "Graceful123x" })).passwordError).toBe(
      "Leave your name and email out of your password."
    );
    expect(authFieldErrors(form({ ...create, password: "Riverboat42x" })).passwordError).toBeNull();
  });

  it("suggests a likely email domain only when the address is valid", () => {
    expect(authFieldErrors(form({ email: "ada@gmial.com" })).suggestion).toBe("ada@gmail.com");
    expect(authFieldErrors(form({ email: "ada@@gmail.com", tried: true })).suggestion).toBeNull();
    expect(authFieldErrors(form({ step: "password", email: "ada@gmial.com" })).suggestion).toBeNull();
  });

  it("blocks account creation on any name or password problem", () => {
    expect(createBlocked("A", "a@b.co", "Riverboat42x")).toBe(true);
    expect(createBlocked("Grace", "a@b.co", "Password123")).toBe(true);
    expect(createBlocked("Grace", "a@b.co", "Riverboat42x")).toBe(false);
  });
});

describe("small helpers", () => {
  it("keeps only six digits of a typed code", () => {
    expect(codeDigits("12 34-5678")).toBe("123456");
    expect(codeDigits("abc")).toBe("");
  });

  it("slides only when crossing between sign-up and the other intents", () => {
    expect(slidesBetween("sign-in", "sign-up")).toBe(true);
    expect(slidesBetween("sign-up", "sign-in")).toBe(true);
    expect(slidesBetween("sign-in", "code")).toBe(false);
    expect(slidesBetween("sign-up")).toBe(false);
    expect(sideFor("sign-up")).toBe("right");
    expect(sideFor("code")).toBe("left");
  });
});
