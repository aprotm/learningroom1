"use client";

/**
 * ImgPairBlock — renders the [add_img_pair:] tag.
 *
 * Left panel  : Casio calculator TABLE output (SVG, auto-computed from expr)
 * Right panel : Graph / V-diagram (SVG, generated from same data)
 * Centre      : labelled arrow connecting both panels
 *
 * Tag syntax (biên tập viết vào .lesson.md):
 *
 *   [add_img_pair: STATUS | purpose | expr | x_start | x_end | x_step | highlight_y | col_header]
 *
 * Fields:
 *   STATUS       — VERIFIED | EDITOR_CHECK | UNVERIFIED
 *   purpose      — caption shown below the pair (plain text, no [math:] needed here)
 *   expr         — JS math expression of x, e.g. "x*x - 1"  (evaluated client-side)
 *   x_start      — start of table (number)
 *   x_end        — end of table (number)
 *   x_step       — step (number, default 1)
 *   highlight_y  — optional: a y value to draw a horizontal dashed line on the graph
 *   col_header   — optional: right column header, default "f(X)"
 *
 * Example (biên tập dùng):
 *   [add_img_pair: VERIFIED | Bảng giá trị u(x) = x² – 1 và dáng đồ thị | x*x-1 | -3 | 3 | 1 | 0 | u(x)]
 */

import React, { useMemo } from "react";
import { AlertTriangle, Clock, CheckCircle } from "lucide-react";
import { CasioScreen } from "./CasioScreen";

interface ImgPairBlockProps {
  status: string;
  purpose: string;
  /** JS expression in x, evaluated to get y */
  expr: string;
  xStart: number;
  xEnd: number;
  xStep: number;
  /** Optional y value for horizontal guide line */
  highlightY?: number | null;
  colHeader?: string;
}

/* ─── safe expression evaluator ─────────────────────────────────────── */
function evalExpr(expr: string, x: number): number {
  try {
    const sanitized = expr
      .replace(/\babs\b/g, "Math.abs")
      .replace(/\bsqrt\b/g, "Math.sqrt")
      .replace(/\bpow\b/g, "Math.pow");
    // eslint-disable-next-line no-new-func
    return new Function("x", `"use strict"; return (${sanitized});`)(x) as number;
  } catch {
    return NaN;
  }
}

function fmt(n: number): string {
  if (!isFinite(n)) return "—";
  // Round to 4 sig figs to avoid floating point noise
  const rounded = parseFloat(n.toPrecision(4));
  return String(rounded);
}

/* ─── Graph SVG ─────────────────────────────────────────────────────── */
interface GraphPanelProps {
  rows: { x: number; y: number }[];
  highlightY?: number | null;
  colHeader: string;
  width?: number;
  height?: number;
}

const GraphPanel: React.FC<GraphPanelProps> = ({
  rows,
  highlightY,
  colHeader,
  width = 200,
  height = 160,
}) => {
  const PAD = { top: 16, right: 16, bottom: 28, left: 32 };
  const W = width - PAD.left - PAD.right;
  const H = height - PAD.top - PAD.bottom;

  const validRows = rows.filter((r) => isFinite(r.y));
  if (validRows.length === 0) return null;

  const xs = validRows.map((r) => r.x);
  const ys = validRows.map((r) => r.y);

  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const rawYMin = Math.min(...ys);
  const rawYMax = Math.max(...ys);
  const yPad = (rawYMax - rawYMin) * 0.15 || 1;
  const yMin = rawYMin - yPad;
  const yMax = rawYMax + yPad;

  const toSvgX = (x: number) =>
    PAD.left + ((x - xMin) / (xMax - xMin || 1)) * W;
  const toSvgY = (y: number) =>
    PAD.top + (1 - (y - yMin) / (yMax - yMin || 1)) * H;

  /* Smooth curve through points */
  const pathD = validRows
    .map((r, i) => `${i === 0 ? "M" : "L"} ${toSvgX(r.x)} ${toSvgY(r.y)}`)
    .join(" ");

  /* Axis positions */
  const axisY0 = Math.max(PAD.top, Math.min(PAD.top + H, toSvgY(0)));
  const axisX0 = Math.max(PAD.left, Math.min(PAD.left + W, toSvgX(0)));

  /* Tick marks on x-axis */
  const xTicks = validRows.map((r) => r.x);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-label={`Đồ thị ${colHeader}`}
    >
      {/* Background */}
      <rect x={0} y={0} width={width} height={height} fill="#f8fafc" rx={4} />

      {/* Axes */}
      <line
        x1={PAD.left}
        y1={axisY0}
        x2={PAD.left + W}
        y2={axisY0}
        stroke="#64748b"
        strokeWidth={1}
      />
      <line
        x1={axisX0}
        y1={PAD.top}
        x2={axisX0}
        y2={PAD.top + H}
        stroke="#64748b"
        strokeWidth={1}
      />

      {/* Axis labels */}
      <text x={PAD.left + W + 4} y={axisY0 + 4} fill="#64748b" fontSize={9}>
        x
      </text>
      <text x={axisX0 + 3} y={PAD.top - 3} fill="#64748b" fontSize={9}>
        t
      </text>

      {/* X ticks */}
      {xTicks.map((xt) => (
        <g key={xt}>
          <line
            x1={toSvgX(xt)}
            y1={axisY0 - 3}
            x2={toSvgX(xt)}
            y2={axisY0 + 3}
            stroke="#64748b"
            strokeWidth={0.8}
          />
          <text
            x={toSvgX(xt)}
            y={axisY0 + 11}
            fill="#64748b"
            fontSize={7}
            textAnchor="middle"
          >
            {xt}
          </text>
        </g>
      ))}

      {/* Highlight y guide line */}
      {highlightY != null && isFinite(highlightY) && (
        <>
          <line
            x1={PAD.left}
            y1={toSvgY(highlightY)}
            x2={PAD.left + W}
            y2={toSvgY(highlightY)}
            stroke="#ef4444"
            strokeWidth={1}
            strokeDasharray="4 2"
          />
          <text
            x={PAD.left + 2}
            y={toSvgY(highlightY) - 3}
            fill="#ef4444"
            fontSize={7}
          >
            t={fmt(highlightY)}
          </text>
        </>
      )}

      {/* Curve */}
      <path
        d={pathD}
        fill="none"
        stroke="#2563eb"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Data points */}
      {validRows.map((r) => (
        <circle
          key={r.x}
          cx={toSvgX(r.x)}
          cy={toSvgY(r.y)}
          r={2.5}
          fill="#2563eb"
        />
      ))}
    </svg>
  );
};

