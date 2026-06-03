import { NextResponse, type NextRequest } from "next/server";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/constants";
import { rateLimit } from "@/lib/rate-limit";

// API paths that require a valid access token (defense-in-depth; routes also
// re-check). Auth endpoints are intentionally excluded.
const PROTECTED_API = [
  "/api/chat",
  "/api/session",
  "/api/sessions",
  "/api/profile",
  "/api/feedback",
  "/api/progress",
  "/api/billing",
  "/api/coaching",
];

// Stricter limits for sensitive / expensive endpoints.
const RATE_RULES: Array<{ prefix: string; limit: number; windowMs: number }> = [
  { prefix: "/api/auth/login", limit: 10, windowMs: 60_000 },
  { prefix: "/api/auth/register", limit: 5, windowMs: 60_000 },
  { prefix: "/api/auth/refresh", limit: 30, windowMs: 60_000 },
  { prefix: "/api/chat", limit: 30, windowMs: 60_000 },
  { prefix: "/api/feedback", limit: 10, windowMs: 60_000 },
  { prefix: "/api/billing", limit: 12, windowMs: 60_000 },
  { prefix: "/api/coaching", limit: 15, windowMs: 60_000 },
];

function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous"
  );
}

function applySecurityHeaders(res: NextResponse): NextResponse {
  const isProd = process.env.NODE_ENV === "production";
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  );
  if (isProd) {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
    res.headers.set(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        "font-src 'self' data:",
        "connect-src 'self' https://api.groq.com",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join("; "),
    );
  }
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = clientIp(req);

  // 1) Rate limiting for sensitive endpoints.
  const rule = RATE_RULES.find((r) => pathname.startsWith(r.prefix));
  if (rule) {
    const result = await rateLimit(`${ip}:${rule.prefix}`, {
      limit: rule.limit,
      windowMs: rule.windowMs,
    });
    if (!result.success) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Too many requests. Please slow down." },
          {
            status: 429,
            headers: {
              "Retry-After": String(Math.ceil(result.resetMs / 1000)),
            },
          },
        ),
      );
    }
  }

  const accessToken = req.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;

  // 2) Protect API data routes — must present a valid access token.
  if (PROTECTED_API.some((p) => pathname.startsWith(p))) {
    const claims = accessToken ? await verifyAccessToken(accessToken) : null;
    if (!claims) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Not authenticated", code: "unauthenticated" },
          { status: 401 },
        ),
      );
    }
  }

  // 3) Protect app pages — bounce to /login when no session at all.
  const isAppPage =
    pathname === "/chat" ||
    pathname.startsWith("/chat/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/");
  if (isAppPage && !accessToken && !refreshToken) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return applySecurityHeaders(NextResponse.redirect(url));
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  // Run on app routes and APIs, but skip Next internals and static assets.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.svg).*)"],
};
