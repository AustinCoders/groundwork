"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AvatarArt } from "@/components/account/AvatarArt";
import { SignInGate } from "@/components/account/SignInGate";
import { ConfirmDialog, ReportDialog } from "@/components/Modal";
import { avatarStyle } from "@/lib/account/avatar";
import {
  chatImageLinks,
  deleteMessage,
  loadChats,
  loadMessages,
  markChatRead,
  mergeMessages,
  muteChat,
  openDirectChat,
  openGroupChat,
  removeChatImage,
  reportMessage,
  sameDay,
  watchMessages,
  type ChatFace,
  type ChatInfo,
  type ChatMessage,
  type ChatSummary,
} from "@/lib/account/chat";
import { socialChanged, useSocialRefresh } from "@/lib/account/live";
import { loadOverview, type NetworkFace } from "@/lib/account/network";
import { loadGroups } from "@/lib/account/social";
import { isAvatarArt } from "@/lib/account/profileExtras";
import { useAccount } from "@/lib/account/session";
import { useClientValue } from "@/lib/hooks";
import people from "@/app/people/people.module.css";
import type { MentionCandidate } from "@/lib/chatText";
import { Composer } from "./Composer";
import { MessageBody, ReplyQuote } from "./MessageBody";
import styles from "./messages.module.css";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const NAME = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

const REASONS = [
  { id: "spam", label: "Spam or advertising" },
  { id: "harassment", label: "Harassment or bullying" },
  { id: "inappropriate", label: "Rude or inappropriate" },
  { id: "other", label: "Something else" },
] as const;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "")).toUpperCase() || "?";
}

function Face({ face, small }: { face: Pick<ChatFace, "name" | "color" | "art">; small?: boolean }) {
  return (
    <span
      className={small ? styles.faceSmall : styles.face}
      style={avatarStyle(face.color) as CSSProperties | undefined}
      aria-hidden="true"
    >
      {isAvatarArt(face.art) ? <AvatarArt art={face.art} /> : initials(face.name)}
    </span>
  );
}

