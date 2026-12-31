"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, FileText, GraduationCap, BookOpen, BarChart3 } from "lucide-react";

function PrintQueryObserver({ onPrintChange }: { onPrintChange: (isPrint: boolean) => void }) {
  const searchParams = useSearchParams();
  const isPrint = searchParams?.get("print") === "1";

  useEffect(() => {
    onPrintChange(isPrint);
  }, [isPrint, onPrintChange]);

  return null;
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const [isPrintQuery, setIsPrintQuery] = useState(false);

  // Hide bottom navigation in exam mode, auth pages, and ?print=1 mode to prevent distractions or overlap
  if (
    !pathname ||
    pathname.startsWith("/exam/") ||
    pathname.startsWith("/auth/") ||
    isPrintQuery
  ) {
    return (
      <Suspense fallback={null}>
        <PrintQueryObserver onPrintChange={setIsPrintQuery} />
      </Suspense>
    );
  }

  const navItems = [
    {
      label: "Trang chủ",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: "Thi thử",
      href: "/exams",
      icon: FileText,
      isActive: pathname.startsWith("/exams"),
    },
    {
      label: "Chuyên đề",
      href: "/courses",
      icon: GraduationCap,
      isActive: pathname.startsWith("/courses"),
    },
    {
      label: "Sổ tay",
      href: "/handbook",
      icon: BookOpen,
      isActive: pathname.startsWith("/handbook"),
    },
    {
      label: "Tiến độ",
      href: "/dashboard",
      icon: BarChart3,
      isActive: pathname.startsWith("/dashboard") || pathname.startsWith("/mistakes"),
    },
  ];

  return (
    <>
      <Suspense fallback={null}>
        <PrintQueryObserver onPrintChange={setIsPrintQuery} />
      </Suspense>
      <nav
        aria-label="Điều hướng di động"
        data-mobile-bottom-nav="true"
        className="no-print print:hidden lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-t border-[#E6E2D8] px-2 pt-1.5 pb-[calc(0.35rem+env(safe-area-inset-bottom))] shadow-[0_-2px_12px_rgba(20,20,19,0.05)]"
      >
      <div className="flex items-center justify-around min-h-[50px] max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center flex-1 min-h-[44px] py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                item.isActive
                  ? "text-[#047857]"
                  : "text-[#57534E] hover:text-[#141413]"
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${item.isActive ? "stroke-[2.25]" : "stroke-[1.75]"}`} />
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
      </nav>
    </>
  );
}
