"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FAST_SCAN_QUESTIONS, evaluateFastScan, FastScanResult } from "@/lib/fastScanService";
import { MathText } from "@/components/ui/MathText";
import { 
  Clock, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  BookMarked,
  Sparkles,
  ChevronRight,
  ShieldCheck
} from "lucide-react";

export default function FastScanPage() {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(600); // 10 minutes (600s)
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [result, setResult] = useState<FastScanResult | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Countdown Timer
  useEffect(() => {
    if (isSubmitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSubmitted]);

  const currentQ = FAST_SCAN_QUESTIONS[currentIdx];

  const handleSelectAnswer = (ans: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: ans,
    }));
  };

  const handleSubmit = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const duration = 600 - timeLeft;
    const res = evaluateFastScan(answers, duration);
    setResult(res);
    setIsSubmitted(true);

    // Auto save mistakes to local storage queue for Active Re-drill
    try {
      const existingQueue = JSON.parse(localStorage.getItem("hsa_spaced_mistakes") || "[]");
      const newMistakes = res.questionDetails
        .filter((q) => !q.isCorrect)
        .map((q) => ({
          questionId: q.questionId,
          failedAt: Date.now(),
          reviewAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours later
          stage: 1, // Stage 1: 24h
          gapCategory: q.gapCategory,
        }));

      // Deduplicate by questionId
      const combined = [...existingQueue];
      newMistakes.forEach((nm) => {
        const idx = combined.findIndex((m) => m.questionId === nm.questionId);
        if (idx >= 0) {
          combined[idx] = nm;
        } else {
          combined.push(nm);
        }
      });
      localStorage.setItem("hsa_spaced_mistakes", JSON.stringify(combined));
    } catch {
      // Ignore storage errors in private browsing
    }
  };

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
      <div className="min-h-screen bg-[#FAFAFA] math-grid-paper py-8 px-4 sm:px-6 flex flex-col justify-center items-center">
        <div className="max-w-2xl w-full bg-white rounded-2xl border-2 border-slate-900 shadow-brutal-lg p-6 sm:p-8 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2 border-b-2 border-slate-900 pb-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-100 text-blue-700 font-mono font-bold text-xs border border-blue-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CHỨNG THƯ CHẨN ĐOÁN NĂNG LỰC HSA (FAST-SCAN)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-sans font-black text-slate-950">
              Kết Quả Đánh Giá Năng Lực 10 Phút
            </h1>
            <p className="text-xs text-slate-500 font-mono">
              Thời gian hoàn thành: {formatTime(result.durationSeconds)} · Độ tin cậy ma trận: 94%
            </p>
          </div>

          {/* Score & Projection Hero Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-4 bg-slate-50 rounded-xl border-2 border-slate-900 shadow-brutal-sm text-center space-y-1">
              <div className="text-xs font-mono font-bold text-slate-500 uppercase">Điểm Chẩn Đoán</div>
              <div className="text-4xl font-mono font-black text-blue-700">
                {result.score} / {result.totalQuestions}
              </div>
              <div className="text-[11px] text-slate-600 font-sans">
                {result.score >= 7 ? "Độ chính xác cao trên các câu phân loại" : "Đạt mức điểm vận dụng cơ bản"}
              </div>
            </div>

            <div className="p-4 bg-blue-50/70 rounded-xl border-2 border-slate-900 shadow-brutal-sm text-center space-y-1">
              <div className="text-xs font-mono font-bold text-blue-900 uppercase">Dự Báo Điểm HSA (150)</div>
              <div className="text-3xl font-mono font-black text-blue-900">
                {result.projectedScoreRange[0]} – {result.projectedScoreRange[1]}
              </div>
              <div className="text-[11px] font-bold text-blue-700 font-mono">
                Xếp loại: {result.competencyTier}
              </div>
            </div>

          </div>

          {/* 2 Key Gaps to Fix */}
          <div className="p-4 bg-amber-50 rounded-xl border-2 border-slate-900 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 font-mono uppercase">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>2 Lỗ hổng kiến thức làm bạn rơi điểm nhiều nhất:</span>
            </div>
            <ul className="space-y-1.5 pl-6 list-disc text-xs text-slate-800 font-sans">
              {result.identifiedGaps.map((gap, i) => (
                <li key={i} className="font-semibold text-slate-950">
                  {gap}
                </li>
              ))}
            </ul>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3 pt-2">
            <Link
              href="/mistakes"
              className="btn-brutal w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 border-2 border-slate-900 shadow-brutal text-center"
            >
              <BookMarked className="w-4 h-4" />
              <span>Vào Sổ Tay Rửa Hận (Luyện lại các câu sai)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setCurrentIdx(0);
                  setTimeLeft(600);
                  setIsSubmitted(false);
                  setResult(null);
                }}
                className="btn-brutal flex-1 py-2.5 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-mono font-bold text-xs border-2 border-slate-900 shadow-brutal-sm flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại bài test</span>
              </button>

              <Link
                href="/exam/dinh-luong-01"
                className="btn-brutal flex-1 py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 font-mono font-bold text-xs border-2 border-slate-900 shadow-brutal-sm flex items-center justify-center gap-1.5"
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
    <div className="min-h-screen bg-[#FAFAFA] math-grid-paper flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      
      {/* 1. Header Bar with 10:00 Timer */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-slate-900 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        
        {/* Logo / Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono font-black text-xs flex items-center justify-center border-2 border-slate-900 shadow-brutal-sm">
            HSA
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-sans font-black text-slate-950 text-base">Khảo Thí HSA</span>
            <span className="text-[11px] font-mono font-bold text-blue-600">· Fast-Scan 10p</span>
          </div>
        </Link>

        {/* Real-time Timer */}
        <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-slate-900 font-mono font-black text-sm shadow-brutal-sm ${
          timeLeft <= 120 ? "bg-red-50 text-red-600 animate-pulse" : "bg-white text-slate-900"
        }`}>
          <Clock className="w-4 h-4" />
          <span>{formatTime(timeLeft)}</span>
        </div>

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleSubmit}
          className="btn-brutal px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-700 text-white font-mono font-bold text-xs border-2 border-slate-900 shadow-brutal-sm"
        >
          Nộp bài ({Object.keys(answers).length}/10)
        </button>

      </header>

      {/* 2. Main Question Workspace */}
      <main className="max-w-3xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        
        {/* Progress Grid (10 Dots) */}
        <div className="bg-white rounded-xl border-2 border-slate-900 p-3 shadow-brutal-sm flex items-center justify-between gap-1 overflow-x-auto">
          {FAST_SCAN_QUESTIONS.map((q, idx) => {
            const answered = Boolean(answers[q.id]);
            const isCurrent = idx === currentIdx;

            let dotClass = "w-8 h-8 rounded-lg font-mono font-bold text-xs flex items-center justify-center border-2 transition-all ";
            if (isCurrent) {
              dotClass += "border-slate-900 bg-slate-900 text-white shadow-brutal-sm";
            } else if (answered) {
              dotClass += "border-blue-600 bg-blue-100 text-blue-900";
            } else {
              dotClass += "border-slate-300 bg-white text-slate-600 hover:border-slate-900";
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
        <div className="bg-white rounded-2xl border-2 border-slate-900 p-6 sm:p-8 space-y-6 shadow-brutal-lg">
          
          {/* Metadata */}
          <div className="flex items-center justify-between pb-3 border-b-2 border-slate-100 text-xs font-mono">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold border border-blue-200">
              Câu {currentIdx + 1} / 10 · {currentQ.section}
            </span>
            <span className="text-slate-500 font-semibold">
              Chuyên đề: {currentQ.topic}
            </span>
          </div>

          {/* Stem Text */}
          <div className="text-base sm:text-lg font-sans text-slate-950 leading-relaxed font-normal">
            <MathText text={currentQ.stem} />
          </div>

          {/* Optional Image */}
          {currentQ.hasImage && currentQ.imageSrc && (
            <div className="p-3 bg-slate-50 rounded-xl border-2 border-slate-200 flex flex-col items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={currentQ.imageSrc} 
                alt="Hình minh họa" 
                className="max-h-56 w-auto object-contain bg-white p-2 rounded-lg border border-slate-300 shadow-2xs"
              />
              {currentQ.imageCaption && (
                <div className="text-xs font-mono text-slate-500 mt-2">
                  <MathText text={currentQ.imageCaption} />
                </div>
              )}
            </div>
          )}

          {/* Input & Options */}
          {currentQ.type === "fill-in" ? (
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-mono font-bold text-slate-700">
                Nhập đáp số (số nguyên hoặc phân số):
              </label>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={answers[currentQ.id] || ""}
                  onChange={(e) => handleSelectAnswer(e.target.value)}
                  placeholder="Ví dụ: -6"
                  className="w-full max-w-xs px-4 py-2.5 bg-white border-2 border-slate-900 rounded-xl text-base font-mono font-bold text-slate-950 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 pt-2">
              <label className="block text-xs font-mono font-bold text-slate-700">
                Chọn một phương án đúng nhất:
              </label>
              <div className="space-y-2">
                {currentQ.options?.map((opt) => {
                  const isSelected = answers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectAnswer(opt.id)}
                      className={`w-full p-3.5 rounded-xl border-2 text-left text-xs sm:text-sm font-semibold flex items-center justify-between transition-all ${
                        isSelected 
                          ? "border-blue-600 bg-blue-50 text-blue-950 shadow-brutal-sm" 
                          : "border-slate-300 bg-white hover:border-slate-900 text-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-lg border-2 font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-900 bg-slate-50 text-slate-900"
                        }`}>
                          {opt.label}
                        </span>
                        <span className="font-sans">
                          <MathText text={opt.text} />
                        </span>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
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
            className="btn-brutal px-4 py-2.5 rounded-xl bg-white border-2 border-slate-900 text-xs font-mono font-bold text-slate-800 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 shadow-brutal-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Câu trước</span>
          </button>

          {currentIdx === FAST_SCAN_QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={handleSubmit}
              className="btn-brutal px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-black border-2 border-slate-900 shadow-brutal flex items-center gap-1.5"
            >
              <span>Nộp bài & Nhận kết quả</span>
              <CheckCircle2 className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentIdx((prev) => Math.min(FAST_SCAN_QUESTIONS.length - 1, prev + 1))}
              className="btn-brutal px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-mono font-bold border-2 border-slate-900 flex items-center gap-1.5 shadow-brutal-sm"
            >
              <span>Câu kế tiếp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </main>

      {/* 3. Footer */}
      <footer className="py-4 text-center text-xs font-mono text-slate-400">
        Khảo Thí HSA · Hệ thống chẩn đoán nhanh độc lập chuẩn ĐHQGHN
      </footer>

    </div>
  );
}
