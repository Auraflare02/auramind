import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseAuthConfigured } from "@/lib/supabase/server";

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

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: "",
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value: "",
            ...options,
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
      return NextResponse.redirect(redirectUrl);
    }

    // Authenticated user attempting to access login/signup
    if (user && isAuthRoute) {
      const requestedNext = request.nextUrl.searchParams.get("next") || request.nextUrl.searchParams.get("redirect");
      const safeDest =
        requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("://")
          ? requestedNext
          : "/dashboard";
      return NextResponse.redirect(new URL(safeDest, request.url));
    }
  } catch {
    // Session parsing error handled gracefully
  }

  return response;
}
