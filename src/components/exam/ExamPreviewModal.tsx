"use client";

import React from "react";
import { ExamSummary, Exam } from "@/types/exam";
import { 
  X, 
  Clock, 
  Layers, 
  HelpCircle, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  BookOpen
} from "lucide-react";
import Link from "next/link";

interface ExamPreviewModalProps {
  exam: ExamSummary;
  isOpen: boolean;
  onClose: () => void;
}

export function ExamPreviewModal({ exam, isOpen, onClose }: ExamPreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 text-white relative flex items-start justify-between">
          <div className="space-y-2 pr-8">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/30 border border-blue-400/40 text-[11px] font-extrabold uppercase tracking-wider text-blue-200">
                Mùa thi 2025 - 2026
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-extrabold text-emerald-300">
                Miễn phí luyện tập
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black leading-snug">
              {exam.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700">
          
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
              <Clock className="w-4 h-4 text-blue-600 mx-auto" />
              <div className="text-xs font-semibold text-slate-500">Thời gian</div>
              <div className="text-sm sm:text-base font-black text-slate-900">{exam.durationMinutes} phút</div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
              <Layers className="w-4 h-4 text-blue-600 mx-auto" />
              <div className="text-xs font-semibold text-slate-500">Số câu hỏi</div>
              <div className="text-sm sm:text-base font-black text-slate-900">{exam.totalQuestions} câu</div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
              <Sparkles className="w-4 h-4 text-emerald-600 mx-auto" />
              <div className="text-xs font-semibold text-slate-500">Cấu trúc</div>
              <div className="text-sm sm:text-base font-black text-slate-900">{exam.sectionsCount} phần thi</div>
            </div>
          </div>

          {/* Description */}
          {exam.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Mô tả chi tiết:
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                {exam.description}
              </p>
            </div>
          )}

          {/* Feature Highlights */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Quyền lợi khi làm bài trên nền tảng:
            </h4>
            <div className="space-y-2 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Mô phỏng 100% đồng hồ đếm ngược và phiếu trả lời OMR như phòng thi thật</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Chấm điểm tự động và quy đổi theo thang điểm chuẩn HSA ĐHQGHN</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Lời giải chi tiết từng câu và tự động đồng bộ vào <strong>Sổ Lỗi Sai</strong></span>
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
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm transition-all shadow-xs hover:shadow flex items-center gap-2"
          >
            Bắt đầu làm bài ngay <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
