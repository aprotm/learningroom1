import React from "react";
import { ArrowRight } from "lucide-react";

export default function PreviewCardPage() {
  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col items-center justify-center p-6 sm:p-12 font-sans selection:bg-slate-900 selection:text-white">
      
      {/* Container simulating the 3-column grid width */}
      <div className="w-full max-w-sm">
        
        {/* ================================================================= */}
        {/* SWISS-STYLE EDTECH EXAM MODULE CARD (PHẦN 1: TƯ DUY ĐỊNH LƯỢNG)     */}
        {/* ================================================================= */}
        <div className="group bg-white rounded-2xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col justify-between space-y-7">
          
          <div className="space-y-6">
            
            {/* 1. Large Thin-Line SVG Icon (Sigma for Math / Quantitative) */}
            <div className="flex justify-center pt-1">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-800 transition-colors group-hover:bg-slate-100">
                <svg
                  className="w-8 h-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {/* Sigma Symbol ∑ */}
                  <path d="M18 4H6l7 8-7 8h12" />
                </svg>
              </div>
            </div>

            {/* 2. Header & Titles */}
            <div className="text-center space-y-2">
              {/* Category Tag: Simple uppercase label, 12px, tracking 0.1em, Slate-500 */}
              <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                PHẦN 1 · BẮT BUỘC
              </span>

              {/* Main Title: Inter Tight / Bold 24px */}
              <h3 className="text-2xl font-bold tracking-tight text-slate-900 leading-snug">
                Tư Duy Định Lượng
              </h3>

              {/* Secondary Domain Subtitle */}
              <span className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                Toán học & Xử lý số liệu
              </span>
            </div>

            {/* 3. Short Punchy Description (Line-height 1.6, Slate-600) */}
            <p className="text-sm text-slate-600 text-center leading-[1.6] px-1 font-normal">
              Đánh giá năng lực suy luận toán học, khảo sát hàm số, hình học không gian Oxyz và mô hình dữ liệu thực tế.
            </p>

            {/* 4. Clean Inline Metadata (Dividers •, no bulky boxes) */}
            <div className="pt-1 flex items-center justify-center gap-2.5 text-xs text-slate-500 font-mono">
              <span>50 câu hỏi</span>
              <span className="text-slate-300">•</span>
              <span>75 phút</span>
              <span className="text-slate-300">•</span>
              <span className="font-semibold text-slate-700">Thang điểm 50</span>
            </div>

          </div>

          {/* 5. Interactive Ghost Button (8px radius, fills solid on hover) */}
          <div className="pt-2">
            <button
              type="button"
              className="w-full h-11 rounded-lg border border-slate-900 bg-transparent text-slate-900 font-semibold text-sm transition-all duration-200 ease-out hover:bg-slate-900 hover:text-white active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              <span>Bắt đầu làm bài</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
