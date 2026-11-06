"use client";

import React, { useState } from "react";
import Link from "next/link";
import { HeroSection } from "@/components/home/HeroSection";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";
import { Sun, Moon, ArrowLeft, Check, Sparkles } from "lucide-react";

export default function DemoPalettePage() {
  const [activeTheme, setActiveTheme] = useState<"light" | "dark-oxford">("light");

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* Top Controller Bar */}
      <div className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm py-3 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Về Trang Chủ</span>
            </Link>
            <div className="h-4 w-px bg-slate-200 hidden sm:block" />
            <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>So Sánh 2 Phương Án Màu Sắc Hero (No-AI-Slop)</span>
            </span>
          </div>

          {/* Theme Switcher Pills */}
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTheme("light")}
              className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                activeTheme === "light"
                  ? "bg-white text-blue-700 shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>Phương án 1: Light Academic (Swiss EdTech)</span>
              {activeTheme === "light" && <Check className="w-3.5 h-3.5 text-blue-600" />}
            </button>

            <button
              type="button"
              onClick={() => setActiveTheme("dark-oxford")}
              className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                activeTheme === "dark-oxford"
                  ? "bg-[#0B132B] text-white shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-sky-400" />
              <span>Phương án 2: Dark Oxford Midnight</span>
              {activeTheme === "dark-oxford" && <Check className="w-3.5 h-3.5 text-sky-400" />}
            </button>
          </div>
        </div>
      </div>

      {/* Embedded Live Header for the Active Theme */}
      <header
        className={`w-full transition-colors duration-300 ${
          activeTheme === "light"
            ? "bg-white/90 border-b border-slate-200/80 text-slate-800"
            : "bg-[#0B132B] border-b border-slate-800/80 text-white"
        } py-3.5 px-4 sm:px-8`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center">
              <HsaLogoIcon size={34} />
            </div>
            <span
              className={`text-base sm:text-lg font-extrabold tracking-[-0.03em] ${
                activeTheme === "light" ? "text-slate-900" : "text-white"
              }`}
            >
              HSA Master
            </span>
          </div>

          <nav
            className={`hidden md:flex items-center gap-1 p-1 rounded-xl ${
              activeTheme === "light"
                ? "bg-slate-100 border border-slate-200"
                : "bg-slate-900/80 border border-slate-800"
            }`}
          >
            {["Trang Chủ", "Thi Thử", "Tiến Độ"].map((tab, idx) => (
              <span
                key={tab}
                className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  idx === 0
                    ? activeTheme === "light"
                      ? "bg-white text-blue-700 shadow-xs font-bold"
                      : "bg-slate-800 text-white shadow-xs font-bold"
                    : activeTheme === "light"
                    ? "text-slate-600 hover:text-slate-900"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {tab}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <span
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                activeTheme === "light"
                  ? "text-slate-700 hover:bg-slate-100"
                  : "text-slate-200 hover:bg-slate-800"
              }`}
            >
              Đăng Nhập
            </span>
            <span
              className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md cursor-pointer transition-transform active:scale-95 ${
                activeTheme === "light"
                  ? "bg-[#2563EB] hover:bg-[#1D4ED8] shadow-blue-500/20"
                  : "bg-[#2563EB] hover:bg-[#1D4ED8] shadow-blue-500/25"
              }`}
            >
              Đăng Ký
            </span>
          </div>
        </div>
      </header>

      {/* Render the Hero Section in the selected theme */}
      <main className="flex-1">
        <HeroSection theme={activeTheme} />

        {/* Evaluation Summary Panel below Hero */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600">
                  THÔNG SỐ THIẾT KẾ & BẢNG MÀU
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  {activeTheme === "light"
                    ? "Phương án 1: Light Academic Canvas (Swiss EdTech)"
                    : "Phương án 2: Dark Oxford Midnight (Xanh Oxford & Trắng Tuyết)"}
                </h3>
              </div>
              <div className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {activeTheme === "light" ? "Khuyên dùng · Đồng nhất toàn trang" : "Dark Mode không xanh lá"}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="font-bold text-slate-800">1. Nền & Họa tiết CAD</div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {activeTheme === "light"
                    ? "Nền Slate-50 (#F8FAFC) mịn như giấy thi. Lưới CAD nét chì xám nhạt (rgba(148,163,184,0.2)) với tâm chữ thập xanh dương mảnh."
                    : "Nền Midnight Navy (#0B132B). Lưới CAD đơn sắc trắng mờ 3% (rgba(255,255,255,0.035)) với dấu cộng Ice Blue."}
                </p>
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="font-bold text-slate-800">2. Màu Chủ Đạo & Nút Bấm</div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {activeTheme === "light"
                    ? "Màu Royal Blue (#2563EB) và Oxford Navy (#0F172A). Nút CTA 'Vào Phòng Thi Ngay' xanh dương uy tín, loại bỏ hoàn toàn xanh lá neon."
                    : "Màu Royal Blue (#2563EB) kết hợp Ice Blue (#38BDF8). Nút CTA Royal Blue bóng đổ xanh dịu mắt, không lóa."}
                </p>
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="font-bold text-slate-800">3. Vị Trí Xanh Lá (Emerald)</div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Màu xanh lá (#10B981) được cô lập đúng chức năng sư phạm: chỉ xuất hiện khi thí sinh chọn đúng phương án A trong câu hỏi trắc nghiệm.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
