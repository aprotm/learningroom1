"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Context } from "@/types/exam";
import { BookOpen } from "lucide-react";

import { preprocessLatex } from "@/lib/latexHelper";
import { normalizeImageSrc } from "@/lib/utils";

interface SharedContextProps {
  context: Context;
}

export function SharedContext({ context }: SharedContextProps) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm relative z-10 max-h-[calc(100vh-6rem)] overflow-y-auto custom-scrollbar flex flex-col">
      <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-4 pb-3 border-b border-slate-100 shrink-0">
        <BookOpen className="w-4 h-4" />
        <span>Văn bản ngữ cảnh / Bài đọc</span>
      </div>
      
      <div className="prose prose-slate max-w-none text-slate-900 leading-relaxed text-[15px] font-normal flex-1">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
        >
          {preprocessLatex(context.text)}
        </ReactMarkdown>
      </div>


      {context.imageUrl && (
        <div className="mt-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={normalizeImageSrc(context.imageUrl)} alt="Hình ảnh ngữ cảnh" className="rounded-lg max-w-full h-auto" />
        </div>
      )}
    </div>
  );
}
