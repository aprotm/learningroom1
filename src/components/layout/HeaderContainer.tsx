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
    <header className="sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow] duration-200">
      <div
        className={`w-full transition-[background-color,border-color,box-shadow] duration-200 ${
          shouldBeSolid
            ? "bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E6E2D8] shadow-[0_1px_2px_rgba(20,20,19,0.04)] py-2.5 px-3 sm:px-6"
            : "bg-[#FAF9F5]/90 backdrop-blur-xs border-b border-[#E6E2D8]/60 py-3 px-3 sm:px-6"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-1 sm:px-2 flex items-center justify-between gap-2 sm:gap-4">
          {children}
        </div>
      </div>
    </header>
  );
}
