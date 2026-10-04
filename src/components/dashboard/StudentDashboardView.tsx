"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { UserSession, ExamAttempt } from "@/types/user";
import { ExamSummary } from "@/types/exam";
import { StudentTelemetryBanner } from "@/components/dashboard/StudentTelemetryBanner";
import { NextBestActionCard } from "@/components/dashboard/NextBestActionCard";
import { ScoreTuningConsole } from "@/components/dashboard/ScoreTuningConsole";
import { ThreePillarsBreakdown } from "@/components/dashboard/ThreePillarsBreakdown";
import { CompetencyRadarMatrix } from "@/components/dashboard/CompetencyRadarMatrix";
import { BayesianKnowledgeDag } from "@/components/dashboard/BayesianKnowledgeDag";
import { ExamHistoryTable } from "@/components/dashboard/ExamHistoryTable";
import { AvatarSelectorModal } from "@/components/user/AvatarSelectorModal";
import { 
  Trophy, 
  Target, 
  ChevronRight, 
  Award, 
  BarChart3, 
  ShieldCheck,
  History
} from "lucide-react";

interface StudentDashboardViewProps {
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

export function StudentDashboardView({
  session,
  stats,
  attempts,
  leaderboard,
  availableExams
}: StudentDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "leaderboard">("overview");
  const [selectedTrack, setSelectedTrack] = useState<"english" | "natural-sci" | "social-sci">("english");
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState(session.avatarUrl);

  // Sync avatar if session updates
  useEffect(() => {
    setCurrentAvatarUrl(session.avatarUrl);
  }, [session.avatarUrl]);

  // Load and save target track choice
  useEffect(() => {
    try {
      const saved = localStorage.getItem("hsa_target_track");
      if (saved === "english" || saved === "natural-sci" || saved === "social-sci") {
        setSelectedTrack(saved as "english" | "natural-sci" | "social-sci");
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSelectTrack = (track: "english" | "natural-sci" | "social-sci") => {
    setSelectedTrack(track);
    try {
      localStorage.setItem("hsa_target_track", track);
    } catch {
      // ignore
    }
  };

  // 3 Pillars Progress Calculation with Adaptive Track Filtering
  const pillarProgress = useMemo(() => {
    let quant = { correct: 0, total: 0 };
    let qual = { correct: 0, total: 0 };
    let eng = { correct: 0, total: 0 };
    let natSci = { correct: 0, total: 0 };
    let socSci = { correct: 0, total: 0 };

    attempts.forEach(att => {
      att.sectionScores?.forEach(sec => {
        const title = sec.sectionTitle.toLowerCase();
        if (title.includes("toán") || title.includes("định lượng")) {
          quant.correct += sec.correctCount;
          quant.total += sec.totalQuestions;
        } else if (title.includes("văn") || title.includes("định tính")) {
          qual.correct += sec.correctCount;
          qual.total += sec.totalQuestions;
        } else if (title.includes("anh") || title.includes("english")) {
          eng.correct += sec.correctCount;
          eng.total += sec.totalQuestions;
        } else if (title.includes("lý") || title.includes("hóa") || title.includes("sinh") || title.includes("tự nhiên")) {
          natSci.correct += sec.correctCount;
          natSci.total += sec.totalQuestions;
        } else if (title.includes("sử") || title.includes("địa") || title.includes("xã hội")) {
          socSci.correct += sec.correctCount;
          socSci.total += sec.totalQuestions;
        } else {
          natSci.correct += sec.correctCount;
          natSci.total += sec.totalQuestions;
        }
      });
    });

    const quantAcc = quant.total > 0 ? Math.round((quant.correct / quant.total) * 100) : 74;
    const qualAcc = qual.total > 0 ? Math.round((qual.correct / qual.total) * 100) : 68;
    const engAcc = eng.total > 0 ? Math.round((eng.correct / eng.total) * 100) : 70;
    const natSciAcc = natSci.total > 0 ? Math.round((natSci.correct / natSci.total) * 100) : 66;
    const socSciAcc = socSci.total > 0 ? Math.round((socSci.correct / socSci.total) * 100) : 62;

    let activeTrackAcc = engAcc;
    let trackTitle = "Ngoại ngữ (Tiếng Anh)";
    let trackPillarBadge = "Tổ Hợp 1";
    let trackExplanation = "Đã chọn Tiếng Anh (Tự động bỏ qua Khoa học KHTN & KHXH theo nguyện vọng xét tuyển).";

    if (selectedTrack === "natural-sci") {
      activeTrackAcc = natSciAcc;
      trackTitle = "Khoa học Tự nhiên (Lý - Hóa - Sinh)";
      trackPillarBadge = "Tổ Hợp 2";
      trackExplanation = "Đã chọn KHTN (Tự động bỏ qua Tiếng Anh & KHXH theo nguyện vọng xét tuyển).";
    } else if (selectedTrack === "social-sci") {
      activeTrackAcc = socSciAcc;
      trackTitle = "Khoa học Xã hội (Sử - Địa)";
      trackPillarBadge = "Tổ Hợp 3";
      trackExplanation = "Đã chọn KHXH (Tự động bỏ qua Tiếng Anh & KHTN theo nguyện vọng xét tuyển).";
    }

    return {
      quant: quantAcc,
      qual: qualAcc,
      sci: activeTrackAcc,
      trackTitle,
      trackPillarBadge,
      trackExplanation,
      trackAccuracy: activeTrackAcc,
      eng: engAcc,
      natSci: natSciAcc,
      socSci: socSciAcc,
    };
  }, [attempts, selectedTrack]);

  // Target score default for HSA is 110/150
  const targetScore = 110;

  // Dynamic score based on chosen track attempts
  const dynamicScore = useMemo(() => {
    const validAttempts = attempts.filter(att => {
      const t = att.examTitle.toLowerCase();
      if (selectedTrack === "english") {
        return !t.includes("khtn") && !t.includes("khxh") && !t.includes("sinh học, lịch sử");
      } else if (selectedTrack === "natural-sci") {
        return !t.includes("tiếng anh") && !t.includes("english") && !t.includes("khxh");
      } else {
        return !t.includes("tiếng anh") && !t.includes("english") && !t.includes("khtn");
      }
    });

    if (validAttempts.length > 0) {
      return Math.max(...validAttempts.map(a => a.score));
    }

    const qScore = Math.round((pillarProgress.quant / 100) * 50);
    const lScore = Math.round((pillarProgress.qual / 100) * 50);
    const tScore = Math.round((pillarProgress.trackAccuracy / 100) * 50);
    return Math.min(150, qScore + lScore + tScore);
  }, [attempts, selectedTrack, pillarProgress]);

  const currentScore = dynamicScore > 0 ? dynamicScore : (stats.highestScore > 0 ? stats.highestScore : 96.5);

  // Derive top weak skill from user attempts for Next Best Action
  const topWeakSkill = useMemo(() => {
    if (!attempts || attempts.length === 0) return null;
    const recent = attempts[0];
    if (recent?.sectionScores && recent.sectionScores.length > 0) {
      const sorted = [...recent.sectionScores].sort(
        (a, b) => (a.score / Math.max(1, a.totalQuestions)) - (b.score / Math.max(1, b.totalQuestions))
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
          reason: `Bài thi gần nhất: phần "${weakest.sectionTitle}" có tỷ lệ đúng thấp nhất (${weakest.correctCount}/${weakest.totalQuestions} câu). Hệ thống khuyến nghị bồi đắp chuyên đề này trước.`,
          expectedHsaGain: Math.max(4, Math.round(wrongCount * 0.7)),
        };
      }
    }

    return {
      id: "QUANT_OXYZ_DISTANCE_ANGLE",
      name: "Khoảng cách và Góc trong không gian (Oxyz)",
      wrongCount: 4,
      totalEncountered: 6,
      reason: "Dựa trên bài thi gần nhất, bạn đang sai nhiều ở các câu hỏi hình học không gian Oxyz.",
      expectedHsaGain: 6,
    };
  }, [attempts]);

  // Current user's rank in leaderboard
  const userRank = useMemo(() => {
    const idx = leaderboard.findIndex(item => item.user.id === session.userId);
    return idx >= 0 ? idx + 1 : null;
  }, [leaderboard, session.userId]);

  const activeSession = useMemo(() => ({
    ...session,
    avatarUrl: currentAvatarUrl,
  }), [session, currentAvatarUrl]);

  const scrollToCompetencyMatrix = () => {
    const el = document.getElementById("competency-matrix-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      setActiveTab("overview");
      setTimeout(() => {
        const target = document.getElementById("competency-matrix-section");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  return (
    <div className="space-y-7 pb-12 font-sans">
      
      {/* Admin Switch Notification Banner */}
      {session.role === "admin" && (
        <div className="p-4 rounded-2xl bg-purple-50/90 border border-purple-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-purple-900 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-purple-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-purple-700 tracking-wider">Chế độ xem Thí sinh</span>
                <span className="px-2 py-0.5 rounded-md bg-purple-200/80 text-purple-800 text-[10px] font-extrabold uppercase">Admin Preview</span>
              </div>
              <p className="text-xs text-purple-800/90 font-medium">
                Bạn đang trải nghiệm giao diện Học sinh với tư cách Quản Trị Viên để kiểm tra lộ trình ôn tập và phân tích năng lực.
              </p>
            </div>
          </div>
          <Link
            href="/admin/exams"
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-2xs shrink-0 cursor-pointer"
          >
            <span>Cổng Quản Trị Hệ Thống</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* SECTION 1: CANDIDATE PROFILE & TELEMETRY BANNER */}
      <StudentTelemetryBanner
        session={activeSession}
        targetScore={targetScore}
        dynamicScore={currentScore}
        totalExamsTaken={stats.totalExamsTaken}
        onOpenAvatarModal={() => setIsAvatarModalOpen(true)}
      />

      {/* TIER 2: LEARNING STATE OVERVIEW */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
              Mục tiêu HSA: <span className="text-blue-600 font-bold">{currentScore.toFixed(1)}</span> / {targetScore} (Thang điểm 150)
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <span>Trạng thái: Gần đây đã hoàn thành {attempts.length} lượt thi</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100">
            <span className="text-xs font-black uppercase text-blue-700">Trụ Cột 1</span>
            <div className="font-bold text-slate-900 text-sm mt-1">Tư duy Định lượng (Toán)</div>
            <div className="text-xs text-blue-700 font-black mt-1">~{pillarProgress.quant}%</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100">
            <span className="text-xs font-black uppercase text-emerald-700">Trụ Cột 2</span>
            <div className="font-bold text-slate-900 text-sm mt-1">Tư duy Định tính (Văn)</div>
            <div className="text-xs text-emerald-700 font-black mt-1">~{pillarProgress.qual}%</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-purple-50/50 border border-purple-100">
            <span className="text-xs font-black uppercase text-purple-700">Trụ Cột 3</span>
            <div className="font-bold text-slate-900 text-sm mt-1">Khoa học (KHTN / KHXH)</div>
            <div className="text-xs text-purple-700 font-black mt-1">~{pillarProgress.sci}%</div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-500 font-medium">
            Dữ liệu tự động cập nhật sau mỗi lượt thi gần đây.
          </span>
          <button
            type="button"
            onClick={scrollToCompetencyMatrix}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
          >
            <span>Xem chi tiết phân tích năng lực</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MODERN TAB NAVIGATION CONTROL */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "overview"
              ? "bg-slate-900 text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Tổng quan &amp; Năng lực</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "history"
              ? "bg-slate-900 text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <History className="w-4 h-4" />
          <span>Lịch sử làm bài ({attempts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("leaderboard")}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "leaderboard"
              ? "bg-slate-900 text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Bảng vàng xếp hạng</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & COMPETENCIES */}
      {activeTab === "overview" && (
        <div className="space-y-7 animate-in fade-in duration-200">
          
          {/* SECTION 2: NEXT BEST ACTION (TIER 1 CORE ACTION) */}
          <NextBestActionCard
            hasAttempts={attempts.length > 0}
            topWeakSkill={topWeakSkill}
            recommendedExamId={availableExams[0]?.id || "hsa-full-en-4833"}
            predictedScore={stats.highestScore}
            targetScore={targetScore}
          />

          {/* SECTION 3: ADMISSIONS & ASPIRATIONS & SCORE TUNING CONSOLE */}
          <ScoreTuningConsole dynamicScore={currentScore} />

          {/* SECTION 4: 3 CORE PILLARS SCORE BREAKDOWN */}
          <ThreePillarsBreakdown
            pillarProgress={pillarProgress}
            selectedTrack={selectedTrack}
            onSelectTrack={handleSelectTrack}
            onViewCompetencyModal={scrollToCompetencyMatrix}
          />

          {/* SECTION 5: 15-DIMENSION COMPETENCY RADAR & BAYESIAN KNOWLEDGE DAG */}
          <div id="competency-matrix-section" className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            <div className="lg:col-span-7 flex flex-col">
              <CompetencyRadarMatrix dynamicScore={currentScore} />
            </div>
            <div className="lg:col-span-5 flex flex-col">
              <BayesianKnowledgeDag dynamicScore={currentScore} />
            </div>
          </div>

          {/* SECTION 6: RECENT EXAMS PREVIEW */}
          <ExamHistoryTable attempts={attempts} />

        </div>
      )}

      {/* TAB 2: FULL EXAM HISTORY */}
      {activeTab === "history" && (
        <div className="animate-in fade-in duration-200">
          <ExamHistoryTable attempts={attempts} />
        </div>
      )}

      {/* TAB 3: LEADERBOARD & RECOGNITION */}
      {activeTab === "leaderboard" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
            
            {/* Main Rankings Column (Span 2) */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 sm:p-8 space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-black text-amber-600 uppercase tracking-wider mb-1.5">
                    <Trophy className="w-4 h-4 text-amber-500" /> Bảng Vinh Danh Thí Sinh
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    Top Điểm Thi Xuất Sắc Nhất Toàn Hệ Thống
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bảng xếp hạng năng lực khảo thí chuẩn cấu trúc ĐGNL ĐHQGHN
                  </p>
                </div>

                {userRank && (
                  <div className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <span>Thứ hạng của bạn:</span>
                    <strong className="font-black text-blue-600 text-base">#{userRank}</strong>
                  </div>
                )}
              </div>

              {leaderboard.length === 0 ? (
                <p className="text-sm text-slate-500 py-16 text-center">Chưa có dữ liệu xếp hạng thí sinh.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {leaderboard.map((item, idx) => {
                    const isTop1 = idx === 0;
                    const isTop2 = idx === 1;
                    const isTop3 = idx === 2;
                    const isMe = item.user.id === session.userId;

                    return (
                      <div 
                        key={item.user.id} 
                        className={`py-4 px-5 rounded-2xl transition-all flex items-center justify-between gap-4 my-1.5 ${
                          isMe ? "bg-blue-50/80 border border-blue-200" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-2xs ${
                            isTop1 ? "bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 font-black ring-2 ring-amber-300/60 shadow-amber-500/20" :
                            isTop2 ? "bg-gradient-to-tr from-slate-200 to-slate-100 text-slate-800 font-black ring-1 ring-slate-300" :
                            isTop3 ? "bg-gradient-to-tr from-amber-700 to-amber-600 text-white font-black" : "bg-slate-100 text-slate-600 font-bold"
                          }`}>
                            {idx + 1}
                          </span>

                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-sm sm:text-base font-bold text-slate-900">
                                {item.user.fullName}
                              </span>
                              {isMe && (
                                <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-black uppercase">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 font-mono">
                              @{item.user.username} • {item.totalAttempts} lượt làm đề
                            </div>
                          </div>
                        </div>

                        <div className="text-right font-mono">
                          <div className="text-lg sm:text-xl font-black text-blue-600">
                            {item.bestScore} <span className="text-xs font-semibold text-slate-400">/ 150 đ</span>
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-600 block">
                            Tỷ lệ: {Math.round((item.bestScore / 150) * 100)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

            {/* Sidebar Column (Span 1) */}
            <div className="space-y-6">
              {/* User Standing Card */}
              <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-950 text-white rounded-3xl p-6 sm:p-7 shadow-lg border border-blue-800/60 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-blue-300 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-blue-400" /> Hồ Sơ Thứ Hạng
                  </span>
                  {userRank && (
                    <span className="px-2.5 py-1 rounded-full bg-blue-500/30 text-blue-200 text-xs font-black border border-blue-400/40">
                      Top #{userRank}
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="text-lg font-black">{session.fullName}</h4>
                  <p className="text-xs text-blue-200/80 font-mono mt-0.5">@{session.username}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                  <div className="bg-white/10 rounded-2xl p-3">
                    <span className="text-[11px] text-blue-200 block">Điểm tốt nhất</span>
                    <strong className="text-xl font-black text-white">{stats.highestScore}</strong>
                    <span className="text-[10px] text-blue-300 block">/150 điểm</span>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-3">
                    <span className="text-[11px] text-blue-200 block">Số đề đã thi</span>
                    <strong className="text-xl font-black text-white">{stats.totalExamsTaken}</strong>
                    <span className="text-[10px] text-blue-300 block">lượt hoàn thành</span>
                  </div>
                </div>

                <Link
                  href="/exams"
                  className="w-full py-3 px-4 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/30 cursor-pointer"
                >
                  <Trophy className="w-4 h-4" />
                  <span>Thi thử để nâng band điểm &rarr;</span>
                </Link>
              </div>

              {/* Benchmark Rules Card */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 space-y-3">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Tiêu Chí Bảng Vàng HSA
                </h4>
                <ul className="space-y-2 text-xs text-slate-500 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>Xếp hạng dựa trên kết quả tốt nhất trong các lần thi thử đề chuẩn 150 câu.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>Nếu bằng điểm, thí sinh hoàn thành đề trong thời gian ngắn hơn sẽ được ưu tiên xếp trên.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>Dữ liệu bảng vàng được đồng bộ tự động ngay sau khi thí sinh nộp bài thi.</span>
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Avatar Selector Modal */}
      <AvatarSelectorModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatarUrl={currentAvatarUrl}
        userFullName={session.fullName}
        onAvatarUpdated={(newUrl) => setCurrentAvatarUrl(newUrl)}
      />

    </div>
  );
}
