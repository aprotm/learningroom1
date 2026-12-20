"use client";

import type { EncryptedEnvelope } from "@/lib/apiCipher";

interface CachedShieldSession {
  kid: string;
  key: CryptoKey;
  expiresAt: number;
}

const HKDF_INFO = new TextEncoder().encode("hsa-learningroom-api-shield-v1");
const RENEW_BUFFER_MS = 60 * 1000; // Refresh 1 minute before expiry

// Kept strictly in JS memory — NEVER persisted to localStorage or sessionStorage.
let cachedSession: CachedShieldSession | null = null;
let inflightHandshake: Promise<CachedShieldSession> | null = null;

function fromBase64Url(str: string): Uint8Array<ArrayBuffer> {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const bin = atob(padded + "=".repeat(padLen));
  const buffer = new ArrayBuffer(bin.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function performHandshake(): Promise<CachedShieldSession> {
  // 1. Generate ephemeral non-extractable ECDH P-256 key pair in browser memory.
  const clientKeyPair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    false,
    ["deriveBits"]
  );

  const clientPublicKeyJwk = await crypto.subtle.exportKey("jwk", clientKeyPair.publicKey);

  // 2. Exchange public keys with the server; server binds `kid` to an HttpOnly cookie.
  const res = await fetch("/api/security/session-key", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientPublicKey: clientPublicKeyJwk }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Shield handshake failed (${res.status})`);
  }

  const { kid, serverPublicKey, salt, expiresAt } = (await res.json()) as {
    kid: string;
    serverPublicKey: JsonWebKey;
    salt: string;
    expiresAt: number;
  };

  // 3. Independently derive the identical AES-256-GCM key via ECDH + HKDF-SHA256.
  const importedServerPub = await crypto.subtle.importKey(
    "jwk",
    serverPublicKey,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );

  const sharedBits = await crypto.subtle.deriveBits(
    { name: "ECDH", public: importedServerPub },
    clientKeyPair.privateKey,
    256
  );

  const hkdfBaseKey = await crypto.subtle.importKey(
    "raw",
    sharedBits,
    "HKDF",
    false,
    ["deriveKey"]
  );

  const aesKey = await crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: fromBase64Url(salt),
      info: HKDF_INFO,
    },
    hkdfBaseKey,
    { name: "AES-GCM", length: 256 },
    false, // Non-extractable: scripts cannot export raw key bytes
    ["decrypt"]
  );

  const session: CachedShieldSession = {
    kid,
    key: aesKey,
    expiresAt,
  };
  cachedSession = session;
  return session;
}

async function getShieldSession(forceRefresh = false): Promise<CachedShieldSession> {
  if (
    !forceRefresh &&
    cachedSession &&
    Date.now() < cachedSession.expiresAt - RENEW_BUFFER_MS
  ) {
    return cachedSession;
  }
  if (!inflightHandshake) {
    inflightHandshake = performHandshake().finally(() => {
      inflightHandshake = null;
    });
  }
  return inflightHandshake;
}

function isEnvelope(value: unknown): value is EncryptedEnvelope {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as EncryptedEnvelope).v === 1 &&
    (value as EncryptedEnvelope).alg === "AES-256-GCM" &&
    typeof (value as EncryptedEnvelope).iv === "string" &&
    typeof (value as EncryptedEnvelope).ct === "string" &&
    typeof (value as EncryptedEnvelope).aad === "string"
  );
}

/**
 * Transparently fetch and decrypt a Shield-protected JSON endpoint.
 * Automatically retries once if the ephemeral session key expired mid-study
 * so real students never see a jarring error.
 */
export async function secureFetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const shield = await getShieldSession(attempt === 1);
    const headers = new Headers(init?.headers);
    headers.set("x-hsa-shield", "v1");
    headers.set("x-hsa-shield-kid", shield.kid);

    const res = await fetch(url, {
      ...init,
      credentials: "same-origin",
      cache: "no-store",
      headers,
    });

    if (res.status === 401 || res.status === 403) {
      if (attempt === 0) {
        const body = await res.clone().json().catch(() => null);
        if (body?.code === "SHIELD_EXPIRED" || body?.code === "SHIELD_REQUIRED") {
          continue;
        }
      }
      throw new Error(`Request blocked (${res.status})`);
    }

    if (!res.ok) {
      throw new Error(`Request failed (${res.status})`);
    }

    const payload = await res.json();
    if (!isEnvelope(payload)) {
      return payload as T;
    }

    const plaintextBuffer = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: fromBase64Url(payload.iv),
        additionalData: fromBase64Url(payload.aad),
      },
      shield.key,
      fromBase64Url(payload.ct)
    );

    const jsonText = new TextDecoder().decode(plaintextBuffer);
    return JSON.parse(jsonText) as T;
  }

  throw new Error("Unable to establish secure API session.");
}
