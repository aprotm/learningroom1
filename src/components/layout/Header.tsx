import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { GraduationCap, LogIn, UserPlus } from "lucide-react";
import { UserDropdown } from "./UserDropdown";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export async function Header() {
  const session = await getCurrentSession();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 h-16 sm:h-18 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center p-1 shadow-xs group-hover:border-blue-400 group-hover:shadow-md transition-all">
            <HsaLogoIcon size={32} />
          </div>
          <span className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight group-hover:text-blue-600 transition-colors">
            HSA Master
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/80 transition-colors"
          >
            Trang Chủ
          </Link>

          <Link
            href="/courses"
            className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/80 transition-colors"
          >
            Khóa Học
          </Link>
          
          <Link
            href="/exams"
            className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/80 transition-colors"
          >
            Thi Thử
          </Link>

          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100/80 transition-colors"
          >
            Tiến Độ
          </Link>
        </nav>

        {/* User / Authentication Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {session ? (
            <UserDropdown session={session} />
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
