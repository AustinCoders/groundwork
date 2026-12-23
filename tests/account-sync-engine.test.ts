import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_SYNCED_CHARS } from "@/lib/account/syncRules";

type SyncModule = typeof import("@/lib/account/sync");
type StorageModule = typeof import("@/lib/storage");

interface PushedRow {
  user_id: string;
  key: string;
  value: unknown;
  client_at: number;
}

interface RemoteRow {
  key: string;
  value: unknown;
  client_at: number;
}

interface DbError {
  code?: string;
  message: string;
}

interface FakeOptions {
  rows?: RemoteRow[];
  page?: (from: number, to: number) => Promise<{ data: RemoteRow[] | null; error: DbError | null }>;
  upsert?: (rows: PushedRow[]) => Promise<DbError | null> | DbError | null;
}

interface Upsert {
  rows: PushedRow[];
  onConflict: string;
}

function fakeDb(options: FakeOptions = {}) {
  const ranges: [number, number][] = [];
  const upserts: Upsert[] = [];
  const tables: string[] = [];
  const remote = new Map<string, RemoteRow>((options.rows ?? []).map((row) => [row.key, row]));
  const page =
    options.page ??
    ((from: number, to: number) => {
      const sorted = [...remote.values()].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
      return Promise.resolve({ data: sorted.slice(from, to + 1), error: null as DbError | null });
    });
  const db = {
    from(table: string) {
      tables.push(table);
      return {
        select: () => ({
          order: () => ({
            range: (from: number, to: number) => {
              ranges.push([from, to]);
              return page(from, to);
            },
          }),
        }),
        upsert: async (input: PushedRow | PushedRow[], settings: { onConflict: string }) => {
          const rows = Array.isArray(input) ? input : [input];
          upserts.push({ rows, onConflict: settings.onConflict });
          const error = (await options.upsert?.(rows)) ?? null;
          if (!error)
            for (const row of rows) remote.set(row.key, { key: row.key, value: row.value, client_at: row.client_at });
          return { error };
        },
        delete: () => ({ eq: () => Promise.resolve({ error: null }) }),
      };
    },
  };
  return {
    db: db as unknown as SupabaseClient,
    ranges,
    upserts,
    tables,
    remote,
    pushedKeys: () => upserts.flatMap((call) => call.rows.map((row) => row.key)),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

class MemoryStorage {
  data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, String(value));
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

class FakeStorageEvent {
  type: string;
  key: string | null;
  newValue: string | null;
  constructor(type: string, init: { key: string | null; newValue: string | null }) {
    this.type = type;
    this.key = init.key;
    this.newValue = init.newValue;
  }
}

let storage: MemoryStorage;
let events: FakeStorageEvent[];
let sync: SyncModule;
let store: StorageModule;

function seed(values: Record<string, unknown>) {
  for (const [key, value] of Object.entries(values)) storage.setItem(key, JSON.stringify(value));
}

function stored(key: string): unknown {
  const raw = storage.getItem(key);
  return raw === null ? null : JSON.parse(raw);
}

function syncAt(at: Record<string, number>) {
  storage.setItem("gw-sync", JSON.stringify({ user: "user-1", at, pulledAt: 1 }));
}

function syncMeta(): { user: string | null; at: Record<string, number> } {
  return stored("gw-sync") as { user: string | null; at: Record<string, number> };
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
  vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
  storage = new MemoryStorage();
  events = [];
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("StorageEvent", FakeStorageEvent);
  vi.stubGlobal("window", {
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: (event: FakeStorageEvent) => {
      events.push(event);
      return true;
    },
  });
  vi.stubGlobal("document", {
    visibilityState: "visible",
    addEventListener: () => {},
    removeEventListener: () => {},
  });
  vi.resetModules();
  sync = await import("@/lib/account/sync");
  store = await import("@/lib/storage");
});

afterEach(() => {
  sync.stopSync();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("pushing local changes", () => {
  it("sends only the keys the sync rules allow and leaves device settings on the device", async () => {
    seed({
      "jsnotes:progress": { chapters: { closures: true }, exercises: {} },
      "jsnotes:code:sum-array": "return a + b",
      "groundwork:resume": { name: "Ada" },
      "jsnotes:theme": "night",
      "jsnotes:zoom": 1.2,
      "groundwork:mock:current": { id: "m1" },
      "groundwork:board:bad key": "x",
      "gw-auth": { token: "secret" },
    });
    const fake = fakeDb();

    await sync.startSync(fake.db, "user-1");

    expect(fake.tables.every((table) => table === "user_state")).toBe(true);
    expect(fake.pushedKeys().sort()).toEqual(["groundwork:resume", "jsnotes:code:sum-array", "jsnotes:progress"]);
    const rows = fake.upserts.flatMap((call) => call.rows);
    expect(rows.every((row) => row.user_id === "user-1" && Number.isInteger(row.client_at))).toBe(true);
    expect(rows.find((row) => row.key === "groundwork:resume")?.value).toEqual({ name: "Ada" });
    expect(fake.upserts.every((call) => call.onConflict === "user_id,key")).toBe(true);
    expect(sync.syncStatus()).toMatchObject({ state: "idle", error: null, keys: 3 });
  });

  it("pushes only what changed since the last sync, and nothing when a device setting changes", async () => {
    seed({ "jsnotes:progress": { chapters: {}, exercises: {} }, "jsnotes:level": "beginner" });
    const fake = fakeDb();
    await sync.startSync(fake.db, "user-1");
    fake.upserts.length = 0;

    seed({ "jsnotes:theme": "paper" });
    await sync.flushBeforeSignOut();
    expect(fake.upserts).toHaveLength(0);

    vi.advanceTimersByTime(1000);
    seed({ "jsnotes:level": "advanced" });
    await sync.flushBeforeSignOut();
    expect(fake.pushedKeys()).toEqual(["jsnotes:level"]);
    expect(fake.upserts[0].rows[0]).toMatchObject({ value: "advanced", client_at: Date.now() });
    expect(syncMeta().at["jsnotes:level"]).toBe(Date.now());
  });

  it("skips values that are not JSON or are larger than the sync limit", async () => {
    storage.setItem("groundwork:plan", "{not json");
    storage.setItem("groundwork:resume", JSON.stringify("x".repeat(MAX_SYNCED_CHARS)));
    seed({ "groundwork:dsa:lang": "python" });
    const fake = fakeDb();
    await sync.startSync(fake.db, "user-1");
    fake.upserts.length = 0;

    storage.setItem("groundwork:plan", "{still not json");
    storage.setItem("groundwork:resume", JSON.stringify("y".repeat(MAX_SYNCED_CHARS)));
    seed({ "groundwork:dsa:lang": "go" });
    await sync.flushBeforeSignOut();

    expect(fake.pushedKeys()).toEqual(["groundwork:dsa:lang"]);
  });

  it("does not send a null value the not-null column would refuse on every check", async () => {
    const notNull = { code: "23502", message: 'null value in column "value" violates not-null constraint' };
    const fake = fakeDb({ upsert: (rows) => (rows.some((row) => row.value === null) ? notNull : null) });
    await sync.startSync(fake.db, "user-1");

    storage.setItem("groundwork:boards:last", "null");
    await vi.advanceTimersByTimeAsync(5000 * 3);

    expect(fake.upserts).toHaveLength(0);
    expect(sync.syncStatus()).toMatchObject({ state: "idle", error: null });
  });

  it("sends rows in batches of fifty", async () => {
    seed(Object.fromEntries(Array.from({ length: 120 }, (_, i) => [`jsnotes:code:ex-${i}`, `draft ${i}`])));
    const fake = fakeDb();

    await sync.startSync(fake.db, "user-1");

    expect(fake.upserts.map((call) => call.rows.length)).toEqual([50, 50, 20]);
    expect(new Set(fake.pushedKeys()).size).toBe(120);
  });
});

describe("pulling the account copy", () => {
  it("merges remote rows with the merge rules and writes them through local storage", async () => {
    seed({
      "jsnotes:progress": { chapters: { closures: { at: 100, reviews: 1 } }, exercises: { e1: true } },
      "jsnotes:level": "beginner",
    });
    const progressChanges = vi.fn();
    store.progress.subscribe(progressChanges);
    const remoteProgress = { chapters: { promises: { at: 200, reviews: 0 } }, exercises: { e2: true } };
    const fake = fakeDb({
      rows: [
        { key: "jsnotes:level", value: "advanced", client_at: 5000 },
        { key: "jsnotes:progress", value: remoteProgress, client_at: 6000 },
        { key: "groundwork:quiz-runs", value: [{ id: "r1", at: 1 }], client_at: 7000 },
        { key: "jsnotes:theme", value: "night", client_at: 8000 },
      ],
    });

    await sync.startSync(fake.db, "user-1");

    expect(stored("jsnotes:level")).toBe("advanced");
    expect(stored("jsnotes:progress")).toEqual({
      chapters: { closures: { at: 100, reviews: 1 }, promises: { at: 200, reviews: 0 } },
      exercises: { e1: true, e2: true },
    });
    expect(stored("groundwork:quiz-runs")).toEqual([{ id: "r1", at: 1 }]);
    expect(stored("jsnotes:theme")).toBeNull();

    expect(fake.pushedKeys()).toEqual(["jsnotes:progress"]);
    const meta = syncMeta();
    expect(meta.user).toBe("user-1");
    expect(meta.at["jsnotes:level"]).toBe(5000);
    expect(meta.at["groundwork:quiz-runs"]).toBe(7000);
    expect(meta.at["jsnotes:progress"]).toBe(Date.now());

    expect(events.map((event) => event.key).sort()).toEqual([
      "groundwork:quiz-runs",
      "jsnotes:level",
      "jsnotes:progress",
    ]);
    expect(events.every((event) => event.type === "storage")).toBe(true);
    expect(events.find((event) => event.key === "jsnotes:level")?.newValue).toBe('"advanced"');
    expect(progressChanges).toHaveBeenCalledTimes(1);
  });

  it("lets a newer account value win over the copy on this device", async () => {
    seed({ "groundwork:dsa:lang": "rust", "groundwork:interview:mode": "timed" });
    syncAt({ "groundwork:interview:mode": Date.now() - 60_000 });
    const fake = fakeDb({
      rows: [
        { key: "groundwork:dsa:lang", value: "java", client_at: 10 },
        { key: "groundwork:interview:mode", value: "relaxed", client_at: Date.now() - 1000 },
      ],
    });

    await sync.startSync(fake.db, "user-1");

    expect(stored("groundwork:dsa:lang")).toBe("java");
    expect(stored("groundwork:interview:mode")).toBe("relaxed");
    expect(fake.upserts).toHaveLength(0);
  });

  it("keeps a local edit made after the account copy changed", async () => {
    const fake = fakeDb({ rows: [{ key: "groundwork:dsa:lang", value: "java", client_at: Date.now() }] });
    await sync.startSync(fake.db, "user-1");

    vi.advanceTimersByTime(1000);
    seed({ "groundwork:dsa:lang": "go" });
    await sync.syncNow();

    expect(stored("groundwork:dsa:lang")).toBe("go");
    expect(fake.pushedKeys()).toEqual(["groundwork:dsa:lang"]);
    expect(fake.remote.get("groundwork:dsa:lang")).toMatchObject({ value: "go", client_at: Date.now() });
  });

  it("reports a failed read and recovers on the next sync", async () => {
    let fail = true;
    const fake = fakeDb({
      page: () =>
        Promise.resolve(
          fail ? { data: null, error: { message: "relation is unavailable" } } : { data: [], error: null }
        ),
    });

    await sync.startSync(fake.db, "user-1");
    expect(sync.syncStatus()).toMatchObject({ state: "error", error: "relation is unavailable" });

    fail = false;
    await sync.syncNow();
    expect(sync.syncStatus()).toMatchObject({ state: "idle", error: null });
  });
});

describe("paging", () => {
  it("follows pages of a thousand rows until a short page", async () => {
    const rows = Array.from({ length: 2003 }, (_, i) => ({
      key: `jsnotes:code:ex-${String(i).padStart(4, "0")}`,
      value: `draft ${i}`,
      client_at: 1000 + i,
    }));
    const fake = fakeDb({ rows });

    await sync.startSync(fake.db, "user-1");

    expect(fake.ranges).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ]);
    expect(stored("jsnotes:code:ex-0000")).toBe("draft 0");
    expect(stored("jsnotes:code:ex-2002")).toBe("draft 2002");
    expect(fake.upserts).toHaveLength(0);
  });

  it("stops after a page that comes back exactly full and then empty", async () => {
    const rows = Array.from({ length: 1000 }, (_, i) => ({ key: `other:${i}`, value: i, client_at: 1 }));
    const fake = fakeDb({ rows });

    await sync.startSync(fake.db, "user-1");

    expect(fake.ranges).toEqual([
      [0, 999],
      [1000, 1999],
    ]);
  });

  it("reads at most ten pages", async () => {
    const full = Array.from({ length: 1000 }, (_, i) => ({ key: `other:${i}`, value: i, client_at: 1 }));
    const fake = fakeDb({ page: () => Promise.resolve({ data: full, error: null }) });

    await sync.startSync(fake.db, "user-1");

    expect(fake.ranges).toHaveLength(10);
    expect(fake.ranges.at(-1)).toEqual([9000, 9999]);
  });
});

describe("the serial queue", () => {
  it("runs a flush only after the pull in front of it has finished", async () => {
    seed({ "groundwork:dsa:lang": "python" });
    const order: string[] = [];
    const gate = deferred<void>();
    const fake = fakeDb({
      page: async () => {
        order.push("pull started");
        await gate.promise;
        order.push("pull finished");
        return { data: [], error: null };
      },
      upsert: (rows) => {
        order.push(`push ${rows.map((row) => row.key).join(",")}`);
        return null;
      },
    });

    const started = sync.startSync(fake.db, "user-1");
    await Promise.resolve();
    seed({ "groundwork:plan": { weeks: 4 } });
    const flushed = sync.flushBeforeSignOut();
    await vi.advanceTimersByTimeAsync(0);
    expect(order).toEqual(["pull started"]);

    gate.resolve();
    await Promise.all([started, flushed]);

    expect(order.indexOf("pull finished")).toBeLessThan(order.findIndex((step) => step.startsWith("push")));
    expect(order.filter((step) => step.startsWith("push")).join(" ")).toContain("groundwork:plan");
  });

  it("keeps going after a task fails", async () => {
    seed({ "groundwork:dsa:lang": "python" });
    let failures = 2;
    const fake = fakeDb({
      upsert: () => (failures-- > 0 ? { message: "network down" } : null),
    });

    await sync.startSync(fake.db, "user-1");
    expect(sync.syncStatus()).toMatchObject({ state: "error", error: "network down" });

    seed({ "groundwork:dsa:lang": "go" });
    await sync.flushBeforeSignOut();
    expect(sync.syncStatus()).toMatchObject({ state: "idle", error: null });
  });

  it("checks the local copy every five seconds while the page is visible", async () => {
    const fake = fakeDb();
    await sync.startSync(fake.db, "user-1");
    seed({ "groundwork:dsa:lang": "go" });

    await vi.advanceTimersByTimeAsync(5000);

    expect(fake.pushedKeys()).toEqual(["groundwork:dsa:lang"]);
  });
});

describe("switching user", () => {
  it("drops the old user's queued work instead of running it for the new user", async () => {
    seed({ "jsnotes:progress": { chapters: { closures: true }, exercises: {} } });
    const gate = deferred<void>();
    let hold = false;
    const first = fakeDb({
      upsert: async () => {
        if (hold) {
          hold = false;
          await gate.promise;
        }
        return null;
      },
    });
    await sync.startSync(first.db, "user-1");
    first.upserts.length = 0;

    hold = true;
    seed({ "groundwork:dsa:lang": "python" });
    const inFlight = sync.flushBeforeSignOut();
    await vi.advanceTimersByTimeAsync(0);
    seed({ "groundwork:plan": { weeks: 2 } });
    const queued = sync.flushBeforeSignOut();

    sync.stopSync();
    const second = fakeDb();
    const switched = sync.startSync(second.db, "user-2");
    gate.resolve();
    await Promise.all([inFlight, queued, switched]);

    expect(first.pushedKeys()).toEqual(["groundwork:dsa:lang"]);
    expect(second.pushedKeys()).toEqual([]);
    expect(syncMeta().user).toBe("user-2");
    expect(stored("jsnotes:progress")).toBeNull();
    expect(stored("groundwork:plan")).toBeNull();
  });

  it("clears the old user's synced data when the new account has none, and keeps device settings", async () => {
    seed({
      "jsnotes:progress": { chapters: { closures: true }, exercises: {} },
      "groundwork:resume": { name: "Ada" },
      "jsnotes:theme": "night",
    });
    const fake = fakeDb();
    await sync.startSync(fake.db, "user-1");

    sync.stopSync();
    const second = fakeDb({ rows: [{ key: "groundwork:resume", value: { name: "Grace" }, client_at: 1 }] });
    await sync.startSync(second.db, "user-2");

    expect(stored("jsnotes:progress")).toBeNull();
    expect(stored("groundwork:resume")).toEqual({ name: "Grace" });
    expect(stored("jsnotes:theme")).toBe("night");
    expect(second.upserts).toHaveLength(0);
    expect(syncMeta()).toMatchObject({ user: "user-2", at: { "groundwork:resume": 1 } });
  });

  it("does nothing once sync is stopped", async () => {
    const fake = fakeDb();
    await sync.startSync(fake.db, "user-1");
    sync.stopSync();
    seed({ "groundwork:dsa:lang": "go" });

    await sync.flushBeforeSignOut();
    await sync.syncNow();
    await vi.advanceTimersByTimeAsync(10_000);

    expect(fake.upserts).toHaveLength(0);
    expect(sync.syncStatus().state).toBe("off");
  });
});

describe("values the database rejects for size", () => {
  const oversize = { code: "23514", message: 'new row violates check constraint "user_state_value_size"' };

  it("saves the rest of the batch, skips the rejected key from then on, and does not loop", async () => {
    seed({
      "groundwork:resume": { name: "Ada" },
      "groundwork:boards": [{ id: "b1", updatedAt: 1 }],
      "groundwork:plan": { weeks: 4 },
    });
    const fake = fakeDb({
      upsert: (rows) => (rows.some((row) => row.key === "groundwork:boards") ? oversize : null),
    });

    await sync.startSync(fake.db, "user-1");

    const batchesWithBoards = () => fake.upserts.filter((call) => call.rows.some((r) => r.key === "groundwork:boards"));
    expect(batchesWithBoards()).toHaveLength(2);
    expect(fake.upserts.filter((call) => call.rows.length === 1).map((call) => call.rows[0].key)).toEqual(
      expect.arrayContaining(["groundwork:resume", "groundwork:plan", "groundwork:boards"])
    );
    expect(sync.syncStatus()).toMatchObject({ state: "idle", error: null });

    const callsAfterFirstSync = fake.upserts.length;
    seed({ "groundwork:boards": [{ id: "b1", updatedAt: 2 }] });
    await vi.advanceTimersByTimeAsync(5000 * 4);
    await sync.syncNow();

    expect(batchesWithBoards()).toHaveLength(2);
    expect(fake.upserts.length).toBe(callsAfterFirstSync);
    expect(sync.syncStatus()).toMatchObject({ state: "idle", error: null });
  });

  it("does not report an error when every row of a batch is rejected for size", async () => {
    seed({ "groundwork:boards": [{ id: "b1", updatedAt: 1 }] });
    const fake = fakeDb({ upsert: () => oversize });

    await sync.startSync(fake.db, "user-1");

    expect(fake.upserts).toHaveLength(2);
    expect(sync.syncStatus()).toMatchObject({ state: "idle", error: null });
  });

  it("reports other row errors instead of hiding them", async () => {
    seed({ "groundwork:boards": [{ id: "b1", updatedAt: 1 }] });
    const fake = fakeDb({ upsert: () => ({ code: "42501", message: "permission denied for table user_state" }) });

    await sync.startSync(fake.db, "user-1");

    expect(sync.syncStatus()).toMatchObject({ state: "error", error: "permission denied for table user_state" });
  });

  it("tries a rejected key again after sync restarts", async () => {
    seed({ "groundwork:boards": [{ id: "b1", updatedAt: 1 }] });
    let reject = true;
    const fake = fakeDb({ upsert: () => (reject ? oversize : null) });
    await sync.startSync(fake.db, "user-1");

    reject = false;
    sync.stopSync();
    fake.upserts.length = 0;
    await sync.startSync(fake.db, "user-1");

    expect(fake.pushedKeys()).toEqual(["groundwork:boards"]);
  });
});

describe("erasing and forgetting", () => {
  it("removes synced keys from this device and announces them", async () => {
    seed({ "groundwork:resume": { name: "Ada" }, "jsnotes:theme": "night" });
    const fake = fakeDb();
    await sync.startSync(fake.db, "user-1");
    events.length = 0;

    sync.forgetDeviceCopy();

    expect(stored("groundwork:resume")).toBeNull();
    expect(stored("gw-sync")).toBeNull();
    expect(stored("jsnotes:theme")).toBe("night");
    expect(events.map((event) => [event.key, event.newValue])).toEqual([["groundwork:resume", null]]);
  });
});
