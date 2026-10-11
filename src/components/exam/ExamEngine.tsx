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
import { Timer } from "./Timer";
import { useAutoSave } from "@/hooks/useAutoSave";
import { AntiCheatWrapper } from "./AntiCheatWrapper";
import { Check, History, Play, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SubmitExamResult } from "@/actions/exam";

const ResultSummary = dynamic(
  () => import("./ResultSummary").then((mod) => mod.ResultSummary),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-9 h-9 border-3 border-[#3B8A3E] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-700">Đang chấm điểm & tổng hợp kết quả bài thi...</p>
        </div>
      </div>
    ),
  }
);

interface ExamEngineProps {
  exam: Exam;
  isAdmin?: boolean;
}

interface ExamRenderBlock {
  id: string;
  minQNum: number;
  maxQNum: number;
  leftBoxText?: string;
  leftBoxImageUrl?: string;
  questions: Array<{
    question: Question;
    cleanText: string;
  }>;
}

/**
 * Extracts standard leading English instruction line if present so it can be placed
 * in the Left Column box just like the official HSA CBT layout.
 */
function splitQuestionInstruction(rawText: string): { instruction?: string; body: string } {
  const trimmed = (rawText || "").trim();
  const newlineIdx = trimmed.indexOf("\n");
  if (newlineIdx === -1) {
    return { body: trimmed };
  }

  const firstLine = trimmed.slice(0, newlineIdx).trim();
  const rest = trimmed.slice(newlineIdx + 1).trim();

  if (!rest) {
    return { body: trimmed };
  }

  const lowerFirst = firstLine.toLowerCase();
  const isInstruction =
    lowerFirst.startsWith("mark the letter a, b, c") ||
    lowerFirst.startsWith("choose a, b, c, or d") ||
    lowerFirst.startsWith("choose the best") ||
    lowerFirst.startsWith("read the following") ||
    lowerFirst.startsWith("dựa vào thông tin dưới đây");

  if (isInstruction) {
    // Simplify verbose standard instruction to clean HSA instruction
    let cleanInst = firstLine;
    if (lowerFirst.includes("indicate the correct answer to each of the following questions")) {
      cleanInst = "Choose A, B, C, or D to complete each sentence.";
    }
    return { instruction: cleanInst, body: rest };
  }

  return { body: trimmed };
}

