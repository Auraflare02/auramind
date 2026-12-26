import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseAuthConfigured } from "@/lib/supabase/server";
import { buildPersistentCookieOptions } from "@/lib/supabase/cookies";

function copyResponseCookies(source: NextResponse, target: NextResponse) {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const PROTECTED_ROUTE_PREFIXES = [
    "/dashboard",
    "/settings",
    "/checkout",
    "/beta/checkout",
    "/payment",
    "/goal",
    "/chat",
    "/friends",
    "/community",
  ];
  const pathname = request.nextUrl.pathname;
  const nextTarget = `${pathname}${request.nextUrl.search || ""}`;
  const isProtectedRoute = PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthRoute = pathname === "/login" || pathname === "/signup";

  // Keep-alive endpoint manages its own single-flight refresh atomically
  if (pathname === "/api/auth/keepalive") {
    return response;
  }

  if (!isSupabaseAuthConfigured()) {
    if (isProtectedRoute) {
      const redirectUrl = new URL("/login", request.url);
      if (nextTarget !== "/dashboard") {
        redirectUrl.searchParams.set("next", nextTarget);
      }
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "";

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || request.nextUrl.host;
  const isLocal = host.includes("localhost") || host.includes("127.0.0.1");
  const isSecure = !isLocal && (request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https" || process.env.NODE_ENV === "production");

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(
              name,
              value,
              buildPersistentCookieOptions(name, value, options, isSecure)
            );
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Unauthenticated user attempting to access protected route
    if (!user && isProtectedRoute) {
      const redirectUrl = new URL("/login", request.url);
      if (nextTarget !== "/dashboard") {
        redirectUrl.searchParams.set("next", nextTarget);
      }
      const redirectResponse = NextResponse.redirect(redirectUrl);
      copyResponseCookies(response, redirectResponse);
      return redirectResponse;
    }

    // Authenticated user attempting to access login/signup
    if (user && isAuthRoute) {
      const requestedNext =
        request.nextUrl.searchParams.get("next") ||
        request.nextUrl.searchParams.get("redirect");
      const safeDest =
        requestedNext &&
        requestedNext.startsWith("/") &&
        !requestedNext.startsWith("//") &&
        !requestedNext.includes("://")
          ? requestedNext
          : "/dashboard";
      const redirectResponse = NextResponse.redirect(new URL(safeDest, request.url));
      copyResponseCookies(response, redirectResponse);
      return redirectResponse;
    }
  } catch {
    // Session parsing error handled gracefully without wiping user cookies
  }

  return response;
}
