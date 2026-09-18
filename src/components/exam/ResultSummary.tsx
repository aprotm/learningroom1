"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Exam, Question } from "@/types/exam";
import { recordExamMistakes } from "@/lib/mistakeStorage";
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
  Target
} from "lucide-react";

import Link from "next/link";
import { SubmitExamResult } from "@/actions/exam";
import { diagnosticService, DiagnosticReport } from "@/lib/diagnosticService";

interface ResultSummaryProps {
  exam: Exam;
  answers: Record<string, string>;
  allQuestions: Question[];
  timeUsedSeconds: number;
  onReview: () => void;
  onRetake: () => void;
  serverResult?: SubmitExamResult;
}

export function ResultSummary({
  exam,
  answers,
  allQuestions,
  timeUsedSeconds,
  onReview,
  onRetake,
  serverResult,
}: ResultSummaryProps) {
  const [filter, setFilter] = useState<"all" | "correct" | "wrong" | "unanswered">("all");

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

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-200">
      
      {/* ===== TOP SCORE & METRICS HERO CARD ===== */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-100">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành bài thi
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
              Báo Cáo Kết Quả Đánh Giá Năng Lực
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Đề thi: <strong>{exam.title}</strong>
            </p>
          </div>

          {/* Big Score Box */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 rounded-2xl text-center shadow-lg shadow-blue-500/20 shrink-0 min-w-[160px]">
            <div className="text-xs uppercase font-bold tracking-widest text-blue-200 mb-1">
              Điểm Quy Đổi
            </div>
            <div className="text-4xl sm:text-5xl font-black tracking-tight">
              {overall.scaledScore}
              <span className="text-xl font-normal text-blue-200">/150</span>
            </div>
            <div className="text-[11px] text-blue-200 font-semibold mt-1">
              Đúng {overall.correct}/{overall.total} câu ({overall.accuracy}%)
            </div>
          </div>
        </div>

        {/* 4 Stat Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center">
            <Clock className="w-5 h-5 text-slate-500 mx-auto mb-1" />
            <div className="text-sm sm:text-base font-bold text-slate-900">
              {formatTime(timeUsedSeconds)}
            </div>
            <div className="text-[11px] text-slate-400 font-medium">Thời gian hoàn thành</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
            <div className="text-sm sm:text-base font-bold text-emerald-700">
              {overall.correct} câu
            </div>
            <div className="text-[11px] text-emerald-600 font-medium">Số câu trả lời đúng</div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-100 text-center">
            <XCircle className="w-5 h-5 text-rose-600 mx-auto mb-1" />
            <div className="text-sm sm:text-base font-bold text-rose-700">
              {overall.wrong} câu
            </div>
            <div className="text-[11px] text-rose-600 font-medium">Số câu trả lời sai</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/70 border border-slate-200 text-center">
            <Minus className="w-5 h-5 text-slate-500 mx-auto mb-1" />
            <div className="text-sm sm:text-base font-bold text-slate-700">
              {overall.unanswered} câu
            </div>
            <div className="text-[11px] text-slate-500 font-medium">Số câu chưa làm</div>
          </div>
        </div>

        {/* Action Buttons */}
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
      {/* ===== DIAGNOSTIC & TARGETED PRACTICE RECOMMENDATION CARD ===== */}
      {diagnosticReport && diagnosticReport.weakSkills.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 border border-indigo-700/40 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-800/60">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-2">
                <Target className="w-3.5 h-3.5" /> Chẩn đoán năng lực HSA
              </span>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Phát Hiện Điểm Nghẽn & Kỹ Năng Yếu
              </h3>
              <p className="text-xs sm:text-slate-300 mt-1">
                Hệ thống phát hiện {diagnosticReport.totalErrors} câu làm sai và đề xuất trọng tâm cần rèn luyện.
              </p>
            </div>

            <Link
              href="/mistakes"
              className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-400/20 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <Zap className="w-4 h-4 fill-current" /> Luyện tập khắc phục ngay ({Math.min(10, diagnosticReport.totalErrors)} câu)
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {diagnosticReport.weakSkills.slice(0, 3).map((item, idx) => (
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

      {/* ===== QUICK QUESTION LIST FILTER & GRID ===== */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-lg font-bold text-slate-900">
            Danh sách câu hỏi & Đáp án
          </h3>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                filter === "all" ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tất cả ({allQuestions.length})
            </button>
            <button
              onClick={() => setFilter("correct")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                filter === "correct" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              Đúng ({overall.correct})
            </button>
            <button
              onClick={() => setFilter("wrong")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                filter === "wrong" ? "bg-rose-600 text-white" : "bg-rose-50 text-rose-700 hover:bg-rose-100"
              }`}
            >
              Sai ({overall.wrong})
            </button>
            <button
              onClick={() => setFilter("unanswered")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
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
  );
}
