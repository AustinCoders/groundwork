import { describe, expect, it } from "vitest";
import { noteCanAnswer, noteHref, readMemberProfile, readNotes } from "@/lib/account/social";

const UUID = "0b5f7a52-3c1e-4a8e-9d2f-6f1b2c3d4e5f";
const actor = { username: "ravi-k", name: "Ravi", color: "green" };
const face = { username: "ravi-k", name: "Ravi", level: 3, streak: 4, heat: [1, 0, 2], heatEnd: "2026-11-25" };

describe("notifications that can be answered", () => {
  const list = readNotes({
    unread: 2,
    items: [
      { id: 4, kind: "request", at: "2026-11-25T10:00:00Z", read: true, open: true, actor },
      { id: 3, kind: "request", at: "2026-11-25T09:00:00Z", read: false, open: false, actor },
      { id: 2, kind: "group_request", ref: UUID, at: "2026-11-25T08:00:00Z", open: true, actor },
      { id: 1, kind: "group_request", at: "2026-11-25T07:00:00Z", open: true, actor },
      { id: 0, kind: "cheer_clap", at: "2026-11-25T06:00:00Z", open: true, actor },
    ],
  });

  it("only offers buttons while the request is still open", () => {
    expect(list.items.map(noteCanAnswer)).toEqual([true, false, true, false, false]);
  });

  it("sends people notifications to the person's profile", () => {
    expect(noteHref(list.items[0])).toBe("/people/ravi-k");
    expect(noteHref(list.items[4])).toBe("/people/ravi-k");
    expect(noteHref(list.items[2])).toBe(`/groups#group-${UUID}`);
  });
});

describe("member profiles", () => {
  it("reads a full profile and drops anything malformed", () => {
    const profile = readMemberProfile({
      status: "ok",
      face,
      relation: "connected",
      since: "2026-11-01T10:00:00Z",
      joined: "2026-10-01T10:00:00Z",
      counts: { connections: 14, groups: -2, mocks: "x" },
      mutual: [face, { username: "Bad Name" }],
      connections: [face],
      groups: [
        { id: UUID, name: "Amazon prep" },
        { id: "nope", name: "x" },
      ],
      buddy: face,
      feed: [
        { id: 1, kind: "streak", data: { days: 30 }, at: "2026-11-20T10:00:00Z" },
        { id: 2, kind: "streak", data: { days: 3 }, at: "2026-11-20T10:00:00Z" },
        { id: 3, kind: "hack", data: {}, at: "2026-11-20T10:00:00Z" },
      ],
    });
    expect(profile?.relation).toBe("connected");
    expect(profile?.counts).toEqual({ connections: 14, groups: 0, mocks: 0 });
    expect(profile?.mutual).toHaveLength(1);
    expect(profile?.groups).toEqual([{ id: UUID, name: "Amazon prep" }]);
    expect(profile?.feed.map((f) => f.text)).toEqual(["hit a 30-day streak"]);
  });

  it("returns nothing for hidden or broken profiles", () => {
    expect(readMemberProfile({ status: "not_found" })).toBeNull();
    expect(readMemberProfile({ status: "ok", face: { username: "x" } })).toBeNull();
    expect(readMemberProfile({ status: "ok", face, relation: "boss" })?.relation).toBe("none");
  });
});
