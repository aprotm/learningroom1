"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import MathText from "@/components/ui/MathText";
import { AccessibleDialog, AccessibleDialogTitle } from "@/components/ui/AccessibleDialog";
import { Search, X, Copy, Check, Calculator, AlertTriangle, BookOpen } from "lucide-react";

// Static JSON import of comprehensive formula database
import rawFormulasData from "@/data/handbook/formulas.json";

export type FormulaCategory =
  | "all"
  | "calculus"
  | "geometry"
  | "statistics"
  | "algebra"
  | "discrete_math"
  | "science";

export type FormulaColorTheme =
  | "teal"
  | "amber"
  | "indigo"
  | "rose"
  | "emerald"
  | "cyan"
  | "violet";

export interface FormulaItem {
  id: string;
  category: "calculus" | "geometry" | "statistics" | "algebra" | "discrete_math" | "science";
  categoryLabel: string;
  title: string;
  latex: string;
  note?: string;
  casio?: string;
  trap?: string;
  colorTheme: FormulaColorTheme;
}

export const HSA_CORE_FORMULAS: FormulaItem[] = [
  // 1. Hinh hoc khong gian & Oxyz
  {
    id: "geo-simson",
    category: "geometry",
    categoryLabel: "Hình học không gian",
    title: "Tỉ số thể tích Simson (Khối chóp tam giác)",
    latex: "\\frac{V_{S.A'B'C'}}{V_{S.ABC}} = \\frac{SA'}{SA} \\cdot \\frac{SB'}{SB} \\cdot \\frac{SC'}{SC}",
    note: "Chỉ áp dụng cho khối chóp tam giác, tuyệt đối không dùng trực tiếp cho chóp tứ giác.",
    trap: "Chóp tứ giác phải chia thành hai khối tứ diện qua mặt phẳng chéo trước khi lập tỉ số.",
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

  // 2. Giai tich & Ham so
  {
    id: "calc-rational-deriv",
    category: "calculus",
    categoryLabel: "Giải tích & Hàm số",
    title: "Đạo hàm hàm phân thức bậc nhất / bậc nhất",
    latex: "y = \\frac{ax + b}{cx + d} \\implies y' = \\frac{ad - bc}{(cx + d)^2}",
    note: "Hàm số luôn đơn điệu trên từng khoảng xác định; không có điểm cực trị.",
    casio: "Kiểm tra dấu bằng MODE 7 / TABLE trên khoảng thử nghiệm.",
    colorTheme: "rose",
  },
  {
    id: "calc-chain-rule",
    category: "calculus",
    categoryLabel: "Giải tích & Hàm số",
    title: "Cực trị hàm hợp g(x) = f(u(x))",
    latex: "g'(x) = u'(x) \\cdot f'(u(x)) = 0 \\iff \\left[\\begin{aligned} &u'(x) = 0 \\\\ &u(x) = x_i \\text{ (nghiệm bội lẻ của } f'(x)=0\\text{)} \\end{aligned}\\right.",
    note: "Chỉ đếm các nghiệm bội lẻ hoặc nghiệm làm đạo hàm đổi dấu khi xác định số điểm cực trị.",
    colorTheme: "indigo",
  },

  // 3. Thong ke ghep nhom
  {
    id: "stat-grouped-median",
    category: "statistics",
    categoryLabel: "Thống kê ghép nhóm",
    title: "Trung vị mẫu số liệu ghép nhóm (M_e)",
    latex: "M_e = a_p + \\frac{\\frac{n}{2} - C_{p-1}}{m_p} \\cdot (a_{p+1} - a_p)",
    note: "Nhóm [a_p; a_{p+1}) chứa trung vị có tần số tích lũy C_{p-1} < n/2 <= C_p.",
    trap: "Tránh nhầm lẫn giữa tần số tích lũy của nhóm trước C_{p-1} và tần số của nhóm hiện tại m_p.",
    colorTheme: "cyan",
  },
  {
    id: "stat-grouped-quartiles",
    category: "statistics",
    categoryLabel: "Thống kê ghép nhóm",
    title: "Tứ phân vị thứ nhất và thứ ba ghép nhóm (Q_1, Q_3)",
    latex: "Q_k = a_m + \\frac{\\frac{k \\cdot n}{4} - C_{m-1}}{m_m} \\cdot (a_{m+1} - a_m), \\quad k \\in \\{1; 3\\}",
    note: "Khoảng tứ phân vị Delta_Q = Q_3 - Q_1; dùng xác định giá trị ngoại lệ.",
    colorTheme: "teal",
  },

  // 4. Dai so & Luong giac
  {
    id: "alg-total-prob",
    category: "statistics",
    categoryLabel: "Xác suất & Bayes",
    title: "Công thức xác suất toàn phần & Bayes",
    latex: "P(A) = \\sum_{i=1}^n P(B_i) P(A \\mid B_i); \\quad P(B_k \\mid A) = \\frac{P(B_k) P(A \\mid B_k)}{P(A)}",
    note: "Hệ B_1, B_2, ..., B_n phải là hệ đầy đủ các biến cố xung khắc từng đôi.",
    colorTheme: "violet",
  },
  {
    id: "alg-geom-prog",
    category: "discrete_math",
    categoryLabel: "Dãy số & Cấp số",
    title: "Số hạng tổng quát và tổng cấp số nhân",
    latex: "u_n = u_1 \\cdot q^{n-1}; \\quad S_n = u_1 \\cdot \\frac{1 - q^n}{1 - q} \\quad (q \\neq 1)",
    note: "Nếu |q| < 1, tổng lùi vô hạn là S = \\frac{u_1}{1 - q}.",
    colorTheme: "amber",
  },

  // 5. Khoa hoc tu nhien
  {
    id: "sci-pendulum",
    category: "science",
    categoryLabel: "Khoa học (Vật lí & Hóa)",
    title: "Chu kỳ dao động điều hòa con lắc đơn và con lắc lò xo",
    latex: "T_{\\text{đơn}} = 2\\pi \\sqrt{\\frac{l}{g}}; \\quad T_{\\text{lò xo}} = 2\\pi \\sqrt{\\frac{m}{k}}",
    note: "Chu kỳ T chỉ phụ thuộc vào cấu tạo hệ và gia tốc trọng trường, không phụ thuộc biên độ A.",
    colorTheme: "emerald",
  },
];

export const HANDBOOK_CATEGORY_TABS: { id: FormulaCategory; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "calculus", label: "Giải tích & Hàm số" },
  { id: "geometry", label: "Hình học & Oxyz" },
  { id: "statistics", label: "Thống kê & Xác suất" },
  { id: "algebra", label: "Đại số & Lượng giác" },
  { id: "discrete_math", label: "Dãy số & Rời rạc" },
  { id: "science", label: "Khoa học tự nhiên" },
];

