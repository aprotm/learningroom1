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
import { History, Play, Trash2, ArrowLeft, ArrowRight, BookOpen, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { submitExamAction, SubmitExamResult } from "@/actions/exam";
import { recordExamMistakes } from "@/lib/mistakeStorage";
import { ResultSummary } from "./ResultSummary";
import { MobilePassageDrawer } from "./MobilePassageDrawer";
import { MobileQuestionGridSheet } from "./MobileQuestionGridSheet";
import { MobileSingleQuestionView } from "./MobileSingleQuestionView";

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

  // Mobile Dual-Mode UX State ("single" card vs "list" scroll)
  const [mobileViewMode, setMobileViewMode] = useState<"single" | "list">("single");
  const [isPassageDrawerOpen, setIsPassageDrawerOpen] = useState(false);
  const [activePassageData, setActivePassageData] = useState<{
    passageText?: string;
    passageImageUrl?: string;
    instructionText?: string;
    minQNum: number;
    maxQNum: number;
    answeredCount?: number;
    totalCount?: number;
  } | null>(null);
  const [isGridSheetOpen, setIsGridSheetOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("hsa_mobile_exam_view");
      if (saved === "list" || saved === "single") {
        setMobileViewMode(saved);
      }
    }
  }, []);

  const handleToggleMobileViewMode = (mode: "single" | "list") => {
    setMobileViewMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("hsa_mobile_exam_view", mode);
    }
  };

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
  // Also synthesizes missing contexts and contextId from questions that have sharedPassage
  const activeExam = useMemo(() => {
    const isReview = examState === "review" && Boolean(submitResult?.reviewKeys);

    return {
      ...exam,
      sections: exam.sections.map((sec, secIdx) => {
        const contexts: Context[] = sec.contexts ? [...sec.contexts] : [];
        const existingContextIds = new Set(contexts.map((c) => c.id));
        const passageToContextIdMap = new Map<string, string>();

        contexts.forEach((c) => {
          if (c.text) {
            passageToContextIdMap.set(c.text.trim(), c.id);
          }
        });

        let syntheticCounter = 0;
        const normalizedQuestions = sec.questions.map((q) => {
          let updatedQ = { ...q };

          if (isReview && submitResult?.reviewKeys) {
            const rev = submitResult.reviewKeys[q.id];
            if (rev) {
              updatedQ.correctAnswerId = rev.correctAnswerId;
              updatedQ.explanation = rev.explanation;
              updatedQ.keyImageUrl = rev.keyImageUrl;
            }
          }

          if (!updatedQ.contextId || !existingContextIds.has(updatedQ.contextId)) {
            const passage = updatedQ.sharedPassage?.trim();
            if (passage && passage.length > 0) {
              let targetContextId = passageToContextIdMap.get(passage);
              if (!targetContextId) {
                syntheticCounter++;
                targetContextId = `synth-ctx-sec${secIdx}-${syntheticCounter}`;
                contexts.push({
                  id: targetContextId,
                  text: passage,
                });
                existingContextIds.add(targetContextId);
                passageToContextIdMap.set(passage, targetContextId);
              }
              updatedQ.contextId = targetContextId;
            }
          }

          return updatedQ;
        });

        return {
          ...sec,
          contexts,
          questions: normalizedQuestions,
        };
      }),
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

  // Synchronize timeRemainingRef whenever active section changes
  useEffect(() => {
    if (sectionTimeRemaining !== undefined) {
      timeRemainingRef.current = sectionTimeRemaining;
    } else if (currentSection) {
      timeRemainingRef.current = currentSection.durationMinutes * 60;
    }
  }, [currentSectionIndex, sectionTimeRemaining, currentSection]);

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

  const activeQuestionIndex = useMemo(() => {
    const idx = currentSection.questions.findIndex((q) => q.id === activeQuestionId);
    return idx >= 0 ? idx : 0;
  }, [currentSection.questions, activeQuestionId]);

  const activeQuestion = currentSection.questions[activeQuestionIndex] || currentSection.questions[0];

  const handlePrevQuestion = useCallback(() => {
    if (activeQuestionIndex > 0) {
      const prevQ = currentSection.questions[activeQuestionIndex - 1];
      setActiveQuestionId(prevQ.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeQuestionIndex, currentSection.questions]);

  const handleNextQuestion = useCallback(() => {
    if (activeQuestionIndex < currentSection.questions.length - 1) {
      const nextQ = currentSection.questions[activeQuestionIndex + 1];
      setActiveQuestionId(nextQ.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeQuestionIndex, currentSection.questions]);

  const handleSelectQuestionFromGrid = useCallback((qId: string) => {
    setActiveQuestionId(qId);
    if (mobileViewMode === "list") {
      setTimeout(() => {
        const el = document.getElementById(`question-item-${qId}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [mobileViewMode]);

  const activeQuestionClusterInfo = useMemo(() => {
    if (!activeQuestion?.contextId || !contextMap.has(activeQuestion.contextId)) {
      return null;
    }
    const ctx = contextMap.get(activeQuestion.contextId)!;
    const clusterQs = currentSection.questions.filter((q) => q.contextId === activeQuestion.contextId);
    const minQNum = Math.min(...clusterQs.map((q) => q.questionNumber));
    const maxQNum = Math.max(...clusterQs.map((q) => q.questionNumber));
    const answeredCount = clusterQs.filter((q) => Boolean(answers[q.id] && answers[q.id].trim() !== "")).length;
    const splitCtx = splitQuestionInstruction(ctx.text || "");

    return {
      minQNum,
      maxQNum,
      answeredCount,
      totalCount: clusterQs.length,
      instructionText: splitCtx.instruction || "Đọc ngữ liệu dưới đây và trả lời các câu hỏi:",
      passageText: splitCtx.body || ctx.text,
      passageImageUrl: ctx.imageUrl,
    };
  }, [activeQuestion, contextMap, currentSection.questions, answers]);

  const handleOpenPassageDrawer = useCallback(
    (data: {
      passageText?: string;
      passageImageUrl?: string;
      instructionText?: string;
      minQNum: number;
      maxQNum: number;
      answeredCount?: number;
      totalCount?: number;
    }) => {
      setActivePassageData(data);
      setIsPassageDrawerOpen(true);
    },
    []
  );

  const handleOpenClusterPassage = useCallback(() => {
    if (activeQuestionClusterInfo) {
      handleOpenPassageDrawer(activeQuestionClusterInfo);
    }
  }, [activeQuestionClusterInfo, handleOpenPassageDrawer]);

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
      const nextIdx = currentSectionIndex + 1;
      const nextSec = activeExam.sections[nextIdx];
      const newDurationSeconds = nextSec ? nextSec.durationMinutes * 60 : 60 * 60;
      timeRemainingRef.current = newDurationSeconds;
      setSectionTimeRemaining(undefined);
      setCurrentSectionIndex(nextIdx);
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
      const res = await submitExamAction({
        examId: exam.id,
        answers,
        durationSeconds: timeUsedSeconds,
        telemetry: telemetryRef.current,
      });

      if (res.success) {
        setSubmitResult(res);
        clearSavedState();

        // Tự động đồng bộ các câu trả lời sai vào Sổ tay câu sai (Mistake Notebook)
        if (res.wrongQuestions && res.wrongQuestions.length > 0) {
          recordExamMistakes(
            res.wrongQuestions.map((wq) => ({
              questionId: wq.questionId,
              examId: exam.id,
              examTitle: exam.title,
              subject: wq.subject || "Toán học",
              section: wq.section || "Chung",
              text: wq.text,
              options: wq.options,
              type: (wq.options && wq.options.length > 0 ? "multiple-choice" : "fill-in-the-blank") as any,
              correctAnswerId: wq.correctAnswerId,
              userAnswerId: wq.selectedAnswerId || "",
              explanation: wq.explanation,
              imageUrl: wq.imageUrl,
            }))
          );
        }

        setExamState("submitted");
        setShowConfirmModal(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        alert(res.error || "Không thể chấm điểm bài thi lúc này. Vui lòng thử lại.");
      }
    } catch (err: any) {
      console.error("Submit error:", err);
      alert("Đã xảy ra lỗi khi nộp bài thi. Vui lòng kiểm tra kết nối mạng và thử lại.");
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
          onReview={(sectionIndex?: number) => {
            setExamState("review");
            const targetIdx =
              typeof sectionIndex === "number" && sectionIndex >= 0 && sectionIndex < activeExam.sections.length
                ? sectionIndex
                : 0;
            setCurrentSectionIndex(targetIdx);
            const targetSec = activeExam.sections[targetIdx];
            if (targetSec?.questions.length > 0) {
              setActiveQuestionId(targetSec.questions[0].id);
            }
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

              {/* Center: Exam Title & Section Selector */}
              <div className="flex flex-col items-center justify-center min-w-0 text-center">
                <div className="text-[11px] sm:text-[12px] font-semibold text-slate-600 uppercase tracking-wide truncate max-w-xl">
                  {exam.title}
                </div>
                {examState === "review" && activeExam.sections.length > 1 ? (
                  <div className="flex items-center gap-1 mt-1 bg-slate-200/80 p-0.5 rounded-lg border border-slate-300">
                    {activeExam.sections.map((sec, idx) => {
                      const isActive = currentSectionIndex === idx;
                      const secCorrect = sec.questions.filter((q) => answers[q.id] === q.correctAnswerId).length;
                      return (
                        <button
                          key={sec.id || idx}
                          type="button"
                          onClick={() => {
                            setCurrentSectionIndex(idx);
                            if (sec.questions.length > 0) setActiveQuestionId(sec.questions[0].id);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            isActive
                              ? "bg-[#0F766E] text-white shadow-xs"
                              : "bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                          title={`Xem đáp án & lời giải ${sec.title}`}
                        >
                          <span>{`Phần ${idx + 1}`}</span>
                          <span
                            className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                              isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {secCorrect}/{sec.questions.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="inline-block mt-0.5 px-3 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase bg-white border border-slate-300 rounded text-slate-800">
                    {sectionDisplayName}
                  </span>
                )}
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

            {/* Second Row: Desktop 50-Question Squircle Navigator Strip */}
            <div className="hidden md:flex flex-wrap items-center gap-1 py-1 border-t border-slate-200/80 pt-2">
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

            {/* Mobile Navigation Strip: Quick Jump Pill + View Mode Switcher */}
            <div className="flex md:hidden items-center justify-between py-1 border-t border-slate-200/80 pt-1.5 text-xs">
              <button
                type="button"
                onClick={() => setIsGridSheetOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 font-bold active:scale-95 transition-all shadow-2xs cursor-pointer"
                title="Mở bảng câu hỏi"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>Câu {activeQuestion?.questionNumber || 1}/{currentSection.questions.length}</span>
                <span className="text-[10px] text-slate-500 font-normal">
                  ({currentSection.questions.filter((q) => Boolean(answers[q.id] && answers[q.id].trim() !== "")).length} đã làm)
                </span>
              </button>

              <div className="inline-flex bg-slate-200/90 p-0.5 rounded-lg text-[10.5px] font-bold">
                <button
                  type="button"
                  onClick={() => handleToggleMobileViewMode("single")}
                  className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                    mobileViewMode === "single"
                      ? "bg-white text-[#0F766E] shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title="Chế độ làm từng câu (Thẻ tập trung)"
                >
                  Từng câu
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMobileViewMode("list")}
                  className={`px-2 py-0.5 rounded transition-all cursor-pointer ${
                    mobileViewMode === "list"
                      ? "bg-white text-[#0F766E] shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title="Chế độ cuộn liên tục (Xem toàn bộ)"
                >
                  Cuộn
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Single Question View (When single mode active) */}
        {mobileViewMode === "single" && (
          <div className="block md:hidden px-3 pt-3">
            {activeQuestion && (
              <MobileSingleQuestionView
                key={`mobile-single-${activeQuestion.id}`}
                question={activeQuestion}
                questionIndex={activeQuestionIndex}
                totalQuestions={currentSection.questions.length}
                selectedAnswerId={answers[activeQuestion.id]}
                onAnswerSelect={handleAnswer}
                isFlagged={Boolean(flagged[activeQuestion.id])}
                onToggleFlag={handleToggleFlag}
                onReportQuestion={setReportingQuestion}
                onPrev={handlePrevQuestion}
                onNext={handleNextQuestion}
                onOpenGrid={() => setIsGridSheetOpen(true)}
                onOpenPassage={handleOpenClusterPassage}
                hasPassage={Boolean(activeQuestionClusterInfo)}
                clusterInfo={
                  activeQuestionClusterInfo
                    ? {
                        minQNum: activeQuestionClusterInfo.minQNum,
                        maxQNum: activeQuestionClusterInfo.maxQNum,
                        answeredCount: activeQuestionClusterInfo.answeredCount,
                        totalCount: activeQuestionClusterInfo.totalCount,
                      }
                    : undefined
                }
                instructionText={
                  splitQuestionInstruction(activeQuestion.text).instruction
                }
                examState={examState === "review" ? "review" : "taking"}
                isLastQuestion={activeQuestionIndex === currentSection.questions.length - 1}
                onSubmitOrNextSection={() => {
                  setModalAction(isLastSection ? "submit-exam" : "next-section");
                  setShowConfirmModal(true);
                }}
                fontSize={fontSize}
                isAdmin={isAdmin}
                reviewKey={submitResult?.reviewKeys?.[activeQuestion.id]}
              />
            )}
          </div>
        )}

        {/* Main Content: Single Questions (Centered) + Cluster Questions (Unified Gray Split Container) */}
        <main className={`${mobileViewMode === "single" ? "hidden md:block" : "block"} max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-6 flex-1 space-y-10`}>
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
                      {block.instructionText &&
                        block.instructionText.length <= 120 &&
                        block.instructionText !== block.passageText && (
                        <h3 className="text-[13.5px] sm:text-[14px] font-bold text-slate-800">
                          {block.instructionText}
                        </h3>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenPassageDrawer({
                            passageText: block.passageText,
                            passageImageUrl: block.passageImageUrl,
                            instructionText: block.instructionText,
                            minQNum: block.minQNum,
                            maxQNum: block.maxQNum,
                            answeredCount,
                            totalCount: block.questions.length,
                          })
                        }
                        className="inline-flex lg:hidden items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-teal-300 text-[#0F766E] text-xs font-bold shadow-2xs active:scale-95 transition-all cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Xem bài đọc</span>
                      </button>
                      <span className="px-3 py-1 rounded-full bg-white border border-slate-300 text-xs font-semibold text-slate-700 shrink-0">
                        Đã trả lời {answeredCount}/{block.questions.length} câu
                      </span>
                    </div>
                  </div>

                  {/* Horizontal 2-Column Split inside the Gray Box */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                    {/* Left Column inside Gray Box: Sticky Reading Passage (Desktop) + Preview Box (Mobile) */}
                    <div className="lg:col-span-5 lg:sticky lg:top-32 bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs max-h-[240px] lg:max-h-[78vh] overflow-y-auto">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        <span>Ngữ liệu đọc hiểu ({block.minQNum} – {block.maxQNum})</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenPassageDrawer({
                              passageText: block.passageText,
                              passageImageUrl: block.passageImageUrl,
                              instructionText: block.instructionText,
                              minQNum: block.minQNum,
                              maxQNum: block.maxQNum,
                              answeredCount,
                              totalCount: block.questions.length,
                            })
                          }
                          className="lg:hidden text-[#0F766E] font-bold lowercase first-letter:uppercase hover:underline cursor-pointer"
                        >
                          Mở toàn màn hình ↗
                        </button>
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
                          reviewKey={submitResult?.reviewKeys?.[question.id]}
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
                      reviewKey={submitResult?.reviewKeys?.[question.id]}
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
              <div className="flex flex-wrap items-center justify-center gap-3">
                {currentSectionIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx = currentSectionIndex - 1;
                      setCurrentSectionIndex(prevIdx);
                      const prevSec = activeExam.sections[prevIdx];
                      if (prevSec?.questions.length > 0) setActiveQuestionId(prevSec.questions[0].id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Xem lại Phần {currentSectionIndex}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setExamState("submitted")}
                  className="px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
                >
                  QUAY LẠI BẢNG KẾT QUẢ
                </button>
                {currentSectionIndex < activeExam.sections.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = currentSectionIndex + 1;
                      setCurrentSectionIndex(nextIdx);
                      const nextSec = activeExam.sections[nextIdx];
                      if (nextSec?.questions.length > 0) setActiveQuestionId(nextSec.questions[0].id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Xem tiếp Phần {currentSectionIndex + 2}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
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

        {/* Mobile 50-Question Quick Jump Sheet */}
        <MobileQuestionGridSheet
          isOpen={isGridSheetOpen}
          onClose={() => setIsGridSheetOpen(false)}
          questions={currentSection.questions}
          activeQuestionId={activeQuestionId}
          answers={answers}
          flagged={flagged}
          onSelectQuestion={handleSelectQuestionFromGrid}
          examState={examState === "review" ? "review" : "taking"}
          sectionTitle={sectionDisplayName}
        />

        {/* Mobile Cluster Reading Passage Drawer */}
        <MobilePassageDrawer
          isOpen={isPassageDrawerOpen}
          onClose={() => setIsPassageDrawerOpen(false)}
          passageText={activePassageData?.passageText}
          passageImageUrl={activePassageData?.passageImageUrl}
          instructionText={activePassageData?.instructionText}
          minQNum={activePassageData?.minQNum || 1}
          maxQNum={activePassageData?.maxQNum || 1}
          answeredCount={activePassageData?.answeredCount}
          totalCount={activePassageData?.totalCount}
        />
      </div>
    </AntiCheatWrapper>
  );
}