function GroupMark({ name }: { name: string }) {
  return (
    <span className={`${styles.face} ${styles.groupFace}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

function nowMinute(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function shortTime(iso: string, now: number): string {
  if (!now) return "";
  const d = new Date(iso);
  if (sameDay(iso, new Date(now).toISOString()))
    return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const days = Math.round((now - d.getTime()) / 86_400_000);
  if (days < 7) return d.toLocaleDateString("en-GB", { weekday: "short" });
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function dayLabel(iso: string, now: number): string {
  const d = new Date(iso);
  if (now && sameDay(iso, new Date(now).toISOString())) return "Today";
  if (now && sameDay(iso, new Date(now - 86_400_000).toISOString())) return "Yesterday";
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

function chatTitle(c: ChatSummary): string {
  return c.kind === "direct" ? c.other.name : c.group.name;
}

function readTarget(): { chat?: string; to?: string; group?: string } {
  const q = new URLSearchParams(window.location.search);
  const c = q.get("c") ?? "";
  const to = (q.get("to") ?? "").toLowerCase();
  const group = q.get("group") ?? "";
  return {
    chat: UUID.test(c) ? c : undefined,
    to: NAME.test(to) ? to : undefined,
    group: UUID.test(group) ? group : undefined,
  };
}

function writeChat(id: string | null) {
  const url = id ? `/messages?c=${id}` : "/messages";
  window.history.replaceState(window.history.state, "", url);
}

export function MessagesView() {
  return (
    <SignInGate feature="people">
      <Messages />
    </SignInGate>
  );
}

function Messages() {
  const account = useAccount();
  const userId = account.status === "in" ? (account.user?.id ?? "") : "";
  const now = useClientValue(nowMinute, 0);
  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [problem, setProblem] = useState<{ text: string; code?: string } | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [filter, setFilter] = useState("");
  const [picking, setPicking] = useState(false);

  const refreshList = useCallback(async () => {
    const result = await loadChats();
    if (result.ok) {
      setChats(result.value);
      setProblem(null);
    } else setProblem({ text: result.error, code: result.code });
  }, []);

  const openTarget = useCallback(async (target: { to?: string; group?: string }) => {
    setOpening(true);
    const result = target.to ? await openDirectChat(target.to) : await openGroupChat(target.group ?? "");
    setOpening(false);
    if (result.ok && result.value.id) {
      setActive(result.value.id);
      writeChat(result.value.id);
      void loadChats().then((r) => r.ok && setChats(r.value));
      return;
    }
    setProblem({
      text:
        result.ok && result.value.status === "not_connected"
          ? "You can only message people you are connected with."
          : result.ok
            ? "That conversation is not available."
            : result.error,
    });
  }, []);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    const target = readTarget();
    void loadChats().then((result) => {
      if (!live) return;
      if (result.ok) setChats(result.value);
      else setProblem({ text: result.error, code: result.code });
      if (target.chat) setActive(target.chat);
      else if (target.to || target.group) void openTarget(target);
    });
    return () => {
      live = false;
    };
  }, [userId, openTarget]);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    let stop: (() => void) | null = null;
    void watchMessages(null, () => void refreshList()).then((off) => {
      if (live) stop = off;
      else off();
    });
    return () => {
      live = false;
      stop?.();
    };
  }, [userId, refreshList]);
  useSocialRefresh(refreshList, Boolean(userId));

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return (chats ?? []).filter((c) => !q || chatTitle(c).toLowerCase().includes(q));
  }, [chats, filter]);

  function pick(c: ChatSummary) {
    if (c.id) {
      setActive(c.id);
      writeChat(c.id);
    } else if (c.kind === "group") void openTarget({ group: c.group.id });
  }

  if (problem?.code === "not_member" || (chats === null && problem)) {
    return (
      <div className={styles.page}>
        <section className={people.card}>
          <h1 className={people.title}>Messages</h1>
          <p className={people.hint}>
            {problem?.code === "not_member" ? "Join People first to message your connections." : problem?.text}
          </p>
          <div className={people.row}>
            <Link href="/people" className={people.btnPrimary} prefetch={false}>
              Go to People
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.shell} data-open={active ? "chat" : "list"}>
        <aside className={styles.listPane} aria-label="Conversations">
          <div className={styles.listHead}>
            <h1 className={styles.heading}>Messages</h1>
            <button type="button" className={people.btnPrimary} onClick={() => setPicking(true)}>
              New
            </button>
          </div>
          <label className={styles.searchWrap}>
            <span className="visually-hidden">Search conversations</span>
            <input
              className={people.input}
              type="search"
              placeholder="Search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </label>
          {problem && <p className={people.error}>{problem.text}</p>}
          {chats === null ? (
            <div className={people.wait} aria-busy="true" aria-label="Loading conversations" />
          ) : shown.length === 0 ? (
            <p className={styles.emptyList}>
              {chats.length === 0
                ? "No conversations yet. Message a connection or open your group's chat."
                : "Nothing matches that search."}
            </p>
          ) : (
            <ul className={styles.list}>
              {shown.map((c) => {
                const key = c.kind === "direct" ? c.id : `g:${c.group.id}`;
                const selected = c.id !== null && c.id === active;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      className={styles.row}
                      aria-current={selected || undefined}
                      onClick={() => pick(c)}
                    >
                      {c.kind === "direct" ? <Face face={c.other} /> : <GroupMark name={c.group.name} />}
                      <span className={styles.rowText}>
                        <span className={styles.rowTop}>
                          <span className={styles.rowName}>{chatTitle(c)}</span>
                          {c.last && <span className={styles.rowTime}>{shortTime(c.last.at, now)}</span>}
                        </span>
                        <span className={styles.rowLast} data-unread={c.unread > 0 || undefined}>
                          {c.last
                            ? c.last.deleted
                              ? "Message deleted"
                              : `${c.last.mine ? "You: " : c.kind === "group" ? `${c.last.who}: ` : ""}${c.last.body}`
                            : c.kind === "group"
                              ? `Group chat · ${c.count} members`
                              : "Say hello"}
                        </span>
                      </span>
                      {c.unread > 0 && (
                        <span className={styles.unread} aria-label={`${c.unread} unread`}>
                          {c.unread > 99 ? "99+" : c.unread}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        <section className={styles.chatPane} aria-label="Conversation">
          {active ? (
            <Conversation
              key={active}
              chatId={active}
              now={now}
              me={account.profile?.username ?? null}
              onBack={() => {
                setActive(null);
                writeChat(null);
              }}
              onActivity={() => void refreshList()}
            />
          ) : (
            <div className={styles.placeholder}>
              {opening ? (
                <div className={people.wait} aria-busy="true" aria-label="Opening conversation" />
              ) : (
                <>
                  <p className={styles.placeholderMark} aria-hidden="true">
                    💬
                  </p>
                  <p>Pick a conversation, or start a new one with a connection.</p>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      {picking && (
        <PickPerson
          onPick={(name) => {
            setPicking(false);
            void openTarget({ to: name });
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}

function PickPerson({ onPick, onClose }: { onPick: (name: string) => void; onClose: () => void }) {
  const [list, setList] = useState<NetworkFace[] | null>(null);
  const [q, setQ] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    let live = true;
    void loadOverview().then((r) => {
      if (live) setList(r.ok ? r.value.connections : []);
    });
    return () => {
      live = false;
    };
  }, []);
  const shown = (list ?? []).filter(
    (f) => !q.trim() || `${f.name} ${f.username}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  return (
    <dialog
      ref={dialog}
      className={styles.picker}
      aria-labelledby="pick-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className={styles.pickerBody}>
        <h2 id="pick-title" className={people.title}>
          New message
        </h2>
        <input
          className={people.input}
          type="search"
          placeholder="Search your connections"
          aria-label="Search your connections"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
        />
        {list === null ? (
          <div className={people.wait} aria-busy="true" aria-label="Loading connections" />
        ) : shown.length === 0 ? (
          <p className={people.empty}>
            {list.length === 0 ? "Connect with someone on People first." : "Nobody matches that."}
          </p>
        ) : (
          <ul className={styles.list}>
            {shown.slice(0, 50).map((f) => (
              <li key={f.username}>
                <button type="button" className={styles.row} onClick={() => onPick(f.username)}>
                  <Face face={f} />
                  <span className={styles.rowText}>
                    <span className={styles.rowName}>{f.name}</span>
                    <span className={styles.rowLast}>@{f.username}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className={people.row}>
          <button type="button" className={people.btn} onClick={() => dialog.current?.close()}>
            Cancel
          </button>
        </div>
      </div>
    </dialog>
  );
}

function Conversation({
  chatId,
  now,
  me,
  onBack,
  onActivity,
}: {
  chatId: string;
  now: number;
  me: string | null;
  onBack: () => void;
  onActivity: () => void;
}) {
  const [info, setInfo] = useState<ChatInfo | null>(null);
  const [items, setItems] = useState<ChatMessage[]>([]);
  const [state, setState] = useState<"loading" | "ok" | "gone">("loading");
  const [more, setMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [links, setLinks] = useState<Map<string, string>>(() => new Map());
  const [members, setMembers] = useState<MentionCandidate[]>([]);
  const [flash, setFlash] = useState<number | null>(null);
  const [muting, setMuting] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ChatMessage | null>(null);
  const [reporting, setReporting] = useState<ChatMessage | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const lastRead = useRef(0);

  const markRead = useCallback(
    (list: ChatMessage[]) => {
      const top = list[list.length - 1]?.id ?? 0;
      if (!top || top <= lastRead.current || document.visibilityState !== "visible") return;
      lastRead.current = top;
      void markChatRead(chatId, top).then(() => {
        window.dispatchEvent(new Event("gw:chat-read"));
        onActivity();
      });
    },
    [chatId, onActivity]
  );

  const latest = useCallback(async () => {
    const result = await loadMessages(chatId, null);
    if (!result.ok) return;
    const page = result.value.page;
    if (!page) {
      setState("gone");
      return;
    }
    setInfo(page.chat);
    setItems((cur) => {
      const next = mergeMessages(cur, page.items);
      markRead(next);
      return next;
    });
  }, [chatId, markRead]);

  useEffect(() => {
    let live = true;
    void loadMessages(chatId, null).then((result) => {
      if (!live) return;
      const page = result.ok ? result.value.page : null;
      if (!page) {
        setState("gone");
        return;
      }
      setInfo(page.chat);
      setItems(page.items);
      setMore(page.items.length >= 50);
      setState("ok");
      markRead(page.items);
    });
    let stop: (() => void) | null = null;
    void watchMessages(chatId, () => void latest()).then((off) => {
      if (live) stop = off;
      else off();
    });
    return () => {
      live = false;
      stop?.();
    };
  }, [chatId, latest, markRead]);
  useSocialRefresh(latest);

  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [items]);

  async function older() {
    const first = items[0]?.id;
    if (!first) return;
    setLoadingOlder(true);
    const el = scroller.current;
    const before = el ? el.scrollHeight - el.scrollTop : 0;
    const result = await loadMessages(chatId, first);
    setLoadingOlder(false);
    const page = result.ok ? result.value.page : null;
    if (!page) return;
    stick.current = false;
    setMore(page.items.length >= 50);
    setItems((cur) => mergeMessages(cur, page.items));
    requestAnimationFrame(() => {
      if (el) el.scrollTop = el.scrollHeight - before;
    });
  }

  const groupId = info?.kind === "group" ? (info.group?.id ?? null) : null;

  useEffect(() => {
    if (!groupId) return;
    let live = true;
    void loadGroups().then((result) => {
      if (!live || !result.ok) return;
      const group = result.value.find((g) => g.id === groupId);
      setMembers((group?.members ?? []).map((m) => ({ username: m.username, name: m.name })));
    });
    return () => {
      live = false;
    };
  }, [groupId]);

  const imageRefs = useMemo(
    () => items.filter((m) => m.kind === "image" && m.ref && !m.deleted).map((m) => m.ref as string),
    [items]
  );

  useEffect(() => {
    const missing = imageRefs.filter((ref) => !links.has(ref));
    if (missing.length === 0) return;
    let live = true;
    void chatImageLinks(chatId, missing).then((found) => {
      if (!live || found.size === 0) return;
      setLinks((cur) => {
        const next = new Map(cur);
        for (const [ref, url] of found) next.set(ref, url);
        return next;
      });
    });
    return () => {
      live = false;
    };
  }, [chatId, imageRefs, links]);

  function jumpTo(id: number) {
    const el = document.getElementById(`message-${id}`);
    if (!el) {
      setNote({ ok: false, text: "That message is further up. Load older messages to see it." });
      return;
    }
    stick.current = false;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    setFlash(id);
    window.setTimeout(() => setFlash((cur) => (cur === id ? null : cur)), 1600);
  }

  async function toggleMute() {
    if (!info || muting) return;
    setMuting(true);
    const result = await muteChat(chatId, !info.muted);
    setMuting(false);
    if (result.ok && result.value.status === "ok") {
      setInfo({ ...info, muted: result.value.muted });
      setNote({
        ok: true,
        text: result.value.muted
          ? "Muted. You won't get alerts for this chat, except when someone mentions or replies to you."
          : "Alerts are on again for this chat.",
      });
    } else setNote({ ok: false, text: result.ok ? "That did not change. Try again." : result.error });
  }

  async function removeMessage(m: ChatMessage) {
    if (m.kind === "image" && m.ref) await removeChatImage(chatId, m.ref);
    await deleteMessage(m.id);
    if (replyTo?.id === m.id) setReplyTo(null);
    await latest();
  }

  if (state === "loading") {
    return <div className={people.wait} aria-busy="true" aria-label="Loading messages" />;
  }

  if (state === "gone" || !info) {
    return (
      <div className={styles.placeholder}>
        <p>This conversation is not available. You may no longer be connected, or you left the group.</p>
        <button type="button" className={people.btn} onClick={onBack}>
          Back to messages
        </button>
      </div>
    );
  }

  const title = info.kind === "direct" ? (info.other?.name ?? "Conversation") : (info.group?.name ?? "Group");
  const lastMine = [...items].reverse().find((m) => m.mine && !m.deleted);

  return (
    <div className={styles.conversation}>
      <header className={styles.chatHead}>
        <button
          type="button"
          className={`${people.btnQuiet} ${styles.back}`}
          onClick={onBack}
          aria-label="Back to conversations"
        >
          ←
        </button>
        {info.kind === "direct" && info.other ? <Face face={info.other} /> : <GroupMark name={title} />}
        <div className={styles.chatTitle}>
          {info.kind === "direct" && info.other ? (
            <Link href={`/people/${info.other.username}`} className={people.nameLink} prefetch={false}>
              <strong>{title}</strong>
            </Link>
          ) : (
            <Link href={`/groups#group-${info.group?.id}`} className={people.nameLink} prefetch={false}>
              <strong>{title}</strong>
            </Link>
          )}
          <span className={styles.chatSub}>
            {info.kind === "direct" ? `@${info.other?.username ?? ""}` : `${info.group?.count ?? 0} members`}
          </span>
        </div>
        <div className={styles.chatActions}>
          <button
            type="button"
            className={people.btnQuiet}
            aria-pressed={info.muted}
            disabled={muting}
            onClick={() => void toggleMute()}
            title={info.muted ? "Turn alerts back on" : "Mute alerts for this chat"}
          >
            <span aria-hidden="true">{info.muted ? "🔕" : "🔔"}</span> {info.muted ? "Muted" : "Mute"}
          </button>
          {info.kind === "direct" && info.other && (
            <Link href={`/mock/peer?with=${info.other.username}`} className={people.btn} prefetch={false}>
              <span aria-hidden="true">🎙</span> Mock
            </Link>
          )}
        </div>
      </header>

      <div
        ref={scroller}
        className={styles.scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
      >
        {more && (
          <div className={styles.olderRow}>
            <button type="button" className={people.btnQuiet} disabled={loadingOlder} onClick={() => void older()}>
              {loadingOlder ? "Loading…" : "Load older messages"}
            </button>
          </div>
        )}
        {items.length === 0 && (
          <p className={styles.firstHint}>
            {info.kind === "direct"
              ? `This is the start of your chat with ${title}. Messages stay for 90 days.`
              : `This is the start of the ${title} chat. Everyone in the group can read it. Messages stay for 90 days.`}
          </p>
        )}
        <ol className={styles.messages} aria-live="polite" data-group={info.kind === "group" || undefined}>
          {items.map((m, i) => {
            const prev = items[i - 1];
            const newDay = !prev || !sameDay(prev.at, m.at);
            const sameSender = prev && !newDay && prev.mine === m.mine && prev.who?.username === m.who?.username;
            const seen = info.kind === "direct" && lastMine?.id === m.id && info.otherRead >= m.id;
            return (
              <li key={m.id} id={`message-${m.id}`} className={styles.item} data-flash={flash === m.id || undefined}>
                {newDay && <p className={styles.day}>{dayLabel(m.at, now)}</p>}
                <div className={styles.msgRow} data-mine={m.mine || undefined} data-cont={sameSender || undefined}>
                  {!m.mine && info.kind === "group" && !sameSender && m.who && (
                    <Link href={`/people/${m.who.username}`} prefetch={false} className={styles.msgFace} tabIndex={-1}>
                      <Face face={m.who} small />
                    </Link>
                  )}
                  <div className={styles.bubbleWrap}>
                    {!m.mine && info.kind === "group" && !sameSender && m.who && (
                      <span className={styles.sender}>{m.who.name}</span>
                    )}
                    {m.deleted ? (
                      <p className={`${styles.bubble} ${styles.deleted}`}>Message deleted</p>
                    ) : (
                      <div className={styles.bubble} data-photo={m.kind === "image" || undefined}>
                        {m.reply && <ReplyQuote reply={m.reply} onJump={jumpTo} />}
                        {m.kind === "image" && m.ref && (
                          <MessagePhoto
                            url={links.get(m.ref) ?? null}
                            who={m.mine ? "you" : (m.who?.name ?? "someone")}
                            onLoad={() => {
                              const el = scroller.current;
                              if (el && stick.current) el.scrollTop = el.scrollHeight;
                            }}
                          />
                        )}
                        {m.body && <MessageBody body={m.body} me={me} />}
                      </div>
                    )}
                    <span className={styles.meta}>
                      <time dateTime={m.at}>
                        {new Date(m.at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                      </time>
                      {seen && <span> · Seen</span>}
                      {!m.deleted && (
                        <button type="button" className={styles.msgAction} onClick={() => setReplyTo(m)}>
                          Reply
                        </button>
                      )}
                      {!m.deleted && (
                        <button
                          type="button"
                          className={styles.msgAction}
                          data-danger
                          onClick={() => (m.mine ? setConfirmDelete(m) : setReporting(m))}
                        >
                          {m.mine ? "Delete" : "Report"}
                        </button>
                      )}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <Composer
        chatId={chatId}
        title={title}
        me={me}
        members={members}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        onSent={async () => {
          stick.current = true;
          await latest();
          onActivity();
        }}
        onNote={setNote}
      />
      {note && (
        <p className={note.ok ? people.ok : people.error} role={note.ok ? "status" : "alert"}>
          {note.text}
        </p>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this message?"
          body="It will show as deleted for everyone in the chat."
          confirmLabel="Delete"
          danger
          onConfirm={() => {
            const m = confirmDelete;
            setConfirmDelete(null);
            void removeMessage(m);
          }}
          onClose={() => setConfirmDelete(null)}
        />
      )}
      {reporting && (
        <ReportDialog
          title={`Report a message from ${reporting.who?.name ?? "this person"}`}
          reasons={REASONS}
          onSubmit={(reason, text) => {
            const m = reporting;
            setReporting(null);
            void reportMessage(m.id, reason, text).then((r) => {
              setNote(
                r.ok && r.value === "reported"
                  ? { ok: true, text: "Thanks for telling us. We'll look into it." }
                  : { ok: false, text: r.ok ? "That could not be reported." : r.error }
              );
              socialChanged();
            });
          }}
          onClose={() => setReporting(null)}
        />
      )}
    </div>
  );
}

function MessagePhoto({ url, who, onLoad }: { url: string | null; who: string; onLoad: () => void }) {
  if (!url) return <span className={styles.photoWait} aria-busy="true" aria-label="Loading picture" />;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={styles.photo}>
      <Image src={url} alt={`Picture from ${who}`} width={640} height={480} unoptimized onLoad={onLoad} />
    </a>
  );
}
