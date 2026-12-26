"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { ThinkingFacetIndex } from "./GeometryOfThinkingCanvas";

const GeometryOfThinkingCanvas = dynamic(
  () =>
    import("./GeometryOfThinkingCanvas").then(
      (mod) => mod.GeometryOfThinkingCanvas
    ),
  {
    ssr: false,
    loading: () => <StaticEditorialArtwork />,
  }
);

const FACETS: ReadonlyArray<{
  id: ThinkingFacetIndex;
  code: string;
  label: string;
  duration: string;
  caption: string;
  dotColor: string;
}> = [
  {
    id: 0,
    code: "01",
    label: "Định lượng",
    duration: "75 phút",
    caption: "50 câu Toán học & Xử lý số liệu — gồm 35 trắc nghiệm và 15 câu điền đáp án ngắn.",
    dotColor: "bg-[#059669]",
  },
  {
    id: 1,
    code: "02",
    label: "Định tính",
    duration: "60 phút",
    caption: "50 câu Ngôn ngữ – Văn học — gồm 25 câu đơn lẻ và 5 chùm ngữ liệu chia đôi màn hình.",
    dotColor: "bg-[#141413]",
  },
  {
    id: 2,
    code: "03",
    label: "Tự chọn",
    duration: "60 phút",
    caption: "50 câu chọn Tuyến B1 (3 trong 5 môn Khoa học) hoặc Tuyến B2 (Tiếng Anh học thuật).",
    dotColor: "bg-[#C96442]",
  },
];

function StaticEditorialArtwork() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#F2EFE9]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/Images/editorial/hero-editorial-desk.jpg"
        alt="Minh họa không gian học thuật và hình học tư duy HSARoom"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <StaticEditorialArtwork />;
    }
    return this.props.children;
  }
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

export function GeometryOfThinkingHeroStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeFacet, setActiveFacet] = useState<ThinkingFacetIndex>(0);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMotionChange);

    const onVisibilityChange = () => {
      if (document.hidden) setIsVisible(false);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const el = stageRef.current;
    let observer: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          setIsVisible(Boolean(entry?.isIntersecting) && !document.hidden);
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
  }, []);

  const currentFacet = FACETS[activeFacet];

  return (
    <div
      ref={stageRef}
      className="w-full rounded-2xl bg-[#F2EFE9] border border-[#E6E2D8] overflow-hidden shadow-[0_1px_2px_rgba(20,20,19,0.04),0_18px_38px_-24px_rgba(20,20,19,0.16)]"
    >
      {/* 3D Sculptural Canvas Stage with Static Editorial Fallback */}
      <div
        className="relative w-full h-[300px] sm:h-[360px] lg:h-[400px] bg-[radial-gradient(circle_at_50%_42%,#FAF9F5_0%,#F2EFE9_78%)]"
        role="img"
        aria-label="Tác phẩm 3D Hình học của Tư duy biểu trưng cho 3 phần thi Đánh giá năng lực ĐHQGHN: Định lượng, Định tính và Tự chọn"
      >
        {webglReady ? (
          <CanvasErrorBoundary>
            <GeometryOfThinkingCanvas
              activeFacet={activeFacet}
              isVisible={isVisible}
              reducedMotion={reducedMotion}
            />
          </CanvasErrorBoundary>
        ) : (
          <StaticEditorialArtwork />
        )}

        {/* Quiet architectural plate caption — bottom-left */}
        <div className="pointer-events-none absolute top-3.5 left-4 flex items-center gap-2 text-[11px] font-mono tracking-[0.06em] uppercase text-[#57534E]">
          <span className={`w-2 h-2 rounded-full ${currentFacet.dotColor}`} />
          <span>Hình học tư duy · {currentFacet.code}/03</span>
        </div>
      </div>

      {/* Interactive 3-Pillar Perspective Switcher */}
      <div className="bg-[#FAF9F5] border-t border-[#E6E2D8] p-4 sm:p-5 space-y-3">
        <div
          role="tablist"
          aria-label="Ba trụ cột cấu trúc bài thi HSA"
          className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F2EFE9] border border-[#E6E2D8]"
        >
          {FACETS.map((facet) => {
            const isSelected = activeFacet === facet.id;
            return (
              <button
                key={facet.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFacet(facet.id)}
                className={`px-2.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
                  isSelected
                    ? "bg-white text-[#141413] border border-[#E6E2D8] shadow-[0_1px_2px_rgba(20,20,19,0.06)]"
                    : "text-[#57534E] hover:text-[#141413] border border-transparent"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 hidden sm:inline-block ${facet.dotColor}`} />
                <span className="truncate">{facet.label}</span>
                <span className="font-mono text-[11px] text-[#78716C] hidden md:inline tabular-nums">
                  {facet.duration}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed min-h-[40px]">
          {currentFacet.caption}
        </p>
      </div>
    </div>
  );
}
