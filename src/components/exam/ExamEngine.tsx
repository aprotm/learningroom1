"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Exam, Question, Context } from "@/types/exam";
import { QuestionRenderer } from "./QuestionRenderer";
import { ExamNavigator } from "./ExamNavigator";
import { Timer } from "./Timer";
import { ResultSummary } from "./ResultSummary";
import { useAutoSave } from "@/hooks/useAutoSave";
import { WatermarkOverlay } from "./WatermarkOverlay";
import { AntiCheatWrapper } from "./AntiCheatWrapper";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
import { 
  Send, 
  ChevronRight, 
  ArrowLeft, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  BookOpen, 
  RotateCcw,
  Sparkles,
  HelpCircle,
  ShieldAlert
} from "lucide-react";
import Link from "next/link";

interface ExamEngineProps {
  exam: Exam;
  isAdmin?: boolean;
}

export function ExamEngine({ exam, isAdmin = false }: ExamEngineProps) {
  const [examState, setExamState] = useState<"intro" | "taking" | "submitted" | "review">("intro");
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [activeQuestionId, setActiveQuestionId] = useState<string>("");
  const [timeUsedSeconds, setTimeUsedSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [modalAction, setModalAction] = useState<"next-section" | "submit-exam">("next-section");

  // Pre-Exam Subject Group Selector State for Part 3
  const [selectedGroup, setSelectedGroup] = useState<"group-1" | "group-2" | "group-3">("group-1");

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

  // Context map for passage lookup
  const contextMap = useMemo(() => {
    const map = new Map<string, Context>();
    exam.sections.forEach(s => {
      s.contexts?.forEach(c => map.set(c.id, c));
    });
    return map;
  }, [exam]);

  const timeRemainingRef = useRef<number>(sectionTimeRemaining || currentSection.durationMinutes * 60);

  // Auto-save effect (Debounced, Zero lag)
  useEffect(() => {
    if (examState === "taking") {
      const handler = setTimeout(() => {
        saveState(
          currentSectionIndex, 
          answers, 
          flagged, 
          timeRemainingRef.current
        );
      }, 500);
      return () => clearTimeout(handler);
    }
  }, [answers, flagged, currentSectionIndex, examState, saveState]);

  const handleAnswer = useCallback((questionId: string, answerId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerId }));
  }, []);

  const handleToggleFlag = useCallback((questionId: string) => {
    setFlagged(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  }, []);

  const handleTimerTick = useCallback((secondsLeft: number) => {
    timeRemainingRef.current = secondsLeft;
  }, []);

  const handleNavigate = useCallback((questionId: string) => {
    setActiveQuestionId(questionId);
    const element = document.getElementById(`question-item-${questionId}`);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, []);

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

  // Group current section questions into Display Blocks (Single vs Unified Group Box)
  const displayBlocks = useMemo(() => {
    const blocks: Array<{
      type: "single" | "group";
      context?: Context;
      questions: Question[];
    }> = [];

    const groupMap = new Map<string, { context?: Context; questions: Question[] }>();

    for (const q of currentSection.questions) {
      if (q.contextId) {
        let existing = groupMap.get(q.contextId);
        if (!existing) {
          existing = {
            context: contextMap.get(q.contextId),
            questions: [],
          };
          groupMap.set(q.contextId, existing);
          blocks.push({
            type: "group",
            context: existing.context,
            questions: existing.questions,
          });
        }
        existing.questions.push(q);
      } else {
        blocks.push({
          type: "single",
          questions: [q],
        });
      }
    }

    return blocks;
  }, [currentSection, contextMap]);

  // 1. PRE-EXAM SELECTION MODAL & INTRO SCREEN
  if (examState === "intro") {
    const isFullExam = exam.category === "full" || exam.sections.length >= 3;

    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center font-sans">
        <div className="max-w-2xl w-full bg-white rounded-3xl p-6 sm:p-9 shadow-lg border border-slate-200 space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <Link
              href="/exams"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
              title="Quay lại danh sách đề thi"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block">
                Phòng Thi Mô Phỏng ĐGNL ĐHQGHN (HSA)
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {exam.title}
              </h1>
            </div>
          </div>

          {/* Cấu trúc thời gian & số câu */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 text-center">
              <Clock className="w-4 h-4 text-blue-600 mx-auto mb-1" />
              <div className="text-base font-black text-slate-900">{exam.durationMinutes} phút</div>
              <div className="text-[11px] text-slate-500 font-medium">Thời gian thi</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-center">
              <BookOpen className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
              <div className="text-base font-black text-slate-900">{allQuestions.length} câu</div>
              <div className="text-[11px] text-slate-500 font-medium">Tổng câu hỏi</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 text-center">
              <Layers className="w-4 h-4 text-purple-600 mx-auto mb-1" />
              <div className="text-base font-black text-slate-900">{exam.sections.length} phần</div>
              <div className="text-[11px] text-slate-500 font-medium">Cấu trúc đề</div>
            </div>
          </div>

          {/* PRE-EXAM SUBJECT GROUP SELECTOR (CHO PHẦN 3 ĐỀ FULL HSA) */}
          {isFullExam && (
            <div className="p-5 rounded-2xl bg-purple-50/50 border-2 border-purple-200 space-y-3.5">
              <div>
                <h3 className="font-black text-sm text-purple-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-600" /> Chọn Tổ Hợp Môn Thi Phần 3 (Tự Chọn)
                </h3>
                <p className="text-xs text-purple-800/80 mt-1 leading-relaxed italic font-medium">
                  (*) Lưu ý: Do giới hạn dữ liệu kho đề thi hiện tại, hệ thống hỗ trợ 3 tổ hợp môn cố định dưới đây cho Phần 3. Các tổ hợp tự do khác sẽ được cập nhật sau.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  onClick={() => setSelectedGroup("group-1")}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedGroup === "group-1"
                      ? "border-purple-600 bg-white ring-2 ring-purple-200 shadow-2xs"
                      : "border-purple-100 bg-white/70 hover:bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="subject-group"
                    checked={selectedGroup === "group-1"}
                    onChange={() => setSelectedGroup("group-1")}
                    className="w-4 h-4 text-purple-600"
                  />
                  <div className="flex-1 text-xs">
                    <strong className="text-slate-900 block font-extrabold">Nhóm 1: Tiếng Anh (50 câu)</strong>
                    <span className="text-slate-500">Đọc hiểu, ngữ pháp và hoàn thành câu (Thời gian: 60 phút)</span>
                  </div>
                </label>

                <label
                  onClick={() => setSelectedGroup("group-2")}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedGroup === "group-2"
                      ? "border-purple-600 bg-white ring-2 ring-purple-200 shadow-2xs"
                      : "border-purple-100 bg-white/70 hover:bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="subject-group"
                    checked={selectedGroup === "group-2"}
                    onChange={() => setSelectedGroup("group-2")}
                    className="w-4 h-4 text-purple-600"
                  />
                  <div className="flex-1 text-xs">
                    <strong className="text-slate-900 block font-extrabold">Nhóm 2: Vật lý, Hóa học, Sinh học (50 câu)</strong>
                    <span className="text-slate-500">Khoa học tự nhiên chuyên sâu (Thời gian: 60 phút)</span>
                  </div>
                </label>

                <label
                  onClick={() => setSelectedGroup("group-3")}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedGroup === "group-3"
                      ? "border-purple-600 bg-white ring-2 ring-purple-200 shadow-2xs"
                      : "border-purple-100 bg-white/70 hover:bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="subject-group"
                    checked={selectedGroup === "group-3"}
                    onChange={() => setSelectedGroup("group-3")}
                    className="w-4 h-4 text-purple-600"
                  />
                  <div className="flex-1 text-xs">
                    <strong className="text-slate-900 block font-extrabold">Nhóm 3: Sinh học, Lịch sử, Địa lí (50 câu)</strong>
                    <span className="text-slate-500">Khoa học xã hội & đời sống (Thời gian: 60 phút)</span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Quy chế thi */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
            <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-500" /> Quy định phòng thi trực tuyến:
            </h4>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Mỗi phần thi có đồng hồ đếm ngược độc lập. Hết giờ từng phần hệ thống sẽ tự động khóa và chuyển phần tiếp theo.</li>
              <li>Dùng phím tắt <strong>A, B, C, D</strong> để chọn đáp án và phím <strong>F</strong> để cắm cờ câu hỏi.</li>
              <li>Hệ thống chống gian lận tự động cảnh báo khi rời màn hình thi.</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setExamState("taking")}
            className="w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-xs hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Bắt đầu làm bài thi (Tính giờ Phần 1 - 75 phút)
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // 2. SUBMITTED / RESULTS SCREEN
  if (examState === "submitted") {
    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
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

  // 3. MAIN EXAM TAKING & REVIEW SCREEN (EXPANDED FULL-WIDTH & VERTICAL SINGLE-BOX PASSAGE)
  return (
    <AntiCheatWrapper enabled={examState === "taking" && !isAdmin} isAdmin={isAdmin}>
      <div className="min-h-screen bg-slate-100/70 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
        <WatermarkOverlay studentInfo="HSA-CANDIDATE • PHÒNG THI MÔ PHỎNG" />

        {/* Exam Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-2xs px-4 sm:px-6 py-2.5">
          <div className="max-w-[1720px] w-full mx-auto flex items-center justify-between gap-4">
            {/* Left: Exam Info */}
            <div className="flex items-center gap-3">
              <Link
                href="/exams"
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                title="Rời khỏi phòng thi"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>

              <div>
                <div className="text-xs font-black uppercase text-blue-600 tracking-wider">
                  {currentSection.title}
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-1">
                  {exam.title}
                </h2>
              </div>
            </div>

            {/* Right: Timer & Action Buttons */}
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black shadow-xs hover:shadow transition-all cursor-pointer"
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
          <div className="bg-slate-200/80 border-b border-slate-300 py-2 px-4 sm:px-6">
            <div className="max-w-[1720px] w-full mx-auto flex items-center gap-2 overflow-x-auto">
              <span className="text-xs font-bold text-slate-600 mr-2 shrink-0">Chuyển phần xem:</span>
              {exam.sections.map((sec, idx) => (
                <button
                  key={sec.id}
                  onClick={() => setCurrentSectionIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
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

        {/* Main Layout: Near Full-Width (75% Questions on Left, 25% OMR on Right) */}
        <main className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 py-4 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* CỘT TRÁI (75%): Danh sách câu hỏi cuộn dọc liên tục */}
            <div className="lg:col-span-9 space-y-5">
              {displayBlocks.map((block, bIdx) => {
                // TRƯỜNG HỢP 1: CHÙM ĐỌC HIỂU (Gom bài đọc và câu con vào CHUNG 1 KHUNG DỌC)
                if (block.type === "group" && block.context) {
                  const minQNum = block.questions[0]?.questionNumber;
                  const maxQNum = block.questions[block.questions.length - 1]?.questionNumber;

                  return (
                    <div
                      key={`group-unified-block-${block.context.id || bIdx}`}
                      className="bg-white rounded-2xl border-2 border-purple-200/90 p-5 sm:p-6 shadow-2xs space-y-5"
                    >
                      {/* Header khối đọc hiểu */}
                      <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-100 text-purple-900 text-xs font-black uppercase tracking-wider">
                          <BookOpen className="w-3.5 h-3.5 text-purple-700" />
                          ĐỌC HIỂU VĂN BẢN (Câu {minQNum} - Câu {maxQNum})
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">
                          {block.questions.length} câu hỏi liên quan
                        </span>
                      </div>

                      {/* Nửa trên: Bài đọc hiểu / Ngữ liệu chung */}
                      <div className="bg-neutral-50 p-4 sm:p-5 rounded-xl border border-neutral-200/80 text-slate-900 leading-relaxed font-sans prose max-w-none text-[14px] sm:text-[15px]">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}
                        >
                          {block.context.text}
                        </ReactMarkdown>

                        {block.context.imageUrl && (
                          <div className="mt-3 p-2 bg-white rounded-lg border border-neutral-200 inline-block max-w-md">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={block.context.imageUrl} alt="Hình ảnh ngữ cảnh" className="rounded max-w-full h-auto" />
                          </div>
                        )}
                      </div>

                      {/* Nửa dưới: Danh sách các câu hỏi con xếp nối tiếp theo chiều dọc */}
                      <div className="space-y-4 pt-1">
                        {block.questions.map((q) => (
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
                      </div>
                    </div>
                  );
                }

                // TRƯỜNG HỢP 2: CÂU HỎI ĐƠN LẺ
                const singleQ = block.questions[0];
                return (
                  <QuestionRenderer
                    key={singleQ.id}
                    question={singleQ}
                    selectedAnswerId={answers[singleQ.id]}
                    onAnswerSelect={handleAnswer}
                    showResult={examState === "review"}
                    isFlagged={Boolean(flagged[singleQ.id])}
                    onToggleFlag={handleToggleFlag}
                    isActive={activeQuestionId === singleQ.id}
                  />
                );
              })}

              {/* Nút chuyển phần / Nộp bài ở cuối trang */}
              {examState === "taking" && (
                <div className="pt-4 pb-12 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setModalAction(isLastSection ? "submit-exam" : "next-section");
                      setShowConfirmModal(true);
                    }}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-xs hover:shadow transition-all cursor-pointer"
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

            {/* CỘT PHẢI (25%): Phiếu trả lời OMR Navigator (Bám dính màn hình) */}
            <div className="lg:col-span-3 sticky top-16 self-start z-20">
              <ExamNavigator
                questions={currentSection.questions}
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
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
              <h3 className="text-lg font-black text-slate-900 mb-2">
                {modalAction === "submit-exam" ? "Xác nhận nộp bài thi?" : "Chuyển sang phần tiếp theo?"}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-6">
                {modalAction === "submit-exam"
                  ? "Bạn có chắc chắn muốn nộp toàn bộ bài thi? Sau khi nộp, hệ thống sẽ chấm điểm chuẩn hóa và hiển thị lời giải chi tiết."
                  : `Bạn có chắc chắn muốn kết thúc ${currentSection.title}? Sau khi chuyển phần, bạn sẽ KHÔNG THỂ QUAY LẠI chỉnh sửa câu trả lời của phần này.`}
              </p>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Tiếp tục làm bài
                </button>
                <button
                  type="button"
                  onClick={handleNextSection}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-xs transition-colors cursor-pointer"
                >
                  {modalAction === "submit-exam" ? "Nộp bài ngay" : "Xác nhận chuyển phần"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AntiCheatWrapper>
  );
}
