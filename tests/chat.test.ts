import { describe, expect, it } from "vitest";
import { imageName, isImageName, readChatPage, readMessage } from "@/lib/account/chat";
import { noteHref, type Note } from "@/lib/account/social";
import {
  chatBlocks,
  inlineParts,
  insertMention,
  matchMembers,
  mentionAt,
  mentionedNames,
  previewLine,
  replySnippet,
  wrapInFence,
} from "@/lib/chatText";
import { tokenize, usesHashComments } from "@/lib/codeTokens";
import { fitSize } from "@/lib/imageShrink";

const CHAT = "11111111-2222-4333-8444-555555555555";
const AT = "2026-12-22T10:00:00.000Z";

describe("chat message text", () => {
  it("splits fenced code from the words around it", () => {
    const blocks = chatBlocks("Here is mine:\n```js\nconst x = 1;\n```\nWhat do you think?");
    expect(blocks).toEqual([
      { type: "text", parts: [{ type: "text", text: "Here is mine:" }] },
      { type: "code", lang: "js", code: "const x = 1;" },
      { type: "text", parts: [{ type: "text", text: "What do you think?" }] },
    ]);
  });

  it("treats a one-line fence as code with no language", () => {
    expect(chatBlocks("```const x = 1```")).toEqual([{ type: "code", lang: "", code: "const x = 1" }]);
  });

  it("keeps an unclosed fence as code to the end", () => {
    expect(chatBlocks("look\n```py\nprint(1)\n")).toEqual([
      { type: "text", parts: [{ type: "text", text: "look" }] },
      { type: "code", lang: "py", code: "print(1)" },
    ]);
  });

  it("finds inline code, links and mentions", () => {
    expect(inlineParts("ask @Ben about `map()` at https://example.com/a.")).toEqual([
      { type: "text", text: "ask " },
      { type: "mention", username: "ben" },
      { type: "text", text: " about " },
      { type: "code", text: "map()" },
      { type: "text", text: " at " },
      { type: "link", url: "https://example.com/a" },
      { type: "text", text: "." },
    ]);
  });

  it("does not read an email address as a mention", () => {
    expect(inlineParts("mail x@cal.io")).toEqual([{ type: "text", text: "mail x@cal.io" }]);
  });

  it("lists up to five distinct mentions outside code", () => {
    expect(mentionedNames("@ana @Ana `@cal` ```\n@dev\n``` @ben")).toEqual(["ana", "ben"]);
    expect(mentionedNames("@aa1 @bb2 @cc3 @dd4 @ee5 @ff6")).toHaveLength(5);
  });

  it("flattens a body into a short preview", () => {
    expect(previewLine("```js\nconst x = 1\n```")).toBe("const x = 1");
    expect(previewLine("a".repeat(200), 10)).toBe(`${"a".repeat(9)}…`);
  });

  it("describes what a reply points at", () => {
    expect(replySnippet({ kind: "text", body: "hello", deleted: false })).toBe("hello");
    expect(replySnippet({ kind: "image", body: "", deleted: false })).toBe("Photo");
    expect(replySnippet({ kind: "image", body: "notes", deleted: false })).toBe("Photo · notes");
    expect(replySnippet({ kind: "text", body: "x", deleted: true })).toBe("Message deleted");
  });
});

describe("writing a chat message", () => {
  it("spots the mention being typed at the caret", () => {
    expect(mentionAt("hi @be", 6)).toEqual({ start: 3, query: "be" });
    expect(mentionAt("hi @", 4)).toEqual({ start: 3, query: "" });
    expect(mentionAt("mail x@be", 9)).toBeNull();
    expect(mentionAt("hi @ben there", 13)).toBeNull();
  });

  it("puts the chosen name in place with a space after it", () => {
    const at = mentionAt("hi @be and", 6);
    expect(at).not.toBeNull();
    expect(insertMention("hi @be and", at!, 6, "ben")).toEqual({ text: "hi @ben and", caret: 8 });
    expect(insertMention("@a", { start: 0, query: "a" }, 2, "ana")).toEqual({ text: "@ana ", caret: 5 });
  });

  it("wraps the selection in a code fence on its own lines", () => {
    expect(wrapInFence("see x = 1", 4, 9)).toEqual({ text: "see \n```\nx = 1\n```\n", caret: 14 });
    expect(wrapInFence("", 0, 0)).toEqual({ text: "```\n\n```\n", caret: 4 });
  });

  it("suggests group members by username or first name, never me", () => {
    const members = [
      { username: "ana", name: "Ana Roy" },
      { username: "ben-k", name: "Ben Kumar" },
      { username: "cal", name: "Calvin Ben" },
    ];
    expect(matchMembers(members, "ben", "ana").map((m) => m.username)).toEqual(["ben-k", "cal"]);
    expect(matchMembers(members, "", "ana").map((m) => m.username)).toEqual(["ben-k", "cal"]);
  });
});

