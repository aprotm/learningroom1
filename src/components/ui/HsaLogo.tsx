import React from "react";

interface HsaLogoProps {
  size?: number;
  className?: string;
}

export function HsaLogoIcon({ size = 36, className = "" }: HsaLogoProps) {
  return (
    <svg
      viewBox="0 0 520 460"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform group-hover:scale-105 ${className}`}
    >
      <defs>
        <linearGradient id="hsaGradRoyalLogo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="hsaGradAzureLogo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="hsaGradGoldLogo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <filter id="hsaShadowLogo" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#1E3A8A" floodOpacity="0.18" />
        </filter>
      </defs>

      <g transform="translate(260, 225)" filter="url(#hsaShadowLogo)">
        {/* Orbit 1: Royal Blue Core */}
        <path
          d="M -115 -75 C -185 -75, -205 60, -135 110 C -65 160, 40 100, 80 20 C 120 -60, 40 -150, -40 -150 C -90 -150, -115 -115, -115 -75 Z"
          fill="none"
          stroke="url(#hsaGradRoyalLogo)"
          strokeWidth="44"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Orbit 2: Azure Sky */}
        <path
          d="M 115 -75 C 185 -75, 205 60, 135 110 C 65 160, -40 100, -80 20 C -120 -60, -40 -150, 40 -150 C 90 -150, 115 -115, 115 -75 Z"
          fill="none"
          stroke="url(#hsaGradAzureLogo)"
          strokeWidth="44"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.95"
        />

        {/* Orbit 3: Academic Gold Ribbon */}
        <ellipse
          cx="0"
          cy="15"
          rx="172"
          ry="75"
          fill="none"
          stroke="url(#hsaGradGoldLogo)"
          strokeWidth="38"
          strokeLinecap="round"
          transform="rotate(-18)"
          opacity="0.95"
        />

        {/* Center Academic Core Badge */}
        <circle cx="0" cy="0" r="62" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="4" />
        <circle cx="0" cy="0" r="54" fill="#1E40AF" />
        <text
          x="0"
          y="15"
          textAnchor="middle"
          fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif"
          fontWeight="900"
          fontSize="38"
          fill="#FFFFFF"
          letterSpacing="2"
        >
          HSA
        </text>

        {/* 4-point Knowledge Star */}
        <path
          d="M 0 -66 L 4 -54 L 16 -54 L 6 -46 L 10 -34 L 0 -42 L -10 -34 L -6 -46 L -16 -54 L -4 -54 Z"
          fill="#F59E0B"
        />
      </g>
    </svg>
  );
}

export function HsaBrandLogo({ size = 38 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-900/5 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-center justify-center p-1 shadow-xs group-hover:border-blue-300 transition-all">
        <HsaLogoIcon size={size} />
      </div>
      <div className="flex flex-col">
        <span className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-none group-hover:text-blue-600 transition-colors">
          HSA Master
        </span>
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">
          Khảo Thí Chuẩn Hóa
        </span>
      </div>
    </div>
  );
}
