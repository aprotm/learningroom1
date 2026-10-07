import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  UserCredential,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let clientApp: FirebaseApp | null = null;
let clientAuth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

export function isFirebaseClientConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
}

export function getClientAuth(): Auth | null {
  if (typeof window === "undefined") return null;

  if (!isFirebaseClientConfigured()) {
    return null;
  }

  if (!clientApp) {
    if (getApps().length > 0) {
      clientApp = getApp();
    } else {
      clientApp = initializeApp(firebaseConfig);
    }
    clientAuth = getAuth(clientApp);
  }

  return clientAuth;
}

export function getGoogleProvider(): GoogleAuthProvider {
  if (!googleProvider) {
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({
      prompt: "select_account",
    });
  }
  return googleProvider;
}

/**
 * Standardize Firebase error messages to friendly Vietnamese text
 */
export function getFriendlyFirebaseErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Thông tin tài khoản hoặc mật khẩu không chính xác.";
    case "auth/email-already-in-use":
      return "Email này đã được sử dụng bởi một tài khoản khác.";
    case "auth/weak-password":
      return "Mật khẩu quá yếu (cần tối thiểu 6 ký tự).";
    case "auth/invalid-email":
      return "Định dạng email không hợp lệ.";
    case "auth/user-disabled":
      return "Tài khoản của bạn đã bị vô hiệu hóa do chính sách bảo mật.";
    case "auth/popup-closed-by-user":
      return "Cửa sổ xác thực Google đã bị đóng trước khi hoàn tất.";
    case "auth/popup-blocked":
      return "Trình duyệt đã chặn cửa sổ pop-up. Vui lòng cho phép pop-up và thử lại.";
    case "auth/network-request-failed":
      return "Lỗi kết nối mạng đến máy chủ xác thực Firebase.";
    case "auth/account-exists-with-different-credential":
      return "Email này đã được đăng ký bằng phương thức xác thực khác.";
    case "auth/too-many-requests":
      return "Quá nhiều yêu cầu đăng nhập thất bại. Vui lòng thử lại sau ít phút.";
    default:
      return "Không thể xác thực qua Firebase. Vui lòng thử lại hoặc dùng đăng nhập nội bộ.";
  }
}

/**
 * 1-Tap Google Sign-In via Firebase Popup
 * Returns Firebase ID Token on success
 */
export async function signInWithGooglePopup(): Promise<{ idToken: string; email?: string | null; displayName?: string | null } | { error: string }> {
  const auth = getClientAuth();
  if (!auth) {
    return {
      error: "Firebase Auth chưa được kích hoạt trên hệ thống (Thiếu NEXT_PUBLIC_FIREBASE_API_KEY).",
    };
  }

  try {
    const provider = getGoogleProvider();
    const result: UserCredential = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken();

    return {
      idToken,
      email: result.user.email,
      displayName: result.user.displayName,
    };
  } catch (err: unknown) {
    const errorObj = err as { code?: string; message?: string };
    const code = errorObj?.code || "";
    return {
      error: getFriendlyFirebaseErrorMessage(code),
    };
  }
}

/**
 * Sign In with Email/Password via Firebase Client SDK
 */
export async function signInWithFirebaseEmail(
  email: string,
  pass: string
): Promise<{ idToken: string } | { error: string }> {
  const auth = getClientAuth();
  if (!auth) {
    return {
      error: "Firebase Auth chưa được kích hoạt trên hệ thống.",
    };
  }

  try {
    const result = await signInWithEmailAndPassword(auth, email, pass);
    const idToken = await result.user.getIdToken();
    return { idToken };
  } catch (err: unknown) {
    const errorObj = err as { code?: string; message?: string };
    return {
      error: getFriendlyFirebaseErrorMessage(errorObj?.code || ""),
    };
  }
}

/**
 * Sign Up with Email/Password via Firebase Client SDK
 */
export async function signUpWithFirebaseEmail(
  email: string,
  pass: string
): Promise<{ idToken: string } | { error: string }> {
  const auth = getClientAuth();
  if (!auth) {
    return {
      error: "Firebase Auth chưa được kích hoạt trên hệ thống.",
    };
  }

  try {
    const result = await createUserWithEmailAndPassword(auth, email, pass);
    const idToken = await result.user.getIdToken();
    return { idToken };
  } catch (err: unknown) {
    const errorObj = err as { code?: string; message?: string };
    return {
      error: getFriendlyFirebaseErrorMessage(errorObj?.code || ""),
    };
  }
}

/**
 * Firebase Sign Out helper
 */
export async function logoutFirebase(): Promise<void> {
  const auth = getClientAuth();
  if (auth) {
    try {
      await firebaseSignOut(auth);
    } catch {}
  }
}
