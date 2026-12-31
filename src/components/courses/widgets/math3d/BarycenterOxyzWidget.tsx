"use client";

import React, { useId, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MathText } from "@/components/ui/MathText";
import { Lesson3DStage } from "../Lesson3DStage";
import { AxisArrowDef, MATH_FONT, vnNum } from "../svgMathShared";
import type {
  BarycenterMode,
  BarycenterOxyz3DSceneProps,
  WeightPreset,
} from "./BarycenterOxyz3DScene";
import type { CameraPose } from "./StudioCanvasShell";

const DynamicBarycenter3DScene = dynamic<BarycenterOxyz3DSceneProps>(
  () => import("./BarycenterOxyz3DScene").then((m) => m.BarycenterOxyz3DScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full overflow-auto bg-white p-2 flex items-center justify-center">
        <BarycenterFallback2D mode="barycenter" preset="tdm" mOffset={0.45} t={0.25} />
      </div>
    ),
  }
);

type CameraPresetId = "iso" | "oxy";

function getCameraPose(mode: BarycenterMode, presetId: CameraPresetId): CameraPose {
  if (presetId === "oxy") {
    return {
      position: [0.01, 6.2, 0.01],
      target: [0, 0, 0],
    };
  }
  if (mode === "balloons") {
    return {
      position: [4.8, 3.6, 5.1],
      target: [0, 0, 0],
    };
  }
  if (mode === "pyramid") {
    return {
      position: [4.2, 3.1, 4.4],
      target: [0.1, 0.05, -0.1],
    };
  }
  return {
    position: [3.6, 3.2, 5.1],
    target: [-0.2, 0, -0.3],
  };
}

