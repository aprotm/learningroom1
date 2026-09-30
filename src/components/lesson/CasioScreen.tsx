"use client";

import React from "react";

export interface CasioTableRow {
  x: string | number;
  y: string | number;
}

export interface CasioScreenProps {
  /** Mode label shown in screen header, e.g. "TABLE" */
  mode?: string;
  /** Column headers, defaults to ["X", "f(X)"] */
  headers?: [string, string];
  /** Up to 8 rows to display */
  rows: CasioTableRow[];
  /** Optional highlighted row index (0-based) — rendered with inverted colours */
  highlightRow?: number;
  /** Width of the SVG element */
  width?: number;
}

const LCD_BG = "#c8d8a0";
const LCD_TEXT = "#1a2200";
const LCD_SEL_BG = "#1a2200";
const LCD_SEL_TEXT = "#c8d8a0";
const BORDER_OUTER = "#2d2d2d";
const BORDER_INNER = "#505050";
const BODY_FILL = "#2d3035";

export const CasioScreen: React.FC<CasioScreenProps> = ({
  mode = "TABLE",
  headers = ["X", "f(X)"],
  rows,
  highlightRow,
  width = 180,
}) => {
  const SCREEN_W = width;
  const ROW_H = 14;
  const HEADER_H = 14;
  const PADDING = 4;
  const MAX_ROWS = Math.min(rows.length, 8);
  const SCREEN_H = HEADER_H + MAX_ROWS * ROW_H + PADDING * 2 + 6;
  const BODY_PAD = 8;
  const TOTAL_W = SCREEN_W + BODY_PAD * 2;
  const TOTAL_H = SCREEN_H + BODY_PAD * 2 + 20; // 20px for model label

  const colW = (SCREEN_W - PADDING * 2) / 2;

  return (
    <svg
      viewBox={`0 0 ${TOTAL_W} ${TOTAL_H}`}
      width={TOTAL_W}
      height={TOTAL_H}
      style={{ fontFamily: "'Courier New', Courier, monospace", userSelect: "none" }}
      aria-label={`Màn hình Casio ${mode}`}
    >
      {/* Calculator body */}
      <rect
        x={0}
        y={0}
        width={TOTAL_W}
        height={TOTAL_H}
        rx={6}
        ry={6}
        fill={BODY_FILL}
        stroke={BORDER_OUTER}
        strokeWidth={1.5}
      />

      {/* Model label */}
      <text
        x={TOTAL_W / 2}
        y={BODY_PAD + 10}
        textAnchor="middle"
        fill="#aaa"
        fontSize={7}
        fontFamily="Arial, sans-serif"
        letterSpacing={1}
      >
        Casio fx-580VN X
      </text>

      {/* LCD Screen background */}
      <rect
        x={BODY_PAD}
        y={BODY_PAD + 14}
        width={SCREEN_W}
        height={SCREEN_H}
        rx={2}
        ry={2}
        fill={LCD_BG}
        stroke={BORDER_INNER}
        strokeWidth={1}
      />

      {/* MODE header row */}
      <rect
        x={BODY_PAD}
        y={BODY_PAD + 14}
        width={SCREEN_W}
        height={HEADER_H}
        fill={LCD_SEL_BG}
        rx={0}
        ry={0}
      />
      <text
        x={BODY_PAD + PADDING}
        y={BODY_PAD + 14 + HEADER_H - 4}
        fill={LCD_SEL_TEXT}
        fontSize={8}
        fontWeight="bold"
      >
        {mode}
      </text>
      {/* Column headers */}
      <text
        x={BODY_PAD + PADDING + colW * 0.5}
        y={BODY_PAD + 14 + HEADER_H - 4}
        fill={LCD_SEL_TEXT}
        fontSize={8}
        textAnchor="middle"
      >
        {headers[0]}
      </text>
      <text
        x={BODY_PAD + PADDING + colW * 1.5}
        y={BODY_PAD + 14 + HEADER_H - 4}
        fill={LCD_SEL_TEXT}
        fontSize={8}
        textAnchor="middle"
      >
        {headers[1]}
      </text>

      {/* Column divider */}
      <line
        x1={BODY_PAD + PADDING + colW}
        y1={BODY_PAD + 14 + HEADER_H}
        x2={BODY_PAD + PADDING + colW}
        y2={BODY_PAD + 14 + SCREEN_H}
        stroke={LCD_TEXT}
        strokeWidth={0.5}
        opacity={0.3}
      />

      {/* Data rows */}
      {rows.slice(0, MAX_ROWS).map((row, idx) => {
        const rowY = BODY_PAD + 14 + HEADER_H + idx * ROW_H;
        const isSelected = idx === highlightRow;
        return (
          <g key={idx}>
            {isSelected && (
              <rect
                x={BODY_PAD}
                y={rowY}
                width={SCREEN_W}
                height={ROW_H}
                fill={LCD_SEL_BG}
              />
            )}
            <text
              x={BODY_PAD + PADDING + colW * 0.5}
              y={rowY + ROW_H - 4}
              fill={isSelected ? LCD_SEL_TEXT : LCD_TEXT}
              fontSize={8}
              textAnchor="middle"
            >
              {String(row.x)}
            </text>
            <text
              x={BODY_PAD + PADDING + colW * 1.5}
              y={rowY + ROW_H - 4}
              fill={isSelected ? LCD_SEL_TEXT : LCD_TEXT}
              fontSize={8}
              textAnchor="middle"
            >
              {String(row.y)}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
