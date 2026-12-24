import { afterEach, describe, expect, it, vi } from "vitest";
import type { Polyglot } from "@/lib/polyglot/types";
import { loadPolyglot, polyglotUrl } from "@/lib/practice/polyglotCases";

const ready = {
  ok: true,
  signature: { name: "twoSum", params: [], returns: { k: "int" } },
  tests: [],
  skipped: 0,
} as unknown as Polyglot;

function serve(response: () => Promise<Partial<Response>>) {
  const fetch = vi.fn(response);
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("polyglotUrl", () => {
  it("points at the exercise's cases route", () => {
    expect(polyglotUrl("ex-two-sum")).toBe("/problems/ex-two-sum/cases");
  });
});

describe("loadPolyglot", () => {
  it("reads the cases as JSON", async () => {
    const fetch = serve(async () => ({ ok: true, json: async () => ready }));
    await expect(loadPolyglot("cases-read")).resolves.toEqual(ready);
    expect(fetch).toHaveBeenCalledWith("/problems/cases-read/cases");
  });

  it("asks the server once per exercise and shares the answer", async () => {
    const fetch = serve(async () => ({ ok: true, json: async () => ready }));
    const first = loadPolyglot("cases-cached");
    const second = loadPolyglot("cases-cached");
    expect(second).toBe(first);
    await loadPolyglot("cases-cached");
    expect(fetch).toHaveBeenCalledTimes(1);
    await loadPolyglot("cases-other");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("explains a failed response without throwing", async () => {
    serve(async () => ({ ok: false, json: async () => ready }));
    await expect(loadPolyglot("cases-missing")).resolves.toEqual({ ok: false, reason: "Could not load it." });
  });

  it("suggests being offline when the request itself fails", async () => {
    serve(() => Promise.reject(new TypeError("Failed to fetch")));
    await expect(loadPolyglot("cases-offline")).resolves.toEqual({
      ok: false,
      reason: "Could not load it — are you offline?",
    });
  });

  it("keeps a failed answer instead of asking again", async () => {
    const fetch = serve(async () => ({ ok: false }));
    await loadPolyglot("cases-failed-once");
    await loadPolyglot("cases-failed-once");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
