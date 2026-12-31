"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import MathText from "@/components/ui/MathText";
import {
  Search,
  BookOpen,
  Calculator,
  AlertTriangle,
  Copy,
  Check,
  Layers,
  Sparkles,
  ArrowRight,
  Filter,
  Sigma,
  HelpCircle,
  Hash,
} from "lucide-react";

import rawFormulasData from "@/data/handbook/formulas.json";

export interface HandbookFormulaItem {
  id: string;
  category: string;
  categoryLabel: string;
  title: string;
  latex: string;
  note?: string;
  casioTip?: string;
  trapWarning?: string;
  sourceExam?: string;
  colorTheme: "teal" | "amber" | "indigo" | "rose" | "emerald" | "cyan" | "violet";
}

// 6 danh mục chuyên đề toán & khoa học chuẩn cấu trúc đề thi HSA ĐHQGHN
export const HSA_DOMAINS = [
  { key: "all", label: "Tất cả chuyên đề", icon: Layers },
  { key: "calculus", label: "Giải tích & Hàm số", icon: Sparkles },
  { key: "geometry", label: "Hình không gian & Oxyz", icon: Layers },
  { key: "statistics", label: "Thống kê ghép nhóm", icon: Sigma },
  { key: "algebra", label: "Đại số & Lượng giác", icon: Calculator },
  { key: "discrete_math", label: "Dãy số & Xác suất", icon: Hash },
  { key: "science", label: "Khoa học tự nhiên", icon: HelpCircle },
] as const;

function normalizeSearchText(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d");
}

interface RawFormulaItem {
  id: string;
  category: string;
  categoryLabel: string;
  title: string;
  latex: string;
  note?: string;
  casio?: string;
  casioTip?: string;
  trap?: string;
  trapWarning?: string;
  sourceExam?: string;
  colorTheme: "teal" | "amber" | "indigo" | "rose" | "emerald" | "cyan" | "violet";
}

function processFormulaItem(raw: RawFormulaItem): HandbookFormulaItem {
  const note = raw.note || "";
  let casioTip = raw.casioTip || raw.casio || "";
  let trapWarning = raw.trapWarning || raw.trap || "";

  // Trích xuất hướng dẫn Casio từ note nếu chưa có trường riêng biệt
  if (!casioTip && note) {
    const casioMatch = note.match(/(?:Trên Casio fx-580VN X:|Thao tác Casio fx-580VN X:|Thao tác Casio:|bấm Mode 9|bấm CALC|bấm máy Casio)[^.]+?(?:\.|$)/i);
    if (casioMatch) {
      casioTip = casioMatch[0].trim();
    }
  }

  // Trích xuất cảnh báo bẫy từ note nếu chưa có trường riêng biệt
  if (!trapWarning && note) {
    const trapMatch = note.match(/(?:Cảnh báo bẫy thi:|Cảnh báo bẫy:|Cảnh báo:)[^.]+?(?:\.|$)/i);
    if (trapMatch) {
      trapWarning = trapMatch[0].trim();
    }
  }

  return {
    ...raw,
    note,
    casioTip: casioTip || undefined,
    trapWarning: trapWarning || undefined,
  };
}

interface HandbookClientProps {
  initialFormulas?: HandbookFormulaItem[];
}

