"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReplyPreview } from "@/lib/account/chat";
import { chatBlocks, replySnippet, type ChatInline } from "@/lib/chatText";
import { tokenize, usesHashComments, type TokenKind } from "@/lib/codeTokens";
import styles from "./messages.module.css";

const TOKEN_CLASS: Record<TokenKind, string | undefined> = {
  keyword: styles.tokKeyword,
  string: styles.tokString,
  number: styles.tokNumber,
  fn: styles.tokFn,
  comment: styles.tokComment,
};

function Inline({ part, me }: { part: ChatInline; me: string | null }) {
  if (part.type === "code") return <code className={styles.inlineCode}>{part.text}</code>;
  if (part.type === "link")
    return (
      <a href={part.url} target="_blank" rel="nofollow noopener noreferrer ugc">
        {part.url}
      </a>
    );
  if (part.type === "mention")
    return (
      <Link
        href={`/people/${part.username}`}
        prefetch={false}
        className={styles.mention}
        data-me={part.username === me || undefined}
      >
        @{part.username}
      </Link>
    );
  return <>{part.text}</>;
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHead}>
        <span>{lang || "code"}</span>
        <button
          type="button"
          className={styles.codeCopy}
          onClick={() => {
            void navigator.clipboard?.writeText(code).then(
              () => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              },
              () => setCopied(false)
            );
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className={styles.codePre} tabIndex={0}>
        <code>
          {tokenize(code, usesHashComments(lang)).map((token, key) =>
            token.kind ? (
              <span key={key} className={TOKEN_CLASS[token.kind]}>
                {token.text}
              </span>
            ) : (
              token.text
            )
          )}
        </code>
      </pre>
    </div>
  );
}

export function MessageBody({ body, me }: { body: string; me: string | null }) {
  return (
    <>
      {chatBlocks(body).map((block, i) =>
        block.type === "code" ? (
          <CodeBlock key={i} lang={block.lang} code={block.code} />
        ) : (
          <p key={i} className={styles.textBlock}>
            {block.parts.map((part, j) => (
              <Inline key={j} part={part} me={me} />
            ))}
          </p>
        )
      )}
    </>
  );
}

export function ReplyQuote({ reply, onJump }: { reply: ReplyPreview; onJump: (id: number) => void }) {
  return (
    <button type="button" className={styles.quote} onClick={() => onJump(reply.id)}>
      <span className={styles.quoteWho}>{reply.mine ? "You" : reply.who}</span>
      <span className={styles.quoteText}>{replySnippet(reply)}</span>
    </button>
  );
}
