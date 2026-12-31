"use client";

import React, { useState } from "react";
import { MathText } from "@/components/ui/MathText";

const MATH_FONT = "'KaTeX_Main', 'Times New Roman', Georgia, serif";

function AxisArrowDef({ id, color = "#141413" }: { id: string; color?: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 1.5 L 9 5 L 0 8.5 L 2.2 5 Z" fill={color} />
    </marker>
  );
}

const vnNum = (val: number, digits = 1) =>
  val.toFixed(digits).replace(".", ",").replace(/,0+$/, "");

export function LinearProgrammingSimulator() {
  const [cValue, setCValue] = useState<number>(12);
  const toX = (x: number) => 56 + x * 62;
  const toY = (y: number) => 266 - y * 44;
  const isOptimal = Math.abs(cValue - 17) < 0.01;
  const isOutside = cValue > 17;

  const vertices = [
    { label: "$O(0;0)$", short: "O", x: 0, y: 0, value: 0 },
    { label: "$A(2;0)$", short: "A", x: 2, y: 0, value: 10 },
    { label: "$C(0;4)$", short: "C", x: 0, y: 4, value: 16 },
    { label: "$I(1;3)$", short: "I", x: 1, y: 3, value: 17 },
  ];

  const polygonPoints = vertices
    .map((v) => `${toX(v.x)},${toY(v.y)}`)
    .join(" ");

  // Reorder polygon vertices counter-clockwise: O -> A -> I -> C
  const polyOrdered = [
    `${toX(0)},${toY(0)}`,
    `${toX(2)},${toY(0)}`,
    `${toX(1)},${toY(3)}`,
    `${toX(0)},${toY(4)}`,
  ].join(" ");

  const lineX1 = -0.15;
  const lineX2 = Math.min(cValue / 5 + 0.15, 4.35);

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 bg-white rounded-xl border border-[#E6E2D8] p-2">
          <svg
            viewBox="0 0 360 310"
            className="w-full h-auto block"
            style={{ fontFamily: MATH_FONT }}
            role="img"
            aria-label="Đồ thị miền nghiệm tứ giác OAIC và đường mức 5x cộng 4y bằng C"
          >
            <defs>
              <AxisArrowDef id="lp-arrow" />
              <clipPath id="lp-quad-clip">
                <rect x={toX(-0.05)} y={toY(4.9)} width={toX(4.25) - toX(-0.05)} height={toY(-0.05) - toY(4.9)} />
              </clipPath>
            </defs>

            {/* Subtle grid */}
            {[1, 2, 3, 4].map((gx) => (
              <line key={`gx-${gx}`} x1={toX(gx)} y1={toY(0)} x2={toX(gx)} y2={toY(4.7)} stroke="#EFECE4" strokeWidth="1" />
            ))}
            {[1, 2, 3, 4].map((gy) => (
              <line key={`gy-${gy}`} x1={toX(0)} y1={toY(gy)} x2={toX(4.1)} y2={toY(gy)} stroke="#EFECE4" strokeWidth="1" />
            ))}

            {/* Axes with stealth arrows */}
            <line x1={toX(-0.35)} y1={toY(0)} x2={toX(4.3)} y2={toY(0)} stroke="#141413" strokeWidth="1.4" markerEnd="url(#lp-arrow)" />
            <line x1={toX(0)} y1={toY(-0.4)} x2={toX(0)} y2={toY(5.05)} stroke="#141413" strokeWidth="1.4" markerEnd="url(#lp-arrow)" />
            <text x={toX(4.38)} y={toY(0) + 4} fontSize="14" fontStyle="italic" fill="#141413">x</text>
            <text x={toX(0) - 16} y={toY(5.05) + 4} fontSize="14" fontStyle="italic" fill="#141413">y</text>

            {/* Clean axis tick numbers */}
            {[1, 2, 3].map((n) => (
              <text key={`nx-${n}`} x={toX(n)} y={toY(0) + 17} fontSize="12" textAnchor="middle" fill="#57534E" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="3">{n}</text>
            ))}
            {[1, 2, 3, 4].map((n) => (
              <text key={`ny-${n}`} x={toX(0) - 11} y={toY(n) + 4} fontSize="12" textAnchor="end" fill="#57534E" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="3">{n}</text>
            ))}

            {/* Clipped boundary lines so nothing cuts through tick digits */}
            <g clipPath="url(#lp-quad-clip)">
              <line x1={toX(0)} y1={toY(6)} x2={toX(2)} y2={toY(0)} stroke="#78716C" strokeWidth="1" strokeDasharray="4,3" />
              <line x1={toX(0)} y1={toY(4)} x2={toX(4)} y2={toY(0)} stroke="#78716C" strokeWidth="1" strokeDasharray="4,3" />
              <polygon points={polyOrdered} fill="#059669" fillOpacity="0.13" stroke="#047857" strokeWidth="1.9" strokeLinejoin="round" />
              <line
                x1={toX(lineX1)}
                y1={toY((cValue - 5 * lineX1) / 4)}
                x2={toX(lineX2)}
                y2={toY((cValue - 5 * lineX2) / 4)}
                stroke={isOutside ? "#C96442" : isOptimal ? "#047857" : "#141413"}
                strokeWidth={isOptimal ? "2.4" : "1.8"}
                strokeDasharray={isOutside ? "5,4" : undefined}
              />
            </g>

            {/* Well-separated vertex labels */}
            {vertices.map((v) => {
              const hit = Math.abs(v.value - cValue) < 0.05;
              const isBest = v.short === "I";
              const dx = v.short === "O" ? -14 : v.short === "C" ? 10 : v.short === "A" ? 10 : 10;
              const dy = v.short === "O" ? 16 : v.short === "C" ? -6 : v.short === "A" ? -9 : -7;
              return (
                <g key={v.short}>
                  <circle
                    cx={toX(v.x)}
                    cy={toY(v.y)}
                    r={hit ? 5.2 : 3.8}
                    fill={isBest && isOptimal ? "#047857" : hit ? "#C96442" : "#FFFFFF"}
                    stroke={isBest ? "#047857" : "#141413"}
                    strokeWidth="1.7"
                  />
                  <text
                    x={toX(v.x) + dx}
                    y={toY(v.y) + dy}
                    fontSize="13.5"
                    fontStyle="italic"
                    fontWeight={isBest ? "700" : "500"}
                    fill={isBest ? "#065F46" : "#141413"}
                    paintOrder="stroke fill"
                    stroke="#ffffff"
                    strokeWidth="3"
                  >
                    {v.short}
                  </text>
                </g>
              );
            })}
            <title>{polygonPoints}</title>
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3.5">
          <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-sm text-[#141413]">
            <MathText text={`Đường mức: $5x + 4y = ${vnNum(cValue)}$`} />
          </div>

          <div className="space-y-1.5 no-print">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
              <label htmlFor="lp-c-slider">Dịch chuyển giá trị</label>
              <span className="font-mono tabular-nums text-[#047857]">C = {vnNum(cValue)}</span>
            </div>
            <input
              id="lp-c-slider"
              type="range"
              min={0}
              max={20}
              step={0.5}
              value={cValue}
              onChange={(e) => setCValue(parseFloat(e.target.value))}
              className="w-full accent-[#047857] cursor-pointer"
            />
          </div>

          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed border ${
              isOutside
                ? "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"
                : isOptimal
                ? "bg-[#EBF5F0] border-[#059669]/30 text-[#065F46]"
                : "bg-white border-[#E6E2D8] text-[#57534E]"
            }`}
          >
            {isOutside ? (
              <MathText text="Đường mức đã rời khỏi miền đa giác $OAIC$ — không còn điểm chung hợp lệ." />
            ) : isOptimal ? (
              <MathText text="Đạt giá trị lớn nhất tại đỉnh $I(1;3)$: $F(I) = 17$." />
            ) : (
              <MathText text="Đường mức đang cắt miền $OAIC$. Kéo đến $C = 17$ để chạm đỉnh rời cuối cùng." />
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {vertices.map((v) => {
              const active = Math.abs(cValue - v.value) < 0.05;
              return (
                <button
                  key={v.short}
                  type="button"
                  onClick={() => setCValue(v.value)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-[#047857] border-[#047857] text-white"
                      : "bg-white border-[#E6E2D8] text-[#141413] hover:border-[#047857]/50"
                  }`}
                >
                  <div className="font-semibold">
                    <MathText text={v.label} />
                  </div>
                  <div className={`font-mono tabular-nums ${active ? "text-emerald-100" : "text-[#57534E]"}`}>
                    F = {v.value}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SequenceConvergenceSimulator() {
  const [q, setQ] = useState<number>(1 / 3);
  const u1 = 6;
  const sInf = u1 / (1 - q);
  const terms = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
    n,
    sn: u1 * ((1 - Math.pow(q, n)) / (1 - q)),
  }));
  const maxVal = Math.max(sInf * 1.25, ...terms.map((t) => Math.abs(t.sn)), 10);
  const toY = (v: number) => 222 - (v / maxVal) * 182;

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 bg-white rounded-xl border border-[#E6E2D8] p-2">
          <svg
            viewBox="0 0 360 256"
            className="w-full h-auto block"
            style={{ fontFamily: MATH_FONT }}
            role="img"
            aria-label="Biểu đồ hội tụ tổng riêng cấp số nhân lùi vô hạn"
          >
            <defs>
              <AxisArrowDef id="seq-arrow" />
            </defs>
            <line x1={38} y1={222} x2={344} y2={222} stroke="#141413" strokeWidth="1.4" markerEnd="url(#seq-arrow)" />
            <line x1={38} y1={222} x2={38} y2={16} stroke="#141413" strokeWidth="1.4" markerEnd="url(#seq-arrow)" />
            <text x={28} y={24} fontSize="13" fontStyle="italic" fill="#141413">S</text>
            <text x={346} y={226} fontSize="13" fontStyle="italic" fill="#141413">n</text>

            <line x1={38} y1={toY(sInf)} x2={334} y2={toY(sInf)} stroke="#C96442" strokeWidth="1.6" strokeDasharray="5,4" />
            <text x={332} y={Math.max(toY(sInf) - 7, 18)} fontSize="12" fontStyle="italic" textAnchor="end" fontWeight="700" fill="#9A4326">
              S<tspan dy="3" fontSize="9" fontStyle="normal">∞</tspan><tspan dy="-3" fontStyle="normal"> = {vnNum(sInf, 2)}</tspan>
            </text>

            {terms.map((t, i) => {
              const x = 52 + i * 34;
              const y = toY(Math.max(t.sn, 0));
              const h = Math.max(222 - y, 2);
              return (
                <g key={t.n}>
                  <rect x={x} y={y} width={22} height={h} rx="3" fill="#047857" fillOpacity={0.28 + i * 0.08} />
                  <text x={x + 11} y={239} fontSize="11.5" fontStyle="italic" textAnchor="middle" fill="#57534E">
                    S<tspan dy="2.5" fontSize="8.5" fontStyle="normal">{t.n}</tspan>
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3.5">
          <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-sm text-[#141413]">
            <MathText text={`$u_1 = 6,\\quad q = ${vnNum(q, 2)}$`} />
          </div>

          <div className="space-y-1.5 no-print">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
              <label htmlFor="seq-q-slider">Thay đổi công bội</label>
              <span className="font-mono tabular-nums text-[#047857]">q = {vnNum(q, 2)}</span>
            </div>
            <input
              id="seq-q-slider"
              type="range"
              min={-0.6}
              max={0.7}
              step={0.05}
              value={q}
              onChange={(e) => setQ(parseFloat(e.target.value))}
              className="w-full accent-[#047857] cursor-pointer"
            />
          </div>

          <div className="rounded-xl bg-[#EBF5F0] border border-[#059669]/25 p-3.5 text-xs text-[#065F46] space-y-1">
            <div>
              <MathText text={`Giới hạn: $S_\\infty = \\dfrac{u_1}{1-q} = ${vnNum(sInf, 2)}$`} />
            </div>
            <div>
              <MathText text={`Tổng riêng thứ 8: $S_8 = ${vnNum(terms[7].sn, 2)}$`} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "$q = -\\frac{1}{2}$", val: -0.5 },
              { label: "$q = \\frac{1}{3}$", val: 1 / 3 },
              { label: "$q = \\frac{1}{2}$", val: 0.5 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setQ(p.val)}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-[#E6E2D8] hover:border-[#047857]/50 text-xs font-semibold text-[#141413] cursor-pointer"
              >
                <MathText text={p.label} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function VDiagramSimulator() {
  const [tValue, setTValue] = useState<number>(1);
  const toX = (x: number) => 180 + x * 56;
  const toY = (y: number) => 190 - y * 46;
  const isTangent = Math.abs(tValue - -1) < 0.01;
  const isAbove = tValue > -1;
  const rootAbs = isAbove ? Math.sqrt(tValue + 1) : 0;

  const pathPoints: string[] = [];
  for (let x = -2.05; x <= 2.06; x += 0.08) {
    pathPoints.push(`${x === -2.05 ? "M" : "L"}${toX(x).toFixed(1)},${toY(x * x - 1).toFixed(1)}`);
  }

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 bg-white rounded-xl border border-[#E6E2D8] p-2">
          <svg
            viewBox="0 0 360 300"
            className="w-full h-auto block"
            style={{ fontFamily: MATH_FONT }}
            role="img"
            aria-label="Đồ thị parabol u(x) bằng x bình phương trừ 1 và đường ngang t bằng t0"
          >
            <defs>
              <AxisArrowDef id="v-arrow" />
              <AxisArrowDef id="v-green-arrow" color="#047857" />
            </defs>

            {/* Axes Ox, Ot */}
            <line x1={26} y1={toY(0)} x2={334} y2={toY(0)} stroke="#141413" strokeWidth="1.4" markerEnd="url(#v-arrow)" />
            <line x1={toX(0)} y1={280} x2={toX(0)} y2={20} stroke="#141413" strokeWidth="1.4" markerEnd="url(#v-arrow)" />
            <text x={340} y={toY(0) + 4} fontSize="14" fontStyle="italic" fill="#141413">x</text>
            <text x={toX(0) + 9} y={24} fontSize="14" fontStyle="italic" fill="#141413">t</text>
            <text x={toX(0) - 14} y={toY(0) + 15} fontSize="12" fontStyle="italic" fill="#57534E">O</text>

            {/* Vertex coordinate tick */}
            <text x={toX(0) - 20} y={toY(-1) + 4} fontSize="11.5" textAnchor="end" fill="#57534E" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="3">−1</text>
            <text x={toX(0)} y={toY(-1) + 22} fontSize="11.5" textAnchor="middle" fill="#57534E" paintOrder="stroke fill" stroke="#ffffff" strokeWidth="3">(0; −1)</text>

            {/* Parabola */}
            <path d={pathPoints.join(" ")} fill="none" stroke="#141413" strokeWidth="2.1" strokeLinejoin="round" />

            {/* Horizontal line t = t_0 */}
            <line
              x1={26}
              y1={toY(tValue)}
              x2={330}
              y2={toY(tValue)}
              stroke={isTangent ? "#C96442" : isAbove ? "#047857" : "#78716C"}
              strokeWidth="1.8"
              strokeDasharray="6,4"
            />
            <text
              x={32}
              y={toY(tValue) - 7}
              fontSize="12.5"
              fontStyle="italic"
              fontWeight="700"
              fill={isTangent ? "#9A4326" : isAbove ? "#047857" : "#57534E"}
              paintOrder="stroke fill"
              stroke="#ffffff"
              strokeWidth="3"
            >
              t = {vnNum(tValue, 2)}
            </text>

            {/* V-shaped arrows to piercing intersections */}
            {isAbove && (
              <>
                <line x1={toX(0)} y1={toY(tValue) - 18} x2={toX(-rootAbs) + 3} y2={toY(tValue) - 4} stroke="#047857" strokeWidth="1.2" markerEnd="url(#v-green-arrow)" />
                <line x1={toX(0)} y1={toY(tValue) - 18} x2={toX(rootAbs) - 3} y2={toY(tValue) - 4} stroke="#047857" strokeWidth="1.2" markerEnd="url(#v-green-arrow)" />
                <circle cx={toX(-rootAbs)} cy={toY(tValue)} r="4.8" fill="#047857" stroke="#FFFFFF" strokeWidth="1.4" />
                <circle cx={toX(rootAbs)} cy={toY(tValue)} r="4.8" fill="#047857" stroke="#FFFFFF" strokeWidth="1.4" />
                <line x1={toX(-rootAbs)} y1={toY(tValue) + 5} x2={toX(-rootAbs)} y2={toY(0)} stroke="#059669" strokeWidth="1.1" strokeDasharray="3,3" />
                <line x1={toX(rootAbs)} y1={toY(tValue) + 5} x2={toX(rootAbs)} y2={toY(0)} stroke="#059669" strokeWidth="1.1" strokeDasharray="3,3" />
              </>
            )}

            {isTangent && (
              <g>
                <circle cx={toX(0)} cy={toY(-1)} r="8.5" fill="#FBF2EE" stroke="#C96442" strokeWidth="2" />
                <line x1={toX(0) - 3.5} y1={toY(-1) - 3.5} x2={toX(0) + 3.5} y2={toY(-1) + 3.5} stroke="#9A4326" strokeWidth="1.8" />
                <line x1={toX(0) + 3.5} y1={toY(-1) - 3.5} x2={toX(0) - 3.5} y2={toY(-1) + 3.5} stroke="#9A4326" strokeWidth="1.8" />
              </g>
            )}
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3.5">
          <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-sm text-[#141413]">
            <MathText text={`$u(x) = x^2 - 1,\\quad t = ${vnNum(tValue, 2)}$`} />
          </div>

          <div className="space-y-1.5 no-print">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
              <label htmlFor="v-t-slider">Vị trí đường ngang</label>
              <span className="font-mono tabular-nums text-[#047857]">t = {vnNum(tValue, 2)}</span>
            </div>
            <input
              id="v-t-slider"
              type="range"
              min={-2}
              max={3}
              step={0.25}
              value={tValue}
              onChange={(e) => setTValue(parseFloat(e.target.value))}
              className="w-full accent-[#047857] cursor-pointer"
            />
          </div>

          <div
            className={`rounded-xl px-4 py-3 text-xs leading-relaxed border space-y-1 ${
              isTangent
                ? "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"
                : isAbove
                ? "bg-[#EBF5F0] border-[#059669]/30 text-[#065F46]"
                : "bg-white border-[#E6E2D8] text-[#57534E]"
            }`}
          >
            <div className="font-bold text-sm">
              {isTangent
                ? "Bẫy điểm chạm tại đỉnh (0; −1)"
                : isAbove
                ? "Cắt xuyên tại 2 điểm phân biệt"
                : "Không giao với đồ thị u(x)"}
            </div>
            <div>
              {isTangent ? (
                <MathText text="Gạch ở Bước 3 (nghiệm kép). Cực trị này đã tính 1 lần ở Bước 4 qua $u'(x) = 2x = 0$." />
              ) : isAbove ? (
                <MathText text={`Đóng góp $+2$ cực trị ở Bước 3 (tại $x = \\pm ${vnNum(rootAbs, 2)}$).`} />
              ) : (
                <MathText text="Đóng góp $+0$ cực trị ở Bước 3." />
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "Không cắt (-1,5)", val: -1.5 },
              { label: "Bẫy chạm (-1)", val: -1 },
              { label: "Cắt xuyên (1)", val: 1 },
            ].map((p) => {
              const active = Math.abs(tValue - p.val) < 0.01;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setTValue(p.val)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active ? "bg-[#047857] border-[#047857] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BarycenterSimulator() {
  const [preset, setPreset] = useState<"tdm" | "neg" | "mid">("tdm");
  const cfg =
    preset === "tdm"
      ? { a: 3, b: -1, c: 2 }
      : preset === "neg"
      ? { a: 1, b: -2, c: -1 }
      : { a: 1, b: 1, c: 1 };

  const k = cfg.a + cfg.b + cfg.c;
  const A = { x: 82, y: 210 };
  const B = { x: 288, y: 210 };
  const C = { x: 178, y: 54 };
  const rawIx = (cfg.a * A.x + cfg.b * B.x + cfg.c * C.x) / k;
  const rawIy = (cfg.a * A.y + cfg.b * B.y + cfg.c * C.y) / k;
  const Ix = Math.min(Math.max(rawIx, 28), 332);
  const Iy = Math.min(Math.max(rawIy, 28), 232);

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 bg-white rounded-xl border border-[#E6E2D8] p-2">
          <svg
            viewBox="0 0 360 260"
            className="w-full h-auto block"
            style={{ fontFamily: MATH_FONT }}
            role="img"
            aria-label="Tam giác ABC và điểm tâm tỉ cự I"
          >
            <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} fill="#FFFFFF" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
            <line x1={A.x} y1={A.y} x2={Ix} y2={Iy} stroke="#141413" strokeWidth="1.15" strokeDasharray="5,4" />
            <line x1={B.x} y1={B.y} x2={Ix} y2={Iy} stroke="#141413" strokeWidth="1.15" strokeDasharray="5,4" />
            <line x1={C.x} y1={C.y} x2={Ix} y2={Iy} stroke="#141413" strokeWidth="1.15" strokeDasharray="5,4" />
            <circle cx={A.x} cy={A.y} r="3.2" fill="#141413" />
            <text x={A.x - 16} y={A.y + 18} fontSize="14" fontStyle="italic" fill="#141413">A</text>
            <circle cx={B.x} cy={B.y} r="3.2" fill="#141413" />
            <text x={B.x + 8} y={B.y + 18} fontSize="14" fontStyle="italic" fill="#141413">B</text>
            <circle cx={C.x} cy={C.y} r="3.2" fill="#141413" />
            <text x={C.x} y={C.y - 12} fontSize="14" fontStyle="italic" textAnchor="middle" fill="#141413">C</text>
            <circle cx={Ix} cy={Iy} r="4.2" fill="#141413" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x={Ix + 10} y={Iy + 5} fontSize="14" fontStyle="italic" fontWeight="700" fill="#141413">I</text>
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3">
          <div className="rounded-xl bg-white border border-[#E6E2D8] px-3 py-2.5 text-center text-xs text-[#141413]">
            <MathText text={`$${cfg.a}\\overrightarrow{IA} ${cfg.b >= 0 ? "+" : "-"} ${Math.abs(cfg.b)}\\overrightarrow{IB} ${cfg.c >= 0 ? "+" : "-"} ${Math.abs(cfg.c)}\\overrightarrow{IC} = \\overrightarrow{0}$`} />
          </div>

          <div className="flex flex-col gap-2">
            {(["tdm", "mid", "neg"] as const).map((key) => {
              const txt =
                key === "tdm"
                  ? "Hệ số hỗn hợp: $(\\alpha;\\beta;\\gamma) = (3;-1;2)$"
                  : key === "mid"
                  ? "Trọng tâm: $(\\alpha;\\beta;\\gamma) = (1;1;1)$"
                  : "Hệ số âm: $(\\alpha;\\beta;\\gamma) = (1;-2;-1)$";
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold cursor-pointer ${
                    active ? "bg-[#047857] border-[#047857] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
                  }`}
                >
                  <MathText text={txt} />
                </button>
              );
            })}
          </div>

          <div className={`rounded-xl border p-3.5 text-xs leading-relaxed ${k > 0 ? "bg-[#EBF5F0] border-[#059669]/25 text-[#065F46]" : "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"}`}>
            <MathText
              text={
                k > 0
                  ? `Tổng hệ số $k = ${k} > 0$: $T = ${k}MI^2 + T(I)$ đạt **giá trị nhỏ nhất** khi $M \\equiv I$.`
                  : `Tổng hệ số $k = ${k} < 0$: $T = ${k}MI^2 + T(I)$ đạt **giá trị lớn nhất** khi $M \\equiv I$.`
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function IntegralAreaSimulator() {
  const [absMode, setAbsMode] = useState<boolean>(true);
  const toX = (x: number) => 145 + x * 78;
  const toY = (y: number) => 172 - y * 44;

  const curve: string[] = [];
  for (let x = -1.25; x <= 2.15; x += 0.07) {
    curve.push(`${x === -1.25 ? "M" : "L"}${toX(x).toFixed(1)},${toY(x * x - 1).toFixed(1)}`);
  }
  const negFill = [`M${toX(-1)},${toY(0)}`];
  for (let x = -1; x <= 1.01; x += 0.07) {
    negFill.push(`L${toX(x).toFixed(1)},${toY(x * x - 1).toFixed(1)}`);
  }
  negFill.push(`L${toX(1)},${toY(0)} Z`);

  const posFill = [`M${toX(1)},${toY(0)}`];
  for (let x = 1; x <= 2.01; x += 0.07) {
    posFill.push(`L${toX(x).toFixed(1)},${toY(x * x - 1).toFixed(1)}`);
  }
  posFill.push(`L${toX(2)},${toY(0)} Z`);

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 bg-white rounded-xl border border-[#E6E2D8] p-2">
          <svg
            viewBox="0 0 360 250"
            className="w-full h-auto block"
            style={{ fontFamily: MATH_FONT }}
            role="img"
            aria-label="So sánh tích phân đại số và diện tích hình phẳng của y bằng x bình phương trừ 1"
          >
            <defs>
              <AxisArrowDef id="int-arrow" />
            </defs>
            <path d={negFill.join(" ")} fill={absMode ? "#059669" : "#C96442"} fillOpacity="0.2" />
            <path d={posFill.join(" ")} fill="#059669" fillOpacity="0.2" />
            <line x1={26} y1={toY(0)} x2={338} y2={toY(0)} stroke="#141413" strokeWidth="1.4" markerEnd="url(#int-arrow)" />
            <line x1={toX(0)} y1={232} x2={toX(0)} y2={20} stroke="#141413" strokeWidth="1.4" markerEnd="url(#int-arrow)" />
            <path d={curve.join(" ")} fill="none" stroke="#141413" strokeWidth="2.1" strokeLinejoin="round" />

            <text x={342} y={toY(0) + 4} fontSize="13.5" fontStyle="italic" fill="#141413">x</text>
            <text x={toX(0) + 8} y={24} fontSize="13.5" fontStyle="italic" fill="#141413">y</text>
            <text x={toX(0) - 13} y={toY(0) - 6} fontSize="12" fontStyle="italic" fill="#57534E">O</text>
            <text x={toX(-1) - 14} y={toY(0) - 6} fontSize="12" fill="#57534E">−1</text>
            <text x={toX(1)} y={toY(0) + 16} fontSize="12" textAnchor="middle" fill="#57534E">1</text>
            <text x={toX(2)} y={toY(0) + 16} fontSize="12" textAnchor="middle" fill="#57534E">2</text>

            <text x={toX(0) + 22} y={toY(-0.45)} fontSize="12" fontWeight="700" fill={absMode ? "#065F46" : "#9A4326"}>
              {absMode ? "+4/3" : "−4/3"}
            </text>
            <text x={toX(1.62)} y={toY(0.75)} fontSize="12" textAnchor="middle" fontWeight="700" fill="#065F46">
              +4/3
            </text>
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setAbsMode(true)}
              className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold cursor-pointer ${
                absMode ? "bg-[#047857] border-[#047857] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
              }`}
            >
              <MathText text="Diện tích: $\int_{-1}^{2} |x^2 - 1|\,dx$" />
            </button>
            <button
              type="button"
              onClick={() => setAbsMode(false)}
              className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold cursor-pointer ${
                !absMode ? "bg-[#C96442] border-[#C96442] text-white" : "bg-white border-[#E6E2D8] text-[#141413]"
              }`}
            >
              <MathText text="Tích phân đại số: $\int_{-1}^{2} (x^2 - 1)\,dx$" />
            </button>
          </div>
          <div className={`rounded-xl border p-3.5 text-xs leading-relaxed ${absMode ? "bg-[#EBF5F0] border-[#059669]/25 text-[#065F46]" : "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"}`}>
            <MathText
              text={
                absMode
                  ? "Kết quả: $\\dfrac{4}{3} + \\dfrac{4}{3} = \\dfrac{8}{3}$. Tách cận tại $x = 1$ để giữ diện tích luôn dương."
                  : "Kết quả: $-\\dfrac{4}{3} + \\dfrac{4}{3} = 0$. Miền dưới trục hoành mang dấu âm nên triệt tiêu miền dương."
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function BayesTreeSimulator() {
  const [pA, setPA] = useState<number>(0.4);
  const [pBgA, setPBgA] = useState<number>(0.8);
  const [pBgNotA, setPBgNotA] = useState<number>(0.2);

  const pNotA = 1 - pA;
  const pAB = pA * pBgA;
  const pNotAB = pNotA * pBgNotA;
  const pB = pAB + pNotAB;
  const pAgB = pB > 0 ? pAB / pB : 0;

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 bg-white rounded-xl border border-[#E6E2D8] p-3">
          <svg
            viewBox="0 0 360 212"
            className="w-full h-auto block"
            style={{ fontFamily: MATH_FONT }}
            role="img"
            aria-label="Sơ đồ cây xác suất toàn phần và công thức Bayes"
          >
            <circle cx={26} cy={106} r="4.5" fill="#141413" />
            <line x1={30} y1={106} x2={140} y2={52} stroke="#047857" strokeWidth="1.9" />
            <line x1={30} y1={106} x2={140} y2={160} stroke="#78716C" strokeWidth="1.6" />
            <text
              x={106}
              y={52}
              textAnchor="end"
              fontSize="12"
              fontStyle="italic"
              fontWeight="700"
              fill="#047857"
            >
              P(A) = {vnNum(pA, 2)}
            </text>
            <text
              x={106}
              y={170}
              textAnchor="end"
              fontSize="12"
              fontStyle="italic"
              fill="#57534E"
            >
              P(Ā) = {vnNum(pNotA, 2)}
            </text>

            <line x1={146} y1={52} x2={288} y2={28} stroke="#047857" strokeWidth="1.8" />
            <line x1={146} y1={52} x2={288} y2={78} stroke="#C96442" strokeWidth="1.2" strokeDasharray="4,3" />
            <text x={198} y={25} fontSize="12" fontStyle="italic" fill="#065F46">B|A: {vnNum(pBgA, 2)}</text>
            <text x={294} y={32} fontSize="12" fontWeight="700" fill="#047857">{vnNum(pAB, 2)}</text>

            <line x1={146} y1={160} x2={288} y2={132} stroke="#047857" strokeWidth="1.5" />
            <line x1={146} y1={160} x2={288} y2={184} stroke="#C96442" strokeWidth="1.2" strokeDasharray="4,3" />
            <text x={196} y={129} fontSize="12" fontStyle="italic" fill="#57534E">B|Ā: {vnNum(pBgNotA, 2)}</text>
            <text x={294} y={136} fontSize="12" fontWeight="700" fill="#141413">{vnNum(pNotAB, 2)}</text>
          </svg>
        </div>

        <div className="md:col-span-5 space-y-3 text-xs">
          <div className="space-y-1 no-print">
            <div className="flex justify-between font-semibold">
              <MathText text="$P(A)$" />
              <span className="font-mono text-[#047857]">{vnNum(pA, 2)}</span>
            </div>
            <div className="flex items-center min-h-[44px]">
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.05}
                value={pA}
                aria-label="Xác suất P(A)"
                onChange={(e) => setPA(parseFloat(e.target.value))}
                className="w-full accent-[#047857]"
              />
            </div>
          </div>
          <div className="space-y-1 no-print">
            <div className="flex justify-between font-semibold">
              <MathText text="$P(B \mid A)$" />
              <span className="font-mono text-[#047857]">{vnNum(pBgA, 2)}</span>
            </div>
            <div className="flex items-center min-h-[44px]">
              <input
                type="range"
                min={0.1}
                max={0.95}
                step={0.05}
                value={pBgA}
                aria-label="Xác suất điều kiện P(B khi A)"
                onChange={(e) => setPBgA(parseFloat(e.target.value))}
                className="w-full accent-[#047857]"
              />
            </div>
          </div>
          <div className="space-y-1 no-print">
            <div className="flex justify-between font-semibold">
              <MathText text="$P(B \mid \bar{A})$" />
              <span className="font-mono text-[#047857]">{vnNum(pBgNotA, 2)}</span>
            </div>
            <div className="flex items-center min-h-[44px]">
              <input
                type="range"
                min={0.05}
                max={0.9}
                step={0.05}
                value={pBgNotA}
                aria-label="Xác suất điều kiện P(B khi không A)"
                onChange={(e) => setPBgNotA(parseFloat(e.target.value))}
                className="w-full accent-[#047857]"
              />
            </div>
          </div>
          <div className="rounded-xl bg-[#EBF5F0] border border-[#059669]/25 p-3 text-[#065F46] space-y-1">
            <div><MathText text={`Toàn phần: $P(B) = ${vnNum(pB, 3)}$`} /></div>
            <div><MathText text={`Bayes: $P(A \\mid B) = ${vnNum(pAgB * 100, 1)}\\%$`} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
