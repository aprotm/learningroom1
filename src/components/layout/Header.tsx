import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { LogIn, UserPlus } from "lucide-react";
import { UserDropdown } from "./UserDropdown";
import { NotificationBell } from "./NotificationBell";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";
import { HeaderContainer } from "./HeaderContainer";
import { HeaderNavLinks } from "./HeaderNavLinks";

export async function Header() {
  const session = await getCurrentSession();

  return (
    <HeaderContainer>
      {/* Brand Logo */}
      <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center">
          <HsaLogoIcon size={32} />
        </div>
        <span className="text-sm sm:text-lg font-extrabold text-[#141413] tracking-[-0.03em] leading-none whitespace-nowrap group-hover:text-[#047857] transition-colors">
          HSA Master
        </span>
      </Link>

      {/* Primary Academic Navigation */}
      <HeaderNavLinks />

      {/* User / Authentication Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <NotificationBell />
        {session ? (
          <UserDropdown session={session} />
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] whitespace-nowrap transition-colors"
            >
              <LogIn className="hidden sm:inline w-3.5 h-3.5 text-[#047857]" />
              <span>Đăng Nhập</span>
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs font-bold whitespace-nowrap active:scale-[0.97] transition-[background-color,transform] duration-150"
            >
              <UserPlus className="hidden sm:inline w-3.5 h-3.5" />
              <span>Đăng Ký</span>
            </Link>
          </div>
        )}
      </div>
    </HeaderContainer>
  );
}