function BarycenterFallback2D({
  mode,
  preset,
  mOffset,
  t,
}: {
  mode: BarycenterMode;
  preset: WeightPreset;
  mOffset: number;
  t: number;
}) {
  const uid = useId();
  const arrowId = `${uid}-arrow`;

  const cfg =
    preset === "tdm"
      ? { a: 3, b: -1, c: 2 }
      : preset === "neg"
      ? { a: 1, b: -2, c: -1 }
      : { a: 1, b: 1, c: 1 };
  const k = cfg.a + cfg.b + cfg.c;

  if (mode === "balloons") {
    const xVal = 4 - 30 * t;
    const yVal = -2 + 15 * t;
    const dist = Math.hypot(xVal + 3, 3 - yVal, 7 - 3);
    const toSvgX = (x: number) => 220 + x * 12;
    const toSvgY = (y: number) => 165 - y * 15;
    const xPt = { x: toSvgX(xVal), y: toSvgY(3) };
    const yPt = { x: toSvgX(-3), y: toSvgY(yVal) };

    return (
      <svg
        viewBox="0 0 360 250"
        className="w-full h-auto block"
        style={{ fontFamily: MATH_FONT }}
        role="img"
        aria-label="Hình chiếu mặt phẳng Oxy quỹ đạo hai khinh khí cầu X và Y"
      >
        <defs>
          <AxisArrowDef id={arrowId} />
        </defs>
        <line x1={30} y1={165} x2={330} y2={165} stroke="#141413" strokeWidth="1.3" markerEnd={`url(#${arrowId})`} />
        <line x1={220} y1={230} x2={220} y2={24} stroke="#141413" strokeWidth="1.3" markerEnd={`url(#${arrowId})`} />
        <line x1={toSvgX(4)} y1={toSvgY(3)} x2={toSvgX(-11)} y2={toSvgY(3)} stroke="#047857" strokeWidth="2.2" />
        <line x1={toSvgX(-3)} y1={toSvgY(-2)} x2={toSvgX(-3)} y2={toSvgY(5.5)} stroke="#C96442" strokeWidth="2.2" />
        <line x1={xPt.x} y1={xPt.y} x2={yPt.x} y2={yPt.y} stroke="#141413" strokeWidth="1.8" strokeDasharray="4,3" />
        <circle cx={xPt.x} cy={xPt.y} r="5" fill="#047857" />
        <circle cx={yPt.x} cy={yPt.y} r="5" fill="#C96442" />
        <text x={334} y={169} fontSize="13" fontStyle="italic" fill="#141413">x</text>
        <text x={227} y={28} fontSize="13" fontStyle="italic" fill="#141413">y</text>
        <text x={206} y={180} fontSize="12" fontStyle="italic" fill="#57534E">O</text>
        <text x={xPt.x} y={xPt.y - 11} fontSize="12" fontStyle="italic" fontWeight="700" textAnchor="middle" fill="#047857">
          X({vnNum(xVal, 1)}; 3; 7)
        </text>
        <text x={yPt.x - 10} y={yPt.y + 4} fontSize="12" fontStyle="italic" fontWeight="700" textAnchor="end" fill="#9A4326">
          Y(−3; {vnNum(yVal, 1)}; 3)
        </text>
        <text x={180} y={236} fontSize="12" fontWeight="700" textAnchor="middle" fill="#141413">
          XY = {vnNum(dist, 2)} km (t = {vnNum(t, 2)} h)
        </text>
      </svg>
    );
  }

  if (mode === "pyramid") {
    const A = { x: 118, y: 186 };
    const B = { x: 256, y: 204 };
    const C = { x: 294, y: 132 };
    const S = { x: 118, y: 42 };
    const H = { x: 196, y: 134 };
    return (
      <svg
        viewBox="0 0 360 250"
        className="w-full h-auto block"
        style={{ fontFamily: MATH_FONT }}
        role="img"
        aria-label="Hình chóp S.ABC có ba cạnh vuông góc đôi một tại A và đường cao AH"
      >
        <polygon points={`${S.x},${S.y} ${B.x},${B.y} ${C.x},${C.y}`} fill="#059669" fillOpacity="0.14" stroke="#047857" strokeWidth="1.8" strokeLinejoin="round" />
        <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#141413" strokeWidth="1.6" />
        <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke="#141413" strokeWidth="1.4" strokeDasharray="5,4" />
        <line x1={A.x} y1={A.y} x2={S.x} y2={S.y} stroke="#141413" strokeWidth="1.8" />
        <line x1={A.x} y1={A.y} x2={H.x} y2={H.y} stroke="#C96442" strokeWidth="2.2" />
        <circle cx={A.x} cy={A.y} r="3.8" fill="#141413" />
        <circle cx={B.x} cy={B.y} r="3.8" fill="#141413" />
        <circle cx={C.x} cy={C.y} r="3.8" fill="#141413" />
        <circle cx={S.x} cy={S.y} r="3.8" fill="#141413" />
        <circle cx={H.x} cy={H.y} r="4.5" fill="#C96442" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x={A.x - 16} y={A.y + 14} fontSize="13" fontStyle="italic" fill="#141413">A</text>
        <text x={B.x + 10} y={B.y + 12} fontSize="13" fontStyle="italic" fill="#141413">B(a;0;0)</text>
        <text x={C.x + 8} y={C.y - 6} fontSize="13" fontStyle="italic" fill="#141413">C(0;a√2;0)</text>
        <text x={S.x - 16} y={S.y - 6} fontSize="13" fontStyle="italic" fill="#141413">S(0;0;a)</text>
        <text x={H.x + 10} y={H.y - 6} fontSize="13" fontStyle="italic" fontWeight="700" fill="#9A4326">H</text>
      </svg>
    );
  }

  const A = { x: 82, y: 204 };
  const B = { x: 288, y: 204 };
  const C = { x: 178, y: 48 };
  const rawIx = (cfg.a * A.x + cfg.b * B.x + cfg.c * C.x) / k;
  const rawIy = (cfg.a * A.y + cfg.b * B.y + cfg.c * C.y) / k;
  const Ix = Math.min(Math.max(rawIx, 32), 328);
  const Iy = Math.min(Math.max(rawIy, 32), 226);
  const Mx = Math.min(Math.max(Ix + Math.cos(mOffset * 4.2) * (mOffset > 0.05 ? 52 : 0), 28), 332);
  const My = Math.min(Math.max(Iy - Math.sin(mOffset * 4.2) * (mOffset > 0.05 ? 42 : 0), 28), 228);

  return (
    <svg
      viewBox="0 0 360 250"
      className="w-full h-auto block"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="Tam giác ABC, điểm tâm tỉ cự I và điểm M"
    >
      <polygon
        points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`}
        fill="#FAF9F5"
        stroke="#141413"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1={A.x} y1={A.y} x2={Ix} y2={Iy} stroke={k > 0 ? "#059669" : "#C96442"} strokeWidth="1.3" strokeDasharray="4,3" />
      <line x1={B.x} y1={B.y} x2={Ix} y2={Iy} stroke={k > 0 ? "#059669" : "#C96442"} strokeWidth="1.3" strokeDasharray="4,3" />
      <line x1={C.x} y1={C.y} x2={Ix} y2={Iy} stroke={k > 0 ? "#059669" : "#C96442"} strokeWidth="1.3" strokeDasharray="4,3" />
      {mOffset > 0.05 && (
        <>
          <line x1={Ix} y1={Iy} x2={Mx} y2={My} stroke="#C96442" strokeWidth="1.6" strokeDasharray="3,2" />
          <circle cx={Mx} cy={My} r="4.5" fill="#C96442" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x={Mx + 8} y={My - 6} fontSize="13" fontStyle="italic" fontWeight="700" fill="#9A4326">M</text>
        </>
      )}
      <circle cx={A.x} cy={A.y} r="3.8" fill="#141413" />
      <text x={A.x - 16} y={A.y + 18} fontSize="13.5" fontStyle="italic" fill="#141413">A</text>
      <circle cx={B.x} cy={B.y} r="3.8" fill="#141413" />
      <text x={B.x + 8} y={B.y + 18} fontSize="13.5" fontStyle="italic" fill="#141413">B</text>
      <circle cx={C.x} cy={C.y} r="3.8" fill="#141413" />
      <text x={C.x} y={C.y - 12} fontSize="13.5" fontStyle="italic" textAnchor="middle" fill="#141413">C</text>
      <circle cx={Ix} cy={Iy} r="5.5" fill={k > 0 ? "#047857" : "#C96442"} stroke="#FFFFFF" strokeWidth="1.8" />
      <text x={Ix + 10} y={Iy + 5} fontSize="14" fontStyle="italic" fontWeight="700" fill={k > 0 ? "#047857" : "#9A4326"}>I</text>
    </svg>
  );
}

export function BarycenterOxyzWidget({ isPrint = false }: { isPrint?: boolean }) {
  const [mode, setMode] = useState<BarycenterMode>("barycenter");
  const [preset, setPreset] = useState<WeightPreset>("tdm");
  const [mOffset, setMOffset] = useState<number>(0.45);
  const [t, setT] = useState<number>(0.25);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("iso");
  const [resetNonce, setResetNonce] = useState<number>(0);

  const cfg =
    preset === "tdm"
      ? { a: 3, b: -1, c: 2 }
      : preset === "neg"
      ? { a: 1, b: -2, c: -1 }
      : { a: 1, b: 1, c: 1 };
  const k = cfg.a + cfg.b + cfg.c;

  // Barycenter exact coords for Mode 1
  const ix = (cfg.a * 1 + cfg.b * 0 + cfg.c * -3) / k;
  const iy = (cfg.a * 0 + cfg.b * 1 + cfg.c * 2) / k;
  const iz = (cfg.a * 1 + cfg.b * -2 + cfg.c * 0) / k;
  const radiusMath =
    Math.abs(mOffset) < 0.06
      ? 0
      : Math.round((1.15 + Math.abs(mOffset) * 0.9) * 100) / 100;

  // Balloons metrics for Mode 2
  const xKm = 4 - 30 * t;
  const yKm = -2 + 15 * t;
  const xyDist = Math.hypot(xKm + 3, 3 - yKm, 7 - 3);
  const isOptimalT = Math.abs(t - 19 / 75) < 0.015;

  const cameraPose = useMemo(
    () => getCameraPose(mode, cameraPreset),
    [mode, cameraPreset]
  );

  const legendItems = useMemo(() => {
    if (mode === "balloons") {
      return [
        { label: "Quỹ đạo X(t) hướng Bắc", colorHex: "#047857" },
        { label: "Quỹ đạo Y(t) hướng Đông", colorHex: "#C96442" },
        { label: "Khoảng cách XY(t)", colorHex: "#141413" },
      ];
    }
    if (mode === "pyramid") {
      return [
        { label: "Ba cạnh vuông góc tại A", colorHex: "#141413" },
        { label: "Mặt phẳng chắn (SBC)", colorHex: "#059669" },
        { label: "Đoạn vuông góc AH", colorHex: "#C96442" },
      ];
    }
    return [
      { label: "Tam giác ABC", colorHex: "#141413" },
      { label: k > 0 ? "Tâm tỉ cự I (k > 0: GTNN)" : "Tâm tỉ cự I (k < 0: GTLN)", colorHex: k > 0 ? "#047857" : "#C96442" },
      { label: "Điểm di động M", colorHex: "#C96442" },
    ];
  }, [mode, k]);

  const fallback2D = (
    <BarycenterFallback2D mode={mode} preset={preset} mOffset={mOffset} t={t} />
  );

  const statusBadge =
    mode === "barycenter"
      ? `k = ${k > 0 ? `+${k}` : k}`
      : mode === "balloons"
      ? `XY = ${vnNum(xyDist, 2)} km`
      : "d = a√10 / 5";

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-4">
      {/* Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 no-print print:hidden">
        {([
          { id: "barycenter", label: "1. Tâm tỉ cự Oxyz" },
          { id: "balloons", label: "2. Hai khinh khí cầu" },
          { id: "pyramid", label: "3. Tọa độ hóa S.ABC" },
        ] as const).map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setMode(item.id);
                setCameraPreset("iso");
                setResetNonce((n) => n + 1);
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                active
                  ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                  : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9] hover:border-[#047857]/40"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 3D Stage */}
        <div className="lg:col-span-7">
          <Lesson3DStage
            title={
              mode === "barycenter"
                ? "Không gian Oxyz: Tâm tỉ cự I và khoảng cách MI"
                : mode === "balloons"
                ? "Quỹ đạo không gian 3D hai khinh khí cầu X(t) và Y(t)"
                : "Tọa độ hóa hình chóp S.ABC có 3 cạnh vuông góc đôi một"
            }
            ariaLabel="Mô phỏng 3D hình học không gian Oxyz"
            isPrint={isPrint}
            fallback2D={fallback2D}
            cameraPresets={[
              { id: "iso", label: "Góc nhìn 3D" },
              { id: "oxy", label: "Mặt Oxy" },
            ]}
            activePresetId={cameraPreset}
            onSelectPreset={(id) => {
              setCameraPreset(id as CameraPresetId);
              setResetNonce((n) => n + 1);
            }}
            onResetCamera={() => {
              setCameraPreset("iso");
              setResetNonce((n) => n + 1);
            }}
            legendItems={legendItems}
            statusBadge={statusBadge}
          >
            {({ isVisible, reducedMotion }) => (
              <DynamicBarycenter3DScene
                mode={mode}
                preset={preset}
                mOffset={mOffset}
                t={t}
                cameraPose={cameraPose}
                resetNonce={resetNonce}
                isVisible={isVisible}
                reducedMotion={reducedMotion}
              />
            )}
          </Lesson3DStage>
        </div>

        {/* Right Controls & Mathematical Readout */}
        <div className="lg:col-span-5 space-y-3.5">
          {mode === "barycenter" && (
            <>
              <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-xs text-[#141413]">
                <MathText
                  text={`$${cfg.a}\\overrightarrow{IA} ${cfg.b >= 0 ? "+" : "-"} ${Math.abs(cfg.b)}\\overrightarrow{IB} ${cfg.c >= 0 ? "+" : "-"} ${Math.abs(cfg.c)}\\overrightarrow{IC} = \\overrightarrow{0}$`}
                />
              </div>

              <div className="flex flex-col gap-2 no-print print:hidden">
                {(["tdm", "mid", "neg"] as const).map((key) => {
                  const txt =
                    key === "tdm"
                      ? "TDMYY208: $(\\alpha;\\beta;\\gamma) = (3;-1;2)$"
                      : key === "mid"
                      ? "Trọng tâm: $(\\alpha;\\beta;\\gamma) = (1;1;1)$"
                      : "Hệ số âm: $(\\alpha;\\beta;\\gamma) = (1;-2;-1)$";
                  const active = preset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPreset(key)}
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                        active
                          ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                          : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                      }`}
                    >
                      <MathText text={txt} />
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1 no-print print:hidden">
                <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
                  <label htmlFor="bary-m-slider">Vị trí điểm M quanh tâm I</label>
                  <span className="font-mono tabular-nums text-[#9A4326]">
                    MI = {vnNum(radiusMath, 2)}
                  </span>
                </div>
                <div className="flex items-center min-h-[44px] gap-2">
                  <input
                    id="bary-m-slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={mOffset}
                    aria-label="Điều chỉnh khoảng cách điểm M đến tâm tỉ cự I"
                    onChange={(e) => setMOffset(parseFloat(e.target.value))}
                    className="w-full accent-[#C96442] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setMOffset(0)}
                    className="min-h-[44px] px-3 py-1.5 rounded-xl border border-[#E6E2D8] bg-white text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                  >
                    M ≡ I
                  </button>
                </div>
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs leading-relaxed space-y-1.5 ${
                  k > 0
                    ? "bg-[#EBF5F0] border-[#059669]/25 text-[#065F46]"
                    : "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"
                }`}
              >
                <div className="font-semibold">
                  <MathText
                    text={`Tọa độ chuẩn: $I(${vnNum(ix, 2)};\\ ${vnNum(iy, 2)};\\ ${vnNum(iz, 2)})$`}
                  />
                </div>
                <div>
                  <MathText
                    text={
                      k > 0
                        ? `Tổng hệ số $k = ${k} > 0$: $T = ${k}MI^2 + T(I)$ đạt **giá trị nhỏ nhất** khi $M \\equiv I$ ($MI = 0$).`
                        : `Tổng hệ số $k = ${k} < 0$: $T = ${k}MI^2 + T(I)$ đạt **giá trị lớn nhất** khi $M \\equiv I$ ($MI = 0$).`
                    }
                  />
                </div>
              </div>
            </>
          )}

          {mode === "balloons" && (
            <>
              <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-xs text-[#141413] space-y-1">
                <div>
                  <MathText text={`$X(t) = (${vnNum(xKm, 2)};\\ 3;\\ 7)\\text{ km}$`} />
                </div>
                <div>
                  <MathText text={`$Y(t) = (-3;\\ ${vnNum(yKm, 2)};\\ 3)\\text{ km}$`} />
                </div>
              </div>

              <div className="space-y-1 no-print print:hidden">
                <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
                  <label htmlFor="balloon-t-slider">Thời gian bay t (giờ)</label>
                  <span className="font-mono tabular-nums text-[#047857]">
                    t = {vnNum(t, 3)} h
                  </span>
                </div>
                <div className="flex items-center min-h-[44px]">
                  <input
                    id="balloon-t-slider"
                    type="range"
                    min={0}
                    max={0.5}
                    step={0.01}
                    value={t}
                    aria-label="Thời gian bay t của hai khinh khí cầu tính theo giờ"
                    onChange={(e) => setT(parseFloat(e.target.value))}
                    className="w-full accent-[#047857] cursor-pointer"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "t = 0 h", val: 0 },
                    { label: "Cực tiểu t = 19/75", val: 19 / 75 },
                    { label: "t = 0,5 h", val: 0.5 },
                  ].map((p) => {
                    const active = Math.abs(t - p.val) < 0.008;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setT(p.val)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                          active
                            ? "bg-[#047857] border-[#047857] text-white"
                            : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs leading-relaxed space-y-1 ${
                  isOptimalT
                    ? "bg-[#EBF5F0] border-[#059669]/30 text-[#065F46]"
                    : "bg-white border-[#E6E2D8] text-[#57534E]"
                }`}
              >
                <div className="font-bold text-[#141413]">
                  <MathText text={`Khoảng cách $XY(t) = ${vnNum(xyDist, 2)}\\text{ km}$`} />
                </div>
                <div>
                  <MathText text={"Bình phương khoảng cách $XY^2(t) = 1125t^2 - 570t + 90$ đạt cực tiểu tại $t = \\dfrac{19}{75} \\approx 0{,}253\\text{ h}$ với $XY_{\\min} = \\sqrt{17{,}8} \\approx 4{,}22\\text{ km}$."} />
                </div>
              </div>
            </>
          )}

          {mode === "pyramid" && (
            <>
              <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-xs text-[#141413] space-y-1">
                <div className="font-semibold">
                  Hệ tọa độ gắn tại đỉnh vuông góc <MathText text="$A(0;0;0)$" />
                </div>
                <div>
                  <MathText text={"$B(a;0;0),\\quad C(0;a\\sqrt{2};0),\\quad S(0;0;a)$"} />
                </div>
              </div>

              <div className="rounded-xl bg-[#EBF5F0] border border-[#059669]/25 p-3.5 text-xs leading-relaxed text-[#065F46] space-y-1.5">
                <div className="font-bold">Công thức mặt phẳng chắn</div>
                <div>
                  <MathText text={"$$\\dfrac{1}{d(A,(SBC))^2} = \\dfrac{1}{AB^2} + \\dfrac{1}{AC^2} + \\dfrac{1}{AS^2}$$"} />
                </div>
                <div>
                  <MathText text={"Thay $AB = a, AC = a\\sqrt{2}, AS = a$ được $\\dfrac{1}{d^2} = \\dfrac{5}{2a^2} \\implies d = AH = \\dfrac{a\\sqrt{10}}{5}$."} />
                </div>
              </div>

              <div className="rounded-xl bg-[#FBF2EE] border border-[#E9C6B8] p-3.5 text-xs leading-relaxed text-[#9A4326]">
                <MathText text="Mỗi khối tứ diện vuông tại đỉnh $A$ đều tính trực tiếp khoảng cách $AH$ qua hệ thức nghịch đảo bình phương trong 1 dòng." />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
