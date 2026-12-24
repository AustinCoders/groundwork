import { describe, expect, it } from "vitest";
import {
  ACCOUNT_SECTIONS,
  canRemoveMethod,
  emailChangeProblem,
  emailChangeSentText,
  exportFileName,
  firstName,
  groupSecret,
  levelPercent,
  methodRows,
  methodStatus,
  mostVisibleSection,
  nextLevelText,
  passwordChecklist,
  passwordSavedText,
  signInMethodsText,
  sinceLabel,
  when,
} from "@/lib/account/accountPage";
import { ACTION_FALLBACK_ERROR, asyncActionReducer, type AsyncActionState } from "@/lib/account/asyncAction";
import { FORM_IDLE, formStatusReducer, resultMessage } from "@/lib/account/formStatus";

describe("account sections", () => {
  it("keeps the URL hashes the page links to", () => {
    expect(ACCOUNT_SECTIONS.map((s) => s.id)).toEqual([
      "account-profile",
      "account-plan",
      "account-look",
      "account-sign-in",
      "account-two-step",
      "account-security",
      "account-emails",
      "account-notifications",
      "account-sync",
      "account-session",
      "account-delete",
    ]);
  });

  it("picks the most visible section, earlier ones winning a tie", () => {
    expect(mostVisibleSection(new Map())).toBeNull();
    expect(mostVisibleSection(new Map([["account-sync", 0]]))).toBeNull();
    const seen = new Map([
      ["account-plan", 0.5],
      ["account-look", 0.5],
      ["account-sync", 0.2],
    ]);
    expect(mostVisibleSection(seen)).toBe("account-plan");
    seen.set("account-delete", 0.9);
    expect(mostVisibleSection(seen)).toBe("account-delete");
  });
});

describe("sync labels", () => {
  const now = Date.parse("2026-12-20T10:00:00Z");

  it("describes how long ago the last sync was", () => {
    expect(sinceLabel(null, now)).toBe("not synced yet");
    expect(sinceLabel(now - 20_000, now)).toBe("synced just now");
    expect(sinceLabel(now - 5 * 60_000, now)).toBe("synced 5 min ago");
    expect(sinceLabel(now - 3 * 3_600_000, now)).toBe(`synced ${when(now - 3 * 3_600_000)}`);
    expect(when(null)).toBe("not yet");
  });
});

describe("member card text", () => {
  it("greets by the first word of the name", () => {
    expect(firstName("Ada Lovelace")).toBe("Ada");
    expect(firstName(" Ada")).toBe(" Ada");
  });

  it("names the sign-in methods, falling back to Email", () => {
    expect(signInMethodsText(["email", "github", "apple"])).toBe("Email and password, GitHub, apple");
    expect(signInMethodsText([])).toBe("Email");
  });

  it("measures progress to the next level", () => {
    expect(levelPercent(null)).toBe(0);
    expect(levelPercent({ level: 2, xpIntoLevel: 30, xpForNextLevel: 0 })).toBe(0);
    expect(levelPercent({ level: 2, xpIntoLevel: 1, xpForNextLevel: 3 })).toBe(33);
    expect(nextLevelText({ level: 2, xpIntoLevel: 30, xpForNextLevel: 100 })).toBe("70 XP to level 3");
    expect(nextLevelText(null)).toBe("Read a chapter to start");
  });

  it("dates the export file", () => {
    expect(exportFileName(new Date("2026-12-20T23:00:00Z"))).toBe("groundwork-data-2026-12-20.json");
  });
});

describe("sign-in methods", () => {
  const rows = methodRows(["google", "github"]);

  it("always lists email first", () => {
    expect(rows).toEqual([
      { id: "email", name: "Email and password" },
      { id: "google", name: "Google" },
      { id: "github", name: "GitHub" },
    ]);
  });

  it("describes each method's state", () => {
    expect(methodStatus(rows[0], null)).toBe("Checking…");
    expect(methodStatus(rows[0], [])).toBe("No password yet. Set one below to sign in with your email.");
    expect(methodStatus(rows[1], [])).toBe("Not connected");
    expect(methodStatus(rows[1], [{ provider: "google", email: "a@b.co" }])).toBe("Connected as a@b.co");
    expect(methodStatus(rows[2], [{ provider: "github", email: null }])).toBe("Connected");
  });

  it("never offers to remove email or the last remaining method", () => {
    const both = [
      { provider: "email", email: "a@b.co" },
      { provider: "google", email: null },
    ];
    expect(canRemoveMethod(rows[1], both)).toBe(true);
    expect(canRemoveMethod(rows[0], both)).toBe(false);
    expect(canRemoveMethod(rows[1], [{ provider: "google", email: null }])).toBe(false);
    expect(canRemoveMethod(rows[2], both)).toBe(false);
  });
});

