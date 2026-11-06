"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { ExamAttempt } from "@/types/user";

interface ExamHistoryTableProps {
  attempts: ExamAttempt[];
  defaultPageSize?: number;
}

export function ExamHistoryTable({ attempts, defaultPageSize = 5 }: ExamHistoryTableProps) {
  const [filterType, setFilterType] = useState<"all" | "full" | "sprint">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const filteredAttempts = useMemo(() => {
    return attempts.filter((att) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        if (!att.examTitle.toLowerCase().includes(q)) return false;
      }
      if (filterType === "full") {
        return att.sectionScores && att.sectionScores.length >= 3;
      }
      if (filterType === "sprint") {
        return !att.sectionScores || att.sectionScores.length < 3;
      }
      return true;
    });
  }, [attempts, filterType, searchQuery]);

  const visibleAttempts = useMemo(() => {
    if (showAll) return filteredAttempts;
    return filteredAttempts.slice(0, defaultPageSize);
  }, [filteredAttempts, showAll, defaultPageSize]);

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoStr;
    }
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    return `${mins} phút`;
  };

  return (
    <section className="w-full fervid-card p-5 flex flex-col gap-3.5">
      {/* Compact Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#E7E8EA]">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#821A2C] uppercase tracking-wider font-bold">
              Nhật Ký Luyện Đề
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#38000D] text-[#FACC15] font-mono font-bold text-xs">
              {filteredAttempts.length} lượt
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#1A1315] tracking-tight mt-0.5">
            Lịch Sử Thi &amp; Điểm Khảo Thí Thực Tế
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input Inline */}
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#7A6B6E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm mã đề hoặc tên..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#E7E8EA] bg-[#FAF7F5] focus:bg-white focus:outline-hidden focus:border-[#821A2C]"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 p-1 bg-[#FAF7F5] rounded-xl border border-[#E7E8EA]">
            <button
              type="button"
              onClick={() => setFilterType("all")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === "all"
                  ? "bg-[#821A2C] text-white"
                  : "text-[#4A4244] hover:text-[#821A2C]"
              }`}
            >
              Tất cả ({attempts.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("full")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === "full"
                  ? "bg-[#821A2C] text-white"
                  : "text-[#4A4244] hover:text-[#821A2C]"
              }`}
            >
              Đề 150 câu
            </button>
            <button
              type="button"
              onClick={() => setFilterType("sprint")}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === "sprint"
                  ? "bg-[#821A2C] text-white"
                  : "text-[#4A4244] hover:text-[#821A2C]"
              }`}
            >
              Chuyên đề
            </button>
          </div>
        </div>
      </div>

      {/* Compact History Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="text-[#6B5A5E] font-mono text-xs uppercase tracking-wider border-b border-[#E7E8EA] bg-[#FAF7F5]">
              <th className="py-2.5 px-3">Mã Đề Khảo Thí</th>
              <th className="py-2.5 px-3">Thời Gian</th>
              <th className="py-2.5 px-3">Thời Lượng</th>
              <th className="py-2.5 px-3">Tỉ Lệ Đúng</th>
              <th className="py-2.5 px-3">Điểm HSA</th>
              <th className="py-2.5 px-3 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1ECEB] text-xs">
            {visibleAttempts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#6B5A5E]">
                  Không tìm thấy bài thi nào phù hợp. Hãy hoàn thành bài thi đầu tiên để ghi lại lịch sử.
                </td>
              </tr>
            ) : (
              visibleAttempts.map((att, idx) => {
                const totalQ = att.maxScore || 150;
                const isFull = att.sectionScores && att.sectionScores.length >= 3;

                return (
                  <tr key={att.id || idx} className="hover:bg-[#FFF9F8] transition-colors">
                    <td className="py-2.5 px-3">
                      <div>
                        <span className="font-bold text-[#1A1315] block leading-tight">
                          {att.examTitle || "Đề Chuẩn HSA (Ma trận 2026)"}
                        </span>
                        <span className="text-xs text-[#6B5A5E]">
                          {isFull ? "150 câu · 3 phần hoàn chỉnh" : "Bài luyện tập chuyên đề"}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[#6B5A5E] font-medium">
                      {formatDate(att.createdAt)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-[#6B5A5E]">
                      {formatDuration(att.durationSeconds)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#1A1315]">
                          {att.percentage ? att.percentage.toFixed(1) : Math.round((att.score / 150) * 100)}%
                        </span>
                        <span className="text-xs text-[#6B5A5E] font-mono">
                          ({att.score}/{totalQ})
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`font-mono font-bold text-sm ${att.score > 0 ? "text-[#821A2C]" : "text-[#9A8B8E]"}`}>
                        {att.score}đ
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Link
                        href={`/exam/${att.examId}`}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-xl border border-[#E7E8EA] hover:border-[#821A2C] hover:bg-[#821A2C] text-[#1A1315] hover:text-white font-bold text-xs transition-colors"
                      >
                        <span>Xem đề</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Expand / Collapse Footer */}
      {filteredAttempts.length > defaultPageSize && (
        <div className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#FAF7F5] hover:bg-[#FFF0F2] text-[#821A2C] font-bold text-xs border border-[#E7E8EA] cursor-pointer transition-colors"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Thu gọn danh sách</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Xem toàn bộ {filteredAttempts.length} lượt làm bài</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
