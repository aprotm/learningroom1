"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen } from "lucide-react";

const NAV_ITEMS: ReadonlyArray<{ href: string; label: string; icon?: boolean }> = [
  { href: "/", label: "Trang Chủ" },
  { href: "/exams", label: "Thi Thử" },
  { href: "/courses", label: "Chuyên Đề" },
  { href: "/handbook", label: "Sổ Tay", icon: true },
  { href: "/mistakes", label: "Sổ Lỗi Sai" },
  { href: "/dashboard", label: "Tiến Độ" },
];

export function HeaderNavLinks() {
  const pathname = usePathname() || "/";

  return (
    <nav
      aria-label="Điều hướng chính"
      className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE9] border border-[#E6E2D8]"
    >
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`px-2.5 lg:px-3.5 py-1.5 rounded-lg text-xs lg:text-sm font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 inline-flex items-center gap-1.5 ${
              isActive
                ? "bg-white text-[#047857] shadow-[0_1px_2px_rgba(20,20,19,0.06)] border border-[#E6E2D8]"
                : "text-[#57534E] hover:text-[#141413] hover:bg-white/70 border border-transparent"
            }`}
          >
            {item.icon && (
              <BookOpen
                className={`w-3.5 h-3.5 shrink-0 ${
                  isActive ? "text-[#047857]" : "text-[#57534E]"
                }`}
              />
            )}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
