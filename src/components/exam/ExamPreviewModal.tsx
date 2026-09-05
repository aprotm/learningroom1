"use client";

import React, { useState } from "react";
import { ExamSummary } from "@/types/exam";
import { 
  X, 
  Clock, 
  Layers, 
  HelpCircle, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Zap,
  Target,
  FileCheck
} from "lucide-react";
import Link from "next/link";

interface ExamPreviewModalProps {
  exam: ExamSummary;
  isOpen: boolean;
  onClose: () => void;
}

export function ExamPreviewModal({ exam, isOpen, onClose }: ExamPreviewModalProps) {
  const [selectedMode, setSelectedMode] = useState<"exam" | "practice">("exam");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white relative flex items-start justify-between">
          <div className="space-y-2 pr-8">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/30 border border-blue-400/40 text-[11px] font-black uppercase tracking-wider text-blue-200">
                Mùa thi 2025 - 2026
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-black text-emerald-300">
                Miễn phí 100%
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black leading-snug">
              {exam.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 custom-scrollbar">
          
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
              <Clock className="w-4 h-4 text-blue-600 mx-auto" />
              <div className="text-xs font-semibold text-slate-500">Thời gian</div>
              <div className="text-sm sm:text-base font-black text-slate-900">{exam.durationMinutes} phút</div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
              <Layers className="w-4 h-4 text-indigo-600 mx-auto" />
              <div className="text-xs font-semibold text-slate-500">Số câu hỏi</div>
              <div className="text-sm sm:text-base font-black text-slate-900">{exam.totalQuestions} câu</div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
              <Sparkles className="w-4 h-4 text-emerald-600 mx-auto" />
              <div className="text-xs font-semibold text-slate-500">Cấu trúc</div>
              <div className="text-sm sm:text-base font-black text-slate-900">{exam.sectionsCount || 3} phần thi</div>
            </div>
          </div>

          {/* Chọn chế độ vào phòng thi */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Chọn chế độ làm bài:
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedMode("exam")}
                className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedMode === "exam"
                    ? "border-blue-600 bg-blue-50/60 shadow-xs"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  ⏱️ Thi Thử Chuẩn Thật
                </div>
                <div className="text-[11px] text-slate-500 mt-1 leading-normal">
                  Tính giờ 3 phần, chống chuyển tab, chấm điểm HSA.
                </div>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedMode("practice")}
                className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedMode === "practice"
                    ? "border-emerald-600 bg-emerald-50/60 shadow-xs"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  🎯 Luyện Tập Tự Do
                </div>
                <div className="text-[11px] text-slate-500 mt-1 leading-normal">
                  Xem ngay giải thích KaTeX, lưu câu sai vào sổ.
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {exam.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Mô tả chi tiết:
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                {exam.description}
              </p>
            </div>
          )}

          {/* Feature Highlights */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Tiện ích phòng thi HSA Platform:
            </h4>
            <div className="space-y-2 text-xs text-slate-600 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Hỗ trợ Chế độ 1 câu (Focus) và Phím tắt A, B, C, D, F</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Kính lúp phóng to hình ảnh đồ thị toán học sắc nét</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Biểu đồ Radar phân tích 5 phân môn và tự động đồng bộ Sổ Lỗi Sai</span>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            Đóng
          </button>

          <Link
            href={`/exam/${exam.id}`}
            className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm transition-all shadow-xs hover:shadow flex items-center gap-2"
          >
            Vào phòng làm bài ngay <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