function normalizeSearchText(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d");
}

interface FormulaHandbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  customFormulas?: FormulaItem[];
  initialCategory?: FormulaCategory;
}

export default function FormulaHandbookModal({
  isOpen,
  onClose,
  customFormulas,
  initialCategory = "all",
}: FormulaHandbookModalProps) {
  const [activeTab, setActiveTab] = useState<FormulaCategory>(initialCategory);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Synchronize category directly during render when modal opens (React recommended pattern)
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setActiveTab(initialCategory);
    }
  }

  // Active dataset: custom prop > imported formulas.json > HSA_CORE_FORMULAS fallback
  const allFormulas: FormulaItem[] = useMemo(() => {
    if (customFormulas && customFormulas.length > 0) return customFormulas;
    if (Array.isArray(rawFormulasData) && rawFormulasData.length > 0) {
      return rawFormulasData as FormulaItem[];
    }
    return HSA_CORE_FORMULAS;
  }, [customFormulas]);

  // Keyboard shortcut: '/' to focus search input
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleCopyLatex = async (id: string, latex: string) => {
    try {
      await navigator.clipboard.writeText(latex);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback if clipboard API is restricted
    }
  };

  // Compute category count badges
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allFormulas.length };
    for (const item of allFormulas) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [allFormulas]);

  // Filter formulas by tab and multi-field normalized search
  const filteredFormulas = useMemo(() => {
    const normQuery = normalizeSearchText(searchQuery.trim());
    return allFormulas.filter((item) => {
      const matchTab = activeTab === "all" || item.category === activeTab;
      if (!matchTab) return false;
      if (!normQuery) return true;

      const normTitle = normalizeSearchText(item.title);
      const normCat = normalizeSearchText(item.categoryLabel);
      const normNote = item.note ? normalizeSearchText(item.note) : "";
      const normCasio = item.casio ? normalizeSearchText(item.casio) : "";
      const normTrap = item.trap ? normalizeSearchText(item.trap) : "";
      const cleanLatex = item.latex.toLowerCase().replace(/[\{\}\\\^\_]/g, " ");

      return (
        normTitle.includes(normQuery) ||
        normCat.includes(normQuery) ||
        normNote.includes(normQuery) ||
        normCasio.includes(normQuery) ||
        normTrap.includes(normQuery) ||
        cleanLatex.includes(normQuery)
      );
    });
  }, [allFormulas, activeTab, searchQuery]);

  return (
    <AccessibleDialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      maxWidthClassName="max-w-3xl sm:max-w-4xl"
      panelClassName="max-h-[88vh] bg-white dark:bg-[#1A100D] border-slate-200 dark:border-[#3D2924] text-[#0F172A] dark:text-[#FBF7F2]"
    >
      {/* Modal Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#3D2924] bg-slate-50/90 dark:bg-[#140B09]/90">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2563EB]/10 dark:bg-[#2563EB]/20 border border-[#2563EB]/30 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-[#2563EB]" />
          </div>
          <div>
            <AccessibleDialogTitle className="font-bold text-base sm:text-lg text-[#0F172A] dark:text-[#FBF7F2] font-sans flex items-center gap-2">
              Sổ Tay Công Thức Giải Nhanh HSA
            </AccessibleDialogTitle>
            <p className="text-xs text-slate-600 dark:text-[#C5B7AD] font-mono">
              Phản xạ 30-90s · Chuẩn cấu trúc ĐGNL ĐHQGHN ({allFormulas.length} công thức)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng sổ tay"
          className="min-h-[44px] min-w-[44px] rounded-xl bg-white dark:bg-[#251713] border border-slate-200 dark:border-[#3D2924] hover:bg-slate-100 dark:hover:bg-[#38230D] text-slate-600 dark:text-[#C5B7AD] hover:text-[#0F172A] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="px-6 py-3 border-b border-slate-100 dark:border-[#3D2924] bg-white dark:bg-[#1A100D] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Danh mục công thức"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs"
        >
          {HANDBOOK_CATEGORY_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            const count = categoryCounts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "bg-slate-100 dark:bg-[#251713] text-slate-700 dark:text-[#C5B7AD] hover:bg-slate-200 dark:hover:bg-[#38230D]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 dark:bg-[#38230D] text-slate-600 dark:text-[#C5B7AD]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative shrink-0 sm:w-56">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            aria-label="Tìm kiếm công thức"
            placeholder="Tìm kiếm công thức (phím /)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 dark:bg-[#251713] border border-slate-200 dark:border-[#3D2924] rounded-lg text-slate-900 dark:text-[#FBF7F2] placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => setSearchQuery("")}
              className="min-h-[36px] min-w-[36px] absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Formula List Body (Scrollable) */}
      <div
        tabIndex={0}
        aria-label="Danh sách công thức"
        className="flex-1 overflow-y-auto p-6 space-y-4 focus:outline-none"
      >
        {filteredFormulas.length === 0 ? (
          <div className="text-center py-12 text-slate-600 dark:text-[#C5B7AD] text-xs font-mono">
            <p className="mb-2">Không tìm thấy công thức phù hợp với từ khóa &quot;{searchQuery}&quot;.</p>
            <p className="text-slate-500">
              Gợi ý: Tìm theo tên phương pháp (Simson, Oxyz, Bayes, Tứ phân vị, Cực trị) hoặc bấm lại tab &quot;Tất cả&quot;.
            </p>
          </div>
        ) : (
          filteredFormulas.map((item, idx) => {
            const cleanLatex = item.latex.trim().replace(/^(\$\$|\$)+|(\$\$|\$)+$/g, "");

            const themeStyles = {
              teal: "bg-teal-50/70 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800/60 text-[#0F172A] dark:text-[#FBF7F2]",
              amber: "bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-100",
              indigo: "bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800/60 text-[#0F172A] dark:text-[#FBF7F2]",
              rose: "bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60 text-rose-950 dark:text-rose-100",
              emerald: "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-100",
              cyan: "bg-cyan-50/70 dark:bg-cyan-950/30 border-cyan-200 dark:border-cyan-800/60 text-cyan-950 dark:text-cyan-100",
              violet: "bg-violet-50/70 dark:bg-violet-950/30 border-violet-200 dark:border-violet-800/60 text-violet-950 dark:text-violet-100",
            }[item.colorTheme] || "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-[#0F172A] dark:text-[#FBF7F2]";

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all ${themeStyles}`}
              >
                {/* Card Header: Title & Badges */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold font-mono text-xs sm:text-sm tracking-wide">
                      {idx + 1}. {item.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] px-2.5 py-0.5 rounded bg-white dark:bg-[#1A100D] border border-slate-200 dark:border-[#3D2924] font-medium text-slate-700 dark:text-[#C5B7AD]">
                      {item.categoryLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyLatex(item.id, cleanLatex)}
                      aria-label="Sao chép công thức LaTeX"
                      title="Sao chép LaTeX"
                      className="min-h-[32px] min-w-[32px] p-1.5 rounded-md bg-white dark:bg-[#1A100D] border border-slate-200 dark:border-[#3D2924] hover:bg-slate-100 dark:hover:bg-[#38230D] text-slate-600 dark:text-[#C5B7AD] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Mathematical Formula Display */}
                <div className="py-3 px-4 bg-white dark:bg-[#140B09] rounded-lg border border-slate-200 dark:border-[#3D2924] text-center overflow-x-auto scrollbar-none my-2 text-[#0F172A] dark:text-white">
                  <MathText text={`$$${cleanLatex}$$`} />
                </div>

                {/* Pedagogical Callouts */}
                <div className="space-y-1.5 mt-2.5">
                  {/* Note / Fast reaction */}
                  {item.note && (
                    <div className="text-xs text-slate-700 dark:text-[#C5B7AD] flex items-start gap-2 leading-relaxed">
                      <span className="text-[#2563EB] font-bold shrink-0 font-mono">[*]</span>
                      <div className="flex-1">
                        <MathText text={item.note} />
                      </div>
                    </div>
                  )}

                  {/* Casio Shortcut */}
                  {item.casio && (
                    <div className="text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2 leading-relaxed bg-amber-100/60 dark:bg-amber-950/40 p-2 rounded-lg border border-amber-200/80 dark:border-amber-800/40">
                      <Calculator className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <span className="font-semibold">Casio fx-580VN X: </span>
                        <MathText text={item.casio} />
                      </div>
                    </div>
                  )}

                  {/* Trap Warning */}
                  {item.trap && (
                    <div className="text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2 leading-relaxed bg-rose-100/60 dark:bg-rose-950/40 p-2 rounded-lg border border-rose-200/80 dark:border-rose-800/40">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <span className="font-semibold">Cảnh báo bẫy thi: </span>
                        <MathText text={item.trap} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Footer */}
      <div className="px-6 py-3 border-t border-slate-200 dark:border-[#3D2924] bg-slate-50 dark:bg-[#140B09] flex items-center justify-between text-xs">
        <span className="text-xs text-slate-600 dark:text-[#C5B7AD] font-mono hidden sm:inline">
          Mẹo: Nhấn phím <kbd className="px-1.5 py-0.5 bg-white dark:bg-[#251713] border border-slate-300 dark:border-[#3D2924] rounded text-[11px] font-bold">ESC</kbd> để đóng · Phím <kbd className="px-1.5 py-0.5 bg-white dark:bg-[#251713] border border-slate-300 dark:border-[#3D2924] rounded text-[11px] font-bold">/</kbd> để tìm kiếm
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng sổ tay công thức"
          className="ml-auto min-h-[44px] px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl font-bold font-mono text-xs transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <span>Đóng Sổ Tay (ESC)</span>
        </button>
      </div>
    </AccessibleDialog>
  );
}
