import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  SHIELD_COOKIE_NAME,
  SHIELD_TOKEN_TTL_SECONDS,
  createEphemeralShieldSession,
} from "@/lib/apiCipher";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    // Generous enough for normal students opening tabs, strict against handshake floods.
    const rate = db.rateLimit.consume(`shield_hs:${ip}`, 30, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many key exchange requests." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => null);
    const clientPublicKey = body?.clientPublicKey as JsonWebKey | undefined;
    if (!clientPublicKey || clientPublicKey.kty !== "EC" || clientPublicKey.crv !== "P-256") {
      return NextResponse.json(
        { error: "Invalid ECDH public key." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const existingSid = req.cookies.get(SHIELD_COOKIE_NAME)?.value;
    const sessionId =
      existingSid && /^[a-f0-9]{32}$/.test(existingSid)
        ? existingSid
        : crypto.randomBytes(16).toString("hex");

    const handshake = createEphemeralShieldSession(clientPublicKey, sessionId);

    const res = NextResponse.json(
      {
        v: 1,
        kid: handshake.kid,
        serverPublicKey: handshake.serverPublicKeyJwk,
        salt: handshake.salt,
        expiresAt: handshake.expiresAt,
      },
      {
        headers: {
          "Cache-Control": "private, no-cache, no-store, must-revalidate, no-transform",
        },
      }
    );

    res.cookies.set(SHIELD_COOKIE_NAME, sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: SHIELD_TOKEN_TTL_SECONDS * 4, // 1 hour sliding lifetime
      path: "/",
    });

    return res;
  } catch (err) {
    console.error("Error in POST /api/security/session-key:", err);
    return NextResponse.json(
      { error: "Key exchange failed." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
