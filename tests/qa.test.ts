import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Markdown, parseBlocks } from "@/lib/qa/Markdown";
import { parseTags, plainText, questionHref, readList, readThread, slugify } from "@/lib/qa/model";

const html = (source: string) => renderToStaticMarkup(Markdown({ source }));

describe("Q&A markdown", () => {
  it("renders code blocks, lists, quotes and inline marks", () => {
    const out = html("Hi **there** and `x`\n\n```js\nconst a = 1 < 2;\n```\n\n- one\n- two\n\n> quoted");
    expect(out).toContain("<strong>there</strong>");
    expect(out).toContain("<code>x</code>");
    expect(out).toContain('<pre data-lang="js"><code>const a = 1 &lt; 2;</code></pre>');
    expect(out).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(out).toContain("<blockquote>quoted</blockquote>");
  });

  it("never lets HTML or unsafe links through", () => {
    const out = html("<img src=x onerror=alert(1)> [click](javascript:alert(1)) <script>bad()</script>");
    expect(out).not.toContain("<img");
    expect(out).not.toContain("<script");
    expect(out).not.toContain('href="javascript');
    expect(out).toContain("&lt;img");
  });

  it("links safe URLs with nofollow", () => {
    const out = html("See https://react.dev/learn. Or [docs](https://nodejs.org/api).");
    expect(out).toContain('href="https://react.dev/learn" target="_blank" rel="nofollow ugc noopener noreferrer"');
    expect(out).toContain(">docs</a>");
    expect(out).toContain("learn</a>.");
  });

  it("keeps an unclosed code fence as code", () => {
    expect(parseBlocks("```\nlet x\n")).toEqual([{ kind: "code", lang: "", text: "let x\n" }]);
  });
});

describe("Q&A model", () => {
  it("cleans tags, slugs and plain text", () => {
    expect(parseTags("React, react  System-Design c# BAD!tag a b c d")).toEqual([
      "react",
      "system-design",
      "c#",
      "a",
      "b",
    ]);
    expect(slugify("Why does useEffect run twice?!")).toBe("why-does-useeffect-run-twice");
    expect(questionHref(12, "Hello World")).toBe("/questions/12/hello-world");
    expect(plainText("Try `let`\n```js\nx\n```\n**bold** [a](https://x.dev)", 100)).toBe("Try let bold a");
  });

  it("reads lists and threads defensively", () => {
    const list = readList({
      items: [
        {
          id: 1,
          title: "A real question title",
          at: "2026-12-01T00:00:00Z",
          tags: ["react", "BAD"],
          answers: 2,
          accepted: true,
        },
        { id: -1, title: "x", at: "2026-12-01T00:00:00Z" },
      ],
      more: true,
      total: 2,
    });
    expect(list.items).toHaveLength(1);
    expect(list.items[0].tags).toEqual(["react"]);
    const thread = readThread({
      status: "ok",
      question: {
        id: 1,
        title: "A real question title",
        body: "Body text",
        at: "2026-12-01T00:00:00Z",
        vote: 1,
        accepted: 9,
      },
      answers: [{ id: 9, body: "Answer", at: "2026-12-01T00:00:00Z", accepted: true, vote: 5 }],
    });
    expect(thread?.question.vote).toBe(1);
    expect(thread?.answers[0]).toMatchObject({ accepted: true, vote: 0 });
    expect(readThread({ status: "not_found" })).toBeNull();
  });
});
