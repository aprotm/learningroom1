"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExamSummary } from "@/types/exam";
import { ExamPreviewModal } from "./ExamPreviewModal";
import { 
  Clock, 
  Layers, 
  ChevronRight, 
  Eye, 
  Sparkles, 
  GraduationCap, 
  Calculator, 
  FileText, 
  Globe2, 
  Compass,
  Zap
} from "lucide-react";

interface ExamCardProps {
  exam: ExamSummary;
}

export function ExamCard({ exam }: ExamCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  // Dynamic icon and label based on category
  const categoryConfig = {
    full: {
      label: "Đủ 3 Phần · 150 Câu",
      bgBadge: "bg-blue-600 text-white",
      icon: Layers,
      gradient: "from-slate-900 via-blue-950 to-indigo-900",
    },
    quantitative: {
      label: "Tư Duy Định Lượng (Toán)",
      bgBadge: "bg-sky-600 text-white",
      icon: Calculator,
      gradient: "from-slate-900 via-sky-950 to-blue-900",
    },
    qualitative: {
      label: "Tư Duy Định Tính (Văn)",
      bgBadge: "bg-emerald-600 text-white",
      icon: FileText,
      gradient: "from-slate-900 via-emerald-950 to-teal-900",
    },
    english: {
      label: "Ngoại Ngữ · Tiếng Anh",
      bgBadge: "bg-purple-600 text-white",
      icon: Globe2,
      gradient: "from-slate-900 via-purple-950 to-indigo-900",
    },
    science: {
      label: "Khoa Học Tự Nhiên & Xã Hội",
      bgBadge: "bg-amber-600 text-white",
      icon: Compass,
      gradient: "from-slate-900 via-amber-950 to-orange-900",
    },
  }[exam.category || "full"] || {
    label: "Đề Luyện Thi Chuẩn HSA",
    bgBadge: "bg-blue-600 text-white",
    icon: GraduationCap,
    gradient: "from-slate-900 via-blue-950 to-indigo-900",
  };

  const IconComponent = categoryConfig.icon;

  return (
    <>
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between overflow-hidden group">
        
        {/* ===== TẦNG 1: BANNER COVER (Aspect 16:9) ===== */}
        <div className={`relative h-40 bg-gradient-to-br ${categoryConfig.gradient} p-5 flex flex-col justify-between text-white overflow-hidden`}>
          
          {/* Subtle Grid Background Pattern */}
          <div 
            className="absolute inset-0 opacity-10 pointer-events-none" 
            style={{ 
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", 
              backgroundSize: "16px 16px" 
            }} 
          />

          {/* Top Badges */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-md bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-white border border-white/20">
                2025 - 2026
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                Free
              </span>
            </div>

            <span className="text-white/40 text-xs font-bold font-mono">
              HSA-VN
            </span>
          </div>

          {/* Category Pill & Big Icon */}
          <div className="relative z-10 flex items-end justify-between">
            <div className="space-y-1">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black shadow-xs ${categoryConfig.bgBadge}`}>
                <IconComponent className="w-3.5 h-3.5" />
                {categoryConfig.label}
              </span>
            </div>

            <IconComponent className="w-14 h-14 text-white/10 absolute -right-2 -bottom-3 pointer-events-none group-hover:scale-110 group-hover:text-white/15 transition-all" />
          </div>

          {/* Hover Overlay Button "Xem Trước" */}
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-2xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="px-4 py-2 rounded-full bg-white/95 hover:bg-white text-blue-900 text-xs font-black shadow-lg flex items-center gap-1.5 transition-transform group-hover:scale-105 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-blue-600" /> Xem trước cấu trúc
            </button>
          </div>
        </div>

        {/* ===== TẦNG 2: THÔNG TIN TIÊU ĐỀ & MÔ TẢ ===== */}
        <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <Link href={`/exam/${exam.id}`}>
              <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                {exam.title}
              </h3>
            </Link>

            {exam.description && (
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
                {exam.description}
              </p>
            )}
          </div>

          {/* Quick Stats Pill Row */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600 font-semibold">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>{exam.durationMinutes} phút</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>{exam.totalQuestions} câu hỏi</span>
            </div>
          </div>
        </div>

        {/* ===== TẦNG 3: THANH HÀNH ĐỘNG ACTION BAR ===== */}
        <div className="px-6 pb-6 pt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            title="Xem trước cấu trúc đề"
          >
            <Eye className="w-4 h-4" />
          </button>

          <Link
            href={`/exam/${exam.id}`}
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-black text-xs sm:text-sm text-center transition-all shadow-xs flex items-center justify-center gap-1.5 group/btn"
          >
            <span>Làm bài ngay</span>
            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>

      {/* Preview Modal */}
      <ExamPreviewModal
        exam={exam}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
      />
    </>
  );
}
