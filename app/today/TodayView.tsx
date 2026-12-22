"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SignInGate } from "@/components/account/SignInGate";
import { PageFrame } from "@/components/frame/PageFrame";
import { Copy, Scene } from "@/components/home/Stage";
import { Card, Compose, Remark, Tag } from "@/components/topic/Compose";
import {
  Actions,
  Band,
  Button,
  CardKicker,
  Chips,
  Facts,
  Foot,
  FootLink,
  Heading,
  Kicker,
  Lead,
  TopicPage,
  Underlined,
  topicKit,
} from "@/components/topic/TopicKit";
import { TodayBand } from "@/app/progress/PlanBands";
import { DEFAULT_STATS } from "@/app/progress/progressModel";
import { loadUnreadChats } from "@/lib/account/chat";
import { loadClasses } from "@/lib/account/groupClasses";
import { loadGroups, loadNotes, loadPeers, type PeerMock } from "@/lib/account/social";
import { useAccount } from "@/lib/account/session";
import { continueCard } from "@/lib/continueCard";
import { cardStates } from "@/lib/flashcards/model";
import { plural } from "@/lib/format";
import { computeStats, type Stats } from "@/lib/gamification";
import { useClientValue, useProgressValue } from "@/lib/hooks";
import { usePlan } from "@/lib/profile/plan";
import type { BaseTracks } from "@/lib/profile/roleTracks";
import { useDaily } from "@/lib/profile/useStudy";
import { readResume, type Resume } from "@/lib/resume";
import { activity, dayKey, progress } from "@/lib/storage";
import {
  cardsDue,
  firstName,
  greeting,
  upcomingItems,
  waitingCards,
  whenLabel,
  type GroupClassEntry,
  type UpcomingItem,
  type WaitingCard,
} from "@/lib/today/model";
import { tracker } from "@/lib/tracker/model";
import { useGuidesNav, useTopicsNav } from "@/lib/topicNav";
import styles from "./today.module.css";

const LINKS = [
  { href: "/today", label: "Today" },
  { href: "/progress", label: "Progress" },
  { href: "/review", label: "Review" },
];

const WAITING_ICON: Record<WaitingCard["kind"], string> = {
  review: "↻",
  cards: "▦",
  daily: "◆",
  messages: "✉",
  notes: "🔔",
};

const UPCOMING_ICON: Record<UpcomingItem["kind"], string> = {
  class: "◉",
  mock: "⏱",
  round: "◧",
  interview: "★",
};

const UPCOMING_LABEL: Record<UpcomingItem["kind"], string> = {
  class: "Group class",
  mock: "Peer mock",
  round: "Interview round",
  interview: "Interview day",
};

const TOOLS = [
  { href: "/problems", mark: "✓", label: "Problems", note: "Graded by real tests" },
  { href: "/quiz", mark: "?", label: "Quizzes", note: "JS, React, System Design, Git" },
  { href: "/flashcards", mark: "▦", label: "Flashcards", note: "Spaced repetition" },
  { href: "/mock", mark: "⏱", label: "Mock interview", note: "Timed rounds and a debrief" },
  { href: "/questions", mark: "❝", label: "Q&A", note: "Ask and answer" },
  { href: "/messages", mark: "✉", label: "Messages", note: "Chats and group chats" },
  { href: "/groups", mark: "⚇", label: "Study groups", note: "Classes and a weekly plan" },
  { href: "/tracker", mark: "◧", label: "Job tracker", note: "Applications and rounds" },
  { href: "/resume", mark: "✦", label: "Resume lab", note: "The questions it invites" },
  { href: "/practice?id=free", mark: "▶", label: "Playground", note: "Eleven languages" },
  { href: "/certificates", mark: "✪", label: "Certificates", note: "One per finished track" },
] as const;

interface Remote {
  loaded: boolean;
  unreadChats: number | null;
  unreadNotes: number | null;
  classes: GroupClassEntry[];
  mocks: PeerMock[];
}

