"use client";

import React, { useId, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MathText } from "@/components/ui/MathText";
import { Lesson3DStage } from "../Lesson3DStage";
import { AxisArrowDef, MATH_FONT, vnNum } from "../svgMathShared";
import type {
  IntegralMode,
  IntegralRevolution3DSceneProps,
} from "./IntegralRevolution3DScene";
import type { CameraPose } from "./StudioCanvasShell";

const DynamicIntegral3DScene = dynamic<IntegralRevolution3DSceneProps>(
  () =>
    import("./IntegralRevolution3DScene").then(
      (m) => m.IntegralRevolution3DScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full overflow-auto bg-white p-2 flex items-center justify-center">
        <IntegralFallback2D mode="revolution" x0={2.5} absMode={true} />
      </div>
    ),
  }
);

type CameraPresetId = "iso" | "front";

function getCameraPose(mode: IntegralMode, presetId: CameraPresetId): CameraPose {
  if (presetId === "front") {
    return mode === "revolution"
      ? { position: [0, 0.25, 6.2], target: [0, 0, 0] }
      : { position: [0, 0.45, 5.8], target: [0, 0.25, 0] };
  }
  return mode === "revolution"
    ? { position: [4.5, 2.9, 5.2], target: [0, 0, 0] }
    : { position: [3.4, 2.3, 4.8], target: [0, 0.25, 0] };
}

