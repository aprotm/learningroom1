import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAllExams } from "@/lib/examService";
import { logout } from "@/actions/auth";
import { ExamAttempt, SectionScoreSummary } from "@/types/user";
import Link from "next/link";
import { RadarCompetencyChart } from "@/components/dashboard/RadarCompetencyChart";
import { 
  GraduationCap, 
  Trophy, 
  Clock, 
  Target, 
  BookOpen, 
  ChevronRight, 
  LogOut, 
  Award, 
  BarChart3, 
  RotateCcw,
  Sparkles,
  ShieldCheck,
  BookMarked,
  Flame
} from "lucide-react";


export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/login?from=/dashboard");
  }

  // If Admin visits dashboard, redirect to Admin panel
  if (session.role === "admin") {
    redirect("/admin/exams");
  }

  const [stats, attempts, leaderboard, availableExams] = await Promise.all([
    db.attempts.getUserStats(session.userId),
    db.attempts.getByUserId(session.userId),
    db.attempts.getLeaderboard(5),
    getAllExams(),
  ]);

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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-base font-black text-slate-900 tracking-tight block leading-tight">HSA Master</span>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Cổng Thí Sinh</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/exams"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-blue-600" /> Ngân Hàng Đề Thi
            </Link>

            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-xs font-bold text-slate-600 transition-colors cursor-pointer"
                title="Đăng xuất khỏi hệ thống"
              >
                <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        
        {/* User Hero Banner */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-2xl sm:text-3xl font-black text-white shadow-inner">
                {session.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">{session.fullName}</h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/40 border border-white/20 text-[10px] font-extrabold uppercase tracking-wider">
                    Thí Sinh
                  </span>
                </div>
                <p className="text-xs text-blue-100 font-mono">@{session.username} • {session.email}</p>
                <p className="text-xs text-blue-200 mt-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Chúc bạn ôn luyện hiệu quả và đạt điểm tối đa trong kỳ thi HSA 2026!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 flex-wrap">
              <Link
                href="/mistakes"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-xs shadow-md transition-all hover:scale-105 cursor-pointer"
              >
                <BookMarked className="w-4 h-4" /> Sổ Lỗi Sai Của Bạn
              </Link>

              <Link
                href="/exams"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-blue-50 text-blue-800 font-extrabold text-xs shadow-md transition-all hover:scale-105 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" /> Làm bài thi mới &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* 4 KPI Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Bài thi đã làm</span>
              <span className="text-2xl font-black text-slate-900">{stats.totalExamsTaken}</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Điểm cao nhất</span>
              <span className="text-2xl font-black text-amber-600">{stats.highestScore} <span className="text-xs font-bold text-slate-400">/ 150</span></span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Điểm trung bình</span>
              <span className="text-2xl font-black text-emerald-600">{stats.averageScore} <span className="text-xs font-bold text-slate-400">/ 150</span></span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Tổng thời gian thi</span>
              <span className="text-2xl font-black text-purple-700">{formatDuration(stats.totalDurationSeconds)}</span>
            </div>
          </div>
        </div>

        {/* 5-Axis Competency Radar Chart (Điểm mạnh / Điểm yếu) */}
        <RadarCompetencyChart attempts={attempts} />

        {/* 2-Column Section: Exam History & Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          
          {/* CỘT TRÁI: LỊCH SỬ LÀM BÀI (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <h2 className="text-base font-extrabold text-slate-900">Lịch Sử Thi & Bảng Điểm</h2>
                </div>
                <span className="text-xs font-bold text-slate-500">{attempts.length} lần thi</span>
              </div>

              {attempts.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                    <BookOpen className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">Chưa có lượt thi nào</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Bạn chưa hoàn thành bài thi nào. Hãy bắt đầu luyện tập một đề thi chuẩn HSA ngay!
                  </p>
                  <Link
                    href="/exams"
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                  >
                    Khám phá kho đề thi &rarr;
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {attempts.map((attempt: ExamAttempt) => (
                    <div key={attempt.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="text-sm font-extrabold text-slate-900 hover:text-blue-600 transition-colors">
                          {attempt.examTitle}
                        </h4>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> {formatDate(attempt.createdAt)}
                          </span>
                          <span>•</span>
                          <span>Thời gian: {formatDuration(attempt.durationSeconds)}</span>
                        </div>

                        {/* Section Scores Pill Breakdown */}
                        {attempt.sectionScores && attempt.sectionScores.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {attempt.sectionScores.map((sec: SectionScoreSummary, idx: number) => (
                              <span key={idx} className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                                {sec.sectionTitle.split(":")[0]}: <strong className="text-blue-700">{sec.correctCount}/{sec.totalQuestions} câu</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-4 shrink-0 sm:self-center">
                        <div className="text-right">
                          <div className="text-lg font-black text-blue-600">
                            {attempt.score} <span className="text-xs font-bold text-slate-400">/{attempt.maxScore}</span>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-600">
                            Đúng {attempt.percentage}%
                          </span>
                        </div>

                        <Link
                          href={`/exam/${attempt.examId}`}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-600 transition-colors"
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

          {/* CỘT PHẢI: BẢNG XẾP HẠNG & ĐỀ THI ĐỀ XUẤT (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Top Leaderboard */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
              <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-extrabold text-slate-900">Bảng Xếp Hạng Top Thí Sinh</h3>
              </div>

              {leaderboard.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">Chưa có dữ liệu xếp hạng.</p>
              ) : (
                <div className="space-y-3">
                  {leaderboard.map((item: { user: { id: string; username: string; fullName: string }; bestScore: number; totalAttempts: number }, idx: number) => {
                    const isTop1 = idx === 0;
                    const isTop2 = idx === 1;
                    const isTop3 = idx === 2;

                    return (
                      <div key={item.user.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-[11px] shrink-0 ${
                            isTop1 ? "bg-amber-400 text-white shadow-xs" :
                            isTop2 ? "bg-slate-300 text-slate-800" :
                            isTop3 ? "bg-amber-700 text-white" : "bg-slate-200 text-slate-600"
                          }`}>
                            {idx + 1}
                          </span>
                          <div>
                            <span className="font-bold text-slate-900 block truncate max-w-[120px]">{item.user.fullName}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">@{item.user.username}</span>
                          </div>
                        </div>
                        <div className="text-right font-mono font-black text-blue-600 text-xs">
                          {item.bestScore} đ
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Đề thi đề xuất */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900">Đề Thi Tiêu Biểu</h3>
                <Link href="/exams" className="text-xs font-bold text-blue-600 hover:underline">Xem tất cả</Link>
              </div>

              <div className="space-y-3">
                {availableExams.slice(0, 3).map((ex: any) => (
                  <Link
                    key={ex.id}
                    href={`/exam/${ex.id}`}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 transition-all flex items-center justify-between group block"
                  >
                    <div>
                      <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors block">
                        {ex.title}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">
                        {ex.totalQuestions} câu • {ex.durationMinutes} phút
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
