"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ArrowRight, ExternalLink, Calendar, Clock, Trophy } from "lucide-react";
import { ExamAttempt } from "@/types/user";

interface ExamHistoryTableProps {
  attempts: ExamAttempt[];
}

export function ExamHistoryTable({ attempts }: ExamHistoryTableProps) {
  const [filterType, setFilterType] = useState<"all" | "full" | "sprint">("all");
  const [searchQuery, setSearchQuery] = useState("");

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
    <section className="w-full bg-white rounded-3xl p-5 sm:p-6 lg:p-7 border border-slate-200/90 shadow-xs flex flex-col gap-5">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
              Nhật Ký Luyện Đề
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px]">
              Gần đây
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mt-0.5">
            Lịch Sử Thi &amp; Điểm Quy Đổi HSA (Gần đây)
          </h3>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/80 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === "all"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tất cả ({attempts.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType("full")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === "full"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Đề Chuẩn 150 câu
          </button>
          <button
            type="button"
            onClick={() => setFilterType("sprint")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === "sprint"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Sprint 15p
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Tìm kiếm theo mã đề hoặc từ khóa..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      {/* History Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="text-slate-400 font-mono text-[11px] uppercase tracking-wider border-b border-slate-100">
              <th className="py-2.5 px-3">Mã Đề Khảo Thí</th>
              <th className="py-2.5 px-3">Thời Gian</th>
              <th className="py-2.5 px-3">Thời Lượng</th>
              <th className="py-2.5 px-3">Tỉ Lệ Đúng</th>
              <th className="py-2.5 px-3">Điểm HSA</th>
              <th className="py-2.5 px-3 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredAttempts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Không tìm thấy bài thi nào phù hợp. Hãy làm bài thi đầu tiên để ghi lại lịch sử!
                </td>
              </tr>
            ) : (
              filteredAttempts.map((att, idx) => {
                const totalQ = att.maxScore || 150;
                const correctCount = Math.round((att.score / totalQ) * totalQ);
                const isFull = att.sectionScores && att.sectionScores.length >= 3;

                return (
                  <tr key={att.id || idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-3">
                      <div>
                        <span className="font-bold text-slate-900 block leading-tight">
                          {att.examTitle || "Đề Chuẩn HSA (Ma trận 2026)"}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {isFull ? "150 câu · 3 phần hoàn chỉnh" : "Bài luyện tập chuyên đề"}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-500 font-medium">
                      {formatDate(att.createdAt)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[11px] text-slate-500">
                      {formatDuration(att.durationSeconds)}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800">
                          {att.percentage ? att.percentage.toFixed(1) : Math.round((att.score / 150) * 100)}%
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          ({att.score}/{totalQ})
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-baseline gap-1">
                        <span className="font-extrabold text-blue-600 text-sm">
                          {att.score}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-600 font-bold">
                          +{Math.max(1, (att.score % 5) + 1)}.0
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <Link
                        href={`/exam/${att.examId}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-bold text-xs transition-colors"
                      >
                        <span>Xem Phân Tích</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
