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
import { History, Play, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { SubmitExamResult } from "@/actions/exam";

const ResultSummary = dynamic(
  () => import("./ResultSummary").then((mod) => mod.ResultSummary),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-9 h-9 border-3 border-[#0F766E] border-t-transparent rounded-full animate-spin mx-auto" />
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
  kind: "cluster" | "single";
  minQNum: number;
  maxQNum: number;
  instructionText?: string;
  passageText?: string;
  passageImageUrl?: string;
  questions: Array<{
    question: Question;
    cleanText: string;
  }>;
}

/**
 * Extracts standard leading instruction line if present so single question groups
 * can display a clean horizontal banner and passage clusters can display a header.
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

  // Build Render Blocks:
  // - "cluster": Passage + all its sub-questions housed together inside ONE Unified Horizontal Gray Container
  // - "single": Centered single questions with a sleek horizontal instruction banner (no wasted 33% left column)
  const renderBlocks = useMemo<ExamRenderBlock[]>(() => {
    const blocks: ExamRenderBlock[] = [];

    for (const q of currentSection.questions) {
      const { instruction, body } = splitQuestionInstruction(q.text);

      // 1. Question belongs to a reading passage / context cluster
      if (q.contextId && contextMap.has(q.contextId)) {
        const ctx = contextMap.get(q.contextId)!;
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && lastBlock.id === `ctx-${q.contextId}`) {
          lastBlock.questions.push({ question: q, cleanText: body });
          lastBlock.maxQNum = q.questionNumber;
        } else {
          const splitCtx = splitQuestionInstruction(ctx.text || "");
          blocks.push({
            id: `ctx-${q.contextId}`,
            kind: "cluster",
            minQNum: q.questionNumber,
            maxQNum: q.questionNumber,
            instructionText:
              splitCtx.instruction ||
              instruction ||
              "Đọc ngữ liệu dưới đây và trả lời các câu hỏi thuộc chùm:",
            passageText: splitCtx.body || ctx.text,
            passageImageUrl: ctx.imageUrl,
            questions: [{ question: q, cleanText: body }],
          });
        }
        continue;
      }

      // 2. Single question with a leading group instruction (e.g., English grammar/vocab groups)
      if (instruction) {
        const lastBlock = blocks[blocks.length - 1];
        if (lastBlock && lastBlock.kind === "single" && lastBlock.instructionText === instruction) {
          lastBlock.questions.push({ question: q, cleanText: body });
          lastBlock.maxQNum = q.questionNumber;
        } else {
          blocks.push({
            id: `inst-${q.id}`,
            kind: "single",
            minQNum: q.questionNumber,
            maxQNum: q.questionNumber,
            instructionText: instruction,
            questions: [{ question: q, cleanText: body }],
          });
        }
        continue;
      }

      // 3. Standalone question without group instruction (e.g., Quantitative Math)
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock && lastBlock.kind === "single" && !lastBlock.instructionText) {
        lastBlock.questions.push({ question: q, cleanText: body });
        lastBlock.maxQNum = q.questionNumber;
      } else {
        blocks.push({
          id: `single-group-${q.id}`,
          kind: "single",
          minQNum: q.questionNumber,
          maxQNum: q.questionNumber,
          instructionText: undefined,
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
  // 1. INTRO SCREEN (Màn hình chờ chuẩn H - S - A với nhận diện HSA Room)
  // =========================================================================
  if (examState === "intro") {
    return (
      <div className="min-h-screen bg-white flex flex-col font-sans select-none">
        {/* Restore Unfinished Session Modal */}
        {showRestoreModal && savedState && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs p-4 flex min-h-screen items-center justify-center">
            <div
              className="relative w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-200 text-[#0F766E] flex items-center justify-center shrink-0">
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
                  className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Làm mới từ đầu</span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRestore}
                  className="px-5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Tiếp tục làm bài</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Bar */}
        <header className="h-12 bg-[#F8FAFC] border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
          <Link
            href="/exams"
            className="font-bold text-xs tracking-wider text-slate-800 bg-white border border-slate-300 px-2.5 py-1 rounded shadow-2xs hover:bg-slate-50 transition-colors"
            title="Quay lại danh sách đề thi"
          >
            HSA ROOM
          </Link>

          <div className="text-[11px] sm:text-xs font-semibold text-slate-600 uppercase tracking-wide truncate px-2">
            {exam.title} — {sectionShortName}
          </div>

          <div className="w-7 h-7 rounded-md bg-[#0F766E] text-white font-bold text-xs flex items-center justify-center">
            H
          </div>
        </header>

        {/* Centered Intro Body */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 text-center">
          <p className="text-xs sm:text-sm text-slate-600 mb-1">
            Bài thi gồm phần:
          </p>
          <div className="text-xs sm:text-sm font-bold text-[#0F172A] uppercase tracking-wide">
            {sectionShortName}
          </div>

          {/* 3 Teal Double Chevrons » » » */}
          <div className="my-5 flex items-center justify-center gap-4 text-[#0F766E] text-2xl sm:text-3xl font-light select-none">
            <span>&raquo;</span>
            <span>&raquo;</span>
            <span>&raquo;</span>
          </div>

          {/* Large Section Title */}
          <h1 className="text-lg sm:text-xl font-bold text-[#0F766E] uppercase tracking-wide mb-2">
            {sectionShortName}
          </h1>

          {/* Exam Instructions */}
          <p className="text-xs sm:text-[13px] text-slate-600 mb-1">
            Thi thử chuẩn cấu trúc — làm xong bấm &lt;NỘP BÀI&gt;. Thời gian làm bài:{" "}
            <strong className="text-slate-900">{currentSection.durationMinutes} phút</strong>.
          </p>
          <p className="text-xs sm:text-[13px] text-slate-600 mb-6">
            Tổng điểm phần thi: <strong className="text-slate-900">{currentSection.questions.length} điểm</strong>
          </p>

          {/* Iconic H - S - A 3 Colored Squares */}
          <div className="inline-flex items-center gap-1 mb-6">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-md bg-[#475569] text-white font-extrabold text-2xl flex items-center justify-center">
              H
            </div>
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-md bg-[#0F766E] text-white font-extrabold text-2xl flex items-center justify-center">
              S
            </div>
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-md bg-[#B93829] text-white font-extrabold text-2xl flex items-center justify-center">
              A
            </div>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-600 mb-5">
            Nếu đã sẵn sàng, bạn hãy bấm nút &lt;BẮT ĐẦU&gt; dưới đây để vào phòng thi.
          </p>

          <button
            type="button"
            onClick={() => setExamState("taking")}
            className="px-7 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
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
  // 3. MAIN EXAM TAKING & REVIEW SCREEN (Phương án 1: Teal Studio + Đại Khung Xám Chùm Câu Hỏi)
  // =========================================================================
  return (
    <AntiCheatWrapper enabled={examState === "taking" && !isAdmin} isAdmin={isAdmin}>
      <div className="min-h-screen bg-white text-slate-800 flex flex-col font-sans pb-16">
        {/* Sticky Header: Brand + Section Pill + Timer + NỘP BÀI + 50-Squircle Strip */}
        <header className="sticky top-0 z-40 bg-[#F8FAFC] border-b border-slate-200 px-4 sm:px-6 py-2.5 shadow-2xs">
          <div className="max-w-[1380px] mx-auto">
            {/* Top Row */}
            <div className="flex items-center justify-between gap-3 mb-2">
              {/* Left: HSA ROOM badge + Font size toggle */}
              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href="/exams"
                  className="font-bold text-xs tracking-wider text-slate-800 bg-white border border-slate-300 px-2.5 py-1 rounded shadow-2xs hover:bg-slate-50 transition-colors"
                  title="Rời phòng thi"
                >
                  HSA ROOM
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    setFontSize((prev) => (prev === "normal" ? "large" : prev === "large" ? "small" : "normal"))
                  }
                  className="text-xs text-slate-600 hover:text-slate-900 font-medium bg-white border border-slate-200 px-2 py-0.5 rounded cursor-pointer select-none"
                  title="Đổi cỡ chữ hiển thị"
                >
                  A+ Cỡ chữ: {fontSize === "small" ? "90%" : fontSize === "large" ? "115%" : "100%"}
                </button>
              </div>

              {/* Center: Exam Title & Section Pill */}
              <div className="flex flex-col items-center justify-center min-w-0 text-center">
                <div className="text-[11px] sm:text-[12px] font-semibold text-slate-600 uppercase tracking-wide truncate max-w-xl">
                  {exam.title}
                </div>
                <span className="inline-block mt-0.5 px-3 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase bg-white border border-slate-300 rounded text-slate-800">
                  {sectionDisplayName}
                </span>
              </div>

              {/* Right: Timer & NỘP BÀI */}
              <div className="flex items-center gap-3 shrink-0">
                {examState === "taking" ? (
                  <>
                    <Timer
                      key={`section-timer-${currentSectionIndex}`}
                      durationMinutes={currentSection.durationMinutes}
                      initialSeconds={sectionTimeRemaining}
                      onTick={handleTimerTick}
                      onTimeUp={handleNextSection}
                      variant="hsa-minimal"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setModalAction(isLastSection ? "submit-exam" : "next-section");
                        setShowConfirmModal(true);
                      }}
                      className="bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-bold px-3.5 py-1.5 rounded shadow-sm transition-colors cursor-pointer uppercase"
                    >
                      {isLastSection ? "NỘP BÀI" : "PHẦN TIẾP"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setExamState("submitted")}
                    className="px-3 py-1.5 rounded bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Bảng điểm</span>
                  </button>
                )}
              </div>
            </div>

            {/* Second Row: 50-Question Squircle Navigator Strip */}
            <div className="flex flex-wrap items-center gap-1 py-1 border-t border-slate-200/80 pt-2">
              {currentSection.questions.map((q) => {
                const isAnswered = Boolean(answers[q.id] && answers[q.id].trim() !== "");
                const isFlagged = Boolean(flagged[q.id]);
                const isCurrent = activeQuestionId === q.id;
                const isCorrect = answers[q.id] === q.correctAnswerId;

                let pillStyle = "bg-[#E2E8F0] text-slate-600 hover:bg-slate-300";

                if (examState === "review") {
                  if (isCorrect) {
                    pillStyle = "bg-[#0F766E] text-white";
                  } else if (isAnswered) {
                    pillStyle = "bg-rose-600 text-white";
                  }
                } else {
                  if (isFlagged) {
                    pillStyle = "bg-amber-500 text-white";
                  } else if (isAnswered) {
                    pillStyle = "bg-[#0F766E] text-white";
                  }
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleNavigate(q.id)}
                    className={`w-[24px] h-[22px] rounded-[6px] text-[10px] font-bold flex items-center justify-center transition-all cursor-pointer select-none ${pillStyle} ${
                      isCurrent ? "ring-2 ring-slate-800 ring-offset-1" : ""
                    }`}
                    title={`Câu ${q.questionNumber}`}
                  >
                    {q.questionNumber}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Main Content: Single Questions (Centered) + Cluster Questions (Unified Gray Split Container) */}
        <main className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-6 flex-1 space-y-10">
          {renderBlocks.map((block) => {
            const rangeLabel =
              block.minQNum === block.maxQNum
                ? `Câu ${block.minQNum}:`
                : `Câu ${block.minQNum} – ${block.maxQNum}:`;

            // ===============================================================
            // A. CHÙM CÂU HỎI NGỮ CẢNH: TẤT CẢ NẰM TRONG 1 ĐẠI KHUNG XÁM NGANG
            // ===============================================================
            if (block.kind === "cluster") {
              const answeredCount = block.questions.filter(({ question }) =>
                Boolean(answers[question.id] && answers[question.id].trim() !== "")
              ).length;

              return (
                <section
                  key={block.id}
                  className="bg-[#E8EEF5] border border-[#CBD5E1] rounded-2xl p-4 sm:p-6 shadow-xs"
                >
                  {/* Cluster Header inside the Gray Box */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-300/80">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] block mb-0.5">
                        CHÙM CÂU HỎI NGỮ CẢNH · CÂU {block.minQNum} – {block.maxQNum}
                      </span>
                      {block.instructionText && (
                        <h3 className="text-[13.5px] sm:text-[14px] font-bold text-slate-800">
                          {block.instructionText}
                        </h3>
                      )}
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-slate-300 text-xs font-semibold text-slate-700 shrink-0">
                      Đã trả lời {answeredCount}/{block.questions.length} câu
                    </span>
                  </div>

                  {/* Horizontal 2-Column Split inside the Gray Box */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                    {/* Left Column inside Gray Box: Sticky Reading Passage */}
                    <div className="lg:col-span-5 lg:sticky lg:top-32 bg-white rounded-xl p-5 border border-slate-200/90 shadow-2xs max-h-[78vh] overflow-y-auto">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Ngữ liệu đọc hiểu ({block.minQNum} – {block.maxQNum})
                      </div>
                      {block.passageText && (
                        <div className="prose prose-slate max-w-none text-[14.5px] leading-[1.7] text-[#2D3748] whitespace-pre-line">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                          >
                            {preprocessLatex(block.passageText)}
                          </ReactMarkdown>
                        </div>
                      )}
                      {block.passageImageUrl && (
                        <div className="mt-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              block.passageImageUrl.startsWith("Images/")
                                ? `/${block.passageImageUrl}`
                                : block.passageImageUrl
                            }
                            alt="Hình ngữ cảnh"
                            className="max-w-full h-auto rounded-lg bg-white p-1"
                          />
                        </div>
                      )}
                    </div>

                    {/* Right Column inside Gray Box: Sub-Questions Cards */}
                    <div className="lg:col-span-7 space-y-3">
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
                          inClusterCard={true}
                        />
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            // ===============================================================
            // B. NHÓM CÂU HỎI ĐƠN: CĂN GIỮA GỌN GÀNG, KHÔNG LÃNG PHÍ CỘT TRÁI
            // ===============================================================
            return (
              <section key={block.id} className="max-w-[920px] mx-auto">
                {block.instructionText && (
                  <div className="bg-[#F1F5F9] border-l-4 border-[#0F766E] px-4 py-2.5 rounded-r-lg mb-3 flex items-center justify-between gap-2">
                    <div className="text-[13px] sm:text-[13.5px] text-slate-700">
                      <span className="font-bold text-slate-900 mr-2">{rangeLabel}</span>
                      <span>{block.instructionText}</span>
                    </div>
                  </div>
                )}
                <div className="pl-1">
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
                      inClusterCard={false}
                    />
                  ))}
                </div>
              </section>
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
                className="px-8 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
              >
                {isLastSection ? "NỘP BÀI" : "CHUYỂN PHẦN TIẾP THEO"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setExamState("submitted")}
                className="px-8 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
              >
                QUAY LẠI BẢNG KẾT QUẢ
              </button>
            )}
          </div>
        </main>

        {/* Confirm Submit Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-2xl border border-slate-200">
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
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleNextSection}
                  className="px-5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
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
