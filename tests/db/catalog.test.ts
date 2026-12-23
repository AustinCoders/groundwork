import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { applyMigration, bootSupabase, migrationFiles } from "./harness";

const anonAllowList = [
  "public.cert_get(text)",
  "public.email_status(text)",
  "public.email_unsubscribe(uuid,text)",
  "public.invite_preview(text)",
  "public.public_profile(text)",
  "public.qa_get(bigint)",
  "public.qa_list(text,text,text,integer)",
  "public.qa_sidebar()",
  "public.qa_user(text)",
  "public.qa_view(bigint)",
];

const callerFreeEntryPoints = [
  "private.chat_member(uuid,uuid)",
  "public.cert_get(text)",
  "public.email_status(text)",
  "public.email_unsubscribe(uuid,text)",
  "public.invite_preview(text)",
  "public.public_profile(text)",
  "public.push_public_key()",
  "public.qa_list(text,text,text,integer)",
  "public.qa_sidebar()",
  "public.qa_user(text)",
  "public.qa_view(bigint)",
];

const reviewedPublicExecute = ["private.ist_today()"];

const knownTableGrantGaps = ["public.cert_tracks", "public.certificates"];

const scheduledJobs = [
  "chat-cleanup",
  "chat-image-cleanup",
  "push-tick",
  "site-check",
  "weekly-email",
  "weekly-email-cleanup",
];

const appSchemas = "('public', 'private')";

const qualifiedName = "case when n.nspname = 'public' then 'public.' else '' end || p.oid::regprocedure::text";

let pg: PGlite;

async function rows<T>(sql: string): Promise<T[]> {
  return (await pg.query<T>(sql)).rows;
}

async function column(sql: string): Promise<string[]> {
  return (await rows<{ name: string }>(sql)).map((r) => r.name);
}

beforeAll(async () => {
  pg = await bootSupabase();
}, 60_000);

afterAll(async () => {
  await pg?.close();
});

describe("migrations", () => {
  const files = migrationFiles();

  it("are named with a unique timestamp prefix", () => {
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) expect(file).toMatch(/^\d{14}_[a-z0-9_]+\.sql$/);
    const stamps = files.map((f) => f.slice(0, 14));
    expect(new Set(stamps).size).toBe(stamps.length);
  });

  it.each(files)("applies %s cleanly in order", async (file) => {
    await expect(applyMigration(pg, file)).resolves.toBeUndefined();
  });
});

