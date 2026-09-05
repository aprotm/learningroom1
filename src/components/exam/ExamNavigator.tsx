"use client";

import React, { useMemo, useState } from "react";
import { Question } from "@/types/exam";
import { X, Filter, Flag, CheckCircle2, Circle } from "lucide-react";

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
  const [filter, setFilter] = useState<"all" | "answered" | "unanswered" | "flagged">("all");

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

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const isAns = Boolean(answers[q.id] && answers[q.id].trim() !== "");
      const isFlg = Boolean(flagged[q.id]);
      if (filter === "answered") return isAns;
      if (filter === "unanswered") return !isAns;
      if (filter === "flagged") return isFlg;
      return true;
    });
  }, [questions, answers, flagged, filter]);

  const handleSelectQuestion = (qId: string) => {
    onNavigate(qId);
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm flex flex-col overflow-hidden max-h-[calc(100vh-5.5rem)]">
      {/* Header Summary */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/70 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            📝 Phiếu Trả Lời (OMR)
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-blue-600">
              {stats.answered}/{stats.total} câu ({percentage}%)
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors cursor-pointer"
                title="Đóng bảng OMR"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 transition-all duration-200 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* OMR Filter Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-200/70 rounded-xl text-[11px] font-black">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tất cả ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setFilter("answered")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "answered" ? "bg-blue-600 text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Đã làm ({stats.answered})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unanswered")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "unanswered" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Chưa ({stats.unanswered})
          </button>
          <button
            type="button"
            onClick={() => setFilter("flagged")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "flagged" ? "bg-amber-400 text-amber-950 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Cờ ({stats.flagged})
          </button>
        </div>
      </div>

      {/* Grid of Question Numbers */}
      <div className="p-4 overflow-y-auto flex-1 custom-scrollbar">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400 font-semibold">
            Không có câu hỏi nào trong mục này.
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {filteredQuestions.map((q) => {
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
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 border-2 border-white rounded-full flex items-center justify-center text-[8px] font-black text-amber-950">
                      ★
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-500 font-medium flex items-center justify-between">
        <span>💡 Bấm phím <strong>A,B,C,D</strong> để chọn</span>
        <span>Phím <strong>F</strong>: cắm cờ</span>
      </div>
    </div>
  );
});
