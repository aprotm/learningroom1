"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Box, BarChart3 } from "lucide-react";
import type { TelemetryNodeDatum } from "./AdminTelemetryLattice3D";

const AdminTelemetryLattice3D = dynamic(
  () => import("./AdminTelemetryLattice3D"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center text-xs text-[#57534E]">
        Đang khởi tạo mô hình 3D...
      </div>
    ),
  }
);

class TelemetryErrorBoundary extends React.Component<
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

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

interface AdminTelemetryLatticeWidgetProps {
  title: string;
  subtitle: string;
  nodes: TelemetryNodeDatum[];
  activeKey?: string;
  onSelectNode?: (key: string) => void;
  className?: string;
}

const STORAGE_KEY = "hsa_admin_3d_telemetry";

export function AdminTelemetryLatticeWidget({
  title,
  subtitle,
  nodes,
  activeKey,
  onSelectNode,
  className = "",
}: AdminTelemetryLatticeWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(false);
  const [enabled3D, setEnabled3D] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGL());
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "0") setEnabled3D(false);
    } catch {}

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", onChange);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      media.removeEventListener("change", onChange);
      observer.disconnect();
    };
  }, []);

  const total = useMemo(
    () => nodes.reduce((acc, n) => acc + Math.max(0, n.value), 0),
    [nodes]
  );

  const toggle3D = () => {
    setEnabled3D((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {}
      return next;
    });
  };

  const show3D = webglReady && enabled3D;

  const fallbackBars = (
    <div className="w-full h-full flex flex-col justify-center gap-3 px-4 py-5">
      {nodes.map((node) => {
        const pct = total > 0 ? Math.round((Math.max(0, node.value) / total) * 100) : 0;
        const isActive = activeKey === node.key;
        return (
          <button
            key={node.key}
            type="button"
            onClick={() => onSelectNode?.(node.key)}
            className={`w-full text-left space-y-1.5 rounded-lg p-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
              isActive ? "bg-[#F2EFE9]" : "hover:bg-[#FAF9F5]"
            }`}
          >
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-medium text-[#141413] truncate">{node.label}</span>
              <span className="font-mono text-[#57534E] tabular-nums shrink-0">
                {node.value.toLocaleString("vi-VN")} ({pct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E6E2D8] overflow-hidden">
              <div
                className="h-full rounded-full transition-transform duration-300 origin-left"
                style={{
                  backgroundColor: node.color,
                  width: "100%",
                  transform: `scaleX(${Math.max(0.02, pct / 100)})`,
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={`bg-white border border-[#E6E2D8] rounded-xl overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#E6E2D8] bg-[#FAF9F5] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#141413] leading-snug">
            {title}
          </h2>
          <p className="text-xs text-[#57534E] mt-0.5 truncate">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={toggle3D}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#E6E2D8] bg-white hover:bg-[#F2EFE9] text-xs font-medium text-[#141413] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] transition-colors cursor-pointer shrink-0"
        >
          {show3D ? (
            <>
              <BarChart3 className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
              <span>Xem biểu đồ 2D</span>
            </>
          ) : (
            <>
              <Box className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
              <span>Bật mô hình 3D</span>
            </>
          )}
        </button>
      </div>

      {/* Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E6E2D8]">
        {/* Viewport */}
        <div className="lg:col-span-7 h-[240px] sm:h-[260px] bg-[#FAF9F5]/60 relative">
          {show3D ? (
            <TelemetryErrorBoundary fallback={fallbackBars}>
              <AdminTelemetryLattice3D
                nodes={nodes}
                activeKey={activeKey}
                onSelectNode={onSelectNode}
                reducedMotion={reducedMotion}
                isVisible={isVisible}
              />
            </TelemetryErrorBoundary>
          ) : (
            fallbackBars
          )}
        </div>

        {/* Interactive Legend / Accessible Controls */}
        <div className="lg:col-span-5 divide-y divide-[#E6E2D8] flex flex-col justify-center">
          {nodes.map((node) => {
            const pct = total > 0 ? Math.round((Math.max(0, node.value) / total) * 100) : 0;
            const isActive = activeKey === node.key;
            return (
              <button
                key={node.key}
                type="button"
                onClick={() => onSelectNode?.(node.key)}
                className={`w-full px-5 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#047857] ${
                  isActive ? "bg-[#F2EFE9]" : "hover:bg-[#FAF9F5]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: node.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#141413] truncate">
                      {node.label}
                    </div>
                    {node.description && (
                      <div className="text-xs text-[#57534E] truncate">
                        {node.description}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-semibold text-[#141413] tabular-nums">
                    {node.value.toLocaleString("vi-VN")}
                  </div>
                  <div className="font-mono text-xs text-[#57534E] tabular-nums">
                    {pct}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
