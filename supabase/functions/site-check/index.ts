import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://groundwork.austincoders.com";
const CHECKS = ["/", "/api/daily?day=", "/questions"];
const env = (name: string): string => Deno.env.get(name) ?? "";

function today(): string {
  return new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
}

async function probe(path: string): Promise<string | null> {
  const url = `${SITE}${path === "/api/daily?day=" ? `${path}${today()}` : path}`;
  const started = Date.now();
  try {
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12_000) });
    await res.body?.cancel();
    const ms = Date.now() - started;
    if (res.status !== 200) return `${path} answered ${res.status}`;
    if (ms > 8000) return `${path} took ${ms} ms`;
    return null;
  } catch (err) {
    return `${path} failed: ${(err as Error).message.slice(0, 120)}`;
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const { data: config, error: configError } = await db.rpc("push_config");
  const tick = (config as { tick?: string } | null)?.tick;
  if (configError || !tick || req.headers.get("x-push-secret") !== tick)
    return new Response("Forbidden", { status: 403 });

  let problems = (await Promise.all(CHECKS.map(probe))).filter((p): p is string => p !== null);
  if (problems.length) {
    await new Promise((r) => setTimeout(r, 20_000));
    problems = (await Promise.all(CHECKS.map(probe))).filter((p): p is string => p !== null);
  }
  const ok = problems.length === 0;
  const detail = problems.join("; ");
  const { data, error } = await db.rpc("site_check_record", { ok, detail });
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  const result = data as { alert?: boolean; recovered?: boolean; to?: string[] };

  let mailed = false;
  const key = env("RESEND_API_KEY");
  if (result.alert && key && result.to?.length) {
    const subject = result.recovered ? "Groundwork is back up" : "Groundwork looks down";
    const text = result.recovered
      ? `All checks pass again (${new Date().toISOString()}).\n\n${SITE}`
      : `Checks failed twice, 20 seconds apart:\n\n${problems.map((p) => `- ${p}`).join("\n")}\n\nVercel: https://vercel.com/dashboard\nSupabase: https://supabase.com/dashboard/project/wlyfdbfqwwqvfbfxmeay`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env("ALERT_FROM") || env("EMAIL_FROM") || "Groundwork <alerts@austincoders.com>",
        to: result.to,
        subject,
        text,
      }),
    });
    mailed = res.ok;
  }

  return new Response(JSON.stringify({ ok, problems, alert: result.alert ?? false, mailed }), {
    headers: { "content-type": "application/json" },
  });
});
