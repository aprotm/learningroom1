"use client";

import React, { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { DiagramPayload, StructuredTableData } from "@/types/exam";
import { AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

interface DiagramRendererProps {
  diagram?: DiagramPayload;
  className?: string;
}

const MAX_LATEX_LENGTH = 3000;

export function DiagramRenderer({ diagram, className = "" }: DiagramRendererProps) {
  const [showRawSource, setShowRawSource] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  if (!diagram || !diagram.content) {
    return null;
  }

  const { type, format, content, caption, fallbackText } = diagram;

  // Case 1: Tabular Structured Data (Minimalist 1px centered table)
  if (format === "table_data" && typeof content === "object" && "headers" in content) {
    const tableData = content as StructuredTableData;
    return (
      <div className={`my-3 overflow-x-auto bg-white ${className}`}>
        {caption && (
          <div className="mb-1.5 text-center text-xs font-semibold text-[#141413]">
            {caption}
          </div>
        )}
        <table className="w-full text-center text-xs sm:text-sm border-collapse border border-[#141413] bg-white">
          <thead className="bg-white text-[#141413] font-semibold">
            <tr>
              {tableData.headers.map((h, i) => (
                <th key={i} scope="col" className="px-3 py-2 text-center border border-[#141413]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[#141413]">
            {tableData.rows.map((row, rIdx) => (
              <tr key={rIdx} className="bg-white">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-3 py-2 text-center border border-[#141413]">
                    {String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Case 2: SVG Vector Format
  if (format === "svg" && typeof content === "string") {
    return (
      <div className={`my-3 flex flex-col items-center justify-center bg-transparent ${className}`}>
        <div
          className="w-full max-h-[360px] flex items-center justify-center [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: content }}
        />
        {caption && <span className="mt-2 text-xs font-medium text-[#141413]/75">{caption}</span>}
      </div>
    );
  }

  // Case 3: LaTeX Array / KaTeX Diagram (variation_table, sign_chart, v_diagram)
  if (typeof content === "string") {
    // Length boundary guard
    if (content.length > MAX_LATEX_LENGTH) {
      return (
        <div className="my-2 p-2.5 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-800">
          <span className="font-semibold">Lưu ý:</span> Khối biểu đồ vượt giới hạn độ dài an toàn.
          {fallbackText && <p className="mt-1 text-slate-700">{fallbackText}</p>}
        </div>
      );
    }

    // Wrap in display math if not already enclosed
    const trimmed = content.trim();
    const mathContent = trimmed.startsWith("$$") && trimmed.endsWith("$$") ? trimmed : `$$${trimmed}$$`;

    return (
      <div className={`my-3 w-full ${className}`}>
        <div className="overflow-x-auto bg-transparent py-2 text-center">
          {caption && (
            <div className="mb-2 text-xs font-semibold text-[#141413]/75 tracking-wide uppercase">
              {caption}
            </div>
          )}

          {renderError ? (
            <div className="text-left p-2.5 bg-amber-50/80 rounded border border-amber-200 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                <AlertCircle className="w-4 h-4" /> Không thể hiển thị định dạng bảng biểu
              </div>
              {fallbackText && <div className="mt-1 text-slate-700 italic">{fallbackText}</div>}
              <button
                type="button"
                onClick={() => setShowRawSource(!showRawSource)}
                className="mt-2 flex items-center gap-1 text-[11px] text-[#047857] hover:underline"
              >
                {showRawSource ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {showRawSource ? "Ẩn mã nguồn" : "Xem mã nguồn biểu đồ"}
              </button>
              {showRawSource && (
                <pre className="mt-1.5 p-2 bg-slate-900 text-slate-100 rounded text-[10px] overflow-x-auto font-mono">
                  {content}
                </pre>
              )}
            </div>
          ) : (
            <div className="inline-block min-w-fit max-w-full text-center">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[
                  rehypeRaw,
                  [
                    rehypeKatex,
                    {
                      strict: false,
                      throwOnError: false,
                      errorColor: "#b45309",
                    },
                  ],
                ]}
              >
                {mathContent}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Fallback if format is unrecognized
  if (fallbackText) {
    return (
      <div className="my-2 p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 italic">
        {fallbackText}
      </div>
    );
  }

  return null;
}
