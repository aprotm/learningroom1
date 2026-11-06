"use client";

import React, { useState, useEffect, useMemo } from "react";
import MathText from "@/components/ui/MathText";

export interface FormulaItem {
  id: string;
  category: "geometry" | "calculus" | "algebra" | "science";
  categoryLabel: string;
  title: string;
  latex: string;
  note?: string;
  colorTheme: "teal" | "amber" | "indigo" | "rose" | "emerald";
}

export const HSA_CORE_FORMULAS: FormulaItem[] = [
  // 1. Hình học không gian
  {
    id: "geo-simson",
    category: "geometry",
    categoryLabel: "Hình học không gian",
    title: "Tỉ số thể tích Simson (Khối chóp tam giác)",
    latex: "\\frac{V_{S.A'B'C'}}{V_{S.ABC}} = \\frac{SA'}{SA} \\cdot \\frac{SB'}{SB} \\cdot \\frac{SC'}{SC}",
    note: "Chỉ áp dụng cho khối chóp tam giác, tuyệt đối không dùng trực tiếp cho chóp tứ giác.",
    colorTheme: "teal",
  },
  {
    id: "geo-dist-foot",
    category: "geometry",
    categoryLabel: "Hình học không gian",
    title: "Khoảng cách từ chân đường cao (Mô hình 3 nét kẻ)",
    latex: "d(A, (SBC)) = AH = \\frac{SA \\cdot AK}{\\sqrt{SA^2 + AK^2}}",
    note: "Kẻ AK vuông góc BC tại K, sau đó kẻ AH vuông góc SK tại H.",
    colorTheme: "amber",
  },
  {
    id: "geo-sphere-perp",
    category: "geometry",
    categoryLabel: "Hình học không gian",
    title: "Bán kính mặt cầu ngoại tiếp chóp có cạnh bên vuông góc đáy",
    latex: "R = \\sqrt{R_{\\text{đáy}}^2 + \\left(\\frac{h}{2}\\right)^2}",
    note: "h là độ dài cạnh bên vuông góc đáy, R_đáy là bán kính đường tròn ngoại tiếp đa giác đáy.",
    colorTheme: "indigo",
  },
  {
    id: "geo-sphere-regular",
    category: "geometry",
    categoryLabel: "Hình học không gian",
    title: "Bán kính mặt cầu ngoại tiếp chóp đều",
    latex: "R = \\frac{b^2}{2h}",
    note: "b là độ dài cạnh bên, h là chiều cao từ đỉnh chóp xuống tâm đáy.",
    colorTheme: "emerald",
  },

  // 2. Giải tích & Đạo hàm
  {
    id: "calc-rational-deriv",
    category: "calculus",
    categoryLabel: "Giải tích & Hàm số",
    title: "Đạo hàm hàm phân thức bậc nhất / bậc nhất",
    latex: "y = \\frac{ax + b}{cx + d} \\implies y' = \\frac{ad - bc}{(cx + d)^2}",
    note: "Hàm số luôn đơn điệu trên từng khoảng xác định; không có điểm cực trị.",
    colorTheme: "rose",
  },
  {
    id: "calc-chain-rule",
    category: "calculus",
    categoryLabel: "Giải tích & Hàm số",
    title: "Cực trị hàm hợp g(x) = f(u(x))",
    latex: "g'(x) = u'(x) \\cdot f'(u(x)) = 0 \\iff \\left[\\begin{aligned} &u'(x) = 0 \\\\ &u(x) = x_i \\text{ (nghiệm bội lẻ của } f'(x)=0\\text{)} \\end{aligned}\\right.",
    note: "Chỉ đếm các nghiệm bội lẻ hoặc nghiệm đổi dấu khi xét số điểm cực trị.",
    colorTheme: "indigo",
  },

  // 3. Đại số & Xác suất
  {
    id: "alg-total-prob",
    category: "algebra",
    categoryLabel: "Xác suất & Dãy số",
    title: "Công thức xác suất toàn phần & Bayes",
    latex: "P(A) = \\sum_{i=1}^n P(B_i) \\cdot P(A \\mid B_i); \\quad P(B_k \\mid A) = \\frac{P(B_k) \\cdot P(A \\mid B_k)}{P(A)}",
    note: "B_1, B_2, ..., B_n là một hệ đầy đủ các biến cố xung khắc từng đôi.",
    colorTheme: "teal",
  },
  {
    id: "alg-geom-prog",
    category: "algebra",
    categoryLabel: "Xác suất & Dãy số",
    title: "Số hạng tổng quát và tổng cấp số nhân",
    latex: "u_n = u_1 \\cdot q^{n-1}; \\quad S_n = u_1 \\cdot \\frac{1 - q^n}{1 - q} \\quad (q \\neq 1)",
    note: "Nếu |q| < 1, tổng lùi vô hạn: S = \\frac{u_1}{1 - q}.",
    colorTheme: "amber",
  },

  // 4. Khoa học tự nhiên
  {
    id: "sci-pendulum",
    category: "science",
    categoryLabel: "Khoa học (Vật lí & Hóa)",
    title: "Chu kỳ dao động điều hòa con lắc đơn và con lắc lò xo",
    latex: "T_{\\text{đơn}} = 2\\pi \\sqrt{\\frac{l}{g}}; \\quad T_{\\text{lò xo}} = 2\\pi \\sqrt{\\frac{m}{k}}",
    note: "T chỉ phụ thuộc vào cấu tạo hệ và gia tốc trọng trường, không phụ thuộc biên độ A.",
    colorTheme: "emerald",
  },
];

