"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ArrowRight, 
  Lightbulb, 
  ShieldAlert, 
  ChevronRight,
  Calculator,
  Layers,
  Sparkles
} from "lucide-react";
import katex from "katex";
import { MathText } from "@/components/ui/MathText";

export interface DemoQuestion {
  id: string;
  topic: string;
  category: "Tư duy Định lượng" | "Tiếng Anh" | "Tư duy Định tính";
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
  vDiagramTitle?: string;
  vDiagramSteps?: {
    step: string;
    detail: string;
    formula?: string;
  }[];
  trapAnalysis: string;
  methodTip: string;
  casioTip?: string;
}

export const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: "q-cuc-tri-u",
    topic: "Cực trị hàm hợp (Sơ đồ V)",
    category: "Tư duy Định lượng",
    difficulty: "Vận dụng cao",
    prompt: "Cho hàm số $f(x)$ có bảng biến thiên với 2 điểm cực trị tại $x = -1$ và $x = 2$. Hỏi hàm số sau có bao nhiêu điểm cực trị?",
    latexFormula: "g(x) = f(x^2 - 2x)",
    options: [
      { id: "A", label: "A", text: "3 điểm" },
      { id: "B", label: "B", text: "5 điểm" },
      { id: "C", label: "C", text: "4 điểm" },
      { id: "D", label: "D", text: "2 điểm" },
    ],
    correctId: "A",
    vDiagramTitle: "Quy trình giải bằng Sơ đồ V (3 bước · 15 giây)",
    vDiagramSteps: [
      {
        step: "Bước 1: Khảo sát hàm lõi u(x)",
        detail: "Hàm lõi $u = x^2 - 2x$ có đỉnh cực tiểu tại $x = 1$, giá trị đáy $u_{\\min} = -1$. Vẽ hình chữ V đáy tại $(-1)$.",
        formula: "u'(x) = 2x - 2 = 0 \\implies x = 1, u(1) = -1"
      },
      {
        step: "Bước 2: Kẻ các mốc cực trị gốc t_i",
        detail: "Mốc $t_1 = -1$: Nằm đúng đáy chữ V (tiếp xúc nghiệm kép) $\\implies$ KHÔNG sinh thêm cực trị. Mốc $t_2 = 2 > -1$: Cắt xuyên qua 2 nhánh chữ V $\\implies$ sinh 2 cực trị mới.",
        formula: "t_1 = -1 \\text{ (tiếp xúc đáy)}, \\quad t_2 = 2 \\text{ (cắt 2 nhánh)}"
      },
      {
        step: "Bước 3: Tổng kết số cực trị",
        detail: "Số cực trị $N = (\\text{Cực trị của } u) + (\\text{Số điểm cắt xuyên}) = 1 + 2 = 3$ điểm.",
        formula: "N = 1 + 2 = 3 \\text{ điểm cực trị}"
      }
    ],
    trapAnalysis: "Bẫy tiếp xúc đáy: Nhiều học sinh đếm cả nghiệm tiếp xúc $t = -1$ tại đáy chữ V dẫn đến chọn nhầm 5 hoặc 4 cực trị. Tại điểm tiếp xúc, đạo hàm không đổi dấu nên không thể tạo cực trị!",
    methodTip: "Công thức tổng quát Sơ đồ V: Số cực trị của $f(u(x)) = (\\text{Cực trị của } u) + (\\text{Số giao điểm cắt xuyên của } u(x) = t_i)$. Điểm tiếp xúc đáy bị triệt tiêu hoàn toàn.",
    casioTip: "Vẽ nhanh chữ V ra giấy nháp: Đáy tại -1, kẻ đường ngang y = 2 thấy cắt 2 điểm, cộng 1 điểm đáy là 3 điểm ngay tức khắc."
  },
  {
    id: "q-tiem-can",
    topic: "Hàm số & Giới hạn",
    category: "Tư duy Định lượng",
    difficulty: "Vận dụng",
    prompt: "Tìm số đường tiệm cận đứng của đồ thị hàm số:",
    latexFormula: "y = \\dfrac{\\sqrt{x+4}-2}{x^2-x}",
    options: [
      { id: "A", label: "A", text: "0 đường" },
      { id: "B", label: "B", text: "1 đường" },
      { id: "C", label: "C", text: "2 đường" },
      { id: "D", label: "D", text: "3 đường" },
    ],
    correctId: "B",
    vDiagramTitle: "Quy trình giải phẫu Tiệm cận đứng (2 bước chuẩn)",
    vDiagramSteps: [
      {
        step: "Bước 1: Điều kiện xác định & Nghiệm mẫu",
        detail: "Điều kiện xác định: $x \\ge -4$. Mẫu số $x^2 - x = 0 \\implies x = 0$ hoặc $x = 1$ (cả hai đều thỏa $x \\ge -4$).",
        formula: "x \\in [-4; +\\infty) \\setminus \\{0; 1\\}"
      },
      {
        step: "Bước 2: Khử dạng vô định 0/0 tại x = 0",
        detail: "Tại $x = 0$, tử số bằng $0$. Nhân lượng liên hợp tử: $\\lim_{x \\to 0} \\frac{x}{x(x-1)(\\sqrt{x+4}+2)} = -\\frac{1}{4} \\ne \\pm\\infty$. Điểm $x = 0$ gián đoạn bỏ được, KHÔNG là TCĐ. Chỉ có $x = 1$ là TCĐ duy nhất.",
        formula: "\\lim_{x \\to 1^+} y = +\\infty \\implies x = 1 \\text{ là TCĐ}"
      }
    ],
    trapAnalysis: "Bẫy triệt tiêu nghiệm: Mẫu số có 2 nghiệm $x = 0$ và $x = 1$. Học sinh làm ẩu thường kết luận ngay 2 TCĐ mà quên kiểm tra nghiệm $x = 0$ làm triệt tiêu tử số.",
    methodTip: "Quy tắc cốt lõi: $x = x_0$ chỉ là TCĐ khi và chỉ khi ít nhất 1 trong các giới hạn 1 bên $\\lim_{x \\to x_0^{\\pm}} y = \\pm\\infty$. Nếu ra hằng số hữu hạn, loại ngay lập tức.",
    casioTip: "Dùng phím CALC: Nhập hàm, CALC với $x = 1 + 10^{-6} \\to 10^6$ (vô cực $\\implies$ nhận). CALC với $x = 0 + 10^{-6} \\to -0.25$ (hằng số $\\implies$ loại)."
  },
  {
    id: "q-eng-collocation",
    topic: "Collocation & Lexical Resource",
    category: "Tiếng Anh",
    difficulty: "Thông hiểu",
    prompt: "Choose the correct option to complete the sentence:\n\"Sustainable living is essential for ensuring a healthier planet for children today and for future ________.\"",
    options: [
      { id: "A", label: "A", text: "ancestries" },
      { id: "B", label: "B", text: "lineages" },
      { id: "C", label: "C", text: "offsprings" },
      { id: "D", label: "D", text: "generations" },
    ],
    correctId: "D",
    vDiagramTitle: "Phân tích ngữ nghĩa & Cụm cố định (Collocation)",
    vDiagramSteps: [
      {
        step: "Bước 1: Nhận diện cấu trúc thành ngữ cố định",
        detail: "Cụm danh từ cố định trong văn cảnh phát triển bền vững là \"future generations\" (các thế hệ tương lai).",
        formula: "\\text{future} + \\text{generations}"
      },
      {
        step: "Bước 2: Phân biệt từ đồng nghĩa gây nhiễu",
        detail: "- ancestries: tổ tiên, dòng họ (hướng về quá khứ)\n- lineages: dòng dõi huyết thống\n- offspring: con cái (offspring là danh từ số nhiều bất quy tắc, không thêm 's')",
      }
    ],
    trapAnalysis: "Bẫy ngữ pháp và chiều thời gian: 'ancestries' hướng về quá khứ nên mâu thuẫn với 'future'. Từ 'offspring' không có đuôi 's' dạng số nhiều.",
    methodTip: "Trong đề thi HSA Tiếng Anh, các câu hỏi từ vựng thường kiểm tra Collocation phổ biến trong chủ đề Môi trường / Xã hội. Hãy nhớ cụm cố định 'future generations'.",
    casioTip: undefined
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
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<"vdiagram" | "trap" | "casio">("vdiagram");

  const currentQ = DEMO_QUESTIONS[currentQIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correctId;

  const handleSelectOption = (optId: string) => {
    setSelectedOption(optId);
  };

  const handleReset = () => {
    setSelectedOption(null);
  };

  const handleSwitchQuestion = (idx: number) => {
    setCurrentQIndex(idx);
    setSelectedOption(null);
    setActiveAnalysisTab("vdiagram");
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all overflow-hidden flex flex-col">
      {/* Top Header: Question Selector Tabs */}
      <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200/90 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {DEMO_QUESTIONS.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => handleSwitchQuestion(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                currentQIndex === idx
                  ? "bg-white text-slate-900 border border-slate-200 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span>{idx === 0 ? "1. Sơ đồ V" : idx === 1 ? "2. Tiệm cận" : "3. Tiếng Anh"}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium text-[11px] border border-blue-100">
            {currentQ.category}
          </span>
          <span className="text-slate-400 font-mono text-[11px]">
            {currentQ.difficulty}
          </span>
          {isAnswered && (
            <button
              onClick={handleReset}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
              title="Làm lại câu này"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Question Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col space-y-4">
        {/* Question Topic & Prompt */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {currentQ.topic}
          </div>
          <div className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed">
            <MathText text={currentQ.prompt} />
          </div>

          {/* Formula Display if any */}
          {currentQ.latexFormula && (
            <div className="my-2 p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-center text-slate-900 text-base sm:text-lg overflow-x-auto">
              <SafeKatex math={currentQ.latexFormula} block={true} />
            </div>
          )}
        </div>

        {/* 4 Interactive Option Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {currentQ.options.map((opt) => {
            const isSelected = selectedOption === opt.id;
            const isOptCorrect = opt.id === currentQ.correctId;

            let btnStyles = "bg-white border-slate-200 text-slate-800 hover:border-blue-500 hover:bg-blue-50/30";

            if (isAnswered) {
              if (isSelected && isCorrect) {
                btnStyles = "bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-500";
              } else if (isSelected && !isCorrect) {
                btnStyles = "bg-rose-50 border-rose-500 text-rose-900 ring-1 ring-rose-500";
              } else if (isOptCorrect) {
                btnStyles = "bg-emerald-50/70 border-emerald-400 text-emerald-900 font-bold";
              } else {
                btnStyles = "opacity-40 bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed";
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => !isAnswered && handleSelectOption(opt.id)}
                disabled={isAnswered}
                className={`p-3 rounded-xl border text-left font-medium text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer ${btnStyles}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-xs shrink-0 ${
                    isSelected && isCorrect
                      ? "bg-emerald-600 text-white"
                      : isSelected && !isCorrect
                      ? "bg-rose-600 text-white"
                      : isAnswered && isOptCorrect
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}>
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

        {/* Action Prompt when not answered yet */}
        {!isAnswered && (
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-500 flex items-center justify-between">
            <span>💡 Nhấp chọn một phương án ở trên để kích hoạt chế độ mổ xẻ bẫy đề</span>
            <span className="text-[11px] font-mono text-slate-400">Tương tác thực tế</span>
          </div>
        )}

        {/* Autopsy / Solution Breakdown when answered */}
        {isAnswered && (
          <div className="mt-2 pt-3 border-t border-slate-200 space-y-3 animate-in fade-in duration-200">
            {/* Status bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Chính xác! Đáp án đúng là {currentQ.correctId}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    Chưa đúng. Đáp án chuẩn là {currentQ.correctId}
                  </span>
                )}
              </div>

              {/* Analysis Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
                {currentQ.vDiagramSteps && (
                  <button
                    type="button"
                    onClick={() => setActiveAnalysisTab("vdiagram")}
                    className={`px-2.5 py-1 rounded-md font-semibold text-[11px] transition-all cursor-pointer ${
                      activeAnalysisTab === "vdiagram"
                        ? "bg-white text-slate-900 shadow-2xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Sơ đồ V & Lời giải
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveAnalysisTab("trap")}
                  className={`px-2.5 py-1 rounded-md font-semibold text-[11px] transition-all cursor-pointer ${
                    activeAnalysisTab === "trap"
                      ? "bg-white text-slate-900 shadow-2xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Phân tích bẫy đề
                </button>
                {currentQ.casioTip && (
                  <button
                    type="button"
                    onClick={() => setActiveAnalysisTab("casio")}
                    className={`px-2.5 py-1 rounded-md font-semibold text-[11px] transition-all cursor-pointer ${
                      activeAnalysisTab === "casio"
                        ? "bg-white text-slate-900 shadow-2xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Bấm máy Casio
                  </button>
                )}
              </div>
            </div>

            {/* Analysis Content Tab 1: Sơ đồ V / Quy trình */}
            {activeAnalysisTab === "vdiagram" && currentQ.vDiagramSteps && (
              <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 space-y-2.5">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>{currentQ.vDiagramTitle || "Các bước tư duy chuẩn"}</span>
                </div>
                <div className="space-y-2 text-xs">
                  {currentQ.vDiagramSteps.map((st, i) => (
                    <div key={i} className="bg-white p-2.5 rounded-lg border border-slate-200/80 space-y-1">
                      <div className="font-bold text-slate-800">{st.step}</div>
                      <div className="text-slate-600 leading-relaxed">
                        <MathText text={st.detail} />
                      </div>
                      {st.formula && (
                        <div className="pt-1 text-slate-800 font-mono text-[11px]">
                          <SafeKatex math={st.formula} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Analysis Content Tab 2: Phân tích bẫy đề */}
            {activeAnalysisTab === "trap" && (
              <div className="p-3.5 bg-amber-50/50 rounded-xl border border-amber-200/70 space-y-2">
                <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  <span>Cảnh báo điểm bẫy thường gặp</span>
                </div>
                <div className="text-xs text-amber-950/90 leading-relaxed">
                  <MathText text={currentQ.trapAnalysis} />
                </div>
                <div className="pt-1 text-[11px] text-slate-600 border-t border-amber-200/50">
                  <span className="font-bold text-slate-700">Nguyên tắc: </span>
                  <MathText text={currentQ.methodTip} />
                </div>
              </div>
            )}

            {/* Analysis Content Tab 3: Bấm máy Casio */}
            {activeAnalysisTab === "casio" && currentQ.casioTip && (
              <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-200/70 space-y-2">
                <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kỹ thuật máy tính cầm tay (Casio / Vinacal)</span>
                </div>
                <div className="text-xs text-blue-950 leading-relaxed font-mono">
                  <MathText text={currentQ.casioTip} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Hơn 10.200 câu hỏi trong ngân hàng đều có lời giải bóc tách tương tự
        </span>
        <button
          onClick={() => handleSwitchQuestion((currentQIndex + 1) % DEMO_QUESTIONS.length)}
          className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
        >
          <span>Câu tiếp theo</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