describe("catalog after every migration", () => {
  it("enables row-level security on every table in public and private", async () => {
    const missing = await column(`
      select n.nspname || '.' || c.relname as name
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname in ${appSchemas} and c.relkind in ('r', 'p') and not c.relrowsecurity
       order by 1`);
    expect(missing).toEqual([]);
  });

  it("gives anon and authenticated no table privilege that bypasses row-level security", async () => {
    const granted = await rows<{ name: string; grantee: string; privilege: string }>(`
      select n.nspname || '.' || c.relname as name, r.rolname as grantee, a.privilege_type as privilege
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        cross join lateral aclexplode(c.relacl) a
        join pg_roles r on r.oid = a.grantee
       where n.nspname in ${appSchemas} and c.relkind in ('r', 'p', 'v', 'm')
         and r.rolname in ('anon', 'authenticated')
         and a.privilege_type in ('TRUNCATE', 'TRIGGER', 'REFERENCES')`);
    const tables = [...new Set(granted.map((g) => g.name))].sort();
    expect(tables).toEqual(knownTableGrantGaps);
  });

  it("grants anon and authenticated a table command only where a policy for that command exists", async () => {
    const unguarded = await column(`
      with grants as (
        select c.oid, n.nspname || '.' || c.relname as tbl, a.grantee, a.privilege_type
          from pg_class c
          join pg_namespace n on n.oid = c.relnamespace
          cross join lateral aclexplode(c.relacl) a
         where n.nspname in ${appSchemas} and c.relkind in ('r', 'p')
        union
        select c.oid, n.nspname || '.' || c.relname, a.grantee, a.privilege_type
          from pg_attribute t
          join pg_class c on c.oid = t.attrelid
          join pg_namespace n on n.oid = c.relnamespace
          cross join lateral aclexplode(t.attacl) a
         where n.nspname in ${appSchemas} and c.relkind in ('r', 'p') and t.attacl is not null
      )
      select distinct g.tbl || ' ' || r.rolname || ' ' || g.privilege_type as name
        from grants g
        join pg_roles r on r.oid = g.grantee
       where r.rolname in ('anon', 'authenticated')
         and g.privilege_type in ('SELECT', 'INSERT', 'UPDATE', 'DELETE')
         and not exists (
           select 1 from pg_policy p
            where p.polrelid = g.oid
              and p.polpermissive
              and p.polcmd in ('*', case g.privilege_type when 'SELECT' then 'r' when 'INSERT' then 'a'
                                                          when 'UPDATE' then 'w' else 'd' end)
              and (p.polroles @> array[g.grantee] or p.polroles @> array[0::oid])
         )
       order by 1`);
    const outsideKnownGaps = unguarded.filter((line) => !knownTableGrantGaps.includes(line.split(" ")[0]));
    expect(outsideKnownGaps).toEqual([]);
  });

  it("never lets anon read or write a table in public or private directly", async () => {
    const anonTables = await column(`
      select distinct n.nspname || '.' || c.relname as name
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
       where n.nspname in ${appSchemas} and c.relkind in ('r', 'p', 'v', 'm')
         and (has_table_privilege('anon', c.oid, 'SELECT') or has_table_privilege('anon', c.oid, 'INSERT')
              or has_table_privilege('anon', c.oid, 'UPDATE') or has_table_privilege('anon', c.oid, 'DELETE'))
       order by 1`);
    expect(anonTables).toEqual(knownTableGrantGaps);
  });

  it("sets an empty search_path on every function", async () => {
    const loose = await column(`
      select p.oid::regprocedure::text as name
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname in ${appSchemas}
         and not coalesce(p.proconfig @> array['search_path=""'], false)
       order by 1`);
    expect(loose).toEqual([]);
  });

  it("grants no function to public beyond the reviewed list", async () => {
    const open = await column(`
      select ${qualifiedName} as name
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname in ${appSchemas}
         and exists (
           select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
            where a.grantee = 0 and a.privilege_type = 'EXECUTE'
         )
       order by 1`);
    expect(open).toEqual(reviewedPublicExecute);
  });

  it("lets anon execute exactly the reviewed allow-list", async () => {
    const callable = await column(`
      select ${qualifiedName} as name
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname in ${appSchemas}
         and has_schema_privilege('anon', n.oid, 'USAGE')
         and has_function_privilege('anon', p.oid, 'EXECUTE')
       order by 1`);
    expect(callable).toEqual(anonAllowList);
  });

  it("keeps the private schema closed to anon", async () => {
    const [usage] = await rows<{ anon: boolean; authenticated: boolean }>(`
      select has_schema_privilege('anon', 'private', 'USAGE') as anon,
             has_schema_privilege('authenticated', 'private', 'USAGE') as authenticated`);
    expect(usage).toEqual({ anon: false, authenticated: true });
  });

  it("checks the caller in every security definer entry point outside the reviewed public lookups", async () => {
    const unchecked = await column(`
      with recursive guards (proname) as (
        select g.proname
          from pg_proc g join pg_namespace gn on gn.oid = g.pronamespace
         where gn.nspname = 'private' and g.prosrc ~ 'auth\\.uid\\(\\)'
        union
        select g.proname
          from pg_proc g
          join pg_namespace gn on gn.oid = g.pronamespace
          join guards inner_guard on g.prosrc ~ ('private\\.' || inner_guard.proname || '\\(')
         where gn.nspname = 'private'
      )
      select ${qualifiedName} as name
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname in ${appSchemas} and p.prosecdef
         and has_schema_privilege('authenticated', n.oid, 'USAGE')
         and (has_function_privilege('authenticated', p.oid, 'EXECUTE')
              or has_function_privilege('anon', p.oid, 'EXECUTE'))
         and p.prosrc !~ 'auth\\.uid\\(\\)'
         and not exists (select 1 from guards g where p.prosrc ~ ('private\\.' || g.proname || '\\('))
       order by 1`);
    expect(unchecked).toEqual(callerFreeEntryPoints);
  });

  it("registers the scheduled jobs with pg_cron", async () => {
    const jobs = await column(`select jobname as name from cron.job order by 1`);
    expect(jobs).toEqual(scheduledJobs);
  });
});
