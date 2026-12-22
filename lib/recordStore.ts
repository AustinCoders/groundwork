import { useSyncExternalStore } from "react";
import { isPlainObject, MAX_STORED_CHARS, store } from "@/lib/storage";

export interface RecordStore<T> {
  key: string;
  read(): Readonly<Record<string, T>>;
  write(next: Record<string, T>): boolean;
  update(fn: (current: Readonly<Record<string, T>>) => Record<string, T>): boolean;
  subscribe(fn: () => void): () => void;
  useAll(): Readonly<Record<string, T>>;
}

const EMPTY = Object.freeze({}) as Readonly<Record<string, never>>;

export function createRecordStore<T>(
  key: string,
  readItem: (value: unknown) => T | null,
  maxEntries = 5000
): RecordStore<T> {
  let cachedRaw: string | null | undefined;
  let cached: Readonly<Record<string, T>> = EMPTY;
  const listeners = new Set<() => void>();

  function read(): Readonly<Record<string, T>> {
    if (typeof window === "undefined") return EMPTY;
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      raw = null;
    }
    if (raw === cachedRaw) return cached;
    cachedRaw = raw;
    cached = EMPTY;
    if (!raw || raw.length > MAX_STORED_CHARS) return cached;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isPlainObject(parsed)) return cached;
      const out: Record<string, T> = {};
      for (const [id, value] of Object.entries(parsed).slice(0, maxEntries)) {
        if (id === "__proto__" || id.length > 120) continue;
        const item = readItem(value);
        if (item !== null) out[id] = item;
      }
      cached = Object.freeze(out);
    } catch {
      cached = EMPTY;
    }
    return cached;
  }

  function emit() {
    listeners.forEach((fn) => fn());
  }

  function write(next: Record<string, T>): boolean {
    const ok = store.set(key, next);
    cachedRaw = undefined;
    emit();
    return ok;
  }

  function subscribe(fn: () => void): () => void {
    listeners.add(fn);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) {
        cachedRaw = undefined;
        fn();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(fn);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    key,
    read,
    write,
    update: (fn) => write(fn(read())),
    subscribe,
    useAll: () => useSyncExternalStore(subscribe, read, () => EMPTY),
  };
}
