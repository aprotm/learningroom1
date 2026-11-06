"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  BarChart3, 
  ArrowRight, 
  Calendar,
  Layers,
  Eye,
  EyeOff
} from "lucide-react";
import { ExamAttempt } from "@/types/user";

export interface ScoreProgressionChartProps {
  attempts: ExamAttempt[];
  targetScore: number;
}

export function ScoreProgressionChart({
  attempts,
  targetScore,
}: ScoreProgressionChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showZeroAttempts, setShowZeroAttempts] = useState<boolean>(false);

  // 1. Separate scored attempts (> 0) and zero-score attempts
  const { scoredChronological, allChronological, zeroCount } = useMemo(() => {
    const sorted = [...attempts].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const scored = sorted.filter((a) => a.score > 0);
    const zeros = sorted.length - scored.length;
    return {
      scoredChronological: scored.slice(-10),
      allChronological: sorted.slice(-10),
      zeroCount: zeros,
    };
  }, [attempts]);

  const activeAttempts = useMemo(() => {
    if (showZeroAttempts) return allChronological;
    return scoredChronological.length > 0 ? scoredChronological : [];
  }, [showZeroAttempts, allChronological, scoredChronological]);

  // 2. Compute 3-Section real accuracy breakdown across all attempts
  const sectionBreakdown = useMemo(() => {
    const quant = { correct: 0, total: 0 };
    const qual = { correct: 0, total: 0 };
    const sci = { correct: 0, total: 0, trackName: "Khoa học / Tiếng Anh" };

    attempts.forEach(att => {
      att.sectionScores?.forEach(sec => {
        const title = sec.sectionTitle.toLowerCase();
        if (title.includes("toán") || title.includes("định lượng")) {
          quant.correct += sec.correctCount;
          quant.total += sec.totalQuestions;
        } else if (title.includes("văn") || title.includes("định tính")) {
          qual.correct += sec.correctCount;
          qual.total += sec.totalQuestions;
        } else if (
          title.includes("khoa học") || 
          title.includes("tiếng anh") || 
          title.includes("english") || 
          title.includes("khtn") || 
          title.includes("khxh") || 
          title.includes("lý") || 
          title.includes("hóa") || 
          title.includes("sinh") || 
          title.includes("sử") || 
          title.includes("địa")
        ) {
          sci.correct += sec.correctCount;
          sci.total += sec.totalQuestions;
          if (title.includes("tiếng anh") || title.includes("english")) {
            sci.trackName = "Ngoại ngữ (Tiếng Anh)";
          } else if (title.includes("khtn") || title.includes("lý") || title.includes("hóa") || title.includes("sinh")) {
            sci.trackName = "Khoa học Tự nhiên";
          } else if (title.includes("khxh") || title.includes("sử") || title.includes("địa")) {
            sci.trackName = "Khoa học Xã hội";
          }
        }
      });
    });

    const quantAcc = quant.total > 0 ? Math.round((quant.correct / quant.total) * 100) : 0;
    const qualAcc = qual.total > 0 ? Math.round((qual.correct / qual.total) * 100) : 0;
    const sciAcc = sci.total > 0 ? Math.round((sci.correct / sci.total) * 100) : 0;

    return {
      quant: { ...quant, acc: quantAcc },
      qual: { ...qual, acc: qualAcc },
      sci: { ...sci, acc: sciAcc },
    };
  }, [attempts]);

  // 3. Trend delta calculation
  const scoreTrend = useMemo(() => {
    if (activeAttempts.length < 2) return null;
    const first = activeAttempts[0].score;
    const latest = activeAttempts[activeAttempts.length - 1].score;
    const diff = latest - first;
    return {
      diff,
      isPositive: diff >= 0,
      text: diff >= 0 ? `+${diff.toFixed(1)}đ` : `${diff.toFixed(1)}đ`,
    };
  }, [activeAttempts]);

  // Honest Empty State when user has taken 0 exams
  if (attempts.length === 0) {
    return (
      <section className="w-full fervid-card p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-[#E7E8EA]">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#821A2C] uppercase tracking-wider">
              <BarChart3 className="w-3.5 h-3.5 text-[#821A2C]" />
              Bảng Phân Tích Tiến Độ Khảo Thí
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[#1A1315] tracking-tight">
              Lịch Sử Điểm Thi &amp; Năng Lực 3 Phần
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-lg bg-[#FAF7F5] text-[#6B5A5E] border border-[#E7E8EA] text-xs font-bold">
            Chưa có bài thi nào
          </span>
        </div>

        <div className="mt-4 chalkboard-surface rounded-2xl p-6 text-center flex flex-col items-center">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#FACC15] mb-2.5">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="text-sm sm:text-base font-bold text-white mb-1">
            Bạn chưa hoàn thành bài thi nào
          </h3>
          <p className="text-xs text-white/80 leading-relaxed max-w-md mb-4">
            Biểu đồ tiến trình và thống kê tỷ lệ đúng theo 3 phần thi (Toán - Ngữ văn - Khoa học/Tiếng Anh) sẽ tự động kích hoạt ngay sau khi bạn nộp đề đầu tiên.
          </p>
          <Link
            href="/exams"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white hover:bg-[#FFF0F2] text-[#490012] text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            <span>Vào Kho Đề Thi HSA (150 Câu)</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#821A2C]" />
          </Link>
        </div>
      </section>
    );
  }

  // Compact SVG Chart Geometry
  const svgWidth = 560;
  const svgHeight = 155;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 26;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const points = activeAttempts.map((att, idx) => {
    const x = activeAttempts.length === 1
      ? padLeft + chartW / 2
      : padLeft + (idx / (activeAttempts.length - 1)) * chartW;
    const normalizedScore = Math.max(0, Math.min(150, att.score));
    const y = padTop + chartH - (normalizedScore / 150) * chartH;
    return { x, y, score: att.score, date: att.createdAt, title: att.examTitle };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(" ");
  const areaPolygonPoints = points.length >= 2
    ? `${points[0].x},${padTop + chartH} ${polylinePoints} ${points[points.length - 1].x},${padTop + chartH}`
    : "";

  const targetY = padTop + chartH - (Math.min(150, Math.max(0, targetScore)) / 150) * chartH;

  const formatDateLabel = (isoDate: string) => {
    try {
      const d = new Date(isoDate);
      return `${d.getDate()}/${d.getMonth() + 1}`;
    } catch {
      return "";
    }
  };

  return (
    <section className="w-full fervid-card p-5 space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E7E8EA]">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#821A2C] uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5 text-[#821A2C]" />
            Tiến Trình Điểm Khảo Thí Thực Tế
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#1A1315] tracking-tight">
            Lịch Sử Điểm Số Qua Từng Lần Thi
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {zeroCount > 0 && (
            <button
              type="button"
              onClick={() => setShowZeroAttempts((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF7F5] hover:bg-[#FFF0F2] text-[#4A4244] font-semibold border border-[#E7E8EA] cursor-pointer transition-colors"
            >
              {showZeroAttempts ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-[#821A2C]" />
                  <span>Ẩn {zeroCount} lượt 0đ</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#821A2C]" />
                  <span>Hiện cả {zeroCount} lượt 0đ</span>
                </>
              )}
            </button>
          )}
          {scoreTrend && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold border ${
              scoreTrend.isPositive 
                ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                : "bg-amber-50 text-amber-900 border-amber-200"
            }`}>
              {scoreTrend.isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {scoreTrend.text}
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#38000D] text-[#FACC15] font-mono font-bold">
            <Target className="w-3.5 h-3.5" />
            Đích: {targetScore}đ
          </span>
        </div>
      </div>

      {/* DEEP BURGUNDY PROGRESSION BOARD */}
      <div className="w-full chalkboard-surface rounded-2xl p-4 sm:p-5 relative">
        {activeAttempts.length === 0 ? (
          /* Smart Notice when all attempts are 0đ */
          <div className="py-5 px-4 text-center flex flex-col items-center justify-center space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#FACC15] text-xs font-mono font-bold">
              <span>Đã ẩn {zeroCount} lượt mở đề bỏ trống (0/150 điểm)</span>
            </div>
            <p className="text-xs text-white/80 max-w-md leading-relaxed">
              Hệ thống tự động thu gọn các lượt mở đề thử nghiệm chưa làm bài (0đ) để giữ bảng tiến độ gọn gàng. Hãy nộp ít nhất 1 đề có làm bài để vẽ đường điểm thực tế.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Link
                href="/exams"
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#FFF0F2] text-[#490012] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Làm Đề Khảo Thí Ngay</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#821A2C]" />
              </Link>
              <button
                type="button"
                onClick={() => setShowZeroAttempts(true)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold cursor-pointer transition-colors"
              >
                Vẫn xem biểu đồ {zeroCount} lượt 0đ
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto min-w-[440px] select-none"
              >
                <defs>
                  <linearGradient id="chalkAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FACC15" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#FACC15" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Y-Axis Labels */}
                {[0, 50, 100, 150].map(val => {
                  const y = padTop + chartH - (val / 150) * chartH;
                  return (
                    <g key={val}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={padLeft + chartW}
                        y2={y}
                        stroke="rgba(255, 255, 255, 0.16)"
                        strokeWidth="1"
                        strokeDasharray={val === 0 ? "none" : "3 3"}
                      />
                      <text
                        x={padLeft - 6}
                        y={y + 4}
                        textAnchor="end"
                        className="text-xs font-mono fill-white/75 font-semibold"
                      >
                        {val}đ
                      </text>
                    </g>
                  );
                })}

                {/* Target Score Horizontal Reference Line */}
                <line
                  x1={padLeft}
                  y1={targetY}
                  x2={padLeft + chartW}
                  y2={targetY}
                  stroke="#6EE7B7"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <text
                  x={padLeft + chartW - 4}
                  y={targetY - 5}
                  textAnchor="end"
                  className="text-xs font-mono font-bold fill-[#6EE7B7]"
                >
                  Mục tiêu {targetScore}đ
                </text>

                {/* Gold Area Fill under the curve */}
                {points.length >= 2 && (
                  <polygon
                    points={areaPolygonPoints}
                    fill="url(#chalkAreaGradient)"
                  />
                )}

                {/* Main Progression Line */}
                {points.length >= 2 && (
                  <polyline
                    points={polylinePoints}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Data Points */}
                {points.map((p, idx) => {
                  const isHovered = hoveredIndex === idx;
                  const isLatest = idx === points.length - 1;

                  return (
                    <g 
                      key={idx}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      className="cursor-pointer"
                    >
                      {isLatest && (
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="8"
                          className="fill-[#FACC15]/25 animate-ping"
                        />
                      )}

                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isHovered ? 6 : 4.5}
                        className="fill-[#38000D] stroke-[#FACC15] stroke-2 transition-all duration-150"
                      />

                      <text
                        x={p.x}
                        y={p.y - 8}
                        textAnchor="middle"
                        className={`text-xs font-mono font-bold ${
                          isHovered ? "fill-[#FACC15]" : "fill-white"
                        }`}
                      >
                        {p.score}đ
                      </text>

                      <text
                        x={p.x}
                        y={padTop + chartH + 16}
                        textAnchor="middle"
                        className="text-xs font-mono fill-white/75 font-medium"
                      >
                        {formatDateLabel(p.date)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Hover Information Banner */}
            {hoveredIndex !== null && points[hoveredIndex] ? (
              <div className="mt-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                <span className="font-bold truncate max-w-xs">
                  {points[hoveredIndex].title}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-white/80 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#FACC15]" />
                    {new Date(points[hoveredIndex].date).toLocaleDateString("vi-VN")}
                  </span>
                  <span className="font-mono font-bold text-[#FACC15]">
                    {points[hoveredIndex].score} / 150đ
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-1 flex items-center justify-between text-xs text-white/75">
                <span>Đường vàng: Điểm thực tế • Đường xanh: Đích {targetScore}đ</span>
                <span>Chạm mốc điểm để xem đề</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Compact 3-Section Accuracy Strip */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#821A2C]" />
            <h3 className="text-xs font-bold text-[#1A1315] uppercase tracking-wider">
              Tỷ Lệ Đúng Theo 3 Phần Thi Chuẩn HSA
            </h3>
          </div>
          <span className="text-xs text-[#6B5A5E] font-medium">
            Tổng hợp thực tế
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Section 1: Quantitative */}
          <div className="p-3.5 rounded-xl bg-[#FAF7F5] border border-[#E7E8EA] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold uppercase text-[#821A2C]">
                P1: Toán học
              </span>
              <span className="text-xs font-mono font-bold text-[#1A1315]">
                {sectionBreakdown.quant.total > 0 ? `${sectionBreakdown.quant.acc}%` : "--"}
              </span>
            </div>
            <div className="text-xs text-[#6B5A5E] mt-0.5 font-mono">
              Đúng {sectionBreakdown.quant.correct}/{sectionBreakdown.quant.total} câu
            </div>
            <div className="w-full bg-[#EFEAE8] h-1.5 rounded-full overflow-hidden mt-2">
              <div 
                className="bg-[#821A2C] h-full rounded-full transition-all duration-500" 
                style={{ width: `${sectionBreakdown.quant.acc}%` }}
              />
            </div>
          </div>

          {/* Section 2: Qualitative */}
          <div className="p-3.5 rounded-xl bg-[#FAF7F5] border border-[#E7E8EA] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold uppercase text-[#B45309]">
                P2: Ngữ văn
              </span>
              <span className="text-xs font-mono font-bold text-[#1A1315]">
                {sectionBreakdown.qual.total > 0 ? `${sectionBreakdown.qual.acc}%` : "--"}
              </span>
            </div>
            <div className="text-xs text-[#6B5A5E] mt-0.5 font-mono">
              Đúng {sectionBreakdown.qual.correct}/{sectionBreakdown.qual.total} câu
            </div>
            <div className="w-full bg-[#EFEAE8] h-1.5 rounded-full overflow-hidden mt-2">
              <div 
                className="bg-[#D97706] h-full rounded-full transition-all duration-500" 
                style={{ width: `${sectionBreakdown.qual.acc}%` }}
              />
            </div>
          </div>

          {/* Section 3: Science / English */}
          <div className="p-3.5 rounded-xl bg-[#FAF7F5] border border-[#E7E8EA] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold uppercase text-[#0F766E] truncate">
                P3: {sectionBreakdown.sci.trackName}
              </span>
              <span className="text-xs font-mono font-bold text-[#1A1315]">
                {sectionBreakdown.sci.total > 0 ? `${sectionBreakdown.sci.acc}%` : "--"}
              </span>
            </div>
            <div className="text-xs text-[#6B5A5E] mt-0.5 font-mono">
              Đúng {sectionBreakdown.sci.correct}/{sectionBreakdown.sci.total} câu
            </div>
            <div className="w-full bg-[#EFEAE8] h-1.5 rounded-full overflow-hidden mt-2">
              <div 
                className="bg-[#0F766E] h-full rounded-full transition-all duration-500" 
                style={{ width: `${sectionBreakdown.sci.acc}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