describe("code highlighting", () => {
  it("marks keywords, strings, numbers, calls and comments", () => {
    const kinds = tokenize('const s = "a"; f(2) // done')
      .filter((t) => t.kind)
      .map((t) => `${t.kind}:${t.text}`);
    expect(kinds).toEqual(["keyword:const", 'string:"a"', "fn:f", "number:2", "comment:// done"]);
  });

  it("reads # as a comment only for languages that use it", () => {
    expect(usesHashComments("python")).toBe(true);
    expect(usesHashComments("js")).toBe(false);
    expect(tokenize("# hi", true)[0]).toEqual({ text: "# hi", kind: "comment" });
    expect(tokenize("a.#b").some((t) => t.kind === "comment")).toBe(false);
  });

  it("keeps every character of the source", () => {
    const code = "for (let i = 0; i < 3; i++) {\n  console.log(`x${i}`);\n}";
    expect(
      tokenize(code)
        .map((t) => t.text)
        .join("")
    ).toBe(code);
  });
});

describe("reading chat messages", () => {
  it("reads a photo with a reply and drops an unsafe file name", () => {
    const message = readMessage({
      id: 7,
      kind: "image",
      body: "my notes",
      ref: "abcdefghij123456.webp",
      at: AT,
      mine: false,
      deleted: false,
      who: { username: "ana", name: "Ana" },
      reply: { id: 3, kind: "text", body: "send it", deleted: false, mine: true, who: "Ben" },
    });
    expect(message?.kind).toBe("image");
    expect(message?.ref).toBe("abcdefghij123456.webp");
    expect(message?.reply).toEqual({ id: 3, kind: "text", body: "send it", deleted: false, mine: true, who: "Ben" });
    expect(readMessage({ id: 8, kind: "image", body: "", ref: "../../etc.webp", at: AT })).toBeNull();
  });

  it("keeps deleted photos without a file and ignores refs on text", () => {
    expect(readMessage({ id: 9, kind: "image", body: "x", ref: null, at: AT, deleted: true })).toMatchObject({
      deleted: true,
      ref: null,
      body: "",
    });
    expect(readMessage({ id: 10, kind: "text", body: "hi", ref: "abcdefghij123456.webp", at: AT })?.ref).toBeNull();
    expect(readMessage({ id: 11, kind: "video", body: "", at: AT })).toBeNull();
  });

  it("reads whether a chat is muted", () => {
    const page = readChatPage({
      status: "ok",
      chat: { id: CHAT, kind: "group", group: { id: CHAT, name: "Graphs", count: 3 }, muted: true },
      items: [],
    });
    expect(page?.chat.muted).toBe(true);
  });

  it("names uploaded photos safely", () => {
    const name = imageName("image/webp", new Uint8Array(16).fill(200));
    expect(isImageName(name)).toBe(true);
    expect(name.endsWith(".webp")).toBe(true);
    expect(isImageName("x/../y.webp")).toBe(false);
  });

  it("scales big photos down and leaves small ones alone", () => {
    expect(fitSize(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitSize(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});

describe("chat notifications", () => {
  const note = (kind: Note["kind"]): Note => ({
    id: 1,
    kind,
    ref: CHAT,
    at: AT,
    read: false,
    open: true,
    actor: null,
  });

  it("opens the chat for mentions, replies and group messages", () => {
    for (const kind of ["chat_group", "chat_mention", "chat_reply", "message"] as const) {
      expect(noteHref(note(kind))).toBe(`/messages?c=${CHAT}`);
    }
  });
});
