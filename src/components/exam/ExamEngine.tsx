"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Exam, Question } from "@/types/exam";
import { QuestionRenderer } from "./QuestionRenderer";
import { SharedContext } from "./SharedContext";
import { ExamNavigator } from "./ExamNavigator";
import { Timer } from "./Timer";
import { ResultSummary } from "./ResultSummary";
import { useAutoSave } from "@/hooks/useAutoSave";
import { WatermarkOverlay } from "./WatermarkOverlay";
import { AntiCheatWrapper } from "./AntiCheatWrapper";
import { 
  Send, 
  ChevronRight, 
  ArrowLeft, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  HelpCircle, 
  BookOpen, 
  RotateCcw
} from "lucide-react";
import Link from "next/link";

interface ExamEngineProps {
  exam: Exam;
}

export function ExamEngine({ exam }: ExamEngineProps) {
  const [examState, setExamState] = useState<"intro" | "taking" | "submitted" | "review">("intro");
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [activeQuestionId, setActiveQuestionId] = useState<string>("");
  const [timeUsedSeconds, setTimeUsedSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [modalAction, setModalAction] = useState<"next-section" | "submit-exam">("next-section");

  const [sectionTimeRemaining, setSectionTimeRemaining] = useState<number | undefined>(undefined);

  const { savedState, isRestored, saveState, clearSavedState } = useAutoSave(exam.id);

  // Restore state from auto-save
  useEffect(() => {
    if (isRestored && savedState && examState === "intro") {
      const confirmRestore = window.confirm(
        "Hệ thống phát hiện bạn có một bài thi đang làm dở. Bạn có muốn tiếp tục làm bài không?"
      );
      if (confirmRestore) {
        setAnswers(savedState.answers || {});
        setFlagged(savedState.flagged || {});
        setCurrentSectionIndex(savedState.currentSectionIndex || 0);
        setSectionTimeRemaining(savedState.timeRemainingSeconds);
        setExamState("taking");
      } else {
        clearSavedState();
      }
    }
  }, [isRestored, savedState, examState, clearSavedState]);

  const currentSection = exam.sections[currentSectionIndex] || exam.sections[0];
  const isLastSection = currentSectionIndex === exam.sections.length - 1;

  // All questions in the whole exam (for final score calculation and full review)
  const allQuestions = useMemo(() => exam.sections.flatMap(s => s.questions), [exam]);

  // Context map
  const contextMap = useMemo(() => {
    const map = new Map();
    exam.sections.forEach(s => {
      s.contexts?.forEach(c => map.set(c.id, c));
    });
    return map;
  }, [exam]);

  // Auto-save effect
  useEffect(() => {
    if (examState === "taking") {
      saveState(
        currentSectionIndex, 
        answers, 
        flagged, 
        sectionTimeRemaining || currentSection.durationMinutes * 60
      );
    }
  }, [answers, flagged, currentSectionIndex, examState, currentSection, sectionTimeRemaining, saveState]);

  const handleAnswer = useCallback((questionId: string, answerId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerId }));
  }, []);

  const handleToggleFlag = useCallback((questionId: string) => {
    setFlagged(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  }, []);

  const handleTimerTick = useCallback((secondsLeft: number) => {
    setSectionTimeRemaining(secondsLeft);
    setTimeUsedSeconds(prev => prev + 1);
  }, []);

  const handleNavigate = (questionId: string) => {
    setActiveQuestionId(questionId);
    const element = document.getElementById(`question-item-${questionId}`);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  // Keyboard Shortcuts (A, B, C, D, 1, 2, 3, 4, F)
  useEffect(() => {
    if (examState !== "taking") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      if (
        document.activeElement?.tagName === "INPUT" || 
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (!activeQuestionId) return;

      const currentQ = currentSection.questions.find(q => q.id === activeQuestionId);
      if (!currentQ) return;

      const key = e.key.toLowerCase();

      // Flag toggle (F)
      if (key === "f") {
        e.preventDefault();
        handleToggleFlag(activeQuestionId);
        return;
      }

      // Options shortcut
      if (currentQ.options && currentQ.options.length > 0) {
        let optionIndex = -1;
        if (key === "a" || key === "1") optionIndex = 0;
        else if (key === "b" || key === "2") optionIndex = 1;
        else if (key === "c" || key === "3") optionIndex = 2;
        else if (key === "d" || key === "4") optionIndex = 3;

        if (optionIndex >= 0 && optionIndex < currentQ.options.length) {
          e.preventDefault();
          handleAnswer(activeQuestionId, currentQ.options[optionIndex].id);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [examState, activeQuestionId, currentSection, handleAnswer, handleToggleFlag]);

  // ScrollSpy to track active question in viewport
  useEffect(() => {
    if (examState !== "taking" && examState !== "review") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id.replace("question-item-", "");
            setActiveQuestionId(id);
          }
        });
      },
      {
        rootMargin: "-20% 0px -50% 0px",
        threshold: 0.1,
      }
    );

    currentSection.questions.forEach((q) => {
      const el = document.getElementById(`question-item-${q.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [examState, currentSectionIndex, currentSection]);

  // Set default active question when section changes
  useEffect(() => {
    if (currentSection.questions.length > 0) {
      setActiveQuestionId(currentSection.questions[0].id);
    }
  }, [currentSectionIndex, currentSection]);

  // Handle section transition
  const handleNextSection = () => {
    if (!isLastSection) {
      setCurrentSectionIndex(prev => prev + 1);
      setSectionTimeRemaining(undefined); // Reset for new section
      setShowConfirmModal(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      handleSubmitExam();
    }
  };

  const handleSubmitExam = () => {
    clearSavedState();
    setExamState("submitted");
    setShowConfirmModal(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Intro Screen
  if (examState === "intro") {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-white rounded-3xl p-8 sm:p-10 shadow-lg border border-slate-200">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
            <Link
              href="/exams"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              title="Quay lại danh sách đề thi"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Phòng Thi Mô Phỏng HSA
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {exam.title}
              </h1>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-100 text-center">
                <Clock className="w-5 h-5 text-blue-600 mx-auto mb-1.5" />
                <div className="text-lg font-black text-slate-900">{exam.durationMinutes} phút</div>
                <div className="text-xs text-slate-500 font-medium">Thời gian thi</div>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100 text-center">
                <BookOpen className="w-5 h-5 text-indigo-600 mx-auto mb-1.5" />
                <div className="text-lg font-black text-slate-900">
                  {allQuestions.length} câu
                </div>
                <div className="text-xs text-slate-500 font-medium">Tổng số câu hỏi</div>
              </div>
              <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-100 text-center col-span-2 sm:col-span-1">
                <Layers className="w-5 h-5 text-purple-600 mx-auto mb-1.5" />
                <div className="text-lg font-black text-slate-900">{exam.sections.length} phần</div>
                <div className="text-xs text-slate-500 font-medium">Cấu trúc đề thi</div>
              </div>
            </div>

            {/* Quy chế thi */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-600 space-y-3">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                Quy chế phòng thi mô phỏng:
              </h3>
              <ul className="space-y-2 list-disc list-inside">
                <li>Bài thi gồm <strong>{exam.sections.length} phần thi độc lập</strong> có đồng hồ đếm ngược riêng.</li>
                <li>Hết thời gian của từng phần, hệ thống sẽ tự động chuyển sang phần tiếp theo và <strong>không thể quay lại</strong> phần trước.</li>
                <li>Bạn có thể dùng phím tắt <strong>A, B, C, D</strong> (hoặc 1, 2, 3, 4) để chọn đáp án và phím <strong>F</strong> để cắm cờ câu hỏi.</li>
                <li>Dữ liệu bài làm được lưu tự động liên tục chống mất bài.</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setExamState("taking")}
              className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Bắt đầu làm bài thi
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Submitted / Results Screen
  if (examState === "submitted") {
    return (
      <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
        <ResultSummary
          exam={exam}
          answers={answers}
          allQuestions={allQuestions}
          timeUsedSeconds={timeUsedSeconds}
          onReview={() => {
            setExamState("review");
            setCurrentSectionIndex(0);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onRetake={() => {
            setAnswers({});
            setFlagged({});
            setCurrentSectionIndex(0);
            setExamState("taking");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>
    );
  }

  // Active Questions for current section
  const sectionQuestions = currentSection.questions;
  const activeQuestion = sectionQuestions.find(q => q.id === activeQuestionId);
  const activeContext = activeQuestion?.contextId ? contextMap.get(activeQuestion.contextId) : null;

  return (
    <AntiCheatWrapper enabled={examState === "taking"}>
      <div className="min-h-screen bg-slate-100/70 flex flex-col selection:bg-blue-500 selection:text-white">
        <WatermarkOverlay studentInfo="HSA-CANDIDATE • PHÒNG THI MÔ PHỎNG" />

        {/* Exam Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs px-4 sm:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Left: Exam Info & Section Switcher */}
            <div className="flex items-center gap-4">
              <Link
                href="/exams"
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                title="Rời khỏi phòng thi"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>

              <div>
                <div className="text-xs font-extrabold uppercase text-blue-600 tracking-wider">
                  {currentSection.title}
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-1">
                  {exam.title}
                </h2>
              </div>
            </div>

            {/* Right: Section Timer & Action Buttons */}
            <div className="flex items-center gap-3">
              {examState === "taking" && (
                <Timer
                  durationMinutes={currentSection.durationMinutes}
                  onTimeUp={() => {
                    alert(`Đã hết thời gian cho ${currentSection.title}! Hệ thống đang chuyển sang phần tiếp theo.`);
                    handleNextSection();
                  }}
                  onTick={handleTimerTick}
                />
              )}

              {examState === "review" ? (
                <button
                  type="button"
                  onClick={() => setExamState("submitted")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Xem lại Bảng điểm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setModalAction(isLastSection ? "submit-exam" : "next-section");
                    setShowConfirmModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  {isLastSection ? (
                    <>
                      <Send className="w-4 h-4" /> Nộp bài thi
                    </>
                  ) : (
                    <>
                      Chuyển phần tiếp theo <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Section Navigation Tabs (When in Review Mode) */}
        {examState === "review" && (
          <div className="bg-slate-200/80 border-b border-slate-300 py-2 px-4 sm:px-8">
            <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
              <span className="text-xs font-bold text-slate-600 mr-2 shrink-0">Chuyển phần xem:</span>
              {exam.sections.map((sec, idx) => (
                <button
                  key={sec.id}
                  onClick={() => setCurrentSectionIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    currentSectionIndex === idx
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {sec.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main 3-Column Exam Simulator Layout */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* CỘT 1 (Sticky Context Reading Comprehension Panel if present) */}
            {activeContext && (
              <div className="lg:col-span-4 sticky top-20 self-start z-20">
                <SharedContext context={activeContext} />
              </div>
            )}

            {/* CỘT 2 (Questions List - Continuous Vertical Scroll) */}
            <div className={activeContext ? "lg:col-span-5 space-y-6" : "lg:col-span-8 space-y-6"}>
              {sectionQuestions.map((q) => (
                <QuestionRenderer
                  key={q.id}
                  question={q}
                  selectedAnswerId={answers[q.id]}
                  onAnswerSelect={handleAnswer}
                  showResult={examState === "review"}
                  isFlagged={Boolean(flagged[q.id])}
                  onToggleFlag={handleToggleFlag}
                  isActive={activeQuestionId === q.id}
                />
              ))}

              {/* Bottom Action inside section */}
              {examState === "taking" && (
                <div className="pt-6 pb-12 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setModalAction(isLastSection ? "submit-exam" : "next-section");
                      setShowConfirmModal(true);
                    }}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    {isLastSection ? (
                      <>
                        <Send className="w-4 h-4" /> Hoàn thành & Nộp toàn bộ bài thi
                      </>
                    ) : (
                      <>
                        Hoàn thành {currentSection.title} & Sang phần tiếp <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* CỘT 3 (OMR Answer Sheet Navigator - Bám dính cuộn theo màn hình) */}
            <div className={`sticky top-20 self-start z-20 ${activeContext ? "lg:col-span-3" : "lg:col-span-4"}`}>
              <ExamNavigator
                questions={sectionQuestions}
                answers={answers}
                flagged={flagged}
                activeQuestionId={activeQuestionId}
                onNavigate={handleNavigate}
                showResults={examState === "review"}
              />
            </div>

          </div>
        </main>

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                <AlertCircle className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                {modalAction === "submit-exam" ? "Xác nhận nộp bài thi?" : `Chuyển sang phần tiếp theo?`}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                {modalAction === "submit-exam"
                  ? "Bạn đã hoàn thành tất cả các phần thi. Sau khi nộp bài, hệ thống sẽ tiến hành chấm điểm và đưa ra bảng phân tích chi tiết."
                  : `Bạn sắp kết thúc ${currentSection.title}. Theo quy chế thi HSA, khi đã chuyển sang phần tiếp theo, bạn sẽ KHÔNG THỂ quay lại phần này.`}
              </p>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
                >
                  Tiếp tục làm bài
                </button>

                <button
                  type="button"
                  onClick={modalAction === "submit-exam" ? handleSubmitExam : handleNextSection}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  {modalAction === "submit-exam" ? "Đồng ý nộp bài" : "Xác nhận chuyển phần"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AntiCheatWrapper>
  );
}
