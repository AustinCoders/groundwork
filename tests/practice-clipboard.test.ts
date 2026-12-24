import { afterEach, describe, expect, it, vi } from "vitest";
import { copyText } from "@/lib/practice/clipboard";

function browser({ secure, writeText }: { secure: boolean; writeText?: (text: string) => Promise<void> }) {
  vi.stubGlobal("window", { isSecureContext: secure });
  vi.stubGlobal("navigator", writeText ? { clipboard: { writeText } } : {});
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("copyText", () => {
  it("writes the text to the clipboard and reports success", async () => {
    const writeText = vi.fn(async () => {});
    browser({ secure: true, writeText });
    await expect(copyText("console.log(1);")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("console.log(1);");
  });

  it("reports failure when the browser refuses", async () => {
    browser({ secure: true, writeText: () => Promise.reject(new Error("denied")) });
    await expect(copyText("x")).resolves.toBe(false);
  });

  it("does not try outside a secure page", async () => {
    const writeText = vi.fn(async () => {});
    browser({ secure: false, writeText });
    await expect(copyText("x")).resolves.toBe(false);
    expect(writeText).not.toHaveBeenCalled();
  });

  it("reports failure when there is no clipboard", async () => {
    browser({ secure: true });
    await expect(copyText("x")).resolves.toBe(false);
  });
});
