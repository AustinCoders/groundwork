import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";
import { sanitizeEls, type El } from "./model";

export interface LivePeer {
  key: string;
  name: string;
  color: string;
  x: number | null;
  y: number | null;
  seen: number;
}

export interface LiveOps {
  upsert: El[];
  remove: string[];
  order: string[];
}

type Status = "connecting" | "live" | "offline";

const BROADCAST_LIMIT = 200_000;
const SAVE_DELAY_MS = 1200;
const CURSOR_GAP_MS = 60;
const PEER_STALE_MS = 15_000;

const key = (el: El) => JSON.stringify(el);

export function diffEls(before: Map<string, string>, next: El[]): LiveOps {
  const upsert: El[] = [];
  const ids = new Set<string>();
  for (const el of next) {
    ids.add(el.id);
    if (before.get(el.id) !== key(el)) upsert.push(el);
  }
  const remove = [...before.keys()].filter((id) => !ids.has(id));
  return { upsert, remove, order: next.map((el) => el.id) };
}

export function applyOps(current: El[], ops: LiveOps): { els: El[]; missing: boolean } {
  const byId = new Map(current.map((el) => [el.id, el]));
  for (const id of ops.remove) byId.delete(id);
  for (const el of ops.upsert) byId.set(el.id, el);
  const out: El[] = [];
  let missing = false;
  const placed = new Set<string>();
  for (const id of ops.order) {
    const el = byId.get(id);
    if (el) {
      out.push(el);
      placed.add(id);
    } else missing = true;
  }
  for (const el of byId.values()) if (!placed.has(el.id) && !ops.remove.includes(el.id)) out.push(el);
  return { els: out, missing };
}

function readOps(payload: unknown): LiveOps | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as Record<string, unknown>;
  const ids = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.length <= 80).slice(0, 5000) : [];
  return { upsert: sanitizeEls(p.upsert), remove: ids(p.remove), order: ids(p.order) };
}

export class LiveBoardSync {
  private channel: RealtimeChannel | null = null;
  private synced = new Map<string, string>();
  private current: El[];
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private lastCursor = 0;
  private remoteListeners = new Set<(els: El[], ops: LiveOps) => void>();
  private peerListeners = new Set<() => void>();
  private statusListeners = new Set<() => void>();
  private peerMap = new Map<string, LivePeer>();
  private staleTimer: ReturnType<typeof setInterval> | null = null;
  status: Status = "connecting";
  saveProblem: string | null = null;
  peers: LivePeer[] = [];

  constructor(
    private db: SupabaseClient,
    readonly boardId: string,
    private me: { key: string; name: string; color: string },
    initial: El[]
  ) {
    this.current = initial;
    for (const el of initial) this.synced.set(el.id, key(el));
  }

  connect() {
    const channel = this.db.channel(`board:${this.boardId}`, {
      config: { private: true, broadcast: { self: false }, presence: { key: this.me.key } },
    });
    channel
      .on("broadcast", { event: "ops" }, ({ payload }) => this.receive(payload))
      .on("broadcast", { event: "cursor" }, ({ payload }) => this.cursor(payload))
      .on("presence", { event: "sync" }, () => this.presence())
      .subscribe((state) => {
        if (state === "SUBSCRIBED") {
          this.setStatus("live");
          void channel.track({ name: this.me.name, color: this.me.color });
          void this.refetch();
        } else if (state === "CHANNEL_ERROR" || state === "TIMED_OUT" || state === "CLOSED") {
          this.setStatus("offline");
        }
      });
    this.channel = channel;
    this.staleTimer = setInterval(() => this.dropStale(), 5000);
  }

