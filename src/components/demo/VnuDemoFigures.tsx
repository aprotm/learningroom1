"use client";

import React from "react";

const MATH_FONT = "'KaTeX_Main', 'Times New Roman', Georgia, serif";

export function ProjectilePhysicsSvg() {
  return (
    <svg
      viewBox="0 0 360 190"
      className="w-full max-w-[360px] h-auto block ml-auto"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="Minh họa quỹ đạo đạn pháo, vectơ vận tốc v0, góc theta và tầm bắn R(theta)"
    >
      <defs>
        <marker id="vnu-vec-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 L 2.2 5 Z" fill="#141413" />
        </marker>
        <marker id="vnu-dim-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M 0 2 L 9 5 L 0 8 L 2 5 Z" fill="#0F4C5C" />
        </marker>
      </defs>

      {/* Ground baseline */}
      <line x1={18} y1={120} x2={342} y2={120} stroke="#141413" strokeWidth="1.5" />
      {/* Diagonal ground hatch */}
      {Array.from({ length: 28 }).map((_, i) => {
        const x = 42 + i * 9.5;
        return (
          <line key={i} x1={x} y1={120} x2={x - 5} y2={132} stroke="#57534E" strokeWidth="1" />
        );
      })}

      {/* Trajectory parabola */}
      <path d="M 40 120 Q 170 46 300 120" fill="none" stroke="#141413" strokeWidth="1.8" />

      {/* Velocity vector v0 */}
      <line x1={40} y1={120} x2={228} y2={28} stroke="#141413" strokeWidth="1.6" markerEnd="url(#vnu-vec-arrow)" />
      <text x={236} y={28} fontSize="15" fontStyle="italic" fill="#141413">
        v<tspan dy="3" fontSize="10.5" fontStyle="normal">0</tspan>
      </text>

      {/* Angle arc theta */}
      <path d="M 74 120 A 34 34 0 0 0 68 104" fill="none" stroke="#141413" strokeWidth="1.2" />
      <text x={80} y={113} fontSize="13.5" fontStyle="italic" fill="#141413">θ</text>

      {/* Vertical projection lines for R(theta) */}
      <line x1={40} y1={122} x2={40} y2={166} stroke="#0F4C5C" strokeWidth="1" strokeDasharray="3,2" />
      <line x1={300} y1={122} x2={300} y2={166} stroke="#0F4C5C" strokeWidth="1" strokeDasharray="3,2" />
      {/* Range dimension arrow */}
      <line x1={42} y1={156} x2={298} y2={156} stroke="#0F4C5C" strokeWidth="1.2" markerStart="url(#vnu-dim-arrow)" markerEnd="url(#vnu-dim-arrow)" />
      <text x={170} y={149} fontSize="13.5" textAnchor="middle" fill="#141413">
        R(<tspan fontStyle="italic">θ</tspan>)
      </text>

      {/* Start & end markers */}
      <circle cx={40} cy={120} r="4" fill="#3B82F6" stroke="#141413" strokeWidth="1.2" />
      <circle cx={300} cy={120} r="4" fill="#3B82F6" stroke="#141413" strokeWidth="1.2" />
    </svg>
  );
}