function IntegralFallback2D({
  mode,
  x0,
  absMode,
}: {
  mode: IntegralMode;
  x0: number;
  absMode: boolean;
}) {
  const uid = useId();
  const arrowId = `${uid}-arrow`;

  if (mode === "revolution") {
    const toX = (x: number) => 56 + x * 64;
    const toY = (y: number) => 136 - y * 46;
    const topCurve: string[] = [];
    const botCurve: string[] = [];
    for (let x = 0; x <= 4.01; x += 0.1) {
      const r = Math.sqrt(x);
      topCurve.push(`${x === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(r).toFixed(1)}`);
      botCurve.push(`${x === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(-r).toFixed(1)}`);
    }
    const r0 = Math.sqrt(x0);
    const rx = 10;
    const ry = r0 * 46;

    return (
      <svg
        viewBox="0 0 360 250"
        className="w-full h-auto block"
        style={{ fontFamily: MATH_FONT }}
        role="img"
        aria-label="Mặt cắt khối tròn xoay khi quay y bằng căn x quanh trục Ox"
      >
        <defs>
          <AxisArrowDef id={arrowId} />
        </defs>
        {/* Shaded profile */}
        <path
          d={`${topCurve.join(" ")} L${toX(4)},${toY(-2)} ${botCurve.slice().reverse().join(" ").replace(/^M/, "L")} Z`}
          fill="#059669"
          fillOpacity="0.16"
        />
        <ellipse cx={toX(4)} cy={toY(0)} rx={14} ry={92} fill="#059669" fillOpacity="0.14" stroke="#047857" strokeWidth="1.4" />
        {/* Slice ellipse at x0 */}
        <ellipse cx={toX(x0)} cy={toY(0)} rx={rx} ry={ry} fill="#C96442" fillOpacity="0.22" stroke="#9A4326" strokeWidth="1.8" />
        <line x1={toX(x0)} y1={toY(0)} x2={toX(x0)} y2={toY(r0)} stroke="#9A4326" strokeWidth="2" />
        {/* Axes */}
        <line x1={32} y1={toY(0)} x2={340} y2={toY(0)} stroke="#141413" strokeWidth="1.4" markerEnd={`url(#${arrowId})`} />
        <line x1={toX(0)} y1={232} x2={toX(0)} y2={20} stroke="#141413" strokeWidth="1.4" markerEnd={`url(#${arrowId})`} />
        {/* Curves */}
        <path d={topCurve.join(" ")} fill="none" stroke="#141413" strokeWidth="2.1" />
        <path d={botCurve.join(" ")} fill="none" stroke="#047857" strokeWidth="1.4" strokeDasharray="4,3" />
        {/* Labels */}
        <text x={342} y={toY(0) + 4} fontSize="13" fontStyle="italic" fill="#141413">x</text>
        <text x={toX(0) + 8} y={26} fontSize="13" fontStyle="italic" fill="#141413">y</text>
        <text x={toX(0) - 14} y={toY(0) + 14} fontSize="12" fontStyle="italic" fill="#57534E">O</text>
        <text x={toX(4) + 16} y={toY(0) + 16} fontSize="12" fill="#57534E">4</text>
        <text x={toX(x0) + (x0 > 2.6 ? -10 : 10)} y={toY(r0 * 0.45)} fontSize="12" fontWeight="700" textAnchor={x0 > 2.6 ? "end" : "start"} fill="#9A4326">
          r = √{vnNum(x0, 1)}
        </text>
        <text x={toX(x0)} y={toY(0) + 16} fontSize="12" textAnchor="middle" fill="#9A4326">
          x₀ = {vnNum(x0, 1)}
        </text>
        <text x={toX(3.35)} y={toY(Math.sqrt(3.35)) - 14} fontSize="12.5" fontStyle="italic" textAnchor="middle" fill="#141413">
          y = √x
        </text>
      </svg>
    );
  }

  const toX = (x: number) => 145 + x * 78;
  const toY = (y: number) => 172 - y * 44;

  const curve: string[] = [];
  for (let x = -1.25; x <= 2.15; x += 0.07) {
    curve.push(`${x === -1.25 ? "M" : "L"}${toX(x).toFixed(1)},${toY(x * x - 1).toFixed(1)}`);
  }
  const negFill = [`M${toX(-1)},${toY(0)}`];
  for (let x = -1; x <= 1.01; x += 0.07) {
    negFill.push(`L${toX(x).toFixed(1)},${toY(absMode ? Math.abs(x * x - 1) : x * x - 1).toFixed(1)}`);
  }
  negFill.push(`L${toX(1)},${toY(0)} Z`);

  const posFill = [`M${toX(1)},${toY(0)}`];
  for (let x = 1; x <= 2.01; x += 0.07) {
    posFill.push(`L${toX(x).toFixed(1)},${toY(x * x - 1).toFixed(1)}`);
  }
  posFill.push(`L${toX(2)},${toY(0)} Z`);

  return (
    <svg
      viewBox="0 0 360 250"
      className="w-full h-auto block"
      style={{ fontFamily: MATH_FONT }}
      role="img"
      aria-label="So sánh tích phân đại số và diện tích hình phẳng của y bằng x bình phương trừ 1"
    >
      <defs>
        <AxisArrowDef id={arrowId} />
      </defs>
      <path d={negFill.join(" ")} fill={absMode ? "#059669" : "#C96442"} fillOpacity="0.22" />
      <path d={posFill.join(" ")} fill="#059669" fillOpacity="0.22" />
      <line x1={26} y1={toY(0)} x2={338} y2={toY(0)} stroke="#141413" strokeWidth="1.4" markerEnd={`url(#${arrowId})`} />
      <line x1={toX(0)} y1={232} x2={toX(0)} y2={20} stroke="#141413" strokeWidth="1.4" markerEnd={`url(#${arrowId})`} />
      <path d={curve.join(" ")} fill="none" stroke="#141413" strokeWidth="2.1" strokeLinejoin="round" />

      <text x={342} y={toY(0) + 4} fontSize="13.5" fontStyle="italic" fill="#141413">x</text>
      <text x={toX(0) + 8} y={24} fontSize="13.5" fontStyle="italic" fill="#141413">y</text>
      <text x={toX(0) - 13} y={toY(0) - 6} fontSize="12" fontStyle="italic" fill="#57534E">O</text>
      <text x={toX(-1) - 14} y={toY(0) - 6} fontSize="12" fill="#57534E">−1</text>
      <text x={toX(1)} y={toY(0) + 16} fontSize="12" textAnchor="middle" fill="#57534E">1</text>
      <text x={toX(2)} y={toY(0) + 16} fontSize="12" textAnchor="middle" fill="#57534E">2</text>

      <text
        x={toX(0) + 22}
        y={absMode ? toY(0.45) : toY(-0.45)}
        fontSize="12"
        fontWeight="700"
        fill={absMode ? "#065F46" : "#9A4326"}
      >
        {absMode ? "+4/3" : "−4/3"}
      </text>
      <text x={toX(1.62)} y={toY(0.75)} fontSize="12" textAnchor="middle" fontWeight="700" fill="#065F46">
        +4/3
      </text>
    </svg>
  );
}

