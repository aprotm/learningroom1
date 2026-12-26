"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FAST_SCAN_QUESTIONS, evaluateFastScan, FastScanResult } from "@/lib/fastScanService";
import { recordExamMistakes } from "@/lib/mistakeStorage";
import { MathText } from "@/components/ui/MathText";
import { 
  Clock, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  BookMarked,
  ChevronRight
} from "lucide-react";

export default function FastScanPage() {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(600); // 10 minutes (600s)
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [result, setResult] = useState<FastScanResult | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const answersRef = useRef<Record<string, string>>(answers);
  const timeLeftRef = useRef<number>(timeLeft);
  const submittedRef = useRef<boolean>(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  const currentQ = FAST_SCAN_QUESTIONS[currentIdx];

  const handleSelectAnswer = (ans: string) => {
    setAnswers((prev) => {
      const next = {
        ...prev,
        [currentQ.id]: ans,
      };
      answersRef.current = next;
      return next;
    });
  };

  const handleSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    const currentAnswers = answersRef.current;
    const duration = Math.max(0, 600 - timeLeftRef.current);
    const res = evaluateFastScan(currentAnswers, duration);
    setResult(res);
    setIsSubmitted(true);

    // Sync mistakes into unified Sổ lỗi sai (hsa_student_mistakes_v1)
    try {
      const wrongDetails = res.questionDetails.filter((d) => !d.isCorrect);
      if (wrongDetails.length > 0) {
        const mistakeEntries = wrongDetails
          .map((d) => {
            const qDef = FAST_SCAN_QUESTIONS.find((item) => item.id === d.questionId);
            if (!qDef) return null;
            return {
              questionId: qDef.id,
              examId: "fast-scan-10p",
              examTitle: "Kiểm tra nhanh năng lực HSA (Fast-Scan 10 phút)",
              subject: qDef.topic || qDef.section,
              section: qDef.section,
              text: qDef.stem,
              options: qDef.options?.map((o) => ({ id: o.id, text: o.text })),
              type: (qDef.type === "fill-in" ? "fill-in-the-blank" : "multiple-choice") as
                | "fill-in-the-blank"
                | "multiple-choice",
              correctAnswerId: qDef.correctAnswer,
              userAnswerId: d.studentAnswer || "",
              explanation: qDef.explanation,
              imageUrl: qDef.imageSrc,
            };
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item));

        if (mistakeEntries.length > 0) {
          recordExamMistakes(mistakeEntries);
        }
      }
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  // Countdown Timer
  useEffect(() => {
    if (isSubmitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          timeLeftRef.current = 0;
          setTimeout(() => handleSubmit(), 0);
          return 0;
        }
        const next = prev - 1;
        timeLeftRef.current = next;
        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSubmitted, handleSubmit]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // =========================================================================
  // VIEW: RESULT SCREEN (Báo cáo năng lực tức thì)
  // =========================================================================
  if (isSubmitted && result) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 flex flex-col justify-center items-center">
        <div className="max-w-2xl w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2 border-b border-slate-200 pb-5">
            <div className="font-mono font-bold text-xs uppercase tracking-wider text-[#2563EB]">
              CHẨN ĐOÁN NĂNG LỰC HSA · FAST-SCAN 10 PHÚT
            </div>
            <h1 className="text-2xl sm:text-3xl font-sans font-bold text-[#0F172A]">
              Kết Quả Đánh Giá Năng Lực
            </h1>
            <p className="text-xs text-slate-600 font-mono">
              Thời gian hoàn thành: {formatTime(result.durationSeconds)}
            </p>
          </div>

          {/* Score & Projection Hero Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-4 bg-[#F8FAFC] rounded-xl border border-slate-200 text-center space-y-1">
              <div className="text-xs font-mono font-bold text-slate-600 uppercase">Điểm Chẩn Đoán</div>
              <div className="text-4xl font-mono font-bold text-[#2563EB] tabular-nums">
                {result.score} / {result.totalQuestions}
              </div>
              <div className="text-xs text-slate-600 font-sans">
                {result.score >= 7 ? "Độ chính xác cao trên các câu phân loại" : "Đạt mức điểm vận dụng cơ bản"}
              </div>
            </div>

            <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-200 text-center space-y-1">
              <div className="text-xs font-mono font-bold text-[#1D4ED8] uppercase">Dự Báo Điểm HSA (150)</div>
              <div className="text-3xl font-mono font-bold text-[#0F172A] tabular-nums">
                {result.projectedScoreRange[0]} – {result.projectedScoreRange[1]}
              </div>
              <div className="text-xs font-bold text-[#2563EB] font-mono">
                Xếp loại: {result.competencyTier}
              </div>
            </div>

          </div>

          {/* 2 Key Gaps to Fix */}
          <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 font-mono uppercase">
              <AlertTriangle className="w-4 h-4 text-[#D97706]" />
              <span>2 Lỗ hổng kiến thức cần củng cố:</span>
            </div>
            <ul className="space-y-1.5 pl-6 list-disc text-xs text-slate-800 font-sans">
              {result.identifiedGaps.map((gap, i) => (
                <li key={i} className="font-semibold text-[#0F172A]">
                  {gap}
                </li>
              ))}
            </ul>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3 pt-2">
            <Link
              href="/mistakes"
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors text-center"
            >
              <BookMarked className="w-4 h-4" />
              <span>Vào Sổ Lỗi Sai (Ôn lại các câu sai)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  submittedRef.current = false;
                  answersRef.current = {};
                  timeLeftRef.current = 600;
                  setAnswers({});
                  setCurrentIdx(0);
                  setTimeLeft(600);
                  setIsSubmitted(false);
                  setResult(null);
                }}
                className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs border border-slate-300 shadow-2xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại bài kiểm tra</span>
              </button>

              <Link
                href="/exam/hsa-full-01"
                className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] font-semibold text-xs border border-blue-200 flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Thi thử toàn phần 150 câu</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW: 10-MINUTE TEST TAKING ENGINE
  // =========================================================================
  const isAnswered = Boolean(answers[currentQ.id]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between selection:bg-[#2563EB] selection:text-white">
      
      {/* 1. Header Bar with 10:00 Timer */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        
        {/* Logo / Brand */}
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
            HSA
          </div>
          <div className="flex items-baseline gap-1.5 truncate">
            <span className="font-sans font-bold text-[#0F172A] text-sm sm:text-base">Khảo Thí HSA</span>
            <span className="text-xs font-mono font-semibold text-[#2563EB] hidden sm:inline">· Fast-Scan 10p</span>
          </div>
        </Link>

        {/* Real-time Timer */}
        <div
          role="timer"
          aria-live="off"
          aria-label="Thời gian còn lại"
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-bold text-sm tabular-nums ${
            timeLeft <= 120
              ? "bg-red-50 border-red-200 text-[#DC2626]"
              : "bg-slate-50 border-slate-200 text-[#0F172A]"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{formatTime(timeLeft)}</span>
        </div>

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleSubmit}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white font-semibold text-xs shadow-2xs transition-colors cursor-pointer shrink-0"
        >
          Nộp bài ({Object.keys(answers).length}/10)
        </button>

      </header>

      {/* 2. Main Question Workspace */}
      <main className="max-w-3xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        
        {/* Progress Grid (10 Dots) */}
        <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs flex items-center justify-between gap-1.5 overflow-x-auto">
          {FAST_SCAN_QUESTIONS.map((q, idx) => {
            const answered = Boolean(answers[q.id]);
            const isCurrent = idx === currentIdx;

            let dotClass = "w-9 h-9 shrink-0 rounded-lg font-mono font-bold text-xs flex items-center justify-center border transition-colors cursor-pointer ";
            if (isCurrent) {
              dotClass += "border-[#2563EB] bg-[#2563EB] text-white shadow-2xs";
            } else if (answered) {
              dotClass += "border-emerald-300 bg-emerald-50 text-[#059669]";
            } else {
              dotClass += "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50";
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={dotClass}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Question Container Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 space-y-6 shadow-xs">
          
          {/* Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs font-mono">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#1D4ED8] font-bold border border-blue-200">
              Câu {currentIdx + 1} / 10 · {currentQ.section}
            </span>
            <span className="text-slate-600 font-semibold">
              Chuyên đề: {currentQ.topic}
            </span>
          </div>

          {/* Stem Text */}
          <div className="text-base sm:text-lg font-sans text-[#0F172A] leading-relaxed font-normal">
            <MathText text={currentQ.stem} />
          </div>

          {/* Optional Image */}
          {currentQ.hasImage && currentQ.imageSrc && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={currentQ.imageSrc} 
                alt="Hình minh họa" 
                className="max-h-56 w-auto object-contain bg-white p-2 rounded-lg border border-slate-200"
              />
              {currentQ.imageCaption && (
                <div className="text-xs font-mono text-slate-600 mt-2">
                  <MathText text={currentQ.imageCaption} />
                </div>
              )}
            </div>
          )}

          {/* Input & Options */}
          {currentQ.type === "fill-in" ? (
            <div className="space-y-3 pt-2">
              <label htmlFor="fast-scan-short-answer" className="block text-xs font-mono font-bold text-slate-700">
                Nhập đáp số (số nguyên hoặc phân số):
              </label>
              <div className="flex items-center gap-2">
                <input 
                  id="fast-scan-short-answer"
                  type="text" 
                  value={answers[currentQ.id] || ""}
                  onChange={(e) => handleSelectAnswer(e.target.value)}
                  placeholder="Ví dụ: -6"
                  className="w-full max-w-xs px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-mono font-bold text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-mono font-bold text-slate-700">
                Chọn một phương án đúng nhất:
              </div>
              <div className="space-y-2">
                {currentQ.options?.map((opt) => {
                  const isSelected = answers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectAnswer(opt.id)}
                      className={`w-full min-h-[48px] p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? "border-[#2563EB] bg-blue-50/70 text-[#0F172A] shadow-2xs" 
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-lg border font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                          isSelected ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-slate-300 bg-slate-50 text-slate-700"
                        }`}>
                          {opt.label}
                        </span>
                        <span className="font-sans">
                          <MathText text={opt.text} />
                        </span>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
            disabled={currentIdx === 0}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Câu trước</span>
          </button>

          {currentIdx === FAST_SCAN_QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Nộp bài & Nhận kết quả</span>
              <CheckCircle2 className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentIdx((prev) => Math.min(FAST_SCAN_QUESTIONS.length - 1, prev + 1))}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.97] text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <span>Câu kế tiếp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </main>

      {/* 3. Footer */}
      <footer className="py-4 text-center text-xs font-mono text-slate-600">
        Khảo Thí HSA · Hệ thống chẩn đoán nhanh độc lập chuẩn ĐHQGHN
      </footer>

    </div>
  );
}
