import type { SupabaseClient } from "@supabase/supabase-js";
import { AUTH_STORAGE_KEY, accountConfig } from "@/lib/account/config";
import type { Database } from "@/lib/account/database.types";

let pending: Promise<SupabaseClient<Database> | null> | null = null;

export function accountClient(): Promise<SupabaseClient<Database> | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  const config = accountConfig();
  if (!config) return Promise.resolve(null);
  if (!pending) {
    pending = import("@supabase/supabase-js")
      .then(({ createClient }) =>
        createClient<Database>(config.url, config.key, {
          auth: {
            flowType: "pkce",
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            storageKey: AUTH_STORAGE_KEY,
          },
          global: { headers: { "x-client-info": "groundwork-web" } },
        })
      )
      .catch(() => {
        pending = null;
        return null;
      });
  }
  return pending;
}
