"use client";

import React, { useRef } from "react";
import { Question } from "@/types/exam";
import { QuestionRenderer } from "./QuestionRenderer";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  LayoutGrid,
  Send,
  Flag,
  HelpCircle,
} from "lucide-react";

interface MobileSingleQuestionViewProps {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  selectedAnswerId?: string;
  onAnswerSelect: (questionId: string, answerId: string) => void;
  isFlagged: boolean;
  onToggleFlag: (questionId: string) => void;
  onReportQuestion: (question: Question) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenGrid: () => void;
  onOpenPassage?: () => void;
  hasPassage: boolean;
  clusterInfo?: {
    minQNum: number;
    maxQNum: number;
    answeredCount: number;
    totalCount: number;
  };
  instructionText?: string;
  examState: "taking" | "review";
  isLastQuestion: boolean;
  isFirstSection?: boolean;
  isLastSection?: boolean;
  onSubmitOrNextSection: () => void;
  fontSize: "small" | "normal" | "large";
  isAdmin?: boolean;
  reviewKey?: {
    correctAnswerId: string;
    explanation?: string;
    keyImageUrl?: string;
  };
}

export function MobileSingleQuestionView({
  question,
  questionIndex,
  totalQuestions,
  selectedAnswerId,
  onAnswerSelect,
  isFlagged,
  onToggleFlag,
  onReportQuestion,
  onPrev,
  onNext,
  onOpenGrid,
  onOpenPassage,
  hasPassage,
  clusterInfo,
  instructionText,
  examState,
  isLastQuestion,
  isFirstSection = true,
  isLastSection = true,
  onSubmitOrNextSection,
  fontSize,
  isAdmin,
  reviewKey,
}: MobileSingleQuestionViewProps) {
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    // Detect horizontal swipe with minimal vertical drift
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      if (deltaX < 0) {
        // Swiped left -> Next question
        if (!isLastQuestion || (examState === "review" && !isLastSection)) {
          onNext();
        }
      } else {
        // Swiped right -> Previous question
        if (questionIndex > 0 || (examState === "review" && !isFirstSection)) {
          onPrev();
        }
      }
    }
  };

  const isAnswered = Boolean(selectedAnswerId && selectedAnswerId.trim() !== "");

  return (
    <div
      className="flex flex-col min-h-[calc(100vh-140px)] select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Cluster Reading Passage Trigger Pill */}
      {hasPassage && onOpenPassage && (
        <div className="sticky top-20 z-20 mb-3 px-1">
          <button
            type="button"
            onClick={onOpenPassage}
            className="w-full py-2.5 px-3.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl flex items-center justify-between text-[#2563EB] shadow-2xs active:scale-[0.98] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="text-left min-w-0">
                <div className="text-xs font-bold truncate">
                  Ngữ liệu đọc hiểu ({clusterInfo ? `Câu ${clusterInfo.minQNum}–${clusterInfo.maxQNum}` : "Chùm câu"})
                </div>
                <div className="text-[10.5px] text-blue-700">
                  {clusterInfo ? `Đã làm ${clusterInfo.answeredCount}/${clusterInfo.totalCount} câu · Chạm để xem bài đọc` : "Chạm để mở ngữ liệu"}
                </div>
              </div>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-blue-200 text-[#2563EB] shrink-0">
              Xem ngữ liệu
            </span>
          </button>
        </div>
      )}

      {/* Instruction Banner if present */}
      {instructionText && (
        <div className="mb-3 px-1">
          <div className="bg-slate-100 border-l-4 border-[#2563EB] p-2.5 rounded-r-lg text-xs text-slate-700">
            {instructionText}
          </div>
        </div>
      )}

      {/* Active Question Card */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs mb-20">
        <QuestionRenderer
          question={question}
          selectedAnswerId={selectedAnswerId}
          onAnswerSelect={onAnswerSelect}
          showResult={examState === "review"}
          isFlagged={isFlagged}
          onToggleFlag={onToggleFlag}
          onReportQuestion={onReportQuestion}
          isActive={true}
          fontSize={fontSize}
          isAdmin={isAdmin}
          inClusterCard={false}
          reviewKey={reviewKey}
        />
      </div>

      {/* Sticky Bottom Action Bar (Thumb Zone) */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-lg md:hidden">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          {/* Previous Button */}
          <button
            type="button"
            disabled={questionIndex === 0 && (examState === "taking" || isFirstSection)}
            onClick={onPrev}
            className="flex-1 min-h-[46px] px-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-35 disabled:hover:bg-transparent font-bold text-xs flex items-center justify-center gap-1 active:scale-[0.97] transition-colors cursor-pointer"
            aria-label="Câu trước"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          {/* Jump Sheet Grid Button */}
          <button
            type="button"
            onClick={onOpenGrid}
            className="px-3.5 min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300/80 text-slate-800 font-bold text-xs flex flex-col items-center justify-center active:scale-[0.97] transition-colors cursor-pointer shrink-0"
            aria-label="Mở danh sách câu hỏi"
          >
            <span className="flex items-center gap-1">
              <LayoutGrid className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{question.questionNumber}/{totalQuestions}</span>
            </span>
            <span className="text-[9.5px] font-semibold text-slate-600">
              {isAnswered ? "Đã làm" : "Chưa làm"}
            </span>
          </button>

          {/* Next Button or Submit */}
          {isLastQuestion && examState === "taking" ? (
            <button
              type="button"
              onClick={onSubmitOrNextSection}
              className="flex-1 min-h-[46px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center gap-1 shadow-sm active:scale-[0.97] transition-colors cursor-pointer uppercase"
            >
              <span>{isLastSection ? "Nộp bài" : "Phần tiếp"}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isLastQuestion && examState === "review" && isLastSection}
              onClick={onNext}
              className="flex-1 min-h-[46px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white disabled:opacity-35 font-bold text-xs flex items-center justify-center gap-1 shadow-sm active:scale-[0.97] transition-colors cursor-pointer"
              aria-label="Câu tiếp"
            >
              <span>{isLastQuestion && examState === "review" && !isLastSection ? "Phần tiếp" : "Câu tiếp"}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
