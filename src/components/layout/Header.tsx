import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { LogIn, UserPlus } from "lucide-react";
import { UserDropdown } from "./UserDropdown";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export async function Header() {
  const session = await getCurrentSession();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-xl border-b border-[#EAEDF4] transition-all">
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
            <HsaLogoIcon size={38} />
          </div>
          <span className="text-base sm:text-lg font-bold text-[#0F1730] tracking-[-0.035em] leading-tight group-hover:text-[#005fff] transition-colors">
            HSA Master
          </span>
        </Link>

        {/* Navigation Links with 9study soft pills */}
        <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-full bg-[#F8FAFF] border border-[#EAEDF4]">
          <Link
            href="/"
            className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#0F1730] hover:text-[#005fff] hover:bg-white transition-all shadow-2xs"
          >
            Trang Chủ
          </Link>

          <Link
            href="/courses"
            className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#526180] hover:text-[#0F1730] hover:bg-white transition-all"
          >
            Khóa Học
          </Link>
          
          <Link
            href="/exams"
            className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#526180] hover:text-[#0F1730] hover:bg-white transition-all"
          >
            Thi Thử
          </Link>

          <Link
            href="/dashboard"
            className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#526180] hover:text-[#0F1730] hover:bg-white transition-all"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#526180] hover:text-[#0F1730] hover:bg-[#EEF8FF] transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-[#005fff]" />
                <span>Đăng Nhập</span>
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white text-xs font-semibold shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105 transition-all"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Đăng Ký</span>
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
