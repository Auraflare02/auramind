import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const CANONICAL_HOST = "auramind-vert.vercel.app";
const DEPRECATED_HOST = "theauramind.dpdns.org";

export async function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const pathname = request.nextUrl.pathname;

  // Redirect deprecated custom domain to canonical Vercel production URL
  if (host.includes(DEPRECATED_HOST)) {
    const targetUrl = new URL(request.url);
    targetUrl.protocol = "https:";
    targetUrl.host = CANONICAL_HOST;

    // For auth callbacks, webhooks, and API routes, use 307 Temporary Redirect to preserve query parameters & method
    if (
      pathname.startsWith("/auth/callback") ||
      pathname.startsWith("/api/auth") ||
      pathname.startsWith("/api/webhooks") ||
      pathname.startsWith("/api/cron")
    ) {
      return NextResponse.redirect(targetUrl, 307);
    }

    return NextResponse.redirect(targetUrl, 301);
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images, robots, sitemap, html, xml (.svg, .png, .jpg, .jpeg, .gif, .webp, .html, .ico, .txt, .xml)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|html|xml)$).*)",
  ],
};
