"use client";

import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { XCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { replaceInlineTags } from "@/lib/lessonParser";
import { preprocessLatex } from "@/lib/latexHelper";

interface MistakeCardProps {
  error: string;
  fix: string;
}

export const MistakeCard: React.FC<MistakeCardProps> = ({ error, fix }) => {
  const processedError = useMemo(() => {
    return preprocessLatex(replaceInlineTags(error));
  }, [error]);

  const processedFix = useMemo(() => {
    return preprocessLatex(replaceInlineTags(fix));
  }, [fix]);

  return (
    <div className="my-4 rounded-2xl border border-slate-200/90 bg-white dark:bg-slate-900/60 shadow-2xs overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
        {/* Error column */}
        <div className="p-4 sm:p-5 bg-rose-50/40 dark:bg-rose-950/15">
          <div className="flex items-center gap-2 mb-2 text-rose-700 dark:text-rose-400">
            <XCircle className="w-4 h-4 shrink-0" />
            <span className="text-xs font-black uppercase tracking-wider">
              Bẫy tư duy sai
            </span>
          </div>
          <div className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 font-medium">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
            >
              {processedError}
            </ReactMarkdown>
          </div>
        </div>

        {/* Fix column */}
        <div className="p-4 sm:p-5 bg-emerald-50/40 dark:bg-emerald-950/15">
          <div className="flex items-center gap-2 mb-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="text-xs font-black uppercase tracking-wider">
              Tư duy chuẩn xác
            </span>
          </div>
          <div className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 font-normal">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
            >
              {processedFix}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};
