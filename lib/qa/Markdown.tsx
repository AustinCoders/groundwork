import type { ReactNode } from "react";

type Block =
  | { kind: "code"; lang: string; text: string }
  | { kind: "quote"; lines: string[] }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "heading"; text: string }
  | { kind: "para"; lines: string[] };

const FENCE = /^\s*```\s*([a-z0-9+#.-]{0,20})\s*$/i;
const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBER = /^\s*\d{1,3}[.)]\s+(.*)$/;
const QUOTE = /^\s*>\s?(.*)$/;
const HEADING = /^\s*#{1,4}\s+(.*)$/;

export function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const lineText = lines[i];
    const fence = FENCE.exec(lineText);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) body.push(lines[i++]);
      i++;
      blocks.push({ kind: "code", lang: fence[1].toLowerCase(), text: body.join("\n") });
      continue;
    }
    if (!lineText.trim()) {
      i++;
      continue;
    }
    if (QUOTE.test(lineText)) {
      const quote: string[] = [];
      while (i < lines.length && QUOTE.test(lines[i])) quote.push(QUOTE.exec(lines[i++])?.[1] ?? "");
      blocks.push({ kind: "quote", lines: quote });
      continue;
    }
    if (BULLET.test(lineText) || NUMBER.test(lineText)) {
      const ordered = NUMBER.test(lineText) && !BULLET.test(lineText);
      const pattern = ordered ? NUMBER : BULLET;
      const items: string[] = [];
      while (i < lines.length && pattern.test(lines[i])) items.push(pattern.exec(lines[i++])?.[1] ?? "");
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    const heading = HEADING.exec(lineText);
    if (heading) {
      blocks.push({ kind: "heading", text: heading[1] });
      i++;
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !FENCE.test(lines[i]) &&
      !QUOTE.test(lines[i]) &&
      !BULLET.test(lines[i]) &&
      !NUMBER.test(lines[i]) &&
      !HEADING.test(lines[i])
    ) {
      para.push(lines[i++]);
    }
    blocks.push({ kind: "para", lines: para });
  }
  return blocks;
}

const INLINE =
  /`([^`\n]{1,300})`|\*\*([^*\n]{1,300})\*\*|\[([^\]\n]{1,200})\]\((https?:\/\/[^\s)]{1,500})\)|(https?:\/\/[^\s<>"')\]]{2,500})|(?<![\w*])\*([^*\n]{1,300})\*(?![\w*])|(?<![\w_])_([^_\n]{1,300})_(?![\w_])/g;

function safeUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(INLINE)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const key = `${keyBase}-${n++}`;
    if (m[1] !== undefined) out.push(<code key={key}>{m[1]}</code>);
    else if (m[2] !== undefined) out.push(<strong key={key}>{inline(m[2], key)}</strong>);
    else if (m[3] !== undefined) {
      const url = safeUrl(m[4]);
      out.push(
        url ? (
          <a key={key} href={url} target="_blank" rel="nofollow ugc noopener noreferrer">
            {m[3]}
          </a>
        ) : (
          m[0]
        )
      );
    } else if (m[5] !== undefined) {
      const trimmed = m[5].replace(/[.,!?;:]+$/, "");
      const url = safeUrl(trimmed);
      out.push(
        url ? (
          <a key={key} href={url} target="_blank" rel="nofollow ugc noopener noreferrer">
            {trimmed}
          </a>
        ) : (
          trimmed
        )
      );
      if (trimmed.length < m[5].length) out.push(m[5].slice(trimmed.length));
    } else if (m[6] !== undefined) out.push(<em key={key}>{m[6]}</em>);
    else if (m[7] !== undefined) out.push(<em key={key}>{m[7]}</em>);
    last = start + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function withBreaks(lines: string[], keyBase: string): ReactNode[] {
  return lines.flatMap((l, i) =>
    i === 0 ? inline(l, `${keyBase}-${i}`) : [<br key={`${keyBase}-br${i}`} />, ...inline(l, `${keyBase}-${i}`)]
  );
}

export function Markdown({ source, className }: { source: string; className?: string }) {
  const blocks = parseBlocks(source);
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        const key = `b${i}`;
        switch (b.kind) {
          case "code":
            return (
              <pre key={key} data-lang={b.lang || undefined}>
                <code>{b.text}</code>
              </pre>
            );
          case "quote":
            return <blockquote key={key}>{withBreaks(b.lines, key)}</blockquote>;
          case "list": {
            const items = b.items.map((item, j) => <li key={`${key}-${j}`}>{inline(item, `${key}-${j}`)}</li>);
            return b.ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>;
          }
          case "heading":
            return <h3 key={key}>{inline(b.text, key)}</h3>;
          default:
            return <p key={key}>{withBreaks(b.lines, key)}</p>;
        }
      })}
    </div>
  );
}
