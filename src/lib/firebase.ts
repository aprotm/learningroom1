import { jwtVerify, createRemoteJWKSet, JWTPayload } from "jose";

// Type definition compatible with Firebase DecodedIdToken
export interface DecodedIdToken extends JWTPayload {
  uid: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  role?: string;
  admin?: boolean;
  [key: string]: any;
}

// In serverless, firestore is null so services gracefully fall back to local JSON or Turso
const firestore: any = null;
const auth: any = null;
const isFirebaseConfigured = Boolean(
  process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
);

// Remote Google JWKS for pure Node/Edge zero-bundle-crash verification
const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

/**
 * Verifies a Firebase ID token sent from the client.
 * Uses high-performance, crash-immune standard JOSE JWKS verification against Google's public keys.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken | null> {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!projectId) {
    console.error("Security alert: Firebase verification rejected because FIREBASE_PROJECT_ID is not configured.");
    return null;
  }

  try {
    const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });

    return {
      ...payload,
      uid: (payload.sub as string) || (payload.user_id as string) || "",
      email: payload.email as string | undefined,
      email_verified: Boolean(payload.email_verified),
      name: payload.name as string | undefined,
      picture: payload.picture as string | undefined,
    };
  } catch (jwksErr) {
    console.warn("Notice: Firebase ID Token verification failed:", jwksErr);
    return null;
  }
}

export { firestore, auth, isFirebaseConfigured };
