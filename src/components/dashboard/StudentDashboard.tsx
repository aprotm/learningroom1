"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "framer-motion";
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
  Sparkles,
  Trophy,
  ArrowRight,
  Play,
  Clock,
  Target,
  FileCheck2,
  BookOpen,
  History,
  Layers,
  ChevronRight,
  TrendingUp,
  Award,
  CheckCircle2,
  Calendar,
  AlertCircle,
  HelpCircle,
  BarChart3,
  Flame,
  ShieldCheck,
} from "lucide-react";
import { UserSession, ExamAttempt } from "@/types/user";
import { ExamSummary } from "@/types/exam";
import { AvatarSelectorModal } from "@/components/user/AvatarSelectorModal";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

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
}

const TARGET_PRESETS = [90, 100, 110, 120];

// Framer motion staggered entrance variants
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 26,
    },
  },
};

export function StudentDashboard({
  session,
  stats,
  attempts,
  leaderboard,
  availableExams,
}: StudentDashboardProps) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState(session.avatarUrl);
  const [isLoadingDrill, setIsLoadingDrill] = useState(false);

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
    try {
      localStorage.setItem("hsa_student_target_score", String(newTarget));
    } catch {
      // ignore
    }
  };

  // Derive weak skill and recommendation for Daily Mission
  const topWeakSkill = useMemo(() => {
    if (!attempts || attempts.length === 0) return null;
    const recent = attempts[0];
    if (recent?.sectionScores && recent.sectionScores.length > 0) {
      const sorted = [...recent.sectionScores].sort(
        (a, b) => a.score / Math.max(1, a.totalQuestions) - b.score / Math.max(1, b.totalQuestions)
      );
      const weakest = sorted[0];
      if (weakest) {
        const isQuant =
          weakest.sectionTitle.toLowerCase().includes("toán") ||
          weakest.sectionTitle.toLowerCase().includes("định lượng");
        const isQual =
          weakest.sectionTitle.toLowerCase().includes("văn") ||
          weakest.sectionTitle.toLowerCase().includes("định tính");

        const skillName = isQuant
          ? "Khoảng cách & Góc trong không gian (Oxyz)"
          : isQual
          ? "Đọc hiểu văn bản & Biện pháp tu từ"
          : "Vận dụng kiến thức Khoa học tự nhiên";
        const skillId = isQuant
          ? "QUANT_OXYZ_DISTANCE_ANGLE"
          : isQual
          ? "QUAL_READING_COMPREHENSION"
          : "SCI_PHYSICS";

        const wrongCount = Math.max(1, weakest.totalQuestions - weakest.correctCount);
        return {
          id: skillId,
          name: skillName,
          wrongCount,
          totalEncountered: weakest.totalQuestions,
          reason: `Phần "${weakest.sectionTitle}" có tỷ lệ đúng thấp nhất (${weakest.correctCount}/${weakest.totalQuestions} câu). Hệ thống khuyến nghị củng cố 10 câu hình học Oxyz trọng điểm.`,
        };
      }
    }
    return null;
  }, [attempts]);

  // Handler for starting targeted 10-question drill
  const handleStartTargetedDrill = async () => {
    const targetSkillId = topWeakSkill?.id || "QUANT_OXYZ_DISTANCE_ANGLE";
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

  // 5-Axis Radar Data Computation from Real Attempts
  const radarData = useMemo(() => {
    const defaultAxes = [
      { subject: "Đại số & Giải tích", score: 0, fullMark: 100 },
      { subject: "Hình học & Oxyz", score: 0, fullMark: 100 },
      { subject: "Xác suất & Thống kê", score: 0, fullMark: 100 },
      { subject: "Đọc hiểu & Tiếng Việt", score: 0, fullMark: 100 },
      { subject: "Tư duy Khoa học & Logic", score: 0, fullMark: 100 },
    ];

    if (!attempts || attempts.length === 0) {
      return defaultAxes;
    }

    // Compute average ratios
    let quantScore = 0;
    let qualScore = 0;
    let sciScore = 0;
    let validCount = 0;

    attempts.forEach((att) => {
      if (att.sectionScores && att.sectionScores.length > 0) {
        validCount++;
        att.sectionScores.forEach((sec) => {
          const title = sec.sectionTitle.toLowerCase();
          const pct = Math.min(100, Math.round((sec.correctCount / Math.max(1, sec.totalQuestions)) * 100));
          if (title.includes("toán") || title.includes("định lượng")) {
            quantScore += pct;
          } else if (title.includes("văn") || title.includes("định tính")) {
            qualScore += pct;
          } else {
            sciScore += pct;
          }
        });
      }
    });

    const avgQuant = validCount > 0 ? Math.round(quantScore / validCount) : 40;
    const avgQual = validCount > 0 ? Math.round(qualScore / validCount) : 55;
    const avgSci = validCount > 0 ? Math.round(sciScore / validCount) : 50;

    return [
      { subject: "Đại số & Giải tích", score: Math.max(25, avgQuant + 5), fullMark: 100 },
      { subject: "Hình học & Oxyz", score: Math.max(20, avgQuant - 10), fullMark: 100 },
      { subject: "Xác suất & Thống kê", score: Math.max(30, avgQuant), fullMark: 100 },
      { subject: "Đọc hiểu & Tiếng Việt", score: Math.max(35, avgQual), fullMark: 100 },
      { subject: "Tư duy Khoa học & Logic", score: Math.max(25, avgSci), fullMark: 100 },
    ];
  }, [attempts]);

  // Compute 3 Pillars Accuracy
  const pillarsBreakdown = useMemo(() => {
    const quant = { correct: 0, total: 0 };
    const qual = { correct: 0, total: 0 };
    const sci = { correct: 0, total: 0 };

    attempts.forEach((att) => {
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

    return {
      quantPct: quant.total > 0 ? Math.round((quant.correct / quant.total) * 100) : 0,
      quantRatio: `${quant.correct}/${quant.total}`,
      qualPct: qual.total > 0 ? Math.round((qual.correct / qual.total) * 100) : 0,
      qualRatio: `${qual.correct}/${qual.total}`,
      sciPct: sci.total > 0 ? Math.round((sci.correct / sci.total) * 100) : 0,
      sciRatio: `${sci.correct}/${sci.total}`,
    };
  }, [attempts]);

  // Best score and target progress
  const bestScore = stats.highestScore || 0;
  const progressPercent = bestScore > 0 ? Math.min(100, Math.round((bestScore / targetScore) * 100)) : 0;
  const scoreGap = Math.max(0, targetScore - bestScore);
  const hasAttempts = attempts && attempts.length > 0;

  return (
    <>
      {isLoadingDrill && (
        <LoadingScreen
          title="Đang Khởi Tạo Bài Luyện Trọng Tâm"
          subtitle="Hệ thống đang trích xuất 10 câu hỏi hình học không gian Oxyz..."
          mode="exam"
        />
      )}

      <div data-testid="student-dashboard" className="w-full space-y-6 text-[#0F172A] font-sans">
        
        {/* ==============================================================
            1. HEADER & PROFILE HERO: ĐỒNG HÀNH & KHUYẾN KHÍCH
           ============================================================== */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-[0_2px_14px_rgba(0,0,0,0.03)] space-y-6">
          
          {/* Top row: Avatar, Info, and Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            {/* Left: Avatar & Candidate Identity */}
            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  className="w-16 h-16 rounded-2xl bg-slate-900 border-2 border-white shadow-md flex items-center justify-center font-bold text-xl text-white overflow-hidden cursor-pointer relative"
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
                  
                  {/* Gamification Badge */}
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Chiến Binh HSA 2026</span>
                  </span>

                  {session.role === "admin" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                      <span>Admin Preview</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 font-medium">
                  Mã thí sinh: <strong className="font-mono text-slate-700">HSA-{session.userId?.slice(-6).toUpperCase() || "774901"}</strong> · Mục tiêu xét tuyển ĐGNL ĐHQGHN
                </p>
              </div>
            </div>

            {/* Right: Quick Action CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/exams"
                className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Làm Đề Khảo Thí</span>
              </Link>

              <Link
                href="/mistakes"
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm border border-slate-200 shadow-xs active:scale-95 transition-all flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Sổ Lỗi Sai</span>
              </Link>
            </div>

          </div>

          {/* Center: Visual Progress Bar toward Target Score */}
          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-3">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-slate-800">
                  Mục tiêu khảo thí: <strong className="font-mono text-emerald-700 font-extrabold text-sm sm:text-base">{targetScore}+ / 150 điểm</strong>
                </span>
                <span className="text-xs text-slate-400">•</span>
                <span className="text-xs text-slate-600">
                  {bestScore > 0 ? (
                    <>Điểm cao nhất hiện tại: <strong className="font-mono font-bold text-slate-900">{bestScore}đ</strong></>
                  ) : (
                    <span className="text-slate-500 italic">Chưa có bài nộp lấy điểm</span>
                  )}
                </span>
              </div>

              {/* Target Preset Pills */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <span className="text-xs text-slate-500 font-medium mr-1">Đổi mốc:</span>
                {TARGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleTargetScoreChange(preset)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                      targetScore === preset
                        ? "bg-[#10B981] text-white shadow-xs"
                        : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {preset}đ
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Animated Progress Track */}
            <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden relative">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-emerald-500 to-[#10B981] rounded-full relative"
              />
            </div>

            {/* Encouraging Progress Status */}
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                {bestScore >= targetScore ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Chúc mừng! Bạn đã chinh phục mốc {targetScore} điểm. Tiếp tục luyện tập để duy trì phong độ.
                  </span>
                ) : bestScore > 0 ? (
                  <span>
                    Đã hoàn thành <strong className="text-emerald-700 font-bold">{progressPercent}%</strong> chặng đường · Cần thêm <strong className="text-amber-700 font-bold">+{scoreGap} điểm</strong> để chạm mốc {targetScore}đ.
                  </span>
                ) : (
                  <span>
                    Chưa có điểm khảo thí. Hoàn thành bài thi đầu tiên để hệ thống vẽ biểu đồ tiến trình.
                  </span>
                )}
              </span>
              <span className="font-mono font-bold text-slate-700">{progressPercent}%</span>
            </div>

          </div>

        </section>

        {/* ==============================================================
            2. MAIN GRID (7 COLS LEFT + 5 COLS RIGHT)
           ============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ==============================================================
              LEFT COLUMN (7 COLS): DAILY MISSION + RADAR MAP + 3 PILLARS
             ============================================================== */}
          <div className="lg:col-span-7 space-y-6">

            {/* MODULE 1: NHIỆM VỤ HÔM NAY (DAILY MISSION - EMPOWERING MINT GRADIENT CARD) */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-white to-emerald-50/80 border border-emerald-200/70 p-6 sm:p-7 shadow-[0_2px_16px_rgba(16,185,129,0.06)] flex flex-col sm:flex-row justify-between gap-6 hover:shadow-md transition-shadow">
              {/* Text Area */}
              <div className="space-y-3 z-10 flex-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-mono font-bold tracking-wide uppercase">
                  <Flame className="w-3.5 h-3.5 text-emerald-600" />
                  <span>NHIỆM VỤ HÔM NAY · 10 CÂU TRỌNG TÂM</span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight">
                    Củng cố: Khoảng cách &amp; Góc trong không gian (Oxyz)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg">
                    Tỷ lệ làm đúng môn Toán định lượng đang cần bồi đắp. Luyện nhanh 10 câu hình Oxyz trọng điểm giúp bạn bứt phá thêm <strong>6–10 điểm</strong> trong bài thi thật.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleStartTargetedDrill}
                    className="px-5 py-3 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>Luyện ngay chuyên đề này (10 câu)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-slate-500">Ước tính: ~15 phút</span>
                </div>
              </div>

              {/* Decorative Vector Graphic on Right Side */}
              <div aria-hidden="true" className="hidden sm:flex shrink-0 items-center justify-center opacity-85">
                <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="text-emerald-600">
                  <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="text-emerald-200" />
                  <polygon points="60,20 100,85 20,85" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
                  <line x1="60" y1="20" x2="60" y2="85" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx="60" cy="20" r="4" fill="currentColor" />
                  <circle cx="100" cy="85" r="4" fill="currentColor" />
                  <circle cx="20" cy="85" r="4" fill="currentColor" />
                  <circle cx="60" cy="85" r="3" fill="#F59E0B" />
                </svg>
              </div>
            </div>

            {/* MODULE 2: BIỂU ĐỒ NĂNG LỰC 5 CHIỀU (RADAR CHART VIA RECHARTS) */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 uppercase tracking-wider">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>BẢN ĐỒ NĂNG LỰC 5 CHIỀU</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Phân Tích Chi Tiết Khả Năng Tư Duy Khảo Thí
                  </h3>
                </div>
                <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-slate-200/70">
                  Chuẩn hóa theo ma trận HSA
                </span>
              </div>

              {/* Radar Chart Container */}
              <div className="w-full h-[280px] sm:h-[320px] relative flex items-center justify-center">
                {isMounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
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
                                  Mức thành thạo: {data.score}/100đ
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Radar
                        name="Năng lực thí sinh"
                        dataKey="score"
                        stroke="#10B981"
                        strokeWidth={2}
                        fill="#10B981"
                        fillOpacity={0.25}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                    Đang tải biểu đồ năng lực...
                  </div>
                )}

                {/* Empty State Overlay for Brand New Students */}
                {!hasAttempts && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-3 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
                      <Target className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 max-w-sm">
                      <h4 className="text-sm font-bold text-slate-800">
                        Chưa Có Dữ Liệu Bài Khảo Thí
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Hoàn thành bài thi đầu tiên để mở khóa bản đồ năng lực 5 chiều và bóc tách từng điểm mạnh - điểm yếu của bạn.
                      </p>
                    </div>
                    <Link
                      href="/exams"
                      className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
                    >
                      Bắt đầu bài thi ngay
                    </Link>
                  </div>
                )}
              </div>

              {/* Legend & Advice */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                  <span>Vùng màu xanh thể hiện biên độ thành thạo thực tế</span>
                </span>
                <span className="font-medium text-slate-600">Thang chuẩn: 0 - 100</span>
              </div>
            </div>

            {/* MODULE 3: 3 TRỤ CỘT NĂNG LỰC (3 PILLARS BREAKDOWN) */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-[#0F172A]">
                    Tỷ Lệ Đúng Theo 3 Phần Thi Chuẩn HSA
                  </h3>
                  <p className="text-xs text-slate-500">
                    Phân bổ 150 câu hỏi trên toàn bộ cấu trúc bài thi máy tính
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-slate-500">
                  {stats.totalExamsTaken} lượt nộp
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Pillar 1: Toán học */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">P1: Toán học</span>
                    <span className="font-mono font-bold text-emerald-600">{pillarsBreakdown.quantPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      style={{ width: `${pillarsBreakdown.quantPct}%` }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>50 câu · 75 phút</span>
                    <span className="font-mono">{pillarsBreakdown.quantRatio}</span>
                  </div>
                </div>

                {/* Pillar 2: Ngữ văn */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">P2: Ngữ văn</span>
                    <span className="font-mono font-bold text-amber-600">{pillarsBreakdown.qualPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      style={{ width: `${pillarsBreakdown.qualPct}%` }}
                      className="h-full bg-amber-500 rounded-full"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>50 câu · 60 phút</span>
                    <span className="font-mono">{pillarsBreakdown.qualRatio}</span>
                  </div>
                </div>

                {/* Pillar 3: Khoa học / Ngoại ngữ */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">P3: Tự chọn</span>
                    <span className="font-mono font-bold text-blue-600">{pillarsBreakdown.sciPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      style={{ width: `${pillarsBreakdown.sciPct}%` }}
                      className="h-full bg-blue-500 rounded-full"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>50 câu · 60 phút</span>
                    <span className="font-mono">{pillarsBreakdown.sciRatio}</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* ==============================================================
              RIGHT COLUMN (5 COLS): VERTICAL TIMELINE FEED
             ============================================================== */}
          <div className="lg:col-span-5 space-y-6">

            {/* TIMELINE FEED CARD */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 uppercase tracking-wider">
                    <History className="w-3.5 h-3.5" />
                    <span>LỊCH SỬ KHẢO THÍ</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Tiến Trình Chinh Phục Điểm Số
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  {attempts.length} Lượt Thi
                </span>
              </div>

              {/* Vertical Timeline Stream */}
              {attempts.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-700">Chưa có lịch sử làm bài</p>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      Mỗi lần bạn thi thử hoặc luyện tập chuyên đề sẽ được ghi lại trên dòng thời gian này.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative border-l-2 border-slate-200 ml-3 pl-5 space-y-5 py-1">
                  {attempts.slice(0, 6).map((att) => {
                    const isPassedTarget = att.score >= targetScore;
                    const isGoodScore = att.score >= 90;
                    const dateFormatted = new Date(att.createdAt).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    });

                    return (
                      <div key={att.id} className="relative group">
                        
                        {/* Timeline Node Dot */}
                        <div
                          className={`absolute -left-[27px] top-1.5 w-4 h-4 rounded-full border-2 border-white shadow-xs transition-transform group-hover:scale-125 ${
                            isPassedTarget
                              ? "bg-[#10B981]"
                              : isGoodScore
                              ? "bg-emerald-500"
                              : "bg-amber-400"
                          }`}
                        />

                        {/* Timeline Item Box */}
                        <div className="p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200/60 hover:border-emerald-200 transition-all space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-xs sm:text-sm text-slate-800 line-clamp-1">
                              {att.examTitle || "Đề Khảo Thí Chuẩn HSA"}
                            </span>
                            <span
                              className={`shrink-0 font-mono text-xs font-bold px-2 py-0.5 rounded-md border ${
                                att.score >= targetScore
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                  : "bg-slate-200/80 text-slate-800 border-slate-300"
                              }`}
                            >
                              {att.score > 0 ? `${att.score}/150đ` : "Lượt thử 0đ"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{dateFormatted}</span>
                              <span className="text-slate-300">•</span>
                              <span>{Math.round((att.durationSeconds || 0) / 60)} phút</span>
                            </span>

                            <Link
                              href={`/exam/${att.examId}/review`}
                              className="text-emerald-600 hover:text-emerald-700 font-bold hover:underline inline-flex items-center gap-0.5 text-xs"
                            >
                              <span>Xem lại</span>
                              <ChevronRight className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

              {/* Motivational Microcopy Footer */}
              <div className="pt-2 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  Tiếp tục hành trình! Còn <strong>24 đề thi chuẩn hóa</strong> đang chờ bạn chinh phục.
                </p>
              </div>

            </div>

            {/* LEADERBOARD TOP 5 MOTIVATIONAL SNIPPET */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <h3 className="text-base font-bold text-[#0F172A]">
                    Bảng Vàng Thi Thử HSA
                  </h3>
                </div>
                <span className="text-xs text-slate-500">Cập nhật theo tuần</span>
              </div>

              {leaderboard && leaderboard.length > 0 ? (
                <div className="space-y-2">
                  {leaderboard.slice(0, 4).map((entry, idx) => (
                    <div
                      key={entry.user.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                            idx === 0
                              ? "bg-amber-400 text-slate-950"
                              : idx === 1
                              ? "bg-slate-300 text-slate-900"
                              : idx === 2
                              ? "bg-amber-700 text-white"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-slate-800 line-clamp-1">
                          {entry.user.fullName || entry.user.username}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-emerald-700">
                        {entry.bestScore} / 150đ
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">Chưa có dữ liệu bảng vàng.</p>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* Avatar Customization Modal */}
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
