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
    <section className="w-full fervid-card overflow-hidden">
      {/* Top Row: Compact Candidate Identity & Action Controls */}
      <div className="px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 bg-[#FFF7F5] border-b border-[#FFDEE0]">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Compact Avatar with Interactive Edit */}
          <div className="relative shrink-0 group">
            <button
              type="button"
              onClick={onOpenAvatarModal}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#38000D] border border-white/20 flex items-center justify-center font-bold text-lg text-white shadow-sm overflow-hidden cursor-pointer relative"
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
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-[#821A2C] text-[#FACC15] text-xs font-mono font-bold tracking-tight border border-white/20">
              &apos;26
            </span>
          </div>

          {/* Candidate Info */}
          <div className="flex flex-col min-w-0 gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-[#1A1315] tracking-[-0.025em] truncate">
                {session.fullName}
              </h1>
              <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-white text-[#4A4244] font-bold border border-[#E7E8EA]">
                {candidateId}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#38000D] text-[#FACC15] text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FACC15]" />
                {totalExams > 0 ? `${totalExams} lượt khảo thí` : "Thí sinh mới"}
              </span>
              {session.role === "admin" && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0F2] text-[#821A2C] border border-[#FFDEE0] text-xs font-bold">
                  Quản Trị Viên
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[#6B5A5E] text-xs">
              <span>
                Mục tiêu HSA: <strong className="text-[#821A2C] font-bold">{targetScore}+</strong> / 150
              </span>
              <span className="text-[#D4C5C8]">•</span>
              <span>
                Chuẩn đề: <strong className="text-[#1A1315] font-semibold">ĐGNL ĐHQGHN (150 câu · 195p)</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Compact Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E7E8EA] hover:bg-[#FAF7F5] text-[#1A1315] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#6B5A5E]" />
            <span>Xuất Báo Cáo</span>
          </button>
          <Link
            href="/mistakes"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FFF0F2] text-[#821A2C] border border-[#FFDEE0] text-xs font-bold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#821A2C]" />
            <span>Sổ Lỗi Sai</span>
          </Link>
          <Link
            href="/exams"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#821A2C] hover:bg-[#5E232A] text-white text-xs font-bold transition-all cursor-pointer shadow-[0_6px_16px_-4px_rgba(130,26,44,0.45)]"
          >
            <Play className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
            <span>Làm Đề Khảo Thí</span>
          </Link>
        </div>
      </div>

      {/* Bottom Row: Compact 4-Column Horizontal Ledger Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F1ECEB] bg-white">
        {/* Metric 1: Best Score (Điểm Cao Nhất) */}
        <div className="px-5 py-3.5 flex flex-col justify-between min-w-0">
          <span className="font-mono text-xs text-[#6B5A5E] uppercase tracking-wider font-bold flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#821A2C]" />
            Điểm Cao Nhất
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-[#1A1315] font-mono tracking-tight">
                {bestScore > 0 ? bestScore : "--"}
              </span>
              <span className="text-xs text-[#6B5A5E] font-mono">/ 150</span>
            </div>
            {bestScore > 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-3 h-3" />
                {Math.round((bestScore / 150) * 100)}%
              </span>
            ) : (
              <span className="text-xs text-[#821A2C] bg-[#FFF0F2] px-2 py-0.5 rounded-md border border-[#FFDEE0] font-semibold">
                {totalExams > 0 ? "Lượt 0đ" : "Chưa thi"}
              </span>
            )}
          </div>
          <span className="text-xs text-[#6B5A5E] mt-0.5 truncate">
            {bestScore > 0
              ? `Kỷ lục qua ${totalExams} lần thi`
              : totalExams > 0
              ? `${totalExams} lượt mở đề chưa chấm điểm`
              : "Cần làm 1 đề để ghi nhận"}
          </span>
        </div>

        {/* Metric 2: Average Score (Điểm Trung Bình) */}
        <div className="px-5 py-3.5 flex flex-col justify-between">
          <span className="font-mono text-xs text-[#6B5A5E] uppercase tracking-wider font-bold flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#821A2C]" />
            Điểm Trung Bình
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-[#1A1315] font-mono tracking-tight">
                {avgScore > 0 ? avgScore.toFixed(1) : "--"}
              </span>
              <span className="text-xs text-[#6B5A5E] font-mono">/ 150</span>
            </div>
            {avgScore > 0 && (
              <span className="inline-flex items-center gap-1 text-[#821A2C] bg-[#FFF0F2] px-2 py-0.5 rounded-md border border-[#FFDEE0] text-xs font-bold">
                <Award className="w-3 h-3" />
                Ổn định
              </span>
            )}
          </div>
          <span className="text-xs text-[#6B5A5E] mt-0.5 truncate">
            {avgScore > 0
              ? `Trung bình ${totalExams} lượt làm đề`
              : "Chỉ tính các bài nộp có điểm"}
          </span>
        </div>

        {/* Metric 3: Personal Target (Mục Tiêu Cá Nhân - Editable) */}
        <div className="px-5 py-3.5 flex flex-col justify-between min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="font-mono text-xs text-[#6B5A5E] uppercase tracking-wider font-bold flex items-center gap-1 shrink-0">
              <Target className="w-3.5 h-3.5 text-[#821A2C]" />
              Mục Tiêu
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {TARGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded-md cursor-pointer transition-all ${
                    targetScore === preset
                      ? "bg-[#821A2C] text-white"
                      : "bg-[#FAF7F5] text-[#4A4244] hover:bg-[#FFF0F2] border border-[#E7E8EA]"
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
              <span className={`text-xl sm:text-2xl font-bold font-mono tracking-tight ${isTargetAchieved ? "text-emerald-700" : "text-[#821A2C]"}`}>
                {isTargetAchieved ? `+${gapFormatted}` : `-${gapFormatted}`}
              </span>
            ) : (
              <span className="text-xl sm:text-2xl font-bold font-mono text-[#1A1315] tracking-tight">
                {targetScore}đ
              </span>
            )}
            <span className="text-xs text-[#6B5A5E] font-semibold">
              Tiến độ: {targetProgressPercent}%
            </span>
          </div>

          <div className="w-full bg-[#EFEAE8] h-1.5 rounded-full overflow-hidden mt-1">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${isTargetAchieved ? "bg-emerald-600" : "bg-[#821A2C]"}`} 
              style={{ width: `${targetProgressPercent}%` }} 
            />
          </div>
        </div>

        {/* Metric 4: Real Average Duration (Thời Gian Làm Bài TB) */}
        <div className="px-5 py-3.5 flex flex-col justify-between">
          <span className="font-mono text-xs text-[#6B5A5E] uppercase tracking-wider font-bold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#821A2C]" />
            Thời Lượng TB
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            {avgMinutesPerExam > 0 ? (
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-bold font-mono text-[#1A1315] tracking-tight">
                  {avgMinutesPerExam}
                </span>
                <span className="text-xs text-[#6B5A5E] font-medium">phút / đề</span>
              </div>
            ) : (
              <span className="text-sm font-bold text-[#6B5A5E] tracking-tight">
                0 phút ghi nhận
              </span>
            )}
            <span className="text-xs font-mono text-[#6B5A5E]">Chuẩn 195p</span>
          </div>
          <span className="text-xs text-[#6B5A5E] mt-0.5 truncate">
            {totalDurationSec > 0
              ? `Tổng: ${Math.round(totalDurationSec / 60)} phút thực chiến`
              : "Tính tự động khi nộp bài thi"}
          </span>
        </div>
      </div>
    </section>
  );
}
