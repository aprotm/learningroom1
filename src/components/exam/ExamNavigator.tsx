"use client";

import React, { useMemo } from "react";
import { Question } from "@/types/exam";
import { Flag, CheckCircle2, Circle } from "lucide-react";

interface ExamNavigatorProps {
  questions: Question[];
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
  activeQuestionId: string;
  onNavigate: (questionId: string) => void;
  showResults?: boolean;
}

export function ExamNavigator({
  questions,
  answers,
  flagged,
  activeQuestionId,
  onNavigate,
  showResults = false,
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

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm flex flex-col overflow-hidden max-h-[calc(100vh-6rem)]">
      {/* Header Summary */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Phiếu trả lời OMR
          </span>
          <span className="text-xs font-bold text-blue-600">
            {stats.answered}/{stats.total} câu ({percentage}%)
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
          <div 
            className="h-full bg-blue-600 transition-all duration-300 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Status Legend */}
        <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold text-slate-500 pt-1">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
            <span>Đã làm ({stats.answered})</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block" />
            <span>Chưa làm ({stats.unanswered})</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
            <span>Cắm cờ ({stats.flagged})</span>
          </div>
        </div>
      </div>

      {/* Grid of Question Numbers */}
      <div className="p-4 overflow-y-auto flex-1 custom-scrollbar">
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q) => {
            const isAnswered = Boolean(answers[q.id] && answers[q.id].trim() !== "");
            const isFlag = Boolean(flagged[q.id]);
            const isActive = activeQuestionId === q.id;
            const isCorrect = showResults && answers[q.id] === q.correctAnswerId;
            const isWrong = showResults && isAnswered && !isCorrect;

            let btnClass = "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200";

            if (isAnswered) {
              btnClass = "bg-blue-600 text-white font-bold hover:bg-blue-700 border-blue-700 shadow-xs";
            }

            if (showResults) {
              if (isCorrect) {
                btnClass = "bg-emerald-600 text-white font-bold border-emerald-700";
              } else if (isWrong) {
                btnClass = "bg-rose-600 text-white font-bold border-rose-700";
              } else {
                btnClass = "bg-slate-100 text-slate-400 border-slate-200";
              }
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onNavigate(q.id)}
                className={`relative h-10 w-full rounded-xl text-xs font-bold transition-all border flex items-center justify-center cursor-pointer ${btnClass} ${
                  isActive ? "ring-2 ring-offset-1 ring-blue-500 scale-105 z-10" : ""
                }`}
                title={`Câu ${q.questionNumber}`}
              >
                {q.questionNumber}

                {/* Flag Icon Indicator */}
                {isFlag && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 border-2 border-white rounded-full flex items-center justify-center shadow-xs">
                    <span className="w-1.5 h-1.5 bg-amber-900 rounded-full" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
