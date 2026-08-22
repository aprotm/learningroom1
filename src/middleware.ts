import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "hsa_super_secret_enterprise_anti_hack_key_2026_x99"
);

const COOKIE_NAME = "hsa_auth_session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  let session: any = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      session = payload;
    } catch {
      session = null;
    }
  }

  // 1. PROTECT ADMIN ROUTES (/admin/* except /admin/login)
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    if (!session || session.role !== "admin") {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }
  }

  // If already logged in as admin and visiting /admin/login, redirect to /admin/exams
  if (pathname === "/admin/login" && session && session.role === "admin") {
    return NextResponse.redirect(new URL("/admin/exams", request.url));
  }

  // 2. PROTECT STUDENT DASHBOARD ROUTES (/dashboard/*)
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
    "/admin/:path*",
    "/dashboard/:path*",
    "/auth/:path*",
  ],
};
