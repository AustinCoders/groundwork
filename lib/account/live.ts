import { useEffect, useRef } from "react";

type Listener = () => void;

const listeners = new Set<Listener>();
let timer: ReturnType<typeof setTimeout> | null = null;

export function socialChanged(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    listeners.forEach((fn) => fn());
  }, 250);
}

export function onSocialChange(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

const POLL_MS = 60_000;
const FOCUS_GAP_MS = 10_000;

export function useSocialRefresh(refresh: () => unknown, enabled = true): void {
  const latest = useRef(refresh);
  useEffect(() => {
    latest.current = refresh;
  });

  useEffect(() => {
    if (!enabled) return;
    let last = Date.now();
    const run = () => {
      last = Date.now();
      void latest.current();
    };
    const onFocus = () => {
      if (document.visibilityState === "visible" && Date.now() - last > FOCUS_GAP_MS) run();
    };
    const poll = window.setInterval(() => {
      if (document.visibilityState === "visible") run();
    }, POLL_MS);
    const off = onSocialChange(run);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      off();
      window.clearInterval(poll);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [enabled]);
}
