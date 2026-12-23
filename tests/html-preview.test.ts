import { describe, expect, it } from "vitest";
import { htmlPreviewDocument } from "@/lib/htmlPreview";

describe("the HTML try-block preview", () => {
  it("wraps a fragment in a standards-mode document with the console bridge", () => {
    const doc = htmlPreviewDocument("<p>Hello</p>");
    expect(doc.startsWith("<!doctype html>")).toBe(true);
    expect(doc).toContain("<body><p>Hello</p></body>");
    expect(doc).toContain("parent.postMessage");
  });

  it("keeps a full document's doctype first so quirks-mode demos stay honest", () => {
    const withHead = htmlPreviewDocument(
      '<!DOCTYPE html>\n<html lang="en"><head><title>x</title></head><body></body></html>'
    );
    expect(withHead.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(withHead.indexOf("parent.postMessage")).toBeGreaterThan(withHead.indexOf("<head>"));

    const noHead = htmlPreviewDocument("<!doctype html><p>no head</p>");
    expect(noHead.startsWith("<!doctype html>")).toBe(true);

    const noDoctype = htmlPreviewDocument("<html><body><p>quirks</p></body></html>");
    expect(noDoctype.startsWith("<html>")).toBe(true);
  });

  it("stops form submissions from leaving the preview", () => {
    expect(htmlPreviewDocument("<form></form>")).toContain("preventDefault");
  });

  it("keeps in-page fragment links inside the preview", () => {
    expect(htmlPreviewDocument('<a href="#main">Skip</a>')).toContain("location.hash");
  });
});
