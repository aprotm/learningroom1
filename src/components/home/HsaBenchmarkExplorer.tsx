"use client";

import React, { useState, useMemo } from "react";
import { HSA_UNIVERSITY_BENCHMARKS_2026 } from "@/data/hsaBenchmarks2026";
import { Search, CheckCircle2, AlertCircle, TrendingUp, GraduationCap, ArrowUpRight } from "lucide-react";
import { UniversityLogoBadge } from "@/components/ui/UniversityLogoBadge";

const QUICK_SCORES = [85, 95, 105, 115, 125];

export function HsaBenchmarkExplorer() {
  const [selectedUniCode, setSelectedUniCode] = useState<string>("KHA");
  const [simulatedScore, setSimulatedScore] = useState<number>(105);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const currentUni = useMemo(() => {
    return (
      HSA_UNIVERSITY_BENCHMARKS_2026.find((u) => u.code === selectedUniCode) ||
      HSA_UNIVERSITY_BENCHMARKS_2026[0]
    );
  }, [selectedUniCode]);

  const filteredMajors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return currentUni.majors;
    return currentUni.majors.filter((m) => m.majorName.toLowerCase().includes(q));
  }, [currentUni, searchTerm]);

  const qualifiedCount = useMemo(() => {
    return currentUni.majors.filter((m) => simulatedScore >= m.hsaScore).length;
  }, [currentUni, simulatedScore]);

  const totalDisplayedInUni = currentUni.majors.length;
  const passRatePercent = Math.round((qualifiedCount / Math.max(1, totalDisplayedInUni)) * 100);

  return (
    <div className="space-y-8">
      {/* Top Editorial Header (on Deep Burgundy Canvas) */}
      <div className="max-w-3xl mx-auto text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#FFD9DF] text-xs font-semibold">
          <GraduationCap className="w-3.5 h-3.5 text-[#FACC15]" />
          <span>Dữ Liệu Tuyển Sinh 2026 · Quy Đổi Chuẩn Thang 150</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-[-0.028em] leading-tight">
          Tra cứu điểm chuẩn <span className="text-[#FACC15]">ĐGNL HSA</span> các trường Đại học Top đầu
        </h2>
        <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-2xl mx-auto">
          Tổng hợp điểm chuẩn quy đổi theo phương thức ĐGNL ĐHQGHN của 14 trường đại học trọng điểm (NEU, FTU, các trường thành viên ĐHQGHN, TMU, PTIT, UTC). Chọn mức điểm của bạn để kiểm tra ngay cơ hội trúng tuyển.
        </p>
      </div>

      {/* Fervid-Style Warm Blush Ivory Showcase Container (#FFF7F5) */}
      <div className="fervid-card-warm p-5 sm:p-8 text-[#1A1315]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT 8 COLUMNS: University Selector Pills + Score Simulator + Major Table */}
          <div className="lg:col-span-8 space-y-5">
            
            {/* 1. University Pills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#821A2C]">
                  1. Chọn trường Đại học ({HSA_UNIVERSITY_BENCHMARKS_2026.length} cụm trường)
                </span>
                <span className="text-xs text-[#6B5A5E] font-medium">
                   Tổng 423 ngành/chương trình xét HSA
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {HSA_UNIVERSITY_BENCHMARKS_2026.map((uni) => {
                  const isActive = uni.code === selectedUniCode;
                  return (
                    <button
                      key={uni.code}
                      type="button"
                      onClick={() => {
                        setSelectedUniCode(uni.code);
                        setSearchTerm("");
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? "bg-[#821A2C] text-white shadow-[0_6px_16px_-4px_rgba(130,26,44,0.45)]"
                          : "bg-white text-[#36393F] hover:text-[#821A2C] border border-[#E7E8EA]"
                      }`}
                    >
                      <UniversityLogoBadge shortName={uni.shortName} fullName={uni.fullName} size="sm" />
                      <span>{uni.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Score Filter & Search Bar */}
            <div className="bg-white rounded-2xl p-4 border border-[#E7E8EA] shadow-[0_4px_16px_rgba(92,18,32,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#36393F] block">
                  2. Mức điểm HSA giả định của bạn: <strong className="text-[#821A2C] font-mono text-sm">{simulatedScore} / 150đ</strong>
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {QUICK_SCORES.map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setSimulatedScore(sc)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                        simulatedScore === sc
                          ? "bg-[#490012] text-[#FACC15]"
                          : "bg-[#FAF7F5] text-[#4A4244] hover:bg-[#FFECEE] border border-[#E7E8EA]"
                      }`}
                    >
                      {sc}đ
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative w-full sm:w-60 shrink-0">
                <Search className="w-3.5 h-3.5 text-[#7A6B6E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Tìm ngành tại ${currentUni.shortName}...`}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#FAF7F5] border border-[#E7E8EA] text-xs font-medium text-[#1A1315] focus:bg-white focus:outline-none focus:border-[#821A2C]"
                />
              </div>
            </div>

            {/* 3. Major Cutoff List */}
            <div className="bg-white rounded-2xl border border-[#E7E8EA] shadow-[0_4px_20px_rgba(92,18,32,0.05)] overflow-hidden">
              <div className="px-4 py-3 bg-[#FAF7F5] border-b border-[#E7E8EA] flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1A1315]">
                  {currentUni.fullName}
                </span>
                <span className="text-xs font-medium text-[#6B5A5E]">
                  Hiển thị {filteredMajors.length} ngành tiêu biểu
                </span>
              </div>

              <div className="max-h-[320px] overflow-y-auto divide-y divide-[#F1ECEB] custom-scrollbar">
                {filteredMajors.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6B5A5E]">
                    Không tìm thấy ngành phù hợp với từ khóa &ldquo;{searchTerm}&rdquo;.
                  </div>
                ) : (
                  filteredMajors.map((item, idx) => {
                    const diff = simulatedScore - item.hsaScore;
                    const isPass = diff >= 0;
                    const diffFormatted = Math.abs(diff) % 1 === 0 ? Math.abs(diff).toString() : Math.abs(diff).toFixed(2);

                    return (
                      <div
                        key={`${item.majorName}-${idx}`}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#FFF9F8] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#1A1315] truncate">
                            {item.majorName}
                          </div>
                          <div className="text-xs text-[#6B5A5E] flex items-center gap-2 mt-0.5">
                            <span>Tổ hợp: {item.combo}</span>
                            <span>•</span>
                            <span>Điểm gốc: {item.originalScore}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right">
                            <span className="text-sm font-mono font-black text-[#821A2C] block">
                              {item.hsaScore} <span className="text-xs font-normal text-[#7A6B6E]">/ 150</span>
                            </span>
                          </div>

                          {isPass ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold min-w-[92px] justify-center">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>Đạt (+{diffFormatted})</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold min-w-[92px] justify-center">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span>Thiếu {diffFormatted}đ</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* RIGHT 4 COLUMNS: Fervid Floating White KPI Cards */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* KPI Card 1: School Benchmark Range */}
            <div className="bg-white rounded-2xl p-5 border border-[#E7E8EA] shadow-[0_8px_32px_rgba(132,27,45,0.08)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6B6E]">
                  Biên Độ Điểm Chuẩn HSA
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0F2] text-[#821A2C] text-xs font-bold">
                  {currentUni.group}
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-[#821A2C] tracking-tight font-mono">
                  {currentUni.minHsa} – {currentUni.maxHsa}
                </span>
                <span className="text-xs font-semibold text-[#6B5A5E]">/ 150 điểm</span>
              </div>

              <div className="pt-2 border-t border-[#F1ECEB] space-y-1 text-xs text-[#4A4244]">
                <div className="flex items-center justify-between">
                  <span>Tổng ngành xét tuyển HSA:</span>
                  <strong className="text-[#1A1315]">{currentUni.totalMajors} chương trình</strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="shrink-0">Ngành lấy cao nhất:</span>
                  <strong className="text-[#821A2C] truncate text-right">{currentUni.topMajorName} ({currentUni.topMajorScore}đ)</strong>
                </div>
              </div>
            </div>

            {/* KPI Card 2: Student Pass Probability at Simulated Score */}
            <div className="bg-white rounded-2xl p-5 border border-[#E7E8EA] shadow-[0_8px_32px_rgba(132,27,45,0.08)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A6B6E]">
                  Khả Năng Đỗ Ở Mức {simulatedScore} Điểm
                </span>
                <TrendingUp className="w-4 h-4 text-[#821A2C]" />
              </div>

              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-black text-[#1A1315] font-mono">
                    {qualifiedCount}/{totalDisplayedInUni}
                  </span>
                  <span className="text-xs text-[#6B5A5E] ml-1.5 font-medium">ngành đủ điểm</span>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  passRatePercent >= 60
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : passRatePercent >= 25
                    ? "bg-amber-50 text-amber-900 border border-amber-200"
                    : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}>
                  Đạt {passRatePercent}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-[#F3ECEA] overflow-hidden">
                <div
                  className="h-full bg-[#821A2C] rounded-full transition-all duration-300"
                  style={{ width: `${passRatePercent}%` }}
                />
              </div>

              <p className="text-xs text-[#4A4244] leading-relaxed">
                {passRatePercent >= 70
                  ? `Với ${simulatedScore} điểm, bạn nắm chắc cơ hội vào hầu hết các ngành trọng điểm của ${currentUni.shortName}.`
                  : passRatePercent >= 30
                  ? `Mức ${simulatedScore} điểm giúp bạn đỗ nhóm ngành chuẩn của ${currentUni.shortName}. Cần bứt phá thêm 6-10 điểm để vào ngành top đầu.`
                  : `Để an toàn vào các ngành mũi nhọn của ${currentUni.shortName}, bạn nên đặt mục tiêu từ ${Math.max(100, currentUni.minHsa + 8)} điểm trở lên.`}
              </p>

              <a
                href="#tinh-diem-muc-tieu"
                className="w-full pt-1 inline-flex items-center justify-between text-xs font-bold text-[#821A2C] hover:text-[#490012] transition-colors"
              >
                <span>Lập chiến thuật chia điểm 3 phần thi</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
