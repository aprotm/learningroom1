"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Layers,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Code2,
  Play,
  RotateCcw,
  Copy,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileCheck2,
  Loader2,
  GraduationCap,
  ArrowLeft,
} from "lucide-react";

interface PresetTikz {
  id: string;
  name: string;
  badge: string;
  code: string;
  cachedSvgUrl: string;
}

const PRESETS: PresetTikz[] = [
  {
    id: "l3_recovery",
    name: "L3 Hero: Khôi Phục Mốc Song Song (t = 2x + 1)",
    badge: "Bài L3",
    cachedSvgUrl: "/tikz/l3_milestone_recovery.svg",
    code: `\\begin{tikzpicture}[>=Stealth, scale=1.7, every node/.style={font=\\large}]
  % Trục x ở trên
  \\draw[->, line width=1.8pt, color=blue!75!black] (-4.5, 3.2) -- (4.8, 3.2) 
    node[right, font=\\bfseries\\Large] {Trục $x$ (BBT đề cho)};

  % Trục t ở dưới
  \\draw[->, line width=1.8pt, color=purple!75!black] (-4.5, 0) -- (4.8, 0) 
    node[right, font=\\bfseries\\Large] {Trục $t = 2x+1$ (mốc thật)};

  % Mốc trên trục x
  \\fill[blue!80!black] (-2.5, 3.2) circle (4.5pt);
  \\node[above=7pt, text=blue!90!black, font=\\bfseries\\LARGE] at (-2.5, 3.2) {$x_0 = -1$};

  \\fill[blue!80!black] (0, 3.2) circle (4.5pt);
  \\node[above=7pt, text=blue!90!black, font=\\bfseries\\LARGE] at (0, 3.2) {$x_1 = 0$};

  \\fill[blue!80!black] (2.5, 3.2) circle (4.5pt);
  \\node[above=7pt, text=blue!90!black, font=\\bfseries\\LARGE] at (2.5, 3.2) {$x_2 = 1$};

  % Mốc trên trục t
  \\fill[red!80!black] (-2.5, 0) circle (4.5pt);
  \\node[below=7pt, text=red!90!black, font=\\bfseries\\LARGE] at (-2.5, 0) {$t_0 = -1$};

  \\fill[red!80!black] (0.8, 0) circle (4.5pt);
  \\node[below=7pt, text=red!90!black, font=\\bfseries\\LARGE] at (0.8, 0) {$t_1 = 1$};

  \\fill[red!80!black] (3.6, 0) circle (4.5pt);
  \\node[below=7pt, text=red!90!black, font=\\bfseries\\LARGE] at (3.6, 0) {$t_2 = 3$};

  % Mũi tên gióng thế mốc
  \\draw[->, line width=1.6pt, dashed, purple!85!black] (-2.5, 2.9) -- (-2.5, 0.45);
  \\node[draw=purple!40, fill=purple!5, rounded corners=5pt, text=purple!95!black, font=\\bfseries, inner sep=4pt] 
    at (-2.5, 1.6) {$t = 2(-1)+1 = -1$};

  \\draw[->, line width=1.6pt, dashed, purple!85!black] (0, 2.9) .. controls (0.2, 1.7) .. (0.8, 0.45);
  \\node[draw=purple!40, fill=purple!5, rounded corners=5pt, text=purple!95!black, font=\\bfseries, inner sep=4pt] 
    at (0.7, 1.9) {$t = 2(0)+1 = 1$};

  \\draw[->, line width=1.6pt, dashed, purple!85!black] (2.5, 2.9) .. controls (2.9, 1.7) .. (3.6, 0.45);
  \\node[draw=purple!40, fill=purple!5, rounded corners=5pt, text=purple!95!black, font=\\bfseries, inner sep=4pt] 
    at (3.6, 1.9) {$t = 2(1)+1 = 3$};
\\end{tikzpicture}`,
  },
  {
    id: "l3_parabol",
    name: "L3 Ví Dụ: Parabol u(x)=x² và Hai Đường Ngang y=1, y=3",
    badge: "Bài L3",
    cachedSvgUrl: "/tikz/l3_parabol_y1_y3.svg",
    code: `\\begin{tikzpicture}[>=Stealth, scale=1.65, every node/.style={font=\\normalsize}]
  % Lưới tọa độ
  \\draw[very thin, gray!25, step=0.5] (-3.4,-0.7) grid (4.4,4.3);
  % Trục tọa độ Ox, Ou
  \\draw[->, line width=1.6pt] (-3.4,0) -- (4.4,0) node[right, font=\\bfseries\\Large] {$x$};
  \\draw[->, line width=1.6pt] (0,-0.7) -- (0,4.3) node[above, font=\\bfseries\\Large] {$u$};
  \\node[below left=2pt, font=\\bfseries\\large] at (0,0) {$O$};

  % Đường cong Parabol u(x) = x^2
  \\draw[line width=2pt, blue!75!black, domain=-1.95:1.95, smooth, variable=\\x] 
    plot ({\\x}, {\\x*\\x});
  \\node[blue!85!black, font=\\bfseries\\Large, right] at (1.8, 3.8) {$u(x) = x^2$};

  % ĐƯỜNG NGANG y = 3
  \\draw[dashed, line width=1.4pt, teal!80!black] (-2.9,3) -- (3.2,3);
  \\node[right, font=\\bfseries, text=teal!90!black] at (3.2,3) {$y = 3 \\implies x = \\pm\\sqrt{3}$};
  \\fill[teal!80!black] ({-sqrt(3)},3) circle (3.5pt);
  \\fill[teal!80!black] ({sqrt(3)},3) circle (3.5pt);
  \\draw[dotted, thick, gray!70] ({-sqrt(3)},3) -- ({-sqrt(3)},0) node[below=3pt, font=\\bfseries\\large] {$-\\sqrt{3}$};
  \\draw[dotted, thick, gray!70] ({sqrt(3)},3) -- ({sqrt(3)},0) node[below=3pt, font=\\bfseries\\large] {$\\sqrt{3}$};

  % ĐƯỜNG NGANG y = 1
  \\draw[dashed, line width=1.4pt, teal!80!black] (-2.9,1) -- (3.2,1);
  \\node[right, font=\\bfseries, text=teal!90!black] at (3.2,1) {$y = 1 \\implies x = \\pm 1$};
  \\fill[teal!80!black] (-1,1) circle (3.5pt);
  \\fill[teal!80!black] (1,1) circle (3.5pt);
  \\draw[dotted, thick, gray!70] (-1,1) -- (-1,0) node[below=3pt, font=\\bfseries\\large] {$-1$};
  \\draw[dotted, thick, gray!70] (1,1) -- (1,0) node[below=3pt, font=\\bfseries\\large] {$1$};

  % Đỉnh Parabol (0, 0)
  \\fill[blue!75!black] (0,0) circle (4pt);
  \\node[draw=blue!40, fill=blue!5, rounded corners=4pt, text=blue!90!black, font=\\small\\bfseries, inner sep=3pt] 
    at (0, -0.4) {Đỉnh $x=0$ ($+1$ cực trị)};
\\end{tikzpicture}`,
  },
  {
    id: "l3_trap",
    name: "L3 Bẫy Sai Lầm: Quên Thế Mốc Kẻ Nhầm y=0 và y=1",
    badge: "Cái Bẫy",
    cachedSvgUrl: "/tikz/l3_parabol_y0_y1_trap.svg",
    code: `\\begin{tikzpicture}[>=Stealth, scale=1.65, every node/.style={font=\\normalsize}]
  % Lưới tọa độ
  \\draw[very thin, gray!25, step=0.5] (-3.4,-0.8) grid (4.6,4.6);
  % Trục tọa độ Ox, Ou
  \\draw[->, line width=1.6pt] (-3.4,0) -- (4.6,0) node[right, font=\\bfseries\\Large] {$x$};
  \\draw[->, line width=1.6pt] (0,-0.8) -- (0,4.6) node[above, font=\\bfseries\\Large] {$u$};
  \\node[below left=2pt, font=\\bfseries\\large] at (0,0) {$O$};

  % Đường cong Parabol u(x) = x^2
  \\draw[line width=2pt, blue!75!black, domain=-1.8:1.8, smooth, variable=\\x] 
    plot ({\\x}, {\\x*\\x});
  \\node[blue!85!black, font=\\bfseries\\Large, right] at (1.65, 3.2) {$u(x) = x^2$};

  % ĐƯỜNG NGANG y = 1 (cắt 2 điểm đơn)
  \\draw[dashed, line width=1.4pt, teal!80!black] (-2.9,1) -- (3.2,1);
  \\node[right, font=\\bfseries, text=teal!90!black] at (3.2,1) {$y = 1 \\implies x = \\pm 1$};
  \\fill[teal!80!black] (-1,1) circle (3.5pt);
  \\fill[teal!80!black] (1,1) circle (3.5pt);
  \\draw[dotted, thick, gray!70] (-1,1) -- (-1,0) node[below=3pt, font=\\bfseries\\large] {$-1$};
  \\draw[dotted, thick, gray!70] (1,1) -- (1,0) node[below=3pt, font=\\bfseries\\large] {$1$};

  % ĐƯỜNG NGANG y = 0 (TIẾP XÚC ĐỈNH - TIẾP ĐIỂM BỊ GẠCH)
  \\draw[dashed, line width=2.2pt, orange!95!black] (-2.9,0) -- (3.2,0);
  \\node[draw=orange!60, fill=orange!5, rounded corners=4pt, text=red!85!black, font=\\small\\bfseries, inner sep=3pt] 
    at (2.1, -0.45) {$y = 0 \\implies \\text{Tiếp xúc đỉnh: GẠCH BỎ}$};

  % Dấu X đỏ to nổi bật tại đỉnh tiếp xúc (0, 0)
  \\fill[red] (0,0) circle (4.5pt);
  \\draw[red, line width=2.5pt] (-0.22,-0.22) -- (0.22,0.22);
  \\draw[red, line width=2.5pt] (-0.22,0.22) -- (0.22,-0.22);

  % Box cảnh báo đặt ở vị trí cao (y = 4.0), rộng rãi, KHÔNG BỊ ĐƯỜNG CONG ĐÈ
  \\node[draw=red!80!black, line width=1.2pt, rounded corners=6pt, fill=red!6, text=red!90!black, font=\\bfseries, align=center, inner sep=6pt] 
    at (0, 4.0) {\\textbf{BẪY: Quên thế mốc } $t = 2x+1$ $\\implies$ Kẻ sai $y=0$ và $y=1$ (SAI)};
\\end{tikzpicture}`,
  },
];