interface FormulaHandbookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FormulaHandbookModal({ isOpen, onClose }: FormulaHandbookModalProps) {
  const [activeTab, setActiveTab] = useState<"all" | "geometry" | "calculus" | "algebra" | "science">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Handle ESC key to dismiss
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const filteredFormulas = useMemo(() => {
    return HSA_CORE_FORMULAS.filter((item) => {
      const matchTab = activeTab === "all" || item.category === activeTab;
      if (!matchTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        (item.note && item.note.toLowerCase().includes(q)) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [activeTab, searchQuery]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="handbook-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-slate-900 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-300"></span>
            <div>
              <h3 id="handbook-title" className="font-bold text-base sm:text-lg text-slate-900 font-sans">
                Sổ Tay Công Thức Giải Nhanh HSA
              </h3>
              <p className="text-[11px] text-slate-500 font-mono">
                Chuẩn phản xạ 90s · ĐGNL ĐHQGHN
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng sổ tay"
            className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 font-bold flex items-center justify-center transition-colors text-sm"
          >
            ✕
          </button>
        </div>

        {/* Filter bar & Search */}
        <div className="px-6 py-3 border-b border-slate-100 bg-white flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === "all"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setActiveTab("geometry")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === "geometry"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Hình không gian
            </button>
            <button
              onClick={() => setActiveTab("calculus")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === "calculus"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Giải tích
            </button>
            <button
              onClick={() => setActiveTab("algebra")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === "algebra"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Xác suất & Dãy
            </button>
            <button
              onClick={() => setActiveTab("science")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === "science"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Khoa học
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Tìm công thức..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-44 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Formula Cards Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {filteredFormulas.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs font-mono">
              Không tìm thấy công thức phù hợp với từ khóa &quot;{searchQuery}&quot;.
            </div>
          ) : (
            filteredFormulas.map((item, idx) => {
              const themeStyles = {
                teal: "bg-teal-50/70 border-teal-200 text-teal-900",
                amber: "bg-amber-50/70 border-amber-200 text-amber-900",
                indigo: "bg-indigo-50/70 border-indigo-200 text-indigo-900",
                rose: "bg-rose-50/70 border-rose-200 text-rose-900",
                emerald: "bg-emerald-50/70 border-emerald-200 text-emerald-900",
              }[item.colorTheme];

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition-all hover:shadow-md ${themeStyles}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold font-mono text-[11px] tracking-wide uppercase">
                      {idx + 1}. {item.title}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/70 border border-slate-200/50 font-medium text-slate-600">
                      {item.categoryLabel}
                    </span>
                  </div>

                  {/* Math Formula Render */}
                  <div className="py-2.5 px-3 bg-white/90 rounded-lg border border-slate-100 shadow-sm text-center overflow-x-auto scrollbar-none my-2 text-slate-900">
                    <MathText text={`$$${item.latex}$$`} />
                  </div>

                  {/* Note / Trap reminder */}
                  {item.note && (
                    <div className="text-[11px] font-serif italic text-slate-700 mt-2 flex items-start gap-1.5">
                      <span className="text-amber-600 font-bold">[*]</span>
                      <span>{item.note}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
            Mẹo: Nhấn phím <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-bold">ESC</kbd> để đóng
          </span>
          <button
            onClick={onClose}
            className="ml-auto px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold font-mono text-xs transition-colors cursor-pointer"
          >
            Đóng Sổ Tay (ESC)
          </button>
        </div>
      </div>
    </div>
  );
}
