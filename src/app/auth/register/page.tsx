"use client";

import { useState, useTransition } from "react";
import { register } from "@/actions/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  UserPlus, 
  User, 
  Mail, 
  Lock, 
  AlertCircle, 
  ArrowLeft, 
  GraduationCap, 
  Check, 
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export default function RegisterPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password strength checker
  const hasLength = password.length >= 6;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isMatch = password.length > 0 && password === confirmPassword;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    if (!hasLength || !hasLetter) {
      setError("Mật khẩu phải chứa ít nhất 6 ký tự gồm cả chữ cái.");
      return;
    }

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("username", username);
    formData.append("email", email);
    formData.append("password", password);

    startTransition(async () => {
      const res = await register(formData);
      if (res?.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(res?.error || "Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.");
      }
    });
  };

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
          Đăng Ký Tài Khoản Thí Sinh
        </h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Tạo tài khoản để lưu bảng điểm, theo dõi tiến độ và xếp hạng
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-sm rounded-3xl border border-slate-200/90">
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Họ và tên thí sinh
              </label>
              <div className="relative">
                <Sparkles className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Tên đăng nhập (Username)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="hocsinh2026"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Địa chỉ Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hocsinh@gmail.com"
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
                  placeholder="Tối thiểu 6 ký tự..."
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Xác nhận lại mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu..."
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Password checklist */}
            {password.length > 0 && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5 text-[11px]">
                <div className={`flex items-center gap-1.5 ${hasLength ? "text-emerald-700 font-bold" : "text-slate-500"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasLength ? "text-emerald-600" : "text-slate-300"}`} />
                  <span>Ít nhất 6 ký tự</span>
                </div>
                <div className={`flex items-center gap-1.5 ${hasLetter ? "text-emerald-700 font-bold" : "text-slate-500"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasLetter ? "text-emerald-600" : "text-slate-300"}`} />
                  <span>Có chứa chữ cái</span>
                </div>
                <div className={`flex items-center gap-1.5 ${isMatch ? "text-emerald-700 font-bold" : "text-slate-500"}`}>
                  <Check className={`w-3.5 h-3.5 ${isMatch ? "text-emerald-600" : "text-slate-300"}`} />
                  <span>Mật khẩu xác nhận trùng khớp</span>
                </div>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isPending}
                className="w-full py-3 h-auto bg-blue-600 hover:bg-blue-700 font-black text-sm rounded-xl shadow-xs transition-all cursor-pointer"
              >
                {isPending ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="animate-spin">⏳</span> Đang tạo tài khoản...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <UserPlus className="w-4 h-4" /> Đăng Ký Tài Khoản
                  </span>
                )}
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Đã có tài khoản?</span>
            <Link
              href="/auth/login"
              className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
            >
              Đăng nhập ngay &rarr;
            </Link>
          </div>
        </div>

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
