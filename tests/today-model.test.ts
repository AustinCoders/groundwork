import { describe, expect, it } from "vitest";
import type { GroupClass } from "@/lib/account/groupClasses";
import type { PeerMock } from "@/lib/account/social";
import type { Application } from "@/lib/tracker/model";
import {
  cardsDue,
  clockLabel,
  dayLabel,
  firstName,
  greeting,
  UPCOMING_LIMIT,
  upcomingItems,
  waitingCards,
  whenLabel,
} from "@/lib/today/model";

const NOW = new Date(2026, 11, 22, 16, 0).getTime();
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute).toISOString();

function cls(over: Partial<GroupClass> = {}): GroupClass {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Closures, live",
    about: "",
    at: at(23, 18, 30),
    minutes: 60,
    link: "https://meet.google.com/abc-defg-hij",
    recording: null,
    chapter: null,
    cancelled: false,
    host: null,
    mine: "going",
    going: 3,
    maybe: 1,
    people: [],
    ...over,
  };
}

function mock(over: Partial<PeerMock> = {}): PeerMock {
  return {
    id: "22222222-2222-4222-8222-222222222222",
    at: at(24, 10),
    minutes: 45,
    topic: "react",
    link: null,
    note: "",
    status: "accepted",
    mine: true,
    interviewer: false,
    score: null,
    scored: false,
    other: null,
    ...over,
  };
}

function app(over: Partial<Application> = {}): Application {
  return {
    company: "Razorpay",
    companyId: "razorpay",
    role: "Frontend engineer",
    stage: "interviewing",
    outcome: "",
    applied: "2026-12-01",
    link: "",
    referral: "",
    salary: "",
    notes: "",
    rounds: [{ id: "r1", name: "Machine coding", at: "2026-12-26T11:00", status: "planned", notes: "" }],
    at: NOW,
    ...over,
  } as Application;
}

const group = { id: "33333333-3333-4333-8333-333333333333", name: "React gang" };

describe("upcomingItems", () => {
  it("merges classes, mocks, rounds and the interview day in time order", () => {
    const items = upcomingItems({
      classes: [{ group, cls: cls() }],
      mocks: [mock()],
      apps: [app()],
      interviewDate: "2026-12-30",
      now: NOW,
    });
    expect(items.map((i) => i.kind)).toEqual(["class", "mock", "round", "interview"]);
    expect(items[0]).toMatchObject({ href: `/groups#group-${group.id}`, detail: "React gang · 60 min class" });
    expect(items[1].title).toBe("React mock with a friend");
    expect(items[1].href).toBe("/mock/peer/22222222-2222-4222-8222-222222222222");
    expect(items[2].title).toBe("Machine coding at Razorpay");
  });

  it("drops cancelled classes, classes marked no, and anything past or beyond two weeks", () => {
    const items = upcomingItems({
      classes: [
        { group, cls: cls({ id: "a", cancelled: true }) },
        { group, cls: cls({ id: "b", mine: "no" }) },
        { group, cls: cls({ id: "c", at: at(20, 10) }) },
        { group, cls: cls({ id: "d", at: new Date(2027, 0, 10).toISOString() }) },
      ],
      mocks: [mock({ status: "declined" }), mock({ id: "x", status: "cancelled" })],
      apps: [app({ outcome: "rejected" }), app({ deleted: true })],
      interviewDate: "2026-12-01",
      now: NOW,
    });
    expect(items).toEqual([]);
  });

  it("marks a class that has started and not ended as live", () => {
    const [item] = upcomingItems({
      classes: [{ group, cls: cls({ at: at(22, 15, 30), minutes: 60 }) }],
      mocks: [],
      apps: [],
      interviewDate: null,
      now: NOW,
    });
    expect(item.live).toBe(true);
    expect(whenLabel(item, NOW)).toBe("Happening now");
  });

  it("names the other person and says who asks the questions", () => {
    const [item] = upcomingItems({
      classes: [],
      mocks: [
        mock({
          interviewer: true,
          status: "invited",
          other: { name: "Sam" } as PeerMock["other"],
        }),
      ],
      apps: [],
      interviewDate: null,
      now: NOW,
    });
    expect(item.title).toBe("React mock with Sam");
    expect(item.detail).toBe("You ask · waiting for an answer");
  });

  it("keeps the interview day on the list until the evening of that day", () => {
    const evening = new Date(2026, 11, 30, 20).getTime();
    const items = upcomingItems({ classes: [], mocks: [], apps: [], interviewDate: "2026-12-30", now: evening });
    expect(items.map((i) => i.kind)).toEqual(["interview"]);
    const nextDay = new Date(2026, 11, 31, 9).getTime();
    expect(upcomingItems({ classes: [], mocks: [], apps: [], interviewDate: "2026-12-30", now: nextDay })).toEqual([]);
  });

  it("ignores a malformed interview date and caps the list", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({
      group,
      cls: cls({ id: `c${String(i).padStart(2, "0")}`, at: at(23, 8 + (i % 10)) }),
    }));
    const items = upcomingItems({ classes: many, mocks: [], apps: [], interviewDate: "30-12-2026", now: NOW });
    expect(items).toHaveLength(UPCOMING_LIMIT);
    expect(items.every((i) => i.kind === "class")).toBe(true);
  });
});

