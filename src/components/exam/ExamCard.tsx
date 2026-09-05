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
  Zap, 
  CheckCircle2,
  Users
} from "lucide-react";

interface ExamCardProps {
  exam: ExamSummary;
}

export function ExamCard({ exam }: ExamCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  // Dynamic visual configurations per subject / category
  const categoryConfig = {
    full: {
      label: "Đủ 3 Phần · 150 Câu",
      subTag: "Đề Full HSA",
      bgBadge: "bg-blue-600 text-white",
      icon: Layers,
      gradient: "from-blue-950 via-slate-900 to-indigo-950",
      accentColor: "border-blue-500/30",
      accentLight: "bg-blue-50 text-blue-700 border-blue-200",
    },
    quantitative: {
      label: "Tư Duy Định Lượng (Toán)",
      subTag: "Toán Học",
      bgBadge: "bg-sky-600 text-white",
      icon: Calculator,
      gradient: "from-sky-950 via-slate-900 to-blue-950",
      accentColor: "border-sky-500/30",
      accentLight: "bg-sky-50 text-sky-700 border-sky-200",
    },
    qualitative: {
      label: "Tư Duy Định Tính (Văn)",
      subTag: "Ngữ Văn",
      bgBadge: "bg-emerald-600 text-white",
      icon: FileText,
      gradient: "from-emerald-950 via-slate-900 to-teal-950",
      accentColor: "border-emerald-500/30",
      accentLight: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    english: {
      label: "Ngoại Ngữ · Tiếng Anh",
      subTag: "Tiếng Anh",
      bgBadge: "bg-purple-600 text-white",
      icon: Globe2,
      gradient: "from-purple-950 via-slate-900 to-indigo-950",
      accentColor: "border-purple-500/30",
      accentLight: "bg-purple-50 text-purple-700 border-purple-200",
    },
    science: {
      label: "Khoa Học (KHTN & KHXH)",
      subTag: "Khoa Học",
      bgBadge: "bg-amber-600 text-white",
      icon: Compass,
      gradient: "from-amber-950 via-slate-900 to-orange-950",
      accentColor: "border-amber-500/30",
      accentLight: "bg-amber-50 text-amber-700 border-amber-200",
    },
  }[exam.category || "full"] || {
    label: "Đề Thi Chuẩn Hóa HSA",
    subTag: "Tổng Hợp",
    bgBadge: "bg-blue-600 text-white",
    icon: GraduationCap,
    gradient: "from-blue-950 via-slate-900 to-indigo-950",
    accentColor: "border-blue-500/30",
    accentLight: "bg-blue-50 text-blue-700 border-blue-200",
  };

  const IconComponent = categoryConfig.icon;

  return (
    <>
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-xl hover:border-blue-400/80 transition-all duration-200 flex flex-col justify-between overflow-hidden group">
        
        {/* ===== TẦNG 1: BANNER COVER (Aspect 16:9 cao cấp) ===== */}
        <div className={`relative h-44 bg-gradient-to-br ${categoryConfig.gradient} p-5 flex flex-col justify-between text-white overflow-hidden`}>
          
          {/* Subtle Grid Dot Pattern */}
          <div 
            className="absolute inset-0 opacity-15 pointer-events-none" 
            style={{ 
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", 
              backgroundSize: "18px 18px" 
            }} 
          />

          {/* Glowing Gradient Orb */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          {/* Top Badges */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-lg bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-white border border-white/25 shadow-xs">
                2025 - 2026
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider shadow-xs flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Free
              </span>
            </div>

            <span className="px-2 py-0.5 rounded-md bg-black/30 backdrop-blur-xs text-[11px] font-mono font-bold text-white/70">
              HSA-VN
            </span>
          </div>

          {/* Category Pill & Background Watermark Icon */}
          <div className="relative z-10 flex items-end justify-between">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black shadow-md backdrop-blur-md ${categoryConfig.bgBadge}`}>
              <IconComponent className="w-4 h-4" />
              {categoryConfig.label}
            </span>

            {/* Giant Watermark Icon */}
            <IconComponent className="w-16 h-16 text-white/10 absolute -right-2 -bottom-4 pointer-events-none group-hover:scale-110 group-hover:text-white/20 transition-all duration-300" />
          </div>

          {/* Hover Action Overlay */}
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5 z-20 p-4">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-xs font-black shadow-lg flex items-center gap-1.5 transition-transform group-hover:scale-105 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-blue-600" /> Xem trước
            </button>

            <Link
              href={`/exam/${exam.id}`}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-lg flex items-center gap-1.5 transition-transform group-hover:scale-105"
            >
              <Zap className="w-4 h-4" /> Vào thi ngay
            </Link>
          </div>
        </div>

        {/* ===== TẦNG 2: THÔNG TIN TIÊU ĐỀ & MÔ TẢ ===== */}
        <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wide border ${categoryConfig.accentLight}`}>
                {categoryConfig.subTag}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                • {exam.sectionsCount || 3} phần thi
              </span>
            </div>

            <Link href={`/exam/${exam.id}`}>
              <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                {exam.title}
              </h3>
            </Link>

            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
              {exam.description || "Đề thi mô phỏng định dạng khảo thí chuẩn Đại học Quốc gia Hà Nội với đầy đủ lời giải KaTeX sắc nét."}
            </p>
          </div>

          {/* 3 Metric Pills */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
              <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3 text-blue-500" /> Thời gian
              </div>
              <div className="text-xs font-black text-slate-900">{exam.durationMinutes}p</div>
            </div>

            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
              <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-center gap-1">
                <Layers className="w-3 h-3 text-indigo-500" /> Câu hỏi
              </div>
              <div className="text-xs font-black text-slate-900">{exam.totalQuestions} câu</div>
            </div>

            <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
              <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center justify-center gap-1">
                <GraduationCap className="w-3 h-3 text-emerald-500" /> Thang điểm
              </div>
              <div className="text-xs font-black text-emerald-700">150 đ</div>
            </div>
          </div>
        </div>

        {/* ===== TẦNG 3: THANH HÀNH ĐỘNG ACTION BAR ===== */}
        <div className="px-6 pb-6 pt-1 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="p-3 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            title="Xem trước cấu trúc & phân môn đề thi"
          >
            <Eye className="w-4 h-4" />
          </button>

          <Link
            href={`/exam/${exam.id}`}
            className="flex-1 py-3 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-black text-xs sm:text-sm text-center transition-all shadow-xs hover:shadow-md flex items-center justify-center gap-2 group/btn"
          >
            <span>Bắt đầu làm bài</span>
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
