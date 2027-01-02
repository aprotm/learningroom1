"use client";

import React, { useState, useEffect, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Question } from "@/types/exam";
import { HsiSolution, HsiVerificationStatus } from "@/types/hsiSolution";
import {
  isSolutionDisplayableAsVerified,
  normalizeToHsiSolution,
  resolveEffectiveVerificationStatus,
} from "@/lib/hsiSolutionAdapter";
import { preprocessLatex } from "@/lib/latexHelper";
import { shouldShowStandaloneImage } from "@/lib/questionLayoutHelper";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";
import { isVipQuestion } from "@/lib/vipBankPolicy";
import { splitQuestionRubricAndStem } from "@/lib/questionRubric";
import { Flag, Check, HelpCircle, Copy } from "lucide-react";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { SolutionRenderer } from "./SolutionRenderer";
import { MathFigure } from "./MathFigure";

function SafeQuestionImg({
  src,
  alt,
  className,
  style,
}: {
  src: string;
  alt: string;
  className: string;
  style?: React.CSSProperties;
}) {
  const [errorSrc, setErrorSrc] = useState<string | null>(null);
  const hasError = errorSrc === src;

  if (hasError) {
    return (
      <span className="block py-2 px-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600">
        Không thể tải hình ảnh
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setErrorSrc(src)}
      className={className}
      style={style}
    />
  );
}

interface QuestionRendererProps {
  question: Question;
  selectedAnswerId?: string;
  onAnswerSelect: (questionId: string, answerId: string) => void;
  showResult?: boolean;
  isFlagged?: boolean;
  onToggleFlag?: (questionId: string) => void;
  onReportQuestion?: (question: Question) => void;
  isActive?: boolean;
  examMode?: "exam" | "practice";
  fontSize?: "small" | "normal" | "large";
  examTitle?: string;
  isAdmin?: boolean;
  displayQuestionText?: string;
  inClusterCard?: boolean;
  surfaceMode?: "vnu" | "ivory";
  reviewKey?: {
    correctAnswerId: string;
    explanation?: string;
    keyImageUrl?: string;
    hsiSolution?: HsiSolution | null;
    hsi_solution?: HsiSolution | null;
    verificationStatus?: HsiVerificationStatus | string;
  };
}

