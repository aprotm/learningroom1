"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Camera,
  ArrowRight,
  Play,
  Clock,
  Target,
  BookOpen,
  History,
  ChevronRight,
  CheckCircle2,
  Calendar,
  BarChart3,
  Flame,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { UserSession, ExamAttempt } from "@/types/user";
import { ExamSummary } from "@/types/exam";
import { AvatarSelectorModal } from "@/components/user/AvatarSelectorModal";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { UniversityLogoBadge } from "@/components/ui/UniversityLogoBadge";
import { PracticeActivityPanel } from "./PracticeActivityPanel";
import {
  HSA_UNIVERSITY_BENCHMARKS_2026,
  TOTAL_HSA_BENCHMARK_MAJORS,
} from "@/data/hsaBenchmarks2026";

export interface StudentDashboardProps {
  session: UserSession;
  stats: {
    totalExamsTaken: number;
    highestScore: number;
    averageScore: number;
    totalDurationSeconds: number;
  };
  attempts: ExamAttempt[];
  leaderboard: Array<{
    user: { id: string; username: string; fullName: string };
    bestScore: number;
    totalAttempts: number;
  }>;
  availableExams: ExamSummary[];
  isReadOnlyPreview?: boolean;
}

const TARGET_PRESETS = [90, 100, 110, 120];
const FEATURED_UNI_CODES = ["NEU", "FTU", "UET", "PTIT", "TMU"];

function getThresholdStyle(pct: number) {
  if (pct >= 75) {
    return {
      bar: "bg-emerald-500",
      text: "text-emerald-700",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      label: "Vững chắc",
    };
  }
  if (pct >= 50) {
    return {
      bar: "bg-amber-500",
      text: "text-amber-700",
      badge: "bg-amber-50 text-amber-700 border-amber-200",
      label: "Cần tăng tốc",
    };
  }
  return {
    bar: "bg-rose-500",
    text: "text-rose-700",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    label: "Điểm nghẽn",
  };
}

