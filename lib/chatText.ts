export type ChatInline =
  | { type: "text"; text: string }
  | { type: "code"; text: string }
  | { type: "link"; url: string }
  | { type: "mention"; username: string };

export type ChatBlock = { type: "code"; lang: string; code: string } | { type: "text"; parts: ChatInline[] };

const FENCE = /```(?:([A-Za-z0-9+#.-]{1,20})[ \t]*\n|\n?)([\s\S]*?)(?:\n?```|$)/g;
const INLINE =
  /`([^`\n]{1,300})`|\bhttps?:\/\/[^\s<>"`]{2,300}|(^|[^A-Za-z0-9_@])@([A-Za-z0-9][A-Za-z0-9-]{1,28}[A-Za-z0-9])/g;
const MENTION = /(?:^|[^A-Za-z0-9_@])@([A-Za-z0-9][A-Za-z0-9-]{1,28}[A-Za-z0-9])/g;
const TRAILING = /[.,!?)\]}'"]+$/;

export const MENTION_LIMIT = 5;

function pushText(parts: ChatInline[], text: string) {
  if (!text) return;
  const prev = parts[parts.length - 1];
  if (prev?.type === "text") prev.text += text;
  else parts.push({ type: "text", text });
}

export function inlineParts(text: string): ChatInline[] {
  const parts: ChatInline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    let at = match.index ?? 0;
    let raw = match[0];
    if (match[1] !== undefined) {
      pushText(parts, text.slice(last, at));
      parts.push({ type: "code", text: match[1] });
    } else if (match[3] !== undefined) {
      const lead = match[2] ?? "";
      pushText(parts, text.slice(last, at) + lead);
      at += lead.length;
      raw = raw.slice(lead.length);
      parts.push({ type: "mention", username: match[3].toLowerCase() });
    } else {
      const url = raw.replace(TRAILING, "");
      pushText(parts, text.slice(last, at));
      parts.push({ type: "link", url });
      raw = url;
    }
    last = at + raw.length;
  }
  pushText(parts, text.slice(last));
  return parts;
}

function trimEdgeNewlines(text: string): string {
  return text.replace(/^\n+/, "").replace(/\n+$/, "");
}

export function chatBlocks(body: string): ChatBlock[] {
  const blocks: ChatBlock[] = [];
  let last = 0;
  for (const match of body.matchAll(FENCE)) {
    const at = match.index ?? 0;
    const before = trimEdgeNewlines(body.slice(last, at));
    if (before) blocks.push({ type: "text", parts: inlineParts(before) });
    const code = match[2].replace(/\s+$/, "");
    if (code) blocks.push({ type: "code", lang: (match[1] ?? "").toLowerCase(), code });
    last = at + match[0].length;
  }
  const rest = trimEdgeNewlines(body.slice(last));
  if (rest) blocks.push({ type: "text", parts: inlineParts(rest) });
  return blocks;
}

export function mentionedNames(body: string): string[] {
  const names = new Set<string>();
  const outside = body.replace(FENCE, " ").replace(/`[^`\n]*`/g, " ");
  for (const match of outside.matchAll(MENTION)) {
    names.add(match[1].toLowerCase());
    if (names.size >= MENTION_LIMIT) break;
  }
  return [...names];
}

export interface MentionQuery {
  start: number;
  query: string;
}

export function mentionAt(draft: string, caret: number): MentionQuery | null {
  const head = draft.slice(0, caret);
  const match = /(^|[^A-Za-z0-9_@])@([A-Za-z0-9-]{0,30})$/.exec(head);
  if (!match) return null;
  return { start: caret - match[2].length - 1, query: match[2].toLowerCase() };
}

export function insertMention(draft: string, at: MentionQuery, caret: number, username: string) {
  const rest = draft.slice(caret);
  const gap = /^\s/.test(rest) ? "" : " ";
  const text = `${draft.slice(0, at.start)}@${username}${gap}${rest}`;
  return { text, caret: at.start + username.length + 2 };
}

export function wrapInFence(draft: string, start: number, end: number) {
  const chosen = draft.slice(start, end);
  const before = draft.slice(0, start);
  const lead = before && !before.endsWith("\n") ? "\n" : "";
  const open = `${lead}\`\`\`\n`;
  const text = `${before}${open}${chosen}\n\`\`\`\n${draft.slice(end)}`;
  return { text, caret: before.length + open.length + chosen.length };
}

export function previewLine(body: string, max = 90): string {
  const flat = body
    .replace(/```[A-Za-z0-9+#.-]*\n?/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

export interface MentionCandidate {
  username: string;
  name: string;
}

export function matchMembers(members: MentionCandidate[], query: string, me: string | null, limit = 6) {
  const q = query.toLowerCase();
  return members
    .filter((m) => m.username !== me)
    .filter(
      (m) =>
        !q ||
        m.username.startsWith(q) ||
        m.name
          .toLowerCase()
          .split(/\s+/)
          .some((w) => w.startsWith(q))
    )
    .slice(0, limit);
}

export function replySnippet(reply: { kind: string; body: string; deleted: boolean }): string {
  if (reply.deleted) return "Message deleted";
  if (reply.kind === "image") return reply.body ? `Photo · ${previewLine(reply.body, 70)}` : "Photo";
  return previewLine(reply.body) || "Message";
}
