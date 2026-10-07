"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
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
    id: "q-cuc-tri-u",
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
    return <span dangerouslySetInnerHTML={{ __html: rawHtml }} suppressHydrationWarning />;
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
    <div className="relative w-full group">
      {/* Ambient Blue Glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#5fbfff]/20 to-[#3b82f6]/20 blur-2xl opacity-75 group-hover:opacity-100 transition duration-500 rounded-[28px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative w-full bg-[#F8FAFF]/95 backdrop-blur-xl rounded-[24px] border border-[#EAEDF4] shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] overflow-hidden flex flex-col transition-all hover:border-[#DBE7F8]">
        {/* Top Tab Bar (Clean 9study Capsule Style) */}
        <div className="px-4 py-3 bg-white/70 border-b border-[#EAEDF4] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#EEF8FF] text-xs font-bold border border-[#DBE7F8]">
            <button
              type="button"
              onClick={() => setActiveTab("demo")}
              className={`px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "demo"
                  ? "bg-white text-[#005fff] shadow-2xs font-bold"
                  : "text-[#526180] hover:text-[#0F1730]"
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-[#005fff]" />
              <span>Thử Thách Trực Tiếp</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("streak")}
              className={`px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === "streak"
                  ? "bg-white text-amber-700 shadow-2xs font-bold"
                  : "text-[#526180] hover:text-[#0F1730]"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>Chuỗi Học Tập</span>
            </button>
          </div>

          {/* Status Indicator */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[#EEF8FF] text-[#005fff] border border-[#DBE7F8]">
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
                    <span className="px-3 py-0.5 rounded-full bg-[#EEF8FF] text-[#005fff] font-bold border border-[#DBE7F8]">
                      {currentQ.category}
                    </span>
                    <span className="text-[#526180] font-medium text-[11px]">
                      {currentQ.topic}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-[#526180]">
                    <span className="font-semibold">
                      Câu {currentQIndex + 1}/{DEMO_QUESTIONS.length}
                    </span>
                    <button
                      onClick={handleNextQuestion}
                      className="p-1 hover:text-[#005fff] hover:bg-white rounded-md transition-colors cursor-pointer"
                      title="Đổi câu hỏi khác"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Question Text */}
                <div className="text-[#0F1730] font-bold text-sm sm:text-base leading-relaxed pt-1 tracking-[-0.02em]">
                  <MathText text={currentQ.prompt} />
                </div>

                {/* Formula Display with KaTeX Container 9study standard */}
                {currentQ.latexFormula && (
                  <div className="my-2">
                    <div className="katex-block-wrapper overflow-x-auto overflow-y-hidden bg-white border border-[#EAEDF4] rounded-[16px] px-5 py-4 text-center text-[#0F1730] text-base sm:text-lg shadow-2xs">
                      <SafeKatex math={currentQ.latexFormula} block={true} />
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Interactive Option Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {currentQ.options.map((opt) => {
                  const isSelected = selectedOption === opt.id;
                  const isOptCorrect = opt.id === currentQ.correctId;

                  let btnStyles = "bg-white border-[#EAEDF4] text-[#0F1730] hover:border-[#005fff] hover:bg-[#EEF8FF]/40";

                  if (isAnswered) {
                    if (isSelected && isCorrect) {
                      btnStyles = "bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20";
                    } else if (isSelected && !isCorrect) {
                      btnStyles = "bg-rose-50 border-rose-500 text-rose-950 ring-2 ring-rose-500/20";
                    } else if (isOptCorrect) {
                      btnStyles = "bg-emerald-50/70 border-emerald-300 text-emerald-900";
                    } else {
                      btnStyles = "opacity-50 bg-[#F8FAFF] border-[#EAEDF4] text-[#526180] cursor-not-allowed";
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => !isAnswered && handleSelectOption(opt.id)}
                      disabled={isAnswered}
                      className={`p-3 rounded-2xl border text-left font-semibold text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer shadow-2xs ${btnStyles}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-[#EEF8FF] flex items-center justify-center font-bold text-xs text-[#005fff] shrink-0 border border-[#DBE7F8]">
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
                <div className={`p-4 rounded-[18px] border text-xs space-y-2.5 transition-all duration-300 ${
                  isCorrect 
                    ? "bg-emerald-50/80 border-emerald-200 text-emerald-950" 
                    : "bg-amber-50/80 border-amber-200 text-amber-950"
                }`}>
                  {/* Status Bar */}
                  <div className="flex items-center justify-between font-bold">
                    <div className="flex items-center gap-1.5">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-800 font-bold">CHÍNH XÁC (+10 XP)</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4 text-amber-600" />
                          <span className="text-amber-800 font-bold">BẠN ĐÃ DÍNH BẪY ĐỀ THI</span>
                        </>
                      )}
                    </div>

                    <button
                      onClick={handleReset}
                      className="text-[#526180] hover:text-[#0F1730] flex items-center gap-1 cursor-pointer font-medium underline decoration-slate-300"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Làm lại</span>
                    </button>
                  </div>

                  {/* Trap Analysis */}
                  <div className="space-y-1.5 text-[#0F1730] leading-relaxed">
                    <div className="font-bold flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-600" />
                      <span className="text-xs sm:text-sm">Phân Tích Bẫy Khảo Thí:</span>
                    </div>
                    <div className="text-xs sm:text-sm text-[#405F7F]">
                      <MathText text={currentQ.trapAnalysis} />
                    </div>
                  </div>

                  {/* Casio Tip if available */}
                  {currentQ.casioTip && (
                    <div className="p-3 rounded-xl bg-white border border-[#EAEDF4] flex items-start gap-2.5 text-xs sm:text-sm text-[#0F1730] shadow-2xs">
                      <Calculator className="w-4 h-4 text-[#005fff] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-[#0F1730]">Mẹo Casio siêu tốc: </span>
                        <MathText text={currentQ.casioTip} />
                      </div>
                    </div>
                  )}

                  {/* Footer action to full exam */}
                  <div className="pt-2 flex items-center justify-between border-t border-[#EAEDF4]/60">
                    <span className="text-[10px] text-[#526180]">
                      Muốn luyện thêm các câu hỏi bẫy tương tự?
                    </span>
                    <Link
                      href="/exams"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#005fff] hover:text-blue-700"
                    >
                      <span>Vào kho đề 150 câu</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Bottom Question Switcher */}
              {!showExplanation && (
                <div className="pt-2 flex items-center justify-between text-xs text-[#526180] border-t border-[#EAEDF4]/60">
                  <span className="flex items-center gap-1 text-[11px]">
                    <HelpCircle className="w-3.5 h-3.5 text-[#526180]" />
                    Bấm chọn đáp án để xem giải thích bẫy ngay lập tức
                  </span>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="font-bold text-[#005fff] hover:text-blue-700 flex items-center gap-1 cursor-pointer text-xs"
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
    </div>
  );
}
