"use client";

import React, { useEffect, useMemo } from "react";
import { Question } from "@/types/exam";
import { X, Check, Flag, LayoutGrid, CheckCircle2, XCircle } from "lucide-react";

interface MobileQuestionGridSheetProps {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  activeQuestionId: string;
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
  onSelectQuestion: (questionId: string) => void;
  examState: "taking" | "review";
  sectionTitle?: string;
}

export function MobileQuestionGridSheet({
  isOpen,
  onClose,
  questions,
  activeQuestionId,
  answers,
  flagged,
  onSelectQuestion,
  examState,
  sectionTitle,
}: MobileQuestionGridSheetProps) {
  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Stats calculation
  const stats = useMemo(() => {
    let answered = 0;
    let flaggedCount = 0;
    let correctCount = 0;
    let wrongCount = 0;

    questions.forEach((q) => {
      const isAns = Boolean(answers[q.id] && answers[q.id].trim() !== "");
      if (isAns) answered += 1;
      if (flagged[q.id]) flaggedCount += 1;

      if (examState === "review") {
        if (answers[q.id] === q.correctAnswerId) {
          correctCount += 1;
        } else if (isAns) {
          wrongCount += 1;
        }
      }
    });

    return {
      answered,
      unanswered: questions.length - answered,
      flagged: flaggedCount,
      correct: correctCount,
      wrong: wrongCount,
    };
  }, [questions, answers, flagged, examState]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sliding Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="grid-sheet-title"
        className="relative z-10 w-full max-h-[85vh] bg-white rounded-t-2xl shadow-2xl flex flex-col border-t border-slate-200 animate-in slide-in-from-bottom duration-300"
      >
        {/* Drag handle */}
        <div className="pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing">
          <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
        </div>

        {/* Header Bar */}
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 text-[#0F766E] flex items-center justify-center shrink-0">
              <LayoutGrid className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="grid-sheet-title"
                className="text-sm font-bold text-slate-900 truncate"
              >
                Bảng chuyển câu hỏi ({questions.length} câu)
              </h2>
              {sectionTitle && (
                <p className="text-[11px] text-slate-500 truncate">
                  {sectionTitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng câu hỏi"
            className="w-10 h-10 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Badges & Legend */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          {examState === "review" ? (
            <div className="flex items-center gap-2 font-medium">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Đúng: {stats.correct}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-100 text-rose-800">
                <XCircle className="w-3.5 h-3.5" />
                Sai: {stats.wrong}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-200 text-slate-700">
                Bỏ qua: {stats.unanswered}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 font-medium">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-semibold">
                <Check className="w-3 h-3" />
                Đã làm: {stats.answered}/{questions.length}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">
                Chưa làm: {stats.unanswered}
              </span>
              {stats.flagged > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-semibold">
                  <Flag className="w-3 h-3 fill-amber-500 text-amber-500" />
                  Đánh dấu: {stats.flagged}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Question Numbers Grid (5 columns on mobile) */}
        <div className="flex-1 overflow-y-auto p-4 overscroll-contain">
          <div className="grid grid-cols-5 gap-2.5">
            {questions.map((q) => {
              const isAnswered = Boolean(answers[q.id] && answers[q.id].trim() !== "");
              const isFlagged = Boolean(flagged[q.id]);
              const isCurrent = activeQuestionId === q.id;
              const isCorrect = answers[q.id] === q.correctAnswerId;

              let btnStyle = "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200";

              if (examState === "review") {
                if (isCorrect) {
                  btnStyle = "bg-emerald-600 text-white border-emerald-700 shadow-xs";
                } else if (isAnswered) {
                  btnStyle = "bg-rose-600 text-white border-rose-700 shadow-xs";
                }
              } else {
                if (isFlagged) {
                  btnStyle = "bg-amber-500 text-white border-amber-600 shadow-xs";
                } else if (isAnswered) {
                  btnStyle = "bg-[#0F766E] text-white border-[#0D625B] shadow-xs";
                }
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    onSelectQuestion(q.id);
                    onClose();
                  }}
                  className={`min-h-[48px] rounded-xl border font-bold text-sm flex flex-col items-center justify-center relative transition-all active:scale-95 cursor-pointer ${btnStyle} ${
                    isCurrent ? "ring-2 ring-slate-900 ring-offset-2 font-black" : ""
                  }`}
                  aria-label={`Chuyển tới câu ${q.questionNumber}`}
                >
                  <span>{q.questionNumber}</span>
                  {isFlagged && examState === "taking" && (
                    <span className="absolute top-1 right-1">
                      <Flag className="w-2.5 h-2.5 fill-white text-white" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] flex items-center justify-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-white text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Đóng bảng
          </button>
        </div>
      </div>
    </div>
  );
}
