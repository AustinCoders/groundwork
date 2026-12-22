"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, type MenuIconName } from "@/components/menu/MenuIcon";
import type { MenuStats } from "@/components/menu/menuStats";
import { Eyebrow, kit } from "@/components/ui/MenuKit";
import styles from "../SiteDrawer.module.css";

export type ActionGroup = "learn" | "practice" | "interview" | "community" | "me";

export interface QuickAction {
  href: string;
  label: string;
  icon: MenuIconName;
  mark: string;
  group: ActionGroup;
}

export const HOME_ACTION: Omit<QuickAction, "group"> = { href: "/", label: "Home", icon: "home", mark: "⌂" };

export const ACTION_GROUPS: { id: ActionGroup; label: string }[] = [
  { id: "learn", label: "Learn" },
  { id: "practice", label: "Practice" },
  { id: "interview", label: "Interview" },
  { id: "community", label: "Community" },
  { id: "me", label: "You" },
];

export const QUICK_ACTIONS: QuickAction[] = [
  { href: "/roadmap", label: "Roadmaps", icon: "roadmap", mark: "⌖", group: "learn" },
  { href: "/review", label: "Review", icon: "review", mark: "↻", group: "learn" },
  { href: "/flashcards", label: "Flashcards", icon: "flashcards", mark: "▤", group: "learn" },
  { href: "/quiz", label: "Quizzes", icon: "quiz", mark: "✓", group: "learn" },
  { href: "/problems", label: "Problems", icon: "problems", mark: "⌘", group: "practice" },
  { href: "/practice?id=free", label: "Playground", icon: "playground", mark: "✎", group: "practice" },
  { href: "/whiteboard", label: "Whiteboard", icon: "whiteboard", mark: "▱", group: "practice" },
  { href: "/mock", label: "Mock interview", icon: "mock", mark: "⏱", group: "interview" },
  { href: "/company-questions", label: "Company questions", icon: "companies", mark: "▦", group: "interview" },
  { href: "/resume", label: "Resume lab", icon: "resume", mark: "✦", group: "interview" },
  { href: "/tracker", label: "Job tracker", icon: "tracker", mark: "◧", group: "interview" },
  { href: "/questions", label: "Q&A", icon: "qa", mark: "?", group: "community" },
  { href: "/messages", label: "Messages", icon: "messages", mark: "✉", group: "community" },
  { href: "/groups", label: "Study groups", icon: "groups", mark: "⚇", group: "community" },
  { href: "/people", label: "People", icon: "people", mark: "⚇", group: "community" },
  { href: "/today", label: "Today", icon: "today", mark: "☀", group: "me" },
  { href: "/progress", label: "Progress", icon: "progress", mark: "▤", group: "me" },
  { href: "/certificates", label: "Certificates", icon: "certificate", mark: "✪", group: "me" },
];

export function isUnder(pathname: string, base: string): boolean {
  return base === "/" ? pathname === "/" : pathname === base || pathname.startsWith(`${base}/`);
}

export function QuickActions({ stats, onClose }: { stats: MenuStats | null; onClose: () => void }) {
  const pathname = usePathname();
  return (
    <section className={styles.block} aria-labelledby="menu-go">
      <Eyebrow no="02" id="menu-go">
        Go to
      </Eyebrow>
      <nav aria-label="Site">
        {ACTION_GROUPS.map((group) => (
          <div key={group.id} className={styles.goGroup}>
            <p className={styles.goHead} id={`menu-go-${group.id}`}>
              {group.label}
            </p>
            <ul className={`${kit.rows} ${styles.goRows}`} aria-labelledby={`menu-go-${group.id}`}>
              {QUICK_ACTIONS.filter((action) => action.group === group.id).map((action) => {
                const due = action.href === "/review" ? (stats?.due ?? 0) : 0;
                const here = isUnder(pathname, action.href.split("?")[0]);
                return (
                  <li key={action.href}>
                    <Link
                      href={action.href}
                      className={kit.row}
                      aria-current={here ? "page" : undefined}
                      aria-label={due > 0 ? `${action.label}, ${due} due` : action.label}
                      onClick={onClose}
                      prefetch={false}
                    >
                      <span className={styles.rowIcon} aria-hidden="true">
                        <MenuIcon name={action.icon} size={22} />
                      </span>
                      <span className={kit.title}>{action.label}</span>
                      {due > 0 && !here && (
                        <span className={styles.sticker} aria-hidden="true">
                          {due}
                          <span className={styles.dueWord}> due</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </section>
  );
}
