"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { preprocessLatex } from "@/lib/latexHelper";
import { Exam, Question, Context } from "@/types/exam";
import { QuestionTelemetry } from "@/types/autopsy";
import dynamic from "next/dynamic";
import { QuestionRenderer } from "./QuestionRenderer";
import { QuestionReportModal } from "./QuestionReportModal";
import { ExamNavigator } from "./ExamNavigator";
import { Timer } from "./Timer";
import { useAutoSave } from "@/hooks/useAutoSave";
import { WatermarkOverlay } from "./WatermarkOverlay";
import { AntiCheatWrapper } from "./AntiCheatWrapper";

const ResultSummary = dynamic(
  () => import("./ResultSummary").then((mod) => mod.ResultSummary),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-700">Đang tổng hợp kết quả & phân tích năng lực HSA...</p>
        </div>
      </div>
    ),
  }
);
import { 
  Send, 
  ChevronRight, 
  ChevronLeft,
  ArrowLeft, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  BookOpen, 
  RotateCcw,
  Sparkles,
  HelpCircle,
  ShieldAlert,
  Menu,
  X,
  Maximize,
  Minimize,
  Type,
  Sun,
  Moon,
  Compass,
  LayoutList,
  Square,
  Zap,
  BookMarked,
  ShieldCheck,
  Play,
  Trash2,
  History,
  Timer as TimerIcon,
  Globe,
  Atom,
  Languages
} from "lucide-react";
import Link from "next/link";
import { SubmitExamResult } from "@/actions/exam";

interface ExamEngineProps {
  exam: Exam;
  isAdmin?: boolean;
}

