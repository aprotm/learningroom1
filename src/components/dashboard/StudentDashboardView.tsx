"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { UserSession, ExamAttempt, SectionScoreSummary } from "@/types/user";
import { ExamSummary } from "@/types/exam";
import { RadarCompetencyChart } from "@/components/dashboard/RadarCompetencyChart";
import { 
  GraduationCap, 
  Trophy, 
  Clock, 
  Target, 
  BookOpen, 
  ChevronRight, 
  Award, 
  BarChart3, 
  RotateCcw, 
  Sparkles, 
  Flame, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Search, 
  Calendar, 
  Layers, 
  ExternalLink,
  ChevronDown,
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

  // Target score default for HSA is 110/150
  const targetScore = 110;
  const progressToTarget = Math.min(100, Math.round((stats.highestScore / targetScore) * 100));

  // Gen-Z Rank Tier System based on highest score
  const tierInfo = useMemo(() => {
    const score = stats.highestScore;
    if (score >= 125) {
      return {
        title: "Thủ Khoa Triển Vọng",
        badge: "👑 Rank SSS",
        chipClass: "bg-amber-400 text-slate-950 border-amber-300 font-black",
        desc: "Nguyện vọng 1 an toàn mọi ngành HOT nhất ĐHQGHN, FTU, Bách Khoa!",
        nextTier: null,
      };
    }
    if (score >= 110) {
      return {
        title: "Siêu Đẳng 110+ HSA",
        badge: "⚡ Rank S",
        chipClass: "bg-purple-500 text-white border-purple-400/50 font-black",
        desc: "Cửa vào rộng mở các trường đại học Top đầu cả nước.",
        nextTier: "125+ (Thủ Khoa Triển Vọng)",
      };
    }
    if (score >= 90) {
      return {
        title: "Cao Thủ Bứt Phá",
        badge: "🔥 Rank A",
        chipClass: "bg-blue-500 text-white border-blue-400/50 font-black",
        desc: "Top 25% thí sinh điểm cao toàn quốc. Tăng tốc thêm 1 nhịp là chạm 110+!",
        nextTier: "110+ (Siêu Đẳng HSA)",
      };
    }
    if (score >= 70) {
      return {
        title: "Chiến Binh Vượt Rào",
        badge: "⚔️ Rank B",
        chipClass: "bg-emerald-500 text-white border-emerald-400/50 font-black",
        desc: "Vững kiến thức nền. Hãy luyện đề chùm ngữ liệu để tăng điểm nhanh!",
        nextTier: "90+ (Cao Thủ Bứt Phá)",
      };
    }
    return {
      title: "Tân Binh Khởi Động",
      badge: "🌱 Rank C",
      chipClass: "bg-slate-700 text-slate-200 border-slate-600 font-bold",
      desc: "Làm quen với cấu trúc 150 câu 195 phút. Hãy luyện Sprint 15p mỗi ngày!",
      nextTier: "70+ (Chiến Binh Vượt Rào)",
    };
  }, [stats.highestScore]);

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

      {/* 1. HERO PROFILE & TARGET GOAL METER */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800/80">
        
        {/* Subtle Grid Dot Pattern */}
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none" 
          style={{ 
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", 
            backgroundSize: "20px 20px" 
          }} 
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          
          {/* User Info */}
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 border border-white/20 flex items-center justify-center text-2xl sm:text-3xl font-black text-white shadow-lg shrink-0">
              {session.fullName.charAt(0).toUpperCase()}
            </div>
            
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {session.fullName}
                </h1>
                <span className={`px-2.5 py-0.5 rounded-full border text-[11px] shadow-2xs flex items-center gap-1 ${tierInfo.chipClass}`}>
                  <span>{tierInfo.badge}</span>
                  <span>•</span>
                  <span>{tierInfo.title}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-[10px] font-bold text-amber-300 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Ôn luyện tích cực
                </span>
              </div>
              
              <p className="text-xs text-slate-300 font-mono">
                @{session.username} • {session.email}
              </p>
              
              <div className="text-xs text-blue-200 flex items-center gap-1.5 pt-0.5">
                <Target className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="truncate">{tierInfo.desc}</span>
              </div>
            </div>
          </div>

          {/* Goal Progress Box */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-[280px] sm:min-w-[320px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" /> Tiến độ mục tiêu điểm
              </span>
              <span className="font-mono font-black text-white text-sm">
                {stats.highestScore} / {targetScore} đ
              </span>
            </div>

            {/* Linear Progress Bar */}
            <div className="space-y-1">
              <div className="w-full h-2.5 rounded-full bg-black/40 overflow-hidden p-0.5">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${progressToTarget}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-300 font-medium">
                <span>0đ</span>
                <span>{progressToTarget}% hoàn thành</span>
                <span>Mục tiêu: {targetScore}đ</span>
              </div>
            </div>

            <div className="pt-1">
              <Link
                href="/exams"
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs text-center transition-all shadow-sm flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 fill-white" />
                <span>Tiếp tục luyện đề ngay &rarr;</span>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* 2. 4 KEY KPI STATS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Total Exams */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Lượt thi hoàn thành</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{stats.totalExamsTaken}</span>
              <span className="text-xs font-semibold text-slate-500">lượt</span>
            </div>
          </div>
        </div>

        {/* Highest Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Điểm cao nhất</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-amber-600">{stats.highestScore}</span>
              <span className="text-xs font-bold text-slate-400">/ 150 đ</span>
            </div>
          </div>
        </div>

        {/* Average Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Điểm trung bình</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-emerald-600">{stats.averageScore}</span>
              <span className="text-xs font-bold text-slate-400">/ 150 đ</span>
            </div>
          </div>
        </div>

        {/* Time Spent */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:border-slate-300 transition-all">
          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Thời gian tích lũy</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-purple-700">{formatDuration(stats.totalDurationSeconds)}</span>
            </div>
          </div>
        </div>

      </div>

      {/* 3. INTERACTIVE NAVIGATION TABS */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-1.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "overview"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Tổng quan & Năng lực</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "history"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Lịch sử làm bài ({attempts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("leaderboard")}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === "leaderboard"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Bảng vàng xếp hạng</span>
        </button>
      </div>

      {/* 4. TAB CONTENTS */}
      
      {/* TAB 1: OVERVIEW & COMPETENCY ANALYSIS */}
      {activeTab === "overview" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          {/* Radar Competency Chart Component */}
          <RadarCompetencyChart attempts={attempts} />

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
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-600 uppercase tracking-wider mb-1">
                  <Trophy className="w-4 h-4 text-amber-500" /> Bảng Vinh Danh Thí Sinh
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Top Điểm Số Cao Nhất Toàn Hệ Thống
                </h3>
              </div>

              {userRank && (
                <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                  Thứ hạng của bạn: <strong className="font-black text-blue-600">#{userRank}</strong>
                </div>
              )}
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-xs text-slate-500 py-12 text-center">Chưa có dữ liệu xếp hạng thí sinh.</p>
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
                      className={`py-3.5 px-4 rounded-2xl transition-all flex items-center justify-between gap-3 ${
                        isMe ? "bg-blue-50/70 border border-blue-200/80" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 shadow-xs ${
                          isTop1 ? "bg-amber-400 text-slate-950 font-black ring-2 ring-amber-300/50" :
                          isTop2 ? "bg-slate-300 text-slate-900 font-black" :
                          isTop3 ? "bg-amber-700 text-white font-black" : "bg-slate-100 text-slate-600 font-bold"
                        }`}>
                          {idx + 1}
                        </span>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-bold text-slate-900">
                              {item.user.fullName}
                            </span>
                            {isMe && (
                              <span className="px-1.5 py-0.2 rounded bg-blue-600 text-white text-[9px] font-black uppercase">
                                Bạn
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono">
                            @{item.user.username} • {item.totalAttempts} lượt làm đề
                          </span>
                        </div>
                      </div>

                      <div className="text-right font-mono font-black text-sm sm:text-base text-blue-600">
                        {item.bestScore} <span className="text-xs font-normal text-slate-400">/ 150 đ</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
