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
import { History, Play, Trash2, ArrowLeft, ArrowRight, BookOpen, LayoutGrid, ShieldCheck, Clock, FileCheck2, Award, Sparkles, CheckCircle2, AlertTriangle, ArrowRightCircle, Lock } from "lucide-react";
import Link from "next/link";
import { submitExamAction, SubmitExamResult } from "@/actions/exam";
import { recordExamMistakes } from "@/lib/mistakeStorage";
import { isAnswerCorrect } from "@/lib/scoringHelper";
import { ResultSummary } from "./ResultSummary";
import { MobilePassageDrawer } from "./MobilePassageDrawer";
import { MobileQuestionGridSheet } from "./MobileQuestionGridSheet";
import { MobileSingleQuestionView } from "./MobileSingleQuestionView";
import { AccessibleDialog, AccessibleDialogTitle } from "@/components/ui/AccessibleDialog";

interface ExamEngineProps {
  exam: Exam;
  isAdmin?: boolean;
  initialMode?: "intro" | "taking" | "submitted" | "review";
  initialAnswers?: Record<string, string>;
  initialDurationSeconds?: number;
  initialSubmitResult?: SubmitExamResult;
  sessionToken?: string;
  candidateInfo?: {
    code?: string;
    name?: string;
    room?: string;
  };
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

export function ExamEngine({
  exam,
  isAdmin = false,
  initialMode = "intro",
  initialAnswers,
  initialDurationSeconds = 0,
  initialSubmitResult,
  sessionToken,
  candidateInfo,
}: ExamEngineProps) {
  const [examState, setExamState] = useState<"intro" | "taking" | "submitted" | "review">(initialMode);
  const [activeSessionToken, setActiveSessionToken] = useState<string>(sessionToken || "");
  const [candidate, setCandidate] = useState<{
    code: string;
    name: string;
    room: string;
  }>(() => ({
    code: candidateInfo?.code || "HSA-2026-8842",
    name: candidateInfo?.name || "Thí sinh Khảo thí",
    room: candidateInfo?.room || "Phòng máy CBT #04 · Trạm thi Hà Nội",
  }));
  const [isStartingExam, setIsStartingExam] = useState(false);
  const [fontSize, setFontSize] = useState<"small" | "normal" | "large">("normal");

  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers || {});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [activeQuestionId, setActiveQuestionId] = useState<string>("");

  const [timeUsedSeconds, setTimeUsedSeconds] = useState(initialDurationSeconds);
  const [retakeCount, setRetakeCount] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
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
  const [submitResult, setSubmitResult] = useState<SubmitExamResult | null>(initialSubmitResult || null);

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
    const hasReviewKeys = (examState === "review" || examState === "submitted") && Boolean(submitResult?.reviewKeys);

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

