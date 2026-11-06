import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { LogIn, UserPlus } from "lucide-react";
import { UserDropdown } from "./UserDropdown";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";
import { HeaderContainer } from "./HeaderContainer";

export async function Header() {
  const session = await getCurrentSession();

  return (
    <HeaderContainer>
      {/* Brand Logo */}
      <Link href="/" className="flex items-center gap-2.5 group shrink-0">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
          <HsaLogoIcon size={34} />
        </div>
        <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-[-0.03em] leading-none group-hover:text-blue-600 transition-colors">
          HSA Master
        </span>
      </Link>

      {/* Streamlined EdTech Navigation: Trang Chủ, Thi Thử, Tiến Độ - Đồng nhất 1 phong cách */}
      <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200/80 shadow-xs">
        <Link
          href="/"
          className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all"
        >
          Trang Chủ
        </Link>

        <Link
          href="/exams"
          className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all"
        >
          Thi Thử
        </Link>

        <Link
          href="/dashboard"
          className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-white transition-all"
        >
          Tiến Độ
        </Link>
      </nav>

      {/* User / Authentication Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {session ? (
          <UserDropdown session={session} />
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100/90 transition-all"
            >
              <LogIn className="w-3.5 h-3.5 text-blue-600" />
              <span>Đăng Nhập</span>
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-md shadow-blue-500/20 active:scale-95 transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Đăng Ký</span>
            </Link>
          </div>
        )}
      </div>
    </HeaderContainer>
  );
}
