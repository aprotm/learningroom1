import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { logout } from "@/actions/auth";
import { 
  GraduationCap, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  LayoutDashboard,
  LogOut,
  Sparkles,
  BookOpen,
  Compass
} from "lucide-react";

export async function Header() {
  const session = await getCurrentSession();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20 group-hover:scale-105 group-hover:shadow-md group-hover:shadow-blue-500/30 transition-all">
            <GraduationCap className="w-5 h-5 transition-transform group-hover:-rotate-6" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-black text-slate-900 tracking-tight leading-tight group-hover:text-blue-600 transition-colors">
                HSA Master
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-extrabold rounded-md bg-blue-50 text-blue-700 border border-blue-200/60 leading-none">
                2025-2026
              </span>
            </div>
            <span className="text-[10px] font-semibold text-slate-500 tracking-wide block">
              Khảo thí ĐGNL ĐHQGHN
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            href="/"
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/70 transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            Trang Chủ
          </Link>
          
          <Link
            href="/exams"
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/70 transition-colors flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
            Ngân Hàng Đề
          </Link>

          <Link
            href="/mistakes"
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-amber-600 hover:bg-amber-50/60 transition-colors flex items-center gap-1.5"
          >
            <span className="text-amber-500 font-black">🔥</span>
            <span>Sổ Lỗi Sai</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[9px] font-black tracking-tight">AI</span>
          </Link>

          {session && (
            <Link
              href="/dashboard"
              className="px-3 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200/60 transition-colors flex items-center gap-1.5 ml-1"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-blue-600" />
              <span>Dashboard</span>
            </Link>
          )}

          {session && session.role === "admin" && (
            <Link
              href="/admin/exams"
              className="px-3 py-2 rounded-xl text-xs font-bold text-purple-700 bg-purple-50/80 hover:bg-purple-100/80 border border-purple-200/60 transition-colors flex items-center gap-1.5 ml-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
              <span>Quản Trị</span>
            </Link>
          )}
        </nav>

        {/* User / Authentication Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {session ? (
            <div className="flex items-center gap-2">
              {/* Profile Pill & Role Switcher */}
              <Link
                href={session.role === "admin" ? "/admin/exams" : "/dashboard"}
                className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/60 transition-all group"
                title={session.role === "admin" ? "Quản trị viên - Bấm để vào Cổng Quản trị" : "Học sinh - Bấm để vào Dashboard"}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs text-white shadow-xs transition-transform group-hover:scale-105 ${
                  session.role === "admin" 
                    ? "bg-gradient-to-tr from-purple-600 to-indigo-600 shadow-purple-500/20" 
                    : "bg-gradient-to-tr from-blue-600 to-sky-500 shadow-blue-500/20"
                }`}>
                  {session.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
                    {session.fullName}
                  </div>
                  <div className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                    session.role === "admin" ? "text-purple-600" : "text-blue-600"
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
                    {session.role === "admin" ? "Admin" : "Học Sinh"}
                  </div>
                </div>
              </Link>

              {/* Quick Switch to Dashboard if Admin */}
              {session.role === "admin" && (
                <Link
                  href="/dashboard"
                  className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                  title="Chuyển sang giao diện Học Sinh"
                >
                  <Compass className="w-3.5 h-3.5 text-blue-600" />
                  Giao diện HS
                </Link>
              )}

              {/* Logout Form */}
              <form action={logout}>
                <button
                  type="submit"
                  className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-100/80 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold text-slate-600 border border-slate-200/60 transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Đăng xuất khỏi tài khoản"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline">Thoát</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng Nhập</span>
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm shadow-blue-600/20 hover:shadow-md hover:shadow-blue-600/30 transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>Đăng Ký</span>
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
