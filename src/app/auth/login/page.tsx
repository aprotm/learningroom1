"use client";

import { Suspense, useState, useTransition } from "react";
import { login } from "@/actions/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  LogIn, 
  User, 
  Lock, 
  AlertCircle, 
  ArrowLeft, 
  CheckCircle2,
  Eye,
  EyeOff
} from "lucide-react";
import Link from "next/link";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";
import { FirebaseGoogleButton } from "@/components/auth/FirebaseGoogleButton";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const registered = searchParams?.get("registered");
  const from = searchParams?.get("from");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);
    if (rememberMe) formData.append("rememberMe", "true");

    startTransition(async () => {
      const res = await login(formData);
      if (res?.success) {
        if (from) {
          router.push(from);
        } else if (res.redirectTo) {
          router.push(res.redirectTo);
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      } else {
        setError(res?.error || "Đăng nhập thất bại. Vui lòng thử lại.");
      }
    });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-7 sm:p-9 border border-[#E6E2D8] shadow-[0_1px_2px_rgba(20,20,19,0.04),0_12px_28px_-18px_rgba(20,20,19,0.1)]">
      {registered && (
        <div className="mb-6 p-4 bg-[#EBF5F0] border border-[#059669]/25 rounded-xl flex items-center gap-3 text-xs font-semibold text-[#065F46]">
          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
          <span>Đăng ký thành công! Hãy đăng nhập để bắt đầu lộ trình luyện thi.</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-[#FDF2F2] border border-[#B4342E]/25 rounded-xl flex items-start gap-3 text-xs font-semibold text-[#8E2420]">
          <AlertCircle className="w-4 h-4 text-[#B4342E] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Google 1-Tap Login via Firebase */}
      <div className="mb-6">
        <FirebaseGoogleButton 
          redirectTo={from || "/dashboard"} 
          onError={(msg) => setError(msg)} 
        />
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E6E2D8]" />
          </div>
          <div className="relative flex justify-center text-xs font-semibold">
            <span className="bg-white px-4 text-[#57534E]">Hoặc đăng nhập bằng mật khẩu</span>
          </div>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-username" className="block text-xs font-bold text-[#141413] mb-1.5">
            Email hoặc tên đăng nhập
          </label>
          <div className="relative group">
            <div className="w-9 h-9 rounded-lg bg-[#FAF9F5] border border-[#E6E2D8] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#57534E] group-focus-within:text-[#047857] group-focus-within:border-[#047857]/40 transition-colors">
              <User className="w-4 h-4" />
            </div>
            <input
              id="login-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Email hoặc tên đăng nhập của bạn"
              className="block w-full pl-13 pr-4 py-3 bg-[#FAF9F5] border border-[#E6E2D8] rounded-xl text-sm font-medium text-[#141413] placeholder-[#78716C] focus:outline-none focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 focus:bg-white transition-colors duration-150"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-bold text-[#141413]">
              Mật khẩu
            </label>
            <button
              type="button"
              onClick={() => setShowForgotHelp((v) => !v)}
              className="text-xs font-semibold text-[#047857] hover:text-[#065F46] hover:underline cursor-pointer"
            >
              Quên mật khẩu?
            </button>
          </div>
          <div className="relative group">
            <div className="w-9 h-9 rounded-lg bg-[#FAF9F5] border border-[#E6E2D8] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#57534E] group-focus-within:text-[#047857] group-focus-within:border-[#047857]/40 transition-colors">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="block w-full pl-13 pr-11 py-3 bg-[#FAF9F5] border border-[#E6E2D8] rounded-xl text-sm font-medium text-[#141413] placeholder-[#78716C] focus:outline-none focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 focus:bg-white transition-colors duration-150"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              className="w-9 h-9 rounded-lg flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#141413] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {showForgotHelp && (
            <p className="mt-2 p-3 rounded-xl bg-[#F2EFE9] border border-[#E6E2D8] text-xs text-[#57534E] leading-relaxed">
              Nếu bạn đăng ký bằng Google, hãy dùng nút đăng nhập Google phía trên. Nếu quên mật khẩu tài khoản thường, liên hệ quản trị viên HSARoom để được cấp lại.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-1">
          <label htmlFor="login-remember" className="flex items-center gap-2.5 text-xs font-semibold text-[#57534E] hover:text-[#141413] cursor-pointer select-none transition-colors">
            <input
              id="login-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded-md border-[#E6E2D8] text-[#047857] focus:ring-[#047857] cursor-pointer"
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="w-full min-h-[44px] py-3.5 px-6 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white font-bold text-sm active:scale-[0.98] transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Đang xác thực an toàn...
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <LogIn className="w-4 h-4" /> Đăng Nhập
              </span>
            )}
          </button>
        </div>
      </form>

      <div className="mt-7 pt-6 border-t border-[#E6E2D8] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <span className="text-[#57534E]">Chưa có tài khoản thí sinh?</span>
        <Link
          href="/auth/register"
          className="font-bold text-[#047857] hover:text-[#065F46] hover:underline"
        >
          Đăng ký ngay
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#FAF9F5] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative selection:bg-[#059669]/15 selection:text-[#141413]">
      <div className="relative sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <Link href="/" className="inline-flex items-center gap-3 mb-6 group">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center">
            <HsaLogoIcon size={44} />
          </div>
          <div className="text-left">
            <span className="text-xl font-extrabold text-[#141413] tracking-[-0.03em] block leading-tight">HSA Master</span>
            <span className="text-xs font-semibold text-[#047857] block">Luyện thi ĐGNL ĐHQGHN</span>
          </div>
        </Link>

        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141413] tracking-[-0.02em]">
          Đăng nhập tài khoản thí sinh
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Lưu tiến độ làm bài, phân tích năng lực và sổ lỗi sai cá nhân
        </p>
      </div>

      <div className="relative mt-7 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <Suspense fallback={<div className="p-10 text-center text-sm text-[#57534E]">Đang tải biểu mẫu...</div>}>
          <LoginForm />
        </Suspense>

        <div className="mt-7 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#141413] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Quay về Trang chủ
          </Link>
        </div>
      </div>
    </main>
  );
}