const EMPTY_REMOTE: Remote = { loaded: false, unreadChats: null, unreadNotes: null, classes: [], mocks: [] };

function useRemote(userId: string | null): Remote {
  const [remote, setRemote] = useState<Remote & { for: string | null }>({ ...EMPTY_REMOTE, for: null });

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void (async () => {
      const [chats, notes, peers, groups] = await Promise.all([
        loadUnreadChats(),
        loadNotes(),
        loadPeers(),
        loadGroups(),
      ]);
      const joined = groups.ok ? groups.value.filter((g) => g.role !== "pending").slice(0, 8) : [];
      const lists = await Promise.all(
        joined.map(async (g) => {
          const res = await loadClasses(g.id);
          return res.ok ? res.value.map((cls) => ({ group: { id: g.id, name: g.name }, cls })) : [];
        })
      );
      if (!alive) return;
      setRemote({
        for: userId,
        loaded: true,
        unreadChats: chats.ok ? chats.value : null,
        unreadNotes: notes.ok ? notes.value.unread : null,
        classes: lists.flat(),
        mocks: peers.ok ? peers.value : [],
      });
    })();
    return () => {
      alive = false;
    };
  }, [userId]);

  return remote.for === userId ? remote : EMPTY_REMOTE;
}

function useSavedResume(): Resume | null {
  const key = useClientValue(() => JSON.stringify(readResume()), "");
  return useMemo(() => (key ? (JSON.parse(key) as Resume | null) : null), [key]);
}

function useNow(): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);
  return now;
}

function pending(loaded: boolean, className?: string): string | undefined {
  return [className, loaded ? undefined : topicKit.pending].filter(Boolean).join(" ") || undefined;
}

function TodayHero({
  loaded,
  name,
  now,
  stats,
  doneToday,
  goal,
  next,
  waiting,
}: {
  loaded: boolean;
  name: string;
  now: number;
  stats: Stats;
  doneToday: number;
  goal: number;
  next: { href: string; label: string; detail: string };
  waiting: number;
}) {
  const hello = now ? greeting(new Date(now).getHours()) : "Hello";
  const goalDone = Math.min(doneToday, goal);
  return (
    <Scene className={topicKit.hero}>
      <Copy>
        <Kicker mark="☀">Today · your page</Kicker>
        <div className={pending(loaded)}>
          <Heading id="today-title">
            {hello}
            {name ? `, ${name}` : ""}.{" "}
            <Underlined>{waiting > 0 ? `${plural(waiting, "thing")} waiting.` : "All clear."}</Underlined>
          </Heading>
          <Lead>
            {waiting > 0
              ? "Start with what is due, then pick up where you stopped. Everything you need for the day is on this page."
              : "Nothing is due right now. Pick up where you stopped, or try something new from the tools below."}
          </Lead>
          <Actions>
            <Button href={next.href}>{next.label}</Button>
            <Button href="/progress" ghost>
              Your progress
            </Button>
          </Actions>
          <Chips>
            <span className={topicKit.chip}>🔥 {plural(stats.streak, "day")} streak</span>
            <span className={topicKit.chip}>
              {goalDone} of {goal} done today
            </span>
            <span className={topicKit.chip}>Level {stats.level}</span>
          </Chips>
        </div>
      </Copy>
      <Compose live layout="duo">
        <Card as="aside" aria-label="Pick up where you stopped" at="a" tilt={-1} taped className={pending(loaded)}>
          <CardKicker>Pick up where you stopped</CardKicker>
          <p className={styles.nextTitle}>{next.detail}</p>
          <Link href={next.href} className={styles.nextLink} prefetch={false}>
            {next.label} <span aria-hidden="true">→</span>
          </Link>
        </Card>
        <Card as="aside" aria-label="Today in numbers" at="b" tilt={1} className={pending(loaded)}>
          <Tag tone={goalDone >= goal ? "success" : "info"}>{goalDone >= goal ? "✓ goal met" : "◔ in progress"}</Tag>
          <CardKicker>Today in numbers</CardKicker>
          <Facts
            items={[
              { value: goalDone, label: `of ${goal} done` },
              { value: stats.streak, label: "day streak" },
              { value: stats.chaptersRead, label: "chapters read" },
              { value: stats.exercisesSolved, label: "solved" },
            ]}
          />
          <Remark>{stats.streak > 0 ? "keep it going" : "one thing starts it"}</Remark>
        </Card>
      </Compose>
    </Scene>
  );
}

