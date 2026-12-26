"use client";

import React from "react";
import Link from "next/link";
import { 
  Camera, 
  Sparkles, 
  Download, 
  Play, 
  TrendingUp, 
  Clock, 
  Target, 
  Trophy,
  CheckCircle2,
  Award
} from "lucide-react";
import { UserSession } from "@/types/user";

export interface StudentTelemetryBannerProps {
  session: UserSession;
  stats: {
    totalExamsTaken: number;
    highestScore: number;
    averageScore: number;
    totalDurationSeconds: number;
  };
  targetScore: number;
  onTargetScoreChange?: (target: number) => void;
  onOpenAvatarModal: () => void;
  // Backward compatibility props
  dynamicScore?: number;
  totalExamsTaken?: number;
}

const TARGET_PRESETS = [90, 100, 110, 120];

export function StudentTelemetryBanner({
  session,
  stats,
  targetScore,
  onTargetScoreChange,
  onOpenAvatarModal,
}: StudentTelemetryBannerProps) {
  const candidateId = `HSA-${session.userId ? session.userId.slice(-6).toUpperCase() : "849102"}`;
  const totalExams = stats.totalExamsTaken;
  const bestScore = stats.highestScore;
  const avgScore = stats.averageScore;
  const totalDurationSec = stats.totalDurationSeconds;

  const gapValue = bestScore > 0 ? bestScore - targetScore : -targetScore;
  const isTargetAchieved = bestScore > 0 && gapValue >= 0;
  const gapFormatted = Math.abs(gapValue).toFixed(1);
  const targetProgressPercent = bestScore > 0 ? Math.min(100, Math.round((bestScore / targetScore) * 100)) : 0;

  const avgMinutesPerExam = totalExams > 0 && totalDurationSec > 0 
    ? Math.round(totalDurationSec / totalExams / 60) 
    : 0;

  const handleExportReport = () => {
    window.print();
  };

  const handlePresetSelect = (preset: number) => {
    if (onTargetScoreChange) {
      onTargetScoreChange(preset);
    }
    try {
      localStorage.setItem("hsa_student_target_score", String(preset));
    } catch {
      // ignore
    }
  };

  return (
    <section className="w-full bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Top Row: Compact Candidate Identity & Action Controls */}
      <div className="px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 bg-[#F8FAFC] border-b border-slate-200">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Compact Avatar with Interactive Edit */}
          <div className="relative shrink-0 group">
            <button
              type="button"
              onClick={onOpenAvatarModal}
              aria-label="Đổi ảnh đại diện"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#2563EB] border border-blue-200 flex items-center justify-center font-bold text-lg text-white shadow-2xs overflow-hidden cursor-pointer relative"
              title="Bấm để đổi ảnh đại diện"
            >
              {session.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={session.avatarUrl}
                  alt={session.fullName}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                session.fullName.charAt(0).toUpperCase()
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-4 h-4 text-white" />
              </div>
            </button>
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-[#0F172A] text-white text-xs font-mono font-bold tracking-tight border border-white">
              &apos;26
            </span>
          </div>

          {/* Candidate Info */}
          <div className="flex flex-col min-w-0 gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-[-0.025em] truncate">
                {session.fullName}
              </h1>
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-white text-slate-700 font-bold border border-slate-200">
                {candidateId}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200 text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                {totalExams > 0 ? `${totalExams} lượt khảo thí` : "Thí sinh mới"}
              </span>
              {session.role === "admin" && (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold">
                  Quản Trị Viên
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-slate-600 text-xs">
              <span>
                Mục tiêu HSA: <strong className="text-[#2563EB] font-bold">{targetScore}+</strong> / 150
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Chuẩn đề: <strong className="text-[#0F172A] font-semibold">ĐGNL ĐHQGHN (150 câu · 195p)</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Compact Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportReport}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#0F172A] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Xuất Báo Cáo</span>
          </button>
          <Link
            href="/mistakes"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 text-[#1D4ED8] border border-blue-200 text-xs font-bold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Sổ Lỗi Sai</span>
          </Link>
          <Link
            href="/exams"
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
          >
            <Play className="w-3.5 h-3.5 fill-white text-white" />
            <span>Làm Đề Khảo Thí</span>
          </Link>
        </div>
      </div>

      {/* Bottom Row: Compact 4-Column Horizontal Ledger Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 bg-white">
        {/* Metric 1: Best Score (Điểm Cao Nhất) */}
        <div className="px-5 py-3.5 flex flex-col justify-between min-w-0">
          <span className="font-mono text-xs text-slate-600 uppercase tracking-wider font-bold flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#2563EB]" />
            Điểm Cao Nhất
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-[#0F172A] font-mono tracking-tight">
                {bestScore > 0 ? bestScore : "--"}
              </span>
              <span className="text-xs text-slate-600 font-mono">/ 150</span>
            </div>
            {bestScore > 0 ? (
              <span className="inline-flex items-center gap-1 text-[#059669] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-3 h-3" />
                {Math.round((bestScore / 150) * 100)}%
              </span>
            ) : (
              <span className="text-xs text-[#1D4ED8] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 font-semibold">
                {totalExams > 0 ? "Lượt 0đ" : "Chưa thi"}
              </span>
            )}
          </div>
          <span className="text-xs text-slate-600 mt-0.5 truncate">
            {bestScore > 0
              ? `Kỷ lục qua ${totalExams} lần thi`
              : totalExams > 0
              ? `${totalExams} lượt mở đề chưa chấm điểm`
              : "Cần làm 1 đề để ghi nhận"}
          </span>
        </div>

        {/* Metric 2: Average Score (Điểm Trung Bình) */}
        <div className="px-5 py-3.5 flex flex-col justify-between">
          <span className="font-mono text-xs text-slate-600 uppercase tracking-wider font-bold flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#2563EB]" />
            Điểm Trung Bình
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-[#0F172A] font-mono tracking-tight">
                {avgScore > 0 ? avgScore.toFixed(1) : "--"}
              </span>
              <span className="text-xs text-slate-600 font-mono">/ 150</span>
            </div>
            {avgScore > 0 && (
              <span className="inline-flex items-center gap-1 text-[#1D4ED8] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 text-xs font-bold">
                <Award className="w-3 h-3" />
                Ổn định
              </span>
            )}
          </div>
          <span className="text-xs text-slate-600 mt-0.5 truncate">
            {avgScore > 0
              ? `Trung bình ${totalExams} lượt làm đề`
              : "Chỉ tính các bài nộp có điểm"}
          </span>
        </div>

        {/* Metric 3: Personal Target (Mục Tiêu Cá Nhân - Editable) */}
        <div className="px-5 py-3.5 flex flex-col justify-between min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="font-mono text-xs text-slate-600 uppercase tracking-wider font-bold flex items-center gap-1 shrink-0">
              <Target className="w-3.5 h-3.5 text-[#2563EB]" />
              Mục Tiêu
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {TARGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded-md cursor-pointer transition-colors ${
                    targetScore === preset
                      ? "bg-[#2563EB] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-blue-50 border border-slate-200"
                  }`}
                  title={`Đặt mục tiêu ${preset} điểm`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2 mt-1">
            {bestScore > 0 ? (
              <span className={`text-xl sm:text-2xl font-bold font-mono tracking-tight ${isTargetAchieved ? "text-[#059669]" : "text-[#2563EB]"}`}>
                {isTargetAchieved ? `+${gapFormatted}` : `-${gapFormatted}`}
              </span>
            ) : (
              <span className="text-xl sm:text-2xl font-bold font-mono text-[#0F172A] tracking-tight">
                {targetScore}đ
              </span>
            )}
            <span className="text-xs text-slate-600 font-semibold">
              Tiến độ: {targetProgressPercent}%
            </span>
          </div>

          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
            <div 
              className={`h-full w-full rounded-full origin-left transition-transform duration-300 ${isTargetAchieved ? "bg-[#059669]" : "bg-[#2563EB]"}`} 
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, targetProgressPercent / 100))})` }} 
            />
          </div>
        </div>

        {/* Metric 4: Real Average Duration (Thời Gian Làm Bài TB) */}
        <div className="px-5 py-3.5 flex flex-col justify-between">
          <span className="font-mono text-xs text-slate-600 uppercase tracking-wider font-bold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
            Thời Lượng TB
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            {avgMinutesPerExam > 0 ? (
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-bold font-mono text-[#0F172A] tracking-tight">
                  {avgMinutesPerExam}
                </span>
                <span className="text-xs text-slate-600 font-medium">phút / đề</span>
              </div>
            ) : (
              <span className="text-sm font-bold text-slate-600 tracking-tight">
                0 phút ghi nhận
              </span>
            )}
            <span className="text-xs font-mono text-slate-600">Chuẩn 195p</span>
          </div>
          <span className="text-xs text-slate-600 mt-0.5 truncate">
            {totalDurationSec > 0
              ? `Tổng: ${Math.round(totalDurationSec / 60)} phút thực chiến`
              : "Tính tự động khi nộp bài thi"}
          </span>
        </div>
      </div>
    </section>
  );
}
