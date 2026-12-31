"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

export interface CameraPresetOption {
  id: string;
  label: string;
}

export interface Lesson3DStageState {
  isVisible: boolean;
  reducedMotion: boolean;
}

export interface Lesson3DStageProps {
  title: string;
  ariaLabel: string;
  isPrint?: boolean;
  fallback2D: React.ReactNode;
  cameraPresets?: CameraPresetOption[];
  activePresetId?: string;
  onSelectPreset?: (presetId: string) => void;
  onResetCamera?: () => void;
  legendItems?: ReadonlyArray<{ label: string; colorHex: string }>;
  statusBadge?: string;
  heightClassName?: string;
  children: React.ReactNode | ((state: Lesson3DStageState) => React.ReactNode);
}

const Lesson3DStageContext = createContext<Lesson3DStageState>({
  isVisible: true,
  reducedMotion: false,
});

export function useLesson3DStageState(): Lesson3DStageState {
  return useContext(Lesson3DStageContext);
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function Lesson3DStage({
  title,
  ariaLabel,
  isPrint = false,
  fallback2D,
  cameraPresets,
  activePresetId,
  onSelectPreset,
  onResetCamera,
  legendItems,
  statusBadge,
  heightClassName = "h-[320px] sm:h-[360px] lg:h-[380px]",
  children,
}: Lesson3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inViewRef = useRef<boolean>(true);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (isPrint) return;

    setWebglReady(detectWebGLSupport());

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMotionChange);

    const onVisibilityChange = () => {
      setIsVisible(inViewRef.current && !document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const el = stageRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          inViewRef.current = Boolean(entry?.isIntersecting);
          setIsVisible(inViewRef.current && !document.hidden);
        },
        { threshold: 0.08 }
      );
      observer.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      observer?.disconnect();
    };
  }, [isPrint]);

  if (isPrint) {
    return (
      <div className="bg-white rounded-xl border border-[#E6E2D8] p-2">
        {fallback2D}
      </div>
    );
  }

  const stageState: Lesson3DStageState = { isVisible, reducedMotion };
  const resolvedChildren =
    typeof children === "function" ? children(stageState) : children;

  const hasCameraBar =
    Boolean(cameraPresets && cameraPresets.length > 0) || Boolean(onResetCamera);

  const fallbackBox = (
    <div className="w-full h-full overflow-auto bg-white p-2 flex items-center justify-center">
      {fallback2D}
    </div>
  );

  return (
    <div ref={stageRef} className="space-y-3">
      <div className="no-print print:hidden rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] overflow-hidden">
        {/* Stage Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#F2EFE9] border-b border-[#E6E2D8]">
          <div className="text-xs font-semibold text-[#141413] leading-snug">
            {title}
          </div>
          {statusBadge && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#EBF5F0] text-[#065F46] border border-[#059669]/25">
              {statusBadge}
            </span>
          )}
        </div>

        {/* Stacking-isolated 3D Viewport */}
        <div
          className={`relative z-0 overflow-hidden w-full ${heightClassName} bg-[radial-gradient(circle_at_50%_42%,#FAF9F5_0%,#F2EFE9_82%)]`}
          role="img"
          aria-label={ariaLabel}
        >
          {webglReady ? (
            <Lesson3DStageContext.Provider value={stageState}>
              <CanvasErrorBoundary fallback={fallbackBox}>
                {resolvedChildren}
              </CanvasErrorBoundary>
            </Lesson3DStageContext.Provider>
          ) : (
            fallbackBox
          )}
        </div>

        {/* Camera Controls & Legend Bar */}
        {(hasCameraBar || (legendItems && legendItems.length > 0) || webglReady) && (
          <div className="bg-[#FAF9F5] border-t border-[#E6E2D8] px-3.5 py-2.5 space-y-2.5">
            {hasCameraBar && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {cameraPresets?.map((preset) => {
                    const isActive = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={!webglReady}
                        aria-pressed={isActive}
                        onClick={() => onSelectPreset?.(preset.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
                          isActive
                            ? "bg-[#047857] text-white border-[#047857] hover:bg-[#065F46]"
                            : "bg-white text-[#141413] border-[#E6E2D8] hover:bg-[#F2EFE9] hover:border-[#047857]/50"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {onResetCamera && (
                  <button
                    type="button"
                    disabled={!webglReady}
                    onClick={onResetCamera}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E2D8] bg-white text-[#141413] hover:bg-[#F2EFE9] hover:border-[#C96442]/50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#C96442]" />
                    <span>Đặt lại góc nhìn</span>
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
              {legendItems && legendItems.length > 0 ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  {legendItems.map((item) => (
                    <span
                      key={item.label}
                      className="inline-flex items-center gap-1.5 font-medium"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#141413]/15"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <span />
              )}

              {webglReady && (
                <span className="text-xs text-[#78716C]">
                  Kéo để xoay · Cuộn để thu phóng
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Print-only 2D Vector SVG Fallback (Ctrl+P without ?print=1) */}
      <div className="hidden print:block bg-white rounded-xl border border-[#E6E2D8] p-2">
        {fallback2D}
      </div>
    </div>
  );
}