export function IntegralRevolutionWidget({ isPrint = false }: { isPrint?: boolean }) {
  const [mode, setMode] = useState<IntegralMode>("revolution");
  const [sweepAngle, setSweepAngle] = useState<number>(270);
  const [x0, setX0] = useState<number>(2.5);
  const [absMode, setAbsMode] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("iso");
  const [resetNonce, setResetNonce] = useState<number>(0);

  const cameraPose = useMemo(
    () => getCameraPose(mode, cameraPreset),
    [mode, cameraPreset]
  );

  const legendItems = useMemo(() => {
    if (mode === "revolution") {
      return [
        { label: "Đường sinh y = √x", colorHex: "#141413" },
        { label: "Khối tròn xoay quanh Ox", colorHex: "#059669" },
        { label: "Thiết diện tròn tại x₀", colorHex: "#C96442" },
      ];
    }
    return [
      { label: "Miền dương (+4/3)", colorHex: "#059669" },
      {
        label: absMode ? "Miền lấy đối xứng (+4/3)" : "Miền âm dưới Ox (−4/3)",
        colorHex: absMode ? "#047857" : "#C96442",
      },
    ];
  }, [mode, absMode]);

  const fallback2D = (
    <IntegralFallback2D mode={mode} x0={x0} absMode={absMode} />
  );

  const statusBadge =
    mode === "revolution"
      ? sweepAngle === 360
        ? "V = 8π"
        : `V(${sweepAngle}°) = ${vnNum((8 * sweepAngle) / 360, 1)}π`
      : absMode
      ? "S = 8/3"
      : "I = 0";

  return (
    <div className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 sm:p-5 space-y-4">
      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 no-print print:hidden">
        {([
          { id: "revolution", label: "1. Khối tròn xoay quanh Ox" },
          { id: "signed-area", label: "2. Diện tích và Tích phân" },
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
              mode === "revolution"
                ? "Khối tròn xoay 3D khi quay y = √x trên [0; 4] quanh Ox"
                : "Khối tích phân nổi 3D của y = x² − 1 trên [−1; 2]"
            }
            ariaLabel="Mô phỏng 3D ứng dụng tích phân"
            isPrint={isPrint}
            fallback2D={fallback2D}
            cameraPresets={[
              { id: "iso", label: "Góc nhìn 3D" },
              { id: "front", label: "Mặt Oxy" },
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
              <DynamicIntegral3DScene
                mode={mode}
                sweepAngle={sweepAngle}
                x0={x0}
                absMode={absMode}
                cameraPose={cameraPose}
                resetNonce={resetNonce}
                isVisible={isVisible}
                reducedMotion={reducedMotion}
              />
            )}
          </Lesson3DStage>
        </div>

        {/* Right Controls & Readout */}
        <div className="lg:col-span-5 space-y-3.5">
          {mode === "revolution" ? (
            <>
              <div className="rounded-xl bg-white border border-[#E6E2D8] px-3.5 py-2.5 text-center text-xs text-[#141413]">
                <MathText text={"$V = \\pi \\int_0^4 (\\sqrt{x})^2\\,dx = \\pi \\int_0^4 x\\,dx = 8\\pi$"} />
              </div>

              <div className="space-y-1 no-print print:hidden">
                <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
                  <label htmlFor="rev-angle-slider">Góc quét quanh trục Ox</label>
                  <span className="font-mono tabular-nums text-[#047857]">
                    {sweepAngle}°
                  </span>
                </div>
                <div className="flex items-center min-h-[44px]">
                  <input
                    id="rev-angle-slider"
                    type="range"
                    min={30}
                    max={360}
                    step={15}
                    value={sweepAngle}
                    aria-label="Góc quét khối tròn xoay quanh trục Ox theo độ"
                    onChange={(e) => setSweepAngle(parseInt(e.target.value, 10))}
                    className="w-full accent-[#047857] cursor-pointer"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {[90, 180, 360].map((deg) => {
                    const active = sweepAngle === deg;
                    return (
                      <button
                        key={deg}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSweepAngle(deg)}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                          active
                            ? "bg-[#047857] border-[#047857] text-white"
                            : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                        }`}
                      >
                        {deg}°
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1 no-print print:hidden">
                <div className="flex items-center justify-between text-xs font-semibold text-[#57534E]">
                  <label htmlFor="rev-slice-slider">Vị trí lát cắt thiết diện x₀</label>
                  <span className="font-mono tabular-nums text-[#9A4326]">
                    x₀ = {vnNum(x0, 1)}
                  </span>
                </div>
                <div className="flex items-center min-h-[44px]">
                  <input
                    id="rev-slice-slider"
                    type="range"
                    min={0.5}
                    max={3.8}
                    step={0.1}
                    value={x0}
                    aria-label="Vị trí lát cắt tròn x0 trên đoạn 0,5 đến 3,8"
                    onChange={(e) => setX0(parseFloat(e.target.value))}
                    className="w-full accent-[#C96442] cursor-pointer"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-[#EBF5F0] border border-[#059669]/25 p-3.5 text-xs leading-relaxed text-[#065F46] space-y-1.5">
                <div className="font-bold">
                  <MathText
                    text={`Thiết diện tròn tại $x_0 = ${vnNum(x0, 1)}$ có bán kính $r = \\sqrt{${vnNum(x0, 1)}} \\approx ${vnNum(Math.sqrt(x0), 2)}$`}
                  />
                </div>
                <div>
                  <MathText
                    text={`Diện tích lát cắt $S(x_0) = \\pi r^2 = ${vnNum(x0, 1)}\\pi$. Tích phân toàn phần trên $[0;4]$ cho thể tích tròn $360^\\circ$ là $V = 8\\pi$.`}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-2 no-print print:hidden">
                <button
                  type="button"
                  aria-pressed={absMode}
                  onClick={() => setAbsMode(true)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                    absMode
                      ? "bg-[#047857] border-[#047857] text-white hover:bg-[#065F46]"
                      : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                  }`}
                >
                  <MathText text="Diện tích hình phẳng: $\int_{-1}^{2} |x^2 - 1|\,dx$" />
                </button>
                <button
                  type="button"
                  aria-pressed={!absMode}
                  onClick={() => setAbsMode(false)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                    !absMode
                      ? "bg-[#C96442] border-[#C96442] text-white hover:bg-[#9A4326]"
                      : "bg-white border-[#E6E2D8] text-[#141413] hover:bg-[#F2EFE9]"
                  }`}
                >
                  <MathText text="Tích phân đại số: $\int_{-1}^{2} (x^2 - 1)\,dx$" />
                </button>
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs leading-relaxed space-y-1.5 ${
                  absMode
                    ? "bg-[#EBF5F0] border-[#059669]/25 text-[#065F46]"
                    : "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"
                }`}
              >
                <div className="font-bold">
                  {absMode
                    ? "Tách cận tại x = 1 để giữ toàn bộ diện tích dương"
                    : "Miền dưới trục hoành mang giá trị âm"}
                </div>
                <div>
                  <MathText
                    text={
                      absMode
                        ? "Kết quả: $\\dfrac{4}{3} + \\dfrac{4}{3} = \\dfrac{8}{3}$. Phần âm trên $[-1; 1]$ được lấy trị tuyệt đối lật lên trên trục $Ox$."
                        : "Kết quả: $-\\dfrac{4}{3} + \\dfrac{4}{3} = 0$. Hai khối đối xứng dấu trên $[-1;1]$ và $[1;2]$ triệt tiêu hoàn toàn."
                    }
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
