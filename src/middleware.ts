import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

import { getJwtSecretBytes } from "@/lib/jwtSecret";

const COOKIE_NAME = "hsa_auth_session";

// ---------------------------------------------------------------------
// Edge-Level In-Memory Sliding-Window Rate Limiter
// Shields Serverless Functions from L7 HTTP Flood & Brute-Force Attacks
// ---------------------------------------------------------------------
interface ClientRecord {
  count: number;
  resetAt: number;
}
const rateLimitStore = new Map<string, ClientRecord>();

let lastCleanup = Date.now();
function cleanupStaleEntries() {
  const now = Date.now();
  if (now - lastCleanup > 120000) {
    lastCleanup = now;
    for (const [key, record] of rateLimitStore.entries()) {
      if (now > record.resetAt) {
        rateLimitStore.delete(key);
      }
    }
  }
}

export function checkEdgeRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  cleanupStaleEntries();
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 0. EDGE DOS DEFENSE: Request Body Size Cap (Slowloris & Buffer Bloat Protection)
  const contentLength = request.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > 2 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Payload Too Large: Maximum allowed payload is 2MB." },
      { status: 413 }
    );
  }

  // 0.1 EDGE RATE LIMITING BY CLIENT IP
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
                   request.headers.get("x-real-ip") || 
                   "127.0.0.1";

  // Restrict /auth routes (Login / Register brute-force and flood defense)
  if (pathname.startsWith("/auth/")) {
    const isAllowed = checkEdgeRateLimit(`auth:${clientIp}`, 30, 60 * 1000);
    if (!isAllowed) {
      return NextResponse.json(
        { error: "Too Many Requests: Vượt quá tần suất cho phép trên cổng xác thực. Vui lòng thử lại sau 1 phút." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  }

  // Restrict /api routes (API flood and scraping defense)
  if (pathname.startsWith("/api/")) {
    const isAllowed = checkEdgeRateLimit(`api:${clientIp}`, 120, 60 * 1000);
    if (!isAllowed) {
      return NextResponse.json(
        { error: "Too Many Requests: Vượt quá giới hạn gọi API. Vui lòng giảm tần suất gọi." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  }

  // 1. EXTRACT & VERIFY SESSION
  const token = request.cookies.get(COOKIE_NAME)?.value;
  let session: any = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, getJwtSecretBytes());
      session = payload;
    } catch {
      session = null;
    }
  }

  // 1.1 BLOCK INTERNAL STATIC PREVIEW/TEST HTML FILES IN PRODUCTION
  if (
    process.env.NODE_ENV === "production" &&
    /^\/(preview[-_].*|test_.*|architecture|svg-dimension-demo|unified_math_preview|banners_showcase|logo-preview)\.html$/i.test(pathname)
  ) {
    if (!session || session.role !== "admin") {
      return new NextResponse("Not Found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }
  }

  // 2. PROTECT ADMIN ROUTES (/admin/* except /admin/login)
  const STAFF_ROLES = new Set([
    "admin",
    "super_admin",
    "content_editor",
    "academic_reviewer",
    "operations_manager",
  ]);
  const isPrimaryAdmin = session && (session.role === "admin" || session.role === "super_admin");
  const isStaffMember = session && STAFF_ROLES.has(session.role);

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const isNotificationRoute = pathname.startsWith("/admin/notifications");
    const allowed = isNotificationRoute ? isStaffMember : isPrimaryAdmin;
    if (!allowed) {
      if (isStaffMember && !isNotificationRoute) {
        return NextResponse.redirect(new URL("/admin/notifications", request.url));
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }
  }

  // PROTECT API ADMIN ROUTES (/api/admin/*)
  if (pathname.startsWith("/api/admin")) {
    const isNotificationApi = pathname.startsWith("/api/admin/notifications");
    const allowed = isNotificationApi ? isStaffMember : isPrimaryAdmin;
    if (!allowed) {
      return NextResponse.json({ error: "Unauthorized. Admin or staff session required." }, { status: 403 });
    }
  }

  // 3. CSRF / Cross-Origin State Mutation Protection for API routes
  if (pathname.startsWith("/api/")) {
    const method = request.method;
    if (["POST", "PUT", "DELETE", "PATCH"].includes(method)) {
      const origin = request.headers.get("origin");
      const host = request.headers.get("host");
      if (origin && host) {
        try {
          const originHost = new URL(origin).host;
          const isDev = process.env.NODE_ENV !== "production";
          const allowedHosts = [host, "localhost:3000", "127.0.0.1:3000", "hsaroom.vercel.app"];
          if (!allowedHosts.includes(originHost) && !isDev) {
            return NextResponse.json({ error: "Forbidden: Cross-Origin State Mutation Blocked." }, { status: 403 });
          }
        } catch {
          return NextResponse.json({ error: "Invalid Origin header." }, { status: 400 });
        }
      }
    }
  }

  // If already logged in as admin and visiting /admin/login, redirect to /admin/exams
  if (pathname === "/admin/login" && session && session.role === "admin") {
    return NextResponse.redirect(new URL("/admin/exams", request.url));
  }

  // 4. PROTECT STUDENT DASHBOARD ROUTES (/dashboard/*)
  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If logged in and visiting /auth/login or /auth/register, redirect appropriately
  if ((pathname === "/auth/login" || pathname === "/auth/register") && session) {
    if (session.role === "admin") {
      return NextResponse.redirect(new URL("/admin/exams", request.url));
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|images/|uploads/|avatars/).*)",
  ],
};
