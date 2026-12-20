const DEV_EPHEMERAL_FALLBACK =
  "hsa_dev_only_local_jwt_secret_do_not_use_in_production_2026";

/**
 * Resolve the HMAC-SHA256 signing secret for session JWTs.
 *
 * Red-team hardening:
 * - Never ship a predictable fallback secret in production. If JWT_SECRET is
 *   missing or shorter than 32 characters in production, fail closed by
 *   throwing instead of silently accepting forged admin tokens.
 */
export function getJwtSecretBytes(): Uint8Array {
  const configured = process.env.JWT_SECRET?.trim();

  if (configured && configured.length >= 32) {
    return new TextEncoder().encode(configured);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SECURITY_MISCONFIG: JWT_SECRET environment variable must be set and at least 32 characters long in production."
    );
  }

  return new TextEncoder().encode(configured || DEV_EPHEMERAL_FALLBACK);
}
