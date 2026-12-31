"use client";

import React, { useId, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MathText } from "@/components/ui/MathText";
import { Lesson3DStage, type CameraPresetOption } from "../Lesson3DStage";
import { AxisArrowDef, MATH_FONT, vnNum } from "../svgMathShared";

type TrigSequenceMode = "sequence" | "trig";

interface CameraPoseLocal {
  position: [number, number, number];
  target?: [number, number, number];
}

interface TrigSequence3DSceneProps {
  mode: TrigSequenceMode;
  q: number;
  theta: number;
  isVisible: boolean;
  reducedMotion: boolean;
  cameraPose: CameraPoseLocal;
  resetNonce: number;
}

const SEQUENCE_CAMERA_POSES: Record<string, CameraPoseLocal> = {
  iso: { position: [4.6, 3.1, 4.9], target: [0, -0.05, 0] },
  front: { position: [0, 0.35, 6.2], target: [0, -0.05, 0] },
  limit: { position: [5.2, 1.55, 2.4], target: [0, -0.05, 0] },
};

const TRIG_CAMERA_POSES: Record<string, CameraPoseLocal> = {
  iso: { position: [3.95, 2.25, 4.95], target: [-0.1, -0.15, 0] },
  front: { position: [0, 0.1, 6.1], target: [0, -0.05, 0] },
  top: { position: [0.25, 5.7, 0.9], target: [0, -0.2, 0] },
};

const SEQUENCE_CAMERA_PRESETS: CameraPresetOption[] = [
  { id: "iso", label: "Góc chuẩn 3D" },
  { id: "front", label: "Nhìn chính diện" },
  { id: "limit", label: "Soi mặt giới hạn" },
];

const TRIG_CAMERA_PRESETS: CameraPresetOption[] = [
  { id: "iso", label: "Góc chuẩn 3D" },
  { id: "front", label: "Vòng tròn đơn vị" },
  { id: "top", label: "Chiếu xuống cos θ" },
];

const Q_PRESETS = [
  { id: "neg-half", label: "$q = -\\frac{1}{2}$", val: -0.5 },
  { id: "one-third", label: "$q = \\frac{1}{3}$", val: 1 / 3 },
  { id: "one-half", label: "$q = \\frac{1}{2}$", val: 0.5 },
] as const;

const THETA_PRESETS = [
  { id: "pi-6", label: "$\\frac{\\pi}{6}$", val: Math.PI / 6 },
  { id: "pi-3", label: "$\\frac{\\pi}{3}$", val: Math.PI / 3 },
  { id: "pi-2", label: "$\\frac{\\pi}{2}$", val: Math.PI / 2 },
  { id: "pi", label: "$\\pi$", val: Math.PI },
] as const;

