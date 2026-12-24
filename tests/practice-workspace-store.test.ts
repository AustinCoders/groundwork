import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clampEditorHeight,
  DEFAULT_EDITOR_HEIGHT,
  EDITOR_HEIGHT_KEY,
  EDITOR_HEIGHT_MAX,
  EDITOR_HEIGHT_MIN,
  EDITOR_HEIGHT_STEP,
  languageKey,
  LIVE_KEY,
  readHeight,
  readText,
  savedHeight,
  savedLive,
  savedText,
  STDIN_KEY,
} from "@/lib/practice/workspaceStore";

function install(items: Record<string, string>) {
  const data = new Map(Object.entries(items));
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("workspace storage keys", () => {
  it("keeps the keys the site has always written", () => {
    expect(EDITOR_HEIGHT_KEY).toBe("jsnotes:editor-height");
    expect(LIVE_KEY).toBe("jsnotes:playground-live");
    expect(STDIN_KEY).toBe("groundwork:playground:stdin");
    expect(languageKey("ex-tdz-order")).toBe("jsnotes:lang:ex-tdz-order");
  });
});

describe("readText", () => {
  it("keeps strings, including empty ones", () => {
    expect(readText("print(1)")).toBe("print(1)");
    expect(readText("", "x")).toBe("");
  });

  it("falls back for anything that is not a string", () => {
    expect(readText(42, "javascript")).toBe("javascript");
    expect(readText(null)).toBe("");
    expect(readText({ lang: "python" }, "javascript")).toBe("javascript");
  });
});

describe("readHeight", () => {
  it("keeps a stored height inside the accepted range", () => {
    expect(readHeight(160)).toBe(160);
    expect(readHeight(612)).toBe(612);
    expect(readHeight(2000)).toBe(2000);
  });

  it("falls back to the default for broken or extreme values", () => {
    for (const bad of [159, 2001, Number.NaN, Number.POSITIVE_INFINITY, "500", null, undefined])
      expect(readHeight(bad), String(bad)).toBe(DEFAULT_EDITOR_HEIGHT);
  });
});

describe("clampEditorHeight", () => {
  it("holds a drag inside the editor's limits", () => {
    expect(clampEditorHeight(100)).toBe(EDITOR_HEIGHT_MIN);
    expect(clampEditorHeight(5000)).toBe(EDITOR_HEIGHT_MAX);
    expect(clampEditorHeight(500)).toBe(500);
  });

  it("moves by one step per arrow key and stops at the limits", () => {
    expect([EDITOR_HEIGHT_MIN, EDITOR_HEIGHT_MAX, EDITOR_HEIGHT_STEP]).toEqual([220, 900, 20]);
    expect(clampEditorHeight(430 - EDITOR_HEIGHT_STEP)).toBe(410);
    expect(clampEditorHeight(EDITOR_HEIGHT_MIN + 5 - EDITOR_HEIGHT_STEP)).toBe(EDITOR_HEIGHT_MIN);
    expect(clampEditorHeight(EDITOR_HEIGHT_MAX - 5 + EDITOR_HEIGHT_STEP)).toBe(EDITOR_HEIGHT_MAX);
  });
});

describe("saved values", () => {
  it("read JSON from local storage", () => {
    install({
      [EDITOR_HEIGHT_KEY]: "600",
      [LIVE_KEY]: "true",
      [STDIN_KEY]: JSON.stringify("5\nAda\n"),
    });
    expect(savedHeight()).toBe(600);
    expect(savedLive()).toBe(true);
    expect(savedText(STDIN_KEY)).toBe("5\nAda\n");
  });

  it("fall back when nothing or something odd is stored", () => {
    install({ [LIVE_KEY]: JSON.stringify("yes"), [EDITOR_HEIGHT_KEY]: "{" });
    expect(savedHeight()).toBe(DEFAULT_EDITOR_HEIGHT);
    expect(savedLive()).toBe(false);
    expect(savedText(languageKey("ex-two-sum"), "javascript")).toBe("javascript");
  });
});
