"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
import { Question } from "@/types/exam";
import { Flag, Check, X, HelpCircle } from "lucide-react";

interface QuestionRendererProps {
  question: Question;
  selectedAnswerId?: string;
  onAnswerSelect: (questionId: string, answerId: string) => void;
  showResult?: boolean;
  isFlagged?: boolean;
  onToggleFlag?: (questionId: string) => void;
  isActive?: boolean;
}

export const QuestionRenderer = React.memo(function QuestionRenderer({
  question,
  selectedAnswerId,
  onAnswerSelect,
  showResult = false,
  isFlagged = false,
  onToggleFlag,
  isActive = false,
}: QuestionRendererProps) {
  const isCorrect = selectedAnswerId === question.correctAnswerId;

  // Local state for fill-in-the-blank input to eliminate typing lag
  const [localInput, setLocalInput] = useState(selectedAnswerId || "");

  useEffect(() => {
    setLocalInput(selectedAnswerId || "");
  }, [selectedAnswerId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalInput(val);
    onAnswerSelect(question.id, val);
  };

  // Memoize Question Text Markdown parsing (Zero Delay)
  const renderedQuestionText = useMemo(() => (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
      {question.text}
    </ReactMarkdown>
  ), [question.text]);

  // Memoize Explanation Markdown parsing
  const renderedExplanation = useMemo(() => {
    if (!question.explanation) return null;
    return (
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
        {question.explanation}
      </ReactMarkdown>
    );
  }, [question.explanation]);

  return (
    <div 
      id={`question-item-${question.id}`}
      className={`relative z-10 p-5 sm:p-6 rounded-2xl border transition-all duration-150 bg-white ${
        isFlagged 
          ? 'border-amber-400 ring-2 ring-amber-100 bg-amber-50/20 shadow-xs' 
          : isActive
          ? 'border-blue-500 ring-2 ring-blue-100 shadow-sm'
          : 'border-slate-200 shadow-2xs hover:border-slate-300'
      }`}
    >
      {/* Header Bar của từng câu: Câu số + Flag button */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center justify-center font-black px-3 py-1 rounded-lg text-xs ${
            isActive 
              ? 'bg-blue-600 text-white' 
              : 'bg-slate-100 text-slate-800'
          }`}>
            Câu {question.questionNumber}
          </span>
          {question.subject && (
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {question.subject}
            </span>
          )}
        </div>

        {/* Nút cắm cờ (Flag) */}
        {!showResult && onToggleFlag && (
          <button
            type="button"
            onClick={() => onToggleFlag(question.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              isFlagged 
                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' 
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
            }`}
            title="Đánh dấu câu hỏi để xem lại sau (Phím tắt: F)"
          >
            <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-500 text-amber-500' : ''}`} />
            {isFlagged ? 'Đã cắm cờ' : 'Cắm cờ'}
          </button>
        )}
      </div>

      {/* Nội dung câu hỏi (Markdown + LaTeX) */}
      <div className="prose prose-slate max-w-none text-slate-900 leading-relaxed text-[15px] sm:text-base mb-5 font-medium">
        {renderedQuestionText}
      </div>

      {/* Hình ảnh minh họa / đồ thị đính kèm nếu có */}
      {question.imageUrl && (
        <div className="mb-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-2 max-w-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={question.imageUrl} 
            alt={`Hình minh họa câu ${question.questionNumber}`} 
            className="w-full h-auto object-contain rounded-lg"
          />
        </div>
      )}

      {/* Lựa chọn trắc nghiệm A, B, C, D */}
      {question.options && question.options.length > 0 && (
        <div className="space-y-2.5">
          {question.options.map((option, idx) => {
            const isSelected = selectedAnswerId === option.id;
            const isCorrectOption = option.id === question.correctAnswerId;
            const optionLabel = String.fromCharCode(65 + idx); // A, B, C, D

            let borderClass = "border-slate-200 hover:border-blue-400 hover:bg-slate-50/80";
            let bgClass = "bg-white";
            let circleClass = "border-slate-300 text-slate-700 bg-slate-50";

            if (isSelected) {
              borderClass = "border-blue-600 ring-2 ring-blue-100";
              bgClass = "bg-blue-50/40";
              circleClass = "border-blue-600 bg-blue-600 text-white";
            }

            if (showResult) {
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
                className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-all duration-100 active:scale-[0.995] cursor-pointer select-none text-sm leading-snug ${borderClass} ${bgClass}`}
              >
                {/* Option Circle (A, B, C, D) */}
                <div className={`w-7 h-7 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${circleClass}`}>
                  {showResult && isCorrectOption ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : showResult && isSelected && !isCorrectOption ? (
                    <X className="w-4 h-4 text-white" />
                  ) : (
                    optionLabel
                  )}
                </div>

                {/* Option Content */}
                <div className="prose prose-slate max-w-none text-slate-900 font-medium flex-1 text-sm sm:text-[15px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                    {option.text}
                  </ReactMarkdown>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dạng câu hỏi Điền đáp án (Fill-in-the-blank) */}
      {question.type === "fill-in-the-blank" && (
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 max-w-md">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Nhập kết quả (Điền số / Đáp án ngắn):
          </label>
          <input
            type="text"
            disabled={showResult}
            value={localInput}
            onChange={handleInputChange}
            placeholder="Ví dụ: 12.5 hoặc -2"
            className={`w-full px-4 py-2.5 rounded-lg border text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              showResult
                ? isCorrect
                  ? "border-emerald-500 text-emerald-700 bg-emerald-50"
                  : "border-rose-500 text-rose-700 bg-rose-50"
                : "border-slate-300 text-slate-900"
            }`}
          />

          {showResult && !isCorrect && (
            <div className="mt-2 text-xs font-medium text-slate-600 flex items-center gap-1">
              <span>Đáp án chính xác:</span>
              <strong className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                {question.correctAnswerId}
              </strong>
            </div>
          )}
        </div>
      )}

      {/* Phần Lời giải chi tiết (Khi xem lại bài thi - Review Mode) */}
      {showResult && question.explanation && (
        <div className="mt-5 p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-bold text-blue-900 mb-1.5">
            <HelpCircle className="w-4 h-4 text-blue-600" />
            <span>Lời giải chi tiết:</span>
          </div>
          <div className="prose prose-blue prose-sm max-w-none text-slate-700 leading-relaxed">
            {renderedExplanation}
          </div>
        </div>
      )}
    </div>
  );
});
