import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { UserSession } from "@/types/user";

// Secret key for JWT signing (HMAC-SHA256)
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "hsa_super_secret_enterprise_anti_hack_key_2026_x99"
);

const COOKIE_NAME = "hsa_auth_session";

export interface TokenPayload extends UserSession {
  exp?: number;
  iat?: number;
}

/**
 * Sign JWT Token with HMAC-SHA256
 */
export async function signToken(payload: UserSession, expiresIn = "24h"): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(JWT_SECRET);
}

/**
 * Verify JWT Token
 */
export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}

/**
 * Set Secure HTTP-Only Session Cookie
 */
export async function setSessionCookie(session: UserSession, rememberMe = false): Promise<void> {
  const expiresIn = rememberMe ? "7d" : "24h";
  const maxAge = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24; // 7 days or 24 hours

  // Defend against cookie size bloat (>4KB limit)
  const safeSession = { ...session };
  if (safeSession.avatarUrl && safeSession.avatarUrl.startsWith("data:") && safeSession.avatarUrl.length > 2048) {
    safeSession.avatarUrl = undefined;
  }

  const token = await signToken(safeSession, expiresIn);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true, // Immune to XSS stealing
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict", // Immune to CSRF
    maxAge,
    path: "/",
  });
}

/**
 * Get Current Logged In User Session from Cookie
 */
export async function getCurrentSession(): Promise<UserSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    return await verifyToken(token);
  } catch {
    return null;
  }
}

/**
 * Compatibility alias for getCurrentSession
 */
export const getCurrentUser = getCurrentSession;

/**
 * Clear Session Cookie (Logout)
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  // Also clear legacy cookie if present
  cookieStore.delete("admin_session");
}
