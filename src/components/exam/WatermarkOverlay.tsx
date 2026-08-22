"use client";

import React, { useEffect, useState } from "react";

interface WatermarkOverlayProps {
  text?: string;
  studentInfo?: string;
}

export function WatermarkOverlay({ text, studentInfo }: WatermarkOverlayProps) {
  const [mounted, setMounted] = useState(false);
  const watermarkText = studentInfo || text || "HSA-CANDIDATE • PHÒNG THI MÔ PHỎNG";

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div 
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div 
        className="absolute inset-0 flex flex-wrap opacity-[0.015] rotate-[-25deg] scale-150 transform-gpu"
        style={{
          gap: "120px",
          justifyContent: "center",
          alignItems: "center"
        }}
      >
        {Array.from({ length: 60 }).map((_, i) => (
          <div key={i} className="text-xl font-bold text-slate-800 uppercase tracking-widest whitespace-nowrap">
            {watermarkText}
          </div>
        ))}
      </div>
    </div>
  );
}
