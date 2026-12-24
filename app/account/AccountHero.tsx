import Link from "next/link";
import type { CSSProperties } from "react";
import { AvatarFace } from "@/components/account/AccountChip";
import { useCountUp } from "@/components/account/useCountUp";
import { firstName, levelPercent, nextLevelText, signInMethodsText, sinceLabel } from "@/lib/account/accountPage";
import { avatarStyle } from "@/lib/account/avatar";
import { syncAccountNow, type AccountState, type AccountUser } from "@/lib/account/session";
import type { SyncStatus } from "@/lib/account/sync";
import { computeStats, recentActivity, type Stats } from "@/lib/gamification";
import { useProgressValue } from "@/lib/hooks";
import { downloadMyData } from "./downloadData";
import styles from "./account.module.css";

function StreakCount({ value }: { value: number }) {
  return <>{useCountUp(value)}</>;
}

function StatTile({ label, value, sub, i }: { label: string; value: number; sub?: string; i: number }) {
  const shown = useCountUp(value);
  return (
    <div className={styles.stat} style={{ "--i": i } as CSSProperties}>
      <span className={styles.statLabel}>{label}</span>
      <strong className={styles.statValue}>{shown.toLocaleString()}</strong>
      {sub && <span className={styles.statSub}>{sub}</span>}
    </div>
  );
}

function IdCard({
  user,
  account,
  name,
  sync,
}: {
  user: AccountUser;
  account: AccountState;
  name: string;
  sync: SyncStatus;
}) {
  const pro = account.profile?.plan === "pro";
  return (
    <div className={styles.idCard}>
      <span className={styles.idTape} aria-hidden="true" />
      <p className={styles.idStrip}>
        <span>Groundwork</span>
        <span>Member card</span>
      </p>
      <div className={styles.idBody}>
        <span
          className={styles.idAvatar}
          style={avatarStyle(user.extras.avatarColor, account.photo)}
          aria-hidden="true"
        >
          <AvatarFace name={name} art={user.extras.avatarArt} photo={account.photo} />
        </span>
        <div className={styles.idText}>
          <p className={styles.idHello}>Hello,</p>
          <h1 className={styles.idName}>{firstName(name)}</h1>
          <p className={styles.idEmail}>{user.email}</p>
        </div>
      </div>
      <dl className={styles.idRows}>
        <div>
          <dt>Since</dt>
          <dd>{new Date(user.createdAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</dd>
        </div>
        <div>
          <dt>Signs in with</dt>
          <dd>{signInMethodsText(user.providers)}</dd>
        </div>
        <div>
          <dt>Sync</dt>
          <dd>
            <span className={styles.dot} data-state={sync.state} aria-hidden="true" /> {sinceLabel(sync.lastSyncedAt)}
          </dd>
        </div>
      </dl>
      <span className={styles.stamp} data-tone={pro ? "pro" : undefined}>
        {pro ? "Pro" : "Free"}
      </span>
    </div>
  );
}

function LevelCard({ stats }: { stats: Stats | null }) {
  return (
    <div className={styles.levelCard}>
      <p className={styles.cardKicker}>Your level</p>
      <div className={styles.ringWrap}>
        <svg className={styles.levelRing} viewBox="0 0 120 120" aria-hidden="true">
          <circle className={styles.levelTrack} cx="60" cy="60" r="50" />
          <circle
            className={styles.levelArc}
            cx="60"
            cy="60"
            r="50"
            style={{ "--pct": Math.max(levelPercent(stats), 2) } as CSSProperties}
          />
        </svg>
        <div className={styles.levelFace}>
          <span>level</span>
          <strong>{stats?.level ?? 1}</strong>
        </div>
      </div>
      <p className={styles.levelNext}>{nextLevelText(stats)}</p>
      <StatTile label="XP in total" value={stats?.xp ?? 0} i={0} />
    </div>
  );
}

function Notes({ stats, week }: { stats: Stats | null; week: { day: string; count: number }[] }) {
  return (
    <div className={styles.notes}>
      <div className={styles.streakCard}>
        <p className={styles.cardKicker}>Streak</p>
        <p className={styles.streakValue}>
          <span aria-hidden="true">🔥</span> <StreakCount value={stats?.streak ?? 0} />
          <small> {(stats?.streak ?? 0) === 1 ? "day" : "days"}</small>
        </p>
        <ol className={styles.week} aria-label="The last seven days">
          {week.map((day, i) => (
            <li
              key={day.day}
              data-on={day.count > 0 || undefined}
              style={{ "--i": i } as CSSProperties}
              title={day.day}
            >
              {new Date(`${day.day}T12:00:00`).toLocaleDateString(undefined, { weekday: "narrow" })}
            </li>
          ))}
        </ol>
        <p className={styles.statSub}>Best run: {stats?.bestStreak ?? 0} days</p>
      </div>
      <div className={styles.sticky} data-tone="yellow">
        <StatTile label="Chapters read" value={stats?.chaptersRead ?? 0} sub="+5 XP each" i={1} />
        <span className={styles.stickyMark} aria-hidden="true">
          📖
        </span>
      </div>
      <div className={styles.sticky} data-tone="mint">
        <StatTile label="Exercises solved" value={stats?.exercisesSolved ?? 0} sub="+10 XP each" i={2} />
        <span className={styles.stickyMark} aria-hidden="true">
          ✓
        </span>
      </div>
    </div>
  );
}

function Shortcut({ icon, title, note }: { icon: string; title: string; note: string }) {
  return (
    <>
      <span className={styles.quickIcon} aria-hidden="true">
        {icon}
      </span>
      <span>
        <strong>{title}</strong>
        <small>{note}</small>
      </span>
    </>
  );
}

function Shortcuts({ sync }: { sync: SyncStatus }) {
  return (
    <nav className={styles.quick} aria-label="Shortcuts">
      <Link href="/progress" className={styles.quickTile} prefetch={false}>
        <Shortcut icon="▤" title="Your progress" note="Calendar, badges and topics" />
      </Link>
      <Link href="/review" className={styles.quickTile} prefetch={false}>
        <Shortcut icon="↻" title="Review queue" note="What is due today" />
      </Link>
      <button type="button" className={styles.quickTile} onClick={downloadMyData}>
        <Shortcut icon="⤓" title="Download my data" note="Everything as one file" />
      </button>
      <button type="button" className={styles.quickTile} onClick={() => void syncAccountNow()}>
        <Shortcut icon="⟳" title="Sync now" note={sinceLabel(sync.lastSyncedAt)} />
      </button>
    </nav>
  );
}

export function AccountHero({
  user,
  account,
  name,
  sync,
}: {
  user: AccountUser;
  account: AccountState;
  name: string;
  sync: SyncStatus;
}) {
  const statsKey = useProgressValue(() => JSON.stringify(computeStats()), "");
  const weekKey = useProgressValue(() => JSON.stringify(recentActivity(7)), "");
  const stats: Stats | null = statsKey ? (JSON.parse(statsKey) as Stats) : null;
  const week: { day: string; count: number }[] = weekKey ? JSON.parse(weekKey) : [];
  return (
    <header className={styles.hero}>
      <IdCard user={user} account={account} name={name} sync={sync} />
      <LevelCard stats={stats} />
      <Notes stats={stats} week={week} />
      <Shortcuts sync={sync} />
    </header>
  );
}