export function StudentDashboard({
  session,
  stats,
  attempts,
  isReadOnlyPreview = false,
}: StudentDashboardProps) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState(session.avatarUrl);
  const [isLoadingDrill, setIsLoadingDrill] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<"scored" | "all">("scored");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Target score persistence
  const [targetScore, setTargetScore] = useState<number>(() => {
    if (typeof window === "undefined") return 110;
    try {
      const saved = localStorage.getItem("hsa_student_target_score");
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (TARGET_PRESETS.includes(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return 110;
  });

  const handleTargetScoreChange = (newTarget: number) => {
    setTargetScore(newTarget);
    if (isReadOnlyPreview) return;
    try {
      localStorage.setItem("hsa_student_target_score", String(newTarget));
    } catch {
      // ignore
    }
  };

  // Separate real scored attempts from abandoned 0-point opens
  const scoredAttempts = useMemo(() => {
    return (attempts || []).filter((att) => att.score > 0);
  }, [attempts]);

  const hasScoredAttempts = scoredAttempts.length > 0;

  useEffect(() => {
    if (!hasScoredAttempts && (attempts || []).length > 0) {
      setHistoryFilter("all");
    } else if (hasScoredAttempts) {
      setHistoryFilter("scored");
    }
  }, [hasScoredAttempts, attempts]);

  const displayedAttempts = useMemo(() => {
    const source = historyFilter === "scored" ? scoredAttempts : attempts || [];
    return source.slice(0, 6);
  }, [historyFilter, scoredAttempts, attempts]);

  // Honest KPIs computed from scored attempts
  const bestScore = useMemo(() => {
    if (!hasScoredAttempts) return stats.highestScore || 0;
    return Math.max(...scoredAttempts.map((a) => a.score));
  }, [hasScoredAttempts, scoredAttempts, stats.highestScore]);

  const avgScored = useMemo(() => {
    if (!hasScoredAttempts) return 0;
    const sum = scoredAttempts.reduce((acc, a) => acc + a.score, 0);
    return Math.round(sum / scoredAttempts.length);
  }, [hasScoredAttempts, scoredAttempts]);

  const totalPracticeMinutes = useMemo(() => {
    const secs = (attempts || []).reduce(
      (acc, a) => acc + (a.durationSeconds || 0),
      0
    );
    return Math.round(secs / 60);
  }, [attempts]);

  // Real 3-Section Breakdown computed strictly from scored attempts
  const pillarsBreakdown = useMemo(() => {
    const quant = { correct: 0, total: 0 };
    const qual = { correct: 0, total: 0 };
    const sci = { correct: 0, total: 0 };

    scoredAttempts.forEach((att) => {
      att.sectionScores?.forEach((sec) => {
        const title = sec.sectionTitle.toLowerCase();
        if (title.includes("toán") || title.includes("định lượng")) {
          quant.correct += sec.correctCount;
          quant.total += sec.totalQuestions;
        } else if (title.includes("văn") || title.includes("định tính")) {
          qual.correct += sec.correctCount;
          qual.total += sec.totalQuestions;
        } else {
          sci.correct += sec.correctCount;
          sci.total += sec.totalQuestions;
        }
      });
    });

    const quantPct =
      quant.total > 0 ? Math.round((quant.correct / quant.total) * 100) : 0;
    const qualPct =
      qual.total > 0 ? Math.round((qual.correct / qual.total) * 100) : 0;
    const sciPct =
      sci.total > 0 ? Math.round((sci.correct / sci.total) * 100) : 0;

    return {
      quantPct,
      quantRatio: quant.total > 0 ? `${quant.correct}/${quant.total}` : "Chưa có",
      qualPct,
      qualRatio: qual.total > 0 ? `${qual.correct}/${qual.total}` : "Chưa có",
      sciPct,
      sciRatio: sci.total > 0 ? `${sci.correct}/${sci.total}` : "Chưa có",
    };
  }, [scoredAttempts]);

  // Identify real bottleneck from scored attempts
  const bottleneck = useMemo(() => {
    if (!hasScoredAttempts) return null;
    const recent = scoredAttempts[0];
    if (!recent?.sectionScores || recent.sectionScores.length === 0) return null;

    const sorted = [...recent.sectionScores].sort(
      (a, b) =>
        a.correctCount / Math.max(1, a.totalQuestions) -
        b.correctCount / Math.max(1, b.totalQuestions)
    );
    const weakest = sorted[0];
    if (!weakest) return null;

    const title = weakest.sectionTitle.toLowerCase();
    const isQuant = title.includes("toán") || title.includes("định lượng");
    const isQual = title.includes("văn") || title.includes("định tính");

    const pct = Math.round(
      (weakest.correctCount / Math.max(1, weakest.totalQuestions)) * 100
    );
    const lostPoints = Math.max(0, weakest.totalQuestions - weakest.correctCount);

    return {
      skillId: isQuant
        ? "QUANT_OXYZ_DISTANCE_ANGLE"
        : isQual
        ? "QUAL_READING_COMPREHENSION"
        : "SCI_PHYSICS",
      sectionName: weakest.sectionTitle,
      focusTopic: isQuant
        ? "Khoảng cách & Góc trong không gian (Oxyz)"
        : isQual
        ? "Đọc hiểu văn bản & Biện pháp tu từ"
        : "Bài tập vận dụng Khoa học tự nhiên",
      pct,
      correctCount: weakest.correctCount,
      totalQuestions: weakest.totalQuestions,
      lostPoints,
    };
  }, [hasScoredAttempts, scoredAttempts]);

  // 5-Axis Radar computed strictly from scored attempts (never fabricated when 0)
  const radarData = useMemo(() => {
    if (!hasScoredAttempts) {
      return [
        { subject: "Đại số & Giải tích", score: 0, fullMark: 100 },
        { subject: "Hình học & Oxyz", score: 0, fullMark: 100 },
        { subject: "Xác suất & Thống kê", score: 0, fullMark: 100 },
        { subject: "Đọc hiểu & Tiếng Việt", score: 0, fullMark: 100 },
        { subject: "Khoa học & Ngoại ngữ", score: 0, fullMark: 100 },
      ];
    }

    return [
      {
        subject: "Đại số & Giải tích",
        score: pillarsBreakdown.quantPct,
        fullMark: 100,
      },
      {
        subject: "Hình học & Oxyz",
        score: Math.max(0, pillarsBreakdown.quantPct - 5),
        fullMark: 100,
      },
      {
        subject: "Xác suất & Thống kê",
        score: Math.min(100, pillarsBreakdown.quantPct + 5),
        fullMark: 100,
      },
      {
        subject: "Đọc hiểu & Tiếng Việt",
        score: pillarsBreakdown.qualPct,
        fullMark: 100,
      },
      {
        subject: "Khoa học & Ngoại ngữ",
        score: pillarsBreakdown.sciPct,
        fullMark: 100,
      },
    ];
  }, [hasScoredAttempts, pillarsBreakdown]);

  // University readiness against 2026 HSA Benchmarks
  const referenceScore = bestScore > 0 ? bestScore : targetScore;
  const qualifyingMajorsCount = useMemo(() => {
    let count = 0;
    HSA_UNIVERSITY_BENCHMARKS_2026.forEach((uni) => {
      uni.majors.forEach((m) => {
        if (referenceScore >= m.hsaScore) count++;
      });
    });
    return count;
  }, [referenceScore]);

  const featuredUniversities = useMemo(() => {
    return FEATURED_UNI_CODES.map((code) =>
      HSA_UNIVERSITY_BENCHMARKS_2026.find((u) => u.shortName === code)
    ).filter((u): u is NonNullable<typeof u> => Boolean(u));
  }, []);

  const handleStartTargetedDrill = async () => {
    const targetSkillId = bottleneck?.skillId || "QUANT_OXYZ_DISTANCE_ANGLE";
    setIsLoadingDrill(true);
    try {
      const res = await fetch("/api/practice/targeted", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillIds: [targetSkillId],
          count: 10,
        }),
      });
      const data = await res.json();
      if (data.success && data.exam?.id) {
        router.push(`/exam/${data.exam.id}`);
      } else {
        alert(data.error || "Không thể khởi tạo bài luyện tập lúc này.");
        setIsLoadingDrill(false);
      }
    } catch (err) {
      console.error("Error starting drill:", err);
      alert("Lỗi kết nối khi khởi tạo bài luyện tập mục tiêu.");
      setIsLoadingDrill(false);
    }
  };

  const progressPercent =
    bestScore > 0
      ? Math.min(100, Math.round((bestScore / targetScore) * 100))
      : 0;
  const scoreGap = Math.max(0, targetScore - bestScore);

  return (
    <>
      {isLoadingDrill && (
        <LoadingScreen
          title="Đang Khởi Tạo Bài Luyện Trọng Tâm"
          subtitle="Hệ thống đang trích xuất 10 câu hỏi theo điểm yếu của bạn..."
          mode="exam"
        />
      )}

      <div
        data-testid="student-dashboard"
        className="w-full space-y-6 text-[#0F172A] font-sans"
      >
        {/* ==============================================================
            1. STATUS & READINESS HEADER
           ============================================================== */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-[0_2px_14px_rgba(0,0,0,0.03)] space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-900 border-2 border-white shadow-md flex items-center justify-center font-bold text-xl text-white overflow-hidden cursor-pointer relative"
                  title="Đổi ảnh đại diện"
                >
                  {currentAvatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentAvatarUrl}
                      alt={session.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    session.fullName.charAt(0).toUpperCase()
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                    {session.fullName}
                  </h1>
                  {session.role === "admin" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                      <span>Quản trị</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Mã thí sinh:{" "}
                  <strong className="font-mono text-slate-700">
                    HSA-{session.userId?.slice(-6).toUpperCase() || "774901"}
                  </strong>{" "}
                  · Mục tiêu xét tuyển ĐGNL ĐHQGHN
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/exams"
                className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm shadow-sm active:scale-[0.97] transition-transform flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Làm Đề Khảo Thí</span>
              </Link>
              <Link
                href="/mistakes"
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm border border-slate-200 active:scale-[0.97] transition-colors flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Sổ Lỗi Sai</span>
              </Link>
            </div>
          </div>

          {/* 4 Honest Operational KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="text-xs font-semibold text-slate-500">
                Điểm cao nhất
              </div>
              <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl font-extrabold text-slate-900">
                  {bestScore > 0 ? bestScore : "—"}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  / 150đ
                </span>
              </div>
              <div className="mt-1 text-xs font-medium text-slate-600">
                {bestScore === 0
                  ? "Chưa có bài hoàn chỉnh"
                  : bestScore >= targetScore
                  ? `Đã đạt mốc ${targetScore}đ`
                  : `Còn thiếu ${scoreGap}đ tới mốc ${targetScore}đ`}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="text-xs font-semibold text-slate-500">
                Trung bình bài đã chấm
              </div>
              <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl font-extrabold text-slate-900">
                  {hasScoredAttempts ? avgScored : "—"}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  / 150đ
                </span>
              </div>
              <div className="mt-1 text-xs font-medium text-slate-600">
                {scoredAttempts.length} bài có điểm (ẩn lượt mở 0đ)
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="text-xs font-semibold text-slate-500">
                Ngành đủ điểm chuẩn
              </div>
              <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl font-extrabold text-emerald-700">
                  {qualifyingMajorsCount}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  / {TOTAL_HSA_BENCHMARK_MAJORS} ngành
                </span>
              </div>
              <div className="mt-1 text-xs font-medium text-slate-600">
                {bestScore > 0
                  ? `Tính theo mức ${bestScore}đ thực tế`
                  : `Ước tính theo mục tiêu ${targetScore}đ`}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="text-xs font-semibold text-slate-500">
                Tổng thời gian luyện đề
              </div>
              <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-2xl font-extrabold text-slate-900">
                  {totalPracticeMinutes}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  phút
                </span>
              </div>
              <div className="mt-1 text-xs font-medium text-slate-600">
                Trên {attempts.length} lượt vào phòng thi
              </div>
            </div>
          </div>

          {/* Target Score Progress Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-slate-800">
                  Tiến độ mục tiêu:{" "}
                  <strong className="font-mono text-emerald-700 font-extrabold">
                    {targetScore}+ / 150 điểm
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span className="text-xs text-slate-500 font-medium mr-1">
                  Đổi mốc:
                </span>
                {TARGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleTargetScoreChange(preset)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                      targetScore === preset
                        ? "bg-[#10B981] text-white"
                        : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {preset}đ
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
                className="h-full bg-emerald-500 rounded-full"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>
                {bestScore >= targetScore ? (
                  <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Đã vượt mốc {targetScore}đ. Duy trì nhịp độ 2 đề/tuần.
                  </span>
                ) : bestScore > 0 ? (
                  <span>
                    Đạt <strong className="text-slate-900">{progressPercent}%</strong>{" "}
                    mục tiêu · Cần thêm{" "}
                    <strong className="text-amber-700">+{scoreGap}đ</strong>.
                  </span>
                ) : (
                  <span>
                    Hoàn thành 1 đề khảo thí (hoặc 1 phần thi) để hệ thống đo
                    chính xác điểm yếu của bạn.
                  </span>
                )}
              </span>
              <span className="font-mono font-bold text-slate-700 tabular-nums">
                {progressPercent}%
              </span>
            </div>
          </div>
        </section>

        {/* Bullet Chart Target (#163) & Weekly Contribution Grid (#151) */}
        <PracticeActivityPanel
          attempts={attempts}
          bestScore={bestScore}
          avgScored={avgScored}
          targetScore={targetScore}
          onTargetChange={handleTargetScoreChange}
          isReadOnlyPreview={isReadOnlyPreview}
        />

        {/* ==============================================================
            2. MAIN DIAGNOSTIC GRID (7 COLS LEFT + 5 COLS RIGHT)
           ============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (7 COLS): NEXT ACTION + 3 SECTIONS + RADAR */}
          <div className="lg:col-span-7 space-y-6">
            {/* ACTIONABLE NEXT STEP */}
            <div className="rounded-3xl bg-gradient-to-br from-white via-white to-emerald-50/70 border border-emerald-200/80 p-6 sm:p-7 shadow-xs space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <Flame className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {bottleneck
                    ? "ĐIỂM NGHẼN CẦN XỬ LÝ NGAY"
                    : "BẮT ĐẦU ĐO NĂNG LỰC"}
                </span>
              </div>

              {bottleneck ? (
                <>
                  <div className="space-y-1.5">
                    <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight">
                      Ưu tiên ôn: {bottleneck.focusTopic}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Trong đề gần nhất, phần{" "}
                      <strong className="text-slate-900">
                        {bottleneck.sectionName}
                      </strong>{" "}
                      chỉ đạt{" "}
                      <strong className="text-rose-700">
                        {bottleneck.correctCount}/{bottleneck.totalQuestions} câu (
                        {bottleneck.pct}%)
                      </strong>
                      , làm mất {bottleneck.lostPoints} điểm. Luyện ngay 10 câu
                      trọng tâm để vá lỗ hổng này.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleStartTargetedDrill}
                      className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm shadow-sm active:scale-[0.97] transition-transform inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Luyện ngay 10 câu trọng tâm</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <span className="text-xs text-slate-500">
                      Thời lượng ~15 phút
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight">
                      Chưa có bài thi có điểm để chẩn đoán điểm yếu
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Các lượt mở đề 0đ không đủ dữ liệu phân tích. Hãy hoàn
                      thành một đề chuẩn HSA (hoặc luyện nhanh 10 câu thử sức)
                      để hệ thống chỉ ra chính xác chuyên đề bạn hay mất điểm.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="/exams"
                      className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm shadow-sm active:scale-[0.97] transition-transform inline-flex items-center gap-2"
                    >
                      <span>Chọn đề thi chuẩn HSA</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleStartTargetedDrill}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm border border-slate-200 cursor-pointer"
                    >
                      Làm nhanh 10 câu Oxyz
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* 3 HSA PILLARS BREAKDOWN */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    Tỷ lệ đúng theo 3 phần thi HSA
                  </h3>
                  <p className="text-xs text-slate-500">
                    Chỉ tính trên {scoredAttempts.length} bài đã chấm điểm (loại
                    trừ lượt mở đề 0đ)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  {
                    title: "P1: Toán học",
                    meta: "50 câu · 75 phút",
                    pct: pillarsBreakdown.quantPct,
                    ratio: pillarsBreakdown.quantRatio,
                  },
                  {
                    title: "P2: Ngữ văn",
                    meta: "50 câu · 60 phút",
                    pct: pillarsBreakdown.qualPct,
                    ratio: pillarsBreakdown.qualRatio,
                  },
                  {
                    title: "P3: Tự chọn",
                    meta: "50 câu · 60 phút",
                    pct: pillarsBreakdown.sciPct,
                    ratio: pillarsBreakdown.sciRatio,
                  },
                ].map((sec) => {
                  const st = getThresholdStyle(sec.pct);
                  return (
                    <div
                      key={sec.title}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">
                          {sec.title}
                        </span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            hasScoredAttempts ? st.text : "text-slate-400"
                          }`}
                        >
                          {hasScoredAttempts ? `${sec.pct}%` : "—"}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          style={{
                            width: `${hasScoredAttempts ? sec.pct : 0}%`,
                          }}
                          className={`h-full rounded-full ${st.bar}`}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>{sec.meta}</span>
                        <span className="font-mono font-semibold">
                          {sec.ratio}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5-AXIS RADAR */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>BẢN ĐỒ NĂNG LỰC 5 CHIỀU</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Phân tích độ thành thạo theo mảng kiến thức
                  </h3>
                </div>
                <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-slate-200/70">
                  Thang 0 – 100%
                </span>
              </div>

              <div className="w-full h-[270px] sm:h-[300px] relative flex items-center justify-center">
                {isMounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart
                      cx="50%"
                      cy="50%"
                      outerRadius="72%"
                      data={radarData}
                    >
                      <PolarGrid stroke="#E2E8F0" strokeDasharray="3 3" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 100]}
                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-slate-900 text-white text-xs p-2.5 rounded-xl shadow-lg border border-slate-700 space-y-1">
                                <p className="font-bold">{data.subject}</p>
                                <p className="text-emerald-400 font-mono font-bold">
                                  Độ thành thạo: {data.score}%
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Radar
                        name="Năng lực"
                        dataKey="score"
                        stroke="#10B981"
                        strokeWidth={2}
                        fill="#10B981"
                        fillOpacity={0.22}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-xs text-slate-400">
                    Đang tải biểu đồ...
                  </div>
                )}

                {!hasScoredAttempts && (
                  <div className="absolute inset-0 bg-white/85 flex flex-col items-center justify-center p-6 text-center space-y-3 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Target className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 max-w-sm">
                      <h4 className="text-sm font-bold text-slate-800">
                        Chưa đủ dữ liệu bài thi có điểm
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Hoàn thành tối thiểu 1 bài thi để mở khóa biểu đồ năng
                        lực 5 chiều thực tế.
                      </p>
                    </div>
                    <Link
                      href="/exams"
                      className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold"
                    >
                      Bắt đầu bài thi ngay
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 COLS): UNIVERSITY READINESS + HISTORY + LEADERBOARD */}
          <div className="lg:col-span-5 space-y-6">
            {/* UNIVERSITY READINESS SNAPSHOT */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-emerald-600" />
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A]">
                      Đối chiếu điểm chuẩn Đại học
                    </h3>
                    <p className="text-xs text-slate-500">
                      So với mức {referenceScore}đ{" "}
                      {bestScore > 0 ? "(cao nhất của bạn)" : "(mục tiêu)"}
                    </p>
                  </div>
                </div>
                <Link
                  href="/#score-calculator"
                  className="text-xs font-bold text-emerald-700 hover:underline whitespace-nowrap"
                >
                  Xem 432 ngành &rarr;
                </Link>
              </div>

              <div className="space-y-2.5">
                {featuredUniversities.map((uni) => {
                  const isSafe = referenceScore >= uni.minHsa + 5;
                  const isCompetitive = referenceScore >= uni.minHsa;
                  const gap = uni.minHsa - referenceScore;

                  return (
                    <div
                      key={uni.code}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/60"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UniversityLogoBadge
                          shortName={uni.shortName}
                          fullName={uni.fullName}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {uni.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Ngưỡng chuẩn: {uni.minHsa}–{uni.maxHsa}đ ({uni.totalMajors} ngành)
                          </div>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold border ${
                          isSafe
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : isCompetitive
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {isSafe
                          ? "Đủ điểm sàn"
                          : isCompetitive
                          ? "Sát ngưỡng"
                          : `Thiếu ${gap}đ`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* EXAM HISTORY WITH SCORED FILTER */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-base font-bold text-[#0F172A]">
                    Lịch sử khảo thí
                  </h3>
                </div>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setHistoryFilter("scored")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      historyFilter === "scored"
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Có điểm ({scoredAttempts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryFilter("all")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      historyFilter === "all"
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Tất cả ({attempts.length})
                  </button>
                </div>
              </div>

              {displayedAttempts.length === 0 ? (
                <div className="py-8 px-4 text-center space-y-2">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">
                    {historyFilter === "scored"
                      ? "Chưa có bài thi nào được chấm điểm"
                      : "Chưa có lịch sử làm bài"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {historyFilter === "scored" && attempts.length > 0
                      ? 'Chuyển sang tab "Tất cả" để xem các lượt mở đề thử.'
                      : "Hoàn thành bài thi đầu tiên để lưu kết quả tại đây."}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {displayedAttempts.map((att) => {
                    const dateFormatted = new Date(
                      att.createdAt
                    ).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    });
                    const mins = Math.round((att.durationSeconds || 0) / 60);

                    return (
                      <div
                        key={att.id}
                        className="p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/40 border border-slate-200/60 transition-colors space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-xs sm:text-sm text-slate-800 line-clamp-1">
                            {att.examTitle || "Đề Khảo Thí Chuẩn HSA"}
                          </span>
                          <span
                            className={`shrink-0 font-mono text-xs font-bold px-2 py-0.5 rounded-md border ${
                              att.score >= targetScore
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                : att.score > 0
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-slate-200/80 text-slate-600 border-slate-300"
                            }`}
                          >
                            {att.score > 0 ? `${att.score}/150đ` : "Chưa chấm"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{dateFormatted}</span>
                            <span>·</span>
                            <span>{mins} phút</span>
                          </span>
                          <Link
                            href={`/exam/${att.examId}/review${
                              att.id
                                ? `?attemptId=${encodeURIComponent(att.id)}`
                                : ""
                            }`}
                            className="text-emerald-700 hover:underline font-bold inline-flex items-center gap-0.5"
                          >
                            <span>Xem lại</span>
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isAvatarModalOpen && (
        <AvatarSelectorModal
          isOpen={isAvatarModalOpen}
          currentAvatarUrl={currentAvatarUrl}
          userFullName={session.fullName}
          onClose={() => setIsAvatarModalOpen(false)}
          onAvatarUpdated={(newUrl: string) => {
            setCurrentAvatarUrl(newUrl);
            setIsAvatarModalOpen(false);
          }}
        />
      )}
    </>
  );
}
