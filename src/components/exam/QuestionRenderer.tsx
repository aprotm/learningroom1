"use client";

import React, { useState, useEffect, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Question } from "@/types/exam";
import { preprocessLatex } from "@/lib/latexHelper";
import { Flag, Check, HelpCircle, Copy } from "lucide-react";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { SolutionRenderer } from "./SolutionRenderer";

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
  reviewKey?: { correctAnswerId: string; explanation?: string; keyImageUrl?: string };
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
  const effectiveExplanation = reviewKey?.explanation || question.explanation;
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
          questionText: "text-[13px] sm:text-[13.5px] leading-[1.6]",
          optionText: "text-[13px] sm:text-[13.5px] leading-[1.5]",
        };
      case "large":
        return {
          questionText: "text-base sm:text-[17px] leading-[1.75]",
          optionText: "text-[15px] sm:text-base leading-[1.65]",
        };
      case "normal":
      default:
        return {
          questionText: "text-[14.5px] sm:text-[15px] leading-[1.65]",
          optionText: "text-[14px] sm:text-[14.5px] leading-[1.55]",
        };
    }
  }, [fontSize]);

  // Custom components for Markdown images
  const customMarkdownComponents = useMemo(() => ({
    img: ({ src, alt, ...props }: any) => {
      const rawSrc = typeof src === "string" ? src : "";
      const cleanSrc = rawSrc.startsWith("Images/") ? `/${rawSrc}` : rawSrc;

      return (
        <span className="block my-3 max-w-full">
          <span className="inline-block relative group bg-white py-1 max-w-full">
            <button
              type="button"
              onClick={() => {
                if (cleanSrc) {
                  setLightboxSrc(cleanSrc);
                  setLightboxAlt(alt || `Hình minh họa câu ${question.questionNumber}`);
                }
              }}
              className="block text-left relative cursor-zoom-in"
              title="Nhấp để phóng to hình ảnh"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cleanSrc}
                alt={alt || `Hình minh họa câu ${question.questionNumber}`}
                className="max-w-full sm:max-w-[420px] max-h-[340px] h-auto object-contain bg-white"
                style={{ imageRendering: "-webkit-optimize-contrast" }}
                {...props}
              />
            </button>
          </span>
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

  // Memoize Question Text Markdown parsing
  const renderedQuestionText = useMemo(() => (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
      components={customMarkdownComponents}
    >
      {preprocessLatex(effectiveText)}
    </ReactMarkdown>
  ), [effectiveText, customMarkdownComponents]);

  // Memoize Explanation Markdown parsing with MathFigure support
  const renderedExplanation = useMemo(() => {
    if (!effectiveExplanation && !question.diagram) return null;
    if (effectiveExplanation && !question.explanation) {
      question.explanation = effectiveExplanation;
    }
    return (
      <SolutionRenderer
        solutionText={question.explanation}
        figures={question.figures}
        diagram={question.diagram}
        customMarkdownComponents={customMarkdownComponents}
      />
    );
  }, [question, effectiveExplanation, customMarkdownComponents]);

  const isRevealed = showResult;

  return (
    <div
      id={`question-item-${question.id}`}
      className={
        inClusterCard
          ? "bg-white rounded-xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors"
          : "py-4 sm:py-5 border-b border-slate-200/80 last:border-b-0 bg-white"
      }
    >
      {/* Question Header Row: Teal Studio Badge "Câu X." on Left, Report/Flag on Right */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 bg-[#0F766E] text-white font-bold text-[12px] sm:text-[12.5px] rounded-md tracking-tight">
            Câu {question.questionNumber}.
          </span>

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
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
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

      {/* Quarantined Notice */}
      {question.is_quarantined && (
        <div className="mb-3 px-3.5 py-2.5 rounded-lg bg-amber-50/90 border border-amber-200/90 text-amber-900 text-[12px] sm:text-[12.5px] flex items-start gap-2.5 leading-relaxed">
          <span className="inline-flex px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-800 font-bold text-[10px] tracking-wide shrink-0 uppercase">
            Bảo trì đề thi
          </span>
          <div>
            <span className="font-semibold text-amber-950">Thông báo từ Hội đồng Khảo thí: </span>
            <span className="text-amber-800">
              Câu hỏi này đang trong diện chuẩn hóa hình ảnh minh họa. Trong chế độ tính điểm chính thức, hệ thống tự động ghi nhận điểm tuyệt đối cho thí sinh ở câu hỏi này.
            </span>
          </div>
        </div>
      )}

      {/* Question Stem */}
      <div className={`prose prose-slate max-w-none text-[#2D3748] font-normal mb-3 whitespace-pre-line ${fontClass.questionText}`}>
        {renderedQuestionText}
      </div>

      {/* Question Standalone Image (if not embedded in markdown) */}
      {question.imageUrl && !effectiveText.includes(question.imageUrl) && (
        <div className="mb-3.5 max-w-md">
          <button
            type="button"
            onClick={() => {
              setLightboxSrc(question.imageUrl || "");
              setLightboxAlt(`Hình minh họa câu ${question.questionNumber}`);
            }}
            className="block text-left relative cursor-zoom-in group"
            title="Nhấp để phóng to"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={question.imageUrl.startsWith("Images/") ? `/${question.imageUrl}` : question.imageUrl}
              alt={`Hình minh họa câu ${question.questionNumber}`}
              className="max-w-full sm:max-w-[380px] max-h-[300px] h-auto object-contain bg-white"
              style={{ imageRendering: "-webkit-optimize-contrast" }}
            />
          </button>
        </div>
      )}

      {/* Multiple Choice Options: (A) ○ Text */}
      {question.options && question.options.length > 0 && (
        <div className="space-y-1.5 mt-2">
          {question.options.map((option, idx) => {
            const isSelected = selectedAnswerId === option.id;
            const isCorrectOption = option.id === question.correctAnswerId;
            const optionLabel = String.fromCharCode(65 + idx); // A, B, C, D

            let labelClass = "text-slate-500";
            let radioCircleClass = "border-slate-400 bg-white group-hover:border-slate-600";
            let radioDotClass = "bg-[#0F766E]";
            let rowTextClass = "text-[#334155]";

            let mobileContainerClass = "border-slate-200 bg-slate-50/60";

            if (isSelected) {
              labelClass = "font-bold text-[#0F766E]";
              radioCircleClass = "border-[#0F766E] bg-white";
              rowTextClass = "text-slate-900 font-medium";
              mobileContainerClass = "border-[#0F766E] bg-teal-50/40 ring-1 ring-[#0F766E]/20";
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
                className={`flex items-start gap-2.5 py-2.5 sm:py-0.5 px-3 sm:px-0 rounded-xl sm:rounded-none border sm:border-transparent min-h-[48px] sm:min-h-0 cursor-pointer select-none group active:scale-[0.99] sm:active:scale-100 transition-all ${mobileContainerClass} ${fontClass.optionText}`}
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
                  {option.imageUrl && (
                    <div className="mt-1.5 inline-block max-w-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={option.imageUrl.startsWith("Images/") ? `/${option.imageUrl}` : option.imageUrl}
                        alt={`Đáp án ${optionLabel}`}
                        className="max-h-32 w-auto object-contain"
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
          <input
            type="text"
            inputMode="decimal"
            disabled={showResult}
            value={localInput}
            onChange={handleInputChange}
            placeholder="Nhập đáp án..."
            className={`w-full max-w-xs h-11 sm:h-9 px-3.5 sm:px-3 rounded-lg sm:rounded-md border text-base sm:text-sm bg-white focus:outline-none transition-colors ${
              isRevealed
                ? isCorrect
                  ? "border-emerald-600 text-emerald-800 bg-emerald-50 font-bold"
                  : "border-rose-500 text-rose-700 bg-rose-50 font-bold"
                : "border-slate-300 text-slate-900 focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
            }`}
          />
          <p className="text-[11px] text-slate-400 mt-1.5 leading-normal">
            Phần trả lời: Nhập đáp án dạng số nguyên, số thập phân (ví dụ: 1.25 hoặc -0.5) hoặc phân số tối giản (ví dụ: 3/4).
          </p>

          {isRevealed && !isCorrect && (
            <div className="mt-2 text-xs font-semibold text-emerald-700">
              Đáp án đúng: <strong>{effectiveCorrectAnswerId}</strong>
            </div>
          )}
        </div>
      )}

      {/* Explanation Box (Only shown in Review mode after submitting) */}
      {isRevealed && effectiveExplanation && (
        <div className="mt-4 p-4 rounded-lg bg-[#F4F7FA] border border-slate-200 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2 font-bold text-slate-800 mb-1.5">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#0F766E]" />
              <span>Lời giải chi tiết:</span>
            </div>
            {effectiveCorrectAnswerId && (
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Đáp án: {effectiveCorrectAnswerId.replace(/^opt-\d+-/i, "").toUpperCase()}
              </span>
            )}
          </div>
          <div className="prose prose-slate prose-sm max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
            {renderedExplanation}
          </div>
          {effectiveKeyImageUrl && (
            <div className="mt-2 inline-block max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={effectiveKeyImageUrl.startsWith("Images/") ? `/${effectiveKeyImageUrl}` : effectiveKeyImageUrl}
                alt="Ảnh lời giải"
                className="max-h-56 object-contain"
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