function TrigSequence2DFallback({
  mode,
  q,
  theta,
}: {
  mode: TrigSequenceMode;
  q: number;
  theta: number;
}) {
  const rawId = useId().replace(/:/g, "");
  const arrowId = `trigseq-arrow-${rawId}`;
  const clipId = `trigseq-clip-${rawId}`;

  const u1 = 6;
  const sInf = u1 / (1 - q);
  const terms = useMemo(
    () =>
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
        n,
        sn: u1 * ((1 - Math.pow(q, n)) / (1 - q)),
      })),
    [q]
  );

  if (mode === "sequence") {
    const maxVal = Math.max(sInf * 1.25, ...terms.map((t) => Math.abs(t.sn)), 10);
    const toY = (v: number) => 222 - (v / maxVal) * 182;

    return (
      <svg
        viewBox="0 0 380 258"
        className="w-full h-auto max-h-[320px] block"
        style={{ fontFamily: MATH_FONT }}
        role="img"
        aria-label="Biểu đồ 2D hội tụ tổng riêng cấp số nhân lùi vô hạn"
      >
        <defs>
          <AxisArrowDef id={arrowId} />
          <clipPath id={clipId}>
            <rect x={38} y={14} width={316} height={210} />
          </clipPath>
        </defs>

        <line
          x1={38}
          y1={222}
          x2={352}
          y2={222}
          stroke="#141413"
          strokeWidth="1.4"
          markerEnd={`url(#${arrowId})`}
        />
        <line
          x1={38}
          y1={222}
          x2={38}
          y2={16}
          stroke="#141413"
          strokeWidth="1.4"
          markerEnd={`url(#${arrowId})`}
        />
        <text x={24} y={24} fontSize="13" fontStyle="italic" fill="#141413">
          S
        </text>
        <text x={356} y={226} fontSize="13" fontStyle="italic" fill="#141413">
          n
        </text>

        <g clipPath={`url(#${clipId})`}>
          {terms.map((t, i) => {
            const x = 54 + i * 36;
            const y = toY(Math.max(t.sn, 0));
            const h = Math.max(222 - y, 2);
            return (
              <rect
                key={t.n}
                x={x}
                y={y}
                width={24}
                height={h}
                rx="3"
                fill="#047857"
                fillOpacity={0.32 + i * 0.08}
              />
            );
          })}

          <line
            x1={38}
            y1={toY(sInf)}
            x2={342}
            y2={toY(sInf)}
            stroke="#C96442"
            strokeWidth="1.8"
            strokeDasharray="5,4"
          />
        </g>

        {terms.map((t, i) => {
          const x = 54 + i * 36;
          const subscripts = ["₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈"];
          return (
            <text
              key={t.n}
              x={x + 12}
              y={241}
              fontSize="12"
              fontStyle="italic"
              textAnchor="middle"
              fill="#57534E"
            >
              S{subscripts[i]}
            </text>
          );
        })}

        <text
          x={340}
          y={Math.max(toY(sInf) - 8, 22)}
          fontSize="12.5"
          fontStyle="italic"
          textAnchor="end"
          fontWeight="700"
          fill="#9A4326"
        >
          S∞ = {vnNum(sInf, 2)}
        </text>
      </svg>
    );
  }

  // Mode 2: 2D Unit Circle + Sine / Cosine Projection Waves
  const cx = 104;
  const cy = 132;
  const r = 68;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const px = cx + r * cosT;
  const py = cy - r * sinT;

  const waveX0 = 224;
  const waveW = 304;
  const waveY0 = 132;
  const twoPi = Math.PI * 2;
  const curX = waveX0 + (theta / twoPi) * waveW;

  const sinPathParts: string[] = [];
  const cosPathParts: string[] = [];
  for (let i = 0; i <= 90; i++) {
    const t = (i / 90) * twoPi;
    const x = waveX0 + (t / twoPi) * waveW;
    const ySin = waveY0 - r * Math.sin(t);
    const yCos = waveY0 - r * Math.cos(t);
    sinPathParts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${ySin.toFixed(1)}`);
    cosPathParts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${yCos.toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 560 264"
      className="w-full h-auto max-h-[320px] block"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="Sơ đồ 2D vòng tròn đơn vị và sóng chiếu sin cos"
    >
      <defs>
        <AxisArrowDef id={arrowId} />
        <clipPath id={clipId}>
          <rect x={waveX0 - 4} y={24} width={waveW + 12} height={216} />
        </clipPath>
      </defs>

      {/* Unit Circle Axes */}
      <line
        x1={20}
        y1={cy}
        x2={194}
        y2={cy}
        stroke="#9A4326"
        strokeWidth="1.2"
        markerEnd={`url(#${arrowId})`}
      />
      <line
        x1={cx}
        y1={222}
        x2={cx}
        y2={34}
        stroke="#047857"
        strokeWidth="1.2"
        markerEnd={`url(#${arrowId})`}
      />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#141413" strokeWidth="1.8" />

      {/* Radius & Unit Circle Projections */}
      <line x1={cx} y1={cy} x2={px} y2={py} stroke="#141413" strokeWidth="2.2" />
      <line
        x1={px}
        y1={py}
        x2={px}
        y2={cy}
        stroke="#047857"
        strokeWidth="1.6"
        strokeDasharray="4,3"
      />
      <line
        x1={px}
        y1={py}
        x2={cx}
        y2={py}
        stroke="#C96442"
        strokeWidth="1.6"
        strokeDasharray="4,3"
      />

      {/* Horizontal Projection Link to Sine Wave */}
      <line
        x1={px}
        y1={py}
        x2={curX}
        y2={py}
        stroke="#059669"
        strokeWidth="1.2"
        strokeDasharray="3,3"
      />

      {/* Wave Axes */}
      <line
        x1={waveX0 - 8}
        y1={waveY0}
        x2={waveX0 + waveW + 18}
        y2={waveY0}
        stroke="#141413"
        strokeWidth="1.3"
        markerEnd={`url(#${arrowId})`}
      />
      <line
        x1={waveX0}
        y1={224}
        x2={waveX0}
        y2={30}
        stroke="#141413"
        strokeWidth="1.3"
        markerEnd={`url(#${arrowId})`}
      />

      <g clipPath={`url(#${clipId})`}>
        <path d={cosPathParts.join(" ")} fill="none" stroke="#C96442" strokeWidth="2" />
        <path d={sinPathParts.join(" ")} fill="none" stroke="#047857" strokeWidth="2.3" />
      </g>

      {/* Active Angle Cursor */}
      <line
        x1={curX}
        y1={42}
        x2={curX}
        y2={222}
        stroke="#57534E"
        strokeWidth="1.2"
        strokeDasharray="4,3"
      />
      <circle cx={px} cy={py} r={4.5} fill="#141413" />
      <circle cx={curX} cy={py} r={4.5} fill="#047857" />
      <circle cx={curX} cy={waveY0 - r * cosT} r={4.5} fill="#C96442" />

      {/* Crisp >=12px Labels */}
      <text x={188} y={cy + 16} fontSize="12" fontStyle="italic" fill="#9A4326">
        cos
      </text>
      <text x={cx + 8} y={38} fontSize="12" fontStyle="italic" fill="#047857">
        sin
      </text>
      <text x={waveX0 + waveW + 12} y={waveY0 + 16} fontSize="12" fontStyle="italic" fill="#141413">
        θ
      </text>
      <text x={waveX0 + waveW - 4} y={42} fontSize="12" fontWeight="600" textAnchor="end" fill="#047857">
        sin θ = {vnNum(sinT, 2)}
      </text>
      <text x={waveX0 + waveW - 4} y={58} fontSize="12" fontWeight="600" textAnchor="end" fill="#9A4326">
        cos θ = {vnNum(cosT, 2)}
      </text>
      <text x={waveX0 + waveW * 0.5} y={244} fontSize="12" textAnchor="middle" fill="#57534E">
        π
      </text>
      <text x={waveX0 + waveW} y={244} fontSize="12" textAnchor="middle" fill="#57534E">
        2π
      </text>
    </svg>
  );
}