export default function PlotPreviewPage() {
  const [activeTab, setActiveTab] = useState<"demo_a" | "side_by_side" | "interactive_opt1">("demo_a");

  // State cho Playground Demo A
  const [selectedPreset, setSelectedPreset] = useState<string>("l3_recovery");
  const [tikzCode, setTikzCode] = useState<string>(PRESETS[0].code);
  const [svgOutput, setSvgOutput] = useState<string | null>(null);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [compileTimeMs, setCompileTimeMs] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // State cho Interactive Tab
  const [paramM, setParamM] = useState<number>(1);

  // Đổi preset
  const handleSelectPreset = (preset: PresetTikz) => {
    setSelectedPreset(preset.id);
    setTikzCode(preset.code);
    setSvgOutput(null);
    setCompileError(null);
    setCompileTimeMs(null);
  };

  // Gọi API Compile TikZ
  const handleCompile = async () => {
    setIsCompiling(true);
    setCompileError(null);
    const start = performance.now();

    try {
      const res = await fetch("/api/compile-tikz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tikzCode, fileName: selectedPreset }),
      });

      const data = await res.json();
      const duration = Math.round(performance.now() - start);
      setCompileTimeMs(duration);

      if (!res.ok || !data.success) {
        setCompileError(data.details || data.error || "Biên dịch thất bại");
        setSvgOutput(null);
      } else {
        setSvgOutput(data.svg);
      }
    } catch (err: any) {
      setCompileError(err.message || "Lỗi kết nối tới máy chủ biên dịch");
    } finally {
      setIsCompiling(false);
    }
  };

  const handleCopySvg = () => {
    const currentSvg = svgOutput || "";
    if (!currentSvg) return;
    navigator.clipboard.writeText(currentSvg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans pb-24 text-slate-900 dark:text-slate-100">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-all">
        <div className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-purple-500/20 group-hover:scale-105 transition-all">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
              HSA Master <span className="text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-full ml-1">TikZ Lab</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/courses/so-do-v-l3"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Xem bài L3 trên web</span>
            </Link>
            <Link
              href="/courses"
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-purple-600 transition-colors hidden sm:inline-block"
            >
              Khóa học
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Banner tiêu đề */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 text-xs font-black tracking-wide border border-purple-200 dark:border-purple-800">
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            DEMO PHƯƠNG ÁN A: PIPELINE TIKZ (LATEX) → SVG CHUẨN ĐỀ THI
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Công Cụ Minh Họa Chuẩn Khảo Thí HSA/VNU
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
            Thay vì vẽ SVG tay thô lệch, biên tập viên và Agent chỉ cần nhập mã nguồn <b>TikZ chuẩn Toán học</b>.
            Hệ thống tự động biên dịch sang ảnh <b>vector SVG siêu nhẹ, sắc nét vô hạn, font chữ đồng bộ 100% với KaTeX</b>.
          </p>
        </div>

        {/* Tab chuyển đổi 3 góc nhìn */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 p-1.5 bg-slate-200/60 dark:bg-slate-900 rounded-2xl max-w-fit mx-auto border border-slate-300/60 dark:border-slate-800">
          <button
            onClick={() => setActiveTab("demo_a")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${
              activeTab === "demo_a"
                ? "bg-purple-600 text-white shadow-md shadow-purple-500/25"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>1. Live Playground (Pipeline A)</span>
          </button>

          <button
            onClick={() => setActiveTab("side_by_side")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${
              activeTab === "side_by_side"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>2. So Sánh: Cũ vs TikZ Mới</span>
          </button>

          <button
            onClick={() => setActiveTab("interactive_opt1")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${
              activeTab === "interactive_opt1"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/25"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>3. Engine Tương Tác (Slider m)</span>
          </button>
        </div>

        {/* ========================================================= */}
        {/* TAB 1: LIVE PLAYGROUND TIKZ -> SVG (DEMO PHƯƠNG ÁN A) */}
        {/* ========================================================= */}
        {activeTab === "demo_a" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Presets bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-slate-500 tracking-wider">
                  Mẫu có sẵn:
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                        selectedPreset === preset.id
                          ? "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:bg-slate-200"
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status indicator */}
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Pipeline sẵn sàng: Kroki TeXLive Engine
              </div>
            </div>

            {/* Split Screen: Code Editor vs Rendered Vector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* CỘT TRÁI: Mã nguồn TikZ */}
              <div className="lg:col-span-6 flex flex-col rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-sm">
                <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 text-xs">
                  <div className="flex items-center gap-2 font-mono font-bold text-slate-300">
                    <Code2 className="w-4 h-4 text-purple-400" />
                    <span>Mã nguồn TikZ (LaTeX)</span>
                  </div>
                  <button
                    onClick={() => {
                      const p = PRESETS.find((x) => x.id === selectedPreset);
                      if (p) setTikzCode(p.code);
                    }}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Khôi phục mã ban đầu"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Khôi phục</span>
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <textarea
                    value={tikzCode}
                    onChange={(e) => setTikzCode(e.target.value)}
                    rows={16}
                    className="w-full flex-1 bg-slate-950 text-purple-200 font-mono text-xs p-4 rounded-2xl border border-slate-800 focus:outline-none focus:border-purple-500 resize-none leading-relaxed"
                    placeholder="Nhập mã \begin{tikzpicture} ... \end{tikzpicture}"
                    spellCheck={false}
                  />

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500">
                      💡 Mẹo: Có thể sửa tọa độ, màu sắc (blue, red, teal) rồi bấm biên dịch lại.
                    </p>

                    <button
                      onClick={handleCompile}
                      disabled={isCompiling}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs transition-all shadow-md shadow-purple-600/30 cursor-pointer disabled:opacity-50"
                    >
                      {isCompiling ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Đang biên dịch...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          <span>Biên dịch sang SVG</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* CỘT PHẢI: Kết quả SVG Vector */}
              <div className="lg:col-span-6 flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2 font-black text-slate-800 dark:text-slate-200">
                    <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Hình ảnh SVG Vector Xuất Ra</span>
                    {compileTimeMs !== null && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                        {compileTimeMs} ms
                      </span>
                    )}
                  </div>

                  {/* Toolbar zoom & copy */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.2))}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                      title="Thu nhỏ"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-mono font-bold text-slate-500 min-w-[35px] text-center">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      onClick={() => setZoomLevel((z) => Math.min(1.8, z + 0.2))}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                      title="Phóng to"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>

                    <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />

                    <button
                      onClick={handleCopySvg}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
                      title="Sao chép toàn bộ mã SVG"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? "Đã chép!" : "Copy SVG"}</span>
                    </button>
                  </div>
                </div>

                {/* Display Canvas */}
                <div className="p-6 flex-1 flex flex-col items-center justify-center min-h-[380px] bg-slate-50/50 dark:bg-slate-950/40 overflow-hidden relative">
                  {compileError ? (
                    <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-300 text-xs space-y-2 max-w-md">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                        <span>Biên dịch lỗi (LaTeX Error):</span>
                      </div>
                      <pre className="p-2 bg-red-100/60 dark:bg-red-900/40 rounded-lg overflow-x-auto text-[11px] font-mono whitespace-pre-wrap">
                        {compileError}
                      </pre>
                    </div>
                  ) : svgOutput ? (
                    <div
                      className="w-full flex items-center justify-center transition-transform duration-200"
                      style={{ transform: `scale(${zoomLevel})` }}
                      dangerouslySetInnerHTML={{ __html: svgOutput }}
                    />
                  ) : (
                    /* Dùng file SVG mẫu đã compile sẵn để hiển thị ngay tức thì */
                    <div
                      className="w-full flex items-center justify-center transition-transform duration-200"
                      style={{ transform: `scale(${zoomLevel})` }}
                    >
                      <img
                        src={
                          PRESETS.find((p) => p.id === selectedPreset)?.cachedSvgUrl ||
                          "/tikz/l3_parabol_y1_y3.svg"
                        }
                        alt="TikZ Compiled Vector"
                        className="max-w-full h-auto max-h-[360px] drop-shadow-sm select-none"
                      />
                    </div>
                  )}
                </div>

                {/* Chú thích thông số chuẩn */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 text-xs flex flex-wrap items-center justify-between gap-3 text-slate-500">
                  <div className="flex items-center gap-3">
                    <span>
                      🎯 <b>Nét vẽ:</b> 100% Vector giải tích
                    </span>
                    <span>
                      🔤 <b>Font chữ:</b> Computer Modern (nhúng trực tiếp)
                    </span>
                  </div>
                  <span className="font-mono text-purple-600 dark:text-purple-400 font-bold">
                    Tiêu chuẩn: THPT Quốc Gia & Khảo thí HSA
                  </span>
                </div>
              </div>
            </div>

            {/* Khối giải thích quy trình vận hành cho Biên Tập Viên */}
            <div className="p-6 rounded-3xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/60 space-y-4">
              <div className="flex items-center gap-2.5 text-purple-900 dark:text-purple-200 font-black text-sm">
                <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0" />
                <span>Quy trình ứng dụng Phương Án A vào vận hành hàng ngày:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700 dark:text-slate-300">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900 space-y-2">
                  <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 font-black inline-flex items-center justify-center text-xs">
                    1
                  </span>
                  <h4 className="font-bold text-slate-900 dark:text-white">Soạn thảo bằng thẻ TikZ</h4>
                  <p className="text-slate-500">
                    Biên tập viên / Agent chỉ cần paste khối code TikZ vào file bài học:{" "}
                    <code className="text-purple-600 bg-purple-50 dark:bg-slate-800 px-1 rounded">
                      [add_tikz: ...]
                    </code>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900 space-y-2">
                  <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 font-black inline-flex items-center justify-center text-xs">
                    2
                  </span>
                  <h4 className="font-bold text-slate-900 dark:text-white">Pipeline tự động biên dịch</h4>
                  <p className="text-slate-500">
                    Hệ thống gọi API biên dịch thành file <code>.svg</code> lưu vào <code>/public/tikz/</code> (chỉ mất ~1 giây), không cần cài TeXLive nặng máy.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-purple-900 space-y-2">
                  <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 font-black inline-flex items-center justify-center text-xs">
                    3
                  </span>
                  <h4 className="font-bold text-slate-900 dark:text-white">Render 0ms, không lag</h4>
                  <p className="text-slate-500">
                    Học sinh mở bài học xem ảnh vector tĩnh tải ngay lập tức, phóng to không vỡ hạt, font khớp 1:1 với công thức KaTeX của bài.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: SO SÁNH TRỰC TIẾP CŨ VS MỚI */}
        {/* ========================================================= */}
        {activeTab === "side_by_side" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs sm:text-sm text-blue-900 dark:text-blue-200">
              📌 <b>Đối chiếu thực tế trong bài L3:</b> Xem sự khác biệt giữa hình vẽ SVG gõ tay thủ công (cũ) và hình biên dịch từ TikZ (Phương án A).
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bên trái: SVG cũ */}
              <div className="rounded-3xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col">
                <div className="px-5 py-3.5 bg-red-50 dark:bg-red-950/50 border-b border-red-200 dark:border-red-900/60 flex items-center justify-between">
                  <span className="text-xs font-black text-red-700 dark:text-red-300 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    Cách Cũ: SVG Vẽ Tay Thủ Công
                  </span>
                  <span className="text-[11px] font-bold text-red-600">Thô & Dễ lệch</span>
                </div>

                <div className="p-6 flex-1 flex items-center justify-center bg-slate-50/50 dark:bg-slate-950/50">
                  {/* Mô phỏng hình cũ */}
                  <svg viewBox="0 0 600 320" className="w-full h-auto select-none font-sans">
                    <rect width="600" height="320" fill="#fafafa" rx="12" />
                    <line x1="60" y1="260" x2="540" y2="260" stroke="#64748b" strokeWidth="2" />
                    <line x1="300" y1="40" x2="300" y2="290" stroke="#64748b" strokeWidth="2" />
                    <text x="545" y="265" fill="#64748b" fontSize="14" fontWeight="bold">x</text>
                    <text x="305" y="45" fill="#64748b" fontSize="14" fontWeight="bold">t</text>
                    <path d="M 120 70 Q 300 370 480 70" stroke="#2563eb" strokeWidth="3" fill="none" />
                    <line x1="100" y1="180" x2="500" y2="180" stroke="#059669" strokeWidth="2" strokeDasharray="5 5" />
                    <text x="80" y="185" fill="#059669" fontSize="12" fontWeight="bold">y = 1</text>
                    <circle cx="215" cy="180" r="5" fill="#059669" />
                    <circle cx="385" cy="180" r="5" fill="#059669" />
                    <text x="215" y="280" textAnchor="middle" fill="#64748b" fontSize="11">-1</text>
                    <text x="385" y="280" textAnchor="middle" fill="#64748b" fontSize="11">1</text>
                  </svg>
                </div>

                <div className="p-4 bg-red-50/40 dark:bg-red-950/20 border-t border-red-100 dark:border-red-900/40 text-xs space-y-1 text-slate-600 dark:text-slate-400">
                  <div className="text-red-700 dark:text-red-300 font-bold">• Nhược điểm:</div>
                  <div>- Đường cong dùng Bezier ước lượng (Q x y) nên không chuẩn giải tích $y = x^2$.</div>
                  <div>- Font chữ hệ thống (Arial/Sans) lạc quẻ với công thức KaTeX của bài.</div>
                  <div>- Mất 30-45 phút ngồi gõ từng tọa độ điểm cắt.</div>
                </div>
              </div>

              {/* Bên phải: TikZ Phương Án A */}
              <div className="rounded-3xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col">
                <div className="px-5 py-3.5 bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between">
                  <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Phương Án A: TikZ (LaTeX) Pipeline
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600">Chuẩn Sách Giáo Khoa 100%</span>
                </div>

                <div className="p-6 flex-1 flex items-center justify-center bg-slate-50/50 dark:bg-slate-950/50">
                  <img
                    src="/tikz/l3_parabol_y1_y3.svg"
                    alt="TikZ Parabol L3"
                    className="w-full h-auto max-h-[300px] select-none"
                  />
                </div>

                <div className="p-4 bg-emerald-50/40 dark:bg-emerald-950/20 border-t border-emerald-100 dark:border-emerald-900/40 text-xs space-y-1 text-slate-600 dark:text-slate-400">
                  <div className="text-emerald-700 dark:text-emerald-300 font-bold">• Ưu điểm vượt trội:</div>
                  <div>- Mũi tên trục tọa độ stealth sắc sảo, vạch chia đơn vị chuẩn xác.</div>
                  <div>- Font chữ số Computer Modern khớp 1:1 tuyệt đối với đề thi đại học.</div>
                  <div>- Biên tập chỉ cần 6 dòng mã TikZ, hệ thống render tự động trong 1 giây.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: ENGINE TƯƠNG TÁC (SLIDER M) */}
        {/* ========================================================= */}
        {activeTab === "interactive_opt1" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Box điều khiển kéo trượt tham số m */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-sm">
                  m
                </span>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    Kéo thử tham số đường ngang: y = m (m = {paramM})
                  </h4>
                  <p className="text-xs text-slate-500">
                    Cho học sinh tự kéo đường ngang để trực tiếp quan sát điểm chạm hay điểm cắt xuyên
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-72">
                <input
                  type="range"
                  min="-1"
                  max="4"
                  step="0.5"
                  value={paramM}
                  onChange={(e) => setParamM(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono font-bold text-sm min-w-[45px] text-center">
                  {paramM}
                </span>
              </div>
            </div>

            {/* Màn hình đồ thị tương tác */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
              <svg viewBox="0 0 720 380" className="w-full h-auto select-none font-sans">
                <defs>
                  <pattern id="previewGrid" width="35" height="25" patternUnits="userSpaceOnUse">
                    <path d="M 35 0 L 0 0 0 25" fill="none" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/60" />
                  </pattern>
                </defs>
                <rect width="720" height="380" fill="url(#previewGrid)" rx="16" />

                {/* Trục Ox */}
                <line x1="60" y1="280" x2="660" y2="280" stroke="#475569" strokeWidth="1.5" />
                <polygon points="660,276 668,280 660,284" fill="#475569" />
                <text x="662" y="298" fill="#475569" fontSize="13" fontWeight="bold">x</text>

                {/* Trục Ot */}
                <line x1="360" y1="40" x2="360" y2="340" stroke="#475569" strokeWidth="1.5" />
                <polygon points="356,40 360,32 364,40" fill="#475569" />
                <text x="370" y="42" fill="#475569" fontSize="13" fontWeight="bold">t</text>
                <text x="344" y="298" fill="#64748b" fontSize="12" fontWeight="bold">O</text>

                {/* Parabol */}
                <path
                  d={Array.from({ length: 45 }, (_, i) => {
                    const xVal = -2.2 + (i * 4.4) / 44;
                    const yVal = xVal * xVal;
                    const sx = 360 + xVal * 70;
                    const sy = 280 - yVal * 50;
                    return `${i === 0 ? "M" : "L"} ${sx} ${sy}`;
                  }).join(" ")}
                  stroke="#2563eb"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />

                {/* Đường y = paramM */}
                <line
                  x1="80"
                  y1={280 - paramM * 50}
                  x2="640"
                  y2={280 - paramM * 50}
                  stroke={paramM === 0 ? "#ea580c" : paramM > 0 ? "#059669" : "#94a3b8"}
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />

                {/* Cắt tại 2 điểm */}
                {paramM > 0 && (
                  <>
                    <circle cx={360 - Math.sqrt(paramM) * 70} cy={280 - paramM * 50} r="6" fill="#10b981" stroke="#fff" strokeWidth="2" />
                    <circle cx={360 + Math.sqrt(paramM) * 70} cy={280 - paramM * 50} r="6" fill="#10b981" stroke="#fff" strokeWidth="2" />
                  </>
                )}
                {paramM === 0 && (
                  <circle cx="360" cy="280" r="7" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                )}
              </svg>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
