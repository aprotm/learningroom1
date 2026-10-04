"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  RotateCcw, 
  ArrowRight, 
  Flame, 
  Zap, 
  Calculator, 
  Lightbulb,
  ShieldAlert,
  ChevronRight
} from "lucide-react";
import katex from "katex";
import { StudentActivityStreakCard } from "./StudentActivityStreakCard";
import { MathText } from "@/components/ui/MathText";
import { enhanceKatexHtml } from "@/lib/latexHelper";

interface DemoQuestion {
  id: string;
  topic: string;
  category: string;
  difficulty: "Thông hiểu" | "Vận dụng" | "Vận dụng cao";
  prompt: string;
  latexFormula?: string;
  options: {
    id: string;
    label: string;
    text: string;
    isLatex?: boolean;
  }[];
  correctId: string;
  trapAnalysis: string;
  methodTip: string;
  casioTip?: string;
}

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: "q-tiem-can",
    topic: "Hàm số & Giới hạn",
    category: "Tư duy Định lượng",
    difficulty: "Vận dụng",
    prompt: "Tìm số đường tiệm cận đứng của đồ thị hàm số:",
    latexFormula: "y = \\dfrac{\\sqrt{x+4}-2}{x^2-x}",
    options: [
      { id: "A", label: "A", text: "0 đường", isLatex: false },
      { id: "B", label: "B", text: "1 đường", isLatex: false },
      { id: "C", label: "C", text: "2 đường", isLatex: false },
      { id: "D", label: "D", text: "3 đường", isLatex: false },
    ],
    correctId: "B",
    trapAnalysis: "Bẫy triệt tiêu nghiệm: Mẫu số có 2 nghiệm $x = 0$ và $x = 1$. Nhiều bạn vội kết luận có 2 TCĐ. Tuy nhiên tại $x = 0$, tử số cũng bằng 0. Nhân liên hợp: $\\lim_{x \\to 0} \\frac{x}{x(x-1)(\\sqrt{x+4}+2)} = -\\frac{1}{4} \\ne \\pm\\infty$, do đó $x = 0$ là điểm gián đoạn bỏ được, KHÔNG phải tiệm cận đứng. Chỉ có $x = 1$ là tiệm cận đứng duy nhất!",
    methodTip: "Quy tắc 2 bước: (1) Tìm nghiệm mẫu thỏa điều kiện xác định ($x \\ge -4, x \\ne 0, 1$). (2) Kiểm tra giới hạn 1 bên $\\lim_{x \\to x_0^+} y = \\pm\\infty$ để loại bỏ nghiệm kép hoặc nghiệm triệt tiêu với tử số.",
    casioTip: "Bấm máy Casio: Nhập hàm, bấm CALC với $x = 1 + 10^{-6} \\to -10^6$ (vô cực $\\implies$ TCĐ). CALC với $x = 0 + 10^{-6} \\to -0.25$ (hữu hạn $\\implies$ loại ngay)."
  },
  {
    id: "q-so-do-v",
    topic: "Cực trị hàm hợp (Sơ đồ V)",
    category: "Tư duy Định lượng",
    difficulty: "Vận dụng cao",
    prompt: "Cho hàm số $f(x)$ có bảng biến thiên với 2 điểm cực trị tại $x = -1$ và $x = 2$. Hỏi hàm số sau có bao nhiêu điểm cực trị?",
    latexFormula: "g(x) = f(x^2 - 2x)",
    options: [
      { id: "A", label: "A", text: "3 điểm", isLatex: false },
      { id: "B", label: "B", text: "5 điểm", isLatex: false },
      { id: "C", label: "C", text: "4 điểm", isLatex: false },
      { id: "D", label: "D", text: "2 điểm", isLatex: false },
    ],
    correctId: "A",
    trapAnalysis: "Bẫy tiếp xúc đỉnh: Đồ thị hàm lõi $u(x) = x^2 - 2x$ có đỉnh cực tiểu tại $x = 1$ với $u_{\\min} = -1$. Mốc $u = -1$ tiếp xúc đúng đáy chữ V nên không sinh thêm cực trị mới (nghiệm kép). Mốc $u = 2 > -1$ cắt 2 nhánh sơ đồ V tại 2 nghiệm đơn. Kết hợp với 1 đỉnh tại $x = 1$, tổng số cực trị là $1 + 2 = 3$ điểm.",
    methodTip: "Công thức Sơ đồ V chuẩn: Số cực trị của $f(u(x)) = (\\text{Số cực trị của } u) + (\\text{Số nghiệm cắt xuyên của } u(x) = x_i)$. Điểm tiếp xúc đáy không tính!",
    casioTip: "Vẽ phác sơ đồ V chữ V có đáy tại $(1; -1)$, kẻ đường thẳng ngang $y = 2$ thấy cắt 2 điểm, đường $y = -1$ tiếp xúc đáy. Đếm ngay 3 điểm trong 15 giây!"
  }
];

function SafeKatex({ math, block = false }: { math: string; block?: boolean }) {
  try {
    const rawHtml = katex.renderToString(math, {
      displayMode: block,
      throwOnError: false,
    });
    const html = enhanceKatexHtml(rawHtml);
    return <span dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />;
  } catch {
    return <span suppressHydrationWarning>{math}</span>;
  }
}

