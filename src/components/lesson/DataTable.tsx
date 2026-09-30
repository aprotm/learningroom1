"use client";

import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Table as TableIcon } from "lucide-react";
import { replaceInlineTags } from "@/lib/lessonParser";
import { preprocessLatex } from "@/lib/latexHelper";

interface DataTableProps {
  title: string;
  headers: string[];
  rows: string[][];
}

export const DataTable: React.FC<DataTableProps> = ({ title, headers, rows }) => {
  return (
    <div className="my-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
      {/* Title Header */}
      {title && (
        <div className="flex items-center gap-2 px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800">
          <TableIcon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
            {title}
          </h4>
        </div>
      )}

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-slate-100/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-800">
              {headers.map((header, idx) => (
                <th
                  key={idx}
                  className="px-4 py-3 text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap"
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(replaceInlineTags(header))}
                  </ReactMarkdown>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className={rIdx % 2 === 0 ? "bg-white dark:bg-slate-900" : "bg-slate-50/50 dark:bg-slate-800/20"}
              >
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-4 py-3 text-xs sm:text-sm align-top leading-relaxed">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                    >
                      {preprocessLatex(replaceInlineTags(cell))}
                    </ReactMarkdown>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
