"use client";

import React, { useId, useState } from "react";
import dynamic from "next/dynamic";
import { MathText } from "@/components/ui/MathText";
import { Lesson3DStage, type CameraPresetOption } from "../Lesson3DStage";
import { AxisArrowDef, MATH_FONT, vnNum } from "../svgMathShared";
import type { LinearProgrammingCameraPreset } from "./LinearProgramming3DScene";

const LP_CAMERA_PRESETS: CameraPresetOption[] = [
  { id: "iso", label: "Toàn cảnh 3D" },
  { id: "top", label: "Chiếu xuống Oxy" },
  { id: "peak", label: "Góc nhìn đỉnh I" },
];

const LP_LEGEND_ITEMS = [
  { label: "Miền lăng trụ OAIC", colorHex: "#059669" },
  { label: "Mặt phẳng mức z = C", colorHex: "#57534E" },
  { label: "Vượt đỉnh (C > 17)", colorHex: "#C96442" },
] as const;

const LP_VERTICES = [
  { label: "$O(0;0)$", short: "O", x: 0, y: 0, value: 0 },
  { label: "$A(2;0)$", short: "A", x: 2, y: 0, value: 10 },
  { label: "$C(0;4)$", short: "C", x: 0, y: 4, value: 16 },
  { label: "$I(1;3)$", short: "I", x: 1, y: 3, value: 17 },
] as const;

