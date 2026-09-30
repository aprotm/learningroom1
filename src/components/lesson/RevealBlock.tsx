"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { replaceInlineTags } from "@/lib/lessonParser";
import { preprocessLatex } from "@/lib/latexHelper";

interface RevealBlockProps {
  label: string;
  content: string;
}

export const RevealBlock: React.FC<RevealBlockProps> = ({ label, content }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="my-6 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-white dark:bg-slate-900 shadow-xs overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 sm:p-5 text-left bg-gradient-to-r from-indigo-50/80 via-blue-50/40 to-white dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 hover:from-indigo-100/70 transition-colors group cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0 group-hover:scale-105 transition-transform">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Kiểm chứng toán học & Chi tiết
            </div>
            <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {label}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100/80 dark:bg-indigo-900/50 px-3 py-1.5 rounded-xl shrink-0">
          <span>{isOpen ? "Thu gọn" : "Bấm để kiểm chứng"}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-5 sm:p-6 border-t border-indigo-100 dark:border-indigo-950 bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 text-base sm:text-[17px] leading-[1.8] animate-in fade-in duration-200">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
          >
            {preprocessLatex(replaceInlineTags(content))}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
};
