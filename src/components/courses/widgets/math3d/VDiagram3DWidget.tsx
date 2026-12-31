"use client";

import React, { useId, useState } from "react";
import dynamic from "next/dynamic";
import { MathText } from "@/components/ui/MathText";
import { Lesson3DStage, type CameraPresetOption } from "../Lesson3DStage";
import { AxisArrowDef, MATH_FONT, vnNum } from "../svgMathShared";
import type { VDiagramCameraPreset } from "./VDiagram3DScene";

const V_CAMERA_PRESETS: CameraPresetOption[] = [
  { id: "iso", label: "Toàn cảnh 3D" },
  { id: "front", label: "Nhìn trực diện Oxt" },
  { id: "vertex", label: "Soi đỉnh chạm (0;−1)" },
];

const V_LEGEND_ITEMS = [
  { label: "Máng parabol u(x)", colorHex: "#57534E" },
  { label: "Cắt xuyên (+2 cực trị)", colorHex: "#047857" },
  { label: "Bẫy chạm đỉnh (gạch B3)", colorHex: "#C96442" },
] as const;

const V_T_PRESETS = [
  { label: "Không cắt (-1,5)", val: -1.5 },
  { label: "Bẫy chạm (-1)", val: -1 },
  { label: "Cắt xuyên (1)", val: 1 },
] as const;

export function VDiagram2DFallback({
  tValue = 1,
}: {
  tValue?: number;
}) {
  const uid = useId().replace(/:/g, "");
  const arrowId = `v-arrow-${uid}`;
  const greenArrowId = `v-green-arrow-${uid}`;

  const toX = (x: number) => 180 + x * 56;
  const toY = (y: number) => 190 - y * 46;
  const isTangent = Math.abs(tValue - -1) < 0.01;
  const isAbove = tValue > -1;
  const rootAbs = isAbove ? Math.sqrt(tValue + 1) : 0;

  const pathPoints: string[] = [];
  for (let x = -2.05; x <= 2.06; x += 0.08) {
    pathPoints.push(
      `${x === -2.05 ? "M" : "L"}${toX(x).toFixed(1)},${toY(x * x - 1).toFixed(1)}`
    );
  }

  return (
    <svg
      viewBox="0 0 360 300"
      className="w-full h-auto block"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="Đồ thị parabol u(x) bằng x bình phương trừ 1 và đường ngang t bằng t0"
    >
      <defs>
        <AxisArrowDef id={arrowId} />
        <AxisArrowDef id={greenArrowId} color="#047857" />
      </defs>

      {/* Axes Ox, Ot */}
      <line
        x1={26}
        y1={toY(0)}
        x2={334}
        y2={toY(0)}
        stroke="#141413"
        strokeWidth="1.4"
        markerEnd={`url(#${arrowId})`}
      />
      <line
        x1={toX(0)}
        y1={280}
        x2={toX(0)}
        y2={20}
        stroke="#141413"
        strokeWidth="1.4"
        markerEnd={`url(#${arrowId})`}
      />
      <text x={340} y={toY(0) + 4} fontSize="14" fontStyle="italic" fill="#141413">
        x
      </text>
      <text x={toX(0) + 9} y={24} fontSize="14" fontStyle="italic" fill="#141413">
        t
      </text>
      <text
        x={toX(0) - 14}
        y={toY(0) + 15}
        fontSize="12"
        fontStyle="italic"
        fill="#57534E"
      >
        O
      </text>

      {/* Vertex coordinate tick */}
      <text
        x={toX(0) - 20}
        y={toY(-1) + 4}
        fontSize="12"
        textAnchor="end"
        fill="#57534E"
      >
        −1
      </text>
      <text
        x={toX(0)}
        y={toY(-1) + 22}
        fontSize="12"
        textAnchor="middle"
        fill="#57534E"
      >
        (0; −1)
      </text>

      {/* Parabola */}
      <path
        d={pathPoints.join(" ")}
        fill="none"
        stroke="#141413"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />

      {/* Horizontal line t = t0 */}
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
      >
        t = {vnNum(tValue, 2)}
      </text>

      {/* V-shaped arrows to piercing intersections */}
      {isAbove && (
        <>
          <line
            x1={toX(0)}
            y1={toY(tValue) - 18}
            x2={toX(-rootAbs) + 3}
            y2={toY(tValue) - 4}
            stroke="#047857"
            strokeWidth="1.2"
            markerEnd={`url(#${greenArrowId})`}
          />
          <line
            x1={toX(0)}
            y1={toY(tValue) - 18}
            x2={toX(rootAbs) - 3}
            y2={toY(tValue) - 4}
            stroke="#047857"
            strokeWidth="1.2"
            markerEnd={`url(#${greenArrowId})`}
          />
          <circle
            cx={toX(-rootAbs)}
            cy={toY(tValue)}
            r="4.8"
            fill="#047857"
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <circle
            cx={toX(rootAbs)}
            cy={toY(tValue)}
            r="4.8"
            fill="#047857"
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
          <line
            x1={toX(-rootAbs)}
            y1={toY(tValue) + 5}
            x2={toX(-rootAbs)}
            y2={toY(0)}
            stroke="#059669"
            strokeWidth="1.1"
            strokeDasharray="3,3"
          />
          <line
            x1={toX(rootAbs)}
            y1={toY(tValue) + 5}
            x2={toX(rootAbs)}
            y2={toY(0)}
            stroke="#059669"
            strokeWidth="1.1"
            strokeDasharray="3,3"
          />
        </>
      )}

      {isTangent && (
        <g>
          <circle
            cx={toX(0)}
            cy={toY(-1)}
            r="8.5"
            fill="#FBF2EE"
            stroke="#C96442"
            strokeWidth="2"
          />
          <line
            x1={toX(0) - 3.5}
            y1={toY(-1) - 3.5}
            x2={toX(0) + 3.5}
            y2={toY(-1) + 3.5}
            stroke="#9A4326"
            strokeWidth="1.8"
          />
          <line
            x1={toX(0) + 3.5}
            y1={toY(-1) - 3.5}
            x2={toX(0) - 3.5}
            y2={toY(-1) + 3.5}
            stroke="#9A4326"
            strokeWidth="1.8"
          />
        </g>
      )}
    </svg>
  );
}

