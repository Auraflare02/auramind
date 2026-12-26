import { createClient, isSupabaseAuthConfigured } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const REFRESH_THRESHOLD_SECONDS = 25 * 60; // Refresh proactively when < 25 mins remain on 1h JWT

export async function GET() {
  const headers = {
    "Cache-Control": "no-store, no-cache, must-revalidate",
  };

  try {
    if (!isSupabaseAuthConfigured()) {
      return NextResponse.json({ authenticated: false, refreshed: false }, { status: 200, headers });
    }

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ authenticated: false, refreshed: false }, { status: 200, headers });
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    const expiresAt = session.expires_at ?? 0;
    const secondsLeft = expiresAt - nowSeconds;

    if (!expiresAt || secondsLeft <= REFRESH_THRESHOLD_SECONDS) {
      const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
      if (!refreshError && refreshed.session) {
        return NextResponse.json(
          {
            authenticated: true,
            refreshed: true,
            expiresAt: refreshed.session.expires_at ?? null,
          },
          { status: 200, headers }
        );
      }
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    return NextResponse.json(
      {
        authenticated: Boolean(user),
        refreshed: false,
        expiresAt: session.expires_at ?? null,
      },
      { status: 200, headers }
    );
  } catch {
    return NextResponse.json({ authenticated: false, refreshed: false }, { status: 200, headers });
  }
}
