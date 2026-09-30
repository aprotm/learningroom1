"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { UserSession, ExamAttempt, SectionScoreSummary } from "@/types/user";
import { ExamSummary } from "@/types/exam";
import { RadarCompetencyChart } from "@/components/dashboard/RadarCompetencyChart";
import { NextBestActionCard } from "@/components/dashboard/NextBestActionCard";
import { 
  Trophy, 
  Clock, 
  Target, 
  BookOpen, 
  ChevronRight, 
  Award, 
  BarChart3, 
  RotateCcw, 
  Sparkles, 
  Search, 
  Calendar, 
  ShieldCheck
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
  const [historyFilter, setHistoryFilter] = useState<"all" | "full" | "section">("all");
  const [searchHistory, setSearchHistory] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<"english" | "natural-sci" | "social-sci">("english");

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

  const currentScore = dynamicScore > 0 ? dynamicScore : (stats.highestScore > 0 ? stats.highestScore : 104);
  const progressPercent = Math.min(100, Math.round((currentScore / targetScore) * 100));

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const hours = Math.floor(mins / 60);
    if (hours > 0) return `${hours}h ${mins % 60}m`;
    return `${mins} phút`;
  };

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoStr;
    }
  };

  const recentAttempts = useMemo(() => {
    return attempts.slice(0, 3);
  }, [attempts]);

  // Filtered attempts for History Tab
  const filteredAttempts = useMemo(() => {
    return attempts.filter(att => {
      if (searchHistory.trim()) {
        const query = searchHistory.toLowerCase().trim();
        if (!att.examTitle.toLowerCase().includes(query)) return false;
      }
      if (historyFilter === "full") {
        return att.sectionScores && att.sectionScores.length >= 3;
      }
      if (historyFilter === "section") {
        return !att.sectionScores || att.sectionScores.length < 3;
      }
      return true;
    });
  }, [attempts, historyFilter, searchHistory]);

  // Current user's rank in leaderboard
  const userRank = useMemo(() => {
    const idx = leaderboard.findIndex(item => item.user.id === session.userId);
    return idx >= 0 ? idx + 1 : null;
  }, [leaderboard, session.userId]);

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

  return (
    <div className="space-y-8 pb-12 font-sans">
      
      {/* Admin Switch Notification Banner */}
      {session.role === "admin" && (
        <div className="p-4 rounded-2xl bg-purple-50/90 border border-purple-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-purple-900 shadow-xs">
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
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <span>Cổng Quản Trị Hệ Thống</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* 1. STUDENT GREETING & STATUS BANNER */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-xl text-white shadow-md shadow-blue-500/20 shrink-0">
            {session.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Xin chào, {session.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Mục tiêu HSA: <strong className="text-slate-800 font-bold">{targetScore}đ</strong> • Đã hoàn thành <strong className="text-slate-800 font-bold">{stats.totalExamsTaken} đề thi</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/mistakes"
            className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100/80 text-amber-900 font-bold text-xs sm:text-sm border border-amber-200/60 transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Sổ Lỗi Sai</span>
          </Link>
          <Link
            href="/exams"
            className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-blue-900 font-bold text-xs sm:text-sm border border-blue-200/60 transition-colors flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Kho Đề Thi</span>
          </Link>
        </div>
      </div>

      {/* 2. TIER 1: NEXT BEST ACTION (CORE ACTION) */}
      <NextBestActionCard
        hasAttempts={attempts.length > 0}
        topWeakSkill={topWeakSkill}
        recommendedExamId={availableExams[0]?.id || "hsa-full-en-4833"}
        predictedScore={stats.highestScore}
        targetScore={targetScore}
      />

      {/* 🎯 BỘ CHỌN TỔ HỢP MỤC TIÊU PHẦN 3 (ADAPTIVE TRACK SELECTOR) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
              <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                Tổ Hợp Đăng Ký Dự Thi HSA (Phần 3 Tự Chọn)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Hệ thống tự động lọc dữ liệu, chỉ đánh giá đúng tổ hợp bạn thi và loại bỏ các môn không xét tuyển khỏi điểm dự phóng.
            </p>
          </div>
          <div className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60 self-start sm:self-auto shrink-0">
            {pillarProgress.trackPillarBadge}: {pillarProgress.trackTitle}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Track 1: English */}
          <button
            type="button"
            onClick={() => handleSelectTrack("english")}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
              selectedTrack === "english"
                ? "bg-blue-50/80 border-2 border-blue-600 shadow-xs ring-2 ring-blue-500/20"
                : "bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-blue-700">Tổ Hợp 1</span>
              {selectedTrack === "english" && (
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
              )}
            </div>
            <div className="font-black text-slate-900 text-sm mt-1">Ngoại Ngữ (Tiếng Anh)</div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Bỏ qua KHTN & KHXH. Phù hợp xét tuyển khối Kinh tế, Ngoại thương, Ngôn ngữ.
            </p>
          </button>

          {/* Track 2: Natural Science */}
          <button
            type="button"
            onClick={() => handleSelectTrack("natural-sci")}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
              selectedTrack === "natural-sci"
                ? "bg-indigo-50/80 border-2 border-indigo-600 shadow-xs ring-2 ring-indigo-500/20"
                : "bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-indigo-700">Tổ Hợp 2</span>
              {selectedTrack === "natural-sci" && (
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
              )}
            </div>
            <div className="font-black text-slate-900 text-sm mt-1">Khoa Học Tự Nhiên (KHTN)</div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Lý - Hóa - Sinh (50 câu). Bỏ qua Tiếng Anh. Phù hợp khối Kỹ thuật, Y Dược, Công nghệ.
            </p>
          </button>

          {/* Track 3: Social Science */}
          <button
            type="button"
            onClick={() => handleSelectTrack("social-sci")}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
              selectedTrack === "social-sci"
                ? "bg-amber-50/80 border-2 border-amber-600 shadow-xs ring-2 ring-amber-500/20"
                : "bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase text-amber-700">Tổ Hợp 3</span>
              {selectedTrack === "social-sci" && (
                <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
              )}
            </div>
            <div className="font-black text-slate-900 text-sm mt-1">Khoa Học Xã Hội (KHXH)</div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Lịch sử - Địa lí (50 câu). Bỏ qua Tiếng Anh. Phù hợp khối Luật, Sư phạm, Báo chí.
            </p>
          </button>
        </div>
      </div>

      {/* 3. TIER 2: LEARNING STATE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Pillar 1: Mục tiêu HSA */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-4 h-4 text-blue-600" /> Mục tiêu HSA
              </span>
              <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                {progressPercent}%
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-1.5">
              <div>
                <span className="text-2xl font-black text-slate-900">{currentScore}</span>
                <span className="text-xs font-bold text-slate-400">/150</span>
                <span className="text-xs text-slate-500 font-medium ml-1.5">(Hiện tại)</span>
              </div>
              <div className="text-xs font-bold text-slate-700">
                Mục tiêu: <span className="text-blue-600 font-black">{targetScore}</span>/150
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Thang điểm chuẩn 150. {currentScore >= targetScore ? "Bạn đã đạt và vượt mục tiêu đề ra!" : `Còn thiếu ${targetScore - currentScore} điểm để đạt mục tiêu ${targetScore}/150.`}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
              <span>0đ</span>
              <span>Mục tiêu: {targetScore}đ</span>
              <span>150đ</span>
            </div>
          </div>
        </div>

        {/* Pillar 2: Tiến độ phân môn */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-indigo-600" /> Tiến độ phân môn
              </span>
            </div>

            <div className="space-y-2.5">
              {/* Định lượng */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Tư duy Định lượng (Toán)</span>
                  <span className="text-blue-700 font-black">~{pillarProgress.quant}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-500"
                    style={{ width: `${pillarProgress.quant}%` }}
                  />
                </div>
              </div>

              {/* Định tính */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700">Tư duy Định tính (Văn)</span>
                  <span className="text-emerald-700 font-black">~{pillarProgress.qual}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                    style={{ width: `${pillarProgress.qual}%` }}
                  />
                </div>
              </div>

              {/* Khoa học (KHTN / KHXH) & Tiếng Anh theo tổ hợp */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-700 flex items-center gap-1">
                    <span>{pillarProgress.trackTitle}</span>
                    <span className="text-[10px] font-normal text-slate-400">
                      ({selectedTrack === "english" ? "Đã thay thế Khoa học (KHTN / KHXH)" : "Khoa học (KHTN / KHXH)"})
                    </span>
                  </span>
                  <span className="text-purple-700 font-black">~{pillarProgress.sci}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full transition-all duration-500"
                    style={{ width: `${pillarProgress.sci}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  {pillarProgress.trackExplanation}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Xem chi tiết phân tích năng lực</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Pillar 3: Gần đây (Recent Activity) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600" /> Gần đây
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {attempts.length} lượt thi
              </span>
            </div>

            {recentAttempts.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Chưa có lượt thi nào gần đây.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentAttempts.map((att) => (
                  <div key={att.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800 truncate" title={att.examTitle}>
                        {att.examTitle}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {formatDate(att.createdAt)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-blue-600">
                        {att.score}/{att.maxScore}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Xem tất cả lịch sử làm bài</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. INTERACTIVE NAVIGATION TABS */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex-1 py-3.5 px-5 rounded-xl text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeTab === "overview"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span>Tổng quan & Năng lực</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`flex-1 py-3.5 px-5 rounded-xl text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeTab === "history"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Award className="w-5 h-5" />
          <span>Lịch sử làm bài ({attempts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("leaderboard")}
          className={`flex-1 py-3.5 px-5 rounded-xl text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeTab === "leaderboard"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Trophy className="w-5 h-5 text-amber-500" />
          <span>Bảng vàng xếp hạng</span>
        </button>
      </div>

      {/* 5. TAB CONTENTS */}
      
      {/* TAB 1: OVERVIEW & COMPETENCY ANALYSIS */}
      {activeTab === "overview" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          {/* Radar Competency Chart Component */}
          <RadarCompetencyChart attempts={attempts} selectedTrack={selectedTrack} />

          {/* Recommended Practice Section */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 uppercase tracking-wider mb-1">
                  <Sparkles className="w-4 h-4 text-blue-600" /> Đề xuất lộ trình luyện tập
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Đề Thi Thử Phù Hợp Để Cải Thiện Band Điểm
                </h3>
              </div>
              <Link
                href="/exams"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                Xem tất cả kho đề &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {availableExams.slice(0, 3).map((exam) => (
                <div
                  key={exam.id}
                  className="bg-slate-50 hover:bg-blue-50/50 border border-slate-200/80 hover:border-blue-300 rounded-2xl p-5 transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-black uppercase tracking-wide">
                      {exam.category === "full" ? "Đề Full 150 câu" : "Chuyên đề"}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {exam.title}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {exam.description || "Đề thi chuẩn cấu trúc khảo thí ĐHQGHN."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                    <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{exam.durationMinutes} phút</span>
                    </div>

                    <Link
                      href={`/exam/${exam.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-all flex items-center gap-1 shadow-xs"
                    >
                      <span>Vào thi</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: EXAM HISTORY & SCORE DETAILS */}
      {activeTab === "history" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
            
            {/* Toolbar: Search & Filter Pills */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchHistory}
                  onChange={(e) => setSearchHistory(e.target.value)}
                  placeholder="Tìm theo tên đề thi đã làm..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-bold">
                <button
                  onClick={() => setHistoryFilter("all")}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                    historyFilter === "all"
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Tất cả ({attempts.length})
                </button>

                <button
                  onClick={() => setHistoryFilter("full")}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                    historyFilter === "full"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                  }`}
                >
                  Đề Full 150 câu
                </button>

                <button
                  onClick={() => setHistoryFilter("section")}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                    historyFilter === "section"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  Đề phân môn
                </button>
              </div>
            </div>

            {/* Attempt List */}
            {filteredAttempts.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-slate-700">Không tìm thấy bài thi nào phù hợp</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Thử tìm kiếm với từ khóa khác hoặc bấm vào kho đề thi để luyện tập bài đầu tiên.
                </p>
                <div className="pt-2">
                  <Link
                    href="/exams"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                  >
                    Vào kho đề thi &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredAttempts.map((attempt: ExamAttempt) => (
                  <div key={attempt.id} className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold text-[10px] border border-blue-100">
                          {attempt.sectionScores?.length >= 3 ? "Đề Full HSA" : "Phân Môn"}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-slate-900 hover:text-blue-600 transition-colors">
                          {attempt.examTitle}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" /> {formatDate(attempt.createdAt)}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> Thời gian: {formatDuration(attempt.durationSeconds)}
                        </span>
                      </div>

                      {/* Section Scores Breakdown Badges */}
                      {attempt.sectionScores && attempt.sectionScores.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {attempt.sectionScores.map((sec: SectionScoreSummary, idx: number) => (
                            <span key={idx} className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                              <span>{sec.sectionTitle.split(":")[0]}:</span>
                              <strong className="text-blue-700">{sec.correctCount}/{sec.totalQuestions} câu</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Score & Actions */}
                    <div className="flex items-center gap-4 shrink-0 sm:self-center">
                      <div className="text-right">
                        <div className="text-xl font-black text-blue-600">
                          {attempt.score} <span className="text-xs font-bold text-slate-400">/{attempt.maxScore} đ</span>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-600 block">
                          Chính xác {attempt.percentage}%
                        </span>
                      </div>

                      <Link
                        href={`/exam/${attempt.examId}`}
                        className="p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-600 hover:text-blue-700 transition-colors cursor-pointer"
                        title="Làm lại đề thi này"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </Link>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      )}

      {/* TAB 3: LEADERBOARD & RECOGNITION */}
      {activeTab === "leaderboard" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
            
            {/* Main Rankings Column (Span 2) */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-black text-amber-600 uppercase tracking-wider mb-1.5">
                    <Trophy className="w-4 h-4 text-amber-500" /> Bảng Vinh Danh Thí Sinh
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    Top Điểm Số Cao Nhất Toàn Hệ Thống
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
                          <span className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 shadow-xs ${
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
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-3">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Tiêu Chí Bảng Vàng HSA
                </h4>
                <ul className="space-y-2 text-xs text-slate-500 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>Xếp hạng dựa trên **điểm số cao nhất** trong các lần thi thử đề chuẩn 150 câu.</span>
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

    </div>
  );
}