const DynamicTrigSequence3DScene = dynamic<TrigSequence3DSceneProps>(
  () => import("./TrigSequence3DScene"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full overflow-auto bg-white p-2 flex items-center justify-center">
        <TrigSequence2DFallback mode="sequence" q={1 / 3} theta={Math.PI / 3} />
      </div>
    ),
  }
);

export function TrigSequence3DWidget({
  isPrint = false,
}: {
  isPrint?: boolean;
}) {
  const sliderId = useId();
  const [mode, setMode] = useState<TrigSequenceMode>("sequence");
  const [q, setQ] = useState<number>(1 / 3);
  const [theta, setTheta] = useState<number>(Math.PI / 3);
  const [presetId, setPresetId] = useState<string>("iso");
  const [resetNonce, setResetNonce] = useState<number>(0);

  const u1 = 6;
  const isOneThird = Math.abs(q - 1 / 3) < 0.005;
  const qEffective = isOneThird ? 1 / 3 : q;
  const sInf = u1 / (1 - qEffective);
  const s8 = u1 * ((1 - Math.pow(qEffective, 8)) / (1 - qEffective));
  const gap = Math.abs(sInf - s8);

  const sinVal = Math.sin(theta);
  const cosVal = Math.cos(theta);
  const degVal = (theta * 180) / Math.PI;

  const cameraPoses =
    mode === "sequence" ? SEQUENCE_CAMERA_POSES : TRIG_CAMERA_POSES;
  const cameraPresets =
    mode === "sequence" ? SEQUENCE_CAMERA_PRESETS : TRIG_CAMERA_PRESETS;
  const activePose = cameraPoses[presetId] ?? cameraPoses.iso;

  const handleModeSwitch = (nextMode: TrigSequenceMode) => {
    setMode(nextMode);
    setPresetId("iso");
    setResetNonce((n) => n + 1);
  };

  const handleResetCamera = () => {
    setPresetId("iso");
    setResetNonce((n) => n + 1);
  };

  const fallback2D = (
    <TrigSequence2DFallback mode={mode} q={qEffective} theta={theta} />
  );

  const legendItems =
    mode === "sequence"
      ? [
          { label: "Tổng riêng S₁ → S₈", colorHex: "#047857" },
          { label: "Mặt phẳng giới hạn S∞", colorHex: "#C96442" },
        ]
      : [
          { label: "Đường xoắn & Vòng tròn đơn vị", colorHex: "#141413" },
          { label: "Hình chiếu sin θ", colorHex: "#047857" },
          { label: "Hình chiếu cos θ", colorHex: "#C96442" },
        ];

  const statusBadge =
    mode === "sequence"
      ? `S∞ = ${vnNum(sInf, 2)}`
      : `θ = ${vnNum(degVal, 0)}°`;

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-4">
      {/* Mode Switcher */}
      <div
        className="no-print print:hidden flex flex-wrap gap-2"
        role="tablist"
        aria-label="Chế độ mô phỏng lượng giác và cấp số nhân"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "sequence"}
          onClick={() => handleModeSwitch("sequence")}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
            mode === "sequence"
              ? "bg-[#047857] text-white border-[#047857] hover:bg-[#065F46]"
              : "bg-white text-[#141413] border-[#E6E2D8] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
          }`}
        >
          Hội tụ CSN lùi vô hạn
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === "trig"}
          onClick={() => handleModeSwitch("trig")}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
            mode === "trig"
              ? "bg-[#047857] text-white border-[#047857] hover:bg-[#065F46]"
              : "bg-white text-[#141413] border-[#E6E2D8] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
          }`}
        >
          Vòng tròn &amp; Sóng xoắn lượng giác
        </button>
      </div>

      {/* Main Split Stage + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <Lesson3DStage
            title={
              mode === "sequence"
                ? "Mô hình 3D: Cột tổng riêng S₁…S₈ tiệm cận mặt phẳng giới hạn S∞"
                : "Mô hình 3D: Đường xoắn đơn vị chiếu vuông góc thành sóng sin θ và cos θ"
            }
            ariaLabel={
              mode === "sequence"
                ? "Mô hình không gian ba chiều minh họa dãy tổng riêng cấp số nhân hội tụ về giới hạn S vô cực"
                : "Mô hình không gian ba chiều minh họa đường xoắn lượng giác và hai hình chiếu sóng sin, sóng cos"
            }
            isPrint={isPrint}
            fallback2D={fallback2D}
            cameraPresets={cameraPresets}
            activePresetId={presetId}
            onSelectPreset={(id) => setPresetId(id)}
            onResetCamera={handleResetCamera}
            legendItems={legendItems}
            statusBadge={statusBadge}
          >
            {({ isVisible, reducedMotion }) => (
              <DynamicTrigSequence3DScene
                mode={mode}
                q={qEffective}
                theta={theta}
                isVisible={isVisible}
                reducedMotion={reducedMotion}
                cameraPose={activePose}
                resetNonce={resetNonce}
              />
            )}
          </Lesson3DStage>
        </div>

        {/* Interactive Parameter Panel */}
        <div className="lg:col-span-5 space-y-3.5 no-print print:hidden">
          {mode === "sequence" ? (
            <>
              <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-sm text-[#141413]">
                <MathText
                  text={
                    isOneThird
                      ? "$u_1 = 6,\\quad q = \\dfrac{1}{3}$"
                      : `$u_1 = 6,\\quad q = ${vnNum(qEffective, 2)}$`
                  }
                />
              </div>

              <div className="rounded-xl bg-[#F2EFE9] border border-[#E6E2D8] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
                  <label htmlFor={`${sliderId}-q`}>Thay đổi công bội q</label>
                  <span className="font-mono tabular-nums text-[#047857]">
                    q = {isOneThird ? "1/3" : vnNum(qEffective, 2)}
                  </span>
                </div>
                <div className="flex items-center min-h-[44px]">
                  <input
                    id={`${sliderId}-q`}
                    type="range"
                    min={-0.6}
                    max={0.7}
                    step={0.05}
                    value={q}
                    aria-label="Thay đổi công bội q của cấp số nhân lùi vô hạn"
                    onChange={(e) => setQ(parseFloat(e.target.value))}
                    className="w-full accent-[#047857] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 rounded"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {Q_PRESETS.map((p) => {
                  const isActive = Math.abs(q - p.val) < 0.015;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setQ(p.val)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                        isActive
                          ? "bg-[#047857] text-white border-[#047857] hover:bg-[#065F46]"
                          : "bg-white text-[#141413] border-[#E6E2D8] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
                      }`}
                    >
                      <MathText text={p.label} />
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#EBF5F0] border border-[#059669]/25 p-3.5 text-xs text-[#065F46] space-y-1.5 leading-relaxed">
                <div>
                  <MathText
                    text={`Giới hạn tổng lùi vô hạn: $S_\\infty = \\dfrac{u_1}{1-q} = ${vnNum(sInf, 2)}$`}
                  />
                </div>
                <div>
                  <MathText text={`Tổng riêng thứ 8: $S_8 = ${vnNum(s8, 3)}$`} />
                </div>
                <div className="text-[#9A4326] font-medium">
                  <MathText
                    text={`Sai lệch hội tụ: $|S_\\infty - S_8| = ${vnNum(gap, 3)}$`}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#E6E2D8] p-3.5 text-xs text-[#57534E] leading-relaxed">
                Khi <MathText text="$|q| < 1$" />, các cột tổng riêng tiến sát mặt phẳng{" "}
                <MathText text="$S_\infty$" />. Nếu <MathText text="$q < 0$" />, dãy tổng đan dấu dao động quanh giới hạn rồi tắt dần.
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-sm text-[#141413]">
                <MathText
                  text={`$\\theta = ${vnNum(theta, 2)}\\text{ rad} \\approx ${vnNum(degVal, 0)}^\\circ$`}
                />
              </div>

              <div className="rounded-xl bg-[#F2EFE9] border border-[#E6E2D8] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
                  <label htmlFor={`${sliderId}-theta`}>Quay góc lượng giác θ</label>
                  <span className="font-mono tabular-nums text-[#047857]">
                    {vnNum(degVal, 0)}°
                  </span>
                </div>
                <div className="flex items-center min-h-[44px]">
                  <input
                    id={`${sliderId}-theta`}
                    type="range"
                    min={0}
                    max={Math.PI * 2}
                    step={0.01}
                    value={theta}
                    aria-label="Quay góc lượng giác theta từ 0 đến 2 pi"
                    onChange={(e) => setTheta(parseFloat(e.target.value))}
                    className="w-full accent-[#047857] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {THETA_PRESETS.map((p) => {
                  const isActive = Math.abs(theta - p.val) < 0.03;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setTheta(p.val)}
                      className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] ${
                        isActive
                          ? "bg-[#047857] text-white border-[#047857] hover:bg-[#065F46]"
                          : "bg-white text-[#141413] border-[#E6E2D8] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
                      }`}
                    >
                      <MathText text={p.label} />
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#EBF5F0] border border-[#059669]/25 p-3 text-[#065F46]">
                  <div className="font-semibold mb-1">Chiếu vách đứng (sin)</div>
                  <div className="font-mono text-sm font-bold tabular-nums">
                    sin θ = {vnNum(sinVal, 3)}
                  </div>
                </div>

                <div className="rounded-xl bg-[#FBF2EE] border border-[#E9C6B8] p-3 text-[#9A4326]">
                  <div className="font-semibold mb-1">Chiếu mặt đáy (cos)</div>
                  <div className="font-mono text-sm font-bold tabular-nums">
                    cos θ = {vnNum(cosVal, 3)}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#E6E2D8] p-3.5 text-xs text-[#57534E] leading-relaxed space-y-1">
                <div>
                  <MathText
                    text={`Hằng đẳng thức: $\\sin^2\\theta + \\cos^2\\theta = ${vnNum(sinVal * sinVal + cosVal * cosVal, 2)}$`}
                  />
                </div>
                <div>
                  Chuyển động tròn đều dọc trục chiều sâu tạo thành đường xoắn 3D; chiếu ngang ra sóng sin, chiếu đứng ra sóng cos.
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
