import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { stubExtensions, supabaseStubSql } from "./supabase-stubs";

export const migrationsDir = join(process.cwd(), "supabase", "migrations");

export function migrationFiles(): string[] {
  return readdirSync(migrationsDir)
    .filter((name) => name.endsWith(".sql"))
    .sort();
}

export type Actor =
  { role: "anon" } | { role: "service_role" } | { role: "authenticated"; id: string; aal?: "aal1" | "aal2" };

export const anon: Actor = { role: "anon" };
export const serviceRole: Actor = { role: "service_role" };

export function user(id: string, aal: "aal1" | "aal2" = "aal1"): Actor {
  return { role: "authenticated", id, aal };
}

type Row = Record<string, unknown>;

export interface TestDatabase {
  pg: PGlite;
  admin<T = Row>(sql: string, params?: unknown[]): Promise<T[]>;
  as<T = Row>(actor: Actor, sql: string, params?: unknown[], context?: RequestContext): Promise<T[]>;
  rpc<T = unknown>(actor: Actor, fn: string, args?: unknown[]): Promise<T>;
  createUser(email: string, meta?: Record<string, unknown>): Promise<string>;
  close(): Promise<void>;
}

export interface RequestContext {
  headers?: Record<string, string>;
  settings?: Record<string, string>;
}

export interface CreateOptions {
  migrations?: string[];
}

function claimsFor(actor: Actor): Record<string, unknown> {
  if (actor.role === "authenticated") return { sub: actor.id, role: "authenticated", aal: actor.aal ?? "aal1" };
  return { role: actor.role };
}

async function actAs(tx: Transaction, actor: Actor, context: RequestContext) {
  const settings: Record<string, string> = {
    "request.jwt.claims": JSON.stringify(claimsFor(actor)),
    "request.headers": JSON.stringify(context.headers ?? {}),
    ...context.settings,
  };
  for (const [name, value] of Object.entries(settings)) {
    await tx.query("select set_config($1, $2, true)", [name, value]);
  }
  await tx.exec(`set local role ${actor.role}`);
}

async function installStubExtensions(pg: PGlite) {
  const dir = `${pg.Module.WASM_PREFIX}/share/postgresql/extension`;
  for (const [name, files] of Object.entries(stubExtensions)) {
    pg.Module.FS.writeFile(`${dir}/${name}.control`, files.control);
    pg.Module.FS.writeFile(`${dir}/${name}--1.0.sql`, files.script);
  }
}

export async function bootSupabase(): Promise<PGlite> {
  const pg = await PGlite.create({ extensions: { pgcrypto } });
  await installStubExtensions(pg);
  await pg.exec(supabaseStubSql);
  return pg;
}

export async function applyMigration(pg: PGlite, file: string) {
  const sql = readFileSync(join(migrationsDir, file), "utf8");
  await pg.transaction(async (tx) => {
    await tx.exec(sql);
  });
}

export async function createDatabase(options: CreateOptions = {}): Promise<TestDatabase> {
  const pg = await bootSupabase();
  for (const file of options.migrations ?? migrationFiles()) await applyMigration(pg, file);

  const admin = async <T = Row>(sql: string, params: unknown[] = []) => (await pg.query<T>(sql, params)).rows;

  const as = <T = Row>(actor: Actor, sql: string, params: unknown[] = [], context: RequestContext = {}) =>
    pg.transaction(async (tx) => {
      await actAs(tx, actor, context);
      return (await tx.query<T>(sql, params)).rows;
    });

  const rpc = async <T = unknown>(actor: Actor, fn: string, args: unknown[] = []) => {
    const placeholders = args.map((_, i) => `$${i + 1}`).join(", ");
    const rows = await as<{ result: T }>(actor, `select ${fn}(${placeholders}) as result`, args);
    return rows[0].result;
  };

  let count = 0;
  const createUser = async (email: string, meta: Record<string, unknown> = {}) => {
    count += 1;
    const rows = await admin<{ id: string }>(
      `insert into auth.users (email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at)
       values ($1, 'hash', now(), $2, now() - interval '30 days') returning id`,
      [email, JSON.stringify({ display_name: `Member ${count}`, ...meta })]
    );
    return rows[0].id;
  };

  return { pg, admin, as, rpc, createUser, close: () => pg.close() };
}

export async function sqlState(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (error) {
    return (error as { code?: string }).code ?? String(error);
  }
}

export async function sqlError(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return "";
  } catch (error) {
    return (error as Error).message;
  }
}
