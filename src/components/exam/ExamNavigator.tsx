"use client";

import React, { useMemo } from "react";
import { Question } from "@/types/exam";
import { X } from "lucide-react";

interface ExamNavigatorProps {
  questions: Question[];
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
  activeQuestionId: string;
  onNavigate: (questionId: string) => void;
  showResults?: boolean;
  onClose?: () => void;
}

export const ExamNavigator = React.memo(function ExamNavigator({
  questions,
  answers,
  flagged,
  activeQuestionId,
  onNavigate,
  showResults = false,
  onClose,
}: ExamNavigatorProps) {
  // Compute progress statistics
  const stats = useMemo(() => {
    let answered = 0;
    let flaggedCount = 0;
    let correct = 0;

    questions.forEach((q) => {
      const ans = answers[q.id];
      if (ans && ans.trim() !== "") {
        answered++;
        if (showResults && ans === q.correctAnswerId) {
          correct++;
        }
      }
      if (flagged[q.id]) {
        flaggedCount++;
      }
    });

    return {
      total: questions.length,
      answered,
      unanswered: questions.length - answered,
      flagged: flaggedCount,
      correct,
    };
  }, [questions, answers, flagged, showResults]);

  const percentage = Math.round((stats.answered / stats.total) * 100) || 0;

  const handleSelectQuestion = (qId: string) => {
    onNavigate(qId);
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm flex flex-col overflow-hidden max-h-[calc(100vh-6rem)]">
      {/* Header Summary */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-900">
              Phiếu Trả Lời (OMR)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-blue-600">
              {stats.answered}/{stats.total} câu ({percentage}%)
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors"
                title="Đóng bảng OMR"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
          <div 
            className="h-full bg-blue-600 transition-all duration-200 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Minimal Legend */}
        <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold text-slate-600 pt-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-blue-600 inline-block shrink-0" />
            <span>Đã làm ({stats.answered})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-white border border-slate-300 inline-block shrink-0" />
            <span>Chưa làm ({stats.unanswered})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-amber-100 border border-amber-400 inline-block shrink-0" />
            <span>Cắm cờ ({stats.flagged})</span>
          </div>
        </div>
      </div>

      {/* Grid of Question Numbers */}
      <div className="p-4 overflow-y-auto flex-1 custom-scrollbar">
        <div className="grid grid-cols-5 sm:grid-cols-5 gap-2">
          {questions.map((q) => {
            const isAnswered = Boolean(answers[q.id] && answers[q.id].trim() !== "");
            const isFlag = Boolean(flagged[q.id]);
            const isActive = activeQuestionId === q.id;
            const isCorrect = showResults && answers[q.id] === q.correctAnswerId;
            const isWrong = showResults && isAnswered && !isCorrect;

            let btnClass = "bg-white text-slate-800 border-slate-300 hover:border-blue-400 hover:bg-slate-50";

            if (isAnswered) {
              btnClass = "bg-blue-600 text-white font-extrabold border-blue-600 shadow-2xs";
            }

            if (showResults) {
              if (isCorrect) {
                btnClass = "bg-emerald-600 text-white font-bold border-emerald-600";
              } else if (isWrong) {
                btnClass = "bg-rose-600 text-white font-bold border-rose-600";
              } else {
                btnClass = "bg-slate-50 text-slate-400 border-slate-200";
              }
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuestion(q.id)}
                className={`relative h-10 w-full rounded-xl text-xs sm:text-sm font-black transition-all border flex items-center justify-center cursor-pointer ${btnClass} ${
                  isActive ? "ring-2 ring-offset-1 ring-blue-500 font-black scale-105 z-10" : ""
                } ${isFlag && !isAnswered ? "border-amber-400 bg-amber-50 text-amber-950" : ""}`}
                title={`Câu ${q.questionNumber}`}
              >
                {q.questionNumber}

                {/* Flag indicator */}
                {isFlag && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 border border-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});
