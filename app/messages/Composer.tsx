"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import {
  MESSAGE_MAX,
  removeChatImage,
  sendImage,
  sendMessage,
  uploadChatImage,
  type ChatMessage,
} from "@/lib/account/chat";
import {
  insertMention,
  matchMembers,
  mentionAt,
  replySnippet,
  wrapInFence,
  type MentionCandidate,
  type MentionQuery,
} from "@/lib/chatText";
import { IMAGE_TYPES, shrinkImage } from "@/lib/imageShrink";
import people from "@/app/people/people.module.css";
import styles from "./messages.module.css";

const SEND_PROBLEM: Record<string, string> = {
  slow: "You are sending quickly. Wait a minute and try again.",
  limit: "That is a lot of messages for one day. Try again tomorrow.",
  empty: "Write something first.",
  too_long: `Keep it under ${MESSAGE_MAX} characters.`,
  bad_image: "That picture could not be sent. Try choosing it again.",
  not_found: "You can't message here any more. You may no longer be connected or in the group.",
};

interface PendingImage {
  blob: Blob;
  url: string;
}

export function Composer({
  chatId,
  title,
  me,
  members,
  replyTo,
  onCancelReply,
  onSent,
  onNote,
}: {
  chatId: string;
  title: string;
  me: string | null;
  members: MentionCandidate[];
  replyTo: ChatMessage | null;
  onCancelReply: () => void;
  onSent: () => Promise<void>;
  onNote: (note: { ok: boolean; text: string } | null) => void;
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [image, setImage] = useState<PendingImage | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [mention, setMention] = useState<MentionQuery | null>(null);
  const [choice, setChoice] = useState(0);
  const box = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const listId = useId();

  const suggestions = useMemo(
    () => (mention && members.length ? matchMembers(members, mention.query, me) : []),
    [mention, members, me]
  );
  const open = suggestions.length > 0;

  useEffect(() => {
    if (replyTo) box.current?.focus();
  }, [replyTo]);

  useEffect(() => () => void (image && URL.revokeObjectURL(image.url)), [image]);

  function placeCaret(at: number) {
    requestAnimationFrame(() => {
      const el = box.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(at, at);
    });
  }

  function track(value: string, caret: number) {
    const next = members.length ? mentionAt(value, caret) : null;
    setMention(next);
    setChoice(0);
  }

  function pickMention(candidate: MentionCandidate) {
    const el = box.current;
    if (!el || !mention) return;
    const next = insertMention(draft, mention, el.selectionStart, candidate.username);
    setDraft(next.text);
    setMention(null);
    placeCaret(next.caret);
  }

  function addCode() {
    const el = box.current;
    if (!el) return;
    const next = wrapInFence(draft, el.selectionStart, el.selectionEnd);
    if (next.text.length > MESSAGE_MAX) return;
    setDraft(next.text);
    placeCaret(next.caret);
  }

  async function takeImage(picked: File | Blob | undefined) {
    if (!picked) return;
    if (!IMAGE_TYPES.includes(picked.type as (typeof IMAGE_TYPES)[number])) {
      onNote({ ok: false, text: "Send a JPG, PNG or WebP picture." });
      return;
    }
    setPreparing(true);
    const small = await shrinkImage(picked);
    setPreparing(false);
    if (!small) {
      onNote({ ok: false, text: "That picture could not be read or made small enough. Try another one." });
      return;
    }
    onNote(null);
    setImage({ blob: small, url: URL.createObjectURL(small) });
    box.current?.focus();
  }

  function onPaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const picked = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
    if (!picked) return;
    e.preventDefault();
    void takeImage(picked);
  }

  async function send() {
    const body = draft.trim();
    if (sending || preparing || (!body && !image)) return;
    setSending(true);
    onNote(null);
    const replyId = replyTo?.id ?? null;
    let status = "";
    let error = "";
    if (image) {
      const uploaded = await uploadChatImage(chatId, image.blob);
      if (!uploaded.ok) error = uploaded.error;
      else {
        const result = await sendImage(chatId, uploaded.name, body, replyId);
        if (!result.ok) error = result.error;
        else status = result.value.status;
        if (status !== "sent") void removeChatImage(chatId, uploaded.name);
      }
    } else {
      const result = await sendMessage(chatId, body, replyId);
      if (!result.ok) error = result.error;
      else status = result.value.status;
    }
    setSending(false);
    if (error || status !== "sent") {
      onNote({ ok: false, text: error || SEND_PROBLEM[status] || "That did not send. Try again." });
      return;
    }
    setDraft("");
    setImage(null);
    setMention(null);
    onCancelReply();
    await onSent();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setChoice((c) => (c + step + suggestions.length) % suggestions.length);
        return;
      }
      if ((e.key === "Enter" || e.key === "Tab") && !e.shiftKey) {
        e.preventDefault();
        pickMention(suggestions[choice] ?? suggestions[0]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMention(null);
        return;
      }
    }
    if (e.key === "Escape" && replyTo) {
      e.preventDefault();
      onCancelReply();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    }
  }

  const canSend = !sending && !preparing && (draft.trim().length > 0 || image !== null);

  return (
    <div className={styles.composeArea}>
      {replyTo && (
        <div className={styles.replyBar}>
          <span className={styles.replyBarText}>
            <span>
              Replying to <strong>{replyTo.mine ? "yourself" : (replyTo.who?.name ?? "this message")}</strong>
            </span>
            <span className={styles.quoteText}>{replySnippet(replyTo)}</span>
          </span>
          <button type="button" className={people.btnQuiet} onClick={onCancelReply} aria-label="Cancel reply">
            ✕
          </button>
        </div>
      )}
      {image && (
        <div className={styles.pendingImage}>
          <Image src={image.url} alt="Picture to send" width={96} height={96} unoptimized />
          <span>Add a caption below, or press Send.</span>
          <button
            type="button"
            className={people.btnQuiet}
            onClick={() => setImage(null)}
            aria-label="Remove the picture"
          >
            ✕
          </button>
        </div>
      )}
      {open && (
        <ul id={listId} className={styles.mentionList} role="listbox" aria-label="People in this group">
          {suggestions.map((m, i) => (
            <li
              key={m.username}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === choice}
              className={styles.mentionOption}
              onMouseDown={(e) => {
                e.preventDefault();
                pickMention(m);
              }}
            >
              <strong>{m.name}</strong> <span>@{m.username}</span>
            </li>
          ))}
        </ul>
      )}
      <form
        className={styles.composer}
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <div className={styles.tools}>
          <button
            type="button"
            className={styles.tool}
            onClick={() => file.current?.click()}
            disabled={preparing || sending}
            aria-label="Add a picture"
            title="Add a picture"
          >
            <span aria-hidden="true">🖼</span>
          </button>
          <button
            type="button"
            className={styles.tool}
            onClick={addCode}
            aria-label="Add a code block"
            title="Add a code block"
          >
            <span aria-hidden="true">{"</>"}</span>
          </button>
          <input
            ref={file}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            className="visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              void takeImage(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
        <label className="visually-hidden" htmlFor="chat-draft">
          Message
        </label>
        <textarea
          ref={box}
          id="chat-draft"
          className={styles.draft}
          value={draft}
          rows={1}
          maxLength={MESSAGE_MAX}
          placeholder={image ? "Add a caption" : `Message ${title}`}
          aria-autocomplete={members.length ? "list" : undefined}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? `${listId}-${choice}` : undefined}
          onChange={(e) => {
            setDraft(e.target.value);
            track(e.target.value, e.target.selectionStart);
          }}
          onSelect={(e) => track(e.currentTarget.value, e.currentTarget.selectionStart)}
          onBlur={() => setMention(null)}
          onPaste={onPaste}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className={people.btnPrimary} disabled={!canSend}>
          {sending ? "Sending…" : preparing ? "Preparing…" : "Send"}
        </button>
      </form>
      {draft.length > MESSAGE_MAX - 200 && (
        <p className={styles.counter}>
          {draft.length} / {MESSAGE_MAX}
        </p>
      )}
    </div>
  );
}
