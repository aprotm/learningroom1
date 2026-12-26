"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { GeometryOfThinkingHeroStage } from "./GeometryOfThinkingHeroStage";

interface HeroSectionProps {
  theme?: "light" | "dark-oxford" | "dark-fervid";
}

export function HeroSection({}: HeroSectionProps) {
  return (
    <section className="relative w-full bg-[#FAF9F5] text-[#141413] border-b border-[#E6E2D8] pt-8 pb-14 sm:pt-14 sm:pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* LEFT 6 COLUMNS: EDITORIAL PROPOSITION & CONVERSION */}
        <div className="lg:col-span-6 flex flex-col items-start text-left space-y-6">
          <div className="space-y-4">
            <h1 className="font-serif text-[36px] sm:text-[48px] lg:text-[54px] font-semibold text-[#141413] tracking-[-0.025em] leading-[1.12] text-balance">
              Chuẩn phòng máy 195 phút. Vững từng điểm số.
            </h1>

            <p className="text-base sm:text-[17px] text-[#57534E] leading-[1.65] max-w-xl">
              Nền tảng luyện thi ĐGNL ĐHQGHN mô phỏng đúng cấu trúc 150 câu khóa giờ 3 phần, phân tích bước giải chi tiết và tự động gom lỗ hổng vào Sổ lỗi sai.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/exams"
              className="px-6 py-3.5 min-h-[46px] rounded-xl bg-[#047857] hover:bg-[#065F46] text-white font-bold text-sm sm:text-base active:scale-[0.97] transition-[background-color,transform] duration-150 inline-flex items-center gap-2"
            >
              <span>Vào kho đề thi thử</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="#sample-question"
              className="px-6 py-3.5 min-h-[46px] rounded-xl bg-[#F2EFE9] hover:bg-[#E6E2D8]/80 text-[#141413] border border-[#E6E2D8] font-semibold text-sm sm:text-base active:scale-[0.97] transition-[background-color,transform] duration-150 inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4 text-[#C96442] fill-[#C96442]" />
              <span>Làm thử 1 câu ngay</span>
            </a>
          </div>

          {/* Factual Official HSA Structure & Verified Bank Metrics */}
          <div className="pt-6 border-t border-[#E6E2D8] w-full grid grid-cols-3 gap-4 sm:gap-6">
            <div>
              <div className="font-mono font-bold text-lg sm:text-xl text-[#141413] tabular-nums">
                150 câu
              </div>
              <div className="text-xs sm:text-sm text-[#57534E] mt-0.5">
                Khóa giờ 195 phút
              </div>
            </div>
            <div>
              <div className="font-mono font-bold text-lg sm:text-xl text-[#141413] tabular-nums">
                6.095+
              </div>
              <div className="text-xs sm:text-sm text-[#57534E] mt-0.5">
                Câu hỏi trong kho đề
              </div>
            </div>
            <div>
              <div className="font-mono font-bold text-lg sm:text-xl text-[#141413] tabular-nums">
                432 ngành
              </div>
              <div className="text-xs sm:text-sm text-[#57534E] mt-0.5">
                Điểm chuẩn tham khảo
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT 6 COLUMNS: SIGNATURE THREE.JS SCULPTURAL COMPOSITION */}
        <div className="lg:col-span-6 w-full">
          <GeometryOfThinkingHeroStage />
        </div>
      </div>
    </section>
  );
}
