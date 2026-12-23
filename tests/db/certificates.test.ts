import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anon, createDatabase, sqlState, user, type TestDatabase } from "./harness";

type Issued = {
  status: string;
  missing?: number;
  total?: number;
  certificate?: { code: string; name: string; track: string; chapters: number; revoked: boolean };
};

let db: TestDatabase;
let ada: string;
let bob: string;
let gitChapters: string[];
let code: string;

async function syncProgress(who: string, chapters: string[]) {
  const value = { chapters: Object.fromEntries(chapters.map((id) => [id, 1766400000000])) };
  await db.as(
    user(who),
    `insert into public.user_state (user_id, key, value, client_at) values ($1, 'jsnotes:progress', $2::jsonb, 1)
     on conflict (user_id, key) do update set value = excluded.value, client_at = excluded.client_at + 1`,
    [who, JSON.stringify(value)]
  );
}

beforeAll(async () => {
  db = await createDatabase();
  ada = await db.createUser("ada@example.com");
  bob = await db.createUser("bob@example.com");
  const [track] = await db.admin<{ chapters: string[] }>("select chapters from public.cert_tracks where id = 'git'");
  gitChapters = track.chapters;
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("cert_issue", () => {
  it("is not callable by anon", async () => {
    expect(await sqlState(db.as(anon, "select public.cert_issue('git', 'Ada Lovelace')"))).toBe("42501");
  });

  it("answers not_found for an unknown track and bad_name for a name with markup", async () => {
    expect(await db.rpc<Issued>(user(ada), "public.cert_issue", ["cobol", "Ada Lovelace"])).toEqual({
      status: "not_found",
    });
    expect(await db.rpc<Issued>(user(ada), "public.cert_issue", ["git", "<b>Ada</b>"])).toEqual({ status: "bad_name" });
  });

  it("returns incomplete with nothing synced", async () => {
    expect(await db.rpc<Issued>(user(ada), "public.cert_issue", ["git", "Ada Lovelace"])).toEqual({
      status: "incomplete",
      missing: gitChapters.length,
      total: gitChapters.length,
    });
  });

  it("returns incomplete while one chapter is missing", async () => {
    await syncProgress(ada, gitChapters.slice(1));
    expect(await db.rpc<Issued>(user(ada), "public.cert_issue", ["git", "Ada Lovelace"])).toMatchObject({
      status: "incomplete",
      missing: 1,
    });
  });

  it("issues once every track chapter is in jsnotes:progress", async () => {
    await syncProgress(ada, gitChapters);
    const issued = await db.rpc<Issued>(user(ada), "public.cert_issue", ["git", "  Ada   Lovelace "]);
    expect(issued.status).toBe("issued");
    expect(issued.certificate).toMatchObject({
      name: "Ada Lovelace",
      track: "git",
      chapters: gitChapters.length,
      revoked: false,
    });
    code = issued.certificate?.code as string;
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{10}$/);
  });

  it("is idempotent: asking again returns the same certificate", async () => {
    const again = await db.rpc<Issued>(user(ada), "public.cert_issue", ["git", "Ada Lovelace"]);
    expect(again.certificate?.code).toBe(code);
    const [{ count }] = await db.admin<{ count: number }>(
      "select count(*)::int as count from public.certificates where user_id = $1",
      [ada]
    );
    expect(count).toBe(1);
  });

  it("does not count another user's progress", async () => {
    expect(await db.rpc<Issued>(user(bob), "public.cert_issue", ["git", "Bob Builder"])).toMatchObject({
      status: "incomplete",
      missing: gitChapters.length,
    });
  });
});

describe("cert_get", () => {
  it("works for anon, in any letter case", async () => {
    const found = await db.rpc<Issued>(anon, "public.cert_get", [code]);
    expect(found).toMatchObject({ status: "ok", certificate: { code, name: "Ada Lovelace", track: "git" } });
    expect(await db.rpc<Issued>(anon, "public.cert_get", [code.toLowerCase()])).toMatchObject({ status: "ok" });
  });

  it("answers not_found for an unknown code", async () => {
    expect(await db.rpc<Issued>(anon, "public.cert_get", ["ZZZZZZZZZZ"])).toEqual({ status: "not_found" });
  });
});

describe("cert_status", () => {
  it("lists only the caller's certificates", async () => {
    const mine = await db.rpc<{ mine: unknown[] }>(user(ada), "public.cert_status");
    const theirs = await db.rpc<{ mine: unknown[] }>(user(bob), "public.cert_status");
    expect(mine.mine).toHaveLength(1);
    expect(theirs.mine).toEqual([]);
  });
});

describe("certificate tables", () => {
  it("refuse direct reads, because no role but the owner holds a table grant", async () => {
    expect(await sqlState(db.as(user(ada), "select * from public.certificates"))).toBe("42501");
    expect(await sqlState(db.as(anon, "select * from public.cert_tracks"))).toBe("42501");
  });

  it("refuse direct inserts", async () => {
    expect(
      await sqlState(
        db.as(
          user(bob),
          "insert into public.certificates (code, user_id, track, name, chapters) values ('HHHHHHHHHH', $1, 'git', 'Bob', 18)",
          [bob]
        )
      )
    ).toBe("42501");
  });

  it("cannot be emptied by anon with truncate", async () => {
    expect(await sqlState(db.as(anon, "truncate public.certificates"))).toBe("42501");
    const [{ count }] = await db.admin<{ count: number }>("select count(*)::int as count from public.certificates");
    expect(count).toBe(1);
  });
});
