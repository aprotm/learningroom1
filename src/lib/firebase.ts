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

// Global cached instances
let app: any = null;
let firestore: any = null;
let auth: any = null;
let isFirebaseConfigured = false;

// Remote Google JWKS for pure Node/Edge zero-bundle-crash verification
const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

async function initFirebaseAdmin() {
  if (isFirebaseConfigured && (firestore || auth)) return;

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (serviceAccountJson || (projectId && clientEmail && privateKey)) {
    try {
      const { initializeApp, getApps, cert, getApp } = await import("firebase-admin/app");
      const { getFirestore } = await import("firebase-admin/firestore");

      if (getApps().length > 0) {
        app = getApp();
      } else if (serviceAccountJson) {
        const parsed = JSON.parse(
          serviceAccountJson.startsWith("{")
            ? serviceAccountJson
            : Buffer.from(serviceAccountJson, "base64").toString("utf-8")
        );
        app = initializeApp({ credential: cert(parsed) });
      } else if (projectId && clientEmail && privateKey) {
        privateKey = privateKey.replace(/\\n/g, "\n");
        app = initializeApp({
          credential: cert({ projectId, clientEmail, privateKey }),
        });
      }

      if (app) {
        firestore = getFirestore(app);
        isFirebaseConfigured = true;
      }
    } catch (e) {
      console.warn("Notice: firebase-admin initialization skipped or not configured:", e);
    }
  } else if (projectId) {
    // Project ID is set (e.g. from NEXT_PUBLIC_FIREBASE_PROJECT_ID)
    isFirebaseConfigured = true;
  }
}

// Check configuration flag on startup safely without crashing
if (
  process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
  process.env.FIREBASE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
) {
  isFirebaseConfigured = true;
}

/**
 * Verifies a Firebase ID token sent from the client.
 * Uses high-performance, crash-immune standard JOSE JWKS verification against Google's public keys.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken | null> {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  // 1. First verify cryptographically via Google JWKS (immune to any CommonJS/ESM clashes)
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

    // 2. Fallback to Admin SDK if available
    try {
      await initFirebaseAdmin();
      if (app) {
        const { getAuth } = await import("firebase-admin/auth");
        const adminAuth = getAuth(app);
        const decoded = await adminAuth.verifyIdToken(idToken, true);
        return decoded;
      }
    } catch (adminErr) {
      console.error("Firebase ID Token verification failed:", jwksErr);
    }

    return null;
  }
}

export { firestore, auth, isFirebaseConfigured };
