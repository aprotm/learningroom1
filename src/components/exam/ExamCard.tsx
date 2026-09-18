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
  Users,
  Award
} from "lucide-react";

interface ExamCardProps {
  exam: ExamSummary;
}

export function ExamCard({ exam }: ExamCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  // Dynamic visual configurations per subject / category
  const categoryConfig = {
    full: {
      label: "Đề Full HSA 3 Phần",
      subTag: "Đề Full 150 Câu",
      bgBadge: "bg-blue-600 text-white",
      icon: Layers,
      gradient: "from-slate-900 via-blue-950 to-indigo-950",
      accentBorder: "border-blue-500/40",
      accentLight: "bg-blue-50 text-blue-700 border-blue-200/60",
    },
    quantitative: {
      label: "Tư Duy Định Lượng (Toán)",
      subTag: "Môn Toán",
      bgBadge: "bg-sky-600 text-white",
      icon: Calculator,
      gradient: "from-slate-900 via-sky-950 to-blue-950",
      accentBorder: "border-sky-500/40",
      accentLight: "bg-sky-50 text-sky-700 border-sky-200/60",
    },
    qualitative: {
      label: "Tư Duy Định Tính (Văn)",
      subTag: "Môn Ngữ Văn",
      bgBadge: "bg-emerald-600 text-white",
      icon: FileText,
      gradient: "from-slate-900 via-emerald-950 to-teal-950",
      accentBorder: "border-emerald-500/40",
      accentLight: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    },
    english: {
      label: "Tiếng Anh (Ngoại Ngữ)",
      subTag: "Môn Tiếng Anh",
      bgBadge: "bg-purple-600 text-white",
      icon: Globe2,
      gradient: "from-slate-900 via-purple-950 to-indigo-950",
      accentBorder: "border-purple-500/40",
      accentLight: "bg-purple-50 text-purple-700 border-purple-200/60",
    },
    science: {
      label: "Khoa Học (KHTN & KHXH)",
      subTag: "Môn Khoa Học",
      bgBadge: "bg-amber-600 text-white",
      icon: Compass,
      gradient: "from-slate-900 via-amber-950 to-orange-950",
      accentBorder: "border-amber-500/40",
      accentLight: "bg-amber-50 text-amber-700 border-amber-200/60",
    },
  }[exam.category || "full"] || {
    label: "Đề Thi Chuẩn Hóa HSA",
    subTag: "Tổng Hợp",
    bgBadge: "bg-blue-600 text-white",
    icon: GraduationCap,
    gradient: "from-slate-900 via-blue-950 to-indigo-950",
    accentBorder: "border-blue-500/40",
    accentLight: "bg-blue-50 text-blue-700 border-blue-200/60",
  };

  const IconComponent = categoryConfig.icon;

  return (
    <>
      <div className="bento-card bg-white flex flex-col justify-between overflow-hidden group">
        
        {/* ===== TẦNG 1: BANNER COVER ===== */}
        <div className={`relative h-40 bg-gradient-to-br ${categoryConfig.gradient} p-5 flex flex-col justify-between text-white overflow-hidden`}>
          
          {/* Subtle Grid Dot Pattern */}
          <div 
            className="absolute inset-0 opacity-15 pointer-events-none" 
            style={{ 
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", 
              backgroundSize: "18px 18px" 
            }} 
          />

          {/* Top Badges */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-lg bg-white/15 backdrop-blur-sm text-[10px] font-black uppercase tracking-wider text-white border border-white/20">
                2025 - 2026
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider shadow-xs flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Chuẩn HSA
              </span>
            </div>

            <span className="px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-sm text-[10px] font-mono font-bold text-slate-300">
              {exam.sectionsCount ? `${exam.sectionsCount} PHẦN` : "3 PHẦN"}
            </span>
          </div>

          {/* Category Pill & Background Watermark Icon */}
          <div className="relative z-10 flex items-end justify-between">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black shadow-sm backdrop-blur-sm ${categoryConfig.bgBadge}`}>
              <IconComponent className="w-4 h-4" />
              {categoryConfig.label}
            </span>

            {/* Giant Watermark Icon */}
            <IconComponent className="w-16 h-16 text-white/10 absolute -right-2 -bottom-4 pointer-events-none group-hover:scale-110 group-hover:text-white/20 transition-all duration-300" />
          </div>

          {/* Hover Action Overlay */}
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5 z-20 p-4">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-black shadow-md flex items-center gap-1.5 transition-transform group-hover:scale-105 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-blue-600" />
              <span>Xem trước</span>
            </button>

            <Link
              href={`/exam/${exam.id}`}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black shadow-md flex items-center gap-1.5 transition-transform group-hover:scale-105"
            >
              <Zap className="w-4 h-4" />
              <span>Vào thi ngay</span>
            </Link>
          </div>
        </div>

        {/* ===== TẦNG 2: THÔNG TIN TIÊU ĐỀ & MÔ TẢ ===== */}
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wide border ${categoryConfig.accentLight}`}>
                {categoryConfig.subTag}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                • {exam.totalQuestions} câu hỏi
              </span>
            </div>

            <Link href={`/exam/${exam.id}`}>
              <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                {exam.title}
              </h3>
            </Link>

            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
              {exam.description || "Đề thi ôn luyện đánh giá năng lực ĐHQGHN bám sát ma trận thi chuẩn."}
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
                <Layers className="w-3 h-3 text-indigo-500" /> Số câu
              </div>
              <div className="text-xs font-black text-slate-900">{exam.totalQuestions}</div>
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
        <div className="px-5 sm:px-6 pb-5 pt-1 flex items-center gap-2.5">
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
            className="flex-1 py-3 px-5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.99] text-white font-black text-xs sm:text-sm text-center transition-all shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 flex items-center justify-center gap-2 group/btn"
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
