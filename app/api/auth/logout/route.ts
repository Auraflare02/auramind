import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function clearSupabaseAuthCookies() {
  const cookieStore = cookies();
  for (const c of cookieStore.getAll()) {
    if (c.name.startsWith("sb-")) {
      try {
        cookieStore.set({ name: c.name, value: "", path: "/", maxAge: 0 });
      } catch {
        // Ignore if headers already sent
      }
    }
  }
}

export async function POST() {
  try {
    const supabase = createClient();
    await supabase.auth.signOut();
    clearSupabaseAuthCookies();
    return NextResponse.json({ ok: true, message: "Signed out successfully." });
  } catch (err: any) {
    clearSupabaseAuthCookies();
    return NextResponse.json({ error: err.message || "Failed to sign out." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    await supabase.auth.signOut();
    clearSupabaseAuthCookies();
    const url = new URL(request.url);
    return NextResponse.redirect(new URL("/login", url.origin));
  } catch {
    clearSupabaseAuthCookies();
    const url = new URL(request.url);
    return NextResponse.redirect(new URL("/login", url.origin));
  }
}
