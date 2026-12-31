"use client";

import { useState, useTransition } from "react";
import { login } from "@/actions/auth";
import { useRouter } from "next/navigation";
import { KeyRound, User, ArrowLeft, AlertCircle, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { FirebaseGoogleButton } from "@/components/auth/FirebaseGoogleButton";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("username", username.trim());
    formData.append("password", password);

    startTransition(async () => {
      const result = await login(formData);

      if (result?.success) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(result?.error || "Đã xảy ra lỗi khi đăng nhập.");
      }
    });
  }

  return (
    <div
      className="min-h-screen bg-[#FAF9F5] text-[#141413] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8"
      style={{
        backgroundImage: "radial-gradient(rgba(20, 20, 19, 0.045) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="sm:mx-auto sm:w-full sm:max-w-[440px]">
        <div className="flex flex-col items-center text-center mb-7">
          <Link
            href="/"
            className="inline-flex items-center gap-3 mb-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] rounded-xl px-2 py-1"
          >
            <HsaLogoIcon size={40} />
            <div className="text-left">
              <span className="text-lg font-bold text-[#141413] tracking-tight block leading-tight">
                HSARoom
              </span>
              <span className="text-xs font-medium text-[#57534E] block">
                Control Plane
              </span>
            </div>
          </Link>

          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] tracking-[-0.02em]">
            Đăng nhập quản trị
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Cổng xác thực cho ban quản trị và biên tập viên đề thi HSA.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 sm:p-8 border border-[#E6E2D8] shadow-[0_12px_32px_-12px_rgba(20,20,19,0.08)]">
          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-xl flex items-start gap-2.5 text-xs font-medium text-[#B4342E]"
            >
              <AlertCircle className="w-4 h-4 text-[#B4342E] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-6">
            <FirebaseGoogleButton
              label="Đăng nhập bằng Google SSO"
              redirectTo="/admin"
              onError={(msg) => setError(msg)}
            />
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E6E2D8]" />
              </div>
              <div className="relative flex justify-center text-xs font-medium">
                <span className="bg-white px-3 text-[#57534E]">
                  Hoặc tài khoản nội bộ
                </span>
              </div>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Tên đăng nhập hoặc email
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập"
                  className="block w-full pl-10 pr-4 py-2.5 bg-[#FAF9F5] border border-[#E6E2D8] rounded-xl text-sm text-[#141413] placeholder-[#78716C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:border-[#047857] focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#141413] mb-1.5"
              >
                Mật khẩu quản trị
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="block w-full pl-10 pr-11 py-2.5 bg-[#FAF9F5] border border-[#E6E2D8] rounded-xl text-sm text-[#141413] placeholder-[#78716C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:border-[#047857] focus:bg-white transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] cursor-pointer transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="w-full min-h-[44px] py-2.5 px-5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white font-semibold text-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isPending ? "Đang xác thực..." : "Đăng nhập quản trị"}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E6E2D8] text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#57534E] hover:text-[#141413] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] rounded-md px-2 py-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quay về trang chủ</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
