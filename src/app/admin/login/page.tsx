"use client";

import { useState, useTransition } from "react";
import { login } from "@/actions/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShieldCheck, KeyRound, User, ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("Admin@HSA2026!");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);

    startTransition(async () => {
      const result = await login(formData);

      if (result?.success) {
        router.push("/admin/exams");
        router.refresh();
      } else {
        setError(result?.error || "Đã xảy ra lỗi khi đăng nhập.");
      }
    });
  }

  const handleFillDefault = () => {
    setUsername("admin");
    setPassword("Admin@HSA2026!");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center text-purple-600 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-9 h-9 text-purple-600" />
          </div>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Đăng Nhập Quản Trị Viên
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Cổng kiểm soát an toàn & quản lý đề thi HSA Master
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-sm rounded-3xl border border-slate-200">
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Tên đăng nhập
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mật khẩu quản trị
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all font-mono"
                />
              </div>
            </div>

            {/* Quick Autofill Helper */}
            <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-100 flex items-center justify-between text-xs">
              <span className="text-purple-800 font-medium">Tài khoản mặc định: <strong>admin</strong></span>
              <button
                type="button"
                onClick={handleFillDefault}
                className="text-purple-700 font-bold hover:underline cursor-pointer"
              >
                Tự điền
              </button>
            </div>

            <div className="pt-2">
              <Button 
                type="submit" 
                className="w-full py-3 h-auto bg-purple-700 hover:bg-purple-800 font-black text-sm rounded-xl shadow-xs transition-all cursor-pointer text-white" 
                disabled={isPending}
              >
                {isPending ? "Đang xác thực an toàn..." : "Đăng nhập Quản trị"}
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quay về trang chủ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
