"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Exam, Question } from "@/types/exam";
import { recordExamMistakes } from "@/lib/mistakeStorage";
import { diagnosticService, DiagnosticReport } from "@/lib/diagnosticService";
import { RadarCompetencyChart } from "@/components/dashboard/RadarCompetencyChart";
import { 
  Award, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  RotateCcw, 
  Eye, 
  ArrowLeft, 
  ChevronRight,
  BarChart3,
  Check,
  X,
  Minus,
  BookMarked,
  Zap,
  Target,
  ShieldCheck,
} from "lucide-react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SubmitExamResult } from "@/actions/exam";
import { Loader2, BrainCircuit, ArrowRight, Layers } from "lucide-react";
import { QuestionTelemetry } from "@/types/autopsy";
import { autopsyService } from "@/lib/autopsyService";
import { ExamAutopsyView } from "./autopsy/ExamAutopsyView";

interface ResultSummaryProps {
  exam: Exam;
  answers: Record<string, string>;
  allQuestions: Question[];
  timeUsedSeconds: number;
  onReview: () => void;
  onRetake: () => void;
  serverResult?: SubmitExamResult;
  isAdmin?: boolean;
  telemetry?: Record<string, QuestionTelemetry>;
}

export function ResultSummary({
  exam,
  answers,
  allQuestions,
  timeUsedSeconds,
  onReview,
  onRetake,
  serverResult,
  isAdmin,
  telemetry,
}: ResultSummaryProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"summary" | "autopsy" | "review">("summary");
  const [isGeneratingDrill, setIsGeneratingDrill] = useState(false);
  const [filter, setFilter] = useState<"all" | "correct" | "wrong" | "unanswered">("all");
  const [userIsAdmin, setUserIsAdmin] = useState(isAdmin ?? false);

  useEffect(() => {
    if (isAdmin !== undefined) {
      setUserIsAdmin(isAdmin);
    } else {
      fetch("/api/auth/me")
        .then((res) => res.json())
        .then((data) => {
          if (data?.isAdmin) setUserIsAdmin(true);
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  // Format time
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins} phút ${secs < 10 ? '0' : ''}${secs} giây`;
  };

  // Compute breakdown per section (prioritize server-verified sectionScores)
  const sectionStats = useMemo(() => {
    if (serverResult?.sectionScores && serverResult.sectionScores.length > 0) {
      return serverResult.sectionScores.map((s) => {
        const secQuestions = exam.sections.find((sec) => sec.id === s.sectionId)?.questions || [];
        let answered = 0;
        secQuestions.forEach((q) => {
          if (answers[q.id] && answers[q.id].trim() !== "") answered++;
        });

        return {
          id: s.sectionId,
          title: s.sectionTitle,
          total: s.totalQuestions,
          answered,
          correct: s.correctCount,
          wrong: Math.max(0, answered - s.correctCount),
          unanswered: Math.max(0, s.totalQuestions - answered),
          score: s.score,
          accuracy: s.totalQuestions > 0 ? Math.round((s.correctCount / s.totalQuestions) * 100) : 0,
        };
      });
    }

    return exam.sections.map((sec) => {
      let correct = 0;
      let answered = 0;

      sec.questions.forEach((q) => {
        const userAns = answers[q.id];
        const correctAns = serverResult?.reviewKeys?.[q.id]?.correctAnswerId || q.correctAnswerId;
        if (userAns && userAns.trim() !== "") {
          answered++;
          if (userAns === correctAns) {
            correct++;
          }
        }
      });

      const total = sec.questions.length;
      const score = Math.round((correct / total) * 50); // Quy đổi 50 điểm / phần
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

      return {
        id: sec.id,
        title: sec.title,
        total,
        answered,
        correct,
        wrong: answered - correct,
        unanswered: total - answered,
        score,
        accuracy,
      };
    });
  }, [exam, answers, serverResult]);

  // Overall totals (prioritize server-verified total score)
  const overall = useMemo(() => {
    const total = allQuestions.length;
    if (serverResult) {
      let answered = 0;
      allQuestions.forEach((q) => {
        if (answers[q.id] && answers[q.id].trim() !== "") answered++;
      });
      const totalCorrect = sectionStats.reduce((sum, s) => sum + s.correct, 0);

      return {
        total,
        correct: totalCorrect,
        wrong: Math.max(0, answered - totalCorrect),
        unanswered: Math.max(0, total - answered),
        scaledScore: serverResult.score,
        accuracy: serverResult.percentage,
      };
    }

    let correct = 0;
    let answered = 0;

    allQuestions.forEach((q) => {
      const userAns = answers[q.id];
      if (userAns && userAns.trim() !== "") {
        answered++;
        if (userAns === q.correctAnswerId) {
          correct++;
        }
      }
    });

    const wrong = answered - correct;
    const unanswered = total - answered;
    const scaledScore = total > 0 ? Math.round((correct / total) * 150) : 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
      total,
      correct,
      wrong,
      unanswered,
      scaledScore,
      accuracy,
    };
  }, [allQuestions, answers, serverResult, sectionStats]);

  // Fake or mock single attempt data for the RadarCompetencyChart component
  const currentAttemptData = useMemo(() => {
    return [
      {
        id: serverResult?.attemptId || "current-attempt",
        userId: "current-user",
        examId: exam.id,
        examTitle: exam.title,
        score: overall.scaledScore,
        maxScore: 150,
        percentage: overall.accuracy,
        durationSeconds: timeUsedSeconds,
        completedAt: new Date().toISOString(),
        sectionScores: sectionStats.map(s => ({
          sectionId: s.id,
          sectionTitle: s.title,
          correctCount: s.correct,
          totalQuestions: s.total,
          score: s.score,
        })),
        answers,
      }
    ];
  }, [exam, overall, sectionStats, timeUsedSeconds, answers, serverResult]);

  // HSA Exam Autopsy Report Computation
  const autopsyReport = useMemo(() => {
    return autopsyService.generateReport({
      examId: exam.id,
      attemptId: serverResult?.attemptId || "current-attempt",
      allQuestions,
      answers,
      reviewKeys: serverResult?.reviewKeys,
      telemetry,
      totalTimeSeconds: timeUsedSeconds,
    });
  }, [exam.id, serverResult, allQuestions, answers, telemetry, timeUsedSeconds]);

  // Diagnostic analysis of mistakes (Phase 4)
  const diagnosticReport: DiagnosticReport | null = useMemo(() => {
    if (serverResult?.wrongQuestions && serverResult.wrongQuestions.length > 0) {
      return diagnosticService.analyzeMistakes(
        serverResult.wrongQuestions.map((wq) => ({
          id: wq.questionId,
          text: wq.text,
          subject: wq.subject,
          userAnswerId: wq.selectedAnswerId,
          correctAnswerId: wq.correctAnswerId,
        }))
      );
    }
    return null;
  }, [serverResult]);

  const handleStartTargetedDrill = async () => {
    if (!diagnosticReport?.recommendedDrill?.skillIds?.length) return;
    setIsGeneratingDrill(true);
    try {
      const res = await fetch("/api/practice/targeted", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillIds: diagnosticReport.recommendedDrill.skillIds,
          count: 10,
        }),
      });
      const data = await res.json();
      if (data.success && data.exam?.id) {
        router.push(`/exam/${data.exam.id}`);
      } else {
        alert(data.error || "Không thể khởi tạo bài luyện tập lúc này.");
        setIsGeneratingDrill(false);
      }
    } catch (err) {
      console.error("Error launching targeted drill:", err);
      alert("Lỗi kết nối khi khởi tạo đề luyện tập.");
      setIsGeneratingDrill(false);
    }
  };

  // Attempt ID from server or local fallback
  const [savedAttemptId, setSavedAttemptId] = useState<string | null>(serverResult?.attemptId || null);

  useEffect(() => {
    if (serverResult?.attemptId) {
      setSavedAttemptId(serverResult.attemptId);
    }
  }, [serverResult]);

  useEffect(() => {
    // 1. If serverResult is provided, mistakes are already accurately identified by server
    if (serverResult?.wrongQuestions && serverResult.wrongQuestions.length > 0) {
      recordExamMistakes(
        serverResult.wrongQuestions.map((wq) => ({
          questionId: wq.questionId,
          examId: exam.id,
          examTitle: exam.title,
          subject: wq.subject || "Tổng hợp",
          section: wq.section || "Tổng hợp",
          text: wq.text,
          options: wq.options,
          correctAnswerId: wq.correctAnswerId,
          userAnswerId: wq.selectedAnswerId || "",
          explanation: wq.explanation,
          imageUrl: wq.imageUrl,
        }))
      );
      return;
    }

    // 2. Offline / local fallback only if serverResult is not provided
    if (!serverResult) {
      let isMounted = true;
      async function saveResult() {
        try {
          const { saveExamAttemptAction } = await import("@/actions/auth");
          const res = await saveExamAttemptAction({
            examId: exam.id,
            examTitle: exam.title,
            score: overall.scaledScore,
            maxScore: 150,
            percentage: overall.accuracy,
            sectionScores: sectionStats.map((s) => ({
              sectionId: s.id,
              sectionTitle: s.title,
              correctCount: s.correct,
              totalQuestions: s.total,
              score: s.score,
            })),
            answers,
            durationSeconds: timeUsedSeconds,
          });
          if (isMounted && res?.success && res.attemptId) {
            setSavedAttemptId(res.attemptId);
          }
        } catch {}

        try {
          const wrongList: any[] = [];
          exam.sections.forEach((sec) => {
            sec.questions.forEach((q) => {
              const userAns = answers[q.id];
              if (userAns && userAns !== q.correctAnswerId) {
                wrongList.push({
                  questionId: q.id,
                  examId: exam.id,
                  examTitle: exam.title,
                  subject: q.subject || (sec.title.toLowerCase().includes("toán") ? "Toán học" : sec.title.toLowerCase().includes("văn") ? "Ngữ văn" : "Khoa học"),
                  section: sec.title,
                  text: q.text,
                  options: q.options,
                  type: q.type,
                  correctAnswerId: q.correctAnswerId || "",
                  userAnswerId: userAns,
                  explanation: q.explanation,
                  imageUrl: q.imageUrl,
                  keyImageUrl: q.keyImageUrl,
                });
              }
            });
          });

          if (wrongList.length > 0) {
            recordExamMistakes(wrongList);
          }
        } catch (err) {
          console.error("Error auto-recording mistakes:", err);
        }
      }

      saveResult();
      return () => {
        isMounted = false;
      };
    }
  }, [exam, overall.scaledScore, overall.accuracy, sectionStats, answers, timeUsedSeconds, serverResult]);

  // Filtered list of questions for the quick grid review
  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      const userAns = answers[q.id];
      const hasAns = Boolean(userAns && userAns.trim() !== "");
      const isCorrect = userAns === q.correctAnswerId;

      if (filter === "correct") return isCorrect;
      if (filter === "wrong") return hasAns && !isCorrect;
      if (filter === "unanswered") return !hasAns;
      return true;
    });
  }, [allQuestions, answers, filter]);

  // Performance tier based on standard HSA ĐHQGHN benchmark
  const performanceTier = useMemo(() => {
    const s = overall.scaledScore;
    if (s >= 110) {
      return {
        label: "Xuất Sắc (Top 5% Toàn Quốc)",
        badgeBg: "bg-amber-400/20 text-amber-300 border-amber-400/40",
        desc: "Cơ hội tuyển thẳng & học bổng các ngành hot nhất ĐHQG",
      };
    }
    if (s >= 90) {
      return {
        label: "Khá Giỏi (Cạnh Tranh Cao)",
        badgeBg: "bg-emerald-400/20 text-emerald-300 border-emerald-400/40",
        desc: "Điểm số rất an toàn xét tuyển các trường thành viên ĐHQG",
      };
    }
    if (s >= 75) {
      return {
        label: "Đạt Ngưỡng Xét Tuyển",
        badgeBg: "bg-blue-400/20 text-blue-300 border-blue-400/40",
        desc: "Đạt điều kiện nộp hồ sơ xét tuyển ĐGNL",
      };
    }
    return {
      label: "Cần Cố Gắng",
      badgeBg: "bg-rose-400/20 text-rose-300 border-rose-400/40",
      desc: "Nên tập trung luyện tập theo chuyên đề để tăng tốc",
    };
  }, [overall.scaledScore]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      
      {/* ===== TOP NAVIGATION TABS (REFERO / CLEANSHOT STUDIO) ===== */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200/90 shadow-xs flex items-center gap-1.5 overflow-x-auto text-xs sm:text-sm font-bold">
        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`flex-1 min-w-[150px] py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "summary"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Tổng Quan Điểm Số</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("autopsy")}
          className={`flex-1 min-w-[220px] py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "autopsy"
              ? "bg-blue-600 text-white shadow-xs"
              : "text-slate-600 hover:text-blue-600 hover:bg-blue-50/50"
          }`}
        >
          <BrainCircuit className="w-4 h-4" />
          <span>Khám Nghiệm Tử Huyệt (Autopsy)</span>
          {autopsyReport.findings.length > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
              activeTab === "autopsy" 
                ? "bg-white text-blue-700" 
                : "bg-rose-500 text-white"
            }`}>
              {autopsyReport.findings.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("review")}
          className={`flex-1 min-w-[170px] py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "review"
              ? "bg-slate-900 text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Xem Lại Câu Hỏi ({allQuestions.length})</span>
        </button>
      </div>

      {/* ===== TAB 1: TỔNG QUAN ĐIỂM SỐ ===== */}
      {activeTab === "summary" && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* ===== TOP SCORE & CERTIFICATE HERO CARD ===== */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* 1. Header & Big Score Box */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                <Award className="w-3.5 h-3.5 text-blue-600" /> Chuẩn HSA ĐHQGHN
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                <Clock className="w-3.5 h-3.5 text-slate-500" /> {formatTime(timeUsedSeconds)}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
              Phiếu Báo Điểm Đánh Giá Năng Lực (HSA)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Đề thi: <strong className="text-slate-700">{exam.title}</strong>
            </p>
          </div>

          {/* Master Total Score Box - Strictly /150 without "Đúng x/y câu" */}
          <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 rounded-3xl text-center shadow-xl shadow-blue-950/20 shrink-0 min-w-[220px] border border-blue-900/50 relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-28 h-28 bg-blue-500/20 rounded-full blur-xl pointer-events-none" />
            <div className="text-xs uppercase font-extrabold tracking-widest text-blue-300 mb-1">
              Tổng Điểm Chuẩn HSA
            </div>
            <div className="text-5xl sm:text-6xl font-black tracking-tight flex items-baseline justify-center">
              <span>{overall.scaledScore}</span>
              <span className="text-2xl font-bold text-blue-300 ml-1">/150</span>
            </div>
            <div className="mt-2.5">
              <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-black tracking-wide border ${performanceTier.badgeBg}`}>
                {performanceTier.label}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Section Scoreboard - Hiển thị điểm số từng phần thi trên 50 */}
        <div className="mt-6 pt-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Điểm số từng phần thi (Thang điểm 50 chuẩn HSA ĐHQGHN)
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              {sectionStats.length} phần thi độc lập
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sectionStats.map((sec, idx) => {
              const secLower = sec.title.toLowerCase();
              const isQuant = secLower.includes("toán") || secLower.includes("định lượng");
              const isQual = secLower.includes("văn") || secLower.includes("định tính");

              const theme = isQuant
                ? {
                    bg: "bg-blue-50/60 hover:bg-blue-50/90",
                    border: "border-blue-200/80",
                    text: "text-blue-700",
                    pill: "bg-blue-100 text-blue-800 border-blue-200",
                    badge: "Tư duy định lượng",
                    bar: "bg-blue-600",
                  }
                : isQual
                ? {
                    bg: "bg-purple-50/60 hover:bg-purple-50/90",
                    border: "border-purple-200/80",
                    text: "text-purple-700",
                    pill: "bg-purple-100 text-purple-800 border-purple-200",
                    badge: "Tư duy định tính",
                    bar: "bg-purple-600",
                  }
                : {
                    bg: "bg-emerald-50/60 hover:bg-emerald-50/90",
                    border: "border-emerald-200/80",
                    text: "text-emerald-700",
                    pill: "bg-emerald-100 text-emerald-800 border-emerald-200",
                    badge: secLower.includes("anh") ? "Tiếng Anh" : "Khoa học",
                    bar: "bg-emerald-600",
                  };

              return (
                <div
                  key={sec.id}
                  className={`p-5 rounded-2xl border ${theme.border} ${theme.bg} transition-all flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                        Phần {idx + 1}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${theme.pill}`}>
                        {theme.badge}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm line-clamp-1 mb-4" title={sec.title}>
                      {sec.title}
                    </h4>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between mb-2">
                      <div className="flex items-baseline gap-1">
                        <span className={`text-3xl sm:text-4xl font-black tracking-tight ${theme.text}`}>
                          {sec.score}
                        </span>
                        <span className="text-sm font-bold text-slate-400">/ 50</span>
                      </div>
                      <span className="text-xs font-bold text-slate-600">
                        {sec.accuracy}% độ chính xác
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${theme.bar} rounded-full transition-all duration-700`}
                        style={{ width: `${Math.min(100, Math.max(5, sec.accuracy))}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Stat Row (Đúng, Sai, Chưa làm) */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6">
          <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
            <div className="text-sm sm:text-base font-bold text-emerald-700">
              {overall.correct} câu
            </div>
            <div className="text-[11px] text-emerald-600 font-medium">Số câu trả lời đúng</div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-50/70 border border-rose-100 text-center">
            <XCircle className="w-5 h-5 text-rose-600 mx-auto mb-1" />
            <div className="text-sm sm:text-base font-bold text-rose-700">
              {overall.wrong} câu
            </div>
            <div className="text-[11px] text-rose-600 font-medium">Số câu trả lời sai</div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-100/70 border border-slate-200 text-center">
            <Minus className="w-5 h-5 text-slate-500 mx-auto mb-1" />
            <div className="text-sm sm:text-base font-bold text-slate-700">
              {overall.unanswered} câu
            </div>
            <div className="text-[11px] text-slate-500 font-medium">Số câu chưa làm</div>
          </div>
        </div>

        {/* 4. Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 mt-8 pt-6 border-t border-slate-100 flex-wrap">
          <Link
            href="/exams"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Về kho đề thi
          </Link>

          <button
            type="button"
            onClick={onRetake}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Làm lại bài thi
          </button>

          <button
            type="button"
            onClick={onReview}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm hover:shadow transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-4 h-4" /> Xem lại lời giải chi tiết
          </button>
        </div>

        {/* Student Save Status */}
        {savedAttemptId ? (
          <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Kết quả bài thi đã được lưu tự động vào Hồ sơ học tập của bạn!</span>
            </div>
            <Link
              href="/dashboard"
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors shrink-0 inline-flex items-center gap-1"
            >
              Vào Dashboard xem lịch sử &rarr;
            </Link>
          </div>
        ) : (
          <div className="mt-6 p-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500">
            💡 Bạn đang thi dưới tư cách khách. <Link href="/auth/login" className="text-blue-600 font-bold hover:underline">Đăng nhập</Link> hoặc <Link href="/auth/register" className="text-blue-600 font-bold hover:underline">Đăng ký</Link> để lưu lại lịch sử bài thi và theo dõi tiến độ!
          </div>
        )}
      </div>

      {/* Autopsy Teaser Callout Banner */}
      {autopsyReport.findings.length > 0 && (
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 border border-indigo-900/50 shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-400/30 flex items-center justify-center shrink-0">
              <BrainCircuit className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                Khám Nghiệm Tử Huyệt Tư Duy (HSA Autopsy™)
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-black">
                  {autopsyReport.findings.length} Vấn Đề
                </span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                Phát hiện {autopsyReport.pacingSummary.timeSinkCount} câu sa lầy nhịp độ ({formatTime(autopsyReport.pacingSummary.timeWastedSeconds)} lãng phí), {autopsyReport.hesitationSummary.switchedCorrectToWrongCount} câu tự đổi đúng thành sai, và các bẫy đề thi ĐHQGHN.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("autopsy")}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shrink-0 flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
          >
            <span>Xem Khám Nghiệm Bài Thi</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===== DIAGNOSTIC CARD - CHỈ HIỂN THỊ VỚI ADMIN (TEST MODE) ===== */}
      {userIsAdmin && diagnosticReport && diagnosticReport.weakSkills.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 border border-indigo-700/40 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-800/60">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-2">
                <ShieldCheck className="w-3.5 h-3.5" /> [CHẾ ĐỘ THỬ NGHIỆM - QUẢN TRỊ VIÊN] Chẩn đoán năng lực HSA
              </span>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Phát Hiện Điểm Nghẽn & Kỹ Năng Yếu
              </h3>
              <p className="text-xs sm:text-slate-300 mt-1">
                Hệ thống phát hiện {diagnosticReport.totalErrors} câu làm sai và đề xuất trọng tâm cần rèn luyện.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleStartTargetedDrill}
                disabled={isGeneratingDrill}
                className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-400/20 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isGeneratingDrill ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Đang tạo đề mục tiêu...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 fill-current" /> Luyện tập mục tiêu ngay ({Math.min(10, diagnosticReport.totalErrors)} câu)
                  </>
                )}
              </button>

              <Link
                href="/mistakes"
                className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all border border-white/20 flex items-center justify-center gap-1.5"
              >
                <BookMarked className="w-3.5 h-3.5" /> Sổ lỗi sai
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {diagnosticReport.weakSkills.slice(0, 3).map((item: any, idx: number) => (
              <div
                key={item.skill.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-400/40 transition-colors"
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-amber-400 font-bold">Chuyên đề #{idx + 1}</span>
                  <span className="text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded text-[11px] font-semibold">
                    Sai {item.wrongCount} câu
                  </span>
                </div>
                <h4 className="font-bold text-white text-sm leading-snug">{item.skill.name}</h4>
                <p className="text-xs text-indigo-200/90 mt-2">
                  <strong>Chiến thuật:</strong> {item.suggestedAction}
                </p>
                {item.commonTraps && item.commonTraps.length > 0 && (
                  <p className="text-[11px] text-amber-200/80 mt-1.5 italic">
                    ⚠️ Bẫy: {item.commonTraps[0]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== EMBEDDED 5-AXIS RADAR COMPETENCY CHART ===== */}
      <RadarCompetencyChart attempts={currentAttemptData as any} />

      {/* ===== SECTION BREAKDOWN CARD ===== */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
        <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          Phân tích kết quả theo từng phần thi
        </h3>

        <div className="space-y-4">
          {sectionStats.map((sec) => (
            <div
              key={sec.id}
              className="p-5 rounded-2xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <h4 className="font-bold text-slate-800 text-sm">{sec.title}</h4>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                    Đúng: {sec.correct}/{sec.total} câu
                  </span>
                  <span className="text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                    Điểm: {sec.score}/50
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${sec.accuracy}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Độ chính xác: <strong>{sec.accuracy}%</strong></span>
                <span>Số câu sai: <strong>{sec.wrong}</strong> • Bỏ qua: <strong>{sec.unanswered}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>
        </div>
      )}

      {/* ===== TAB 2: KHÁM NGHIỆM TỬ HUYỆT (HSA AUTOPSY™) ===== */}
      {activeTab === "autopsy" && (
        <ExamAutopsyView
          report={autopsyReport}
          onRetakeExam={onRetake}
          onReviewFull={() => setActiveTab("review")}
        />
      )}

      {/* ===== TAB 3: XEM LẠI CÂU HỎI & ĐÁP ÁN ===== */}
      {activeTab === "review" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Action Header for Review */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h3 className="text-base font-bold text-slate-900">Chi Tiết Từng Câu Hỏi & Đáp Án</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Bấm "Mở Chế Độ Xem Lại Toàn Đề" để vào phòng làm bài lật từng câu kèm lời giải và công thức KaTeX.
              </p>
            </div>
            <button
              type="button"
              onClick={onReview}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0"
            >
              <Eye className="w-4 h-4" />
              <span>Mở Chế Độ Xem Lại Toàn Đề</span>
            </button>
          </div>

          {/* QUICK QUESTION LIST FILTER & GRID */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                Danh sách câu hỏi & Đáp án
              </h3>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    filter === "all" ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Tất cả ({allQuestions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("correct")}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    filter === "correct" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  Đúng ({overall.correct})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("wrong")}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    filter === "wrong" ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                  }`}
                >
                  Sai ({overall.wrong})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("unanswered")}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    filter === "unanswered" ? "bg-slate-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Chưa làm ({overall.unanswered})
                </button>
              </div>
            </div>

            {/* Grid of Results */}
            <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-6 gap-3">
              {filteredQuestions.map((q) => {
                const userAns = answers[q.id];
                const hasAns = Boolean(userAns && userAns.trim() !== "");
                const isCorrect = userAns === q.correctAnswerId;

                let badgeClass = "bg-slate-50 border-slate-200 text-slate-400";
                let statusText = "Chưa làm";

                if (isCorrect) {
                  badgeClass = "bg-emerald-50 border-emerald-200 text-emerald-700";
                  statusText = "Chính xác";
                } else if (hasAns && !isCorrect) {
                  badgeClass = "bg-rose-50 border-rose-200 text-rose-700";
                  statusText = "Sai";
                }

                return (
                  <div
                    key={q.id}
                    className={`p-3 rounded-xl border text-center transition-all ${badgeClass}`}
                  >
                    <div className="text-xs font-bold">Câu {q.questionNumber}</div>
                    <div className="text-[11px] font-semibold mt-0.5 flex items-center justify-center gap-1">
                      {isCorrect ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : hasAns ? (
                        <X className="w-3 h-3 text-rose-600" />
                      ) : (
                        <Minus className="w-3 h-3 text-slate-400" />
                      )}
                      {statusText}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