export function CubicFunctionGraphSvg() {
  // Exact cubic f(x) = x^3 - 3x + 1
  // Key points: (-2, -1), (-1, 3), (0, 1), (1, -1), (2, 3)
  const toX = (x: number) => 170 + x * 48;
  const toY = (y: number) => 178 - y * 40;

  const curvePts: string[] = [];
  for (let x = -2.18; x <= 2.18; x += 0.05) {
    const y = x * x * x - 3 * x + 1;
    if (y >= -1.85 && y <= 3.7) {
      curvePts.push(`${curvePts.length === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
    }
  }

  return (
    <svg
      viewBox="0 0 340 265"
      className="w-full max-w-[330px] h-auto block ml-auto"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="Đồ thị hàm bậc ba f(x) đi qua (-2;-1), (-1;3), (0;1), (1;-1), (2;3)"
    >
      <defs>
        <marker id="vnu-axis-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 9 5 L 0 8.5 L 2.2 5 Z" fill="#141413" />
        </marker>
      </defs>

      {/* Axes only — ZERO checkerboard grid */}
      <line x1={38} y1={toY(0)} x2={312} y2={toY(0)} stroke="#141413" strokeWidth="1.4" markerEnd="url(#vnu-axis-arrow)" />
      <line x1={toX(0)} y1={248} x2={toX(0)} y2={16} stroke="#141413" strokeWidth="1.4" markerEnd="url(#vnu-axis-arrow)" />

      {/* Axis labels */}
      <text x={318} y={toY(0) + 4} fontSize="14" fontStyle="italic" fill="#141413">x</text>
      <text x={toX(0) - 16} y={24} fontSize="14" fontStyle="italic" fill="#141413">y</text>
      <text x={toX(0) - 13} y={toY(0) + 15} fontSize="12.5" fontStyle="italic" fill="#141413">O</text>

      {/* Dashed projection guides */}
      <line x1={toX(-1)} y1={toY(0)} x2={toX(-1)} y2={toY(3)} stroke="#141413" strokeWidth="1.1" strokeDasharray="5,4" />
      <line x1={toX(-1)} y1={toY(3)} x2={toX(2)} y2={toY(3)} stroke="#141413" strokeWidth="1.1" strokeDasharray="5,4" />
      <line x1={toX(2)} y1={toY(0)} x2={toX(2)} y2={toY(3)} stroke="#141413" strokeWidth="1.1" strokeDasharray="5,4" />

      <line x1={toX(-2)} y1={toY(0)} x2={toX(-2)} y2={toY(-1)} stroke="#141413" strokeWidth="1.1" strokeDasharray="5,4" />
      <line x1={toX(-2)} y1={toY(-1)} x2={toX(1)} y2={toY(-1)} stroke="#141413" strokeWidth="1.1" strokeDasharray="5,4" />
      <line x1={toX(1)} y1={toY(0)} x2={toX(1)} y2={toY(-1)} stroke="#141413" strokeWidth="1.1" strokeDasharray="5,4" />

      {/* Single accent curve */}
      <path d={curvePts.join(" ")} fill="none" stroke="#9333EA" strokeWidth="2.1" strokeLinejoin="round" />

      {/* Key coordinate dots */}
      {[
        [-2, -1],
        [-1, 3],
        [0, 1],
        [1, -1],
        [2, 3],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={toX(cx)} cy={toY(cy)} r="2.9" fill="#9333EA" stroke="#141413" strokeWidth="0.8" />
      ))}

      {/* Non-overlapping staggered tick numbers */}
      <text x={toX(-2) - 6} y={toY(0) + 15} fontSize="12.5" textAnchor="end" fill="#141413">−2</text>
      <text x={toX(-1)} y={toY(0) + 15} fontSize="12.5" textAnchor="middle" fill="#141413">−1</text>
      <text x={toX(1)} y={toY(0) - 7} fontSize="12.5" textAnchor="middle" fill="#141413">1</text>
      <text x={toX(2)} y={toY(0) + 15} fontSize="12.5" textAnchor="middle" fill="#141413">2</text>

      <text x={toX(0) + 6} y={toY(3) - 6} fontSize="12.5" fill="#141413">3</text>
      <text x={toX(0) + 6} y={toY(2) + 4} fontSize="12.5" fill="#141413">2</text>
      <text x={toX(0) + 6} y={toY(1) + 4} fontSize="12.5" fill="#141413">1</text>
      <text x={toX(0) - 6} y={toY(-1) + 14} fontSize="12.5" textAnchor="end" fill="#141413">−1</text>
    </svg>
  );
}

export function MathScoreBarChartSvg() {
  const data = [
    { score: 4, count: 2 },
    { score: 5, count: 3 },
    { score: 6, count: 5 },
    { score: 7, count: 11 },
    { score: 8, count: 10 },
    { score: 9, count: 6 },
    { score: 10, count: 3 },
  ];

  const yMin = 178;
  const yScale = 11.2; // 12 * 11.2 = 134.4
  const ticks = [0, 2, 4, 6, 8, 10, 12];

  return (
    <svg
      viewBox="0 0 360 225"
      className="w-full max-w-[360px] h-auto block ml-auto"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="Biểu đồ cột Kết quả kiểm tra môn Toán"
    >
      {/* Title */}
      <text x={198} y={22} fontSize="15" textAnchor="middle" fontWeight="600" fill="#141413">
        Kết quả kiểm tra môn Toán
      </text>

      {/* Horizontal-only subtle gridlines — ZERO vertical gridlines */}
      {ticks.map((t) => {
        const y = yMin - t * yScale;
        return (
          <g key={t}>
            <line x1={58} y1={y} x2={342} y2={y} stroke={t === 0 ? "#9CA3AF" : "#E5E7EB"} strokeWidth="1" />
            <text x={50} y={y + 4} fontSize="11.5" textAnchor="end" fill="#374151">{t}</text>
          </g>
        );
      })}

      {/* Bars + direct red data labels above each bar */}
      {data.map((d, i) => {
        const barW = 13;
        const cx = 78 + i * 40;
        const h = d.count * yScale;
        const y = yMin - h;
        return (
          <g key={d.score}>
            <rect x={cx - barW / 2} y={y} width={barW} height={h} fill="#15803D" />
            <text x={cx} y={y - 6} fontSize="12" fontWeight="700" textAnchor="middle" fill="#B91C1C">
              {d.count}
            </text>
            <text x={cx} y={yMin + 17} fontSize="12" textAnchor="middle" fill="#141413">
              {d.score}
            </text>
          </g>
        );
      })}

      {/* Axis titles */}
      <text x={200} y={216} fontSize="12.5" textAnchor="middle" fill="#374151">
        Điểm kiểm tra
      </text>
      <text
        x={18}
        y={112}
        fontSize="12.5"
        textAnchor="middle"
        fill="#374151"
        transform="rotate(-90 18 112)"
      >
        Số học sinh
      </text>
    </svg>
  );
}
