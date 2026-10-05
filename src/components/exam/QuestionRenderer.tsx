"use client";

import React, { useState, useEffect, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Question } from "@/types/exam";
import { preprocessLatex } from "@/lib/latexHelper";
import { Flag, Check, X, HelpCircle, ZoomIn, Sparkles, Copy, AlertTriangle } from "lucide-react";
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
}

export const QuestionRenderer = React.memo(function QuestionRenderer({
  question,
  selectedAnswerId,
  onAnswerSelect,
  showResult = false,
  isFlagged = false,
  onToggleFlag,
  onReportQuestion,
  isActive = false,
  examMode = "exam",
  fontSize = "normal",
  examTitle = "Luyện thi HSA",
  isAdmin,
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

  const isAnswered = Boolean(selectedAnswerId && selectedAnswerId.trim() !== "");
  const isCorrect = selectedAnswerId === question.correctAnswerId;

  // Local state for fill-in-the-blank input to eliminate typing lag
  const [localInput, setLocalInput] = useState(selectedAnswerId || "");

  // Instant practice explanation toggle
  const [showPracticeExplanation, setShowPracticeExplanation] = useState(false);
  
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
          questionText: "text-base leading-[1.75]",
          optionText: "text-sm sm:text-base leading-[1.6]",
          optionPadding: "p-3.5 sm:p-4",
          optionCircle: "w-7 h-7 sm:w-8 sm:h-8 text-xs",
        };
      case "large":
        return {
          questionText: "text-lg sm:text-xl lg:text-2xl leading-[1.9]",
          optionText: "text-base sm:text-lg lg:text-xl leading-[1.7]",
          optionPadding: "p-4.5 sm:p-6",
          optionCircle: "w-9 h-9 sm:w-11 sm:h-11 text-sm sm:text-base",
        };
      case "normal":
      default:
        return {
          questionText: "text-base sm:text-[17px] lg:text-lg leading-[1.8]",
          optionText: "text-base sm:text-[17px] leading-[1.65]",
          optionPadding: "p-4 sm:p-4.5",
          optionCircle: "w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm",
        };
    }
  }, [fontSize]);

  // Custom components for Markdown images (ensures charts, graphs, tables are large, crisp, and zoomable)
  const customMarkdownComponents = useMemo(() => ({
    img: ({ src, alt, ...props }: any) => {
      const rawSrc = typeof src === "string" ? src : "";
      const cleanSrc = rawSrc.startsWith("Images/") ? `/${rawSrc}` : rawSrc;

      return (
        <span className="block my-4 max-w-full">
          <span className="inline-block relative group rounded-2xl overflow-hidden border border-slate-200/90 bg-white p-2.5 sm:p-4 shadow-sm hover:shadow-md transition-all max-w-full">
            <button
              type="button"
              onClick={() => {
                if (cleanSrc) {
                  setLightboxSrc(cleanSrc);
                  setLightboxAlt(alt || `Bảng biểu / Đồ thị câu ${question.questionNumber}`);
                }
              }}
              className="block text-left relative cursor-zoom-in"
              title="Nhấp để phóng to bảng thống kê / hình ảnh toàn màn hình"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cleanSrc}
                alt={alt || `Hình minh họa câu ${question.questionNumber}`}
                className="w-full sm:min-w-[480px] max-w-3xl h-auto object-contain rounded-xl bg-white transition-all group-hover:brightness-95"
                style={{ 
                  imageRendering: "-webkit-optimize-contrast",
                  maxHeight: "520px"
                }}
                {...props}
              />
              <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5 shadow-lg border border-white/20 transition-all opacity-90 group-hover:opacity-100 group-hover:scale-105 group-hover:bg-blue-600">
                <ZoomIn className="w-4 h-4 text-blue-300 group-hover:text-white" />
                <span>Phóng to xem rõ (Zoom)</span>
              </span>
            </button>
          </span>
          {alt && alt !== "biểu đồ cột" && alt !== "image" && (
            <span className="block text-center text-xs text-slate-500 mt-1.5 italic font-sans">
              {alt}
            </span>
          )}
        </span>
      );
    },
  }), [question.questionNumber]);

  // Memoize Question Text Markdown parsing (Zero Delay, Preprocessed KaTeX)
  const renderedQuestionText = useMemo(() => (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
      components={customMarkdownComponents}
    >
      {preprocessLatex(question.text)}
    </ReactMarkdown>
  ), [question.text, customMarkdownComponents]);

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

  // Determine if answers / results should be revealed
  const isRevealed = showResult || (examMode === "practice" && showPracticeExplanation);


  return (
    <div 
      id={`question-item-${question.id}`}
      className={`relative z-10 p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl border transition-all duration-150 bg-white ${
        isFlagged 
          ? "border-amber-400 ring-2 ring-amber-100 bg-amber-50/20 shadow-xs" 
          : isActive
          ? "border-blue-500 ring-2 ring-blue-100 shadow-sm"
          : "border-slate-200/90 shadow-2xs hover:border-slate-300"
      }`}
    >
      {/* Header Bar: Question Number + Subject + Mode Badge + Flag + Admin Question ID */}
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className={`inline-flex items-center justify-center font-black px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm tracking-wide ${
            isActive 
              ? "bg-blue-600 text-white shadow-xs" 
              : "bg-slate-100 text-slate-800"
          }`}>
            Câu {question.questionNumber}
          </span>
          {question.subject && (
            <span className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide">
              {question.subject}
            </span>
          )}
          {examMode === "practice" && (
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black uppercase tracking-wider">
              Luyện tập
            </span>
          )}

          {/* ADMIN ONLY: Hiển thị Question ID trực tiếp cho tài khoản Admin */}
          {userIsAdmin && (
            <div 
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100/80 text-purple-900 border border-purple-200/90 font-mono text-xs font-bold shadow-2xs transition-colors"
              title="Question ID (Chế độ Quản trị viên)"
            >
              <span className="text-purple-400 select-none text-[10px] font-sans font-black uppercase">ID:</span>
              <span className="select-all tracking-tight font-semibold">{question.id}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(question.id);
                  setCopiedId(true);
                  setTimeout(() => setCopiedId(false), 2000);
                }}
                className="p-1 rounded hover:bg-purple-200/70 text-purple-600 hover:text-purple-950 transition-colors cursor-pointer ml-0.5"
                title="Sao chép ID câu hỏi vào bộ nhớ tạm"
              >
                {copiedId ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Action buttons (Flag + Quick Bookmark) */}
        <div className="flex items-center gap-2">


          {/* Report Issue Button */}
          {onReportQuestion && (
            <button
              type="button"
              onClick={() => onReportQuestion(question)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-slate-500 hover:text-rose-700 bg-slate-50 hover:bg-rose-50 border border-slate-200/80 hover:border-rose-200 transition-all cursor-pointer"
              title="Báo lỗi đề bài hoặc lỗi hiển thị công thức/hình vẽ"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
              <span>Báo lỗi</span>
            </button>
          )}

          {!showResult && onToggleFlag && (
            <button
              type="button"
              onClick={() => onToggleFlag(question.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isFlagged 
                  ? "bg-amber-100 text-amber-900 hover:bg-amber-200" 
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800"
              }`}
              title="Đánh dấu câu hỏi để xem lại sau (Phím tắt: F)"
            >
              <Flag className={`w-4 h-4 ${isFlagged ? "fill-amber-500 text-amber-500" : ""}`} />
              {isFlagged ? "Đã cắm cờ" : "Cắm cờ"}
            </button>
          )}
        </div>
      </div>

      {/* Question Text */}
      <div className={`prose prose-slate max-w-none text-slate-900 font-medium mb-6 ${fontClass.questionText}`}>
        {renderedQuestionText}
      </div>

      {/* Question Image with Lightbox Zoom Trigger */}
      {question.imageUrl && (
        <div className="mb-6 rounded-2xl overflow-hidden border border-slate-200/90 bg-white p-3 sm:p-4 max-w-3xl group relative shadow-xs">
          <button
            type="button"
            onClick={() => {
              setLightboxSrc(question.imageUrl || "");
              setLightboxAlt(`Hình minh họa câu ${question.questionNumber}`);
            }}
            className="w-full text-left relative cursor-zoom-in"
            title="Nhấp để phóng to hình ảnh toàn màn hình"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={question.imageUrl} 
              alt={`Hình minh họa câu ${question.questionNumber}`} 
              className="w-full sm:min-w-[480px] max-w-3xl h-auto object-contain rounded-xl transition-all group-hover:brightness-95"
              style={{
                imageRendering: "-webkit-optimize-contrast",
                maxHeight: "520px"
              }}
            />
            <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5 shadow-lg border border-white/20 transition-all opacity-90 group-hover:opacity-100 group-hover:scale-105 group-hover:bg-blue-600">
              <ZoomIn className="w-4 h-4 text-blue-300 group-hover:text-white" />
              <span>Phóng to xem rõ (Zoom)</span>
            </span>
          </button>
        </div>
      )}

      {/* Multiple Choice Options (A, B, C, D) */}
      {question.options && question.options.length > 0 && (
        <div className="space-y-3">
          {question.options.map((option, idx) => {
            const isSelected = selectedAnswerId === option.id;
            const isCorrectOption = option.id === question.correctAnswerId;
            const optionLabel = String.fromCharCode(65 + idx); // A, B, C, D

            let borderClass = "border-slate-200/90 hover:border-blue-400 hover:bg-slate-50/80";
            let bgClass = "bg-white";
            let circleClass = "border-slate-300 text-slate-700 bg-slate-50";

            if (isSelected) {
              borderClass = "border-blue-600 ring-2 ring-blue-100";
              bgClass = "bg-blue-50/40";
              circleClass = "border-blue-600 bg-blue-600 text-white";
            }

            if (isRevealed) {
              if (isCorrectOption) {
                borderClass = "border-emerald-500 ring-2 ring-emerald-100";
                bgClass = "bg-emerald-50/50";
                circleClass = "border-emerald-600 bg-emerald-600 text-white";
              } else if (isSelected && !isCorrectOption) {
                borderClass = "border-rose-500 ring-2 ring-rose-100";
                bgClass = "bg-rose-50/50";
                circleClass = "border-rose-600 bg-rose-600 text-white";
              } else {
                borderClass = "border-slate-200 opacity-60";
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
                    onAnswerSelect(question.id, option.id);
                  }
                }}
                className={`min-h-[50px] sm:min-h-[56px] flex items-center gap-3.5 sm:gap-4 ${fontClass.optionPadding} rounded-xl sm:rounded-2xl border transition-all duration-100 active:scale-[0.995] cursor-pointer select-none ${fontClass.optionText} ${borderClass} ${bgClass}`}
              >
                {/* Option Circle (A, B, C, D) */}
                <div className={`${fontClass.optionCircle} rounded-full border flex items-center justify-center font-black shrink-0 transition-colors ${circleClass}`}>
                  {isRevealed && isCorrectOption ? (
                    <Check className="w-5 h-5 text-white" />
                  ) : isRevealed && isSelected && !isCorrectOption ? (
                    <X className="w-5 h-5 text-white" />
                  ) : (
                    optionLabel
                  )}
                </div>

                {/* Option Content */}
                <div className={`prose prose-slate max-w-none text-slate-900 font-medium flex-1 ${fontClass.optionText}`}>
                  {option.text && (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                    >
                      {preprocessLatex(option.text)}
                    </ReactMarkdown>
                  )}
                  {option.imageUrl && (
                    <div className="mt-2 inline-block max-w-xs p-1.5 bg-white border border-slate-200 rounded-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={option.imageUrl}
                        alt={`Hình minh họa đáp án ${optionLabel}`}
                        className="max-h-40 w-auto rounded-lg object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fill-in-the-blank input */}
      {question.type === "fill-in-the-blank" && (
        <div className="mt-5 p-5 rounded-2xl bg-slate-50 border border-slate-200 max-w-md">
          <label className="block text-xs sm:text-sm font-extrabold text-slate-700 uppercase tracking-wide mb-2.5">
            Nhập kết quả (Điền số / Đáp án ngắn):
          </label>
          <input
            type="text"
            inputMode="decimal"
            disabled={showResult}
            value={localInput}
            onChange={handleInputChange}
            placeholder="Ví dụ: 12.5 hoặc -2"
            className={`w-full h-12 px-4 rounded-xl border text-base sm:text-lg font-bold text-center tracking-wider bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
              isRevealed
                ? isCorrect
                  ? "border-emerald-500 text-emerald-700 bg-emerald-50"
                  : "border-rose-500 text-rose-700 bg-rose-50"
                : "border-slate-300 text-slate-900"
            }`}
          />

          {isRevealed && !isCorrect && (
            <div className="mt-3 text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-1.5">
              <span>Đáp án chính xác:</span>
              <strong className="text-emerald-700 font-bold bg-emerald-100 px-2.5 py-1 rounded-lg">
                {question.correctAnswerId}
              </strong>
            </div>
          )}
        </div>
      )}

      {/* Practice Mode Instant Explanation Trigger */}
      {examMode === "practice" && isAnswered && !showResult && (
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowPracticeExplanation(prev => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs sm:text-sm font-black transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-purple-600" />
            {showPracticeExplanation ? "Ẩn đáp án & giải thích" : "💡 Xem đáp án & Lời giải chi tiết"}
          </button>

          {isCorrect ? (
            <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <Check className="w-4 h-4" /> Chính xác! (+1 điểm)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-black text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200">
              <X className="w-4 h-4" /> Chưa đúng
            </span>
          )}
        </div>
      )}

      {/* Explanation Box */}
      {isRevealed && question.explanation && (
        <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-blue-50/70 border border-blue-200 text-sm sm:text-base animate-in fade-in">
          <div className="flex items-center justify-between gap-2 font-bold text-blue-950 mb-2">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-blue-600" />
              <span>Lời giải chi tiết:</span>
            </div>
            {question.correctAnswerId && (
              <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
                Đáp án đúng: {question.correctAnswerId}
              </span>
            )}
          </div>
          <div className="prose prose-blue prose-base max-w-none text-slate-800 leading-relaxed font-normal">
            {renderedExplanation}
          </div>
          {question.keyImageUrl && (
            <div className="mt-3 p-2 bg-white rounded-xl border border-blue-100 inline-block max-w-md group cursor-zoom-in">
              <button
                type="button"
                onClick={() => {
                  setLightboxSrc(question.keyImageUrl || "");
                  setLightboxAlt(`Ảnh lời giải câu ${question.questionNumber}`);
                }}
                className="w-full text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={question.keyImageUrl} alt="Ảnh lời giải" className="max-h-64 rounded-lg object-contain" />
              </button>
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
