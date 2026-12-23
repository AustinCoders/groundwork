import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anon, createDatabase, sqlError, sqlState, user, type TestDatabase } from "./harness";

type Status = { status: string; id?: string };
type Messages = { status: string; items?: { body: string; mine: boolean }[] };

let db: TestDatabase;
const ids: Record<string, string> = {};
let direct: string;
let group: string;
let groupChat: string;

async function member(name: string, options: { discoverable?: boolean } = {}) {
  const id = await db.createUser(`${name}@example.com`);
  await db.admin(
    `update public.profiles
        set username = $2, network_on = true, discoverable = $3, network_card = jsonb_build_object('name', $2::text)
      where id = $1`,
    [id, name, options.discoverable ?? true]
  );
  ids[name] = id;
  return id;
}

async function connect(a: string, b: string) {
  await db.admin(
    "insert into public.connections (requester, addressee, status, responded_at) values ($1, $2, 'accepted', now())",
    [ids[a], ids[b]]
  );
}

function bodies(result: Messages): string[] {
  return (result.items ?? []).map((m) => m.body);
}

beforeAll(async () => {
  db = await createDatabase();
  for (const name of ["ada", "bob", "cyd", "eve", "fay"]) await member(name);
  await connect("ada", "bob");
  await connect("ada", "eve");
  const [created] = await db.admin<{ id: string }>(
    "insert into public.study_groups (name, owner, code) values ('Night owls', $1, 'owls000001') returning id",
    [ids.ada]
  );
  group = created.id;
  for (const name of ["ada", "bob", "cyd"]) {
    await db.admin(
      "insert into public.group_members (group_id, user_id, status, joined_at) values ($1, $2, 'active', now())",
      [group, ids[name]]
    );
  }
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("network guard", () => {
  it("refuses anon before any chat function runs", async () => {
    expect(await sqlState(db.as(anon, "select public.chat_list()"))).toBe("42501");
  });

  it("asks an enrolled user for the second step first", async () => {
    const id = await member("gil");
    await db.admin("insert into auth.mfa_factors (user_id, status) values ($1, 'verified')", [id]);
    expect(await sqlError(db.rpc(user(id, "aal1"), "public.chat_list"))).toBe("second_step");
    expect(await db.rpc<Status>(user(id, "aal2"), "public.chat_list")).toMatchObject({ status: "ok" });
  });

  it("refuses an account whose email is not confirmed", async () => {
    const id = await member("hal");
    await db.admin("update auth.users set email_confirmed_at = null where id = $1", [id]);
    expect(await sqlError(db.rpc(user(id), "public.chat_list"))).toBe("unconfirmed");
  });

  it("refuses a suspended account", async () => {
    const id = await member("ivy");
    await db.admin("update auth.users set banned_until = now() + interval '1 day' where id = $1", [id]);
    expect(await sqlError(db.rpc(user(id), "public.chat_list"))).toBe("unconfirmed");
  });
});

describe("direct chat", () => {
  beforeAll(async () => {
    const opened = await db.rpc<Status>(user(ids.ada), "public.chat_open", ["bob"]);
    expect(opened.status).toBe("ok");
    direct = opened.id as string;
    expect(await db.rpc<Status>(user(ids.ada), "public.chat_send", [direct, "hello bob"])).toMatchObject({
      status: "sent",
    });
  });

  it("shows messages to both members", async () => {
    expect(bodies(await db.rpc<Messages>(user(ids.bob), "public.chat_messages", [direct, null]))).toEqual([
      "hello bob",
    ]);
    expect(bodies(await db.rpc<Messages>(user(ids.ada), "public.chat_messages", [direct, null]))).toEqual([
      "hello bob",
    ]);
  });

  it("answers not_found to a non-member reading or sending", async () => {
    expect(await db.rpc<Messages>(user(ids.cyd), "public.chat_messages", [direct, null])).toEqual({
      status: "not_found",
    });
    expect(await db.rpc<Status>(user(ids.cyd), "public.chat_send", [direct, "let me in"])).toEqual({
      status: "not_found",
    });
  });

  it("will not open a chat with someone who is not a connection", async () => {
    expect(await db.rpc<Status>(user(ids.cyd), "public.chat_open", ["ada"])).toEqual({ status: "not_connected" });
  });

  it("applies the members-only policy to direct reads of messages", async () => {
    const seen = await db.as<{ body: string }>(user(ids.bob), "select body from public.messages where chat_id = $1", [
      direct,
    ]);
    const hidden = await db.as(user(ids.cyd), "select body from public.messages where chat_id = $1", [direct]);
    expect(seen.map((m) => m.body)).toEqual(["hello bob"]);
    expect(hidden).toEqual([]);
  });

  it("refuses direct writes to messages", async () => {
    expect(
      await sqlState(
        db.as(user(ids.ada), "insert into public.messages (chat_id, sender, body) values ($1, $2, 'sneaky')", [
          direct,
          ids.ada,
        ])
      )
    ).toBe("42501");
  });

  it("only lets the sender delete a message", async () => {
    const [{ id }] = await db.admin<{ id: number }>("select id from public.messages where chat_id = $1", [direct]);
    expect(await db.rpc<Status>(user(ids.bob), "public.chat_delete", [id])).toEqual({ status: "not_found" });
    expect(await db.rpc<Status>(user(ids.ada), "public.chat_delete", [id])).toEqual({ status: "deleted" });
  });

  it("returns slow after 20 messages in a minute", async () => {
    const opened = await db.rpc<Status>(user(ids.eve), "public.chat_open", ["ada"]);
    const sent: string[] = [];
    for (let i = 0; i < 20; i += 1) {
      sent.push((await db.rpc<Status>(user(ids.eve), "public.chat_send", [opened.id, `note ${i}`])).status);
    }
    expect(new Set(sent)).toEqual(new Set(["sent"]));
    expect(await db.rpc<Status>(user(ids.eve), "public.chat_send", [opened.id, "one more"])).toEqual({
      status: "slow",
    });
  });
});

describe("group chat", () => {
  beforeAll(async () => {
    const opened = await db.rpc<Status>(user(ids.ada), "public.chat_open_group", [group]);
    groupChat = opened.id as string;
    await db.rpc(user(ids.cyd), "public.chat_send", [groupChat, "from cyd"]);
    await db.rpc(user(ids.bob), "public.chat_send", [groupChat, "from bob"]);
  });

  it("answers not_found to someone outside the group", async () => {
    expect(await db.rpc<Status>(user(ids.fay), "public.chat_open_group", [group])).toEqual({ status: "not_found" });
    expect(await db.rpc<Messages>(user(ids.fay), "public.chat_messages", [groupChat, null])).toEqual({
      status: "not_found",
    });
  });

  it("hides a blocked user's messages from the blocker only", async () => {
    expect(await db.rpc<Status>(user(ids.ada), "public.network_block", ["cyd"])).toEqual({ status: "blocked" });
    expect(bodies(await db.rpc<Messages>(user(ids.ada), "public.chat_messages", [groupChat, null]))).toEqual([
      "from bob",
    ]);
    expect(bodies(await db.rpc<Messages>(user(ids.bob), "public.chat_messages", [groupChat, null]))).toEqual([
      "from cyd",
      "from bob",
    ]);
  });

  it("closes a direct chat once either side blocks", async () => {
    await db.rpc(user(ids.bob), "public.network_block", ["ada"]);
    expect(await db.rpc<Messages>(user(ids.ada), "public.chat_messages", [direct, null])).toEqual({
      status: "not_found",
    });
    expect(await db.rpc<Status>(user(ids.ada), "public.chat_send", [direct, "still there?"])).toEqual({
      status: "not_found",
    });
  });
});

describe("live board broadcasts", () => {
  it("lets only chat members listen on a board topic", async () => {
    const [board] = await db.admin<{ id: string }>(
      "insert into public.live_boards (chat_id, title, created_by) values ($1, 'Plan', $2) returning id",
      [groupChat, ids.bob]
    );
    await db.admin("insert into realtime.messages (topic, payload) values ($1, '{}')", [`board:${board.id}`]);
    const listen = (who: string) =>
      db.as(user(ids[who]), "select topic from realtime.messages", [], {
        settings: { "realtime.topic": `board:${board.id}` },
      });
    expect(await listen("bob")).toHaveLength(1);
    expect(await listen("fay")).toEqual([]);
  });
});

describe("private network data", () => {
  it("hides a member who turned off discovery from strangers but not from connections", async () => {
    await db.admin("update public.profiles set discoverable = false where id = $1", [ids.eve]);
    expect(await db.rpc<Status>(user(ids.fay), "public.network_profile", ["eve"])).toEqual({ status: "not_found" });
    expect(await db.rpc<Status>(user(ids.ada), "public.network_profile", ["eve"])).toMatchObject({ status: "ok" });
    const found = await db.rpc<{ username: string }[]>(user(ids.fay), "public.network_find", ["ev"]);
    expect(found).toEqual([]);
  });

  it("shows a stranger a discoverable member", async () => {
    expect(await db.rpc<Status>(user(ids.fay), "public.network_profile", ["ada"])).toMatchObject({ status: "ok" });
  });

  it("keeps connections, groups and notifications out of direct reads", async () => {
    for (const table of ["connections", "blocks", "study_groups", "group_members", "chats"]) {
      expect(await sqlState(db.as(user(ids.fay), `select * from public.${table}`))).toBe("42501");
    }
    const [{ count }] = await db.admin<{ count: number }>(
      "select count(*)::int as count from public.notifications where user_id = $1",
      [ids.ada]
    );
    expect(count).toBeGreaterThan(0);
    expect(await db.as(user(ids.fay), "select * from public.notifications")).toEqual([]);
  });
});
