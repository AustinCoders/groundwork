import { isPlainObject } from "@/lib/storage";
import { AVATAR_COLORS, isAvatarArt } from "./profileExtras";
import { connectAccount } from "./session";
import { call } from "./social";

const NAME = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const MESSAGE_MAX = 2000;

const text = (value: unknown, max: number): string =>
  typeof value === "string" ? value.replace(/\u0000/g, "").slice(0, max) : "";

const line = (value: unknown, max: number): string =>
  text(value, max)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim();

const when = (value: unknown): string | null =>
  typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;

const status = (data: unknown): string => (isPlainObject(data) && typeof data.status === "string" ? data.status : "");

export interface ChatFace {
  username: string;
  name: string;
  color: (typeof AVATAR_COLORS)[number];
  art: string;
}

export function readChatFace(value: unknown): ChatFace | null {
  if (!isPlainObject(value) || typeof value.username !== "string" || !NAME.test(value.username)) return null;
  return {
    username: value.username,
    name: line(value.name, 60) || value.username,
    color: AVATAR_COLORS.find((c) => c === value.color) ?? "blue",
    art: isAvatarArt(value.art) ? value.art : "",
  };
}

export interface ChatLast {
  body: string;
  at: string;
  mine: boolean;
  deleted: boolean;
  who: string;
}

function readLast(value: unknown): ChatLast | null {
  if (!isPlainObject(value)) return null;
  const at = when(value.at);
  if (!at) return null;
  return {
    body: line(value.body, 160),
    at,
    mine: value.mine === true,
    deleted: value.deleted === true,
    who: line(value.who, 60),
  };
}

const count = (value: unknown, max: number): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.min(max, Math.floor(value)) : 0;

export type ChatSummary =
  | { kind: "direct"; id: string; other: ChatFace; last: ChatLast | null; unread: number }
  | {
      kind: "group";
      id: string | null;
      group: { id: string; name: string };
      count: number;
      last: ChatLast | null;
      unread: number;
    };

export function readChatList(value: unknown): ChatSummary[] {
  const items = isPlainObject(value) && Array.isArray(value.items) ? value.items : [];
  return items
    .filter(isPlainObject)
    .map((c): ChatSummary | null => {
      const unread = count(c.unread, 999);
      const last = readLast(c.last);
      if (c.kind === "direct") {
        const other = readChatFace(c.other);
        if (!other || typeof c.id !== "string" || !UUID.test(c.id)) return null;
        return { kind: "direct", id: c.id, other, last, unread };
      }
      if (c.kind === "group" && isPlainObject(c.group)) {
        const groupId = typeof c.group.id === "string" && UUID.test(c.group.id) ? c.group.id : null;
        const name = line(c.group.name, 60);
        if (!groupId || !name) return null;
        const id = typeof c.id === "string" && UUID.test(c.id) ? c.id : null;
        return { kind: "group", id, group: { id: groupId, name }, count: count(c.count, 999), last, unread };
      }
      return null;
    })
    .filter((c): c is ChatSummary => c !== null)
    .slice(0, 200);
}

export type MessageKind = "text" | "board";

export interface ChatMessage {
  id: number;
  kind: MessageKind;
  body: string;
  ref: string | null;
  at: string;
  mine: boolean;
  deleted: boolean;
  who: ChatFace | null;
}

export interface ChatInfo {
  id: string;
  kind: "direct" | "group";
  other: ChatFace | null;
  group: { id: string; name: string; count: number } | null;
  read: number;
  otherRead: number;
}

export interface ChatPage {
  chat: ChatInfo;
  items: ChatMessage[];
}

export function readMessage(value: unknown): ChatMessage | null {
  if (!isPlainObject(value) || typeof value.id !== "number" || !Number.isSafeInteger(value.id)) return null;
  const at = when(value.at);
  const kind = value.kind === "board" ? "board" : value.kind === "text" ? "text" : null;
  if (!at || !kind) return null;
  const ref = typeof value.ref === "string" && UUID.test(value.ref) ? value.ref : null;
  if (kind === "board" && !ref && value.deleted !== true) return null;
  return {
    id: value.id,
    kind,
    body: text(value.body, MESSAGE_MAX),
    ref,
    at,
    mine: value.mine === true,
    deleted: value.deleted === true,
    who: readChatFace(value.who),
  };
}

export function readChatPage(value: unknown): ChatPage | null {
  if (!isPlainObject(value) || value.status !== "ok" || !isPlainObject(value.chat)) return null;
  const c = value.chat;
  if (typeof c.id !== "string" || !UUID.test(c.id) || (c.kind !== "direct" && c.kind !== "group")) return null;
  const group =
    isPlainObject(c.group) && typeof c.group.id === "string" && UUID.test(c.group.id)
      ? { id: c.group.id, name: line(c.group.name, 60) || "Group", count: count(c.group.count, 999) }
      : null;
  const chat: ChatInfo = {
    id: c.id,
    kind: c.kind,
    other: readChatFace(c.other),
    group,
    read: count(c.read, Number.MAX_SAFE_INTEGER),
    otherRead: count(c.other_read, Number.MAX_SAFE_INTEGER),
  };
  const items = (Array.isArray(value.items) ? value.items : [])
    .map(readMessage)
    .filter((m): m is ChatMessage => m !== null)
    .sort((a, b) => a.id - b.id)
    .slice(-50);
  return { chat, items };
}

export function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const byId = new Map(current.map((m) => [m.id, m]));
  for (const m of incoming) byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export function sameDay(a: string, b: string): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

export const loadChats = () => call("chat_list", undefined, readChatList);
export const loadUnreadChats = () => call("chat_unread", undefined, (d) => count(d, 9999));
export const openDirectChat = (name: string) =>
  call("chat_open", { name }, (d) => ({
    status: status(d),
    id: isPlainObject(d) && typeof d.id === "string" && UUID.test(d.id) ? d.id : null,
  }));
export const openGroupChat = (groupId: string) =>
  call("chat_open_group", { group_id: groupId }, (d) => ({
    status: status(d),
    id: isPlainObject(d) && typeof d.id === "string" && UUID.test(d.id) ? d.id : null,
  }));
export const loadMessages = (chatId: string, before: number | null) =>
  call("chat_messages", { chat_id: chatId, before }, (d) => ({ status: status(d), page: readChatPage(d) }));
export const markChatRead = (chatId: string, upto: number) => call("chat_read", { chat_id: chatId, upto }, status);
export const sendMessage = (chatId: string, body: string) =>
  call("chat_send", { chat_id: chatId, body }, (d) => ({
    status: status(d),
    id: isPlainObject(d) && typeof d.id === "number" ? d.id : null,
  }));
export const deleteMessage = (id: number) => call("chat_delete", { message_id: id }, status);
export const reportMessage = (id: number, reason: string, note: string) =>
  call("chat_report", { message_id: id, reason, note }, status);
export const createBoard = (chatId: string, title: string) =>
  call("board_create", { chat_id: chatId, title }, (d) => ({
    status: status(d),
    id: isPlainObject(d) && typeof d.id === "string" && UUID.test(d.id) ? d.id : null,
  }));

export async function watchMessages(filter: string | null, onChange: () => void): Promise<() => void> {
  const db = await connectAccount();
  if (!db) return () => {};
  const name = `chat:${filter ?? "all"}:${Math.random().toString(36).slice(2, 8)}`;
  const where = filter ? { filter: `chat_id=eq.${filter}` } : {};
  const channel = db
    .channel(name)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", ...where }, onChange)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages", ...where }, onChange)
    .subscribe();
  return () => {
    void db.removeChannel(channel);
  };
}