export const QuestionRenderer = React.memo(function QuestionRenderer({
  question,
  selectedAnswerId,
  onAnswerSelect,
  showResult = false,
  isFlagged = false,
  onToggleFlag,
  onReportQuestion,
  fontSize = "normal",
  isAdmin,
  displayQuestionText,
  inClusterCard = false,
  surfaceMode = "ivory",
  reviewKey,
}: QuestionRendererProps) {
  const [userIsAdmin, setUserIsAdmin] = useState(isAdmin ?? false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (isAdmin !== undefined) {
      setUserIsAdmin(isAdmin);
      return;
    }
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.isAdmin || data?.user?.role === "admin") {
          setUserIsAdmin(true);
        }
      })
      .catch(() => {});
  }, [isAdmin]);

  const effectiveCorrectAnswerId = reviewKey?.correctAnswerId || question.correctAnswerId;
  const resolvedHsiSolution =
    reviewKey?.hsiSolution ??
    reviewKey?.hsi_solution ??
    question.hsi_solution ??
    question.hsiSolution ??
    null;
  const resolvedExplanation =
    reviewKey?.explanation ||
    question.explanation ||
    resolvedHsiSolution?.rendered_markdown;
  const resolvedVerificationStatus = (
    reviewKey?.verificationStatus ||
    question.verificationStatus ||
    resolvedHsiSolution?.verification_status
  ) as HsiVerificationStatus | undefined;
  const effectiveExplanation = resolvedExplanation;
  const effectiveKeyImageUrl = reviewKey?.keyImageUrl || question.keyImageUrl;

  const isCorrect = selectedAnswerId === effectiveCorrectAnswerId;

  // Local state for fill-in-the-blank input to eliminate typing lag
  const [localInput, setLocalInput] = useState(selectedAnswerId || "");

  // Lightbox state
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [lightboxAlt, setLightboxAlt] = useState<string>("");

  useEffect(() => {
    setLocalInput(selectedAnswerId || "");
  }, [selectedAnswerId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalInput(val);
    onAnswerSelect(question.id, val);
  };

  // Font size classes tuned for HSA reading comfort (#2D3748 / #334155)
  const fontClass = useMemo(() => {
    switch (fontSize) {
      case "small":
        return {
          questionText: "text-[14px] sm:text-[14.5px] leading-[1.65]",
          optionText: "text-[13.5px] sm:text-[14px] leading-[1.55]",
        };
      case "large":
        return {
          questionText: "text-[18px] sm:text-[18.5px] leading-[1.75]",
          optionText: "text-[16.5px] sm:text-[17px] leading-[1.65]",
        };
      case "normal":
      default:
        return {
          questionText: "text-[16px] sm:text-[16.5px] leading-[1.7]",
          optionText: "text-[15px] sm:text-[15.5px] leading-[1.6]",
        };
    }
  }, [fontSize]);

  // Custom components for Markdown images and minimalist VNU grouped-frequency tables
  const customMarkdownComponents = useMemo(() => ({
    img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
      if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
      const cleanSrc = normalizeImageSrc(src);

      return (
        <span className="block my-3 w-full max-w-md">
          <button
            type="button"
            onClick={() => {
              setLightboxSrc(cleanSrc);
              setLightboxAlt(alt || `Hình minh họa câu ${question.questionNumber}`);
            }}
            className="block max-w-full text-left relative cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] rounded-md"
            title="Nhấp để phóng to hình ảnh"
          >
            <SafeQuestionImg
              src={cleanSrc}
              alt={alt || `Hình minh họa câu ${question.questionNumber}`}
              className="max-w-full max-h-[340px] w-auto h-auto object-contain bg-transparent"
              style={{ imageRendering: "-webkit-optimize-contrast" }}
            />
          </button>
        </span>
      );
    },
    table: ({ children, ...props }: any) => (
      <div className="my-3 overflow-x-auto bg-white">
        <table
          className="w-full border-collapse border border-[#141413] bg-white text-center text-xs sm:text-sm"
          {...props}
        >
          {children}
        </table>
      </div>
    ),
    thead: ({ children, ...props }: any) => (
      <thead className="bg-white text-[#141413] font-semibold" {...props}>
        {children}
      </thead>
    ),
    tbody: ({ children, ...props }: any) => (
      <tbody className="bg-white text-[#141413]" {...props}>
        {children}
      </tbody>
    ),
    tr: ({ children, ...props }: any) => (
      <tr className="bg-white" {...props}>
        {children}
      </tr>
    ),
    th: ({ children, ...props }: any) => (
      <th
        className="border border-[#141413] bg-white px-3 py-1.5 text-center font-semibold text-[#141413]"
        {...props}
      >
        {children}
      </th>
    ),
    td: ({ children, ...props }: any) => (
      <td
        className="border border-[#141413] bg-white px-3 py-1.5 text-center text-[#141413]"
        {...props}
      >
        {children}
      </td>
    ),
  }), [question.questionNumber]);

  const optionMarkdownComponents = useMemo(() => ({
    img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
      if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
      const cleanSrc = normalizeImageSrc(src);
      return (
        <span className="block my-1.5 w-full max-w-xs">
          <SafeQuestionImg
            src={cleanSrc}
            alt={alt || `Hình minh họa phương án câu ${question.questionNumber}`}
            className="max-h-36 max-w-full w-auto h-auto object-contain bg-transparent"
            style={{ imageRendering: "-webkit-optimize-contrast" }}
          />
        </span>
      );
    },
  }), [question.questionNumber]);

  const effectiveText = useMemo(() => {
    let t = displayQuestionText !== undefined ? displayQuestionText : question.text;
    if (!t) return "";
    // Loại bỏ mã định danh nội bộ phần mềm trích xuất OCR (ví dụ: "(id: 246428)")
    t = t.replace(/\s*\(id:\s*\d+\)/gi, "");
    // Loại bỏ tiền tố "Câu X:" bị dính từ OCR để tránh lặp với badge số câu hỏi
    t = t.replace(/^\s*Câu\s+\d+\s*:\s*/i, "");
    return t;
  }, [displayQuestionText, question.text]);

  const { rubric: questionRubric, stem: questionStem } = useMemo(
    () => splitQuestionRubricAndStem(effectiveText),
    [effectiveText]
  );

  // Memoize Question Text Markdown parsing
  const renderedQuestionText = useMemo(() => (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
      components={customMarkdownComponents}
    >
      {preprocessLatex(questionStem)}
    </ReactMarkdown>
  ), [questionStem, customMarkdownComponents]);

  const normalizedHsiForHeader = useMemo(() => {
    if (resolvedHsiSolution) {
      return normalizeToHsiSolution(resolvedHsiSolution, question);
    }
    if (resolvedExplanation) {
      return normalizeToHsiSolution(resolvedExplanation, question);
    }
    return null;
  }, [resolvedHsiSolution, resolvedExplanation, question]);

  const effectiveSolutionStatus = useMemo<HsiVerificationStatus>(() => {
    return resolveEffectiveVerificationStatus(
      normalizedHsiForHeader,
      resolvedVerificationStatus
    );
  }, [normalizedHsiForHeader, resolvedVerificationStatus]);

  const isHeaderVerified = useMemo<boolean>(() => {
    if (normalizedHsiForHeader) {
      return (
        effectiveSolutionStatus === "VERIFIED" &&
        isSolutionDisplayableAsVerified(normalizedHsiForHeader)
      );
    }
    return effectiveSolutionStatus === "VERIFIED";
  }, [normalizedHsiForHeader, effectiveSolutionStatus]);

  const isHeaderRefusalOrFailed = useMemo<boolean>(() => {
    return (
      effectiveSolutionStatus === "FAILED" ||
      normalizedHsiForHeader?.pedagogical_mode === "diagnostic_refusal" ||
      normalizedHsiForHeader?.final_answer?.refused_forced_choice === true
    );
  }, [effectiveSolutionStatus, normalizedHsiForHeader]);

  // Memoize Explanation Markdown parsing with MathFigure support (NEVER mutating question prop)
  const renderedExplanation = useMemo(() => {
    if (!resolvedExplanation && !resolvedHsiSolution && !question.diagram) {
      return null;
    }
    return (
      <SolutionRenderer
        solutionText={resolvedExplanation}
        hsiSolution={resolvedHsiSolution}
        verificationStatus={resolvedVerificationStatus}
        figures={question.figures}
        diagram={question.diagram}
        customMarkdownComponents={customMarkdownComponents}
      />
    );
  }, [
    question.figures,
    question.diagram,
    resolvedExplanation,
    resolvedHsiSolution,
    resolvedVerificationStatus,
    customMarkdownComponents,
  ]);

  const isRevealed = showResult;
  const hasStandaloneImage = shouldShowStandaloneImage(effectiveText, question.imageUrl);
  const showQuestionImage =
    hasStandaloneImage && Boolean(question.imageUrl) && isRenderableImageSrc(question.imageUrl);
  const normalizedQuestionImageSrc = showQuestionImage
    ? normalizeImageSrc(question.imageUrl)
    : "";
  const questionFigures = useMemo(
    () => (Array.isArray(question.figures) ? question.figures : []),
    [question.figures]
  );
  const hasStandaloneFigures = questionFigures.length > 0;
  const hasUnitWarning = !showResult && /[a-zA-ZÀ-ỹ]/.test(localInput);
  const surfaceBgClass = surfaceMode === "vnu" ? "bg-white" : "bg-transparent";

  const figureColumnContent = (showQuestionImage || hasStandaloneFigures) ? (
    <div className="flex flex-col items-start justify-start gap-3 w-full">
      {showQuestionImage && normalizedQuestionImageSrc && (
        <div className="w-full flex items-center justify-start">
          <button
            type="button"
            onClick={() => {
              setLightboxSrc(normalizedQuestionImageSrc);
              setLightboxAlt(`Hình minh họa câu ${question.questionNumber}`);
            }}
            className="block max-w-full sm:max-w-2xl text-left relative cursor-zoom-in group bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] rounded-md"
            title="Nhấp để phóng to"
          >
            <SafeQuestionImg
              src={normalizedQuestionImageSrc}
              alt={`Hình minh họa câu ${question.questionNumber}`}
              className="max-w-full max-h-[420px] w-auto h-auto object-contain bg-transparent"
              style={{ imageRendering: "-webkit-optimize-contrast" }}
            />
          </button>
        </div>
      )}
      {hasStandaloneFigures && questionFigures.map((fig, idx) => (
        <MathFigure
          key={fig.key || `fig-${idx}`}
          figure={fig}
          figureKey={fig.key}
        />
      ))}
    </div>
  ) : null;

  return (
    <div
      id={`question-item-${question.id}`}
      className={
        inClusterCard
          ? "bg-white rounded-xl p-4 sm:p-5 border border-[#141413]/15 transition-colors"
          : `py-4 sm:py-5 border-b border-[#141413]/12 last:border-b-0 ${surfaceBgClass}`
      }
    >
      {/* Question Header Row: Brand Green Badge "Câu X." on Left, Report/Flag on Right */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 bg-[#047857] text-white font-bold text-[12px] sm:text-[12.5px] rounded-md tracking-tight">
            Câu {question.questionNumber}.
          </span>
          {isVipQuestion(question as { id: string; isVip?: boolean; tier?: string }) && (
            <span className="hsa-vip-3d-badge px-2.5 py-0.5 text-xs leading-none" title="Câu hỏi tuyển chọn từ Kho Đề VIP ĐGNL HSA">
              VIP
            </span>
          )}

          {/* ADMIN ONLY: Question ID */}
          {userIsAdmin && (
            <div
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[11px]"
              title="Question ID (Admin)"
            >
              <span>{question.id}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(question.id);
                  setCopiedId(true);
                  setTimeout(() => setCopiedId(false), 2000);
                }}
                className="p-0.5 hover:text-slate-900 cursor-pointer"
              >
                {copiedId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          )}
        </div>

        {/* Right Actions: Flag + Report Issue */}
        <div className="flex items-center gap-3 text-[11px] text-slate-600">
          {!showResult && onToggleFlag && (
            <button
              type="button"
              onClick={() => onToggleFlag(question.id)}
              className={`inline-flex items-center gap-1 hover:text-amber-600 transition-colors cursor-pointer ${
                isFlagged ? "text-amber-600 font-bold" : ""
              }`}
              title="Đánh dấu câu hỏi"
            >
              <Flag className={`w-3 h-3 ${isFlagged ? "fill-amber-500 text-amber-500" : ""}`} />
              <span>{isFlagged ? "Đã đánh dấu" : "Đánh dấu"}</span>
            </button>
          )}

          {onReportQuestion && (
            <button
              type="button"
              onClick={() => onReportQuestion(question)}
              className="inline-flex items-center gap-1 hover:text-rose-600 transition-colors cursor-pointer"
              title="Báo lỗi câu hỏi"
            >
              <span>Báo lỗi</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Question Body: vertical flow (stem -> figure -> options) matching VNU HSA layout */}
      <div className="min-w-0">
        <div className="min-w-0">
          {/* Question Stem */}
          {questionRubric && (
            <div className={`mb-2 px-3 py-1.5 border border-[#141413]/12 rounded-md text-[12.5px] sm:text-[13px] italic text-[#141413]/70 leading-snug ${surfaceMode === "vnu" ? "bg-[#F8FAFC]" : "bg-[#F2EFE9]/60"}`}>
              {questionRubric}
            </div>
          )}
          <div className={`prose prose-slate max-w-none min-w-0 text-[#141413] font-normal mb-3 overflow-x-clip [&_p]:my-1.5 [&_table]:my-3 [&_table]:border-collapse [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full [&_.katex-display]:py-1.5 ${fontClass.questionText}`}>
            {renderedQuestionText}
          </div>

          {/* Question figure positioned directly below stem and above options */}
          {figureColumnContent && (
            <div className="mb-3.5 w-full">
              {figureColumnContent}
            </div>
          )}

          {/* Multiple Choice Options: (A) ○ Text */}
          {question.options && question.options.length > 0 && (
            <div className="space-y-1.5 mt-2">
              {question.options.map((option, idx) => {
                const isSelected = selectedAnswerId === option.id;
                const isCorrectOption = option.id === effectiveCorrectAnswerId;
                const optionLabel = String.fromCharCode(65 + idx); // A, B, C, D

                let labelClass = "text-[#141413]/75";
                let radioCircleClass = "border-[#141413]/40 bg-white group-hover:border-[#047857]";
                let radioDotClass = "bg-[#047857]";
                let rowTextClass = "text-[#141413]";

                let mobileContainerClass = "border-[#141413]/15 bg-white";

                if (isSelected) {
                  labelClass = "font-bold text-[#047857]";
                  radioCircleClass = "border-[#047857] bg-white";
                  rowTextClass = "text-[#141413] font-medium";
                  mobileContainerClass = "border-[#047857] bg-[#047857]/5 ring-1 ring-[#047857]/20";
                }

                if (isRevealed) {
                  if (isCorrectOption) {
                    labelClass = "font-bold text-emerald-700";
                    radioCircleClass = "border-emerald-600 bg-white";
                    radioDotClass = "bg-emerald-600";
                    rowTextClass = "text-emerald-800 font-semibold";
                    mobileContainerClass = "border-emerald-500 bg-emerald-50/40";
                  } else if (isSelected && !isCorrectOption) {
                    labelClass = "font-bold text-rose-600";
                    radioCircleClass = "border-rose-600 bg-white";
                    radioDotClass = "bg-rose-600";
                    rowTextClass = "text-rose-700 line-through";
                    mobileContainerClass = "border-rose-400 bg-rose-50/40";
                  }
                }

                return (
                  <div
                    key={option.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => !showResult && onAnswerSelect(question.id, option.id)}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === " ") && !showResult) {
                        e.preventDefault();
                        onAnswerSelect(question.id, option.id);
                      }
                    }}
                    className={`flex items-start gap-2.5 py-2.5 sm:py-0.5 px-3 sm:px-0 rounded-xl sm:rounded-none border sm:border-transparent min-h-[48px] sm:min-h-0 cursor-pointer select-none group active:scale-[0.99] sm:active:scale-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${mobileContainerClass} ${fontClass.optionText}`}
                  >
                    <div className="flex items-center gap-1.5 shrink-0 mt-[2px]">
                      {/* (A) Label */}
                      <span className={`text-[13px] w-[24px] text-right ${labelClass}`}>
                        ({optionLabel})
                      </span>

                      {/* Radio Circle */}
                      <span
                        className={`w-[15px] h-[15px] rounded-full border flex items-center justify-center shrink-0 transition-colors ${radioCircleClass}`}
                      >
                        {(isSelected || (isRevealed && isCorrectOption)) && (
                          <span className={`w-[8px] h-[8px] rounded-full ${radioDotClass}`} />
                        )}
                      </span>
                    </div>

                    {/* Option Text / Formula */}
                    <div className={`prose prose-slate max-w-none flex-1 leading-[1.5] ${rowTextClass} ${fontClass.optionText}`}>
                      {option.text && (
                        <ReactMarkdown
                          components={optionMarkdownComponents}
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                        >
                          {preprocessLatex(
                            option.text
                              .trim()
                              .replace(/^(\d+),\s+(\d+)\.?$/, "$1,$2")
                              .replace(/^(\d+(?:[.,]\d+)?)\.$/, "$1")
                          )}
                        </ReactMarkdown>
                      )}
                      {shouldShowStandaloneImage(option.text, option.imageUrl) &&
                        option.imageUrl &&
                        isRenderableImageSrc(option.imageUrl) && (
                          <div className="mt-1.5 block w-full max-w-xs">
                            <SafeQuestionImg
                              src={normalizeImageSrc(option.imageUrl)}
                              alt={`Đáp án ${optionLabel}`}
                              className="max-h-36 max-w-full w-auto h-auto object-contain"
                            />
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Fill-in-the-blank Input (Short Answer) */}
          {(question.type === "fill-in-the-blank" || (question.type as string) === "short_answer" || (!question.options || question.options.length === 0)) && (
            <div className="mt-3 max-w-lg">
              <label htmlFor={`short-answer-${question.id}`} className="sr-only">
                Đáp án câu {question.questionNumber}
              </label>
              <input
                id={`short-answer-${question.id}`}
                type="text"
                inputMode="decimal"
                disabled={showResult}
                value={localInput}
                onChange={handleInputChange}
                placeholder="Nhập đáp án..."
                className={`w-full max-w-xs h-11 sm:h-9 px-3.5 sm:px-3 rounded-lg sm:rounded-md border text-base sm:text-sm focus:outline-none transition-colors ${
                  isRevealed
                    ? isCorrect
                      ? "border-emerald-600 text-emerald-800 bg-emerald-50 font-bold"
                      : "border-rose-500 text-rose-700 bg-rose-50 font-bold"
                    : "bg-[#86EFAC]/45 border-[#059669]/50 text-[#141413] placeholder:text-[#141413]/50 focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20"
                }`}
              />
              {hasUnitWarning && (
                <p role="status" className="text-[12px] text-[#C96442] font-medium mt-1.5 leading-normal">
                  Lưu ý chuẩn VNU: không nhập đơn vị vào ô trả lời (chỉ nhập số nguyên, số thập phân hoặc phân số tối giản).
                </p>
              )}
              <p className="text-[11px] text-[#141413]/65 mt-1.5 leading-normal">
                Phần trả lời: Nhập đáp án dạng số nguyên, số thập phân (ví dụ: 1.25 hoặc -0.5) hoặc phân số tối giản (ví dụ: 3/4).
              </p>

              {isRevealed && !isCorrect && (
                <div className="mt-2 text-xs font-semibold text-emerald-700">
                  Đáp án đúng: <strong>{effectiveCorrectAnswerId}</strong>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Explanation Box (Only shown in Review mode after submitting) */}
      {isRevealed && (resolvedExplanation || resolvedHsiSolution || question.diagram) && (
        <div
          data-testid="question-explanation-box"
          data-verification-status={effectiveSolutionStatus}
          className={`mt-4 p-4 rounded-lg border text-xs sm:text-sm ${
            isHeaderRefusalOrFailed
              ? "bg-rose-50/40 border-rose-200"
              : "bg-[#F4F7FA] border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between gap-2 font-bold text-slate-800 mb-2">
            <div className="flex items-center gap-1.5">
              <HelpCircle
                className={`w-4 h-4 ${
                  isHeaderRefusalOrFailed ? "text-rose-600" : "text-[#047857]"
                }`}
              />
              <span>Lời giải chi tiết &amp; Phân tích:</span>
            </div>
            {isHeaderRefusalOrFailed ? (
              <span
                data-testid="question-header-answer-badge"
                data-answer-verified="false"
                className="text-xs font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800"
              >
                {normalizedHsiForHeader?.final_answer?.refused_forced_choice
                  ? "Từ chối chọn đáp án gượng ép"
                  : "Không đạt kiểm định"}
              </span>
            ) : (
              effectiveCorrectAnswerId && (
                <span
                  data-testid="question-header-answer-badge"
                  data-answer-verified={isHeaderVerified ? "true" : "false"}
                  className={`text-xs font-bold px-2 py-0.5 rounded ${
                    isHeaderVerified
                      ? "bg-emerald-100 text-emerald-800"
                      : effectiveSolutionStatus === "NEEDS_REVIEW"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  Đáp án:{" "}
                  {effectiveCorrectAnswerId
                    .replace(/^opt-[a-z0-9]+-/i, "")
                    .replace(/^opt-\d+-/i, "")
                    .toUpperCase()}
                </span>
              )
            )}
          </div>
          <div className="prose prose-slate prose-base max-w-none min-w-0 text-slate-800 text-[15px] leading-[1.7] overflow-x-clip [&_p]:my-1.5 [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full [&_.katex-display]:py-1.5">
            {renderedExplanation}
          </div>
          {shouldShowStandaloneImage(resolvedExplanation, effectiveKeyImageUrl) &&
            effectiveKeyImageUrl &&
            isRenderableImageSrc(effectiveKeyImageUrl) && (
              <div className="mt-2 block w-full max-w-sm">
                <SafeQuestionImg
                  src={normalizeImageSrc(effectiveKeyImageUrl)}
                  alt="Ảnh lời giải"
                  className="max-h-56 max-w-full w-auto h-auto object-contain"
                />
              </div>
            )}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxSrc && (
        <ImageLightbox
          src={lightboxSrc}
          alt={lightboxAlt}
          isOpen={Boolean(lightboxSrc)}
          onClose={() => setLightboxSrc(null)}
        />
      )}
    </div>
  );
});
