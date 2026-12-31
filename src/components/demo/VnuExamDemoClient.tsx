"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Flag, Check, RotateCcw, ArrowLeft } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import {
  CubicFunctionGraphSvg,
  MathScoreBarChartSvg,
  ProjectilePhysicsSvg,
} from "./VnuDemoFigures";

type Stage = "part1" | "confirm" | "transition" | "elective" | "result";
type SurfaceMode = "vnu" | "ivory";

const CORRECT_ANSWERS: Record<number, string[]> = {
  1: ["B"],
  2: ["25"],
  3: ["3"],
  4: ["7,35", "7.35", "147/20"],
  5: ["C"],
  6: ["C"],
  7: ["B"],
  8: ["B"],
};

const ELECTIVE_COMBOS = [
  "Q01: LÍ - HÓA - SINH (TỰ CHỌN)",
  "Q02: LÍ - HÓA - SỬ (TỰ CHỌN)",
  "Q03: LÍ - HÓA - ĐỊA (TỰ CHỌN)",
  "Q04: LÍ - SINH - SỬ (TỰ CHỌN)",
  "Q05: LÍ - SINH - ĐỊA (TỰ CHỌN)",
  "Q06: HÓA - SINH - SỬ (TỰ CHỌN)",
  "Q07: HÓA - SINH - ĐỊA (TỰ CHỌN)",
];

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VnuExamDemoClient() {
  const [stage, setStage] = useState<Stage>("part1");
  const [surface, setSurface] = useState<SurfaceMode>("vnu");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(75 * 60);
  const [transitionSec, setTransitionSec] = useState<number>(60);
  const [selectedCombo, setSelectedCombo] = useState<string>(ELECTIVE_COMBOS[0]);

  useEffect(() => {
    if (stage !== "part1") return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  useEffect(() => {
    if (stage !== "transition") return;
    setTransitionSec(60);
    const id = setInterval(() => {
      setTransitionSec((prev) => {
        if (prev <= 1) {
          setStage("elective");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  function setAnswer(qNum: number, val: string) {
    setAnswers((prev) => ({ ...prev, [qNum]: val }));
  }

  function toggleFlag(qNum: number) {
    setFlagged((prev) => ({ ...prev, [qNum]: !prev[qNum] }));
  }

  function scrollToQuestion(qNum: number) {
    if (stage !== "part1") return;
    const el = document.getElementById(`vnu-q-${qNum}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const unansweredList = [1, 2, 3, 4, 5, 6, 7, 8].filter(
    (n) => !(answers[n] ?? "").trim()
  );

  const scoreCount = [1, 2, 3, 4, 5, 6, 7, 8].reduce((acc, qNum) => {
    const userVal = (answers[qNum] ?? "").trim().replace(/\s+/g, "").replace(",", ".").toLowerCase();
    const accepted = CORRECT_ANSWERS[qNum].map((x) => x.replace(",", ".").toLowerCase());
    return acc + (accepted.includes(userVal) ? 1 : 0);
  }, 0);

  const bgMain = surface === "vnu" ? "bg-white" : "bg-[#FAF9F5]";
  const bgSidebar = surface === "vnu" ? "bg-[#93C5FD]/55" : "bg-[#F2EFE9]";
  const qBadgeCls =
    surface === "vnu"
      ? "bg-[#15803D] text-white"
      : "bg-[#047857] text-white";
  const clusterBg = surface === "vnu" ? "bg-[#E0E7FF]/75" : "bg-[#F2EFE9]";
  const hasUnitWarning = /[a-zA-ZđĐ]/.test(answers[2] ?? "");

  return (
    <div className={`min-h-screen flex flex-col ${bgMain} text-[#141413] font-sans`}>
      {/* Fixed Slim Top Header (~64px) */}
      <header className="sticky top-0 z-30 bg-[#E5E7EB] border-b border-[#CBD5E1] px-3 sm:px-5 py-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#141413] hover:text-[#047857] pr-2 border-r border-[#94A3B8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Thoát Demo</span>
            </Link>
            <div className="flex items-center gap-1 text-xs font-bold text-[#15803D]">
              <span className="px-1.5 py-0.5 border border-[#15803D] bg-white rounded">HSA</span>
              <span>&gt;&gt;&gt; 1</span>
            </div>
          </div>

          <div className="hidden md:flex flex-col items-center text-center min-w-0">
            <span className="text-[11px] font-semibold tracking-wide text-[#334155] truncate">
              ĐỀ THI THAM KHẢO CHUẨN VNU — BẢN DEMO BỐ CỤC &amp; ĐỒ HỌA (8 CÂU)
            </span>
            <span className="mt-0.5 px-2.5 py-0.5 rounded bg-[#0284C7] text-white text-[11px] font-bold">
              TOÁN HỌC VÀ XỬ LÍ SỐ LIỆU (TƯ DUY ĐỊNH LƯỢNG)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSurface((s) => (s === "vnu" ? "ivory" : "vnu"))}
              className="min-h-[30px] px-2.5 py-1 rounded bg-white border border-[#94A3B8] text-[11px] font-semibold text-[#141413] hover:border-[#047857] cursor-pointer"
              title="So sánh nền Trắng VNU gốc và nền Warm Ivory dịu mắt của HSARoom"
            >
              {surface === "vnu" ? "Nền: Trắng VNU" : "Nền: Warm Ivory"}
            </button>
            <span className="font-mono text-base sm:text-lg font-extrabold text-[#DC2626] tabular-nums">
              {formatTime(secondsLeft)}
            </span>
          </div>
        </div>

        {/* Single-row question quick-jump strip */}
        {stage === "part1" && (
          <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-0.5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
              const done = Boolean((answers[n] ?? "").trim());
              const isFlag = Boolean(flagged[n]);
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => scrollToQuestion(n)}
                  className={`min-w-[28px] h-[22px] rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                    isFlag
                      ? "bg-[#C96442] text-white"
                      : done
                      ? "bg-[#047857] text-white"
                      : "bg-[#6B7280] text-white hover:bg-[#374151]"
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main 2-Region Layout */}
      <div className="flex-1 flex min-w-0">
        {/* Left Continuous Exam Stream */}
        <main className="flex-1 min-w-0 px-4 sm:px-8 py-6">
          {stage === "part1" && (
            <div className="max-w-5xl mx-auto space-y-10 pb-12">
              {/* Câu 1: Single-column MCQ */}
              <section id="vnu-q-1" className="scroll-mt-24 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded shrink-0 mt-0.5 ${qBadgeCls}`}>
                      Câu 1.
                    </span>
                    <MathText text="Đạo hàm của hàm số $y = \sin^2 2x$ là:" />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFlag(1)}
                    className={`shrink-0 p-1 rounded cursor-pointer ${flagged[1] ? "text-[#C96442]" : "text-[#94A3B8] hover:text-[#57534E]"}`}
                    aria-label="Cắm cờ câu 1"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </div>
                <div className="pl-2 sm:pl-16 space-y-1.5">
                  {[
                    { k: "A", t: "$2\\sin 2x$" },
                    { k: "B", t: "$2\\sin 4x$" },
                    { k: "C", t: "$2\\cos 2x$" },
                    { k: "D", t: "$\\sin 4x$" },
                  ].map((o) => (
                    <label key={o.k} className="flex items-center gap-2.5 py-0.5 cursor-pointer text-[15px]">
                      <span className="w-7 text-right font-medium text-[#334155]">({o.k})</span>
                      <input
                        type="radio"
                        name="q1"
                        checked={answers[1] === o.k}
                        onChange={() => setAnswer(1, o.k)}
                        className="accent-[#141413] w-4 h-4 cursor-pointer"
                      />
                      <MathText text={o.t} />
                    </label>
                  ))}
                </div>
              </section>

              {/* Câu 2: Left Prompt (~58%) — Right Projectile Physics SVG (~42%) */}
              <section id="vnu-q-2" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded shrink-0 mt-0.5 ${qBadgeCls}`}>
                        Câu 2.
                      </span>
                      <div className="space-y-1.5">
                        <MathText text="Một viên đạn pháo được bắn từ mặt đất với vận tốc $v_0$ hợp với phương ngang góc $\theta$ ($0^\circ < \theta < 45^\circ$), tầm bắn được mô hình hóa bởi $R(\theta) = \dfrac{v_0^2 \sin(2\theta)}{g}$ (m), với $g \approx 9{,}8\text{ m/s}^2$." />
                        <p>
                          <MathText text="Với $v_0 = 500\text{ m/s}$, tính $\theta$ để viên đạn trúng mục tiêu cách đó $19500\text{ m}$ (*nhập đáp án vào ô trống, làm tròn hàng đơn vị*)." />
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={() => toggleFlag(2)} className={`shrink-0 p-1 cursor-pointer ${flagged[2] ? "text-[#C96442]" : "text-[#94A3B8]"}`} aria-label="Cắm cờ câu 2">
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="pl-2 sm:pl-16 space-y-1">
                    <input
                      type="text"
                      value={answers[2] ?? ""}
                      onChange={(e) => setAnswer(2, e.target.value)}
                      placeholder="Chỉ nhập số"
                      className="h-9 w-56 px-3 rounded bg-[#86EFAC]/75 border border-[#4ADE80] text-sm font-semibold text-[#141413] placeholder:text-[#166534]/60 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                    />
                    {hasUnitWarning && (
                      <p className="text-xs font-medium text-[#9A4326]">
                        Lưu ý VNU: không nhập đơn vị vào ô trả lời (chỉ nhập số nguyên/thập phân/phân số tối giản).
                      </p>
                    )}
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <ProjectilePhysicsSvg />
                </div>
              </section>

              {/* Câu 3: Left Prompt (~58%) — Right Cubic Graph SVG (~42%) */}
              <section id="vnu-q-3" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded shrink-0 mt-0.5 ${qBadgeCls}`}>
                        Câu 3.
                      </span>
                      <div className="space-y-1">
                        <MathText text="Cho hàm số bậc ba $f(x)$ có đồ thị như hình vẽ." />
                        <p>
                          <MathText text="Hỏi có bao nhiêu giá trị nguyên của tham số $m$ để phương trình $f[f(x)] = m$ có đúng 4 nghiệm phân biệt thuộc đoạn $[-1;\\ 2]$ (*nhập đáp án vào ô trống*)?" />
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={() => toggleFlag(3)} className={`shrink-0 p-1 cursor-pointer ${flagged[3] ? "text-[#C96442]" : "text-[#94A3B8]"}`} aria-label="Cắm cờ câu 3">
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="pl-2 sm:pl-16">
                    <input
                      type="text"
                      value={answers[3] ?? ""}
                      onChange={(e) => setAnswer(3, e.target.value)}
                      placeholder="Chỉ nhập số"
                      className="h-9 w-56 px-3 rounded bg-[#86EFAC]/75 border border-[#4ADE80] text-sm font-semibold text-[#141413] placeholder:text-[#166534]/60 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                    />
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <CubicFunctionGraphSvg />
                </div>
              </section>

              {/* Câu 4: Left Prompt — Right Bar Chart with direct data labels */}
              <section id="vnu-q-4" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded shrink-0 mt-0.5 ${qBadgeCls}`}>
                        Câu 4.
                      </span>
                      <div className="space-y-1">
                        <p>Cho biểu đồ kết quả kiểm tra môn Toán của một lớp học:</p>
                        <p>
                          Số trung bình của mẫu số liệu ở biểu đồ là (<em>nhập đáp án vào ô trống</em>):
                        </p>
                      </div>
                    </div>
                    <button type="button" onClick={() => toggleFlag(4)} className={`shrink-0 p-1 cursor-pointer ${flagged[4] ? "text-[#C96442]" : "text-[#94A3B8]"}`} aria-label="Cắm cờ câu 4">
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="pl-2 sm:pl-16">
                    <input
                      type="text"
                      value={answers[4] ?? ""}
                      onChange={(e) => setAnswer(4, e.target.value)}
                      placeholder="Chỉ nhập số"
                      className="h-9 w-56 px-3 rounded bg-[#86EFAC]/75 border border-[#4ADE80] text-sm font-semibold text-[#141413] placeholder:text-[#166534]/60 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                    />
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <MathScoreBarChartSvg />
                </div>
              </section>

              {/* Câu 5: Minimalist 1px centered table + vertical MCQ */}
              <section id="vnu-q-5" className="scroll-mt-24 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 text-[15px] leading-relaxed">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded shrink-0 mt-0.5 ${qBadgeCls}`}>
                      Câu 5.
                    </span>
                    <p>Để đánh giá mức độ ổn định của một loại pin điện, người ta thống kê thời gian sử dụng liên tục khi sạc đầy theo bảng sau:</p>
                  </div>
                  <button type="button" onClick={() => toggleFlag(5)} className={`shrink-0 p-1 cursor-pointer ${flagged[5] ? "text-[#C96442]" : "text-[#94A3B8]"}`} aria-label="Cắm cờ câu 5">
                    <Flag className="w-4 h-4" />
                  </button>
                </div>

                <div className="overflow-x-auto flex justify-center py-1">
                  <table className="bg-white border-collapse text-sm">
                    <tbody>
                      <tr>
                        <th className="border border-[#141413] px-3 py-1.5 font-medium text-left">Thời gian sử dụng (giờ)</th>
                        {["[5,0 ; 5,5)", "[5,5 ; 6,0)", "[6,0 ; 6,5)", "[6,5 ; 7,0)", "[7,0 ; 7,5)", "[7,5 ; 8,0)"].map((h) => (
                          <td key={h} className="border border-[#141413] px-3 py-1.5 text-center whitespace-nowrap">{h}</td>
                        ))}
                      </tr>
                      <tr>
                        <th className="border border-[#141413] px-3 py-1.5 font-medium text-left">Số pin</th>
                        {[4, 6, 11, 14, 8, 7].map((c, idx) => (
                          <td key={idx} className="border border-[#141413] px-3 py-1.5 text-left tabular-nums">{c}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="pl-2 sm:pl-16 text-[15px]">
                  Hãy cho biết độ lệch chuẩn của mẫu số liệu <strong>gần nhất</strong> với giá trị nào sau đây?
                </p>
                <div className="pl-2 sm:pl-16 space-y-1.5">
                  {[
                    { k: "A", t: "0,518" },
                    { k: "B", t: "0,529" },
                    { k: "C", t: "0,720" },
                    { k: "D", t: "1,120" },
                  ].map((o) => (
                    <label key={o.k} className="flex items-center gap-2.5 py-0.5 cursor-pointer text-[15px]">
                      <span className="w-7 text-right font-medium text-[#334155]">({o.k})</span>
                      <input type="radio" name="q5" checked={answers[5] === o.k} onChange={() => setAnswer(5, o.k)} className="accent-[#141413] w-4 h-4 cursor-pointer" />
                      <span>{o.t}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* Câu 6–8: 2-Column Cluster */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className={`lg:col-span-6 p-4 sm:p-5 rounded ${clusterBg} space-y-2 text-[14.5px] leading-relaxed`}>
                  <div className="font-bold text-[#141413]">Câu 6 – 8:</div>
                  <p className="font-bold italic text-[#141413]">
                    Dựa vào thông tin cung cấp dưới đây để trả lời 3 câu hỏi sau.
                  </p>
                  <p>
                    <MathText text="Vào ngày 31 tháng 12 hàng năm người ta thống kê số lượng chuột túi xám trên một hòn đảo. Năm 2018 có $400$ con, năm 2022 có $600$ con. Giả sử số lượng chuột túi xám xác định xấp xỉ theo hàm số mũ $P = P_0 e^{kt}$, trong đó $k$ là hằng số, $P_0$ là số lượng năm 2018 ($t = 0$), $t$ tính theo đơn vị năm." />
                  </p>
                </div>

                <div className="lg:col-span-6 space-y-6">
                  {[
                    { num: 6, prompt: "Số chuột túi xám trên đảo năm 2025 là:", opts: [["A", "735."], ["B", "800."], ["C", "813."], ["D", "900."]] },
                    { num: 7, prompt: "Vào năm nào số chuột túi xám ở trên đảo gấp đôi so với năm 2022?", opts: [["A", "2028"], ["B", "2029"], ["C", "2034"], ["D", "2033"]] },
                    { num: 8, prompt: "Ngoài ra còn có loài chuột túi đỏ, năm 2018 có 1200 con và giảm 5% mỗi năm. Vào năm nào số chuột túi xám gấp đôi số chuột túi đỏ?", opts: [["A", "2028"], ["B", "2030"], ["C", "2031"], ["D", "2032"]] },
                  ].map((q) => (
                    <div key={q.num} id={`vnu-q-${q.num}`} className="scroll-mt-24 space-y-2">
                      <div className="flex items-start justify-between gap-2 text-[14.5px] leading-snug">
                        <div className="flex items-start gap-2">
                          <span className={`px-2 py-0.5 text-xs font-bold rounded shrink-0 ${qBadgeCls}`}>
                            Câu {q.num}.
                          </span>
                          <span>{q.prompt}</span>
                        </div>
                        <button type="button" onClick={() => toggleFlag(q.num)} className={`shrink-0 p-0.5 cursor-pointer ${flagged[q.num] ? "text-[#C96442]" : "text-[#94A3B8]"}`} aria-label={`Cắm cờ câu ${q.num}`}>
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="pl-2 space-y-1">
                        {q.opts.map(([k, t]) => (
                          <label key={k} className="flex items-center gap-2 cursor-pointer text-[14.5px]">
                            <span className="w-7 text-right font-medium text-[#334155]">({k})</span>
                            <input type="radio" name={`q${q.num}`} checked={answers[q.num] === k} onChange={() => setAnswer(q.num, k)} className="accent-[#141413] w-4 h-4 cursor-pointer" />
                            <span>{t}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Bottom Red End Button */}
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setStage("confirm")}
                  className="px-6 py-2.5 rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-extrabold tracking-wide cursor-pointer"
                >
                  KẾT THÚC
                </button>
              </div>
            </div>
          )}

          {/* Stage 2: Confirmation */}
          {stage === "confirm" && (
            <div className="min-h-[65vh] flex flex-col items-center justify-center text-center space-y-4">
              {unansweredList.length > 0 && (
                <p className="text-sm font-bold text-[#DC2626]">
                  Bạn chưa làm câu: {unansweredList.join(", ")}
                </p>
              )}
              <p className="text-sm text-[#141413]">
                Khi đã kết thúc phần thi, bạn sẽ không quay lại phần thi được nữa.<br />
                Bạn chắc chắn <strong>KẾT THÚC</strong> phần thi này?
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setStage("transition")} className="px-5 py-1.5 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer">
                  Có
                </button>
                <button type="button" onClick={() => setStage("part1")} className="px-5 py-1.5 rounded bg-[#64748B] hover:bg-[#475569] text-white text-sm font-semibold cursor-pointer">
                  Không
                </button>
              </div>
            </div>
          )}

          {/* Stage 3: 60s Transition Screen */}
          {stage === "transition" && (
            <div className="min-h-[65vh] flex flex-col items-center justify-center text-center space-y-4">
              <div className="text-base font-extrabold text-[#15803D] uppercase tracking-wide">
                PHẦN 3: KHOA HỌC / TỰ CHỌN
              </div>
              <p className="text-xs text-[#57534E]">
                Thời gian hoàn thành phần tự chọn: 60 phút · Tổng điểm: 50 điểm
              </p>
              <div className="flex items-center gap-1 py-2" aria-hidden="true">
                {[
                  { ch: "H", bg: "#6B7280" },
                  { ch: "S", bg: "#15803D" },
                  { ch: "A", bg: "#DC2626" },
                ].map((h) => (
                  <div
                    key={h.ch}
                    className="w-16 h-16 flex items-center justify-center text-white font-serif text-3xl font-bold"
                    style={{ backgroundColor: h.bg, clipPath: "polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)" }}
                  >
                    {h.ch}
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#57534E]">
                Tự động chuyển sang bước chọn tổ hợp sau:
              </p>
              <div className="font-mono text-2xl font-extrabold text-[#DC2626]">{transitionSec}</div>
              <button type="button" onClick={() => setStage("elective")} className="px-6 py-2 rounded bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold cursor-pointer">
                CHỌN TỔ HỢP PHẦN 3
              </button>
            </div>
          )}

          {/* Stage 4: Elective Combo Picker */}
          {stage === "elective" && (
            <div className="max-w-3xl mx-auto py-8 space-y-4 text-center">
              <p className="text-xs text-[#141413]">
                Kích chọn một trong các tổ hợp tự chọn sau đây
              </p>
              <div className="space-y-1.5">
                {ELECTIVE_COMBOS.map((combo) => {
                  const active = selectedCombo === combo;
                  return (
                    <button
                      key={combo}
                      type="button"
                      onClick={() => setSelectedCombo(combo)}
                      className={`w-full py-3.5 px-4 text-sm font-bold flex items-center justify-center gap-2 border cursor-pointer transition-colors ${
                        active
                          ? "bg-[#FED7AA]/75 border-[#FDBA74] text-[#15803D]"
                          : "bg-[#E0F2FE]/65 border-[#BAE6FD] text-[#0F766E] hover:bg-[#E0F2FE]"
                      }`}
                    >
                      {active && <Check className="w-4 h-4" />}
                      <span>{combo}</span>
                    </button>
                  );
                })}
              </div>
              <div className="pt-4">
                <button type="button" onClick={() => setStage("result")} className="px-6 py-2.5 rounded bg-[#047857] hover:bg-[#065F46] text-white text-sm font-bold cursor-pointer">
                  Hoàn thành &amp; Xem bảng điểm
                </button>
              </div>
            </div>
          )}

          {/* Stage 5: Final VNU 4-column Result Table */}
          {stage === "result" && (
            <div className="max-w-2xl mx-auto py-12 text-center space-y-5">
              <h1 className="text-sm font-bold uppercase tracking-wide text-[#141413]">
                KẾT QUẢ HOÀN THÀNH BÀI THI (DEMO)
              </h1>
              <div className="text-xs text-[#57534E]">
                Tổ hợp đã chọn: <strong>{selectedCombo}</strong>
              </div>
              <table className="w-full border-collapse text-xs sm:text-sm bg-white">
                <thead>
                  <tr className="bg-[#F8FAFC]">
                    <th className="border border-[#141413] px-3 py-2">Phần thi</th>
                    <th className="border border-[#141413] px-3 py-2">Số câu</th>
                    <th className="border border-[#141413] px-3 py-2">Điểm gốc</th>
                    <th className="border border-[#141413] px-3 py-2">% đạt</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#141413] px-3 py-2 text-left">TOÁN HỌC VÀ XỬ LÍ SỐ LIỆU (DEMO)</td>
                    <td className="border border-[#141413] px-3 py-2">8</td>
                    <td className="border border-[#141413] px-3 py-2 font-bold">{scoreCount}/8</td>
                    <td className="border border-[#141413] px-3 py-2">{Math.round((scoreCount / 8) * 100)}%</td>
                  </tr>
                  <tr className="font-bold bg-[#F8FAFC]">
                    <td className="border border-[#141413] px-3 py-2 text-left">Tổng</td>
                    <td className="border border-[#141413] px-3 py-2">8</td>
                    <td className="border border-[#141413] px-3 py-2">{scoreCount}/8</td>
                    <td className="border border-[#141413] px-3 py-2">{Math.round((scoreCount / 8) * 100)}%</td>
                  </tr>
                </tbody>
              </table>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setFlagged({});
                  setSecondsLeft(75 * 60);
                  setStage("part1");
                }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded bg-[#047857] hover:bg-[#065F46] text-white text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại bản Demo</span>
              </button>
            </div>
          )}
        </main>

        {/* Right Sticky Sidebar: Trả lời của bạn */}
        <aside className={`hidden lg:flex w-28 shrink-0 flex-col border-l border-[#93C5FD]/60 ${bgSidebar} p-2.5 sticky top-[88px] h-[calc(100vh-88px)] overflow-y-auto`}>
          <div className="text-[11px] font-semibold text-[#1E3A8A] leading-tight border-b border-[#93C5FD] pb-1.5 mb-2">
            Trả lời<br />của bạn
          </div>
          <div className="space-y-1 text-xs font-mono">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
              const val = (answers[n] ?? "").trim();
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => scrollToQuestion(n)}
                  className="w-full text-left flex items-center gap-1 hover:underline cursor-pointer text-[#1E40AF]"
                >
                  <span>{n}.</span>
                  <span className={`truncate ${val ? "font-bold text-[#047857]" : "text-[#DC2626]"}`}>
                    {val || "-"}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
