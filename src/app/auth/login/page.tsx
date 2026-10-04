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
    <div className="bg-white py-8 px-6 sm:px-10 shadow-sm rounded-3xl border border-slate-200/90">
      {registered && (
        <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Đăng ký thành công! Hãy đăng nhập để bắt đầu.</span>
        </div>
      )}

      {error && (
        <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Tên đăng nhập hoặc Email
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin hoặc email của bạn..."
              className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Mật khẩu
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={isPending}
            className="w-full py-3 h-auto bg-blue-600 hover:bg-blue-700 font-black text-sm rounded-xl shadow-xs transition-all cursor-pointer"
          >
            {isPending ? (
              <span className="inline-flex items-center gap-2">
                <span className="animate-spin">⏳</span> Đang xác thực an toàn...
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <LogIn className="w-4 h-4" /> Đăng Nhập
              </span>
            )}
          </Button>
        </div>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <span className="text-slate-500">Chưa có tài khoản thí sinh?</span>
        <Link
          href="/auth/register"
          className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
        >
          Đăng ký tài khoản mới &rarr;
        </Link>
      </div>

      {/* Master Admin hint */}
      <div className="mt-4 p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[11px] text-slate-600 flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Tài khoản Admin: <strong>admin</strong> / <strong>Admin@HSA2026!</strong></span>
        </div>
        <button
          type="button"
          onClick={() => {
            setUsername("admin");
            setPassword("Admin@HSA2026!");
          }}
          className="text-[10px] font-bold text-blue-600 hover:underline shrink-0 cursor-pointer"
        >
          Điền nhanh
        </button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-3 mb-6 group">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform shadow-md shadow-blue-900/20">
            <HsaLogoIcon size={48} />
          </div>
          <div className="text-left">
            <span className="text-xl font-black text-slate-900 tracking-tight block leading-tight">HSA Master</span>
            <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">Luyện Thi ĐGNL</span>
          </div>
        </Link>

        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Đăng Nhập Tài Khoản
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Truy cập hệ thống luyện thi, lưu bảng điểm và quản trị đề thi
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Đang tải biểu mẫu...</div>}>
          <LoginForm />
        </Suspense>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay về Trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