          if (hasReviewKeys && submitResult?.reviewKeys) {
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
      const stillInSection = currentSection.questions.some((q) => q.id === activeQuestionId);
      if (!stillInSection) {
        setActiveQuestionId(currentSection.questions[0].id);
      }
    }
  }, [currentSectionIndex, currentSection, activeQuestionId]);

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
    } else if (examState === "review" && currentSectionIndex > 0) {
      const prevIdx = currentSectionIndex - 1;
      const prevSec = activeExam.sections[prevIdx];
      setCurrentSectionIndex(prevIdx);
      if (prevSec?.questions.length > 0) {
        setActiveQuestionId(prevSec.questions[prevSec.questions.length - 1].id);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeQuestionIndex, currentSection.questions, examState, currentSectionIndex, activeExam.sections]);

  const handleNextQuestion = useCallback(() => {
    if (activeQuestionIndex < currentSection.questions.length - 1) {
      const nextQ = currentSection.questions[activeQuestionIndex + 1];
      setActiveQuestionId(nextQ.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (examState === "review" && currentSectionIndex < activeExam.sections.length - 1) {
      const nextIdx = currentSectionIndex + 1;
      const nextSec = activeExam.sections[nextIdx];
      setCurrentSectionIndex(nextIdx);
      if (nextSec?.questions.length > 0) {
        setActiveQuestionId(nextSec.questions[0].id);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeQuestionIndex, currentSection.questions, examState, currentSectionIndex, activeExam.sections]);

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

  const handleStartExam = async () => {
    if (isStartingExam) return;
    setIsStartingExam(true);
    let token = activeSessionToken;

    if (!token) {
      try {
        const res = await fetch("/api/exam/session/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ examId: exam.id }),
        });
        const data = await res.json();
        if (data.success && data.session?.token) {
          token = data.session.token;
          setActiveSessionToken(token);
          if (data.session.candidateCode) {
            setCandidate((prev) => ({
              ...prev,
              code: data.session.candidateCode,
              name: data.session.candidateName || prev.name,
              room: data.session.roomCode || prev.room,
            }));
          }
        }
      } catch (err) {
        console.error("Session creation error fallback:", err);
      }
    }

    if (!token) {
      token = `ses_hsa_${Math.random().toString(36).substring(2, 8)}${Math.random().toString(36).substring(2, 6)}`;
      setActiveSessionToken(token);
    }

    // Mask URL in address bar to hide raw exam slug (anti-pattern)
    if (typeof window !== "undefined") {
      try {
        window.history.replaceState(null, "", `/exam/${token}`);
      } catch {
        // ignore
      }
    }

    setExamState("taking");
    setIsStartingExam(false);
  };

  const handleSubmitExam = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitExamAction({
        examId: exam.id,
        answers,
        durationSeconds: timeUsedSeconds,
        telemetry: telemetryRef.current,
        sessionToken: activeSessionToken || undefined,
      });

      if (res.success) {
        setSubmitResult(res);
        setSubmitError(null);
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
        setSubmitError(res.error || "Không thể chấm điểm bài thi lúc này. Vui lòng thử nộp lại.");
        setShowConfirmModal(false);
      }
    } catch (err: any) {
      console.error("Submit error:", err);
      setSubmitError("Lỗi kết nối khi nộp bài thi. Bài làm của bạn vẫn được giữ nguyên — hãy bấm thử nộp lại.");
      setShowConfirmModal(false);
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
  // 1. INTRO SCREEN (Trang Bắt Đầu Thi: Giấy Báo Nhận Ca Khảo Thí Chuẩn Academic)
  // =========================================================================
  if (examState === "intro") {
    return (
      <div className="min-h-screen bg-[#FBF7F2] dark:bg-[#140B09] flex flex-col font-sans select-none text-[#1F1411] dark:text-[#F3ECE4] transition-colors">
        {/* Restore Unfinished Session Modal */}
        <AccessibleDialog
          open={Boolean(showRestoreModal && savedState)}
          onOpenChange={(open) => {
            if (!open) handleDeclineRestore();
          }}
          maxWidthClassName="max-w-md"
          panelClassName="rounded-xl p-6 space-y-5"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#FEF3C7] dark:bg-[#38230D] border border-[#FDE68A] dark:border-[#523315] text-[#B45309] dark:text-[#F59E0B] flex items-center justify-center shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div>
              <AccessibleDialogTitle className="text-base font-bold text-[#1F1411] dark:text-white">
                Tiếp tục bài thi đang làm dở?
              </AccessibleDialogTitle>
              <p className="text-xs text-[#5C4D44] dark:text-[#C5B7AD] mt-1 leading-relaxed">
                Hệ thống ghi nhận bạn đã trả lời{" "}
                <strong className="text-[#1F1411] dark:text-white">{Object.keys(savedState?.answers || {}).length} câu</strong> trong phiên trước.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDeclineRestore}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-[#D9CFC6] dark:border-[#3D2924] hover:bg-slate-50 dark:hover:bg-[#281814] text-[#5C4D44] dark:text-[#C5B7AD] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Làm mới từ đầu</span>
            </button>
            <button
              type="button"
              onClick={handleConfirmRestore}
              className="min-h-[40px] px-5 py-2 rounded-lg bg-[#B45309] hover:bg-[#9A4407] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Tiếp tục làm bài</span>
            </button>
          </div>
        </AccessibleDialog>

        {/* Top Proctoring Bar */}
        <header className="h-14 bg-white/90 dark:bg-[#1A100D]/90 backdrop-blur-md border-b border-[#E5DACF] dark:border-[#2D1C17] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors">
          <div className="flex items-center gap-3">
            <Link
              href="/exams"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C4A42] dark:text-[#A8988F] hover:text-[#B45309] dark:hover:text-[#F59E0B] px-2.5 py-1.5 rounded-lg border border-transparent hover:border-[#E5DACF] dark:border-[#2D1C17] transition"
              title="Quay lại danh sách đề thi"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kho đề thi</span>
            </Link>
            <span className="text-[#C5B7AD] dark:text-[#4A3B34]">/</span>
            <span className="text-xs font-bold text-[#1F1411] dark:text-[#FBF7F2] tracking-wide truncate max-w-[200px] sm:max-w-xs">
              {exam.title}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#132A1C] border border-[#A7F3D0] dark:border-[#1E4D30] text-[#065F46] dark:text-[#34D399] text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
              <span>Trạm thi CBT trực tuyến · Đã kết nối</span>
            </div>
          </div>
        </header>

        {/* Main Examination Launchpad */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
          <div className="w-full max-w-[740px] space-y-5">

            {/* 1. HSA Exam Progression Stepper (3 Chặng Thi 195 Phút Chuẩn ĐHQGHN) */}
            <div className="rounded-2xl border border-[#E5DACF] dark:border-[#2D1C17] bg-white dark:bg-[#1A100D] p-3.5 sm:p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-[#7A6B63] dark:text-[#9A8B81] mb-2 px-1">
                <span>TIẾN TRÌNH KỲ THI TOÀN PHẦN (195 PHÚT · 150 CÂU)</span>
                <span className="text-[#B45309] dark:text-[#F59E0B] font-extrabold">Chặng 1 / 3</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {/* Step 1: Active */}
                <div className="rounded-xl border border-[#B45309]/30 dark:border-[#F59E0B]/30 bg-[#FEF3C7]/50 dark:bg-[#2D1D10]/50 p-2.5 flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-[#B45309] dark:bg-[#F59E0B] text-white dark:text-[#180E0B] font-black text-xs flex items-center justify-center shrink-0">
                    1
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#1F1411] dark:text-white truncate">Phần 1: Định lượng</div>
                    <div className="text-[10px] text-[#B45309] dark:text-[#F59E0B] font-semibold">75 phút · 50 câu (Hiện tại)</div>
                  </div>
                </div>

                {/* Step 2: Next */}
                <div className="rounded-xl border border-[#E5DACF] dark:border-[#2D1C17] bg-[#FBF7F2] dark:bg-[#140B09] p-2.5 flex items-center gap-2.5 opacity-60">
                  <div className="w-6 h-6 rounded-lg bg-[#E5DACF] dark:bg-[#2D1C17] text-[#7A6B63] dark:text-[#9A8B81] font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1F1411] dark:text-white truncate">Phần 2: Văn học</div>
                    <div className="text-[10px] text-[#7A6B63] dark:text-[#9A8B81]">60 phút · 50 câu</div>
                  </div>
                </div>

                {/* Step 3: Elective */}
                <div className="rounded-xl border border-[#E5DACF] dark:border-[#2D1C17] bg-[#FBF7F2] dark:bg-[#140B09] p-2.5 flex items-center gap-2.5 opacity-60">
                  <div className="w-6 h-6 rounded-lg bg-[#E5DACF] dark:bg-[#2D1C17] text-[#7A6B63] dark:text-[#9A8B81] font-bold text-xs flex items-center justify-center shrink-0">
                    3
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1F1411] dark:text-white truncate">Phần 3: Tự chọn</div>
                    <div className="text-[10px] text-[#7A6B63] dark:text-[#9A8B81]">60 phút · KHTN / Ngoại ngữ</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Main Exam Station Briefing Box (Tôn vinh Logo HSA cũ + Bố cục Cockpit tinh tế) */}
            <div className="relative rounded-3xl border border-[#E5DACF] dark:border-[#2D1C17] bg-white dark:bg-[#1A100D] p-6 sm:p-8 shadow-xl space-y-6 overflow-hidden text-center flex flex-col items-center">
              
              {/* Institution Eyebrow */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#2D1D10] border border-[#FDE68A] dark:border-[#4E341B] text-[#B45309] dark:text-[#F59E0B] text-[11px] font-extrabold uppercase tracking-wide">
                <span>Đại Học Quốc Gia Hà Nội · Hội Đồng Khảo Thí</span>
              </div>

              {/* The Iconic HSA 3-Block Logo Emblem (Giữ nguyên vẹn logo HSA cũ với chất liệu cao cấp) */}
              <div className="flex items-center justify-center gap-3 pt-1">
                <div className="w-12 h-12 rounded-xl bg-[#334155] text-white font-black text-2xl flex items-center justify-center shadow-md ring-1 ring-black/5 dark:ring-white/10 transition-transform hover:scale-105">
                  H
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#0F766E] text-white font-black text-2xl flex items-center justify-center shadow-md ring-1 ring-black/5 dark:ring-white/10 transition-transform hover:scale-105">
                  S
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#B91C1C] text-white font-black text-2xl flex items-center justify-center shadow-md ring-1 ring-black/5 dark:ring-white/10 transition-transform hover:scale-105">
                  A
                </div>
              </div>

              {/* Section Identity */}
              <div className="space-y-1.5 max-w-xl">
                <div className="text-xs font-bold text-[#7A6B63] dark:text-[#9A8B81] uppercase tracking-wider">
                  Kỳ Thi Đánh Giá Năng Lực Học Sinh THPT · Mã đề #{exam.id.replace("exam-", "") || "2460"}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1411] dark:text-white tracking-tight">
                  TƯ DUY ĐỊNH LƯỢNG: TOÁN HỌC &amp; XỬ LÍ SỐ LIỆU
                </h1>
                <p className="text-xs sm:text-[13px] text-[#5C4D44] dark:text-[#C5B7AD] leading-relaxed">
                  Thi thử chuẩn cấu trúc — làm xong bấm <strong className="text-[#1F1411] dark:text-white font-bold">&lt;NỘP BÀI&gt;</strong>. Đánh giá tư duy số học, giải tích, hình học và thống kê thực tiễn.
                </p>
              </div>

              {/* 3. Unified Cockpit Metrics Island (Thanh thông số liền mạch không bị phèn) */}
              <div className="w-full rounded-2xl border border-[#ECE2D8] dark:border-[#2D1C17] bg-[#FBF7F2] dark:bg-[#140B09] p-3 sm:p-4 grid grid-cols-3 divide-x divide-[#ECE2D8] dark:divide-[#2D1C17]">
                <div className="text-center px-2">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase text-[#7A6B63] dark:text-[#9A8B81] block">
                    Thời lượng
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-[#B45309] dark:text-[#F59E0B] mt-0.5">
                    {currentSection.durationMinutes || 75} phút
                  </div>
                  <span className="text-[10px] text-[#7A6B63] dark:text-[#9A8B81] hidden sm:block">
                    Khóa đồng hồ riêng
                  </span>
                </div>

                <div className="text-center px-2">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase text-[#7A6B63] dark:text-[#9A8B81] block">
                    Quy mô đề
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-[#1F1411] dark:text-white mt-0.5">
                    {currentSection.questions.length || 50} câu
                  </div>
                  <span className="text-[10px] text-[#7A6B63] dark:text-[#9A8B81] hidden sm:block">
                    35 chọn + 15 điền số
                  </span>
                </div>

                <div className="text-center px-2">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase text-[#7A6B63] dark:text-[#9A8B81] block">
                    Thang điểm
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-[#0F766E] dark:text-[#34D399] mt-0.5">
                    50.0 điểm
                  </div>
                  <span className="text-[10px] text-[#7A6B63] dark:text-[#9A8B81] hidden sm:block">
                    Mỗi câu đúng 1 điểm
                  </span>
                </div>
              </div>

              {/* 4. Candidate & Ephemeral Security Ribbon */}
              <div className="w-full inline-flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-[#F8F3ED] dark:bg-[#1E1310] border border-[#ECE2D8] dark:border-[#2D1C17] text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[#7A6B63] dark:text-[#9A8B81]">Thí sinh:</span>
                  <strong className="font-bold text-[#1F1411] dark:text-white">{candidate.name}</strong>
                  <span className="font-mono font-bold text-[#B45309] dark:text-[#F59E0B]">({candidate.code})</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#7A6B63] dark:text-[#9A8B81]">
                  <Lock className="w-3 h-3 text-[#10B981]" />
                  <span>Mã phiên: <code className="font-mono font-bold text-[#0F766E] dark:text-[#34D399]">{activeSessionToken || "ses_hsa_8f7b3a9c"}</code> (Ẩn slug gốc, khóa sau nộp)</span>
                </div>
              </div>

              {/* 5. Natural Instruction Callout */}
              <p className="text-xs sm:text-[13px] text-[#5C4D44] dark:text-[#C5B7AD] leading-relaxed max-w-lg">
                Câu điền số nhập số nguyên, số thập phân (dấu phẩy hoặc chấm) hoặc phân số tối giản (ví dụ <code className="font-mono font-bold">31/300</code>). Nếu đã sẵn sàng, bạn hãy bấm nút dưới đây để vào phòng thi.
              </p>

              {/* 6. Prominent Tactile Start Button */}
              <div className="pt-1 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartExam}
                  disabled={isStartingExam}
                  className="min-h-[50px] px-12 sm:px-16 rounded-2xl bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white font-extrabold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 shadow-lg shadow-teal-900/15 hover:shadow-xl transition-all cursor-pointer active:scale-[0.98] disabled:opacity-75 disabled:cursor-wait"
                >
                  {isStartingExam ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                      <span>Đang kích hoạt phòng thi bảo mật...</span>
                    </span>
                  ) : (
                    <>
                      <span>BẮT ĐẦU VÀO PHÒNG THI</span>
                      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </>
                  )}
                </button>
                <span className="text-[11px] text-[#7A6B63] dark:text-[#9A8B81]">
                  Đồng hồ 75 phút sẽ bắt đầu tính giờ ngay khi bạn bấm nút trên.
                </span>
              </div>

            </div>

            {/* Verification Watermark */}
            <div className="text-center">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#8C7D75] dark:text-[#887870] font-semibold">
                TRUNG TÂM KHẢO THÍ ĐHQGHN · HỆ THỐNG PHÒNG THI MÁY TÍNH CHUẨN HÓA (CBT)
              </span>
            </div>

          </div>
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
            const firstSection = exam.sections[0];
            clearSavedState();
            setAnswers({});
            setFlagged({});
            setSubmitResult(null);
            setSubmitError(null);
            setCurrentSectionIndex(0);
            setSectionTimeRemaining(undefined);
            setTimeUsedSeconds(0);
            telemetryRef.current = {};
            timeRemainingRef.current = firstSection ? firstSection.durationMinutes * 60 : 3600;
            setRetakeCount((prev) => prev + 1);
            if (firstSection?.questions.length > 0) {
              setActiveQuestionId(firstSection.questions[0].id);
            }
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
            <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3 mb-2">
              {/* Left: HSA ROOM badge + Font size toggle */}
              <div className="order-1 flex items-center gap-2 shrink-0">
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
                  className="text-xs text-slate-600 hover:text-slate-900 font-medium bg-white border border-slate-200 px-2 py-1 rounded cursor-pointer select-none"
                  title="Đổi cỡ chữ hiển thị"
                >
                  <span className="sm:hidden">A+ {fontSize === "small" ? "90%" : fontSize === "large" ? "115%" : "100%"}</span>
                  <span className="hidden sm:inline">A+ Cỡ chữ: {fontSize === "small" ? "90%" : fontSize === "large" ? "115%" : "100%"}</span>
                </button>
              </div>

              {/* Center: Exam Title & Section Selector (drops cleanly to row 2 on <md so timer never overlaps) */}
              <div className="order-3 w-full md:order-2 md:flex-1 md:w-auto flex flex-col items-center justify-center min-w-0 text-center pt-1.5 md:pt-0 border-t border-slate-200/70 md:border-t-0">
                <div className="text-[11px] sm:text-[12px] font-semibold text-slate-600 uppercase tracking-wide truncate w-full max-w-xl">
                  {exam.title}
                </div>
                {examState === "review" && activeExam.sections.length > 1 ? (
                  <div className="flex items-center gap-1 mt-1 bg-slate-200/80 p-0.5 rounded-lg border border-slate-300 max-w-full overflow-x-auto">
                    {activeExam.sections.map((sec, idx) => {
                      const isActive = currentSectionIndex === idx;
                      const secCorrect = sec.questions.filter((q) =>
                        isAnswerCorrect(answers[q.id], q.correctAnswerId, q.type)
                      ).length;
                      return (
                        <button
                          key={sec.id || idx}
                          type="button"
                          onClick={() => {
                            setCurrentSectionIndex(idx);
                            if (sec.questions.length > 0) setActiveQuestionId(sec.questions[0].id);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                            isActive
                              ? "bg-[#2563EB] text-white shadow-xs"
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
                  <span className="inline-block max-w-full truncate mt-0.5 px-3 py-0.5 text-[11px] font-bold uppercase bg-white border border-slate-300 rounded text-slate-800">
                    {sectionDisplayName}
                  </span>
                )}
              </div>

              {/* Right: Timer & NỘP BÀI */}
              <div className="order-2 md:order-3 flex items-center gap-2 sm:gap-3 shrink-0">
                {examState === "taking" ? (
                  <>
                    <Timer
                      key={`section-timer-${retakeCount}-${currentSectionIndex}`}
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
                      className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold px-3 sm:px-3.5 py-2 min-h-[38px] rounded shadow-sm transition-colors cursor-pointer uppercase shrink-0"
                    >
                      {isLastSection ? "NỘP BÀI" : "PHẦN TIẾP"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setExamState("submitted")}
                    className="px-3 py-2 min-h-[38px] rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Bảng điểm</span>
                  </button>
                )}
              </div>
            </div>

            {submitError && (
              <div className="mb-2 px-3 py-2 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">{submitError}</span>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  disabled={isSubmitting}
                  className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Đang nộp lại..." : "Thử nộp lại ngay"}
                </button>
              </div>
            )}

            {/* Second Row: Desktop 50-Question Squircle Navigator Strip */}
            <div className="hidden md:flex flex-wrap items-center gap-1 py-1 border-t border-slate-200/80 pt-2">
              {currentSection.questions.map((q) => {
                const isAnswered = Boolean(answers[q.id] && answers[q.id].trim() !== "");
                const isFlagged = Boolean(flagged[q.id]);
                const isCurrent = activeQuestionId === q.id;
                const isCorrect = isAnswerCorrect(answers[q.id], q.correctAnswerId, q.type);

                let pillStyle = "bg-[#E2E8F0] text-slate-600 hover:bg-slate-300";

                if (examState === "review") {
                  if (isCorrect) {
                    pillStyle = "bg-[#059669] text-white";
                  } else if (isAnswered) {
                    pillStyle = "bg-rose-600 text-white";
                  }
                } else {
                  if (isFlagged) {
                    pillStyle = "bg-amber-500 text-white";
                  } else if (isAnswered) {
                    pillStyle = "bg-[#2563EB] text-white";
                  }
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleNavigate(q.id)}
                    className={`min-w-[28px] h-[28px] px-1 rounded-[6px] text-[10.5px] font-bold flex items-center justify-center transition-colors cursor-pointer select-none ${pillStyle} ${
                      isCurrent ? "ring-2 ring-slate-900 ring-offset-1" : ""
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
                className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white border border-slate-300 text-slate-800 font-bold active:scale-[0.97] transition-colors shadow-2xs cursor-pointer"
                title="Mở bảng câu hỏi"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Câu {activeQuestion?.questionNumber || 1}/{currentSection.questions.length}</span>
                <span className="text-[10px] text-slate-600 font-normal">
                  ({currentSection.questions.filter((q) => Boolean(answers[q.id] && answers[q.id].trim() !== "")).length} đã làm)
                </span>
              </button>

              <div className="inline-flex bg-slate-200/90 p-0.5 rounded-lg text-[10.5px] font-bold">
                <button
                  type="button"
                  onClick={() => handleToggleMobileViewMode("single")}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    mobileViewMode === "single"
                      ? "bg-white text-[#2563EB] shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title="Chế độ làm từng câu (Thẻ tập trung)"
                >
                  Từng câu
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMobileViewMode("list")}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    mobileViewMode === "list"
                      ? "bg-white text-[#2563EB] shadow-2xs"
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
                isFirstSection={currentSectionIndex === 0}
                isLastSection={isLastSection}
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
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] block mb-0.5">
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
                        className="inline-flex lg:hidden items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-blue-200 text-[#2563EB] text-xs font-bold shadow-2xs active:scale-[0.97] transition-colors cursor-pointer"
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
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2">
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
                          className="lg:hidden text-[#2563EB] font-bold lowercase first-letter:uppercase hover:underline cursor-pointer"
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
                  <div className="bg-[#F1F5F9] border-l-4 border-[#2563EB] px-4 py-2.5 rounded-r-lg mb-3 flex items-center justify-between gap-2">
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
                className="px-8 py-2.5 min-h-[44px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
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
                    className="px-5 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Xem lại Phần {currentSectionIndex}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setExamState("submitted")}
                  className="px-6 py-2.5 min-h-[44px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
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
                    className="px-5 py-2.5 min-h-[44px] rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#2563EB] font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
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
        <AccessibleDialog
          open={showConfirmModal}
          onOpenChange={setShowConfirmModal}
          maxWidthClassName="max-w-md"
          panelClassName="rounded-xl p-6"
        >
          <AccessibleDialogTitle className="text-base font-bold text-[#0F172A] mb-2">
            {modalAction === "submit-exam" ? "Xác nhận nộp bài thi?" : "Chuyển sang phần thi tiếp theo?"}
          </AccessibleDialogTitle>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
            Bạn đã hoàn thành{" "}
            <strong className="text-[#0F172A]">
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
              className="px-4 py-2 min-h-[44px] rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Quay lại làm tiếp
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleNextSection}
              className="px-5 py-2 min-h-[44px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? "Đang chấm điểm..."
                : modalAction === "submit-exam"
                ? "Xác nhận Nộp bài"
                : "Chuyển phần"}
            </button>
          </div>
        </AccessibleDialog>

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
