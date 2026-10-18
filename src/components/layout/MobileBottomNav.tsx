"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Zap, FileText, BarChart3 } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();

  // Hide bottom navigation in exam mode to eliminate distractions
  if (!pathname || pathname.startsWith("/exam/")) {
    return null;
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
      label: "Tiến độ",
      href: "/dashboard",
      icon: BarChart3,
      isActive: pathname.startsWith("/dashboard"),
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-1 shadow-lg shadow-slate-900/10">
      <div className="flex items-center justify-around h-14 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[11px] font-bold transition-all ${
                item.isActive
                  ? "text-blue-600 scale-105"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${item.isActive ? "stroke-[2.5]" : "stroke-[1.75]"}`} />
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