function WaitingBand({ no, loaded, cards }: { no: string; loaded: boolean; cards: WaitingCard[] }) {
  return (
    <Band
      no={no}
      id="waiting-h"
      sectionId="waiting"
      label="Waiting for you"
      title={cards.length > 0 ? "Clear these first" : "Nothing waiting"}
      sub={
        cards.length > 0
          ? "Reviews, cards and the daily problem count toward your streak. Messages and requests are from people."
          : "No reviews, cards or messages are due. The plan below has the next things to learn."
      }
      count={cards.length > 0 ? String(cards.length) : undefined}
    >
      {cards.length > 0 ? (
        <ul className={pending(loaded, styles.waiting)}>
          {cards.map((card) => (
            <li key={card.kind}>
              <Link href={card.href} className={styles.waitCard} data-kind={card.kind} prefetch={false}>
                <span className={styles.waitIcon} aria-hidden="true">
                  {WAITING_ICON[card.kind]}
                </span>
                <span className={styles.waitText}>
                  <b>{card.title}</b>
                  <small>{card.body}</small>
                </span>
                <span className={styles.waitAction}>
                  {card.action} <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={pending(loaded, styles.empty)}>
          <span aria-hidden="true">✓</span> You are up to date.
        </p>
      )}
    </Band>
  );
}

function ComingUpBand({ no, loaded, items, now }: { no: string; loaded: boolean; items: UpcomingItem[]; now: number }) {
  return (
    <Band
      no={no}
      id="coming-h"
      sectionId="coming-up"
      label="Coming up"
      title={items.length > 0 ? "The next two weeks" : "Nothing booked yet"}
      sub="Group classes you have not declined, peer mocks, rounds from your job tracker and your interview day."
      count={items.length > 0 ? String(items.length) : undefined}
    >
      {items.length > 0 ? (
        <ol className={pending(loaded, styles.timeline)} aria-label="Coming up">
          {items.map((item) => (
            <li key={item.id} className={styles.event} data-kind={item.kind} data-live={item.live || undefined}>
              <span className={styles.eventIcon} aria-hidden="true">
                {UPCOMING_ICON[item.kind]}
              </span>
              <span className={styles.eventWhen}>
                <time dateTime={new Date(item.at).toISOString()}>{whenLabel(item, now)}</time>
                <small>{UPCOMING_LABEL[item.kind]}</small>
              </span>
              <span className={styles.eventText}>
                <Link href={item.href} prefetch={false}>
                  {item.title}
                </Link>
                <small>{item.detail}</small>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <div className={pending(loaded, styles.emptyRow)}>
          <Link href="/groups" prefetch={false}>
            Join a study group
          </Link>
          <Link href="/mock/peer" prefetch={false}>
            Book a mock with a friend
          </Link>
          <Link href="/tracker" prefetch={false}>
            Add an interview round
          </Link>
          <Link href="/account#account-plan" prefetch={false}>
            Set your interview date
          </Link>
        </div>
      )}
    </Band>
  );
}

function ToolsBand({ no }: { no: string }) {
  return (
    <Band
      no={no}
      id="tools-h"
      sectionId="tools"
      label="Jump back in"
      title="Everything in one place"
      sub="The tools you use most, one click away."
    >
      <ul className={styles.tools}>
        {TOOLS.map((tool) => (
          <li key={tool.href}>
            <Link href={tool.href} className={styles.tool} prefetch={false}>
              <span className={styles.toolMark} aria-hidden="true">
                {tool.mark}
              </span>
              <span className={styles.toolText}>
                <b>{tool.label}</b>
                <small>{tool.note}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Band>
  );
}

export function TodayView({ tracks }: { tracks: BaseTracks }) {
  const account = useAccount();
  const userId = account.status === "in" ? (account.user?.id ?? null) : null;
  const remote = useRemote(userId);
  const now = useNow();
  const statsKey = useProgressValue(() => JSON.stringify(computeStats()), "");
  const stats = useMemo(() => (statsKey ? (JSON.parse(statsKey) as Stats) : null), [statsKey]);
  const doneToday = useProgressValue(() => activity.all()[dayKey()] ?? 0, 0);
  const reviewDue = useProgressValue(() => progress.dueForReview(Object.keys(progress.all().chapters)).length, 0);
  const states = cardStates.useAll();
  const apps = tracker.useAll();
  const studyPlan = usePlan();
  const daily = useDaily();
  const resume = useSavedResume();
  const guides = useGuidesNav();
  const topics = useTopicsNav().filter((t) => !guides.some((g) => g.id === t.id));
  const loaded = statsKey !== "" && now > 0;

  const cards = useMemo(
    () =>
      waitingCards({
        reviewDue,
        cardsDue: now ? cardsDue(states, now) : 0,
        daily: daily.pick ? { title: daily.pick.title, href: daily.pick.href, done: daily.done } : null,
        unreadChats: remote.unreadChats,
        unreadNotes: remote.unreadNotes,
      }),
    [reviewDue, states, now, daily.pick, daily.done, remote.unreadChats, remote.unreadNotes]
  );

  const items = useMemo(
    () =>
      now
        ? upcomingItems({
            classes: remote.classes,
            mocks: remote.mocks,
            apps: Object.values(apps),
            interviewDate: studyPlan.date,
            now,
          })
        : [],
    [remote.classes, remote.mocks, apps, studyPlan.date, now]
  );

  const card = continueCard(resume, topics, guides, now || undefined);
  const next =
    card?.kind === "resume"
      ? { href: card.href, label: "Continue reading", detail: `${card.name} · ${card.title}` }
      : card
        ? { href: card.href, label: `Start ${card.name}`, detail: `${card.name} · ${plural(card.written, "chapter")}` }
        : { href: "/", label: "Pick a topic", detail: "Choose something to learn first." };

  return (
    <PageFrame
      title="Today"
      mark="☀"
      accent="orange"
      layout="reader"
      links={LINKS}
      skipLabel="Skip to your day"
      scan={`${statsKey.length}:${cards.length}:${items.length}:${remote.loaded ? 1 : 0}`}
    >
      <SignInGate feature="today">
        <TopicPage accent="orange">
          <TodayHero
            loaded={loaded}
            name={firstName(account.profile?.displayName ?? account.user?.name)}
            now={now}
            stats={stats ?? DEFAULT_STATS}
            doneToday={doneToday}
            goal={studyPlan.goal}
            next={next}
            waiting={cards.length}
          />
          <WaitingBand no="01" loaded={loaded} cards={cards} />
          <TodayBand no="02" loaded={loaded} tracks={tracks} />
          <ComingUpBand no="03" loaded={loaded && (userId === null || remote.loaded)} items={items} now={now} />
          <ToolsBand no="04" />
          <Foot>
            <FootLink href="/progress">Progress</FootLink>
            <FootLink href="/review">Review</FootLink>
            <FootLink href="/people">People</FootLink>
            <FootLink href="/">All topics</FootLink>
          </Foot>
        </TopicPage>
      </SignInGate>
    </PageFrame>
  );
}
