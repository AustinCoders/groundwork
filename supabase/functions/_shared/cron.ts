import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";

export type PushConfig = Partial<Record<"tick" | "public" | "private" | "subject", string>>;

export type CronAccess = { ok: true; config: PushConfig } | { ok: false; response: Response };

export const env = (name: string): string => Deno.env.get(name) ?? "";

export function serviceClient(): SupabaseClient {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
}

export function sameSecret(given: string | null, expected: string): boolean {
  const encoder = new TextEncoder();
  const a = encoder.encode(given ?? "");
  const b = encoder.encode(expected);
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
}

export async function checkCronSecret(req: Request, db: SupabaseClient): Promise<CronAccess> {
  const { data, error } = await db.rpc("push_config");
  const config = (data ?? {}) as PushConfig;
  if (error || !config.tick || !sameSecret(req.headers.get("x-push-secret"), config.tick)) {
    return { ok: false, response: new Response("Forbidden", { status: 403 }) };
  }
  return { ok: true, config };
}
