"use client";

import React, { useState } from "react";
import { MicroAntidoteQuestion } from "@/types/autopsy";
import { MathText } from "@/components/ui/MathText";
import { 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  RotateCcw, 
  ShieldCheck, 
  Sparkles,
} from "lucide-react";
import { AccessibleDialog, AccessibleDialogTitle } from "@/components/ui/AccessibleDialog";
import { SolutionRenderer } from "@/components/exam/SolutionRenderer";

interface MicroAntidoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: MicroAntidoteQuestion[];
  skillName?: string;
  onMastered?: () => void;
  initialSubmitted?: boolean;
}

export function MicroAntidoteModal({
  isOpen,
  onClose,
  questions,
  skillName = "Kỹ năng khắc phục bẫy",
  onMastered,
  initialSubmitted,
}: MicroAntidoteModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<number, boolean>>({});
  const [isCompleted, setIsCompleted] = useState(false);

  if (!questions || questions.length === 0) return null;

  const currentQ = questions[currentIndex] || questions[0];
  const userChoice = selectedAnswers[currentIndex];
  const isSubmitted =
    submittedQuestions[currentIndex] !== undefined
      ? Boolean(submittedQuestions[currentIndex])
      : Boolean(initialSubmitted ?? typeof window === "undefined");
  const isCorrect = isSubmitted && userChoice === currentQ.correctAnswerId;

  // Compute overall score
  const correctCount = Object.keys(submittedQuestions).filter(
    (idxStr) => {
      const idx = parseInt(idxStr, 10);
      return selectedAnswers[idx] === questions[idx]?.correctAnswerId;
    }
  ).length;

  const handleSelectOption = (optId: string) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentIndex]: optId }));
  };

  const handleCheckAnswer = () => {
    if (!userChoice) return;
    setSubmittedQuestions((prev) => ({ ...prev, [currentIndex]: true }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
      if (correctCount >= 2 && onMastered) {
        onMastered();
      }
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmittedQuestions({});
    setIsCompleted(false);
  };

  return (
    <AccessibleDialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      maxWidthClassName="max-w-2xl"
      panelClassName="max-h-[90vh]"
    >
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <AccessibleDialogTitle className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <span>Bài Luyện Phản Xạ Chống Bẫy</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200 font-semibold">
                  3 Câu Phản Xạ
                </span>
              </AccessibleDialogTitle>
              <p className="text-xs text-slate-600 line-clamp-1">{skillName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {!isCompleted ? (
            <>
              {/* Progress step bar */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-600">
                  Câu hỏi {currentIndex + 1} / {questions.length}
                </span>
                <div className="flex gap-1.5">
                  {questions.map((_, i) => {
                    const submitted = submittedQuestions[i];
                    const correct = submitted && selectedAnswers[i] === questions[i].correctAnswerId;
                    return (
                      <span
                        key={i}
                        className={`w-7 h-2 rounded-full transition-all ${
                          i === currentIndex
                            ? "bg-blue-600 ring-2 ring-blue-300"
                            : submitted
                            ? correct
                              ? "bg-emerald-500"
                              : "bg-rose-500"
                            : "bg-slate-200"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Trap warning callout */}
              {currentQ.trapWarning && (
                <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800 leading-relaxed font-medium">
                    <strong className="text-amber-900 font-bold">Cảnh báo bẫy: </strong>
                    <MathText text={currentQ.trapWarning} />
                  </p>
                </div>
              )}

              {/* Question Text */}
              <div className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                <MathText text={currentQ.text} />
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {currentQ.options.map((opt) => {
                  const isSelected = userChoice === opt.id;
                  let optStyle = "bg-white border-slate-200 hover:border-slate-300 text-slate-800";
                  
                  if (isSelected) {
                    optStyle = "bg-blue-50 border-blue-500 text-blue-900 ring-1 ring-blue-500 font-medium";
                  }

                  if (isSubmitted) {
                    if (opt.id === currentQ.correctAnswerId) {
                      optStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
                    } else if (isSelected && !isCorrect) {
                      optStyle = "bg-rose-50 border-rose-500 text-rose-900";
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between text-sm ${optStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs uppercase ${
                          isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                        }`}>
                          {opt.id}
                        </span>
                        <span>
                          <MathText text={opt.text} />
                        </span>
                      </div>
                      {isSubmitted && opt.id === currentQ.correctAnswerId && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation (when submitted) */}
              {isSubmitted && (
                <div className={`p-4 rounded-xl border animate-in fade-in duration-200 space-y-2 ${
                  isCorrect ? "bg-emerald-50/70 border-emerald-200" : "bg-slate-50 border-slate-200"
                }`}>
                  {userChoice && (
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <X className="w-4 h-4 text-rose-600" />
                      )}
                      <span className={`text-xs font-bold ${isCorrect ? "text-emerald-800" : "text-rose-800"}`}>
                        {isCorrect ? "Chính xác! Bạn đã né được bẫy thành công." : "Chưa chính xác! Xem kỹ phân tích bên dưới."}
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-slate-700 leading-relaxed">
                    <SolutionRenderer
                      solutionText={currentQ.explanation}
                      hsiSolution={(currentQ as any).hsi_solution ?? (currentQ as any).hsiSolution ?? null}
                      verificationStatus={(currentQ as any).verificationStatus}
                      figures={(currentQ as any).figures}
                      diagram={(currentQ as any).diagram}
                    />
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Completed Screen */
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                <ShieldCheck className="w-9 h-9" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-bold text-slate-900">
                  {correctCount === questions.length
                    ? "Xuất sắc! Bạn đã miễn nhiễm hoàn toàn"
                    : `Bạn đã hoàn thành liều vắc-xin (${correctCount}/${questions.length})`}
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  {correctCount === questions.length
                    ? "Tất cả các câu hỏi bẫy đều được bạn nhận diện và hóa giải chính xác. Trạng thái đã được cập nhật vào Sổ lỗi."
                    : "Luyện thêm một lần nữa để khắc cốt ghi tâm phản xạ nhận diện bẫy của người ra đề ĐHQGHN."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          {!isCompleted ? (
            <>
              <span className="text-xs text-slate-400">
                {!userChoice ? "Vui lòng chọn 1 đáp án" : isSubmitted ? "Xem giải thích và tiếp tục" : "Bấm kiểm tra để xem kết quả"}
              </span>
              <div className="flex gap-2">
                {!isSubmitted ? (
                  <button
                    type="button"
                    disabled={!userChoice}
                    onClick={handleCheckAnswer}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    Kiểm Tra Đáp Án
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    {currentIndex < questions.length - 1 ? "Câu Tiếp Theo" : "Xem Tổng Kết"}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-between">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Luyện Lại 3 Câu Này
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors shadow-xs cursor-pointer"
              >
                Đóng &amp; Quay Về Báo Cáo
              </button>
            </div>
          )}
        </div>
    </AccessibleDialog>
  );
}
