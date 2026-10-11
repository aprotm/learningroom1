"use client";

import React, { useState, useEffect, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Question } from "@/types/exam";
import { preprocessLatex } from "@/lib/latexHelper";
import { Flag, Check, X, HelpCircle, ZoomIn, Copy } from "lucide-react";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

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

  const isCorrect = selectedAnswerId === question.correctAnswerId;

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

  // Font size classes
  const fontClass = useMemo(() => {
    switch (fontSize) {
      case "small":
        return {
          questionText: "text-xs sm:text-[13px] leading-[1.65]",
          optionText: "text-xs sm:text-[13px] leading-[1.55]",
        };
      case "large":
        return {
          questionText: "text-base sm:text-lg leading-[1.8]",
          optionText: "text-base sm:text-[17px] leading-[1.7]",
        };
      case "normal":
      default:
        return {
          questionText: "text-[14px] sm:text-[15px] leading-[1.7]",
          optionText: "text-[14px] sm:text-[15px] leading-[1.6]",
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

  const effectiveText = displayQuestionText !== undefined ? displayQuestionText : question.text;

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

  // Memoize Explanation Markdown parsing
  const renderedExplanation = useMemo(() => {
    if (!question.explanation) return null;
    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
        components={customMarkdownComponents}
      >
        {preprocessLatex(question.explanation)}
      </ReactMarkdown>
    );
  }, [question.explanation, customMarkdownComponents]);

  const isRevealed = showResult;

  return (
    <div
      id={`question-item-${question.id}`}
      className="py-5 border-b border-slate-200/90 last:border-b-0 bg-white"
    >
      {/* Question Header Row: Green Badge "Câu X." on Left, Report/Flag on Right */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-block px-2.5 py-0.5 bg-[#3B8A3E] text-white font-bold text-xs sm:text-[13px] rounded-xs">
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
              title="Đánh dấu câu hỏi (Phím tắt: F)"
            >
              <Flag className={`w-3 h-3 ${isFlagged ? "fill-amber-500 text-amber-500" : ""}`} />
              <span>{isFlagged ? "Đã đánh dấu" : "Đánh dấu"}</span>
            </button>
          )}

          {onReportQuestion && (
            <button
              type="button"
              onClick={() => onReportQuestion(question)}
              className="inline-flex items-center gap-1 hover:text-slate-600 transition-colors cursor-pointer"
              title="Báo lỗi câu hỏi"
            >
              <span>Báo lỗi</span>
              <Flag className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Question Stem */}
      <div className={`prose prose-slate max-w-none text-slate-900 font-normal mb-3.5 ${fontClass.questionText}`}>
        {renderedQuestionText}
      </div>

      {/* Question Standalone Image (if not embedded in markdown) */}
      {question.imageUrl && !effectiveText.includes(question.imageUrl) && (
        <div className="mb-4 max-w-md">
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
        <div className="space-y-2 mt-2">
          {question.options.map((option, idx) => {
            const isSelected = selectedAnswerId === option.id;
            const isCorrectOption = option.id === question.correctAnswerId;
            const optionLabel = String.fromCharCode(65 + idx); // A, B, C, D

            let radioCircleClass = "border-slate-400 bg-white group-hover:border-[#3B8A3E]";
            let rowTextClass = "text-slate-800";

            if (isSelected) {
              radioCircleClass = "border-[#3B8A3E] bg-[#3B8A3E]";
              rowTextClass = "text-slate-950 font-medium";
            }

            if (isRevealed) {
              if (isCorrectOption) {
                radioCircleClass = "border-emerald-600 bg-emerald-600";
                rowTextClass = "text-emerald-800 font-semibold";
              } else if (isSelected && !isCorrectOption) {
                radioCircleClass = "border-rose-600 bg-rose-600";
                rowTextClass = "text-rose-700 line-through";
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
                className={`flex items-start gap-2.5 py-1 cursor-pointer select-none group ${fontClass.optionText}`}
              >
                {/* (A) Label */}
                <span className="text-xs sm:text-[13px] font-medium text-slate-600 w-6 shrink-0 mt-0.5">
                  ({optionLabel})
                </span>

                {/* Radio Circle */}
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-1 transition-colors ${radioCircleClass}`}
                >
                  {(isSelected || (isRevealed && isCorrectOption)) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </span>

                {/* Option Text / Formula */}
                <div className={`prose prose-slate max-w-none flex-1 leading-snug ${rowTextClass} ${fontClass.optionText}`}>
                  {option.text && (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                    >
                      {preprocessLatex(option.text)}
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
      {question.type === "fill-in-the-blank" && (
        <div className="mt-3 max-w-lg">
          <input
            type="text"
            inputMode="decimal"
            disabled={showResult}
            value={localInput}
            onChange={handleInputChange}
            placeholder="Nhập đáp án..."
            className={`w-full max-w-xs h-9 px-3 rounded-xs border text-sm bg-white focus:outline-none transition-colors ${
              isRevealed
                ? isCorrect
                  ? "border-emerald-600 text-emerald-800 bg-emerald-50 font-bold"
                  : "border-rose-500 text-rose-700 bg-rose-50 font-bold"
                : "border-slate-300 text-slate-900 focus:border-[#3B8A3E]"
            }`}
          />
          <p className="text-[11px] text-slate-400 mt-1.5 leading-normal">
            Phần trả lời: Nhập đáp án dạng số nguyên, số thập phân (ví dụ: 1.25 hoặc -0.5) hoặc phân số tối giản (ví dụ: 3/4).
          </p>

          {isRevealed && !isCorrect && (
            <div className="mt-2 text-xs font-semibold text-emerald-700">
              Đáp án đúng: <strong>{question.correctAnswerId}</strong>
            </div>
          )}
        </div>
      )}

      {/* Explanation Box (Only shown in Review mode after submitting) */}
      {isRevealed && question.explanation && (
        <div className="mt-4 p-4 rounded-sm bg-[#F4F7FA] border border-slate-200 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2 font-bold text-slate-800 mb-1.5">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#3B8A3E]" />
              <span>Lời giải chi tiết:</span>
            </div>
            {question.correctAnswerId && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-xs bg-emerald-100 text-emerald-800">
                Đáp án: {question.correctAnswerId.replace(/^opt-\d+-/i, "").toUpperCase()}
              </span>
            )}
          </div>
          <div className="prose prose-slate prose-sm max-w-none text-slate-700 leading-relaxed">
            {renderedExplanation}
          </div>
          {question.keyImageUrl && (
            <div className="mt-2 inline-block max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={question.keyImageUrl.startsWith("Images/") ? `/${question.keyImageUrl}` : question.keyImageUrl}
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