describe("credential forms", () => {
  it("rejects an invalid or unchanged new email", () => {
    expect(emailChangeProblem("", "ada@example.com")).toBe("Enter your email address.");
    expect(emailChangeProblem(" ADA@example.com ", "ada@example.com")).toBe("That is already your email.");
    expect(emailChangeProblem("ada.new@example.com", "ada@example.com")).toBeNull();
    expect(emailChangeSentText("ada@example.com", " new@example.com ")).toBe(
      "We sent a link to ada@example.com and to new@example.com. Open both and the change is done."
    );
  });

  it("renders the password checklist and saved message", () => {
    expect(passwordChecklist("abc")).toBe(
      "○ At least 10 characters   ● A small letter   ○ A capital letter   ○ A number"
    );
    expect(passwordSavedText(true)).toBe("Password set. You can now sign in with your email too.");
    expect(passwordSavedText(false)).toBe("Password changed.");
  });

  it("groups an authenticator secret in fours", () => {
    expect(groupSecret("1234567890123456")).toBe("1234 5678 9012 3456");
    expect(groupSecret("ABCDEF")).toBe("ABCD EF");
  });
});

describe("asyncActionReducer", () => {
  const idle: AsyncActionState<string> = { pending: null, error: null };

  it("clears the error when an action starts and sets it when it fails", () => {
    const failed = { pending: null, error: "old" };
    const started = asyncActionReducer(failed, { type: "start", label: "submit" });
    expect(started).toEqual({ pending: "submit", error: null });
    expect(asyncActionReducer(started, { type: "finish", outcome: { ok: false, error: "No." } })).toEqual({
      pending: null,
      error: "No.",
    });
    expect(asyncActionReducer(started, { type: "finish", outcome: { ok: false } }).error).toBe(ACTION_FALLBACK_ERROR);
  });

  it("keeps an error set while the action ran when it succeeds", () => {
    const running = { pending: "submit", error: "typed meanwhile" };
    expect(asyncActionReducer(running, { type: "finish", outcome: { ok: true } })).toEqual({
      pending: null,
      error: "typed meanwhile",
    });
  });

  it("sets the label or the error alone, without a new object when unchanged", () => {
    expect(asyncActionReducer(idle, { type: "pending", label: null })).toBe(idle);
    expect(asyncActionReducer(idle, { type: "error", error: null })).toBe(idle);
    expect(asyncActionReducer({ pending: null, error: "x" }, { type: "pending", label: "submit" })).toEqual({
      pending: "submit",
      error: "x",
    });
  });
});

describe("formStatusReducer", () => {
  it("tracks a save from try to result", () => {
    const tried = formStatusReducer(FORM_IDLE, { type: "try" });
    expect(tried).toEqual({ tried: true, busy: false, message: null });
    const busy = formStatusReducer(tried, { type: "start" });
    expect(busy.busy).toBe(true);
    const done = formStatusReducer(busy, { type: "finish", message: { ok: true, text: "Saved." } });
    expect(done).toEqual({ tried: true, busy: false, message: { ok: true, text: "Saved." } });
    expect(formStatusReducer(done, { type: "finish", message: done.message!, resetTried: true }).tried).toBe(false);
  });

  it("clears the message on edit and leaves an idle state alone", () => {
    const shown = { tried: false, busy: false, message: { ok: false, text: "No." } };
    expect(formStatusReducer(shown, { type: "clear" }).message).toBeNull();
    expect(formStatusReducer(FORM_IDLE, { type: "clear" })).toBe(FORM_IDLE);
    expect(formStatusReducer(tried(), { type: "try" })).toEqual(tried());
  });

  it("turns a result into a message", () => {
    expect(resultMessage({ ok: true }, "Saved.")).toEqual({ ok: true, text: "Saved." });
    expect(resultMessage({ ok: false, error: "Nope." }, "Saved.")).toEqual({ ok: false, text: "Nope." });
  });
});

function tried() {
  return { ...FORM_IDLE, tried: true };
}