const DynamicVDiagram3DScene = dynamic(() => import("./VDiagram3DScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full overflow-auto bg-white p-2 flex items-center justify-center">
      <VDiagram2DFallback />
    </div>
  ),
});

export function VDiagram3DWidget({ isPrint = false }: { isPrint?: boolean }) {
  const sliderId = useId();
  const [tValue, setTValue] = useState<number>(1);
  const [presetId, setPresetId] = useState<VDiagramCameraPreset>("iso");
  const [resetNonce, setResetNonce] = useState<number>(0);

  const isTangent = Math.abs(tValue - -1) < 0.01;
  const isAbove = tValue > -1;
  const rootAbs = isAbove ? Math.sqrt(tValue + 1) : 0;

  const statusBadge = isTangent
    ? "t = −1 · Bẫy chạm đỉnh"
    : isAbove
    ? `t = ${vnNum(tValue, 2)} · Cắt xuyên (+2)`
    : `t = ${vnNum(tValue, 2)} · Không cắt (+0)`;

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <Lesson3DStage
            title="Mặt cắt ngang t = t₀ trên máng parabol u(x) = x² − 1"
            ariaLabel="Mô hình 3D máng parabol u(x) bằng x bình phương trừ 1 và mặt phẳng cắt ngang t bằng t0"
            isPrint={isPrint}
            fallback2D={<VDiagram2DFallback tValue={tValue} />}
            cameraPresets={V_CAMERA_PRESETS}
            activePresetId={presetId}
            onSelectPreset={(id) => setPresetId(id as VDiagramCameraPreset)}
            onResetCamera={() => {
              setPresetId("iso");
              setResetNonce((n) => n + 1);
            }}
            legendItems={V_LEGEND_ITEMS}
            statusBadge={statusBadge}
          >
            {({ isVisible, reducedMotion }) => (
              <DynamicVDiagram3DScene
                tValue={tValue}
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
            <MathText text={`$u(x) = x^2 - 1,\\quad t_0 = ${vnNum(tValue, 2)}$`} />
          </div>

          <div className="space-y-1 no-print">
            <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
              <label htmlFor={sliderId}>Vị trí mặt phẳng cắt ngang</label>
              <span className="font-mono tabular-nums text-[#047857]">
                t = {vnNum(tValue, 2)}
              </span>
            </div>
            <div className="flex items-center min-h-[44px]">
              <input
                id={sliderId}
                type="range"
                aria-label="Vị trí mặt phẳng cắt ngang t0 từ âm 2 đến 3"
                min={-2}
                max={3}
                step={0.25}
                value={tValue}
                onChange={(e) => setTValue(parseFloat(e.target.value))}
                className="w-full accent-[#047857] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 rounded"
              />
            </div>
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
                <MathText text="Gạch ở Bước 3 (nghiệm kép tiếp xúc). Cực trị này đã tính đúng 1 lần ở Bước 4 qua $u'(x) = 2x = 0$." />
              ) : isAbove ? (
                <MathText
                  text={`Đóng góp $+2$ cực trị ở Bước 3 tại $x = \\pm ${vnNum(rootAbs, 2)}$, chiếu thẳng xuống trục $Ox$.`}
                />
              ) : (
                <MathText text="Mặt phẳng nằm hoàn toàn dưới đáy máng, đóng góp $+0$ cực trị ở Bước 3." />
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 no-print">
            {V_T_PRESETS.map((p) => {
              const active = Math.abs(tValue - p.val) < 0.01;
              return (
                <button
                  key={p.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTValue(p.val)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                    active
                      ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                      : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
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

export default VDiagram3DWidget;
