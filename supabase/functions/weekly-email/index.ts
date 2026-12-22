import { createClient } from "npm:@supabase/supabase-js@2";

import { type Digest, render, SITE } from "./render.ts";

const env = (name: string): string => Deno.env.get(name) ?? "";

async function unsubscribe(token: string): Promise<boolean> {
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const { data } = await db.rpc("email_unsubscribe", { token, kind: "weekly" });
  return (data as { status?: string } | null)?.status === "ok";
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const unsub = url.searchParams.get("unsub") ?? "";
  if (unsub) {
    if (req.method !== "POST") return Response.redirect(`${SITE}/unsubscribe?t=${encodeURIComponent(unsub)}`, 303);
    if (!/^[0-9a-f-]{36}$/i.test(unsub)) return new Response("Bad token", { status: 400 });
    const ok = await unsubscribe(unsub);
    return new Response(ok ? "Unsubscribed" : "Not found", { status: ok ? 200 : 404 });
  }

  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const { data: config, error: configError } = await db.rpc("push_config");
  const tick = (config as { tick?: string } | null)?.tick;
  if (configError || !tick || req.headers.get("x-push-secret") !== tick)
    return new Response("Forbidden", { status: 403 });

  const key = env("RESEND_API_KEY");
  if (!key) return new Response("RESEND_API_KEY missing", { status: 500 });
  const from = env("EMAIL_FROM") || "Groundwork <weekly@austincoders.com>";
  const replyTo = env("EMAIL_REPLY_TO") || "help@austincoders.com";
  const fnBase = `${env("SUPABASE_URL")}/functions/v1/weekly-email`;

  const started = Date.now();
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];
  while (Date.now() - started < 45_000) {
    const { data, error } = await db.rpc("weekly_batch", { lim: 100 });
    if (error) return new Response(JSON.stringify({ error: error.message, sent }), { status: 500 });
    const batch = (Array.isArray(data) ? data : []) as Digest[];
    if (batch.length === 0) break;

    const payload = batch.map((d) => {
      const unsubPage = `${SITE}/unsubscribe?t=${d.token}`;
      const { subject, html, text } = render(d, unsubPage);
      return {
        from,
        to: [d.email],
        reply_to: replyTo,
        subject,
        html,
        text,
        headers: {
          "List-Unsubscribe": `<${fnBase}?unsub=${d.token}>, <mailto:${replyTo}?subject=unsubscribe>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      };
    });

    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      failed += batch.length;
      errors.push(`${res.status} ${(await res.text()).slice(0, 300)}`);
      break;
    }
    const { error: markError } = await db.rpc("weekly_mark_sent", { ids: batch.map((d) => d.id), wk: batch[0].week });
    if (markError) {
      errors.push(markError.message);
      break;
    }
    sent += batch.length;
    await new Promise((r) => setTimeout(r, 600));
  }

  return new Response(JSON.stringify({ sent, failed, errors }), {
    status: errors.length ? 502 : 200,
    headers: { "content-type": "application/json" },
  });
});
