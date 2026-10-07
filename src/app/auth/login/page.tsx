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
  GraduationCap, 
  ShieldCheck,
  CheckCircle2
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
    <div className="relative overflow-hidden rounded-[28px] bg-white/95 backdrop-blur-2xl p-7 sm:p-10 border border-[#EAEDF4] shadow-[0_24px_52px_-30px_rgba(32,87,159,0.22)]">
      {registered && (
        <div className="mb-6 p-4 bg-[#EEF8FF] border border-[#DBE7F8] rounded-2xl flex items-center gap-3 text-xs font-semibold text-[#005fff] animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#005fff] shrink-0" />
          <span>Đăng ký thành công! Hãy đăng nhập để bắt đầu lộ trình luyện thi.</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-rose-50/90 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs font-semibold text-rose-700 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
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
            <div className="w-full border-t border-[#EAEDF4]" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-wider font-bold">
            <span className="bg-white px-4 text-[#8A9BB5]">Hoặc với mật khẩu</span>
          </div>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-[11px] font-black text-[#526180] uppercase tracking-wider mb-2">
            Tên đăng nhập hoặc Email
          </label>
          <div className="relative group">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEDF4] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#526180] group-focus-within:text-[#005fff] group-focus-within:border-[#005fff]/30 transition-colors shadow-2xs">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin hoặc email của bạn..."
              className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFF] border border-[#EAEDF4] rounded-2xl text-xs sm:text-sm font-semibold text-[#0F1730] placeholder-[#8A9BB5] focus:outline-none focus:border-[#005fff] focus:ring-4 focus:ring-[#005fff]/10 focus:bg-white transition-all duration-200"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-black text-[#526180] uppercase tracking-wider mb-2">
            Mật khẩu
          </label>
          <div className="relative group">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEDF4] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#526180] group-focus-within:text-[#005fff] group-focus-within:border-[#005fff]/30 transition-colors shadow-2xs">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFF] border border-[#EAEDF4] rounded-2xl text-xs sm:text-sm font-semibold text-[#0F1730] placeholder-[#8A9BB5] focus:outline-none focus:border-[#005fff] focus:ring-4 focus:ring-[#005fff]/10 focus:bg-white transition-all duration-200"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2.5 text-xs font-semibold text-[#526180] hover:text-[#0F1730] cursor-pointer select-none transition-colors">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded-md border-[#EAEDF4] text-[#005fff] focus:ring-[#005fff] cursor-pointer"
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white font-bold text-sm shadow-[0_12px_24px_-8px_rgba(59,130,246,0.55)] hover:shadow-[0_16px_32px_-8px_rgba(59,130,246,0.65)] hover:brightness-105 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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

      <div className="mt-7 pt-6 border-t border-[#EAEDF4] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <span className="text-[#526180]">Chưa có tài khoản thí sinh?</span>
        <Link
          href="/auth/register"
          className="font-bold text-[#005fff] hover:text-[#0047cc] hover:underline"
        >
          Đăng ký tài khoản mới &rarr;
        </Link>
      </div>

      {/* Master Admin quickfill chip */}
      <div className="mt-5 p-3.5 bg-[#F8FAFF] border border-[#DBE7F8] rounded-2xl text-[11px] text-[#405F7F] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <div className="p-1.5 bg-emerald-100/70 text-emerald-700 rounded-lg shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <span>Tài khoản Admin: <strong className="text-[#0F1730]">admin</strong> / <strong className="text-[#0F1730]">Admin@HSA2026!</strong></span>
        </div>
        <button
          type="button"
          onClick={() => {
            setUsername("admin");
            setPassword("Admin@HSA2026!");
          }}
          className="px-2.5 py-1 rounded-full bg-white border border-[#DBE7F8] hover:border-[#005fff] text-[10px] font-bold text-[#005fff] shadow-2xs hover:bg-[#EEF8FF] transition-all shrink-0 cursor-pointer"
        >
          Điền nhanh
        </button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative selection:bg-[#005fff] selection:text-white">
      {/* Ambient background glow dots */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[340px] bg-gradient-to-tr from-[#5fbfff]/20 via-[#3b82f6]/15 to-transparent blur-[110px] pointer-events-none rounded-full" />
      <div className="absolute bottom-1/4 left-1/3 w-[360px] h-[260px] bg-indigo-500/10 blur-[100px] pointer-events-none rounded-full" />

      <div className="relative sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <Link href="/" className="inline-flex items-center gap-3.5 mb-7 group">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform shadow-[0_8px_20px_-6px_rgba(0,95,255,0.4)]">
            <HsaLogoIcon size={48} />
          </div>
          <div className="text-left">
            <span className="text-xl font-bold text-[#0F1730] tracking-[-0.035em] block leading-tight">HSA Master</span>
            <span className="text-[11px] font-bold text-[#005fff] tracking-wider uppercase block">Luyện Thi ĐGNL</span>
          </div>
        </Link>

        <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1730] tracking-[-0.035em]">
          Đăng Nhập Tài Khoản
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#526180]">
          Truy cập hệ thống luyện thi, lưu bảng điểm và quản trị đề thi
        </p>
      </div>

      <div className="relative mt-7 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <Suspense fallback={<div className="p-10 text-center text-xs text-[#8A9BB5]">Đang tải biểu mẫu...</div>}>
          <LoginForm />
        </Suspense>

        <div className="mt-7 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#526180] hover:text-[#0F1730] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay về Trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