/* ─── Status badge ───────────────────────────────────────────────────── */
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const norm = status.toUpperCase().trim();
  if (norm === "VERIFIED")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200 text-[10px] font-bold border border-emerald-300">
        <CheckCircle className="w-3 h-3" /> Đã kiểm chứng
      </span>
    );
  if (norm === "EDITOR_CHECK")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-200 text-[10px] font-bold border border-blue-300">
        <Clock className="w-3 h-3" /> Đang soát
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 text-[10px] font-bold border border-amber-300">
      <AlertTriangle className="w-3 h-3" /> Chưa kiểm chứng
    </span>
  );
};

/* ─── Main component ─────────────────────────────────────────────────── */
export const ImgPairBlock: React.FC<ImgPairBlockProps> = ({
  status,
  purpose,
  expr,
  xStart,
  xEnd,
  xStep,
  highlightY,
  colHeader = "f(X)",
}) => {
  const normStatus = status.toUpperCase().trim();

  /* Generate table rows from expression */
  const rows = useMemo(() => {
    const result: { x: number; y: number }[] = [];
    const step = xStep > 0 ? xStep : 1;
    const limit = Math.abs((xEnd - xStart) / step);
    if (limit > 200) return result; // safety cap
    for (let xi = xStart; xi <= xEnd + 1e-9; xi += step) {
      const rounded = parseFloat(xi.toFixed(6));
      result.push({ x: rounded, y: evalExpr(expr, rounded) });
    }
    return result;
  }, [expr, xStart, xEnd, xStep]);

  const casioRows = rows.map((r) => ({ x: fmt(r.x), y: fmt(r.y) }));

  /* VERIFIED gate — hide entirely if not verified */
  if (normStatus !== "VERIFIED") {
    return (
      <div className="my-6 p-4 rounded-xl border border-dashed border-amber-300 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-700 flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
        <div>
          <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
            Minh họa Casio — {normStatus === "EDITOR_CHECK" ? "đang soát bởi Lead Editor" : "chưa kiểm chứng"}
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
            Nội dung này sẽ hiện sau khi được xác nhận: <code className="text-[10px]">{purpose}</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <figure className="my-8 not-prose">
      {/* Status badge */}
      <div className="flex justify-end mb-2">
        <StatusBadge status={status} />
      </div>

      {/* Pair container */}
      <div className="flex items-center gap-3 flex-wrap justify-center">
        {/* Left: Casio screen */}
        <div className="shrink-0 rounded-xl overflow-hidden shadow-md border border-slate-200 dark:border-slate-700">
          <CasioScreen
            mode="TABLE"
            headers={["X", colHeader]}
            rows={casioRows}
            width={180}
          />
        </div>

        {/* Arrow */}
        <div className="flex flex-col items-center gap-1 text-slate-400">
          <svg width={36} height={28} viewBox="0 0 36 28" aria-hidden>
            <line x1={2} y1={14} x2={28} y2={14} stroke="currentColor" strokeWidth={1.5} />
            <polyline
              points="22,8 34,14 22,20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[9px] font-medium text-slate-400 tracking-wide">đồ thị</span>
        </div>

        {/* Right: Graph */}
        <div className="shrink-0 rounded-xl overflow-hidden shadow-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <GraphPanel
            rows={rows}
            highlightY={highlightY}
            colHeader={colHeader}
            width={200}
            height={160}
          />
        </div>
      </div>

      {/* Caption */}
      {purpose && (
        <figcaption className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {purpose}
        </figcaption>
      )}
    </figure>
  );
};
