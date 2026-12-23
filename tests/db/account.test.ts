import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anon, createDatabase, serviceRole, sqlError, sqlState, user, type TestDatabase } from "./harness";

let db: TestDatabase;
let ada: string;
let bob: string;
let dee: string;

function jsonString(bytes: number): string {
  return JSON.stringify("x".repeat(bytes));
}

const insertState = "insert into public.user_state (user_id, key, value, client_at) values ($1, $2, $3::jsonb, 1)";

beforeAll(async () => {
  db = await createDatabase();
  ada = await db.createUser("ada@example.com");
  bob = await db.createUser("bob@example.com");
  dee = await db.createUser("dee@example.com");
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("user_state", () => {
  it("lets a user write and read their own rows", async () => {
    await db.as(user(ada), insertState, [ada, "jsnotes:progress", '{"chapters":{"scope":1}}']);
    const rows = await db.as<{ key: string }>(user(ada), "select key from public.user_state");
    expect(rows.map((r) => r.key)).toEqual(["jsnotes:progress"]);
  });

  it("hides another user's rows", async () => {
    const rows = await db.as(user(bob), "select * from public.user_state");
    expect(rows).toEqual([]);
  });

  it("refuses a row written for another user", async () => {
    expect(await sqlState(db.as(user(bob), insertState, [ada, "jsnotes:planted", "1"]))).toBe("42501");
  });

  it("does not let another user change or delete a row", async () => {
    const changed = await db.as(
      user(bob),
      "update public.user_state set value = '0' where user_id = $1 returning key",
      [ada]
    );
    const removed = await db.as(user(bob), "delete from public.user_state where user_id = $1 returning key", [ada]);
    expect(changed).toEqual([]);
    expect(removed).toEqual([]);
    const [{ count }] = await db.admin<{ count: number }>(
      "select count(*)::int as count from public.user_state where user_id = $1",
      [ada]
    );
    expect(count).toBe(1);
  });

  it("refuses anon outright", async () => {
    expect(await sqlState(db.as(anon, "select * from public.user_state"))).toBe("42501");
  });

  it("rejects a value over 2,000,000 bytes with a check violation", async () => {
    expect(await sqlState(db.as(user(bob), insertState, [bob, "jsnotes:huge", jsonString(2_000_001)]))).toBe("23514");
  });

  it("rejects writes past the 5 MiB total per account", async () => {
    const chunk = jsonString(1_900_000);
    await db.as(user(bob), insertState, [bob, "groundwork:one", chunk]);
    await db.as(user(bob), insertState, [bob, "groundwork:two", chunk]);
    const error = db.as(user(bob), insertState, [bob, "groundwork:three", chunk]);
    expect(await sqlError(error)).toContain("user_state size limit reached");
    expect(await sqlState(db.as(user(bob), insertState, [bob, "groundwork:three", chunk]))).toBe("23514");
  });

  it("rejects keys outside the synced prefixes", async () => {
    expect(await sqlState(db.as(user(bob), insertState, [bob, "other:key", "1"]))).toBe("23514");
  });
});

describe("profiles", () => {
  it("shows a user only their own profile", async () => {
    const rows = await db.as<{ id: string }>(user(bob), "select id from public.profiles");
    expect(rows.map((r) => r.id)).toEqual([bob]);
  });

  it("lets a user rename themselves but not change their plan", async () => {
    await db.as(user(ada), "update public.profiles set display_name = 'Ada L' where id = $1", [ada]);
    expect(await sqlState(db.as(user(ada), "update public.profiles set plan = 'pro' where id = $1", [ada]))).toBe(
      "42501"
    );
    const [profile] = await db.admin<{ display_name: string; plan: string }>(
      "select display_name, plan from public.profiles where id = $1",
      [ada]
    );
    expect(profile).toEqual({ display_name: "Ada L", plan: "free" });
  });

  it("does not let one user rename another", async () => {
    const rows = await db.as(
      user(bob),
      "update public.profiles set display_name = 'Hacked' where id = $1 returning id",
      [ada]
    );
    expect(rows).toEqual([]);
  });
});

describe("second step", () => {
  beforeAll(async () => {
    await db.as(user(dee), insertState, [dee, "jsnotes:progress", "{}"]);
    await db.admin("insert into auth.mfa_factors (user_id, status) values ($1, 'verified')", [dee]);
  });

  it("hides a user's own rows until they finish the second step", async () => {
    expect(await db.as(user(dee, "aal1"), "select key from public.user_state")).toEqual([]);
    expect(await db.as(user(dee, "aal2"), "select key from public.user_state")).toEqual([{ key: "jsnotes:progress" }]);
  });

  it("stops account deletion at the first step", async () => {
    expect(await sqlError(db.as(user(dee, "aal1"), "select public.delete_my_account()"))).toBe("insufficient_aal");
  });
});

describe("account deletion", () => {
  it("removes the caller's auth user, profile and state", async () => {
    const gone = await db.createUser("gone@example.com");
    await db.as(user(gone), insertState, [gone, "jsnotes:progress", "{}"]);
    await db.as(user(gone), "select public.delete_my_account()");
    const [left] = await db.admin<{ users: number; profiles: number; state: number }>(
      `select (select count(*)::int from auth.users where id = $1) as users,
              (select count(*)::int from public.profiles where id = $1) as profiles,
              (select count(*)::int from public.user_state where user_id = $1) as state`,
      [gone]
    );
    expect(left).toEqual({ users: 0, profiles: 0, state: 0 });
  });

  it("is not callable by anon", async () => {
    expect(await sqlState(db.as(anon, "select public.delete_my_account()"))).toBe("42501");
  });
});

describe("avatar storage", () => {
  const insertAvatar = "insert into storage.objects (bucket_id, name, owner_id) values ('avatars', $1, $2)";

  it("lets a user upload into their own folder", async () => {
    await db.as(user(ada), insertAvatar, [`${ada}/avatar-1766400000000.webp`, ada]);
    const rows = await db.as<{ name: string }>(user(ada), "select name from storage.objects");
    expect(rows).toEqual([{ name: `${ada}/avatar-1766400000000.webp` }]);
  });

  it("refuses an upload into another user's folder", async () => {
    expect(await sqlState(db.as(user(bob), insertAvatar, [`${ada}/avatar-1766400000001.webp`, bob]))).toBe("42501");
  });

  it("hides another user's avatars", async () => {
    expect(await db.as(user(bob), "select name from storage.objects")).toEqual([]);
  });

  it("caps each user at three avatar files", async () => {
    await db.as(user(ada), insertAvatar, [`${ada}/avatar-1766400000002.webp`, ada]);
    await db.as(user(ada), insertAvatar, [`${ada}/avatar-1766400000003.webp`, ada]);
    expect(await sqlState(db.as(user(ada), insertAvatar, [`${ada}/avatar-1766400000004.webp`, ada]))).toBe("42501");
  });
});

describe("service role", () => {
  it("reads every account's state and is the one role that sets a plan", async () => {
    const rows = await db.as<{ user_id: string }>(serviceRole, "select distinct user_id from public.user_state");
    expect(rows.map((r) => r.user_id)).toEqual(expect.arrayContaining([ada, bob]));
    await db.as(serviceRole, "update public.profiles set plan = 'pro' where id = $1", [bob]);
    const [profile] = await db.admin<{ plan: string }>("select plan from public.profiles where id = $1", [bob]);
    expect(profile.plan).toBe("pro");
  });

  it("alone can run the server-side jobs", async () => {
    expect(await sqlState(db.as(user(ada), "select public.site_check_record(true, 'ok')"))).toBe("42501");
    expect(await sqlState(db.as(user(ada), "select public.push_jobs()"))).toBe("42501");
    expect(await db.rpc(serviceRole, "public.site_check_record", [true, "ok"])).toMatchObject({ alert: false });
    expect(await db.rpc(serviceRole, "public.push_jobs")).toBeTruthy();
  });
});
