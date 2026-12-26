import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { buildPersistentCookieOptions } from "@/lib/supabase/cookies";

export function isSupabaseAuthConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "";
  return Boolean(url && key && key !== "[SENSITIVE]" && url !== "[SENSITIVE]");
}

export function createClient() {
  const cookieStore = cookies();
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  if (!url || !url.startsWith("http") || url.includes("[SENSITIVE]")) {
    url = "https://placeholder.supabase.co";
  }
  let key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "";
  if (!key || key.includes("[SENSITIVE]")) {
    key = "placeholder-anon-key";
  }

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, buildPersistentCookieOptions(name, value, options));
          });
        } catch {
          // Handled if called from Server Component
        }
      },
    },
  });
}