export function HandbookClient({ initialFormulas }: HandbookClientProps) {
  const formulasDataset: HandbookFormulaItem[] = useMemo(() => {
    if (initialFormulas && initialFormulas.length > 0) {
      return initialFormulas.map(processFormulaItem);
    }
    if (Array.isArray(rawFormulasData) && rawFormulasData.length > 0) {
      return (rawFormulasData as unknown as RawFormulaItem[]).map(processFormulaItem);
    }
    return [];
  }, [initialFormulas]);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterCasioOnly, setFilterCasioOnly] = useState<boolean>(false);
  const [filterTrapsOnly, setFilterTrapsOnly] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Xử lý sao chép công thức KaTeX
  const handleCopyLatex = useCallback((id: string, latex: string) => {
    const clean = latex.trim().replace(/^(\$\$|\$)+|(\$\$|\$)+$/g, "");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(clean).then(() => {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }).catch(() => {
        // Fallback
      });
    }
  }, []);

  // Lọc danh sách công thức theo danh mục, từ khóa và bộ lọc đặc biệt
  const filteredFormulas = useMemo(() => {
    const normQuery = normalizeSearchText(searchQuery.trim());
    return formulasDataset.filter((item) => {
      // 1. Lọc theo chuyên đề
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      // 2. Lọc chỉ xem công thức có hướng dẫn Casio
      if (filterCasioOnly && !item.casioTip) {
        return false;
      }
      // 3. Lọc chỉ xem công thức có cảnh báo bẫy
      if (filterTrapsOnly && !item.trapWarning) {
        return false;
      }
      // 4. Lọc theo từ khóa tìm kiếm
      if (!normQuery) return true;

      const normTitle = normalizeSearchText(item.title);
      const normCat = normalizeSearchText(item.categoryLabel);
      const normNote = item.note ? normalizeSearchText(item.note) : "";
      const normCasio = item.casioTip ? normalizeSearchText(item.casioTip) : "";
      const normTrap = item.trapWarning ? normalizeSearchText(item.trapWarning) : "";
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
  }, [formulasDataset, selectedCategory, searchQuery, filterCasioOnly, filterTrapsOnly]);

  // Đếm số lượng công thức theo từng chuyên đề
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: formulasDataset.length };
    formulasDataset.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [formulasDataset]);

  const totalCasioCount = useMemo(() => {
    return formulasDataset.filter((f) => !!f.casioTip).length;
  }, [formulasDataset]);

  const totalTrapsCount = useMemo(() => {
    return formulasDataset.filter((f) => !!f.trapWarning).length;
  }, [formulasDataset]);

  return (
    <div className="space-y-8">
      {/* ===== 1. HERO BANNER & BẢNG THỐNG KÊ NHANH ===== */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-mono font-bold tracking-wide uppercase">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Sổ Tay Phản Xạ Định Lượng HSA</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              Sổ Tay Công Thức &amp; Kỹ Thuật Giải Nhanh 30s
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Tổng hợp toàn diện các hệ thức then chốt, quy trình bấm máy tính Casio fx-580VN X
              và các bẫy đề thi trích xuất từ ngân hàng 125 đề thi ĐGNL ĐHQGHN.
            </p>
          </div>

          {/* Dải 4 chỉ số thống kê */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8FAFC] p-3.5 rounded-xl border border-slate-200 text-center shrink-0">
            <div className="px-3 py-1 space-y-0.5">
              <div className="text-xl sm:text-2xl font-black text-[#0F172A] tabular-nums">
                {formulasDataset.length}
              </div>
              <div className="text-[11px] font-semibold text-slate-600">Công thức</div>
            </div>
            <div className="px-3 py-1 space-y-0.5 border-l border-slate-200">
              <div className="text-xl sm:text-2xl font-black text-[#2563EB] tabular-nums">6</div>
              <div className="text-[11px] font-semibold text-slate-600">Chuyên đề HSA</div>
            </div>
            <div className="px-3 py-1 space-y-0.5 border-l border-slate-200">
              <div className="text-xl sm:text-2xl font-black text-amber-600 tabular-nums">
                {totalCasioCount}
              </div>
              <div className="text-[11px] font-semibold text-slate-600">Mẹo Casio 30s</div>
            </div>
            <div className="px-3 py-1 space-y-0.5 border-l border-slate-200">
              <div className="text-xl sm:text-2xl font-black text-rose-600 tabular-nums">
                {totalTrapsCount}
              </div>
              <div className="text-[11px] font-semibold text-slate-600">Cảnh báo bẫy</div>
            </div>
          </div>
        </div>

        {/* Ô tìm kiếm tức thì và các nút lọc nhanh */}
        <div className="pt-2 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-t border-slate-100">
          <div className="relative flex-1 max-w-2xl">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên công thức, từ khóa, ký hiệu LaTeX (vd: tứ phân vị, cấp số cộng, cực trị)..."
              className="w-full pl-12 pr-10 py-3 bg-[#F8FAFC] border border-slate-200/90 rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] focus:bg-white transition-all font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer p-1 min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Xóa từ khóa"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFilterCasioOnly((prev) => !prev)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                filterCasioOnly
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Chỉ mục Casio ({totalCasioCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterTrapsOnly((prev) => !prev)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                filterTrapsOnly
                  ? "bg-rose-600 text-white border-rose-700 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Chỉ cảnh báo bẫy ({totalTrapsCount})</span>
            </button>
          </div>
        </div>
      </section>

      {/* ===== 2. THANH CUỘN CHUYÊN ĐỀ (CATEGORY TABS) ===== */}
      <section className="bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200/90 shadow-xs">
        <div
          role="tablist"
          aria-label="Danh mục chuyên đề"
          className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
        >
          {HSA_DOMAINS.map((domain) => {
            const Icon = domain.icon;
            const isSelected = selectedCategory === domain.key;
            const count = categoryCounts[domain.key] || 0;

            return (
              <button
                key={domain.key}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setSelectedCategory(domain.key)}
                className={`min-h-[44px] flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "bg-slate-100/80 text-slate-700 hover:bg-slate-200/80 hover:text-[#0F172A]"
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? "text-white" : "text-slate-500"}`} />
                <span>{domain.label}</span>
                {count > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      isSelected ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* ===== 3. BỐ CỤC CHÍNH: MỤC LỤC TRÁI & LƯỚI THẺ CÔNG THỨC PHẢI ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cột trái: Mục lục nhảy nhanh (TOC) */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#2563EB]" />
                Mục lục tra cứu
              </span>
              <span className="text-xs font-bold text-slate-400">
                {filteredFormulas.length} kết quả
              </span>
            </div>

            <nav aria-label="Mục lục chuyên đề" className="space-y-1">
              {HSA_DOMAINS.map((domain) => {
                const isSelected = selectedCategory === domain.key;
                const count = categoryCounts[domain.key] || 0;
                if (domain.key !== "all" && count === 0) return null;

                return (
                  <button
                    key={domain.key}
                    type="button"
                    onClick={() => setSelectedCategory(domain.key)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left min-h-[38px] ${
                      isSelected
                        ? "bg-blue-50 text-[#2563EB] font-bold"
                        : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{domain.label}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                      {count}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Khối gợi ý liên kết tới Khóa học chuyên đề */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-semibold text-slate-500">
                Cần luyện tập theo dạng bài?
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8] transition-colors min-h-[44px]"
              >
                <span>Vào học chuyên đề</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Cột phải: Lưới danh sách thẻ công thức */}
        <section className="lg:col-span-9 space-y-4">
          {filteredFormulas.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/90 shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                Không tìm thấy công thức phù hợp
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Không có công thức nào khớp với từ khóa &quot;{searchQuery}&quot; trong chuyên mục đã chọn.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                  setFilterCasioOnly(false);
                  setFilterTrapsOnly(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-bold shadow-xs hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {filteredFormulas.map((formula, idx) => {
                const isCopied = copiedId === formula.id;
                const cleanLatex = formula.latex.trim().replace(/^(\$\$|\$)+|(\$\$|\$)+$/g, "");

                const themeBorder = {
                  teal: "border-teal-200/80 bg-teal-50/20",
                  amber: "border-amber-200/80 bg-amber-50/20",
                  indigo: "border-indigo-200/80 bg-indigo-50/20",
                  rose: "border-rose-200/80 bg-rose-50/20",
                  emerald: "border-emerald-200/80 bg-emerald-50/20",
                  cyan: "border-cyan-200/80 bg-cyan-50/20",
                  violet: "border-violet-200/80 bg-violet-50/20",
                }[formula.colorTheme] || "border-slate-200 bg-white";

                return (
                  <article
                    key={formula.id}
                    id={formula.id}
                    className={`bg-white rounded-2xl border p-5 sm:p-6 space-y-4 shadow-xs transition-shadow hover:shadow-md ${themeBorder}`}
                  >
                    {/* Header Thẻ: Tiêu đề, Chuyên mục & Nút Sao chép */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                            #{idx + 1}
                          </span>
                          <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/60">
                            {formula.categoryLabel}
                          </span>
                          {formula.sourceExam && (
                            <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                              {formula.sourceExam}
                            </span>
                          )}
                        </div>
                        <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight leading-snug">
                          {formula.title}
                        </h2>
                      </div>

                      {/* Nút sao chép mã KaTeX */}
                      <button
                        type="button"
                        onClick={() => handleCopyLatex(formula.id, formula.latex)}
                        className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                          isCopied
                            ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                            : "bg-white text-slate-600 border-slate-200 hover:text-[#0F172A] hover:bg-slate-50"
                        }`}
                        title="Sao chép cú pháp LaTeX vào clipboard"
                        aria-label={`Sao chép mã LaTeX của ${formula.title}`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã sao chép!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Sao chép LaTeX</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Vùng hiển thị công thức Toán học KaTeX */}
                    <div className="py-4 px-5 bg-[#FAF9F5] rounded-xl border border-[#E6E2D8] text-center overflow-x-auto text-[#141413] text-[15px] [&_.katex-display]:my-1 [&_.katex-display]:whitespace-nowrap">
                      <MathText text={`$$${cleanLatex}$$`} />
                    </div>

                    {/* Bản chất & Mẹo giải nhanh */}
                    {formula.note && (
                      <div className="text-sm text-[#44403C] leading-relaxed bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E6E2D8] flex items-start gap-2">
                        <span className="font-semibold text-[#047857] shrink-0">
                          Mấu chốt:
                        </span>
                        <div className="flex-1 min-w-0">
                          <MathText text={formula.note} />
                        </div>
                      </div>
                    )}

                    {/* Mẹo bấm máy tính Casio fx-580VN X */}
                    {formula.casioTip && (
                      <div className="text-sm text-[#141413] bg-[#FBF2EE] p-3.5 rounded-xl border border-[#F0D5C8] space-y-1">
                        <div className="font-semibold text-xs text-[#9A4326] flex items-center gap-1.5">
                          <Calculator className="w-4 h-4 text-[#9A4326]" />
                          <span>Quy trình Casio fx-580VN X:</span>
                        </div>
                        <div className="leading-relaxed">
                          <MathText text={formula.casioTip} />
                        </div>
                      </div>
                    )}

                    {/* Cảnh báo bẫy thi thường gặp */}
                    {formula.trapWarning && (
                      <div className="text-sm text-[#141413] bg-[#FEF2F2] p-3.5 rounded-xl border border-[#FECACA] space-y-1">
                        <div className="font-semibold text-xs text-[#B4342E] flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-[#B4342E]" />
                          <span>Cảnh báo bẫy thi HSA:</span>
                        </div>
                        <div className="leading-relaxed">
                          <MathText text={formula.trapWarning} />
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
