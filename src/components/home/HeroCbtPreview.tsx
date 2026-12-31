"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { MathText } from "@/components/ui/MathText";

interface SampleQuestion {
  index: number;
  partLabel: string;
  type: "mcq" | "numeric";
  prompt: string;
  options?: Array<{ key: string; text: string }>;
  correctAnswer: string;
  explanation: string;
  hint?: string;
}

const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    index: 1,
    partLabel: "Định lượng",
    type: "mcq",
    prompt: "Đạo hàm của hàm số $y = \\sin^2 2x$ là:",
    options: [
      { key: "A", text: "$2\\sin 2x$" },
      { key: "B", text: "$2\\sin 4x$" },
      { key: "C", text: "$2\\cos 2x$" },
      { key: "D", text: "$\\sin 4x$" },
    ],
    correctAnswer: "B",
    explanation: "$y' = 2\\sin 2x \\cdot 2\\cos 2x = 2\\sin 4x$.",
  },
  {
    index: 2,
    partLabel: "Điền số",
    type: "numeric",
    prompt:
      "Một đa giác đều có số đường chéo gấp đôi số cạnh. Đa giác đó có bao nhiêu cạnh?",
    correctAnswer: "7",
    hint: "Không nhập đơn vị đo",
    explanation:
      "Số đường chéo là $\\frac{n(n-3)}{2} = 2n \\Rightarrow n - 3 = 4 \\Rightarrow n = 7$.",
  },
  {
    index: 3,
    partLabel: "Định tính",
    type: "mcq",
    prompt: "Xác định từ viết sai chính tả trong các từ sau:",
    options: [
      { key: "A", text: "Xán lạn" },
      { key: "B", text: "Chín muồi" },
      { key: "C", text: "Sắc sảo" },
      { key: "D", text: "Sáng lạng" },
    ],
    correctAnswer: "D",
    explanation: "\"Sáng lạng\" sai chính tả, cách viết đúng là \"xán lạn\".",
  },
];