export function InteractiveHeroTeaser() {
  const [activeTab, setActiveTab] = useState<"demo" | "streak">("demo");
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const currentQ = DEMO_QUESTIONS[currentQIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correctId;

  const handleSelectOption = (optId: string) => {
    setSelectedOption(optId);
    setShowExplanation(true);
  };

  const handleReset = () => {
    setSelectedOption(null);
    setShowExplanation(false);
  };

  const handleNextQuestion = () => {
    setCurrentQIndex((prev) => (prev + 1) % DEMO_QUESTIONS.length);
    handleReset();
  };

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col">
      {/* Top Tab Bar (Clean Apple / Studio Header) */}
      <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("demo")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "demo"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-blue-600 fill-blue-600/20" />
            <span>Thử Thách Trực Tiếp</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("streak")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "streak"
                ? "bg-white text-amber-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
            <span>Chuỗi Học Tập</span>
          </button>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            LIVE DEMO
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        {activeTab === "streak" ? (
          <div className="flex-1 flex flex-col justify-center">
            <StudentActivityStreakCard />
          </div>
        ) : (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            {/* Question Header & Meta */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold border border-blue-200/60">
                    {currentQ.category}
                  </span>
                  <span className="text-slate-500 font-medium font-mono text-[11px]">
                    {currentQ.topic}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <span className="font-mono">
                    Câu {currentQIndex + 1}/{DEMO_QUESTIONS.length}
                  </span>
                  <button
                    onClick={handleNextQuestion}
                    className="p-1 hover:text-blue-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                    title="Đổi câu hỏi khác"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed pt-1">
                <MathText text={currentQ.prompt} />
              </div>

              {/* Formula Display with KaTeX */}
              {currentQ.latexFormula && (
                <div className="py-2.5 px-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center text-slate-900 text-base sm:text-lg overflow-x-auto shadow-2xs">
                  <SafeKatex math={currentQ.latexFormula} block={true} />
                </div>
              )}
            </div>

            {/* 4 Interactive Option Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isOptCorrect = opt.id === currentQ.correctId;

                let btnStyles = "bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50/30";

                if (isAnswered) {
                  if (isSelected && isCorrect) {
                    btnStyles = "bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20";
                  } else if (isSelected && !isCorrect) {
                    btnStyles = "bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-500/20";
                  } else if (isOptCorrect) {
                    btnStyles = "bg-emerald-50/70 border-emerald-300 text-emerald-800";
                  } else {
                    btnStyles = "opacity-50 bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed";
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => !isAnswered && handleSelectOption(opt.id)}
                    disabled={isAnswered}
                    className={`p-3 rounded-xl border text-left font-medium text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer shadow-2xs ${btnStyles}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600 shrink-0">
                        {opt.label}
                      </span>
                      <span>
                        <MathText text={opt.text} />
                      </span>
                    </div>

                    {isAnswered && isSelected && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Trap Analysis Drawer */}
            {showExplanation && (
              <div className={`p-4 rounded-2xl border text-xs space-y-2.5 transition-all duration-300 ${
                isCorrect 
                  ? "bg-emerald-50/70 border-emerald-200 text-emerald-950" 
                  : "bg-amber-50/70 border-amber-200 text-amber-950"
              }`}>
                {/* Status Bar */}
                <div className="flex items-center justify-between font-bold">
                  <div className="flex items-center gap-1.5">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-800 font-black">CHÍNH XÁC (+10 XP)</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-4 h-4 text-amber-600" />
                        <span className="text-amber-800 font-black">BẠN ĐÃ DÍNH BẪY ĐỀ THI</span>
                      </>
                    )}
                  </div>

                  <button
                    onClick={handleReset}
                    className="text-slate-500 hover:text-slate-900 flex items-center gap-1 cursor-pointer font-normal underline decoration-slate-300"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Làm lại</span>
                  </button>
                </div>

                {/* Trap Analysis */}
                <div className="space-y-1.5 text-slate-800 leading-relaxed">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-600" />
                    <span className="text-xs sm:text-sm">Phân Tích Bẫy Khảo Thí:</span>
                  </div>
                  <div className="text-xs sm:text-sm text-slate-850">
                    <MathText text={currentQ.trapAnalysis} />
                  </div>
                </div>

                {/* Casio Tip if available */}
                {currentQ.casioTip && (
                  <div className="p-3 rounded-xl bg-white/95 border border-slate-200/90 flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 shadow-2xs">
                    <Calculator className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">Mẹo Casio siêu tốc: </span>
                      <MathText text={currentQ.casioTip} />
                    </div>
                  </div>
                )}

                {/* Footer action to full exam */}
                <div className="pt-2 flex items-center justify-between border-t border-slate-200/60">
                  <span className="text-[10px] text-slate-500">
                    Muốn luyện thêm các câu hỏi bẫy tương tự?
                  </span>
                  <Link
                    href="/exams"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800"
                  >
                    <span>Vào kho đề 150 câu</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            {/* Bottom Question Switcher */}
            {!showExplanation && (
              <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
                <span className="flex items-center gap-1 text-[11px]">
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  Bấm chọn đáp án để xem giải thích bẫy ngay lập tức
                </span>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer text-xs"
                >
                  <span>Câu tiếp theo</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