describe("labels", () => {
  it("says Today, Tomorrow or a short date", () => {
    expect(dayLabel(new Date(2026, 11, 22, 21).getTime(), NOW)).toBe("Today");
    expect(dayLabel(new Date(2026, 11, 23, 8).getTime(), NOW)).toBe("Tomorrow");
    expect(dayLabel(new Date(2026, 11, 26, 8).getTime(), NOW)).toBe("Sat 26 Dec");
  });

  it("writes a twelve-hour clock", () => {
    expect(clockLabel(new Date(2026, 11, 22, 0, 5).getTime())).toBe("12:05 am");
    expect(clockLabel(new Date(2026, 11, 22, 12, 0).getTime())).toBe("12:00 pm");
    expect(clockLabel(new Date(2026, 11, 22, 18, 30).getTime())).toBe("6:30 pm");
  });

  it("gives the interview day without a time", () => {
    const t = new Date(2026, 11, 30, 9).getTime();
    expect(whenLabel({ at: t, kind: "interview", live: false }, NOW)).toBe("Wed 30 Dec");
    expect(whenLabel({ at: t, kind: "class", live: false }, NOW)).toBe("Wed 30 Dec, 9:00 am");
  });

  it("greets by the hour and uses the first name", () => {
    expect(greeting(3)).toBe("Still up");
    expect(greeting(9)).toBe("Good morning");
    expect(greeting(14)).toBe("Good afternoon");
    expect(greeting(20)).toBe("Good evening");
    expect(firstName("  Akshat Austin ")).toBe("Akshat");
    expect(firstName(null)).toBe("");
  });
});

describe("waiting cards", () => {
  it("counts only flashcards that are due", () => {
    const state = { ivl: 1, ease: 2.5, reps: 1, lapses: 0, at: NOW };
    expect(
      cardsDue({ a: { ...state, due: NOW - 1 }, b: { ...state, due: NOW }, c: { ...state, due: NOW + 1 } }, NOW)
    ).toBe(2);
  });

  it("lists what is waiting in a fixed order and skips what is empty or done", () => {
    const cards = waitingCards({
      reviewDue: 2,
      cardsDue: 1,
      daily: { title: "Two sum", href: "/problems/two-sum", done: false },
      unreadChats: 3,
      unreadNotes: 1,
    });
    expect(cards.map((c) => c.kind)).toEqual(["review", "cards", "daily", "messages", "notes"]);
    expect(cards[0].title).toBe("2 chapters to review");
    expect(cards[1].title).toBe("1 flashcard due");
    expect(cards[3].title).toBe("3 chats with new messages");
    expect(cards[4].title).toBe("1 new notification");

    expect(
      waitingCards({
        reviewDue: 0,
        cardsDue: 0,
        daily: { title: "Two sum", href: "/problems/two-sum", done: true },
        unreadChats: null,
        unreadNotes: 0,
      })
    ).toEqual([]);
  });
});