  disconnect() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
      void this.save();
    }
    if (this.staleTimer) clearInterval(this.staleTimer);
    if (this.channel) void this.db.removeChannel(this.channel);
    this.channel = null;
  }

  onRemote(fn: (els: El[], ops: LiveOps) => void) {
    this.remoteListeners.add(fn);
    return () => {
      this.remoteListeners.delete(fn);
    };
  }

  onPeers = (fn: () => void) => {
    this.peerListeners.add(fn);
    return () => {
      this.peerListeners.delete(fn);
    };
  };

  getPeers = () => this.peers;

  onStatus = (fn: () => void) => {
    this.statusListeners.add(fn);
    return () => {
      this.statusListeners.delete(fn);
    };
  };

  getStatus = () => this.status;

  local(next: El[]) {
    const ops = diffEls(this.synced, next);
    this.current = next;
    if (ops.upsert.length === 0 && ops.remove.length === 0) {
      const sameOrder = ops.order.length === this.synced.size && [...this.synced.keys()].every((id, i) => ops.order[i] === id);
      if (sameOrder) return;
    }
    this.synced = new Map(next.map((el) => [el.id, key(el)]));
    const small: El[] = [];
    let size = 0;
    for (const el of ops.upsert) {
      const len = key(el).length;
      if (size + len > BROADCAST_LIMIT) continue;
      size += len;
      small.push(el);
    }
    void this.channel?.send({
      type: "broadcast",
      event: "ops",
      payload: { upsert: small, remove: ops.remove, order: ops.order },
    });
    this.scheduleSave();
  }

  pointer(x: number, y: number) {
    const now = Date.now();
    if (now - this.lastCursor < CURSOR_GAP_MS || !this.channel) return;
    this.lastCursor = now;
    void this.channel.send({ type: "broadcast", event: "cursor", payload: { k: this.me.key, x: Math.round(x), y: Math.round(y) } });
  }

  private receive(payload: unknown) {
    const ops = readOps(payload);
    if (!ops) return;
    const { els, missing } = applyOps(this.current, ops);
    this.current = els;
    this.synced = new Map(els.map((el) => [el.id, key(el)]));
    this.remoteListeners.forEach((fn) => fn(els, ops));
    if (missing) setTimeout(() => void this.refetch(), 1500);
  }

  private async refetch() {
    const { data } = await this.db.rpc("board_get", { board_id: this.boardId });
    if (!data || typeof data !== "object" || (data as { status?: unknown }).status !== "ok") return;
    const remote = sanitizeEls((data as { els?: unknown }).els);
    const known = new Set(this.current.map((el) => el.id));
    const extra = remote.filter((el) => !known.has(el.id));
    if (extra.length === 0) return;
    const els = [...this.current, ...extra];
    this.current = els;
    this.synced = new Map(els.map((el) => [el.id, key(el)]));
    const ops: LiveOps = { upsert: extra, remove: [], order: els.map((el) => el.id) };
    this.remoteListeners.forEach((fn) => fn(els, ops));
  }

  private scheduleSave() {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      void this.save();
    }, SAVE_DELAY_MS);
  }

  private async save() {
    const { data, error } = await this.db.rpc("board_save", { board_id: this.boardId, els: this.current });
    const state = data && typeof data === "object" ? (data as { status?: unknown }).status : null;
    const problem = error
      ? "Could not save the board. Check your connection."
      : state === "too_big"
        ? "This board is too big to save. Remove some images."
        : null;
    if (problem !== this.saveProblem) {
      this.saveProblem = problem;
      this.statusListeners.forEach((fn) => fn());
    }
  }

  private cursor(payload: unknown) {
    if (!payload || typeof payload !== "object") return;
    const p = payload as Record<string, unknown>;
    if (typeof p.k !== "string" || typeof p.x !== "number" || typeof p.y !== "number") return;
    const peer = this.peerMap.get(p.k);
    if (!peer) return;
    this.peerMap.set(p.k, { ...peer, x: p.x, y: p.y, seen: Date.now() });
    this.emitPeers();
  }

  private presence() {
    if (!this.channel) return;
    const state = this.channel.presenceState<{ name?: unknown; color?: unknown }>();
    const next = new Map<string, LivePeer>();
    for (const [k, metas] of Object.entries(state)) {
      if (k === this.me.key) continue;
      const meta = metas[0];
      const old = this.peerMap.get(k);
      next.set(k, {
        key: k,
        name: typeof meta?.name === "string" ? meta.name.slice(0, 40) : "Someone",
        color: typeof meta?.color === "string" ? meta.color.slice(0, 20) : "blue",
        x: old?.x ?? null,
        y: old?.y ?? null,
        seen: old?.seen ?? Date.now(),
      });
    }
    this.peerMap = next;
    this.emitPeers();
  }

  private dropStale() {
    const now = Date.now();
    let changed = false;
    for (const [k, peer] of this.peerMap) {
      if (peer.x !== null && now - peer.seen > PEER_STALE_MS) {
        this.peerMap.set(k, { ...peer, x: null, y: null });
        changed = true;
      }
    }
    if (changed) this.emitPeers();
  }

  private emitPeers() {
    this.peers = [...this.peerMap.values()];
    this.peerListeners.forEach((fn) => fn());
  }

  private setStatus(next: Status) {
    if (this.status === next) return;
    this.status = next;
    this.statusListeners.forEach((fn) => fn());
  }
}