export function ExamEngine({ exam, isAdmin = false }: ExamEngineProps) {
  const [examState, setExamState] = useState<"intro" | "taking" | "submitted" | "review">("intro");
  const [fontSize, setFontSize] = useState<"small" | "normal" | "large">("normal");

  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [activeQuestionId, setActiveQuestionId] = useState<string>("");

  const [timeUsedSeconds, setTimeUsedSeconds] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [modalAction, setModalAction] = useState<"next-section" | "submit-exam">("submit-exam");

  // Server Scoring State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitExamResult | null>(null);

  // In-Exam Question Reporting State
  const [reportingQuestion, setReportingQuestion] = useState<Question | null>(null);

  const [sectionTimeRemaining, setSectionTimeRemaining] = useState<number | undefined>(undefined);

  const { savedState, isRestored, saveState, clearSavedState } = useAutoSave(exam.id);
  const [showRestoreModal, setShowRestoreModal] = useState(false);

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

  const allQuestions = useMemo(() => activeExam.sections.flatMap((s) => s.questions), [activeExam]);

  const contextMap = useMemo(() => {
    const map = new Map<string, Context>();
    activeExam.sections.forEach((s) => {
      s.contexts?.forEach((c) => map.set(c.id, c));
    });
    return map;
  }, [activeExam]);

  const timeRemainingRef = useRef<number>(sectionTimeRemaining || currentSection.durationMinutes * 60);

  // Auto-save effect
  useEffect(() => {
    if (examState === "taking") {
      const handler = setTimeout(() => {
        saveState(currentSectionIndex, answers, flagged, timeRemainingRef.current);
      }, 500);
      return () => clearTimeout(handler);
    }
  }, [answers, flagged, currentSectionIndex, examState, saveState]);

  const telemetryRef = useRef<Record<string, QuestionTelemetry>>({});

  const handleAnswer = useCallback((questionId: string, answerId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answerId }));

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
    setFlagged((prev) => {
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

  const handleTimerTick = useCallback(
    (secondsLeft: number) => {
      timeRemainingRef.current = secondsLeft;
      setTimeUsedSeconds((prev) => prev + 1);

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
    },
    [activeQuestionId]
  );

  useEffect(() => {
    if (currentSection.questions.length > 0) {
      setActiveQuestionId(currentSection.questions[0].id);
    }
  }, [currentSectionIndex, currentSection]);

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

    const element = document.getElementById(`question-item-${questionId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  // ScrollSpy to highlight active question in top strip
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
        rootMargin: "-20% 0px -55% 0px",
        threshold: 0.1,
      }
    );

    currentSection.questions.forEach((q) => {
      const el = document.getElementById(`question-item-${q.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [examState, currentSectionIndex, currentSection]);

  const handleNextSection = () => {
    if (!isLastSection) {
      setCurrentSectionIndex((prev) => prev + 1);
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
      clearSavedState();
      setExamState("submitted");
      setShowConfirmModal(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Build 2-column blocks (Left: Context/Instruction box, Right: Questions)
  const renderBlocks = useMemo<ExamRenderBlock[]>(() => {
    const blocks: ExamRenderBlock[] = [];

    for (const q of currentSection.questions) {
      const { instruction, body } = splitQuestionInstruction(q.text);

      // 1. Question belongs to a reading passage / context group
      if (q.contextId && contextMap.has(q.contextId)) {
        const ctx = contextMap.get(q.contextId)!;
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && lastBlock.id === `ctx-${q.contextId}`) {
          lastBlock.questions.push({ question: q, cleanText: body });
          lastBlock.maxQNum = q.questionNumber;
        } else {
          blocks.push({
            id: `ctx-${q.contextId}`,
            minQNum: q.questionNumber,
            maxQNum: q.questionNumber,
            leftBoxText: ctx.text,
            leftBoxImageUrl: ctx.imageUrl,
            questions: [{ question: q, cleanText: body }],
          });
        }
        continue;
      }

      // 2. Question has a leading group instruction (e.g. English grammar/vocab groups)
      if (instruction) {
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && lastBlock.leftBoxText === instruction) {
          lastBlock.questions.push({ question: q, cleanText: body });
          lastBlock.maxQNum = q.questionNumber;
        } else {
          blocks.push({
            id: `inst-${q.id}`,
            minQNum: q.questionNumber,
            maxQNum: q.questionNumber,
            leftBoxText: instruction,
            questions: [{ question: q, cleanText: body }],
          });
        }
        continue;
      }

      // 3. Standalone question without left-column context (e.g. Math questions)
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock && !lastBlock.leftBoxText) {
        lastBlock.questions.push({ question: q, cleanText: body });
        lastBlock.maxQNum = q.questionNumber;
      } else {
        blocks.push({
          id: `single-group-${q.id}`,
          minQNum: q.questionNumber,
          maxQNum: q.questionNumber,
          leftBoxText: undefined,
          questions: [{ question: q, cleanText: body }],
        });
      }
    }

    return blocks;
  }, [currentSection.questions, contextMap]);

  // Display name of section in uppercase HSA format
  const sectionDisplayName = useMemo(() => {
    const lower = (currentSection.title || exam.title || "").toLowerCase();
    if (exam.category === "english" || lower.includes("tiếng anh") || lower.includes("ngoại ngữ")) {
      return "TIẾNG ANH";
    }
    if (exam.category === "quantitative" || lower.includes("định lượng") || lower.includes("toán")) {
      return "TOÁN HỌC VÀ XỬ LÍ SỐ LIỆU (TƯ DUY ĐỊNH LƯỢNG)";
    }
    if (exam.category === "qualitative" || lower.includes("định tính") || lower.includes("ngôn ngữ")) {
      return "NGÔN NGỮ - VĂN HỌC (TƯ DUY ĐỊNH TÍNH)";
    }
    if (exam.category === "science" || lower.includes("khoa học")) {
      return "KHOA HỌC (TỰ NHIÊN & XÃ HỘI)";
    }
    return currentSection.title.toUpperCase();
  }, [currentSection.title, exam.category, exam.title]);

  const sectionShortName = useMemo(() => {
    if (sectionDisplayName.includes("TIẾNG ANH")) return "TIẾNG ANH";
    if (sectionDisplayName.includes("TOÁN HỌC")) return "TOÁN HỌC VÀ XỬ LÍ SỐ LIỆU";
    if (sectionDisplayName.includes("NGÔN NGỮ")) return "NGÔN NGỮ - VĂN HỌC";
    return sectionDisplayName;
  }, [sectionDisplayName]);

  // =========================================================================
  // 1. INTRO SCREEN (Màn hình chờ chuẩn H - S - A)
  // =========================================================================
  if (examState === "intro") {
    return (
      <div className="min-h-screen bg-white flex flex-col font-sans select-none">
        {/* Restore Unfinished Session Modal */}
        {showRestoreModal && savedState && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs p-4 flex min-h-screen items-center justify-center">
            <div
              className="relative w-full max-w-md bg-white rounded-md shadow-xl border border-slate-200 p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-[#3B8A3E] flex items-center justify-center shrink-0">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Tiếp tục bài thi đang làm dở?
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Hệ thống ghi nhận bạn đã trả lời{" "}
                    <strong className="text-slate-800">{Object.keys(savedState.answers || {}).length} câu</strong> trong phiên trước.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleDeclineRestore}
                  className="px-4 py-2 rounded-xs border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Làm mới từ đầu</span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRestore}
                  className="px-5 py-2 rounded-xs bg-[#3B8A3E] hover:bg-[#2E6F40] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Tiếp tục làm bài</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Bar */}
        <header className="h-12 bg-[#F4F6F8] border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between">
          <Link
            href="/exams"
            className="w-6 h-6 rounded-full border-2 border-[#3B8A3E] flex items-center justify-center text-[#3B8A3E] hover:bg-emerald-50 transition-colors"
            title="Quay lại danh sách đề thi"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </Link>

          <div className="text-[11px] sm:text-xs font-semibold text-slate-600 uppercase tracking-wide truncate px-2">
            {exam.title} — {sectionShortName}
          </div>

          <div className="w-7 h-7 rounded-xs bg-[#E65100] text-white font-bold text-xs flex items-center justify-center">
            V
          </div>
        </header>

        {/* Centered Intro Body */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 text-center">
          <p className="text-xs sm:text-sm text-slate-600 mb-1">
            Bài thi gồm phần:
          </p>
          <div className="text-xs sm:text-sm font-bold text-[#1A365D] uppercase tracking-wide">
            {sectionShortName}
          </div>

          {/* 3 Green Double Chevrons » » » */}
          <div className="my-5 flex items-center justify-center gap-4 text-[#3B8A3E] text-2xl sm:text-3xl font-light select-none">
            <span>&raquo;</span>
            <span>&raquo;</span>
            <span>&raquo;</span>
          </div>

          {/* Large Green Section Title */}
          <h1 className="text-lg sm:text-xl font-bold text-[#2E6F40] uppercase tracking-wide mb-2">
            {sectionShortName}
          </h1>

          {/* Exam Instructions */}
          <p className="text-xs sm:text-[13px] text-slate-600 mb-1">
            Thi thử — làm xong bấm &lt;NỘP BÀI&gt;. Đề thi thật cho{" "}
            <strong className="text-slate-900">{currentSection.durationMinutes} phút</strong>.
          </p>
          <p className="text-xs sm:text-[13px] text-slate-600 mb-6">
            Tổng điểm bài thi: <strong className="text-slate-900">{currentSection.questions.length} điểm</strong>
          </p>

          {/* Iconic H - S - A 3 Colored Squares */}
          <div className="inline-flex items-center gap-0.5 mb-6 shadow-2xs">
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#7F8C8D] text-white font-extrabold text-2xl flex items-center justify-center">
              H
            </div>
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#438A3E] text-white font-extrabold text-2xl flex items-center justify-center">
              S
            </div>
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#B93829] text-white font-extrabold text-2xl flex items-center justify-center">
              A
            </div>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-600 mb-5">
            Nếu đã sẵn sàng, bạn có thể bấm nút &lt;BẮT ĐẦU&gt; dưới đây để bắt đầu phần thi.
          </p>

          <button
            type="button"
            onClick={() => setExamState("taking")}
            className="px-7 py-2 rounded-xs bg-[#4CAF50] hover:bg-[#3B8A3E] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer shadow-2xs"
          >
            BẮT ĐẦU
          </button>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 2. RESULTS SCREEN (Sau khi nộp bài)
  // =========================================================================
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
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onRetake={() => {
            setAnswers({});
            setFlagged({});
            setSubmitResult(null);
            setCurrentSectionIndex(0);
            setExamState("taking");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // 3. MAIN EXAM TAKING & REVIEW SCREEN (Giao diện thi chuẩn ĐHQGHN)
  // =========================================================================
  return (
    <AntiCheatWrapper enabled={examState === "taking" && !isAdmin} isAdmin={isAdmin}>
      <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans pb-16">
        
        {/* Sticky Header: Title + Boxed Section + Timer + 50-Circle Strip */}
        <header className="sticky top-0 z-40 bg-[#F4F6F8] border-b border-slate-300/90 shadow-2xs">
          {/* Top Row */}
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3">
            {/* Left: Green check icon + Font size toggle (> 1) */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/exams"
                className="w-6 h-6 rounded-full border-2 border-[#3B8A3E] flex items-center justify-center text-[#3B8A3E] hover:bg-emerald-50 transition-colors"
                title="Rời phòng thi"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  setFontSize((prev) => (prev === "normal" ? "large" : prev === "large" ? "small" : "normal"))
                }
                className="text-xs font-bold text-[#3B8A3E] hover:underline cursor-pointer flex items-center gap-0.5 select-none"
                title="Đổi cỡ chữ hiển thị"
              >
                <span>&gt;</span>
                <span>{fontSize === "small" ? "0" : fontSize === "large" ? "2" : "1"}</span>
              </button>
            </div>

            {/* Center: Exam Title & Boxed Section Name */}
            <div className="flex flex-col items-center justify-center min-w-0 text-center">
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-500 uppercase tracking-wide truncate max-w-xl">
                {exam.title} — {sectionShortName}
              </div>
              <div className="mt-0.5 px-2.5 py-0.5 border border-slate-700 bg-white text-[10px] sm:text-[11px] font-bold text-slate-900 uppercase tracking-tight">
                {sectionDisplayName}
              </div>
            </div>

            {/* Right: Timer & User Square */}
            <div className="flex items-center gap-3 shrink-0">
              {examState === "taking" ? (
                <Timer
                  key={`section-timer-${currentSectionIndex}`}
                  durationMinutes={currentSection.durationMinutes}
                  initialSeconds={sectionTimeRemaining}
                  onTick={handleTimerTick}
                  onTimeUp={handleNextSection}
                  variant="hsa-minimal"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setExamState("submitted")}
                  className="px-2.5 py-1 rounded-xs bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Bảng điểm</span>
                </button>
              )}

              <div className="w-6 h-6 rounded-xs bg-[#E65100] text-white font-bold text-xs flex items-center justify-center select-none">
                V
              </div>
            </div>
          </div>

          {/* Second Row: Horizontal 50-Question Number Strip */}
          <div className="max-w-[1440px] mx-auto px-2 sm:px-6 py-1.5 border-t border-slate-200/80 flex flex-wrap items-center justify-center gap-1 sm:gap-[5px]">
            {currentSection.questions.map((q) => {
              const isAnswered = Boolean(answers[q.id] && answers[q.id].trim() !== "");
              const isFlagged = Boolean(flagged[q.id]);
              const isCurrent = activeQuestionId === q.id;
              const isCorrect = answers[q.id] === q.correctAnswerId;

              let circleStyle = "bg-[#D9E0E8] text-slate-700 hover:bg-slate-300";

              if (examState === "review") {
                if (isCorrect) {
                  circleStyle = "bg-[#3B8A3E] text-white";
                } else if (isAnswered) {
                  circleStyle = "bg-rose-600 text-white";
                }
              } else {
                if (isFlagged) {
                  circleStyle = "bg-amber-500 text-white";
                } else if (isAnswered) {
                  circleStyle = "bg-[#3B8A3E] text-white";
                }
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleNavigate(q.id)}
                  className={`w-[22px] h-[22px] sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-[11px] font-bold flex items-center justify-center transition-all cursor-pointer select-none ${circleStyle} ${
                    isCurrent ? "ring-2 ring-slate-800 ring-offset-1" : ""
                  }`}
                  title={`Câu ${q.questionNumber}`}
                >
                  {q.questionNumber}
                </button>
              );
            })}
          </div>
        </header>

        {/* Top-Right NỘP BÀI Bar */}
        <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-8 pt-3 flex justify-end">
          {examState === "taking" ? (
            <button
              type="button"
              onClick={() => {
                setModalAction(isLastSection ? "submit-exam" : "next-section");
                setShowConfirmModal(true);
              }}
              className="px-4 py-1.5 rounded-xs bg-[#3B8A3E] hover:bg-[#2E6F40] text-white font-bold text-xs uppercase tracking-wide transition-colors cursor-pointer shadow-2xs"
            >
              {isLastSection ? "NỘP BÀI" : "CHUYỂN PHẦN TIẾP"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setExamState("submitted")}
              className="px-4 py-1.5 rounded-xs bg-[#3B8A3E] hover:bg-[#2E6F40] text-white font-bold text-xs uppercase tracking-wide transition-colors cursor-pointer"
            >
              QUAY LẠI KẾT QUẢ
            </button>
          )}
        </div>

        {/* Main 2-Column Continuous Vertical Scroll Content */}
        <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-4 flex-1 space-y-6">
          {renderBlocks.map((block) => {
            const rangeLabel =
              block.minQNum === block.maxQNum
                ? `Câu ${block.minQNum}:`
                : `Câu ${block.minQNum} - ${block.maxQNum}:`;

            return (
              <div
                key={block.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
              >
                {/* Left Column (~33%): Group Context / Reading Passage / Instruction Box */}
                <div className="lg:col-span-4">
                  {block.leftBoxText ? (
                    <div className="bg-[#E5EBF3] p-4 rounded-xs border border-[#D5DFEC] text-slate-800 text-xs sm:text-[13px] leading-relaxed lg:sticky lg:top-28 max-h-[78vh] overflow-y-auto">
                      <div className="font-bold text-slate-900 mb-1.5">
                        {rangeLabel}
                      </div>
                      <div className="prose prose-slate prose-sm max-w-none text-slate-800 leading-relaxed">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                        >
                          {preprocessLatex(block.leftBoxText)}
                        </ReactMarkdown>
                      </div>
                      {block.leftBoxImageUrl && (
                        <div className="mt-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              block.leftBoxImageUrl.startsWith("Images/")
                                ? `/${block.leftBoxImageUrl}`
                                : block.leftBoxImageUrl
                            }
                            alt="Hình ngữ cảnh"
                            className="max-w-full h-auto rounded-xs bg-white p-1"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="hidden lg:block" />
                  )}
                </div>

                {/* Right Column (~67%): Questions Stream */}
                <div className="lg:col-span-8">
                  {block.questions.map(({ question, cleanText }) => (
                    <QuestionRenderer
                      key={question.id}
                      question={question}
                      displayQuestionText={cleanText}
                      selectedAnswerId={answers[question.id]}
                      onAnswerSelect={handleAnswer}
                      showResult={examState === "review"}
                      isFlagged={Boolean(flagged[question.id])}
                      onToggleFlag={handleToggleFlag}
                      onReportQuestion={setReportingQuestion}
                      isActive={activeQuestionId === question.id}
                      fontSize={fontSize}
                      examTitle={exam.title}
                      isAdmin={isAdmin}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Bottom Centered NỘP BÀI Button */}
          <div className="pt-8 pb-12 flex justify-center">
            {examState === "taking" ? (
              <button
                type="button"
                onClick={() => {
                  setModalAction(isLastSection ? "submit-exam" : "next-section");
                  setShowConfirmModal(true);
                }}
                className="px-8 py-2.5 rounded-xs bg-[#3B8A3E] hover:bg-[#2E6F40] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
              >
                {isLastSection ? "NỘP BÀI" : "CHUYỂN PHẦN TIẾP THEO"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setExamState("submitted")}
                className="px-8 py-2.5 rounded-xs bg-[#3B8A3E] hover:bg-[#2E6F40] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
              >
                QUAY LẠI BẢNG KẾT QUẢ
              </button>
            )}
          </div>
        </main>

        {/* Confirm Submit Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-md p-6 max-w-md w-full shadow-2xl border border-slate-200">
              <h3 className="text-base font-bold text-slate-900 mb-2">
                {modalAction === "submit-exam" ? "Xác nhận nộp bài thi?" : "Chuyển sang phần thi tiếp theo?"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                Bạn đã hoàn thành{" "}
                <strong className="text-slate-900">
                  {currentSection.questions.filter((q) => Boolean(answers[q.id] && answers[q.id].trim() !== "")).length} /{" "}
                  {currentSection.questions.length}
                </strong>{" "}
                câu hỏi trong phần này.
                {modalAction === "submit-exam"
                  ? " Bạn có chắc chắn muốn nộp bài để hệ thống chấm điểm?"
                  : " Sau khi chuyển sang phần tiếp theo, bạn sẽ không thể quay lại phần này."}
              </p>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 rounded-xs border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleNextSection}
                  className="px-5 py-2 rounded-xs bg-[#3B8A3E] hover:bg-[#2E6F40] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting
                    ? "Đang chấm điểm..."
                    : modalAction === "submit-exam"
                    ? "Xác nhận Nộp bài"
                    : "Chuyển phần"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Question Report Modal */}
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
