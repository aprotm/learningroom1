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
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative selection:bg-[#005fff] selection:text-white">
      {/* Ambient background glow dots */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[360px] bg-gradient-to-tr from-[#5fbfff]/20 via-[#3b82f6]/15 to-transparent blur-[110px] pointer-events-none rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-[380px] h-[280px] bg-indigo-500/10 blur-[100px] pointer-events-none rounded-full" />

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
          Đăng Ký Tài Khoản Thí Sinh
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#526180]">
          Tạo tài khoản để lưu bảng điểm, theo dõi tiến độ và xếp hạng
        </p>
      </div>

      <div className="relative mt-7 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="relative overflow-hidden rounded-[28px] bg-white/95 backdrop-blur-2xl p-7 sm:p-10 border border-[#EAEDF4] shadow-[0_24px_52px_-30px_rgba(32,87,159,0.22)]">
          {error && (
            <div className="mb-6 p-4 bg-rose-50/90 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs font-semibold text-rose-700 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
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
                <div className="w-full border-t border-[#EAEDF4]" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase tracking-wider font-bold">
                <span className="bg-white px-4 text-[#8A9BB5]">Hoặc điền biểu mẫu</span>
              </div>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-[11px] font-black text-[#526180] uppercase tracking-wider mb-2">
                Họ và tên thí sinh
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEDF4] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#526180] group-focus-within:text-[#005fff] group-focus-within:border-[#005fff]/30 transition-colors shadow-2xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFF] border border-[#EAEDF4] rounded-2xl text-xs sm:text-sm font-semibold text-[#0F1730] placeholder-[#8A9BB5] focus:outline-none focus:border-[#005fff] focus:ring-4 focus:ring-[#005fff]/10 focus:bg-white transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black text-[#526180] uppercase tracking-wider mb-2">
                Tên đăng nhập (Username)
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEDF4] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#526180] group-focus-within:text-[#005fff] group-focus-within:border-[#005fff]/30 transition-colors shadow-2xs">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="hocsinh2026"
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFF] border border-[#EAEDF4] rounded-2xl text-xs sm:text-sm font-semibold text-[#0F1730] placeholder-[#8A9BB5] focus:outline-none focus:border-[#005fff] focus:ring-4 focus:ring-[#005fff]/10 focus:bg-white transition-all duration-200 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black text-[#526180] uppercase tracking-wider mb-2">
                Địa chỉ Email
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEDF4] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#526180] group-focus-within:text-[#005fff] group-focus-within:border-[#005fff]/30 transition-colors shadow-2xs">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hocsinh@gmail.com"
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
                  placeholder="Tối thiểu 6 ký tự..."
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFF] border border-[#EAEDF4] rounded-2xl text-xs sm:text-sm font-semibold text-[#0F1730] placeholder-[#8A9BB5] focus:outline-none focus:border-[#005fff] focus:ring-4 focus:ring-[#005fff]/10 focus:bg-white transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black text-[#526180] uppercase tracking-wider mb-2">
                Xác nhận lại mật khẩu
              </label>
              <div className="relative group">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#EAEDF4] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 text-[#526180] group-focus-within:text-[#005fff] group-focus-within:border-[#005fff]/30 transition-colors shadow-2xs">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu..."
                  className="block w-full pl-13 pr-4 py-3 bg-[#F8FAFF] border border-[#EAEDF4] rounded-2xl text-xs sm:text-sm font-semibold text-[#0F1730] placeholder-[#8A9BB5] focus:outline-none focus:border-[#005fff] focus:ring-4 focus:ring-[#005fff]/10 focus:bg-white transition-all duration-200"
                />
              </div>
            </div>

            {/* Password checklist */}
            {password.length > 0 && (
              <div className="p-4 bg-[#F8FAFF] rounded-2xl border border-[#EAEDF4] space-y-2 text-xs">
                <div className={`flex items-center gap-2 ${hasLength ? "text-emerald-700 font-bold" : "text-[#8A9BB5]"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasLength ? "text-emerald-600" : "text-[#8A9BB5]"}`} />
                  <span>Ít nhất 6 ký tự</span>
                </div>
                <div className={`flex items-center gap-2 ${hasLetter ? "text-emerald-700 font-bold" : "text-[#8A9BB5]"}`}>
                  <Check className={`w-3.5 h-3.5 ${hasLetter ? "text-emerald-600" : "text-[#8A9BB5]"}`} />
                  <span>Có chứa chữ cái</span>
                </div>
                <div className={`flex items-center gap-2 ${isMatch ? "text-emerald-700 font-bold" : "text-[#8A9BB5]"}`}>
                  <Check className={`w-3.5 h-3.5 ${isMatch ? "text-emerald-600" : "text-[#8A9BB5]"}`} />
                  <span>Mật khẩu xác nhận trùng khớp</span>
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white font-bold text-sm shadow-[0_12px_24px_-8px_rgba(59,130,246,0.55)] hover:shadow-[0_16px_32px_-8px_rgba(59,130,246,0.65)] hover:brightness-105 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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

          <div className="mt-7 pt-6 border-t border-[#EAEDF4] flex items-center justify-between text-xs">
            <span className="text-[#526180]">Đã có tài khoản?</span>
            <Link
              href="/auth/login"
              className="font-bold text-[#005fff] hover:text-[#0047cc] hover:underline"
            >
              Đăng nhập ngay &rarr;
            </Link>
          </div>
        </div>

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
