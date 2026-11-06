"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * HeaderContainer
 * Provides transparent header on home hero, and solid dark navy header on inner pages/scroll.
 */
export function HeaderContainer({ children }: { children: React.ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const shouldBeSolid = !isHomePage || isScrolled;

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      <div
        className={`w-full transition-all duration-300 ${
          shouldBeSolid
            ? "bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs py-3 px-4 sm:px-8"
            : "bg-[#F8FAFC]/80 backdrop-blur-xs border-b border-slate-200/50 py-3.5 px-4 sm:px-8"
        }`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {children}
        </div>
      </div>
    </header>
  );
}
