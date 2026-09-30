"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, Sparkles, HelpCircle, ArrowRight } from "lucide-react";
import { preprocessLatex } from "@/lib/latexHelper";

interface CheckpointWidgetProps {
  questionId: string;
  feedbackMode?: string;
  onShowRetryHint?: () => void;
}

// Checkpoint data loaded from Question Bank payload
const CHECKPOINT_DATA = {
  id: "chk_l2_composite_extrema_01",
  stem: "Cho hàm số $f(x)$ có đúng hai điểm cực trị tại hoành độ $x = 0$ và $x = 2$. Hàm số $g(x) = f(x^3 - 3x)$ có bao nhiêu điểm cực trị?",
  options: [
    { key: "A", text: "4" },
    { key: "B", text: "5" },
    { key: "C", text: "6" },
    { key: "D", text: "7" },
  ],
  correctAnswer: "C",
  diagnosisMessages: {
    A: "Bạn chỉ đếm Nguồn 2 (giao điểm cắt xuyên) mà quên cộng Nguồn 1: các cực trị gốc từ phương trình u'(x) = 0.",
    B: "Bạn đã đếm đúng Nguồn 2 nhưng chỉ lấy 1 trong 2 điểm cực trị gốc của u(x).",
    D: "Bạn đã đếm cả điểm tiếp xúc x = -1 tại đường y = 2 (nghiệm bội 2 không đổi dấu) như một giao điểm sinh cực trị.",
  } as Record<string, string>,
  explanation: `### Bước 1 — Xác định các đường ngang
Hàm $f$ có cực trị tại $t_1 = 0$ và $t_2 = 2$. Ta kẻ hai đường ngang $y = 0$ và $y = 2$.

### Bước 2 — Khảo sát hàm trong
Đặt $u(x) = x^3 - 3x$. Ta có $u'(x) = 3x^2 - 3 = 0 \\iff x = \\pm 1$ (2 nghiệm bội lẻ).
Giá trị cực trị: $u(-1) = 2$ và $u(1) = -2$.

### Bước 3 — Đếm Nguồn 2 (Giao điểm cắt xuyên)
- Với $y = 0: x^3 - 3x = 0 \\iff x \\in \\{0;\\, \\pm\\sqrt{3}\\}$ (3 nghiệm đơn cắt xuyên $\\rightarrow$ Nhận 3).
- Với $y = 2: x^3 - 3x - 2 = (x+1)^2(x-2) = 0$.
  + $x = -1$ là nghiệm bội 2 (tiếp xúc) $\\rightarrow$ **LOẠI**.
  + $x = 2$ là nghiệm đơn (cắt xuyên) $\\rightarrow$ **Nhận 1**.
Tổng Nguồn 2: $3 + 1 = 4$.

### Bước 4 — Đếm Nguồn 1 (Cực trị của u)
$u'(x) = 0 \\iff x = \\pm 1 \\rightarrow$ **Nhận 2**.

### Bước 5 — Kết luận
Điểm $x = -1$ bị loại ở Nguồn 2 nhưng nhận ở Nguồn 1 theo quy tắc bù trừ nghiệm bội. Không có sự trùng lặp nào.
$\\Rightarrow$ Tổng số cực trị: $4 + 2 = \\mathbf{6}$. **Chọn C.**`,
};

export const CheckpointWidget: React.FC<CheckpointWidgetProps> = ({
  questionId,
  feedbackMode = "instant_feedback",
  onShowRetryHint,
}) => {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const isCorrect = selectedKey === CHECKPOINT_DATA.correctAnswer;
  const currentDiagnosis = selectedKey && CHECKPOINT_DATA.diagnosisMessages[selectedKey];

  const handleSubmit = () => {
    if (!selectedKey) return;
    setIsSubmitted(true);
    setAttempts((prev) => prev + 1);
    if (selectedKey === CHECKPOINT_DATA.correctAnswer) {
      setShowExplanation(true);
    } else if (attempts >= 1 && onShowRetryHint) {
      onShowRetryHint();
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setSelectedKey(null);
  };

  return (
    <div className="my-8 rounded-2xl border-2 border-blue-500/80 bg-white dark:bg-slate-900 shadow-md overflow-hidden">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-blue-600 text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-300" />
          <span className="font-bold text-sm uppercase tracking-wider">
            Checkpoint — Kiểm tra ngay
          </span>
        </div>
        <span className="text-xs bg-blue-700/80 px-2.5 py-1 rounded-full font-semibold">
          {questionId}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {/* Stem */}
        <div className="text-base sm:text-[16px] text-slate-900 dark:text-slate-100 leading-relaxed font-medium mb-5">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
          >
            {preprocessLatex(CHECKPOINT_DATA.stem)}
          </ReactMarkdown>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {CHECKPOINT_DATA.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            let btnClass = "border-slate-200 dark:border-slate-700 hover:border-blue-300 bg-slate-50/50 dark:bg-slate-800/30";

            if (isSubmitted) {
              if (opt.key === CHECKPOINT_DATA.correctAnswer) {
                btnClass = "border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-300 dark:bg-emerald-950/30 dark:text-emerald-200";
              } else if (isSelected) {
                btnClass = "border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-300 dark:bg-rose-950/30 dark:text-rose-200";
              }
            } else if (isSelected) {
              btnClass = "border-blue-600 bg-blue-50/80 text-blue-950 ring-2 ring-blue-300 dark:bg-blue-950/30 dark:text-blue-200";
            }

            return (
              <button
                key={opt.key}
                disabled={isSubmitted}
                onClick={() => setSelectedKey(opt.key)}
                className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${btnClass}`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {opt.key}
                </span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {opt.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* Action button */}
        {!isSubmitted ? (
          <button
            onClick={handleSubmit}
            disabled={!selectedKey}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all shadow-xs ${
              selectedKey
                ? "bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-blue-500/20"
                : "bg-slate-300 dark:bg-slate-700 cursor-not-allowed text-slate-500"
            }`}
          >
            Kiểm tra đáp án
          </button>
        ) : (
          <div className="space-y-4">
            {/* Feedback alert */}
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                isCorrect
                  ? "bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-200"
                  : "bg-rose-50 border-rose-300 text-rose-950 dark:bg-rose-950/30 dark:text-rose-200"
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 text-sm">
                <p className="font-bold">
                  {isCorrect ? "Chính xác! Tuyệt vời." : "Chưa chính xác!"}
                </p>
                {currentDiagnosis && !isCorrect && (
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-rose-900 dark:text-rose-300">
                    <span className="font-semibold">Chẩn đoán lỗi: </span>
                    {currentDiagnosis}
                  </p>
                )}
              </div>
              {!isCorrect && (
                <button
                  onClick={handleReset}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-rose-300 dark:border-slate-600 text-rose-700 dark:text-rose-300 hover:bg-rose-100/50 cursor-pointer shrink-0"
                >
                  Làm lại
                </button>
              )}
            </div>

            {/* Explanation Toggle */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/40 text-left text-sm font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100/70 transition-colors cursor-pointer"
              >
                <span>Xem lời giải chi tiết 5 bước</span>
                {showExplanation ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {showExplanation && (
                <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(CHECKPOINT_DATA.explanation)}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
