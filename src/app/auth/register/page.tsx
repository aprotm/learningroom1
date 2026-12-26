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
import { FirebaseGoogleButton } from "@/components/auth/FirebaseGoogleButton";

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
          Đăng ký tài khoản thí sinh
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Tạo tài khoản để lưu bảng điểm, theo dõi tiến độ và sổ lỗi sai
        </p>
      </div>

      <div className="relative mt-7 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="relative overflow-hidden rounded-2xl bg-white p-7 sm:p-9 border border-[#E6E2D8] shadow-[0_1px_2px_rgba(20,20,19,0.04),0_12px_28px_-18px_rgba(20,20,19,0.1)]">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-xs font-semibold text-[#DC2626]">
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Google 1-Tap Sign-In / Sign-Up via Firebase */}
          <div className="mb-6">
            <FirebaseGoogleButton 
              label="Đăng ký nhanh với Google"
              redirectTo="/dashboard" 
              onError={(msg) => setError(msg)} 
            />
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase tracking-wider font-bold">
                <span className="bg-white px-4 text-slate-600">Hoặc điền biểu mẫu</span>
              </div>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="register-fullname" className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-2">
                Họ và tên thí sinh
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#2563EB] group-focus-within:border-[#2563EB]/30 transition-colors shadow-2xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <input
                  id="register-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFC] border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-[#0F172A] placeholder-slate-500 focus:outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:bg-white transition-colors duration-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-username" className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-2">
                Tên đăng nhập (Username)
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#2563EB] group-focus-within:border-[#2563EB]/30 transition-colors shadow-2xs">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="register-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="hocsinh2026"
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFC] border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-[#0F172A] placeholder-slate-500 focus:outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:bg-white transition-colors duration-200 font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-2">
                Địa chỉ Email
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#2563EB] group-focus-within:border-[#2563EB]/30 transition-colors shadow-2xs">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hocsinh@gmail.com"
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFC] border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-[#0F172A] placeholder-slate-500 focus:outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:bg-white transition-colors duration-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-password" className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-2">
                Mật khẩu
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#2563EB] group-focus-within:border-[#2563EB]/30 transition-colors shadow-2xs">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="register-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự..."
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFC] border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-[#0F172A] placeholder-slate-500 focus:outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:bg-white transition-colors duration-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-confirm-password" className="block text-[11px] font-black text-slate-700 uppercase tracking-wider mb-2">
                Xác nhận lại mật khẩu
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-[#2563EB] group-focus-within:border-[#2563EB]/30 transition-colors shadow-2xs">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="register-confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu..."
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFC] border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-[#0F172A] placeholder-slate-500 focus:outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:bg-white transition-colors duration-200"
                />
              </div>
            </div>

            {/* Password checklist */}
            {password.length > 0 && (
              <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-slate-200 space-y-2 text-xs">
                <div className={`flex items-center gap-2 ${hasLength ? "text-[#059669] font-bold" : "text-slate-600"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasLength ? "text-[#059669]" : "text-slate-500"}`} />
                  <span>Ít nhất 6 ký tự</span>
                </div>
                <div className={`flex items-center gap-2 ${hasLetter ? "text-[#059669] font-bold" : "text-slate-600"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasLetter ? "text-[#059669]" : "text-slate-500"}`} />
                  <span>Có chứa chữ cái</span>
                </div>
                <div className={`flex items-center gap-2 ${isMatch ? "text-[#059669] font-bold" : "text-slate-600"}`}>
                  <Check className={`w-3.5 h-3.5 ${isMatch ? "text-[#059669]" : "text-slate-500"}`} />
                  <span>Mật khẩu xác nhận trùng khớp</span>
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="w-full min-h-[44px] py-3.5 px-6 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white font-bold text-sm active:scale-[0.98] transition-[background-color,transform] duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Đang tạo tài khoản...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <UserPlus className="w-4 h-4" /> Đăng Ký Tài Khoản
                  </span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-7 pt-6 border-t border-[#E6E2D8] flex items-center justify-between text-xs">
            <span className="text-[#57534E]">Đã có tài khoản?</span>
            <Link
              href="/auth/login"
              className="font-bold text-[#047857] hover:text-[#065F46] hover:underline"
            >
              Đăng nhập ngay &rarr;
            </Link>
          </div>
        </div>

        <div className="mt-7 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay về Trang chủ
          </Link>
        </div>
      </div>
    </main>
  );
}
