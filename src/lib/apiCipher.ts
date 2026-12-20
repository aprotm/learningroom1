import crypto from "node:crypto";
import { getJwtSecretBytes } from "@/lib/jwtSecret";
import type { Exam } from "@/types/exam";

export const SHIELD_COOKIE_NAME = "hsa_shield_sid";
export const SHIELD_HEADER_VERSION = "x-hsa-shield";
export const SHIELD_HEADER_KID = "x-hsa-shield-kid";
export const SHIELD_VERSION = "v1";
export const SHIELD_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes

export interface EncryptedEnvelope {
  v: 1;
  alg: "AES-256-GCM";
  kid: string;
  iv: string; // base64url (12 bytes)
  ct: string; // base64url (ciphertext + 16-byte GCM auth tag)
  aad: string; // base64url (authenticated associated data)
  exp: number; // unix epoch ms
  wm?: string; // truncated forensic watermark tag for audit logs
}

export interface ShieldKeyTokenPayload {
  sid: string; // session id bound to HttpOnly cookie
  keyB64: string; // 32-byte derived AES key (never sent to client in plaintext!)
  exp: number;
}

const HKDF_INFO = Buffer.from("hsa-learningroom-api-shield-v1", "utf8");
const TOKEN_LABEL = "hsa-shield-wrap-v1";

