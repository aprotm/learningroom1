"use client";

import React, { useState } from "react";

export const UNIVERSITY_LOGOS: Record<string, string> = {
  NEU: "/logos/unis/neu.png",
  FTU: "/logos/unis/ftu.png",
  UET: "/logos/unis/uet.png",
  UEB: "/logos/unis/ueb.png",
  ULIS: "/logos/unis/ulis.png",
  USSH: "/logos/unis/ussh.png",
  HUS: "/logos/unis/hus.png",
  UED: "/logos/unis/ued.png",
  UEd: "/logos/unis/ued.png",
  UMP: "/logos/unis/ump.png",
  UL: "/logos/unis/ul.png",
  TMU: "/logos/unis/tmu.png",
  HAUI: "/logos/unis/haui.png",
  UTC: "/logos/unis/utc.png",
  PTIT: "/logos/unis/ptit.png",
};

export interface UniversityLogoBadgeProps {
  shortName: string;
  fullName?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * UniversityLogoBadge
 * Displays the official high-res university logo in a crisp, elevation-bordered container.
 * Automatically falls back to an accessible text badge if an image fails or is unavailable.
 */
export function UniversityLogoBadge({
  shortName,
  fullName,
  size = "md",
  className = "",
}: UniversityLogoBadgeProps) {
  const [hasError, setHasError] = useState(false);
  const normalizedKey = shortName?.trim() || "";
  const logoSrc = UNIVERSITY_LOGOS[normalizedKey.toUpperCase()] || UNIVERSITY_LOGOS[normalizedKey];

  if (size === "sm") {
    if (!logoSrc || hasError) {
      return (
        <span
          title={fullName || shortName}
          className={`w-4 h-4 rounded bg-[#F2EFE9] border border-[#E6E2D8] flex items-center justify-center text-xs font-mono font-bold text-[#141413] shrink-0 ${className}`}
        >
          {shortName.slice(0, 2)}
        </span>
      );
    }
    return (
      <span
        title={fullName || shortName}
        className={`w-4 h-4 rounded bg-white flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt={`Logo ${shortName}`}
          className="w-full h-full object-contain"
          onError={() => setHasError(true)}
          loading="lazy"
        />
      </span>
    );
  }

  // size === "md" (Standard Table / Card view)
  if (!logoSrc || hasError) {
    return (
      <span
        title={fullName || shortName}
        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] font-mono font-bold text-xs shrink-0 mt-0.5 flex items-center justify-center ${className}`}
      >
        {shortName}
      </span>
    );
  }

  return (
    <div
      title={fullName || shortName}
      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-[#E6E2D8] p-1 flex items-center justify-center shrink-0 mt-0.5 group-hover:border-[#047857]/50 transition-colors ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoSrc}
        alt={`Logo ${shortName}`}
        className="w-full h-full object-contain"
        onError={() => setHasError(true)}
        loading="lazy"
      />
    </div>
  );
}