export function HeroCbtPreview() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [numericDraft, setNumericDraft] = useState("");

  const current = SAMPLE_QUESTIONS[activeIdx];
  const savedAnswer = answers[current.index];
  const isAnswered = Boolean(savedAnswer);
  const isCorrect =
    isAnswered &&
    savedAnswer.trim().replace(",", ".").toLowerCase() ===
      current.correctAnswer.trim().replace(",", ".").toLowerCase();

  const handleSelectOption = (key: string) => {
    setAnswers((prev) => ({ ...prev, [current.index]: key }));
  };

  const handleCheckNumeric = () => {
    const val = numericDraft.trim();
    if (!val) return;
    setAnswers((prev) => ({ ...prev, [current.index]: val }));
  };

  return (
    <div
      id="sample-question"
      className="bg-white border border-[#E6E2D8] rounded-2xl overflow-hidden shadow-[0_14px_36px_-18px_rgba(20,20,19,0.12)]"
    >
      {/* Slim VNU Header */}
      <div className="bg-[#FAF9F5] border-b border-[#E6E2D8] px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-[#047857] text-white font-mono text-xs font-bold shrink-0">
            HSA
          </span>
          <span className="text-xs font-semibold text-[#141413] truncate">
            Phòng thi thử CBT
          </span>
        </div>

        <span className="font-mono text-xs font-bold text-[#B4342E] tabular-nums shrink-0">
          74:52
        </span>
      </div>

      {/* Mode Switch + Numbered Pill Strip */}
      <div className="bg-white border-b border-[#E6E2D8] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 bg-[#F2EFE9] p-0.5 rounded-lg border border-[#E6E2D8]">
          {SAMPLE_QUESTIONS.map((q, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={q.index}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-white text-[#141413] border border-[#E6E2D8]"
                    : "text-[#57534E] hover:text-[#141413] border border-transparent"
                }`}
              >
                {q.partLabel}
              </button>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
            const isSample = num <= 3;
            const isCurrent = num === current.index;
            const hasAns = Boolean(answers[num]);
            return (
              <button
                key={num}
                type="button"
                disabled={!isSample}
                onClick={() => isSample && setActiveIdx(num - 1)}
                className={`w-5 h-5 rounded-full text-xs font-mono flex items-center justify-center tabular-nums transition-colors ${
                  isCurrent
                    ? "bg-white text-[#141413] ring-2 ring-[#047857] font-bold"
                    : hasAns
                    ? "bg-[#047857] text-white font-semibold"
                    : isSample
                    ? "bg-[#57534E] text-white cursor-pointer hover:bg-[#141413]"
                    : "bg-[#E6E2D8] text-[#78716C] cursor-default"
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Region Mini CBT Body */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_118px] min-h-[270px]">
        <div className="p-4 sm:p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#047857] text-white text-xs font-bold">
                Câu {current.index}.
              </span>
              <span className="text-xs text-[#57534E]">{current.partLabel}</span>
            </div>
            <div className="text-sm text-[#141413] leading-relaxed font-medium">
              <MathText text={current.prompt} />
            </div>
          </div>

          {current.type === "mcq" && current.options ? (
            <div className="space-y-2">
              {current.options.map((opt) => {
                const selected = savedAnswer === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleSelectOption(opt.key)}
                    className={`w-full px-3 py-2 rounded-lg border text-left text-sm flex items-center gap-2.5 transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#ECFDF5] border-[#047857] text-[#141413] font-semibold"
                        : "bg-white border-[#E6E2D8] hover:bg-[#FAF9F5] text-[#141413]"
                    }`}
                  >
                    <span className="font-mono text-xs text-[#57534E] shrink-0">
                      ({opt.key})
                    </span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                        selected ? "border-[#047857]" : "border-[#78716C]"
                      }`}
                    >
                      {selected && (
                        <span className="w-2 h-2 rounded-full bg-[#047857]" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <MathText text={opt.text} />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={numericDraft}
                  onChange={(e) => setNumericDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCheckNumeric()}
                  placeholder="Nhập đáp án số..."
                  className="h-10 w-40 rounded-lg border border-[#047857]/40 bg-[#86EFAC]/35 px-3 text-sm font-mono text-[#141413] placeholder:text-[#57534E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                />
                <button
                  type="button"
                  onClick={handleCheckNumeric}
                  className="h-10 px-4 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Kiểm tra
                </button>
              </div>
              {current.hint && (
                <p className="text-xs text-[#9A4326]">{current.hint}</p>
              )}
            </div>
          )}

          {isAnswered && (
            <div
              className={`rounded-lg px-3 py-2 text-xs border ${
                isCorrect
                  ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                  : "bg-[#FBF2EE] border-[#F0D5C8] text-[#9A4326]"
              }`}
            >
              <strong className="inline-flex items-center gap-1 mr-1">
                {isCorrect && (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                {isCorrect ? "Chính xác." : `Đáp án đúng: ${current.correctAnswer}.`}
              </strong>
              <MathText text={current.explanation} />
            </div>
          )}
        </div>

        {/* Mini Right Sidebar */}
        <aside className="border-t sm:border-t-0 sm:border-l border-[#E6E2D8] bg-[#FAF9F5]/80 px-3 py-3 text-xs">
          <div className="font-semibold text-[#141413] pb-2 mb-2 border-b border-[#E6E2D8]">
            Trả lời của bạn
          </div>
          <div className="space-y-1.5 font-mono tabular-nums">
            {SAMPLE_QUESTIONS.map((q) => {
              const ans = answers[q.index];
              return (
                <button
                  key={q.index}
                  type="button"
                  onClick={() => setActiveIdx(q.index - 1)}
                  className="w-full flex items-center justify-between gap-2 text-left hover:text-[#047857] cursor-pointer"
                >
                  <span className="text-[#57534E]">{q.index}.</span>
                  <span
                    className={
                      ans ? "font-bold text-[#047857]" : "text-[#78716C]"
                    }
                  >
                    {ans || "-"}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Footer */}
      <div className="bg-[#F2EFE9] border-t border-[#E6E2D8] px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
        <span className="text-[#57534E]">
          Thử chọn đáp án ngay trên khung đề mẫu
        </span>
        <Link
          href="/exams"
          className="font-semibold text-[#047857] hover:text-[#065F46] inline-flex items-center gap-1 whitespace-nowrap"
        >
          <span>Mở đề đầy đủ</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