export function ExamEngine({ exam, isAdmin = false }: ExamEngineProps) {
  const [examState, setExamState] = useState<"intro" | "taking" | "submitted" | "review">("intro");
  const [examMode, setExamMode] = useState<"exam" | "practice">("exam");
  const [viewMode, setViewMode] = useState<"single" | "all">("single");
  const [fontSize, setFontSize] = useState<"small" | "normal" | "large">("normal");
  const [themeMode, setThemeMode] = useState<"light" | "dark" | "sepia">("light");

  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [activeQuestionId, setActiveQuestionId] = useState<string>("");
  const [singleViewIndex, setSingleViewIndex] = useState(0);

  const [timeUsedSeconds, setTimeUsedSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [modalAction, setModalAction] = useState<"next-section" | "submit-exam">("next-section");

  // Server Scoring State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitExamResult | null>(null);

  // Mobile Bottom Sheet Drawer State for OMR Palette
  const [showMobileOmrDrawer, setShowMobileOmrDrawer] = useState(false);

  // Pre-Exam Subject Group Selector State for Part 3
  const [selectedGroup, setSelectedGroup] = useState<"group-1" | "group-2" | "group-3">("group-1");

  // In-Exam Question Reporting State
  const [reportingQuestion, setReportingQuestion] = useState<Question | null>(null);

  const [sectionTimeRemaining, setSectionTimeRemaining] = useState<number | undefined>(undefined);

  const { savedState, isRestored, saveState, clearSavedState } = useAutoSave(exam.id);
  const [showRestoreModal, setShowRestoreModal] = useState(false);

  // Trigger visual restore modal if an unexpired in-progress attempt is detected
  useEffect(() => {
    if (isRestored && savedState && examState === "intro") {
      setShowRestoreModal(true);
    }
  }, [isRestored, savedState, examState]);

  const handleConfirmRestore = () => {
    if (savedState) {
      setAnswers(savedState.answers || {});
      setFlagged(savedState.flagged || {});
      setCurrentSectionIndex(savedState.currentSectionIndex || 0);
      setSectionTimeRemaining(savedState.timeRemainingSeconds);
      setExamState("taking");
    }
    setShowRestoreModal(false);
  };

  const handleDeclineRestore = () => {
    clearSavedState();
    setShowRestoreModal(false);
  };

  // Active exam: in review mode, merges verified review keys and explanations from server
  const activeExam = useMemo(() => {
    if (examState !== "review" || !submitResult?.reviewKeys) {
      return exam;
    }
    return {
      ...exam,
      sections: exam.sections.map((sec) => ({
        ...sec,
        questions: sec.questions.map((q) => {
          const rev = submitResult.reviewKeys[q.id];
          if (rev) {
            return {
              ...q,
              correctAnswerId: rev.correctAnswerId,
              explanation: rev.explanation,
              keyImageUrl: rev.keyImageUrl,
            };
          }
          return q;
        }),
      })),
    };
  }, [exam, examState, submitResult]);

  const currentSection = activeExam.sections[currentSectionIndex] || activeExam.sections[0];
  const isLastSection = currentSectionIndex === activeExam.sections.length - 1;

  // All questions in the whole exam
  const allQuestions = useMemo(() => activeExam.sections.flatMap(s => s.questions), [activeExam]);

  // Context map for passage lookup
  const contextMap = useMemo(() => {
    const map = new Map<string, Context>();
    activeExam.sections.forEach(s => {
      s.contexts?.forEach(c => map.set(c.id, c));
    });
    return map;
  }, [activeExam]);

  const timeRemainingRef = useRef<number>(sectionTimeRemaining || currentSection.durationMinutes * 60);

  // Current section progress count
  const answeredCount = useMemo(() => {
    return currentSection.questions.filter(q => Boolean(answers[q.id] && answers[q.id].trim() !== "")).length;
  }, [currentSection, answers]);

  // Auto-save effect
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

  const telemetryRef = useRef<Record<string, QuestionTelemetry>>({});

  const handleAnswer = useCallback((questionId: string, answerId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerId }));

    // Telemetry capture: track answer changes
    const current = telemetryRef.current[questionId] || {
      questionId,
      timeSpentSeconds: 0,
      answerChanges: [],
      revisitCount: 1,
    };
    if (!current.initialAnswer) {
      current.initialAnswer = answerId;
    }
    current.answerChanges.push(answerId);
    current.finalAnswer = answerId;
    telemetryRef.current[questionId] = current;
  }, []);

  const handleToggleFlag = useCallback((questionId: string) => {
    setFlagged(prev => {
      const nextVal = !prev[questionId];
      if (!telemetryRef.current[questionId]) {
        telemetryRef.current[questionId] = {
          questionId,
          timeSpentSeconds: 0,
          answerChanges: [],
          revisitCount: 1,
        };
      }
      telemetryRef.current[questionId].flagged = nextVal;
      return { ...prev, [questionId]: nextVal };
    });
  }, []);

  const handleTimerTick = useCallback((secondsLeft: number) => {
    timeRemainingRef.current = secondsLeft;
    setTimeUsedSeconds(prev => prev + 1);

    if (activeQuestionId) {
      if (!telemetryRef.current[activeQuestionId]) {
        telemetryRef.current[activeQuestionId] = {
          questionId: activeQuestionId,
          timeSpentSeconds: 0,
          answerChanges: [],
          revisitCount: 1,
        };
      }
      telemetryRef.current[activeQuestionId].timeSpentSeconds += 1;
    }
  }, [activeQuestionId]);

  // Update active question when section changes
  useEffect(() => {
    if (currentSection.questions.length > 0) {
      setActiveQuestionId(currentSection.questions[0].id);
      setSingleViewIndex(0);
    }
  }, [currentSectionIndex, currentSection]);

  // Navigate to specific question ID
  const handleNavigate = useCallback((questionId: string) => {
    setActiveQuestionId(questionId);
    if (!telemetryRef.current[questionId]) {
      telemetryRef.current[questionId] = {
        questionId,
        timeSpentSeconds: 0,
        answerChanges: [],
        revisitCount: 1,
      };
    } else {
      telemetryRef.current[questionId].revisitCount += 1;
    }

    const qIndex = currentSection.questions.findIndex(q => q.id === questionId);
    if (qIndex >= 0) {
      setSingleViewIndex(qIndex);
    }
    if (viewMode === "all") {
      const element = document.getElementById(`question-item-${questionId}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [currentSection.questions, viewMode]);

  // Keyboard Shortcuts (A, B, C, D, 1, 2, 3, 4, F, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (examState !== "taking" && examState !== "review") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" || 
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      const key = e.key.toLowerCase();

      // Navigation shortcuts in Single View mode
      if (viewMode === "single") {
        if (e.key === "ArrowLeft" || key === "j") {
          e.preventDefault();
          setSingleViewIndex(prev => {
            if (prev > 0) {
              const newIdx = prev - 1;
              setActiveQuestionId(currentSection.questions[newIdx].id);
              return newIdx;
            }
            return prev;
          });
          return;
        }

        if (e.key === "ArrowRight" || key === "k") {
          e.preventDefault();
          setSingleViewIndex(prev => {
            if (prev < currentSection.questions.length - 1) {
              const newIdx = prev + 1;
              setActiveQuestionId(currentSection.questions[newIdx].id);
              return newIdx;
            }
            return prev;
          });
          return;
        }
      }

      if (!activeQuestionId) return;
      const currentQ = currentSection.questions.find(q => q.id === activeQuestionId);
      if (!currentQ) return;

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
  }, [examState, activeQuestionId, currentSection, viewMode, handleAnswer, handleToggleFlag]);

  // ScrollSpy for All View mode
  useEffect(() => {
    if ((examState !== "taking" && examState !== "review") || viewMode !== "all") return;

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
  }, [examState, currentSectionIndex, currentSection, viewMode]);

  const handleNextSection = () => {
    if (!isLastSection) {
      setCurrentSectionIndex(prev => prev + 1);
      setSectionTimeRemaining(undefined);
      setShowConfirmModal(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      handleSubmitExam();
    }
  };

  const handleSubmitExam = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { submitExamAction } = await import("@/actions/exam");
      const res = await submitExamAction({
        examId: exam.id,
        answers,
        durationSeconds: timeUsedSeconds,
        telemetry: telemetryRef.current,
      });

      if (res.success) {
        setSubmitResult(res);
        clearSavedState();
        setExamState("submitted");
        setShowConfirmModal(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        alert(res.error || "Không thể chấm điểm bài thi lúc này. Vui lòng thử lại.");
      }
    } catch (err: any) {
      console.error("Submit error:", err);
      // Local fallback in case of unexpected network failure
      clearSavedState();
      setExamState("submitted");
      setShowConfirmModal(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSubmitting(false);
    }
  };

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

  const activeSingleQuestion = currentSection.questions[singleViewIndex] || currentSection.questions[0];
  const activeSingleContext = activeSingleQuestion?.contextId ? contextMap.get(activeSingleQuestion.contextId) : undefined;

  const themeContainerClass = useMemo(() => {
    switch (themeMode) {
      case "dark":
        return "bg-slate-950 text-slate-100";
      case "sepia":
        return "bg-[#FBF0D9] text-[#433422]";
      case "light":
      default:
        return "bg-slate-100/70 text-slate-900";
    }
  }, [themeMode]);

  // 1. INTRO SCREEN (Pre-Exam Lobby & Option Matrix)
  if (examState === "intro") {
    const isFullExam = exam.category === "full" || exam.sections.length >= 3;

    return (
      <div className="min-h-screen bg-slate-50/70 py-6 sm:py-12 px-3 sm:px-6 lg:px-8 flex items-center justify-center font-sans">
        
        {/* Visual Modal Khôi Phục Tiến Trình Làm Bài Dở (Thay thế hoàn toàn window.confirm browser dialog) */}
        {showRestoreModal && savedState && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 flex min-h-screen items-center justify-center animate-in fade-in duration-200">
            <div 
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden my-auto p-6 sm:p-7 space-y-6 animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Icon + Badge */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0 shadow-xs">
                  <History className="w-6 h-6 text-blue-600 animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 mb-1.5">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    Tiến trình lưu tự động
                  </div>
                  <h3 className="text-lg font-black text-slate-900 leading-tight">
                    Tiếp Tục Bài Thi Đang Làm Dở?
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Hệ thống nhận diện bạn có bài làm dở được lưu trữ an toàn. Bạn có thể tiếp tục ngay hoặc bắt đầu lại từ đầu.
                  </p>
                </div>
              </div>

              {/* Info Summary Box */}
              <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3">
                <div className="text-xs font-bold text-slate-700 truncate">
                  Đề thi: <span className="text-slate-900 font-extrabold">{exam.title}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/60 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Phần thi đang làm</span>
                    <span className="font-extrabold text-blue-700 text-sm">Phần {(savedState.currentSectionIndex || 0) + 1}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/60 shadow-2xs">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Số câu đã trả lời</span>
                    <span className="font-extrabold text-emerald-700 text-sm">{Object.keys(savedState.answers || {}).length} câu</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/60 shadow-2xs col-span-2 flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Thời gian còn lại:</span>
                    <span className="font-extrabold text-slate-900 font-mono text-sm">
                      {Math.floor((savedState.timeRemainingSeconds || 0) / 60)} phút {(savedState.timeRemainingSeconds || 0) % 60} giây
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleConfirmRestore}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Tiếp tục làm bài (Khôi phục)</span>
                </button>

                <button
                  type="button"
                  onClick={handleDeclineRestore}
                  className="py-3 px-4 rounded-xl border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  title="Bỏ qua bản lưu và làm lại từ đầu"
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-rose-600" />
                  <span>Làm lại từ đầu</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Pre-Exam Configuration Card */}
        <div className="max-w-3xl w-full bg-white rounded-3xl p-6 sm:p-9 shadow-xl shadow-slate-200/60 border border-slate-200/90 space-y-7">
          
          {/* Top Bar Navigation & Exam Title */}
          <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
            <Link
              href="/exams"
              className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0 cursor-pointer shadow-2xs"
              title="Quay lại danh sách đề thi"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block mb-1">
                Phòng Thi Chuẩn Hóa ĐGNL ĐHQGHN (HSA)
              </span>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-tight">
                {exam.title}
              </h1>
            </div>
          </div>

          {/* Bento Stats Matrix */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 border border-blue-100/90 text-center shadow-2xs transition-all hover:shadow-xs">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 mx-auto mb-1.5" />
              <div className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">{exam.durationMinutes} phút</div>
              <div className="text-xs text-slate-500 font-semibold mt-0.5">Thời gian thi</div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-100/90 text-center shadow-2xs transition-all hover:shadow-xs">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600 mx-auto mb-1.5" />
              <div className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">{allQuestions.length} câu</div>
              <div className="text-xs text-slate-500 font-semibold mt-0.5">Tổng câu hỏi</div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-100/90 text-center shadow-2xs transition-all hover:shadow-xs">
              <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 mx-auto mb-1.5" />
              <div className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">{exam.sections.length} phần</div>
              <div className="text-xs text-slate-500 font-semibold mt-0.5">Cấu trúc đề</div>
            </div>
          </div>

          {/* Section 1: Choose Exam Mode (Thi Thử vs Luyện Tập) */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block px-1">
              CHỌN CHẾ ĐỘ VÀO PHÒNG
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Option 1: Thi Thử Chuẩn Thật */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setExamMode("exam")}
                className={`p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between group ${
                  examMode === "exam"
                    ? "border-blue-600 bg-blue-50/40 ring-3 ring-blue-100 shadow-xs"
                    : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <TimerIcon className={`w-4 h-4 ${examMode === "exam" ? "text-blue-600" : "text-slate-400"}`} />
                      <span>Thi Thử Chuẩn Thật</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-black uppercase tracking-wider">
                      Recommended
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Tính giờ 3 phần độc lập, kích hoạt chống chuyển tab gian lận, xếp hạng và phổ điểm chuẩn hóa sau khi nộp.
                  </p>
                </div>

                <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Khóa chuyển tab & bấm giờ</span>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    examMode === "exam" ? "border-blue-600 bg-blue-600" : "border-slate-300"
                  }`}>
                    {examMode === "exam" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>
              </div>

              {/* Option 2: Luyện Tập Tự Do */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setExamMode("practice")}
                className={`p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between group ${
                  examMode === "practice"
                    ? "border-emerald-600 bg-emerald-50/40 ring-3 ring-emerald-100 shadow-xs"
                    : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <Sparkles className={`w-4 h-4 ${examMode === "practice" ? "text-emerald-600" : "text-slate-400"}`} />
                      <span>Luyện Tập Tự Do</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                      Practice
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Không áp lực thời gian, hiển thị ngay đáp án và giải thích chi tiết sau mỗi câu, lưu câu sai vào Sổ lỗi.
                  </p>
                </div>

                <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Xem giải thích từng câu</span>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    examMode === "practice" ? "border-emerald-600 bg-emerald-600" : "border-slate-300"
                  }`}>
                    {examMode === "practice" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: View Mode Switcher (Linear / macOS Segmented Control) */}
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block px-1">
              GÓC NHÌN LÀM BÀI BAN ĐẦU
            </label>
            <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1.5 border border-slate-200/70">
              <button
                type="button"
                onClick={() => setViewMode("single")}
                className={`flex-1 py-2.5 px-3 rounded-xl text-center transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  viewMode === "single"
                    ? "bg-white text-blue-900 font-extrabold shadow-xs border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-900 font-medium hover:bg-slate-200/50"
                }`}
              >
                <span className="text-sm">🎯</span>
                <div className="text-left">
                  <div className="text-xs font-bold leading-tight">Tập trung 1 câu / trang</div>
                  <div className="text-[10px] text-slate-400 font-normal leading-tight">Focus Mode (Khuyên dùng)</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("all")}
                className={`flex-1 py-2.5 px-3 rounded-xl text-center transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  viewMode === "all"
                    ? "bg-white text-blue-900 font-extrabold shadow-xs border border-slate-200/80"
                    : "text-slate-600 hover:text-slate-900 font-medium hover:bg-slate-200/50"
                }`}
              >
                <span className="text-sm">📜</span>
                <div className="text-left">
                  <div className="text-xs font-bold leading-tight">Cuộn toàn bộ đề</div>
                  <div className="text-[10px] text-slate-400 font-normal leading-tight">Toàn cảnh giống thi giấy</div>
                </div>
              </button>
            </div>
          </div>

          {/* Section 3: Subject Group Option for Part 3 */}
          {isFullExam && (
            <div className="p-5 sm:p-6 rounded-3xl bg-purple-50/50 border border-purple-200/80 space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-purple-950 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>Chọn Tổ Hợp Môn Thi Phần 3 (Tự Chọn)</span>
                  </h3>
                  <p className="text-[11px] text-purple-800/80 mt-0.5">
                    Hệ thống tự động lọc đề thi Phần 3 theo tổ hợp đăng ký của bạn
                  </p>
                </div>
                <span className="text-[10px] font-black uppercase bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full shrink-0">
                  50 câu · 60 phút
                </span>
              </div>

              <div className="space-y-2.5">
                
                {/* Nhóm 1: Tiếng Anh */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedGroup("group-1")}
                  className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedGroup === "group-1"
                      ? "border-purple-600 bg-white ring-3 ring-purple-100 shadow-xs"
                      : "border-purple-100/80 bg-white/70 hover:bg-white text-slate-700"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    selectedGroup === "group-1" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <strong className="text-slate-900 text-xs sm:text-sm font-extrabold truncate">
                        Nhóm 1: Tiếng Anh
                      </strong>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                        50 câu
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block truncate">
                      Đọc hiểu ngữ liệu, ngữ pháp & hoàn thành câu tiếng Anh
                    </span>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedGroup === "group-1" ? "border-purple-600 bg-purple-600" : "border-slate-300"
                  }`}>
                    {selectedGroup === "group-1" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>

                {/* Nhóm 2: KHTN */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedGroup("group-2")}
                  className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedGroup === "group-2"
                      ? "border-purple-600 bg-white ring-3 ring-purple-100 shadow-xs"
                      : "border-purple-100/80 bg-white/70 hover:bg-white text-slate-700"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    selectedGroup === "group-2" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Atom className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <strong className="text-slate-900 text-xs sm:text-sm font-extrabold truncate">
                        Nhóm 2: Khoa Học Tự Nhiên (Vật lý, Hóa học, Sinh học)
                      </strong>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                        50 câu
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block truncate">
                      Khoa học tự nhiên chuyên sâu, ứng dụng thực nghiệm
                    </span>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedGroup === "group-2" ? "border-purple-600 bg-purple-600" : "border-slate-300"
                  }`}>
                    {selectedGroup === "group-2" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>

                {/* Nhóm 3: KHXH */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedGroup("group-3")}
                  className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedGroup === "group-3"
                      ? "border-purple-600 bg-white ring-3 ring-purple-100 shadow-xs"
                      : "border-purple-100/80 bg-white/70 hover:bg-white text-slate-700"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    selectedGroup === "group-3" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Compass className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <strong className="text-slate-900 text-xs sm:text-sm font-extrabold truncate">
                        Nhóm 3: Khoa Học Xã Hội (Sinh học, Lịch sử, Địa lí)
                      </strong>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                        50 câu
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block truncate">
                      Khoa học xã hội, phân tích dữ liệu & đời sống thực tiễn
                    </span>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedGroup === "group-3" ? "border-purple-600 bg-purple-600" : "border-slate-300"
                  }`}>
                    {selectedGroup === "group-3" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Hero Action CTA Button */}
          <button
            type="button"
            onClick={() => setExamState("taking")}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-black text-sm sm:text-base shadow-xl shadow-blue-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer group"
          >
            <span>{examMode === "exam" ? "Bắt đầu làm bài thi (Tính giờ)" : "Vào phòng luyện tập ngay (Tự do)"}</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  // 2. RESULTS SCREEN
  if (examState === "submitted") {
    return (
      <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-3 sm:px-6 lg:px-8 font-sans">
        <ResultSummary
          exam={activeExam}
          answers={answers}
          allQuestions={allQuestions}
          timeUsedSeconds={timeUsedSeconds}
          serverResult={submitResult || undefined}
          telemetry={submitResult?.telemetry || telemetryRef.current}
          isAdmin={isAdmin}
          onReview={() => {
            setExamState("review");
            setCurrentSectionIndex(0);
            setSingleViewIndex(0);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onRetake={() => {
            setAnswers({});
            setFlagged({});
            setSubmitResult(null);
            setCurrentSectionIndex(0);
            setSingleViewIndex(0);
            setExamState("taking");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>
    );
  }

  // 3. MAIN EXAM TAKING & REVIEW SCREEN
  return (
    <AntiCheatWrapper enabled={examState === "taking" && examMode === "exam" && !isAdmin} isAdmin={isAdmin}>
      <div className={`min-h-screen ${themeContainerClass} flex flex-col font-sans selection:bg-blue-500 selection:text-white pb-20 lg:pb-8 transition-colors duration-200`}>
        <WatermarkOverlay studentInfo="HSA-CANDIDATE • PHÒNG THI MÔ PHỎNG" />

        {/* Sticky Exam Header Toolbar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-2xs px-3 sm:px-6 py-2.5">
          <div className="max-w-[1720px] w-full mx-auto flex items-center justify-between gap-3 sm:gap-4">
            
            {/* Left: Exam Info & Back */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              <Link
                href="/exams"
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors shrink-0"
                title="Rời khỏi phòng thi về trang danh sách đề"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>

              {isAdmin && (
                <Link
                  href="/admin/exams"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-100 dark:bg-purple-950/80 hover:bg-purple-200 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-black transition-all shrink-0"
                  title="Chuyển nhanh về Cổng Quản trị"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  <span>Admin Portal</span>
                </Link>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] sm:text-xs font-black uppercase text-blue-600 dark:text-blue-400 tracking-wider truncate">
                    {currentSection.title}
                  </span>
                  <span className={`px-2 py-0.2 rounded-md text-[10px] font-black uppercase ${
                    examMode === "practice" 
                      ? "bg-emerald-100 text-emerald-800" 
                      : "bg-blue-100 text-blue-800"
                  }`}>
                    {examMode === "practice" ? "Luyện tập" : "Thi thử"}
                  </span>
                </div>
                <h2 className="text-sm sm:text-base lg:text-lg font-black text-slate-900 dark:text-white truncate">
                  {exam.title}
                </h2>
              </div>
            </div>

            {/* Center: Reading & View Controls Toolbar */}
            <div className="hidden md:flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode("single")}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === "single"
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
                title="Chế độ tập trung 1 câu / trang"
              >
                <Square className="w-3.5 h-3.5" /> 1 Câu
              </button>
              <button
                type="button"
                onClick={() => setViewMode("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === "all"
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
                title="Chế độ cuộn toàn bộ danh sách câu hỏi"
              >
                <LayoutList className="w-3.5 h-3.5" /> Cuộn cả đề
              </button>

              <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

              <button
                type="button"
                onClick={() => setFontSize(prev => prev === "large" ? "normal" : prev === "normal" ? "small" : "large")}
                className="px-2.5 py-1.5 rounded-xl text-xs font-black text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer flex items-center gap-1"
                title="Đổi kích thước chữ (A- / A+)"
              >
                <Type className="w-3.5 h-3.5 text-blue-600" />
                <span>{fontSize === "small" ? "14px" : fontSize === "large" ? "20px" : "17px"}</span>
              </button>

              <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1" />

              <button
                type="button"
                onClick={() => setThemeMode(prev => prev === "light" ? "dark" : prev === "dark" ? "sepia" : "light")}
                className="p-1.5 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer"
                title={`Chuyển chế độ xem (${themeMode})`}
              >
                {themeMode === "light" ? <Sun className="w-4 h-4 text-amber-500" /> : themeMode === "dark" ? <Moon className="w-4 h-4 text-indigo-400" /> : <BookOpen className="w-4 h-4 text-amber-800" />}
              </button>
            </div>

            {/* Right: Timer & Action Buttons */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {examState === "taking" && examMode === "exam" && (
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
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Xem lại</span> Bảng điểm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setModalAction(isLastSection ? "submit-exam" : "next-section");
                    setShowConfirmModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black shadow-xs hover:shadow transition-all cursor-pointer"
                >
                  {isLastSection ? (
                    <>
                      <Send className="w-4 h-4" /> Nộp bài
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Sang</span> phần tiếp <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Section Navigation Tabs in Review Mode */}
        {examState === "review" && (
          <div className="bg-slate-200/80 dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700 py-2 px-3 sm:px-6">
            <div className="max-w-[1720px] w-full mx-auto flex items-center gap-2 overflow-x-auto">
              <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 mr-2 shrink-0">Chuyển phần xem:</span>
              {exam.sections.map((sec, idx) => (
                <button
                  key={sec.id}
                  onClick={() => {
                    setCurrentSectionIndex(idx);
                    setSingleViewIndex(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                    currentSectionIndex === idx
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {sec.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="max-w-[1720px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left 75%: Questions */}
            <div className="lg:col-span-9 space-y-6">

              {/* SINGLE FOCUS VIEW */}
              {viewMode === "single" && activeSingleQuestion && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  {activeSingleContext && (
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-purple-200 p-5 sm:p-7 shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-purple-100 text-purple-950 text-xs font-black uppercase">
                          <BookOpen className="w-4 h-4 text-purple-700" /> Ngữ liệu đọc hiểu chung
                        </span>
                        <span className="text-xs text-slate-400 font-bold">
                          Áp dụng cho Câu {activeSingleQuestion.questionNumber}
                        </span>
                      </div>
                      <div className="bg-neutral-50 dark:bg-slate-800 p-5 rounded-2xl border border-neutral-200 dark:border-slate-700 prose max-w-none text-slate-900 dark:text-slate-100 text-base leading-relaxed">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                        >
                          {preprocessLatex(activeSingleContext.text)}
                        </ReactMarkdown>
                        {activeSingleContext.imageUrl && (
                          <div className="mt-3 p-2 bg-white rounded-xl border border-neutral-200 inline-block max-w-xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={activeSingleContext.imageUrl} alt="Hình ảnh ngữ cảnh" className="rounded-lg max-w-full h-auto" />
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <QuestionRenderer
                    question={activeSingleQuestion}
                    selectedAnswerId={answers[activeSingleQuestion.id]}
                    onAnswerSelect={handleAnswer}
                    showResult={examState === "review"}
                    isFlagged={Boolean(flagged[activeSingleQuestion.id])}
                    onToggleFlag={handleToggleFlag}
                    onReportQuestion={setReportingQuestion}
                    isActive={true}
                    examMode={examMode}
                    fontSize={fontSize}
                    examTitle={exam.title}
                    isAdmin={isAdmin}
                  />

                  {/* Single View Navigation Footer Bar */}
                  <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex items-center justify-between gap-3 flex-wrap">
                    <button
                      type="button"
                      disabled={singleViewIndex === 0}
                      onClick={() => {
                        const newIdx = singleViewIndex - 1;
                        setSingleViewIndex(newIdx);
                        setActiveQuestionId(currentSection.questions[newIdx].id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="px-4 sm:px-6 py-3 rounded-2xl border border-slate-200 text-slate-700 dark:text-slate-300 font-black text-xs sm:text-sm hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" /> Câu trước <span className="text-[10px] text-slate-400 hidden sm:inline">(Phím ←)</span>
                    </button>

                    <div className="text-xs sm:text-sm font-black text-slate-600 dark:text-slate-400">
                      Câu <span className="text-blue-600 dark:text-blue-400 text-base">{singleViewIndex + 1}</span> / {currentSection.questions.length}
                    </div>

                    {singleViewIndex < currentSection.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          const newIdx = singleViewIndex + 1;
                          setSingleViewIndex(newIdx);
                          setActiveQuestionId(currentSection.questions[newIdx].id);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="px-5 sm:px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        Câu tiếp <span className="text-[10px] text-blue-200 hidden sm:inline">(Phím →)</span> <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setModalAction(isLastSection ? "submit-exam" : "next-section");
                          setShowConfirmModal(true);
                        }}
                        className="px-5 sm:px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {isLastSection ? "Hoàn thành & Nộp bài" : "Chuyển sang phần tiếp theo"} &rarr;
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ALL VIEW */}
              {viewMode === "all" && (
                <div className="space-y-6">
                  {displayBlocks.map((block, bIdx) => {
                    if (block.type === "group" && block.context) {
                      const minQNum = block.questions[0]?.questionNumber;
                      const maxQNum = block.questions[block.questions.length - 1]?.questionNumber;

                      return (
                        <div
                          key={`group-unified-block-${block.context.id || bIdx}`}
                          className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border-2 border-purple-200 p-5 sm:p-8 shadow-xs space-y-6"
                        >
                          <div className="flex items-center justify-between pb-3.5 border-b border-purple-100">
                            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-purple-100 text-purple-950 text-xs sm:text-sm font-black uppercase tracking-wide">
                              <BookOpen className="w-4 h-4 text-purple-700" />
                              ĐỌC HIỂU VĂN BẢN (Câu {minQNum} - Câu {maxQNum})
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-400">
                              {block.questions.length} câu hỏi liên quan
                            </span>
                          </div>

                          <div className="bg-neutral-50 dark:bg-slate-800 p-5 sm:p-7 rounded-2xl border border-neutral-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 leading-relaxed prose max-w-none text-base sm:text-lg">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm, remarkMath]}
                              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                            >
                              {preprocessLatex(block.context.text)}
                            </ReactMarkdown>

                            {block.context.imageUrl && (
                              <div className="mt-4 p-2 bg-white rounded-xl border border-neutral-200 inline-block max-w-xl">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={block.context.imageUrl} alt="Hình ảnh ngữ cảnh" className="rounded-lg max-w-full h-auto" />
                              </div>
                            )}
                          </div>

                          <div className="space-y-5 pt-1">
                            {block.questions.map((q) => (
                              <QuestionRenderer
                                key={q.id}
                                question={q}
                                selectedAnswerId={answers[q.id]}
                                onAnswerSelect={handleAnswer}
                                showResult={examState === "review"}
                                isFlagged={Boolean(flagged[q.id])}
                                onToggleFlag={handleToggleFlag}
                                onReportQuestion={setReportingQuestion}
                                isActive={activeQuestionId === q.id}
                                examMode={examMode}
                                fontSize={fontSize}
                                examTitle={exam.title}
                                isAdmin={isAdmin}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    }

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
                        onReportQuestion={setReportingQuestion}
                        isActive={activeQuestionId === singleQ.id}
                        examMode={examMode}
                        fontSize={fontSize}
                        examTitle={exam.title}
                        isAdmin={isAdmin}
                      />
                    );
                  })}

                  {examState === "taking" && (
                    <div className="pt-6 pb-12 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setModalAction(isLastSection ? "submit-exam" : "next-section");
                          setShowConfirmModal(true);
                        }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm sm:text-base shadow-sm hover:shadow transition-all cursor-pointer"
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
              )}

            </div>

            {/* Right 25%: OMR Navigator */}
            <div className="hidden lg:block lg:col-span-3 sticky top-16 self-start z-20">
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

        {/* Mobile floating action bar */}
        <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40 flex items-center justify-between gap-3 p-3 bg-slate-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-slate-700">
          <button
            type="button"
            onClick={() => setShowMobileOmrDrawer(true)}
            className="flex items-center gap-2 text-xs sm:text-sm font-black text-white hover:text-blue-300 transition-colors pl-2"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
            <span>📝 Phiếu OMR ({answeredCount}/{currentSection.questions.length} câu)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setModalAction(isLastSection ? "submit-exam" : "next-section");
              setShowConfirmModal(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs sm:text-sm font-black shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
          >
            {isLastSection ? "Nộp bài" : "Sang phần tiếp"} &rarr;
          </button>
        </div>

        {/* Mobile OMR Bottom Drawer Modal */}
        {showMobileOmrDrawer && (
          <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-t-3xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-200 border-t border-slate-200 dark:border-slate-800">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-3 shrink-0" />
              <div className="p-3 overflow-y-auto flex-1">
                <ExamNavigator
                  questions={currentSection.questions}
                  answers={answers}
                  flagged={flagged}
                  activeQuestionId={activeQuestionId}
                  onNavigate={handleNavigate}
                  showResults={examState === "review"}
                  onClose={() => setShowMobileOmrDrawer(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150">
              <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">
                {modalAction === "submit-exam" ? "Xác nhận nộp bài thi?" : "Chuyển sang phần tiếp theo?"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                {modalAction === "submit-exam"
                  ? "Bạn có chắc chắn muốn nộp toàn bộ bài thi? Sau khi nộp, hệ thống sẽ chấm điểm chuẩn hóa, cập nhật Sổ Lỗi Sai và hiển thị Radar năng lực."
                  : `Bạn có chắc chắn muốn kết thúc ${currentSection.title}? Sau khi chuyển phần, bạn sẽ KHÔNG THỂ QUAY LẠI chỉnh sửa câu trả lời của phần này.`}
              </p>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Tiếp tục làm bài
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleNextSection}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting 
                    ? "Đang chấm điểm trên máy chủ..." 
                    : modalAction === "submit-exam" ? "Nộp bài ngay" : "Xác nhận chuyển phần"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* In-Exam Question Reporting Modal */}
        <QuestionReportModal
          isOpen={Boolean(reportingQuestion)}
          onClose={() => setReportingQuestion(null)}
          question={reportingQuestion}
          examId={exam.id}
          examTitle={exam.title}
        />
      </div>
    </AntiCheatWrapper>
  );
}
