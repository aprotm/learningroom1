"use client";

import React from "react";

export const MATH_FONT = "'KaTeX_Main', 'Times New Roman', Georgia, serif";

export function vnNum(val: number, digits = 1): string {
  const normalized = Math.abs(val) < Math.pow(10, -digits - 2) ? 0 : val;
  const formatted = normalized.toFixed(digits).replace(".", ",");
  if (digits <= 0) {
    return formatted === "-0" ? "0" : formatted;
  }
  const trimmed = formatted.replace(/,0+$/, "").replace(/(,\d*?[1-9])0+$/, "$1");
  return trimmed === "-0" ? "0" : trimmed;
}

export function AxisArrowDef({
  id,
  color = "#141413",
}: {
  id: string;
  color?: string;
}) {
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 1.5 L 9 5 L 0 8.5 L 2.2 5 Z" fill={color} />
    </marker>
  );
}
