import { initializeApp, getApps, cert, getApp, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth, DecodedIdToken } from "firebase-admin/auth";

let app: App | null = null;
let firestore: Firestore | null = null;
let auth: Auth | null = null;
let isFirebaseConfigured = false;

function initFirebase() {
  if (getApps().length > 0) {
    app = getApp();
    firestore = getFirestore(app);
    auth = getAuth(app);
    isFirebaseConfigured = true;
    return;
  }

  // 1. Check for Service Account JSON string
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (serviceAccountJson) {
    try {
      const parsed = JSON.parse(
        serviceAccountJson.startsWith("{") 
          ? serviceAccountJson 
          : Buffer.from(serviceAccountJson, "base64").toString("utf-8")
      );
      app = initializeApp({
        credential: cert(parsed),
      });
      firestore = getFirestore(app);
      auth = getAuth(app);
      isFirebaseConfigured = true;
      console.log("🔥 Firebase Admin initialized successfully from Service Account Key JSON.");
      return;
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY JSON:", e);
    }
  }

  // 2. Check for Individual Environment Variables
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    try {
      // Replace literal escaped \n with actual newlines
      privateKey = privateKey.replace(/\\n/g, "\n");

      app = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      firestore = getFirestore(app);
      auth = getAuth(app);
      isFirebaseConfigured = true;
      console.log(`🔥 Firebase Admin initialized successfully for Project: ${projectId}`);
      return;
    } catch (e) {
      console.error("Failed to initialize Firebase Admin with individual env vars:", e);
    }
  }

  // Graceful Fallback Notice
  console.log("ℹ️ Firebase credentials not provided. Running in Hybrid Local Filesystem Fallback Mode.");
}

// Auto-initialize on module import
initFirebase();

/**
 * Verifies a Firebase ID token sent from the client.
 * Returns decoded token if valid, or null if invalid/not configured.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken | null> {
  if (!auth) {
    return null;
  }
  try {
    const decodedToken = await auth.verifyIdToken(idToken, true);
    return decodedToken;
  } catch (err) {
    console.error("Firebase ID Token verification error:", err);
    return null;
  }
}

export { firestore, auth, isFirebaseConfigured };

