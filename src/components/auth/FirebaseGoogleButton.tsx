"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithGooglePopup, isFirebaseClientConfigured } from "@/lib/firebaseClient";
import { AlertCircle } from "lucide-react";

interface FirebaseGoogleButtonProps {
  label?: string;
  redirectTo?: string;
  onError?: (msg: string) => void;
  className?: string;
}

export function FirebaseGoogleButton({
  label = "Đăng nhập với Google",
  redirectTo,
  onError,
  className = "",
}: FirebaseGoogleButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const isConfigured = isFirebaseClientConfigured();

  const handleClick = async () => {
    setLocalError(null);

    if (!isConfigured) {
      const msg = "Đăng nhập Google/Firebase chưa được kết nối API keys (NEXT_PUBLIC_FIREBASE_API_KEY). Vui lòng đăng nhập bằng tài khoản & mật khẩu.";
      setLocalError(msg);
      if (onError) onError(msg);
      return;
    }

    setLoading(true);
    try {
      // 1. Popup Google Sign-In via Firebase
      const result = await signInWithGooglePopup();

      if ("error" in result) {
        setLocalError(result.error);
        if (onError) onError(result.error);
        setLoading(false);
        return;
      }

      // 2. Trao đổi ID Token với máy chủ Next.js để kiểm tra tính hợp lệ & cấp HTTP-Only Cookie
      const response = await fetch("/api/auth/firebase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idToken: result.idToken,
          rememberMe: true,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        const errorMsg = data.error || "Xác thực với máy chủ thất bại.";
        setLocalError(errorMsg);
        if (onError) onError(errorMsg);
        setLoading(false);
        return;
      }

      // 3. Đăng nhập thành công, chuyển hướng người dùng
      const destination = redirectTo || data.redirectTo || "/dashboard";
      router.push(destination);
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Đã xảy ra lỗi không xác định.";
      setLocalError(msg);
      if (onError) onError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {localError && (
        <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{localError}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={`w-full py-3.5 px-5 bg-white hover:bg-[#F8FAFF] active:scale-[0.99] border border-[#EAEDF4] hover:border-[#38bdf8]/50 rounded-2xl font-bold text-sm text-[#0F1730] shadow-[0_4px_16px_-4px_rgba(32,87,159,0.08)] hover:shadow-[0_8px_24px_-6px_rgba(0,95,255,0.14)] transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed group relative overflow-hidden ${className}`}
      >
        {/* Subtle hover gradient shimmer */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#005fff]/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />

        {loading ? (
          <span className="inline-flex items-center gap-2.5 text-[#005fff] text-xs font-bold">
            <span className="w-4 h-4 border-2 border-[#005fff] border-t-transparent rounded-full animate-spin" />
            Đang xác thực bảo mật Google...
          </span>
        ) : (
          <>
            <div className="w-5 h-5 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            </div>
            <span className="tracking-[-0.01em]">{label}</span>
          </>
        )}
      </button>
    </div>
  );
}
