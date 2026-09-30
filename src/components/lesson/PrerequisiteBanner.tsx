"use client";

import React from "react";
import { BookOpen, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

interface PrerequisiteBannerProps {
  lessonId: string;
  displayName: string;
  policy?: string;
}

export const PrerequisiteBanner: React.FC<PrerequisiteBannerProps> = ({
  lessonId,
  displayName,
  policy = "SOFT_WARN",
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50/70 border border-amber-200/90 text-amber-900 my-4 shadow-2xs">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500 text-white shrink-0 shadow-xs">
          <BookOpen className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
            <AlertCircle className="w-3.5 h-3.5" /> Kiến thức nền tảng cần biết
          </div>
          <p className="text-sm font-semibold text-slate-900 mt-0.5">
            {displayName}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        <span className="text-xs text-amber-800 hidden md:inline">
          {policy === "SOFT_WARN" ? "Khuyên học trước" : "Bắt buộc hoàn thành"}
        </span>
        <button
          onClick={() => alert(`Chuyển đến bài học nền tảng: ${displayName} (ID: ${lessonId})`)}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100/60 transition-colors shadow-2xs cursor-pointer"
        >
          Xem bài này <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
