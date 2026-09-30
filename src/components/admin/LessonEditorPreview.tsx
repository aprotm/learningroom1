"use client";

import React, { useMemo } from "react";
import { LessonRenderer } from "@/components/lesson/LessonRenderer";

interface LessonEditorPreviewProps {
  content: string;
}

export function LessonEditorPreview({ content }: LessonEditorPreviewProps) {
  // Memoize to avoid re-parsing on every keystroke
  const memoContent = useMemo(() => content, [content]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-auto h-full">
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 sticky top-0 z-10">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        <span className="text-xs font-black uppercase tracking-wider text-slate-500">
          Xem trước trực tiếp (Live Preview)
        </span>
      </div>
      <div className="p-6 sm:p-8">
        <LessonRenderer content={memoContent} />
      </div>
    </div>
  );
}
