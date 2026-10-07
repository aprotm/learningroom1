import { jwtVerify, createRemoteJWKSet, JWTPayload } from "jose";

// Type definition compatible with Firebase DecodedIdToken
export interface DecodedIdToken extends JWTPayload {
  uid: string;
  email?: string;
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

  try {
    const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
      issuer: projectId ? `https://securetoken.google.com/${projectId}` : undefined,
      audience: projectId || undefined,
    });

    return {
      ...payload,
      uid: (payload.sub as string) || (payload.user_id as string) || "",
      email: payload.email as string | undefined,
      name: payload.name as string | undefined,
      picture: payload.picture as string | undefined,
    };
  } catch (jwksErr) {
    // If strict project validation failed because of missing projectId, try validating without issuer constraint
    if (!projectId) {
      try {
        const { payload } = await jwtVerify(idToken, GOOGLE_JWKS);
        return {
          ...payload,
          uid: (payload.sub as string) || "",
          email: payload.email as string | undefined,
          name: payload.name as string | undefined,
          picture: payload.picture as string | undefined,
        };
      } catch {}
    }

    console.warn("Notice: Firebase ID Token verification failed:", jwksErr);
    return null;
  }
}

export { firestore, auth, isFirebaseConfigured };
