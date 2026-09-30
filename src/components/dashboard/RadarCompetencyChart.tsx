"use client";

import React, { useMemo } from "react";
import { ExamAttempt } from "@/types/user";
import { 
  Radar, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Target,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

interface RadarCompetencyChartProps {
  attempts: ExamAttempt[];
  selectedTrack?: "english" | "natural-sci" | "social-sci";
}

interface CompetencyAxis {
  key: string;
  name: string;
  accuracy: number;
  totalAnswered: number;
  totalCorrect: number;
}

export function RadarCompetencyChart({ attempts, selectedTrack = "english" }: RadarCompetencyChartProps) {
  // Aggregate stats across all attempts
  const axesData: CompetencyAxis[] = useMemo(() => {
    const map: Record<string, { name: string; correct: number; total: number }> = {
      quant: { name: "Tư duy Định lượng", correct: 0, total: 0 },
      qual: { name: "Tư duy Định tính", correct: 0, total: 0 },
      eng: { name: "Tiếng Anh", correct: 0, total: 0 },
      nat_sci: { name: "KHTN (Lý - Hóa - Sinh)", correct: 0, total: 0 },
      soc_sci: { name: "KHXH (Sử - Địa)", correct: 0, total: 0 },
    };

    attempts.forEach(att => {
      att.sectionScores?.forEach(sec => {
        const title = sec.sectionTitle.toLowerCase();
        const total = sec.totalQuestions || 0;
        const correct = sec.correctCount || 0;

        if (title.includes("định lượng") || title.includes("toán")) {
          map.quant.total += total;
          map.quant.correct += correct;
        } else if (title.includes("định tính") || title.includes("văn")) {
          map.qual.total += total;
          map.qual.correct += correct;
        } else if (title.includes("anh") || title.includes("tiếng anh")) {
          map.eng.total += total;
          map.eng.correct += correct;
        } else if (title.includes("lý") || title.includes("hóa") || title.includes("sinh") || title.includes("khoa học tự nhiên")) {
          map.nat_sci.total += total;
          map.nat_sci.correct += correct;
        } else if (title.includes("sử") || title.includes("địa") || title.includes("khoa học xã hội")) {
          map.soc_sci.total += total;
          map.soc_sci.correct += correct;
        } else {
          // Default fallback to quant/qual
          map.quant.total += total;
          map.quant.correct += correct;
        }
      });
    });

    return Object.entries(map).map(([key, val]) => {
      // Default baseline 65% if no attempts yet, else real accuracy
      const accuracy = val.total > 0 ? Math.round((val.correct / val.total) * 100) : (attempts.length === 0 ? 60 : 50);
      return {
        key,
        name: val.name,
        accuracy: Math.min(100, Math.max(10, accuracy)),
        totalAnswered: val.total,
        totalCorrect: val.correct,
      };
    });
  }, [attempts]);

  // Filter relevant axes for student's chosen track
  const relevantAxes = useMemo(() => {
    return axesData.filter(axis => {
      if (axis.key === "quant" || axis.key === "qual") return true;
      if (selectedTrack === "english") return axis.key === "eng";
      if (selectedTrack === "natural-sci") return axis.key === "nat_sci";
      return axis.key === "soc_sci";
    });
  }, [axesData, selectedTrack]);

  // Find weakest and strongest area within selected track
  const sortedAxes = [...relevantAxes].sort((a, b) => a.accuracy - b.accuracy);
  const weakest = sortedAxes[0] || axesData[0];
  const strongest = sortedAxes[sortedAxes.length - 1] || axesData[1];

  // SVG Geometry Calculation for 5-Axis Radar Chart
  const size = 320;
  const center = size / 2;
  const radius = center - 45;
  const totalAxes = axesData.length;
  const angleStep = (2 * Math.PI) / totalAxes;

  // Compute ring polygons (20%, 40%, 60%, 80%, 100%)
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];

  const getCoordinates = (index: number, valueRatio: number) => {
    const angle = index * angleStep - Math.PI / 2; // start from top (12 o'clock)
    const r = radius * valueRatio;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  // Build polygon path for student data
  const dataPolygonPoints = axesData
    .map((axis, i) => {
      const pt = getCoordinates(i, axis.accuracy / 100);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider mb-1">
            <Target className="w-3.5 h-3.5" /> Biểu Đồ Năng Lực 5 Cánh (Radar Analytics)
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900">
            Phân Tích Điểm Mạnh & Lỗ Hổng Kiến Thức
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="inline-block w-3 h-3 rounded-full bg-blue-600 shadow-xs" />
          <span className="text-slate-600">Độ chính xác hiện tại</span>
        </div>
      </div>

      {/* Grid: Radar Chart + Detailed Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Left (7 Cols): SVG Interactive Radar Chart */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center relative p-2">
          <svg width={size} height={size} className="overflow-visible select-none max-w-full">
            
            {/* Grid concentric background polygons */}
            {levels.map((lvl, lvlIdx) => {
              const points = Array.from({ length: totalAxes })
                .map((_, i) => {
                  const pt = getCoordinates(i, lvl);
                  return `${pt.x},${pt.y}`;
                })
                .join(" ");
              return (
                <polygon
                  key={lvlIdx}
                  points={points}
                  fill={lvlIdx % 2 === 0 ? "rgba(241, 245, 249, 0.6)" : "white"}
                  stroke="#CBD5E1"
                  strokeWidth="1"
                  strokeDasharray={lvlIdx === levels.length - 1 ? "none" : "3,3"}
                />
              );
            })}

            {/* Axis Lines radiating from center */}
            {Array.from({ length: totalAxes }).map((_, i) => {
              const outerPt = getCoordinates(i, 1.0);
              return (
                <line
                  key={i}
                  x1={center}
                  y1={center}
                  x2={outerPt.x}
                  y2={outerPt.y}
                  stroke="#94A3B8"
                  strokeWidth="1"
                  strokeOpacity="0.6"
                />
              );
            })}

            {/* Student Score Filled Polygon */}
            <polygon
              points={dataPolygonPoints}
              fill="rgba(37, 99, 235, 0.25)"
              stroke="#2563EB"
              strokeWidth="2.5"
              className="transition-all duration-700 drop-shadow-md"
            />

            {/* Vertex Dots & Value Labels */}
            {axesData.map((axis, i) => {
              const pt = getCoordinates(i, axis.accuracy / 100);
              const labelPt = getCoordinates(i, 1.25);
              return (
                <g key={axis.key}>
                  {/* Glowing Vertex Dot */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5"
                    fill="#2563EB"
                    stroke="white"
                    strokeWidth="2"
                    className="shadow-sm"
                  />
                  {/* Axis Label at Periphery */}
                  <text
                    x={labelPt.x}
                    y={labelPt.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-[11px] font-black fill-slate-700"
                  >
                    {axis.name}
                  </text>
                  <text
                    x={labelPt.x}
                    y={labelPt.y + 13}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-[10px] font-mono font-extrabold fill-blue-600"
                  >
                    {axis.accuracy}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right (5 Cols): Diagnostic Insights & Recommended Actions */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Weakness Alert Box */}
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
            <div className="flex items-center gap-2 text-rose-800 font-black text-xs uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" /> Cần Cải Thiện Gấp:
            </div>
            <div className="text-sm font-black text-slate-900">
              {weakest.name} ({weakest.accuracy}%)
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tỷ lệ làm đúng ở phân môn này đang thấp nhất. Bạn nên dành 15-20 phút mỗi ngày vào <strong>Sổ Lỗi Sai</strong> để cày lại các câu bị mất điểm.
            </p>
            <Link
              href="/mistakes"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-800 pt-1"
            >
              Mở Sổ Lỗi Sai để ôn lại &rarr;
            </Link>
          </div>

          {/* Strength Box */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-black text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Thế Mạnh Của Bạn:
            </div>
            <div className="text-sm font-black text-slate-900">
              {strongest.name} ({strongest.accuracy}%)
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn đang giữ phong độ rất tốt ở phân môn này. Hãy duy trì giải ít nhất 1 đề/tuần để giữ vững phản xạ phòng thi!
            </p>
          </div>

          {/* Quick Category Level Table */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Chi tiết từng phân môn:
            </div>
            <div className="space-y-1.5">
              {axesData.map(axis => {
                const isActive = 
                  axis.key === "quant" || 
                  axis.key === "qual" || 
                  (selectedTrack === "english" && axis.key === "eng") ||
                  (selectedTrack === "natural-sci" && axis.key === "nat_sci") ||
                  (selectedTrack === "social-sci" && axis.key === "soc_sci");

                return (
                  <div 
                    key={axis.key} 
                    className={`flex items-center justify-between text-xs p-2.5 rounded-xl border transition-all ${
                      isActive 
                        ? "bg-blue-50/60 border-blue-200/80 shadow-2xs" 
                        : "bg-slate-50/50 border-slate-100 opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-800">{axis.name}</span>
                      {isActive ? (
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-100/70 px-1.5 py-0.2 rounded">Tổ hợp thi</span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-normal">Không tính</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-blue-700">{axis.accuracy}%</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                        axis.accuracy >= 75
                          ? "bg-emerald-100 text-emerald-800"
                          : axis.accuracy >= 50
                          ? "bg-blue-100 text-blue-800"
                          : "bg-rose-100 text-rose-800"
                      }`}>
                        {axis.accuracy >= 75 ? "Vững" : axis.accuracy >= 50 ? "Khá" : "Cần ôn"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
