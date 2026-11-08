"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, ArrowRight, Play, Check, Eye, Sparkles } from "lucide-react";
import { MathText } from "@/components/ui/MathText";

/**
 * HeroSection Component
 * EdTech High-Conversion CBT Hero Section
 * 
 * Key styling and architectural decisions:
 * 1. Mobile-First Layout: Single-column on mobile, balanced 7:5 12-column grid on desktop (lg:grid-cols-12).
 * 2. Visual Hierarchy: Headline focuses on clear Value Proposition ("Thi thử như thật — Chấm điểm tức thì"). Body text >= 16px with line-height >= 1.6.
 * 3. Flat Palettes with Opacity Overlays: Deep Navy Blue (#0F172A), Emerald Green (#10B981), Slate-200/300 text for WCAG AA compliance.
 * 4. Micro-Interactions: Instant button transitions (<200ms), scale-105 hover feedback, and accessible focus rings.
 * 5. Free-Floating CBT Mockup: Pure exam content (no fake OS browser frames or workstation headers), subtle glow and single-layer shadow-2xl, floating with translateY +/- 10px over 3s infinite ease-in-out.
 */
interface HeroSectionProps {
  theme?: "light" | "dark-oxford" | "dark-fervid";
}

export function HeroSection({ theme = "light" }: HeroSectionProps) {
  // Option selection state within the floating CBT mockup
  const [selectedOption, setSelectedOption] = useState<string | null>("A");
  // Toggle between Interactive KaTeX Question Card and Hyper-Realistic 3D CBT Tablet View
  const [mockupMode, setMockupMode] = useState<"interactive" | "tablet">("interactive");

  const isLight = theme === "light";
  const isDarkOxford = theme === "dark-oxford";

  return (
    <section
      className={`relative w-full pt-10 pb-24 sm:pt-14 sm:pb-32 px-4 sm:px-6 lg:px-8 overflow-hidden transition-colors duration-300 ${
        isLight
          ? "bg-[#F8FAFC] text-slate-900 border-b border-slate-200/80"
          : isDarkOxford
          ? "bg-[#0B132B] text-white"
          : "bg-[#0B1528] text-white"
      }`}
    >
      {/* =====================================================================
          ACADEMIC CAD BLUEPRINT BACKGROUND & MATHEMATICAL WIREFRAMES
         ===================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          maskImage: isLight
            ? "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)"
            : "linear-gradient(to bottom, black 0%, black 82%, transparent 100%)",
          WebkitMaskImage: isLight
            ? "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)"
            : "linear-gradient(to bottom, black 0%, black 82%, transparent 100%)",
        }}
      >
        {/* Atmospheric radial spotlights */}
        {isLight ? (
          <>
            <div className="absolute -top-32 -left-20 w-[680px] h-[540px] bg-blue-500/[0.06] rounded-full blur-[140px]" />
            <div className="absolute top-1/4 -right-24 w-[640px] h-[580px] bg-indigo-500/[0.05] rounded-full blur-[150px]" />
            <div className="absolute top-2/3 left-1/3 w-[520px] h-[420px] bg-sky-400/[0.04] rounded-full blur-[120px]" />
          </>
        ) : isDarkOxford ? (
          <>
            <div className="absolute -top-32 -left-20 w-[680px] h-[540px] bg-blue-600/[0.14] rounded-full blur-[130px]" />
            <div className="absolute top-1/4 -right-24 w-[640px] h-[580px] bg-sky-500/[0.10] rounded-full blur-[150px]" />
            <div className="absolute top-2/3 left-1/3 w-[520px] h-[420px] bg-indigo-500/[0.06] rounded-full blur-[120px]" />
          </>
        ) : (
          <>
            <div className="absolute -top-32 -left-20 w-[680px] h-[540px] bg-emerald-500/[0.14] rounded-full blur-[130px]" />
            <div className="absolute top-1/4 -right-24 w-[640px] h-[580px] bg-sky-500/[0.10] rounded-full blur-[150px]" />
            <div className="absolute top-2/3 left-1/3 w-[520px] h-[420px] bg-teal-500/[0.06] rounded-full blur-[120px]" />
          </>
        )}

        {/* CAD Blueprint SVG Pattern Canvas */}
        <svg
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Minor 32px Grid Lines */}
            <pattern
              id="fervid-minor-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke={
                  isLight
                    ? "rgba(148, 163, 184, 0.22)"
                    : isDarkOxford
                    ? "rgba(255, 255, 255, 0.03)"
                    : "rgba(255, 255, 255, 0.035)"
                }
                strokeWidth="1"
              />
            </pattern>

            {/* Major 128px Grid with Crosshairs */}
            <pattern
              id="fervid-major-grid"
              width="128"
              height="128"
              patternUnits="userSpaceOnUse"
            >
              <rect width="128" height="128" fill="url(#fervid-minor-grid)" />
              <path
                d="M 128 0 L 0 0 0 128"
                fill="none"
                stroke={
                  isLight
                    ? "rgba(37, 99, 235, 0.09)"
                    : isDarkOxford
                    ? "rgba(59, 130, 246, 0.12)"
                    : "rgba(16, 185, 129, 0.085)"
                }
                strokeWidth="1.2"
              />
              {/* Coordinate Intersection Crosshair (+) */}
              <path
                d="M 0 -6 L 0 6 M -6 0 L 6 0"
                fill="none"
                stroke={
                  isLight
                    ? "rgba(37, 99, 235, 0.35)"
                    : isDarkOxford
                    ? "rgba(56, 189, 248, 0.4)"
                    : "rgba(16, 185, 129, 0.35)"
                }
                strokeWidth="1"
              />
            </pattern>

            {/* 3D Vector Arrowhead Marker */}
            <marker
              id="fervid-axis-arrow"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 1.5 L 8 5 L 0 8.5 z"
                fill={
                  isLight
                    ? "rgba(37, 99, 235, 0.6)"
                    : isDarkOxford
                    ? "rgba(56, 189, 248, 0.7)"
                    : "rgba(56, 189, 248, 0.6)"
                }
              />
            </marker>
          </defs>

          {/* Background Grid Canvas */}
          <rect width="100%" height="100%" fill="url(#fervid-major-grid)" />

          {/* Architectural Registration Brackets in Corners */}
          <g
            stroke={
              isLight
                ? "rgba(37, 99, 235, 0.4)"
                : isDarkOxford
                ? "rgba(56, 189, 248, 0.4)"
                : "rgba(16, 185, 129, 0.3)"
            }
            strokeWidth="1.5"
            fill="none"
          >
            {/* Top-Left Bracket */}
            <path d="M 32 52 L 32 32 L 52 32" />
            <circle
              cx="32"
              cy="32"
              r="2.5"
              fill={
                isLight
                  ? "rgba(37, 99, 235, 0.5)"
                  : isDarkOxford
                  ? "rgba(56, 189, 248, 0.5)"
                  : "rgba(16, 185, 129, 0.5)"
              }
            />
            {/* Top-Right Bracket */}
            <g style={{ transform: "translateX(100%)" }}>
              <path d="M -52 32 L -32 32 L -32 52" />
              <circle
                cx="-32"
                cy="32"
                r="2.5"
                fill={
                  isLight
                    ? "rgba(37, 99, 235, 0.5)"
                    : isDarkOxford
                    ? "rgba(56, 189, 248, 0.5)"
                    : "rgba(16, 185, 129, 0.5)"
                }
              />
            </g>
          </g>

          {/* ==============================================================
              TECHNICAL VECTOR GEOMETRY & MATHEMATICAL BLUEPRINT WATERMARKS
             ============================================================== */}
          <g className={isLight ? "opacity-75 sm:opacity-90" : "opacity-80 sm:opacity-95"}>
            
            {/* 1. Polar Coordinate & Trigonometry Reticle (Left Side) */}
            <g transform="translate(190, 270)">
              {/* Concentric Coordinate Rings */}
              <circle
                r="75"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.16)" : isDarkOxford ? "rgba(56, 189, 248, 0.14)" : "rgba(16, 185, 129, 0.15)"}
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <circle
                r="150"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.12)" : isDarkOxford ? "rgba(56, 189, 248, 0.11)" : "rgba(16, 185, 129, 0.12)"}
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle
                r="225"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.08)" : isDarkOxford ? "rgba(56, 189, 248, 0.08)" : "rgba(16, 185, 129, 0.08)"}
                strokeWidth="1"
                strokeDasharray="5 8"
              />
              <circle
                r="300"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.05)" : isDarkOxford ? "rgba(56, 189, 248, 0.05)" : "rgba(16, 185, 129, 0.05)"}
                strokeWidth="1"
                strokeDasharray="6 10"
              />

              {/* Main Orthogonal Axes */}
              <line
                x1="-300"
                y1="0"
                x2="300"
                y2="0"
                stroke={isLight ? "rgba(37, 99, 235, 0.18)" : isDarkOxford ? "rgba(56, 189, 248, 0.16)" : "rgba(16, 185, 129, 0.14)"}
                strokeWidth="1"
              />
              <line
                x1="0"
                y1="-300"
                x2="0"
                y2="300"
                stroke={isLight ? "rgba(37, 99, 235, 0.18)" : isDarkOxford ? "rgba(56, 189, 248, 0.16)" : "rgba(16, 185, 129, 0.14)"}
                strokeWidth="1"
              />

              {/* Angle Rays: 30°, 45°, 60° */}
              <line
                x1="-212"
                y1="-212"
                x2="212"
                y2="212"
                stroke={isLight ? "rgba(37, 99, 235, 0.10)" : isDarkOxford ? "rgba(56, 189, 248, 0.09)" : "rgba(16, 185, 129, 0.08)"}
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <line
                x1="-212"
                y1="212"
                x2="212"
                y2="-212"
                stroke={isLight ? "rgba(37, 99, 235, 0.10)" : isDarkOxford ? "rgba(56, 189, 248, 0.09)" : "rgba(16, 185, 129, 0.08)"}
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              {/* Angle Annotations */}
              <text
                x="156"
                y="-6"
                fill={isLight ? "rgba(37, 99, 235, 0.6)" : isDarkOxford ? "rgba(56, 189, 248, 0.5)" : "rgba(16, 185, 129, 0.4)"}
                fontSize="9"
                fontFamily="monospace"
              >
                0 rad [r=150]
              </text>
              <text
                x="6"
                y="-154"
                fill={isLight ? "rgba(37, 99, 235, 0.6)" : isDarkOxford ? "rgba(56, 189, 248, 0.5)" : "rgba(16, 185, 129, 0.4)"}
                fontSize="9"
                fontFamily="monospace"
              >
                90° · π/2
              </text>
              <text
                x="-210"
                y="-6"
                fill={isLight ? "rgba(37, 99, 235, 0.5)" : isDarkOxford ? "rgba(56, 189, 248, 0.4)" : "rgba(16, 185, 129, 0.3)"}
                fontSize="9"
                fontFamily="monospace"
              >
                180° · π
              </text>
              <text
                x="112"
                y="-112"
                fill={isLight ? "rgba(37, 99, 235, 0.55)" : isDarkOxford ? "rgba(56, 189, 248, 0.45)" : "rgba(16, 185, 129, 0.35)"}
                fontSize="9"
                fontFamily="monospace"
              >
                45° · π/4
              </text>
            </g>

            {/* 2. 3D Spatial Geometry Oxyz System & Wireframe (Right Side) */}
            <g transform="translate(860, 210)">
              {/* Spatial Coordinate Axes */}
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-170"
                stroke={isLight ? "rgba(15, 23, 42, 0.25)" : isDarkOxford ? "rgba(56, 189, 248, 0.35)" : "rgba(56, 189, 248, 0.25)"}
                strokeWidth="1.4"
                markerEnd="url(#fervid-axis-arrow)"
              />
              <line
                x1="0"
                y1="0"
                x2="-140"
                y2="80"
                stroke={isLight ? "rgba(15, 23, 42, 0.25)" : isDarkOxford ? "rgba(56, 189, 248, 0.35)" : "rgba(56, 189, 248, 0.25)"}
                strokeWidth="1.4"
                markerEnd="url(#fervid-axis-arrow)"
              />
              <line
                x1="0"
                y1="0"
                x2="160"
                y2="92"
                stroke={isLight ? "rgba(15, 23, 42, 0.25)" : isDarkOxford ? "rgba(56, 189, 248, 0.35)" : "rgba(56, 189, 248, 0.25)"}
                strokeWidth="1.4"
                markerEnd="url(#fervid-axis-arrow)"
              />

              {/* Axis Vector Labels */}
              <text
                x="10"
                y="-156"
                fill={isLight ? "rgba(15, 23, 42, 0.6)" : isDarkOxford ? "rgba(56, 189, 248, 0.7)" : "rgba(56, 189, 248, 0.55)"}
                fontSize="11"
                fontStyle="italic"
                fontFamily="serif"
              >
                Oz (k)
              </text>
              <text
                x="-154"
                y="96"
                fill={isLight ? "rgba(15, 23, 42, 0.6)" : isDarkOxford ? "rgba(56, 189, 248, 0.7)" : "rgba(56, 189, 248, 0.55)"}
                fontSize="11"
                fontStyle="italic"
                fontFamily="serif"
              >
                Ox (i)
              </text>
              <text
                x="168"
                y="104"
                fill={isLight ? "rgba(15, 23, 42, 0.6)" : isDarkOxford ? "rgba(56, 189, 248, 0.7)" : "rgba(56, 189, 248, 0.55)"}
                fontSize="11"
                fontStyle="italic"
                fontFamily="serif"
              >
                Oy (j)
              </text>

              {/* Spatial Projection Wireframe Box */}
              <polygon
                points="0,-85 92,-32 0,22 -92,-32"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.14)" : isDarkOxford ? "rgba(96, 165, 250, 0.16)" : "rgba(56, 189, 248, 0.12)"}
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <polygon
                points="-92,-32 0,22 0,105 -92,52"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.10)" : isDarkOxford ? "rgba(96, 165, 250, 0.12)" : "rgba(56, 189, 248, 0.10)"}
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <polygon
                points="0,22 92,-32 92,52 0,105"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.10)" : isDarkOxford ? "rgba(96, 165, 250, 0.12)" : "rgba(56, 189, 248, 0.10)"}
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Normal Vector n Perpendicular to Plane (SBC) */}
              <line
                x1="0"
                y1="22"
                x2="42"
                y2="-45"
                stroke={isLight ? "rgba(37, 99, 235, 0.35)" : isDarkOxford ? "rgba(56, 189, 248, 0.45)" : "rgba(16, 185, 129, 0.35)"}
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
              <text
                x="48"
                y="-48"
                fill={isLight ? "rgba(37, 99, 235, 0.6)" : isDarkOxford ? "rgba(56, 189, 248, 0.7)" : "rgba(16, 185, 129, 0.55)"}
                fontSize="10"
                fontStyle="italic"
                fontFamily="serif"
              >
                n(A, B, C)
              </text>
            </g>

            {/* 3. Calculus Integral & Gaussian Distribution Curve (Center-Bottom) */}
            <g transform="translate(360, 430)">
              <path
                d="M -180,60 Q -70,60 -30,20 T 40,-55 T 110,20 T 220,60 T 380,60"
                fill="none"
                stroke={isLight ? "rgba(37, 99, 235, 0.16)" : isDarkOxford ? "rgba(56, 189, 248, 0.2)" : "rgba(16, 185, 129, 0.16)"}
                strokeWidth="1.4"
              />
              {/* Integration Strip Guidelines */}
              <line
                x1="20"
                y1="60"
                x2="20"
                y2="-32"
                stroke={isLight ? "rgba(37, 99, 235, 0.12)" : isDarkOxford ? "rgba(56, 189, 248, 0.15)" : "rgba(16, 185, 129, 0.12)"}
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <line
                x1="65"
                y1="60"
                x2="65"
                y2="-32"
                stroke={isLight ? "rgba(37, 99, 235, 0.12)" : isDarkOxford ? "rgba(56, 189, 248, 0.15)" : "rgba(16, 185, 129, 0.12)"}
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <text
                x="32"
                y="82"
                fill={isLight ? "rgba(37, 99, 235, 0.45)" : isDarkOxford ? "rgba(56, 189, 248, 0.5)" : "rgba(16, 185, 129, 0.38)"}
                fontSize="10"
                fontFamily="serif"
                fontStyle="italic"
              >
                ∫ f(x)dx · Δx
              </text>
            </g>

            {/* 4. Technical Metric Scale / Rulers along Left Border */}
            <g
              transform="translate(18, 90)"
              stroke={isLight ? "rgba(15, 23, 42, 0.15)" : "rgba(255, 255, 255, 0.12)"}
              strokeWidth="1"
            >
              {[0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384].map((y) => (
                <g key={y}>
                  <line x1="0" y1={y} x2={y % 64 === 0 ? 10 : 5} y2={y} />
                  {y % 64 === 0 && (
                    <text
                      x="14"
                      y={y + 3}
                      fill={isLight ? "rgba(15, 23, 42, 0.35)" : "rgba(255, 255, 255, 0.22)"}
                      fontSize="8"
                      fontFamily="monospace"
                    >
                      {`+${y}`}
                    </text>
                  )}
                </g>
              ))}
            </g>

            {/* 5. Precision Blueprint Watermark Formulas & Architectural Notes */}
            <g
              className={isLight ? "opacity-85 select-none" : "opacity-50 select-none"}
              fill={isLight ? "rgba(37, 99, 235, 0.45)" : "rgba(56, 189, 248, 0.45)"}
              fontFamily="serif"
              fontStyle="italic"
            >
              <text x="480" y="80" fontSize="11px">d(A, (SBC)) = (SA · AB) / √(SA² + AB²)</text>
              <text x="590" y="105" fontSize="10px" fontFamily="monospace">lim [x→x₀] f(x) = L</text>
              <text x="110" y="465" fontSize="11px">∑ [i=1..150] X_i · ĐGNL HSA</text>
              <text x="730" y="475" fontSize="11px">Δ = b² - 4ac · Khảo thí Chuẩn hóa</text>
              <text x="1050" y="140" fontSize="10px" fontFamily="monospace">Oxyz: vec(n) ⊥ (α)</text>
              <text x="270" y="520" fontSize="10px" fontFamily="monospace">cos(α) = |n₁·n₂| / (|n₁||n₂|)</text>
              <text x="880" y="500" fontSize="11px">V = ⅓ · S_đáy · h</text>
              <text x="40" y="24" fontSize="10px" fontFamily="monospace">SEC.01/03 · T=195MIN · N=150</text>
            </g>

            {/* 6. Geometric Spiral & Architectural Dimension Strings */}
            <g
              className={isLight ? "opacity-75 select-none" : "opacity-40 select-none"}
              stroke={isLight ? "rgba(37, 99, 235, 0.22)" : "rgba(56, 189, 248, 0.22)"}
              fill="none"
              strokeWidth="1"
            >
              {/* Golden Spiral / Euler Arcs */}
              <path
                d="M 50,150 A 100,100 0 0,1 150,50 A 60,60 0 0,1 210,110 A 36,36 0 0,1 174,146 A 22,22 0 0,1 152,124"
                strokeDasharray="4 4"
              />
              {/* Technical Dimension Leader with End Ticks */}
              <g transform="translate(480, 505)">
                <line x1="0" y1="0" x2="160" y2="0" strokeWidth="1" />
                <line x1="0" y1="-4" x2="0" y2="4" strokeWidth="1.2" />
                <line x1="160" y1="-4" x2="160" y2="4" strokeWidth="1.2" />
                <text
                  x="80"
                  y="-4"
                  fill={isLight ? "rgba(37, 99, 235, 0.55)" : "rgba(56, 189, 248, 0.5)"}
                  fontSize="8px"
                  fontFamily="monospace"
                  textAnchor="middle"
                  stroke="none"
                >
                  STANDARD 195-MIN WINDOW
                </text>
              </g>
            </g>

          </g>
        </svg>
      </div>

      <div className="max-w-6xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        
        {/* ==============================================================
            LEFT 7 COLUMNS: VALUE PROPOSITION, VALUE COPY & INSTANT CTAS
           ============================================================== */}
        <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
          
          {/* Authentic CBT Exam Badge */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide ${
              isLight
                ? "bg-blue-50 border border-blue-200 text-blue-700"
                : isDarkOxford
                ? "bg-blue-500/10 border border-blue-500/30 text-blue-400"
                : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${
                isLight ? "bg-blue-600" : isDarkOxford ? "bg-sky-400" : "bg-[#10B981]"
              }`}
            />
            <span>KHẢO THÍ CHUẨN ĐHQGHN · 150 CÂU / 195 PHÚT</span>
          </div>

          {/* Headline: Value Proposition */}
          <div className="space-y-4">
            <h1
              className={`text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.03em] leading-[1.14] ${
                isLight ? "text-[#0F172A]" : "text-white"
              }`}
            >
              Thi thử như thật <br className="hidden sm:inline" />
              <span
                className={
                  isLight ? "text-[#2563EB]" : isDarkOxford ? "text-[#38BDF8]" : "text-[#10B981]"
                }
              >
                — Chấm điểm tức thì
              </span>
            </h1>
            
            {/* Sub-headline: Max 2 lines, short and punchy, body size >= 16px, line-height >= 1.6 */}
            <p
              className={`text-base sm:text-lg leading-[1.6] max-w-xl font-normal ${
                isLight ? "text-slate-600" : "text-slate-300"
              }`}
            >
              Mô phỏng 100% phần mềm thi máy tính của ĐHQGHN. Đo lường chính xác năng lực và bóc tách từng bẫy sai sót ngay sau khi nộp bài.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {/* Primary Action Button */}
            <Link
              href="/exams"
              className={`px-7 py-4 rounded-xl text-white font-bold text-base transition-all duration-150 ease-out hover:scale-105 active:scale-95 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                isLight
                  ? "bg-[#2563EB] hover:bg-[#1D4ED8] shadow-xl shadow-blue-500/25 focus-visible:ring-blue-500 focus-visible:ring-offset-[#F8FAFC]"
                  : isDarkOxford
                  ? "bg-[#2563EB] hover:bg-[#1D4ED8] shadow-2xl shadow-blue-500/30 focus-visible:ring-blue-400 focus-visible:ring-offset-[#0B132B]"
                  : "bg-[#10B981] hover:bg-[#059669] shadow-2xl shadow-emerald-500/30 focus-visible:ring-emerald-400 focus-visible:ring-offset-[#0F172A]"
              }`}
            >
              <span>Vào Phòng Thi Ngay</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            {/* Secondary Button: Xem Demo Miễn Phí */}
            <a
              href="#sample-question"
              className={`px-6 py-4 rounded-xl font-semibold text-base transition-all duration-150 ease-out hover:scale-105 active:scale-95 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                isLight
                  ? "bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300 shadow-xs focus-visible:ring-slate-400 focus-visible:ring-offset-[#F8FAFC]"
                  : "bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white border border-slate-700 focus-visible:ring-slate-400 focus-visible:ring-offset-[#0F172A]"
              }`}
            >
              <Play
                className={`w-4 h-4 fill-current ${
                  isLight ? "text-blue-600" : isDarkOxford ? "text-sky-400" : "text-emerald-400"
                }`}
              />
              <span>Xem Demo Miễn Phí</span>
            </a>
          </div>

          {/* Social Proof & Critical CBT Metrics */}
          <div
            className={`pt-6 border-t flex items-center gap-6 sm:gap-10 text-xs sm:text-sm font-medium ${
              isLight ? "border-slate-200 text-slate-600" : "border-slate-800/80 text-slate-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isLight ? "bg-blue-600" : isDarkOxford ? "bg-sky-400" : "bg-emerald-400"
                }`}
              />
              <span>
                <strong className={`font-bold ${isLight ? "text-[#0F172A]" : "text-white"}`}>
                  6.095+
                </strong>{" "}
                câu hỏi chuẩn hóa
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isLight ? "bg-blue-600" : isDarkOxford ? "bg-sky-400" : "bg-emerald-400"
                }`}
              />
              <span>
                <strong className={`font-bold ${isLight ? "text-[#0F172A]" : "text-white"}`}>
                  195 phút
                </strong>{" "}
                khóa giờ 3 phần
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isLight ? "bg-blue-600" : isDarkOxford ? "bg-sky-400" : "bg-emerald-400"
                }`}
              />
              <span>
                <strong className={`font-bold ${isLight ? "text-[#0F172A]" : "text-white"}`}>
                  432 ngành
                </strong>{" "}
                xét tuyển HSA
              </span>
            </div>
          </div>

        </div>

        {/* ==============================================================
            RIGHT 5 COLUMNS: FREE-FLOATING CBT EXAM MOCKUP (PURE CONTENT)
           ============================================================== */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end space-y-3">
          
          {/* Subtle mode switcher pill above floating mockup */}
          <div
            className={`inline-flex items-center p-1 rounded-xl text-xs font-semibold ${
              isLight
                ? "bg-slate-100 border border-slate-200"
                : "bg-slate-900/90 border border-slate-800"
            }`}
          >
            <button
              type="button"
              onClick={() => setMockupMode("interactive")}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                mockupMode === "interactive"
                  ? isLight
                    ? "bg-[#0F172A] text-white shadow-xs font-bold"
                    : isDarkOxford
                    ? "bg-[#2563EB] text-white shadow-xs font-bold"
                    : "bg-[#10B981] text-white shadow-xs font-bold"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Thẻ Tương Tác</span>
            </button>
            <button
              type="button"
              onClick={() => setMockupMode("tablet")}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                mockupMode === "tablet"
                  ? isLight
                    ? "bg-[#0F172A] text-white shadow-xs font-bold"
                    : isDarkOxford
                    ? "bg-[#2563EB] text-white shadow-xs font-bold"
                    : "bg-[#10B981] text-white shadow-xs font-bold"
                  : isLight
                  ? "text-slate-600 hover:text-slate-900"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Thiết Bị CBT 3D</span>
            </button>
          </div>

          {/* Floating container: translateY +/- 10px over 3s infinite ease-in-out */}
          <motion.div
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="w-full max-w-[460px] relative"
          >
            {/* Subtle glow effect behind mockup */}
            <div
              aria-hidden="true"
              className={`absolute -inset-1 rounded-2xl blur-xl opacity-75 ${
                isLight
                  ? "bg-gradient-to-r from-blue-500/10 to-indigo-500/10"
                  : isDarkOxford
                  ? "bg-gradient-to-r from-blue-500/20 to-sky-500/20"
                  : "bg-gradient-to-r from-emerald-500/20 to-blue-500/20"
              }`}
            />

            {mockupMode === "interactive" ? (
              /* Free-floating CBT Card: Pure exam content */
              <div
                className={`relative bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 ${
                  isLight
                    ? "border border-slate-200 shadow-slate-200/50"
                    : "border border-slate-200/80"
                }`}
              >
                
                {/* Question Index & Urgent Countdown Alert */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold tracking-wider text-slate-600 uppercase font-mono">
                    Phần 1: Toán học · Câu 35/50
                  </span>
                  
                  {/* Red/Orange Alert Countdown */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-600 text-xs font-mono font-bold">
                    <Clock className="w-3.5 h-3.5 text-rose-500" />
                    <span>42:18 còn lại</span>
                  </div>
                </div>

                {/* Geometry Math Problem Stem with KaTeX */}
                <div className="space-y-3">
                  <div className="text-sm font-medium text-slate-800 leading-relaxed">
                    <MathText text="Cho hình chóp $S.ABC$ có đáy là tam giác vuông tại $B$, $SA \perp (ABC)$. Biết $SA = 2a$, $AB = a$, $BC = a\sqrt{3}$. Khoảng cách từ điểm $A$ đến mặt phẳng $(SBC)$ bằng:" />
                  </div>

                  {/* Pedagogical 3D Monochrome Vector Diagram (Chuẩn SGK & Thầy Huỳnh) */}
                  <div className="w-full h-44 bg-slate-50/80 rounded-xl border border-slate-200 flex items-center justify-center p-2 select-none">
                    <svg
                      viewBox="0 0 320 168"
                      className="w-full h-full"
                      fill="none"
                      stroke="#000000"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-label="Sơ đồ khối chóp S.ABC trong không gian chuẩn SGK"
                    >
                      {/* Dashed hidden edges: Cạnh đáy AC phía sau & Đoạn vuông góc AH */}
                      <line x1="75" y1="115" x2="255" y2="115" strokeWidth="1.2" strokeDasharray="5 4" />
                      <line x1="75" y1="115" x2="118" y2="83" strokeWidth="1.2" strokeDasharray="4 3" />

                      {/* Solid visible edges: Khung bao ngoài & Cạnh trước */}
                      <line x1="75" y1="20" x2="75" y2="115" strokeWidth="1.8" />
                      <line x1="75" y1="20" x2="255" y2="115" strokeWidth="1.8" />
                      <line x1="75" y1="20" x2="160" y2="145" strokeWidth="1.8" />
                      <line x1="75" y1="115" x2="160" y2="145" strokeWidth="1.8" />
                      <line x1="160" y1="145" x2="255" y2="115" strokeWidth="1.8" />

                      {/* Right angle markers: Vuông tại A, B (theo phối cảnh) và H */}
                      <path d="M 75 106 L 84 109 L 84 118" strokeWidth="1.0" fill="none" />
                      <path d="M 151.5 142 L 160.1 139.3 L 168.6 142.3" strokeWidth="1.0" fill="none" />
                      <path d="M 113.5 76.4 L 107.1 81.2 L 111.6 87.8" strokeWidth="1.0" fill="none" />

                      {/* Mathematical Vertex Labels */}
                      <text x="75" y="13" fontStyle="italic" fontSize="14px" fontWeight="bold" textAnchor="middle" fill="#000000">S</text>
                      <text x="63" y="118" fontStyle="italic" fontSize="14px" fontWeight="bold" textAnchor="end" fill="#000000">A</text>
                      <text x="160" y="162" fontStyle="italic" fontSize="14px" fontWeight="bold" textAnchor="middle" fill="#000000">B</text>
                      <text x="268" y="118" fontStyle="italic" fontSize="14px" fontWeight="bold" textAnchor="start" fill="#000000">C</text>
                      <text x="124" y="78" fontStyle="italic" fontSize="12px" fontWeight="bold" textAnchor="start" fill="#000000">H</text>
                    </svg>
                  </div>
                </div>

                {/* Rounded Multiple Choice Options A, B, C, D */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { id: "A", val: "\\frac{2a\\sqrt{5}}{5}" },
                    { id: "B", val: "\\frac{a\\sqrt{3}}{2}" },
                    { id: "C", val: "a\\sqrt{2}" },
                    { id: "D", val: "\\frac{2a\\sqrt{21}}{7}" },
                  ].map((opt) => {
                    const isSelected = selectedOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedOption(opt.id)}
                        className={`px-3 py-2.5 rounded-lg border text-left text-xs font-medium transition-all duration-150 flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                          isSelected
                            ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold shadow-xs"
                            : "bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <strong className="font-bold">{opt.id}.</strong>
                          <MathText text={`$${opt.val}$`} />
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>

              </div>
            ) : (
              /* Hyper-realistic 3D CBT Tablet Device Mockup */
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/cbt-hero-tablet-mockup.jpg"
                  alt="Mô phỏng 3D thiết bị khảo thí máy tính ĐGNL HSA"
                  className="w-full h-auto object-cover rounded-2xl"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-slate-950/90 border border-slate-700 text-slate-200 text-xs font-mono font-bold backdrop-blur-xs">
                  Giao diện CBT 150 câu · 3D Isometric
                </div>
              </div>
            )}
          </motion.div>

        </div>

      </div>
    </section>
  );
}
