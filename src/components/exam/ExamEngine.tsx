"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { preprocessLatex } from "@/lib/latexHelper";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";
import { Exam, Question, Context } from "@/types/exam";
import { QuestionTelemetry } from "@/types/autopsy";
import dynamic from "next/dynamic";
import { QuestionRenderer } from "./QuestionRenderer";
import { QuestionReportModal } from "./QuestionReportModal";
import { Timer } from "./Timer";
import { useAutoSave } from "@/hooks/useAutoSave";
import { AntiCheatWrapper } from "./AntiCheatWrapper";
import { History, Play, Trash2, ArrowLeft, ArrowRight, BookOpen, LayoutGrid, ShieldCheck, Clock, FileCheck2, Award, Sparkles, CheckCircle2, AlertTriangle, ArrowRightCircle, Lock, Flag } from "lucide-react";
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
  const [fontScale, setFontScale] = useState<number>(1);
  const [surfaceMode, setSurfaceMode] = useState<"ivory" | "vnu">("ivory");
  const [showTransition, setShowTransition] = useState(false);
  const [transitionSeconds, setTransitionSeconds] = useState(60);

  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers || {});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [activeQuestionId, setActiveQuestionId] = useState<string>("");

  const [timeUsedSeconds, setTimeUsedSeconds] = useState(initialDurationSeconds);
  const [retakeCount, setRetakeCount] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [modalAction, setModalAction] = useState<"next-section" | "submit-exam">("submit-exam");

  // Load saved font scale and support Ctrl + Mouse Wheel font-only zoom in exam room
  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem("hsaroom_exam_font_scale"));
      if (Number.isFinite(saved) && saved >= 0.8 && saved <= 1.6) {
        setFontScale(Math.round(saved * 20) / 20);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("hsaroom_exam_font_scale", String(fontScale));
    } catch {
      // Ignore storage access errors
    }
  }, [fontScale]);

  useEffect(() => {
    if (examState !== "taking" && examState !== "review") return;
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      setFontScale((prev) => Math.max(0.8, Math.min(1.6, Math.round((prev + delta) * 20) / 20)));
    };
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [examState]);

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
      const savedSurface = localStorage.getItem("hsa_exam_surface_mode");
      if (savedSurface === "ivory" || savedSurface === "vnu") {
        setSurfaceMode(savedSurface);
      }
    }
  }, []);

  const handleToggleSurfaceMode = useCallback(() => {
    setSurfaceMode((prev) => {
      const next = prev === "ivory" ? "vnu" : "ivory";
      if (typeof window !== "undefined") {
        localStorage.setItem("hsa_exam_surface_mode", next);
      }
      return next;
    });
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
  // and guarantees strictly sequential questionNumber (1..N) across all sections.
  const activeExam = useMemo(() => {
    const hasReviewKeys = (examState === "review" || examState === "submitted") && Boolean(submitResult?.reviewKeys);
    let sequentialNumber = 1;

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
          const updatedQ = { ...q, questionNumber: sequentialNumber++ };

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

  const advanceToNextSection = useCallback(() => {
    const nextIdx = currentSectionIndex + 1;
    const nextSec = activeExam.sections[nextIdx];
    const newDurationSeconds = nextSec ? nextSec.durationMinutes * 60 : 60 * 60;
    timeRemainingRef.current = newDurationSeconds;
    setSectionTimeRemaining(undefined);
    setCurrentSectionIndex(nextIdx);
    setShowTransition(false);
    setShowConfirmModal(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentSectionIndex, activeExam.sections]);

  useEffect(() => {
    if (!showTransition) return;
    setTransitionSeconds(60);
    const id = setInterval(() => {
      setTransitionSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setTimeout(() => {
            advanceToNextSection();
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [showTransition, advanceToNextSection]);

  const handleNextSection = () => {
    if (!isLastSection) {
      setShowConfirmModal(false);
      setTransitionSeconds(60);
      setShowTransition(true);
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
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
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

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#132A1C] border border-[#A7F3D0] dark:border-[#1E4D30] text-[#065F46] dark:text-[#34D399] text-xs font-bold whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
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
  // 2B. INTER-SECTION 60-SECOND TRANSITION SCREEN (Chuẩn VNU-CET / iTest)
  // =========================================================================
  if (examState === "taking" && showTransition && !isLastSection) {
    const nextSection = activeExam.sections[currentSectionIndex + 1];
    return (
      <div className={`min-h-screen flex flex-col font-sans text-[#141413] ${surfaceMode === "ivory" ? "bg-[#FAF9F5]" : "bg-white"}`}>
        <header className="sticky top-0 z-30 bg-[#F2EFE9] border-b border-[#E7E5E4] px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-[#047857]">
            <span className="px-1.5 py-0.5 border border-[#047857] bg-white rounded">HSA</span>
            <span>&gt;&gt;&gt; Phần {currentSectionIndex + 2}/{activeExam.sections.length}</span>
          </div>
          <span className="text-xs font-semibold text-[#57534E] uppercase tracking-wide truncate max-w-md">
            {exam.title}
          </span>
          <span className="font-mono text-sm font-extrabold text-[#DC2626] tabular-nums">
            00:{String(transitionSeconds).padStart(2, "0")}
          </span>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-12 space-y-5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
            Chuyển sang phần thi tiếp theo
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[#047857] uppercase tracking-wide max-w-xl">
            PHẦN {currentSectionIndex + 2}: {nextSection?.title || "PHẦN TIẾP THEO"}
          </h1>
          <p className="text-xs sm:text-sm text-[#57534E]">
            Thời gian làm bài: <strong className="text-[#141413]">{nextSection?.durationMinutes || 60} phút</strong>
            {" · "}
            Số câu hỏi: <strong className="text-[#141413]">{nextSection?.questions.length || 0} câu</strong>
            {" · "}
            Thang điểm: <strong className="text-[#141413]">{nextSection?.questions.length || 50} điểm</strong>
          </p>

          {/* 3-hexagon H-S-A emblem */}
          <div className="flex items-center gap-1.5 py-3" aria-hidden="true">
            {[
              { ch: "H", bg: "#6B7280" },
              { ch: "S", bg: "#047857" },
              { ch: "A", bg: "#DC2626" },
            ].map((h) => (
              <div
                key={h.ch}
                className="w-16 h-16 flex items-center justify-center text-white font-serif text-3xl font-bold select-none"
                style={{
                  backgroundColor: h.bg,
                  clipPath: "polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)",
                }}
              >
                {h.ch}
              </div>
            ))}
          </div>

          <p className="text-xs text-[#57534E]">
            Hệ thống sẽ tự động bắt đầu phần thi tiếp theo sau:
          </p>
          <div className="font-mono text-3xl font-extrabold text-[#DC2626] tabular-nums">
            {transitionSeconds}s
          </div>

          <button
            type="button"
            onClick={advanceToNextSection}
            className="mt-2 min-h-[42px] px-7 py-2.5 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wide cursor-pointer transition-colors"
          >
            BẮT ĐẦU NGAY
          </button>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 3. MAIN EXAM TAKING & REVIEW SCREEN (Chuẩn VNU-CET / iTest + HSARoom)
  // =========================================================================
  const isIvory = surfaceMode === "ivory";
  const pageSurfaceCls = isIvory ? "bg-[#FAF9F5]" : "bg-white";
  const passageSurfaceCls = isIvory ? "bg-[#F2EFE9]" : "bg-[#E0E7FF]/60";
  const sidebarSurfaceCls = isIvory
    ? "bg-[#F2EFE9] border-[#E7E5E4]"
    : "bg-[#E0E7FF]/45 border-[#CBD5E1]";
  const unansweredNumbers = currentSection.questions
    .filter((q) => !(answers[q.id] && answers[q.id].trim() !== ""))
    .map((q) => q.questionNumber);

  return (
    <AntiCheatWrapper
      enabled={examState === "taking" && !isAdmin}
      isAdmin={isAdmin}
      examId={exam.id}
      examTitle={exam.title}
    >
      <div className={`min-h-screen ${pageSurfaceCls} text-[#141413] flex flex-col font-sans pb-16 transition-colors`}>
        {/* Slim Fixed Top Header (~64px) */}
        <header className={`sticky top-0 z-40 ${isIvory ? "bg-[#F2EFE9]/95 border-[#E7E5E4]" : "bg-[#E5E7EB]/95 border-[#CBD5E1]"} backdrop-blur-xs border-b px-3 sm:px-5 py-1.5`}>
          <div className="w-full max-w-[1600px] mx-auto">
            {/* Top Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3 min-h-[40px]">
              {/* Left: Back + HSA >>> Phần X/Y + Font size */}
              <div className="order-1 flex items-center gap-2 shrink-0">
                <Link
                  href="/exams"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#141413] hover:text-[#047857] pr-2 border-r border-[#A8A29E]/60 transition-colors"
                  title="Rời phòng thi"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Thoát</span>
                </Link>
                <div className="flex items-center gap-1 text-xs font-bold text-[#047857] shrink-0">
                  <span className="px-1.5 py-0.5 border border-[#047857] bg-white rounded">HSA</span>
                  <span>&gt;&gt;&gt; Phần {currentSectionIndex + 1}/{activeExam.sections.length}</span>
                </div>
                <div
                  className="hidden sm:inline-flex items-center bg-white border border-[#D6D3D1] rounded overflow-hidden select-none"
                  title="Giữ Ctrl + lăn chuột để phóng to/thu nhỏ chỉ cỡ chữ"
                >
                  <button
                    type="button"
                    aria-label="Giảm cỡ chữ"
                    onClick={() => setFontScale((prev) => Math.max(0.8, Math.round((prev - 0.1) * 20) / 20))}
                    className="px-2 py-0.5 text-xs font-bold text-[#57534E] hover:text-[#141413] hover:bg-black/5 cursor-pointer"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    aria-label="Đặt lại cỡ chữ 100%"
                    onClick={() => {
                      setFontScale(1);
                      setFontSize("normal");
                    }}
                    className="px-1.5 py-0.5 text-[11px] font-semibold text-[#141413] border-x border-[#E7E5E4] tabular-nums hover:bg-black/5 cursor-pointer"
                  >
                    {Math.round(fontScale * 100)}%
                  </button>
                  <button
                    type="button"
                    aria-label="Tăng cỡ chữ"
                    onClick={() => setFontScale((prev) => Math.min(1.6, Math.round((prev + 0.1) * 20) / 20))}
                    className="px-2 py-0.5 text-xs font-bold text-[#57534E] hover:text-[#141413] hover:bg-black/5 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Center: Exam Title & Section Pill */}
              <div className="order-3 w-full md:order-2 md:flex-1 md:w-auto flex flex-col items-center justify-center min-w-0 text-center pt-1 md:pt-0 border-t border-[#D6D3D1]/70 md:border-t-0">
                <div className="text-[10.5px] font-semibold text-[#57534E] uppercase tracking-wide truncate w-full max-w-xl">
                  {exam.title}
                </div>
                {examState === "review" && activeExam.sections.length > 1 ? (
                  <div className="flex items-center gap-1 mt-0.5 bg-white/80 p-0.5 rounded border border-[#D6D3D1] max-w-full overflow-x-auto">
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
                          className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer flex items-center gap-1 shrink-0 ${
                            isActive
                              ? "bg-[#047857] text-white"
                              : "bg-white text-[#141413] hover:bg-[#F2EFE9]"
                          }`}
                          title={`Xem đáp án và lời giải ${sec.title}`}
                        >
                          <span>{`Phần ${idx + 1}`}</span>
                          <span
                            className={`text-[9.5px] px-1 rounded-full font-mono font-bold ${
                              isActive ? "bg-white/20 text-white" : "bg-[#F2EFE9] text-[#57534E]"
                            }`}
                          >
                            {secCorrect}/{sec.questions.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="inline-block max-w-full truncate mt-0.5 px-2.5 py-0.5 text-[10.5px] font-bold uppercase bg-[#047857] text-white rounded">
                    {sectionDisplayName}
                  </span>
                )}
              </div>

              {/* Right: Surface Toggle + Red Timer + NỘP BÀI */}
              <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleSurfaceMode}
                  className="hidden sm:inline-flex items-center min-h-[30px] px-2.5 py-0.5 rounded bg-white border border-[#D6D3D1] hover:border-[#047857] text-[11px] font-semibold text-[#141413] cursor-pointer transition-colors"
                  title="Chuyển đổi nền Warm Ivory và nền Trắng VNU"
                >
                  {isIvory ? "Nền: Warm Ivory" : "Nền: Trắng VNU"}
                </button>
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
                      className="bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-extrabold px-3 py-1.5 min-h-[32px] rounded transition-colors cursor-pointer uppercase shrink-0"
                    >
                      {isLastSection ? "NỘP BÀI" : "PHẦN TIẾP"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setExamState("submitted")}
                    className="px-3 py-1.5 min-h-[32px] rounded bg-[#047857] hover:bg-[#065F46] text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Bảng điểm</span>
                  </button>
                )}
              </div>
            </div>

            {submitError && (
              <div className="mt-1.5 px-3 py-2 rounded-lg bg-red-50 border border-red-300 text-[#B91C1C] text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">{submitError}</span>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  disabled={isSubmitting}
                  className="px-3 py-1 rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Đang nộp lại..." : "Thử nộp lại ngay"}
                </button>
              </div>
            )}

            {/* Second Row: Single-Row Compact Quick-Jump Question Pills */}
            <div className="hidden md:flex items-center justify-start gap-1 overflow-x-auto pt-1.5 pb-0.5 border-t border-[#D6D3D1]/60 mt-1.5">
              {currentSection.questions.map((q) => {
                const isAnswered = Boolean(answers[q.id] && answers[q.id].trim() !== "");
                const isFlagged = Boolean(flagged[q.id]);
                const isCurrent = activeQuestionId === q.id;
                const isCorrect = isAnswerCorrect(answers[q.id], q.correctAnswerId, q.type);

                let pillStyle = "bg-[#6B7280] text-white hover:bg-[#4B5563]";

                if (examState === "review") {
                  if (isCorrect) {
                    pillStyle = "bg-[#047857] text-white";
                  } else if (isAnswered) {
                    pillStyle = "bg-[#DC2626] text-white";
                  }
                } else {
                  if (isFlagged) {
                    pillStyle = "bg-[#C96442] text-white";
                  } else if (isAnswered) {
                    pillStyle = "bg-[#047857] text-white";
                  }
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleNavigate(q.id)}
                    className={`min-w-[23px] h-[20px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 transition-colors cursor-pointer select-none ${pillStyle} ${
                      isCurrent ? "ring-2 ring-[#141413] ring-offset-1" : ""
                    }`}
                    title={`Câu ${q.questionNumber}`}
                  >
                    {q.questionNumber}
                  </button>
                );
              })}
            </div>

            {/* Mobile Navigation Strip: Quick Jump Pill + View Mode Switcher */}
            <div className="flex md:hidden items-center justify-between py-1 border-t border-[#D6D3D1]/70 mt-1.5 pt-1.5 text-xs">
              <button
                type="button"
                onClick={() => setIsGridSheetOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white border border-[#D6D3D1] text-[#141413] font-bold active:scale-[0.97] transition-colors shadow-2xs cursor-pointer"
                title="Mở bảng câu hỏi"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#047857]" />
                <span>Câu {activeQuestion?.questionNumber || 1}/{currentSection.questions.length}</span>
                <span className="text-[10px] text-[#57534E] font-normal">
                  ({currentSection.questions.filter((q) => Boolean(answers[q.id] && answers[q.id].trim() !== "")).length} đã làm)
                </span>
              </button>

              <div className="inline-flex bg-[#E7E5E4] p-0.5 rounded-lg text-[10.5px] font-bold">
                <button
                  type="button"
                  onClick={() => handleToggleMobileViewMode("single")}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    mobileViewMode === "single"
                      ? "bg-white text-[#047857] shadow-2xs"
                      : "text-[#57534E] hover:text-[#141413]"
                  }`}
                  title="Chế độ làm từng câu"
                >
                  Từng câu
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMobileViewMode("list")}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    mobileViewMode === "list"
                      ? "bg-white text-[#047857] shadow-2xs"
                      : "text-[#57534E] hover:text-[#141413]"
                  }`}
                  title="Chế độ cuộn liên tục"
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

        {/* 2-Region Desktop Workspace (Continuous Vertical Stream + Fixed 1-Column Right Answer Sidebar) */}
        <div className="flex-1 flex min-w-0 w-full">
          {/* Main Continuous Vertical Exam Stream */}
          <main
            className={`${mobileViewMode === "single" ? "hidden md:block" : "block"} exam-zoom-scope flex-1 min-w-0 px-4 sm:px-8 pt-6 space-y-8`}
            style={
              {
                "--exam-font-scale": fontScale,
                "--exam-font-weight": fontScale >= 1.2 ? 500 : 400,
              } as React.CSSProperties
            }
          >
            <div className="max-w-[1360px] mx-auto space-y-8">
              {renderBlocks.map((block) => {
                const rangeLabel =
                  block.minQNum === block.maxQNum
                    ? `Câu ${block.minQNum}:`
                    : `Câu ${block.minQNum} – ${block.maxQNum}:`;

                // ===============================================================
                // A. CHÙM CÂU HỎI NGỮ CẢNH: 2 CỘT MỀM, KHÔNG KHUNG NẶNG
                // ===============================================================
                if (block.kind === "cluster") {
                  const answeredCount = block.questions.filter(({ question }) =>
                    Boolean(answers[question.id] && answers[question.id].trim() !== "")
                  ).length;
                  const isSingleInContext = block.questions.length === 1;
                  const normalizedPassageImg =
                    block.passageImageUrl && isRenderableImageSrc(block.passageImageUrl)
                      ? normalizeImageSrc(block.passageImageUrl)
                      : "";
                  const cleanedPassageText = (block.passageText || "").replace(
                    /^\s*\*{0,2}\s*Dựa vào thông tin (?:dưới đây|sau)\s+để trả lời các câu(?: hỏi)?\s+từ\s+\d+\s*(?:[-–—]|đến)\s*\d+\s*:?\s*\*{0,2}\s*\n*/i,
                    ""
                  );
                  const clusterInstruction = block.instructionText || "";
                  const showClusterInstruction =
                    Boolean(clusterInstruction) &&
                    clusterInstruction.length <= 140 &&
                    clusterInstruction !== block.passageText &&
                    !(isSingleInContext && /thuộc chùm/i.test(clusterInstruction));

                  return (
                    <section
                      key={block.id}
                      className="pb-8 border-b border-[#E7E5E4] grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
                    >
                      {/* Left Column: Soft Borderless Passage Pane */}
                      <div className={`lg:col-span-5 lg:sticky lg:top-28 ${passageSurfaceCls} rounded-lg p-4 sm:p-5 max-h-[260px] lg:max-h-[78vh] overflow-y-auto`}>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="font-bold text-sm text-[#141413]">
                            {rangeLabel}
                          </div>
                          <div className="flex items-center gap-2">
                            {!isSingleInContext && (
                              <span className="text-[11px] font-semibold text-[#57534E]">
                                {answeredCount}/{block.questions.length} câu
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenPassageDrawer({
                                  passageText: cleanedPassageText,
                                  passageImageUrl: block.passageImageUrl,
                                  instructionText: showClusterInstruction ? block.instructionText : undefined,
                                  minQNum: block.minQNum,
                                  maxQNum: block.maxQNum,
                                  answeredCount,
                                  totalCount: block.questions.length,
                                })
                              }
                              className="inline-flex lg:hidden items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#D6D3D1] text-[#047857] text-[11px] font-bold cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Mở rộng</span>
                            </button>
                          </div>
                        </div>
                        {showClusterInstruction && (
                            <p className="font-bold italic text-[13.5px] text-[#141413] mb-2">
                              {block.instructionText}
                            </p>
                          )}
                        {cleanedPassageText && (
                          <div className="prose prose-stone max-w-none text-[14.5px] leading-[1.7] text-[#141413] whitespace-pre-line">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm, remarkMath]}
                              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                              components={{
                                img: ({ src, alt }) => {
                                  if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
                                  return (
                                    <span className="block my-2 w-full max-w-md">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={normalizeImageSrc(src)}
                                        alt={alt || "Hình ngữ cảnh"}
                                        className="max-w-full w-auto h-auto rounded bg-white p-1 object-contain"
                                      />
                                    </span>
                                  );
                                },
                              }}
                            >
                              {preprocessLatex(cleanedPassageText)}
                            </ReactMarkdown>
                          </div>
                        )}
                        {normalizedPassageImg && (
                          <div className="mt-3 block w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={normalizedPassageImg}
                              alt="Hình ngữ cảnh"
                              className="max-w-full w-auto h-auto rounded bg-white p-1 object-contain"
                            />
                          </div>
                        )}
                      </div>

                      {/* Right Column: Stacked Sub-Questions */}
                      <div className="lg:col-span-7 divide-y divide-[#E7E5E4]/80">
                        {block.questions.map(({ question, cleanText }) => {
                          const qImgNorm =
                            question.imageUrl && isRenderableImageSrc(question.imageUrl)
                              ? normalizeImageSrc(question.imageUrl)
                              : "";
                          const isDupPassageImg =
                            Boolean(qImgNorm) &&
                            (qImgNorm === normalizedPassageImg ||
                              cleanedPassageText.includes(qImgNorm));
                          const dedupedQuestion = isDupPassageImg
                            ? { ...question, imageUrl: undefined }
                            : question;

                          return (
                            <div key={question.id} className="py-3 first:pt-0">
                              <QuestionRenderer
                                question={dedupedQuestion}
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
                                surfaceMode={surfaceMode}
                                reviewKey={submitResult?.reviewKeys?.[question.id]}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                }

                // ===============================================================
                // B. CÂU HỎI ĐƠN: LUỒNG DỌC THOÁNG, ĐƯỜNG KẺ MẢNH
                // ===============================================================
                return (
                  <section key={block.id} className="space-y-2">
                    {block.instructionText && (
                      <div className={`border border-[#D6D3D1] ${isIvory ? "bg-[#F2EFE9]" : "bg-[#F8FAFC]"} px-4 py-2 rounded-md text-[13px] text-[#57534E]`}>
                        <span className="font-bold text-[#141413] mr-2">{rangeLabel}</span>
                        <span>{block.instructionText}</span>
                      </div>
                    )}
                    <div className="divide-y divide-[#E7E5E4]/80">
                      {block.questions.map(({ question, cleanText }) => (
                        <div key={question.id} className="py-4 first:pt-1">
                          <QuestionRenderer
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
                            surfaceMode={surfaceMode}
                            reviewKey={submitResult?.reviewKeys?.[question.id]}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}

              {/* Bottom Centered Finish / Next Section Button */}
              <div className="pt-6 pb-12 flex justify-center">
                {examState === "taking" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setModalAction(isLastSection ? "submit-exam" : "next-section");
                      setShowConfirmModal(true);
                    }}
                    className="px-8 py-2.5 min-h-[44px] rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {isLastSection ? "KẾT THÚC & NỘP BÀI" : "CHUYỂN PHẦN TIẾP THEO"}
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
                        className="px-5 py-2.5 min-h-[44px] rounded border border-[#D6D3D1] bg-white hover:bg-[#F2EFE9] text-[#141413] font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Xem lại Phần {currentSectionIndex}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExamState("submitted")}
                      className="px-6 py-2.5 min-h-[44px] rounded bg-[#047857] hover:bg-[#065F46] text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer"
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
                        className="px-5 py-2.5 min-h-[44px] rounded border border-[#047857]/30 bg-[#047857]/10 hover:bg-[#047857]/20 text-[#047857] font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <span>Xem tiếp Phần {currentSectionIndex + 2}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </main>

          {/* Static flex spacer reserving exact width of the fixed right sidebar so content never hides behind it */}
          <div className="hidden lg:block w-36 xl:w-40 shrink-0" aria-hidden="true" />

          {/* Fixed 1-Column Right Sidebar: "Trả lời của bạn" */}
          <aside
            className={`hidden lg:flex w-36 xl:w-40 shrink-0 flex-col border-l ${sidebarSurfaceCls} px-3 py-3 fixed right-0 top-[88px] bottom-0 z-30 overflow-y-auto custom-scrollbar`}
            aria-label="Danh sách câu trả lời của bạn"
          >
            <div className="text-[11px] font-bold text-[#141413] leading-tight border-b border-[#D6D3D1] pb-2 mb-2 shrink-0">
              Trả lời của bạn
              <span className="block text-[10px] font-semibold text-[#57534E] mt-0.5 tabular-nums">
                {currentSection.questions.length - unansweredNumbers.length}/{currentSection.questions.length} câu
              </span>
            </div>
            <div className="space-y-0.5 text-xs font-mono">
              {currentSection.questions.map((q) => {
                const rawVal = (answers[q.id] || "").trim();
                const optIdx = rawVal && q.options ? q.options.findIndex((o) => o.id === rawVal) : -1;
                const displayVal = rawVal
                  ? optIdx >= 0
                    ? String.fromCharCode(65 + optIdx)
                    : rawVal
                  : "-";
                const isFlagged = Boolean(flagged[q.id]);
                const isCurrent = activeQuestionId === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleNavigate(q.id)}
                    className={`w-full text-left flex items-center justify-between gap-1 px-1.5 py-0.5 rounded hover:bg-black/5 cursor-pointer transition-colors ${
                      isCurrent ? "bg-[#047857]/10 ring-1 ring-[#047857]/30 font-bold" : ""
                    }`}
                  >
                    <span className="flex items-center gap-1 min-w-0">
                      <span className="text-[#57534E] shrink-0 tabular-nums">{q.questionNumber}.</span>
                      <span className={`truncate ${rawVal ? "font-bold text-[#047857]" : "text-[#DC2626]"}`}>
                        {displayVal}
                      </span>
                    </span>
                    {isFlagged && (
                      <Flag className="w-3 h-3 text-[#C96442] fill-[#C96442] shrink-0" aria-label="Đã gắn cờ" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>

        {/* VNU Confirmation Dialog */}
        <AccessibleDialog
          open={showConfirmModal}
          onOpenChange={setShowConfirmModal}
          maxWidthClassName="max-w-md"
          panelClassName="rounded-xl p-6"
        >
          <AccessibleDialogTitle className="text-base font-bold text-[#141413] mb-2">
            {modalAction === "submit-exam" ? "Xác nhận kết thúc và nộp bài?" : "Xác nhận chuyển phần thi?"}
          </AccessibleDialogTitle>
          {unansweredNumbers.length > 0 && (
            <p className="text-xs sm:text-sm font-bold text-[#DC2626] mb-3 leading-relaxed">
              Bạn chưa làm câu: {unansweredNumbers.join(", ")}
            </p>
          )}
          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed mb-4">
            Bạn đã hoàn thành{" "}
            <strong className="text-[#141413]">
              {currentSection.questions.length - unansweredNumbers.length} / {currentSection.questions.length}
            </strong>{" "}
            câu hỏi trong phần này.{" "}
            {modalAction === "submit-exam"
              ? "Khi đã nộp bài, hệ thống sẽ khóa bài làm và chấm điểm ngay."
              : "Khi đã kết thúc phần thi, bạn sẽ không thể quay lại phần thi này được nữa."}
          </p>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setShowConfirmModal(false)}
              className="px-4 py-2 min-h-[40px] rounded-lg border border-[#D6D3D1] text-[#141413] text-xs font-semibold hover:bg-[#F2EFE9] transition-colors cursor-pointer"
            >
              Không, quay lại
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleNextSection}
              className="px-5 py-2 min-h-[40px] rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? "Đang chấm điểm..."
                : modalAction === "submit-exam"
                ? "Có, nộp bài"
                : "Có, chuyển phần"}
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
