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
    <div className="bg-[#FAF9F5] rounded-2xl border border-[#E7E5E4] shadow-sm flex flex-col overflow-hidden max-h-[calc(100vh-5.5rem)]">
      {/* Header Summary */}
      <div className="p-4 border-b border-[#E7E5E4] bg-[#F2EFE9] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#141413]">
            Phiếu trả lời
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-[#047857] tabular-nums">
              {stats.answered}/{stats.total} câu ({percentage}%)
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg bg-[#E7E5E4] hover:bg-[#D6D3D1] text-[#141413] transition-colors cursor-pointer"
                title="Đóng phiếu trả lời"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-[#E7E5E4] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#047857] transition-all duration-200 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-[#E7E5E4]/70 rounded-xl text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "all" ? "bg-white text-[#141413] shadow-2xs" : "text-[#57534E] hover:text-[#141413]"
            }`}
          >
            Tất cả ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setFilter("answered")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "answered" ? "bg-[#047857] text-white shadow-2xs" : "text-[#57534E] hover:text-[#141413]"
            }`}
          >
            Đã làm ({stats.answered})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unanswered")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "unanswered" ? "bg-white text-[#141413] shadow-2xs" : "text-[#57534E] hover:text-[#141413]"
            }`}
          >
            Chưa ({stats.unanswered})
          </button>
          <button
            type="button"
            onClick={() => setFilter("flagged")}
            className={`py-1 rounded-lg transition-all text-center cursor-pointer ${
              filter === "flagged" ? "bg-[#C96442] text-white shadow-2xs" : "text-[#57534E] hover:text-[#141413]"
            }`}
          >
            Cờ ({stats.flagged})
          </button>
        </div>
      </div>

      {/* Grid of Question Numbers */}
      <div className="p-4 overflow-y-auto flex-1 custom-scrollbar">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-6 text-xs text-[#6B7280] font-semibold">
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

              let btnClass = "bg-white text-[#141413] border-[#D6D3D1] hover:border-[#047857] hover:bg-[#F2EFE9]";

              if (isAnswered) {
                btnClass = "bg-[#047857] text-white font-extrabold border-[#047857] shadow-2xs";
              }

              if (showResults) {
                if (isCorrect) {
                  btnClass = "bg-[#047857] text-white font-bold border-[#047857]";
                } else if (isWrong) {
                  btnClass = "bg-[#DC2626] text-white font-bold border-[#DC2626]";
                } else {
                  btnClass = "bg-[#F2EFE9] text-[#6B7280] border-[#E7E5E4]";
                }
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleSelectQuestion(q.id)}
                  className={`relative h-10 w-full rounded-xl text-xs sm:text-sm font-bold transition-all border flex items-center justify-center cursor-pointer ${btnClass} ${
                    isActive ? "ring-2 ring-offset-1 ring-[#141413] font-black z-10" : ""
                  } ${isFlag && !isAnswered ? "border-[#C96442] bg-[#C96442]/15 text-[#9A4326]" : ""}`}
                  title={`Câu ${q.questionNumber}`}
                >
                  {q.questionNumber}

                  {/* Flag indicator */}
                  {isFlag && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#C96442] border border-white rounded-full flex items-center justify-center text-white">
                      <Flag className="w-2 h-2 fill-white" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-[#E7E5E4] bg-[#F2EFE9] text-[11px] text-[#57534E] font-medium flex items-center justify-between">
        <span>Phím <strong>A, B, C, D</strong>: chọn đáp án</span>
        <span>Phím <strong>F</strong>: cắm cờ</span>
      </div>
    </div>
  );
});