export function LinearProgramming2DFallback({
  cValue = 12,
}: {
  cValue?: number;
}) {
  const uid = useId().replace(/:/g, "");
  const arrowId = `lp-arrow-${uid}`;
  const clipId = `lp-quad-clip-${uid}`;

  const toX = (x: number) => 56 + x * 62;
  const toY = (y: number) => 266 - y * 44;
  const isOptimal = Math.abs(cValue - 17) < 0.01;
  const isOutside = cValue > 17;

  const polyOrdered = [
    `${toX(0)},${toY(0)}`,
    `${toX(2)},${toY(0)}`,
    `${toX(1)},${toY(3)}`,
    `${toX(0)},${toY(4)}`,
  ].join(" ");

  const lineX1 = -0.15;
  const lineX2 = Math.min(cValue / 5 + 0.15, 4.35);

  return (
    <svg
      viewBox="0 0 360 310"
      className="w-full h-auto block"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="Đồ thị miền nghiệm tứ giác OAIC và đường mức 5x cộng 4y bằng C"
    >
      <defs>
        <AxisArrowDef id={arrowId} />
        <clipPath id={clipId}>
          <rect
            x={toX(-0.05)}
            y={toY(4.9)}
            width={toX(4.25) - toX(-0.05)}
            height={toY(-0.05) - toY(4.9)}
          />
        </clipPath>
      </defs>

      {[1, 2, 3, 4].map((gx) => (
        <line
          key={`gx-${gx}`}
          x1={toX(gx)}
          y1={toY(0)}
          x2={toX(gx)}
          y2={toY(4.7)}
          stroke="#EFECE4"
          strokeWidth="1"
        />
      ))}
      {[1, 2, 3, 4].map((gy) => (
        <line
          key={`gy-${gy}`}
          x1={toX(0)}
          y1={toY(gy)}
          x2={toX(4.1)}
          y2={toY(gy)}
          stroke="#EFECE4"
          strokeWidth="1"
        />
      ))}

      <line
        x1={toX(-0.35)}
        y1={toY(0)}
        x2={toX(4.3)}
        y2={toY(0)}
        stroke="#141413"
        strokeWidth="1.4"
        markerEnd={`url(#${arrowId})`}
      />
      <line
        x1={toX(0)}
        y1={toY(-0.4)}
        x2={toX(0)}
        y2={toY(5.05)}
        stroke="#141413"
        strokeWidth="1.4"
        markerEnd={`url(#${arrowId})`}
      />
      <text x={toX(4.38)} y={toY(0) + 4} fontSize="14" fontStyle="italic" fill="#141413">
        x
      </text>
      <text x={toX(0) - 16} y={toY(5.05) + 4} fontSize="14" fontStyle="italic" fill="#141413">
        y
      </text>

      {[1, 2, 3].map((n) => (
        <text
          key={`nx-${n}`}
          x={toX(n)}
          y={toY(0) + 17}
          fontSize="12"
          textAnchor="middle"
          fill="#57534E"
        >
          {n}
        </text>
      ))}
      {[1, 2, 3, 4].map((n) => (
        <text
          key={`ny-${n}`}
          x={toX(0) - 11}
          y={toY(n) + 4}
          fontSize="12"
          textAnchor="end"
          fill="#57534E"
        >
          {n}
        </text>
      ))}

      <g clipPath={`url(#${clipId})`}>
        <line
          x1={toX(0)}
          y1={toY(6)}
          x2={toX(2)}
          y2={toY(0)}
          stroke="#78716C"
          strokeWidth="1"
          strokeDasharray="4,3"
        />
        <line
          x1={toX(0)}
          y1={toY(4)}
          x2={toX(4)}
          y2={toY(0)}
          stroke="#78716C"
          strokeWidth="1"
          strokeDasharray="4,3"
        />
        <polygon
          points={polyOrdered}
          fill="#059669"
          fillOpacity="0.14"
          stroke="#047857"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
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

      {LP_VERTICES.map((v) => {
        const hit = Math.abs(v.value - cValue) < 0.05;
        const isBest = v.short === "I";
        const dx =
          v.short === "O" ? -14 : v.short === "C" ? -18 : v.short === "A" ? 10 : 10;
        const dy =
          v.short === "O" ? 16 : v.short === "C" ? -8 : v.short === "A" ? -9 : -7;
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
            >
              {v.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const DynamicLinearProgramming3DScene = dynamic(
  () => import("./LinearProgramming3DScene"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full overflow-auto bg-white p-2 flex items-center justify-center">
        <LinearProgramming2DFallback />
      </div>
    ),
  }
);

export function LinearProgramming3DWidget({
  isPrint = false,
}: {
  isPrint?: boolean;
}) {
  const sliderId = useId();
  const [cValue, setCValue] = useState<number>(12);
  const [presetId, setPresetId] = useState<LinearProgrammingCameraPreset>("iso");
  const [resetNonce, setResetNonce] = useState<number>(0);

  const isOptimal = Math.abs(cValue - 17) < 0.01;
  const isOutside = cValue > 17;

  const statusBadge = isOutside
    ? `z = ${vnNum(cValue)} · Ngoài miền`
    : isOptimal
    ? "z = 17 · Đạt cực đại tại I(1;3)"
    : `z = ${vnNum(cValue)} · Đang cắt miền`;

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <Lesson3DStage
            title="Lăng trụ miền nghiệm OAIC và mặt phẳng mục tiêu z = 5x + 4y"
            ariaLabel="Mô hình 3D lăng trụ miền nghiệm OAIC với mặt phẳng cắt ngang z bằng C"
            isPrint={isPrint}
            fallback2D={<LinearProgramming2DFallback cValue={cValue} />}
            cameraPresets={LP_CAMERA_PRESETS}
            activePresetId={presetId}
            onSelectPreset={(id) =>
              setPresetId(id as LinearProgrammingCameraPreset)
            }
            onResetCamera={() => {
              setPresetId("iso");
              setResetNonce((n) => n + 1);
            }}
            legendItems={LP_LEGEND_ITEMS}
            statusBadge={statusBadge}
          >
            {({ isVisible, reducedMotion }) => (
              <DynamicLinearProgramming3DScene
                cValue={cValue}
                presetId={presetId}
                resetNonce={resetNonce}
                isVisible={isVisible}
                reducedMotion={reducedMotion}
              />
            )}
          </Lesson3DStage>
        </div>

        <div className="lg:col-span-5 space-y-3.5">
          <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-sm text-[#141413]">
            <MathText text={`Mặt phẳng mức: $z = 5x + 4y = ${vnNum(cValue)}$`} />
          </div>

          <div className="space-y-1 no-print">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
              <label htmlFor={sliderId}>Nâng hạ mặt phẳng mức</label>
              <span className="font-mono tabular-nums text-[#047857]">
                C = {vnNum(cValue)}
              </span>
            </div>
            <div className="flex items-center min-h-[44px]">
              <input
                id={sliderId}
                type="range"
                aria-label="Nâng hạ mặt phẳng mức C từ 0 đến 20"
                min={0}
                max={20}
                step={0.5}
                value={cValue}
                onChange={(e) => setCValue(parseFloat(e.target.value))}
                className="w-full accent-[#047857] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 rounded"
              />
            </div>
          </div>

          <div
            className={`rounded-xl px-3.5 py-3 text-xs leading-relaxed border ${
              isOutside
                ? "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"
                : isOptimal
                ? "bg-[#EBF5F0] border-[#059669]/30 text-[#065F46]"
                : "bg-white border-[#E6E2D8] text-[#57534E]"
            }`}
          >
            {isOutside ? (
              <MathText text="Mặt phẳng $z = C$ đã vượt lên trên đỉnh cao nhất của lăng trụ $OAIC$ — không còn điểm chung hợp lệ." />
            ) : isOptimal ? (
              <MathText text="Chạm đúng đỉnh cao nhất $I(1;3)$ của mái nghiêng $z = 5x + 4y$: $F_{\\max} = F(I) = 17$." />
            ) : (
              <MathText text="Mặt phẳng $z = C$ đang cắt xuyên lăng trụ $OAIC$. Kéo đến $C = 17$ để chạm đỉnh cao nhất $I(1;3)$." />
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs no-print">
            {LP_VERTICES.map((v) => {
              const active = Math.abs(cValue - v.value) < 0.05;
              return (
                <button
                  key={v.short}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCValue(v.value)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                    active
                      ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                      : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
                  }`}
                >
                  <div className="font-semibold">
                    <MathText text={v.label} />
                  </div>
                  <div
                    className={`font-mono tabular-nums text-xs ${
                      active ? "text-[#EBF5F0]" : "text-[#57534E]"
                    }`}
                  >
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

export default LinearProgramming3DWidget;
