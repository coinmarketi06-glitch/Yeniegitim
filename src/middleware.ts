import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

// In-memory rate limiting map (persists across warm requests in Node/Edge process memory)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string, action: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const key = `${ip}:${action}`;
  const record = rateLimitMap.get(key);

  if (!record) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }

  record.count += 1;
  if (record.count > limit) {
    return false; // Rate limited
  }
  return true; // Allowed
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("x-real-ip") || "127.0.0.1";

  // 1. Unconditionally block any access to /api/dev endpoints (Firewall block) unless ALLOW_DEV_ENDPOINTS is enabled or we are in development mode
  if (path.startsWith("/api/dev") && process.env.ALLOW_DEV_ENDPOINTS !== "true" && process.env.NODE_ENV === "production") {
    return new NextResponse("Not Found", { status: 404 });
  }

  // 2. IP-Based Rate Limiting for specific sensitive endpoints
  if (path.startsWith("/api/payment")) {
    if (!checkRateLimit(ip, "payment", 5, 60 * 1000)) {
      return NextResponse.json({ error: "Too many payment requests. Please try again in 1 minute." }, { status: 429 });
    }
  } else if (path.startsWith("/api/notifications")) {
    if (!checkRateLimit(ip, "notifications", 10, 60 * 1000)) {
      return NextResponse.json({ error: "Too many notification requests. Please try again in 1 minute." }, { status: 429 });
    }
  } else if (path.startsWith("/api/reports")) {
    if (!checkRateLimit(ip, "reports", 10, 60 * 1000)) {
      return NextResponse.json({ error: "Too many report requests. Please try again in 1 minute." }, { status: 429 });
    }
  } else if (request.headers.has("next-action")) {
    // Rate limit server actions (login, signup, etc.) to prevent brute-force attacks
    if (!checkRateLimit(ip, "auth-action", 10, 60 * 1000)) {
      return NextResponse.json({ error: "Too many authentication requests. Please try again in 1 minute." }, { status: 429 });
    }
  }

  // 3. Update session / run route controls
  const response = await updateSession(request);

  // 4. Enforce HTTP Security Headers on all responses
  response.headers.set("X-DNS-Prefetch-Control", "on");
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.iyzipay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https://*.supabase.co https://images.unsplash.com https://commondatastorage.googleapis.com; media-src 'self' blob: https://*.supabase.co https://commondatastorage.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co https://sandbox-api.iyzipay.com https://api.iyzipay.com; frame-src 'self' https://sandbox-api.iyzipay.com https://api.iyzipay.com; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests;");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
