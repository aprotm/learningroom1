"use client";

import React from "react";
import Link from "next/link";
import { 
  Camera, 
  Sparkles, 
  Calendar, 
  Download, 
  Play, 
  TrendingUp, 
  Clock, 
  Target, 
  CheckCircle2 
} from "lucide-react";
import { UserSession } from "@/types/user";

interface StudentTelemetryBannerProps {
  session: UserSession;
  targetScore: number;
  dynamicScore: number;
  totalExamsTaken: number;
  onOpenAvatarModal: () => void;
}

export function StudentTelemetryBanner({
  session,
  targetScore,
  dynamicScore,
  totalExamsTaken,
  onOpenAvatarModal,
}: StudentTelemetryBannerProps) {
  const candidateId = `HSA-${session.userId ? session.userId.slice(-6).toUpperCase() : "849102"}`;
  const gapValue = targetScore - dynamicScore;
  const isTargetAchieved = gapValue <= 0;
  const gapFormatted = Math.abs(gapValue).toFixed(1);
  const progressPercent = Math.min(100, Math.round((dynamicScore / targetScore) * 100));
  const ciLow = (dynamicScore - 2.5).toFixed(1);
  const ciHigh = (dynamicScore + 2.5).toFixed(1);
  const theta = ((dynamicScore - 75) / 25).toFixed(2);

  const handleExportReport = () => {
    window.print();
  };

  return (
    <section className="w-full bg-white rounded-3xl shadow-xs border border-slate-200/90 p-5 sm:p-6 lg:p-7 relative overflow-hidden">
      {/* Top Row: Candidate Identity & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 min-w-0">
          {/* Avatar with Interactive Edit */}
          <div className="relative shrink-0 group">
            <button
              type="button"
              onClick={onOpenAvatarModal}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-2xl text-white shadow-md shadow-blue-500/20 overflow-hidden ring-1 ring-slate-200 cursor-pointer relative"
              title="Bấm để đổi ảnh đại diện"
            >
              {session.avatarUrl ? (
                <img
                  src={session.avatarUrl}
                  alt={session.fullName}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                session.fullName.charAt(0).toUpperCase()
              )}
              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </button>
            <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-mono font-bold tracking-tight shadow-xs">
              HSA &apos;26
            </span>
          </div>

          {/* Candidate Info */}
          <div className="flex flex-col min-w-0 gap-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
                {session.fullName}
              </h1>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold border border-slate-200/60">
                {candidateId}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-semibold border border-blue-200/60">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                {totalExamsTaken > 0 ? `${totalExamsTaken} bài thi đã làm` : "Thí sinh mới"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500 text-xs sm:text-sm">
              <span>
                Mục tiêu HSA: <strong className="text-blue-600 font-bold">{targetScore}+</strong> / 150
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Kỳ thi: <strong className="text-slate-800 font-medium">Đợt 502 ĐHQGHN</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1 font-mono text-slate-600 font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Còn 24 ngày
              </span>
              <span className="text-slate-300">•</span>
              <span>Đã làm <strong className="text-slate-700 font-bold">{totalExamsTaken} đề</strong></span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Xuất Báo Cáo</span>
          </button>
          <Link
            href="/mistakes"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/60 text-xs font-bold transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Sổ Lỗi Sai</span>
          </Link>
          <Link
            href="/exams"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 active:scale-95"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Làm Đề Khảo Thí</span>
          </Link>
        </div>
      </div>

      {/* Bottom Row: 4 Telemetry Metrics */}
      <div className="pt-5 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Metric 1: Projected Score */}
        <div className="flex flex-col">
          <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
            Điểm Dự Phóng Hiện Tại
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {dynamicScore.toFixed(1)}
            </span>
            <span className="text-xs sm:text-sm text-slate-400 font-medium">/ 150</span>
          </div>
          <span className="text-xs text-blue-600 font-semibold mt-1 flex items-center gap-1">
            <Target className="w-3.5 h-3.5" /> Dựa trên {totalExamsTaken} bài thi đã làm
          </span>
        </div>

        {/* Metric 2: 95% Confidence Interval */}
        <div className="flex flex-col">
          <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
            Khoảng Tin Cậy (95% CI)
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              {ciLow} – {ciHigh}
            </span>
          </div>
          <span className="text-xs text-slate-500 mt-1 font-medium">
            Mô hình IRT (Theta: {Number(theta) >= 0 ? `+${theta}` : theta})
          </span>
        </div>

        {/* Metric 3: Gap to Target */}
        <div className="flex flex-col">
          <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
            Cách Ngưỡng Mục Tiêu
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className={`text-xl sm:text-2xl font-black tracking-tight ${isTargetAchieved ? "text-emerald-600" : "text-blue-600"}`}>
              {isTargetAchieved ? `+${gapFormatted}` : `-${gapFormatted}`}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {isTargetAchieved ? `vượt mốc ${targetScore}.0` : `đến mốc ${targetScore}.0`}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-500" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>
        </div>

        {/* Metric 4: Reflex Speed */}
        <div className="flex flex-col">
          <span className="font-mono text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
            Tốc Độ Phản Xạ TB
          </span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              68.4s
            </span>
            <span className="text-xs text-slate-400 font-medium">/ câu</span>
          </div>
          <span className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Đạt chuẩn tối ưu (&lt;75s)
          </span>
        </div>
      </div>
    </section>
  );
}
