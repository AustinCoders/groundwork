"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { loadUnreadChats, watchMessages } from "@/lib/account/chat";
import { useSocialRefresh } from "@/lib/account/live";
import { useAccount } from "@/lib/account/session";
import styles from "./bell.module.css";

export function MessagesLink() {
  const account = useAccount();
  const userId = account.status === "in" ? (account.user?.id ?? "") : "";
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(async () => {
    const result = await loadUnreadChats();
    if (result.ok) setUnread(result.value);
  }, []);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    let stop: (() => void) | null = null;
    void loadUnreadChats().then((result) => {
      if (live && result.ok) setUnread(result.value);
    });
    void watchMessages(null, () => void refresh()).then((off) => {
      if (live) stop = off;
      else off();
    });
    const onRead = () => void refresh();
    window.addEventListener("gw:chat-read", onRead);
    return () => {
      live = false;
      stop?.();
      window.removeEventListener("gw:chat-read", onRead);
    };
  }, [userId, refresh]);
  useSocialRefresh(refresh, Boolean(userId));

  if (!userId) return null;
  return (
    <Link
      href="/messages"
      className={styles.bell}
      prefetch={false}
      aria-label={unread > 0 ? `Messages, ${unread} unread` : "Messages"}
      title="Messages"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4 3.5v-3.5h0.5a2 2 0 0 1-2-2z" />
      </svg>
      {unread > 0 && (
        <span className={styles.badge} aria-hidden="true">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
