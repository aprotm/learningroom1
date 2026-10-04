import React from "react";

interface HsaLogoProps {
  size?: number;
  className?: string;
}

export function HsaLogoIcon({ size = 36, className = "" }: HsaLogoProps) {
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform group-hover:scale-105 ${className}`}
    >
      <defs>
        <linearGradient id="apexBgInApp" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0A1128" />
          <stop offset="60%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="apexArrowInApp" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="45%" stopColor="#0284C7" />
          <stop offset="75%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <linearGradient id="apexGoldInApp" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="60%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <filter id="apexGlowInApp" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="apexDropShadowInApp" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#0284C7" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Squircle Badge Canvas */}
      <rect x="24" y="24" width="464" height="464" rx="112" fill="url(#apexBgInApp)" />
      <rect x="24" y="24" width="464" height="464" rx="112" fill="none" stroke="url(#apexGoldInApp)" strokeWidth="7" opacity="0.85" />
      <rect x="32" y="32" width="448" height="448" rx="104" fill="none" stroke="#38BDF8" strokeWidth="2" opacity="0.3" />

      {/* Apex H Geometry */}
      <g filter="url(#apexDropShadowInApp)">
        {/* Left Pillar */}
        <path d="M 120 120 L 194 120 L 194 392 L 120 392 Z" fill="#2563EB" />
        <path d="M 120 120 L 144 144 L 144 368 L 120 392 Z" fill="#60A5FA" />
        <polygon points="120,120 194,120 180,134 134,134" fill="#BFDBFE" />

        {/* Right Pillar */}
        <path d="M 318 240 L 392 240 L 392 392 L 318 392 Z" fill="#1D4ED8" />
        <path d="M 318 240 L 338 260 L 338 372 L 318 392 Z" fill="#38BDF8" opacity="0.7" />

        {/* Ascending Breakthrough Arrow */}
        <path
          d="M 194 280 L 285 280 L 350 185 L 330 185 L 420 95 L 420 195 L 392 175 L 325 270 L 194 325 Z"
          fill="url(#apexArrowInApp)"
          filter="url(#apexGlowInApp)"
        />

        {/* Prism Reflection Line */}
        <polygon points="285,280 350,185 338,195 280,285" fill="#FFFFFF" opacity="0.85" />
        <polygon points="420,95 382,142 402,152" fill="#FFFFFF" opacity="0.9" />

        {/* Gold Sparkle Star at Arrow Tip */}
        <polygon points="420,78 426,94 442,100 426,106 420,122 414,106 398,100 414,94" fill="url(#apexGoldInApp)" />

        {/* HSA Text */}
        <text
          x="256"
          y="445"
          textAnchor="middle"
          fontFamily="-apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', 'Inter', sans-serif"
          fontWeight="900"
          fontSize="46"
          fill="#FFFFFF"
          letterSpacing="8"
        >
          HSA
        </text>
      </g>
    </svg>
  );
}

export function HsaBrandLogo({ size = 38 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center p-1 shadow-xs group-hover:border-blue-400 group-hover:shadow-md transition-all">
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