function toBase64Url(buf: Uint8Array | Buffer): string {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(str: string): Buffer {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

function getMasterWrapKey(): Buffer {
  // Derive a dedicated 256-bit wrapping key from JWT_SECRET so no extra env var is required.
  return crypto
    .createHash("sha256")
    .update(Buffer.from(getJwtSecretBytes()))
    .update(TOKEN_LABEL)
    .digest();
}

/**
 * Stateless AES-256-GCM wrapping for the ephemeral session key ID (`kid`).
 * This works across serverless cold starts / multiple Vercel isolates without Redis.
 */
function sealKeyToken(payload: ShieldKeyTokenPayload): string {
  const masterKey = getMasterWrapKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", masterKey, iv);
  cipher.setAAD(Buffer.from(TOKEN_LABEL, "utf8"));
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${toBase64Url(iv)}.${toBase64Url(ciphertext)}.${toBase64Url(tag)}`;
}

function unsealKeyToken(token: string): ShieldKeyTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [ivB64, ctB64, tagB64] = parts;
    const iv = fromBase64Url(ivB64);
    const ct = fromBase64Url(ctB64);
    const tag = fromBase64Url(tagB64);
    if (iv.length !== 12 || tag.length !== 16) return null;

    const masterKey = getMasterWrapKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", masterKey, iv);
    decipher.setAAD(Buffer.from(TOKEN_LABEL, "utf8"));
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([decipher.update(ct), decipher.final()]);
    const parsed = JSON.parse(plaintext.toString("utf8")) as ShieldKeyTokenPayload;

    if (!parsed || typeof parsed.sid !== "string" || typeof parsed.keyB64 !== "string" || typeof parsed.exp !== "number") {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Perform server side of ephemeral ECDH P-256 key agreement.
 * The raw AES-256-GCM key is NEVER transmitted on the wire; both sides derive it
 * independently using HKDF-SHA256 over the shared secret and a random salt.
 */
export function createEphemeralShieldSession(
  clientPublicKeyJwk: JsonWebKey,
  sessionId: string
): {
  kid: string;
  serverPublicKeyJwk: JsonWebKey;
  salt: string;
  expiresAt: number;
} {
  if (!clientPublicKeyJwk || clientPublicKeyJwk.kty !== "EC" || clientPublicKeyJwk.crv !== "P-256") {
    throw new Error("Invalid client ECDH public key (expected P-256 JWK).");
  }

  const clientPubKey = crypto.createPublicKey({
    key: clientPublicKeyJwk as unknown as crypto.JsonWebKey,
    format: "jwk",
  });

  const serverEcdh = crypto.generateKeyPairSync("ec", {
    namedCurve: "P-256",
  });

  const sharedSecret = crypto.diffieHellman({
    privateKey: serverEcdh.privateKey,
    publicKey: clientPubKey,
  });

  const salt = crypto.randomBytes(16);
  const derivedKey = Buffer.from(
    crypto.hkdfSync("sha256", sharedSecret, salt, HKDF_INFO, 32)
  );

  const expiresAt = Date.now() + SHIELD_TOKEN_TTL_SECONDS * 1000;
  const kid = sealKeyToken({
    sid: sessionId,
    keyB64: toBase64Url(derivedKey),
    exp: expiresAt,
  });

  const serverPublicKeyJwk = serverEcdh.publicKey.export({
    format: "jwk",
  }) as JsonWebKey;

  return {
    kid,
    serverPublicKeyJwk,
    salt: toBase64Url(salt),
    expiresAt,
  };
}

/**
 * Verify that `kid` is valid, unexpired, and bound to the caller's HttpOnly shield cookie.
 */
export function resolveShieldKey(
  kid: string | null | undefined,
  cookieSessionId: string | null | undefined
): { key: Buffer; sid: string; exp: number } | null {
  if (!kid || !cookieSessionId) return null;
  const unsealed = unsealKeyToken(kid);
  if (!unsealed) return null;

  // Constant-time comparison prevents timing attacks on the session binding.
  const a = Buffer.from(unsealed.sid, "utf8");
  const b = Buffer.from(cookieSessionId, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  const key = fromBase64Url(unsealed.keyB64);
  if (key.length !== 32) return null;

  return { key, sid: unsealed.sid, exp: unsealed.exp };
}

/**
 * Encrypt any JSON-serializable payload with AES-256-GCM bound to AAD context.
 */
export function encryptApiPayload<T>(
  data: T,
  key: Buffer,
  kid: string,
  aadContext: string,
  expiresAt: number,
  watermarkTag?: string
): EncryptedEnvelope {
  const iv = crypto.randomBytes(12);
  const aadBuf = Buffer.from(aadContext, "utf8");
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(aadBuf);

  const plaintext = Buffer.from(JSON.stringify(data), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const combined = Buffer.concat([encrypted, authTag]); // Matches Web Crypto API format

  return {
    v: 1,
    alg: "AES-256-GCM",
    kid: kid.slice(0, 24), // Only expose prefix in body, never repeat full sealed token
    iv: toBase64Url(iv),
    ct: toBase64Url(combined),
    aad: toBase64Url(aadBuf),
    exp: expiresAt,
    wm: watermarkTag,
  };
}

/**
 * Decrypt an envelope (used by server-side tests and red-team verification).
 */
export function decryptApiPayload<T>(envelope: EncryptedEnvelope, key: Buffer): T {
  const iv = fromBase64Url(envelope.iv);
  const combined = fromBase64Url(envelope.ct);
  const aadBuf = fromBase64Url(envelope.aad);
  if (combined.length < 16) {
    throw new Error("Invalid ciphertext length.");
  }
  const ciphertext = combined.subarray(0, combined.length - 16);
  const authTag = combined.subarray(combined.length - 16);

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(aadBuf);
  decipher.setAuthTag(authTag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return JSON.parse(plaintext.toString("utf8")) as T;
}

// ---------------------------------------------------------------------------
// Forensic Invisible Watermarking (Zero-Width Unicode Steganography)
// Traces leaked question dumps back to the exact userId/sessionId + examId.
// Invisible to real students; survives copy/paste, HTML, and JSON dumps.
// ---------------------------------------------------------------------------
const ZW_START = "\uFEFF\u200B";
const ZW_END = "\u200B\uFEFF";
const ZW_ZERO = "\u200C"; // ZWNJ = bit 0
const ZW_ONE = "\u200D";  // ZWJ  = bit 1

export function computeWatermarkTag(actorId: string, examId: string): string {
  const bucket = Math.floor(Date.now() / (1000 * 60 * 60)); // 1-hour bucket
  return crypto
    .createHmac("sha256", getMasterWrapKey())
    .update(`${actorId}|${examId}|${bucket}`)
    .digest("hex")
    .slice(0, 16);
}

function encodeZeroWidth(payload: string): string {
  const bytes = Buffer.from(payload, "utf8");
  let bits = "";
  for (const byte of bytes) {
    bits += byte.toString(2).padStart(8, "0");
  }
  let encoded = ZW_START;
  for (const bit of bits) {
    encoded += bit === "1" ? ZW_ONE : ZW_ZERO;
  }
  encoded += ZW_END;
  return encoded;
}

/**
 * Extract a forensic watermark embedded in any copied question text.
 */
export function extractForensicWatermark(text: string): string | null {
  const startIdx = text.indexOf(ZW_START);
  if (startIdx === -1) return null;
  const contentStart = startIdx + ZW_START.length;
  const endIdx = text.indexOf(ZW_END, contentStart);
  if (endIdx === -1) return null;

  const raw = text.slice(contentStart, endIdx);
  let bits = "";
  for (const ch of raw) {
    if (ch === ZW_ZERO) bits += "0";
    else if (ch === ZW_ONE) bits += "1";
    else return null;
  }
  if (bits.length === 0 || bits.length % 8 !== 0) return null;

  const bytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes).toString("utf8");
}

/**
 * Embed an invisible per-session forensic watermark into a sanitized exam
 * without altering visible math/LaTeX or breaking student rendering.
 */
export function watermarkExamForClient(
  exam: Exam,
  actorId: string
): { exam: Exam; watermarkTag: string } {
  const safeActor = (actorId || "guest").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
  const watermarkTag = computeWatermarkTag(safeActor, exam.id);
  const compactPayload = `${safeActor}:${watermarkTag.slice(0, 8)}`;
  const marker = encodeZeroWidth(compactPayload);

  const watermarkedExam: Exam = {
    ...exam,
    sections: exam.sections.map((section) => ({
      ...section,
      questions: section.questions.map((q, idx) => {
        // Embed inside question stem on the first 5 and every 3rd question
        // (avoids touching math delimiters at start/end by placing at end after whitespace).
        if (typeof q.text === "string" && q.text.length > 0 && (idx < 5 || idx % 3 === 0)) {
          return {
            ...q,
            text: `${q.text}${marker}`,
          };
        }
        return q;
      }),
    })),
  };

  return { exam: watermarkedExam, watermarkTag };
}
