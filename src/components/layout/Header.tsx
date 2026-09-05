import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { logout } from "@/actions/auth";
import { 
  GraduationCap, 
  BookOpen, 
  User, 
  LogOut, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  LayoutDashboard,
  BookMarked
} from "lucide-react";

export async function Header() {
  const session = await getCurrentSession();

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-base font-black text-slate-900 tracking-tight block leading-tight">
              HSA Master
            </span>
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
              Luyện Thi ĐGNL ĐHQGHN
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1.5">
          <Link
            href="/"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/80 transition-colors"
          >
            Trang Chủ
          </Link>
          <Link
            href="/exams"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/80 transition-colors"
          >
            Ngân Hàng Đề Thi
          </Link>
          <Link
            href="/mistakes"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50/70 hover:bg-rose-100 transition-colors flex items-center gap-1.5"
          >
            <BookMarked className="w-3.5 h-3.5 text-rose-600" /> Sổ Lỗi Sai
          </Link>
          <Link
            href="/disclaimer"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-blue-600 hover:bg-slate-100/80 transition-colors"
          >
            Điều Khoản & Bản Quyền
          </Link>


          {session && session.role === "student" && (
            <Link
              href="/dashboard"
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors flex items-center gap-1.5"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard Thí Sinh
            </Link>
          )}
          {session && session.role === "admin" && (
            <Link
              href="/admin/exams"
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600" /> Quản Trị Hệ Thống
            </Link>
          )}
        </nav>

        {/* User / Authentication Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {session ? (
            <div className="flex items-center gap-2 sm:gap-3">
              {/* User badge */}
              <Link
                href={session.role === "admin" ? "/admin/exams" : "/dashboard"}
                className="flex items-center gap-2 p-1.5 sm:pr-3 rounded-2xl bg-slate-100 hover:bg-slate-200/80 transition-colors"
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs text-white shadow-xs ${
                  session.role === "admin" ? "bg-purple-600" : "bg-blue-600"
                }`}>
                  {session.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <span className="text-xs font-bold text-slate-900 block leading-tight truncate max-w-[120px]">
                    {session.fullName}
                  </span>
                  <span className={`text-[9px] font-extrabold uppercase tracking-wider block ${
                    session.role === "admin" ? "text-purple-600" : "text-blue-600"
                  }`}>
                    {session.role === "admin" ? "Quản trị viên" : "Thí sinh"}
                  </span>
                </div>
              </Link>

              {/* Logout Form */}
              <form action={logout}>
                <button
                  type="submit"
                  className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold text-slate-600 transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Đăng xuất"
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <LogIn className="w-4 h-4" /> Đăng Nhập
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-xs hover:shadow transition-all"
              >
                <UserPlus className="w-4 h-4" /> Đăng Ký
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
