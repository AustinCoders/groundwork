import { createClient } from "npm:@supabase/supabase-js@2";

const BUCKET = "chat-images";
const BATCH = 100;
const env = (name: string): string => Deno.env.get(name) ?? "";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
  const { data: config, error: configError } = await db.rpc("push_config");
  const tick = (config as { tick?: string } | null)?.tick;
  if (configError || !tick || req.headers.get("x-push-secret") !== tick)
    return new Response("Forbidden", { status: 403 });

  const { data, error } = await db.rpc("chat_images_stale");
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  const names = (Array.isArray(data) ? data : []).filter((n): n is string => typeof n === "string" && n.length > 0);

  let removed = 0;
  const failed: string[] = [];
  for (let i = 0; i < names.length; i += BATCH) {
    const chunk = names.slice(i, i + BATCH);
    const { data: gone, error: removeError } = await db.storage.from(BUCKET).remove(chunk);
    if (removeError) failed.push(removeError.message.slice(0, 120));
    else removed += gone?.length ?? 0;
  }

  return new Response(JSON.stringify({ found: names.length, removed, failed }), {
    headers: { "content-type": "application/json" },
  });
});
