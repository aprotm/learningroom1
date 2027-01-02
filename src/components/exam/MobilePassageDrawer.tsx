"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { preprocessLatex } from "@/lib/latexHelper";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";
import { X, BookOpen, ChevronDown } from "lucide-react";
import { AccessibleDialog, AccessibleDialogTitle } from "@/components/ui/AccessibleDialog";

function PassageSafeImg({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [errorSrc, setErrorSrc] = useState<string | null>(null);
  const hasError = errorSrc === src;

  if (hasError) {
    return (
      <span className="block py-2 px-3 rounded-lg bg-slate-100 text-xs text-slate-600 text-center">
        Không thể tải hình ảnh
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setErrorSrc(src)}
      className={className}
      style={{ imageRendering: "-webkit-optimize-contrast" }}
    />
  );
}

const passageMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-2 w-full max-w-md mx-auto">
        <PassageSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa ngữ liệu"}
          className="max-w-full w-auto h-auto rounded mx-auto object-contain"
        />
      </span>
    );
  },
};

interface MobilePassageDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  passageText?: string;
  passageImageUrl?: string;
  instructionText?: string;
  minQNum: number;
  maxQNum: number;
  answeredCount?: number;
  totalCount?: number;
}

export function MobilePassageDrawer({
  isOpen,
  onClose,
  passageText,
  passageImageUrl,
  instructionText,
  minQNum,
  maxQNum,
  answeredCount,
  totalCount,
}: MobilePassageDrawerProps) {
  const cleanImageUrl =
    passageImageUrl && isRenderableImageSrc(passageImageUrl)
      ? normalizeImageSrc(passageImageUrl)
      : "";

  return (
    <AccessibleDialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      variant="sheet"
    >
        {/* Drag handle */}
        <div className="pt-2.5 pb-1 flex justify-center">
          <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
        </div>

        {/* Header Bar */}
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <AccessibleDialogTitle className="text-sm font-bold text-slate-900 truncate">
                Ngữ liệu chùm câu {minQNum} – {maxQNum}
              </AccessibleDialogTitle>
              {typeof answeredCount === "number" && typeof totalCount === "number" && (
                <p className="text-[11px] text-slate-500">
                  Đã trả lời {answeredCount}/{totalCount} câu trong chùm
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng ngữ liệu"
            className="w-10 h-10 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 overscroll-contain">
          {instructionText && (
            <div className="bg-blue-50/70 border-l-4 border-[#2563EB] p-3 rounded-r-lg text-xs sm:text-[13px] text-slate-800 font-medium">
              {instructionText}
            </div>
          )}

          {passageText && (
            <div className="prose prose-slate max-w-none text-[14.5px] leading-[1.75] text-[#2D3748] whitespace-pre-line">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                components={passageMarkdownComponents}
              >
                {preprocessLatex(passageText)}
              </ReactMarkdown>
            </div>
          )}

          {cleanImageUrl && (
            <div className="mt-3 bg-white p-2 rounded-lg border border-slate-200 block w-full">
              <PassageSafeImg
                src={cleanImageUrl}
                alt={`Ngữ liệu trực quan câu ${minQNum} - ${maxQNum}`}
                className="max-w-full w-auto h-auto rounded mx-auto object-contain"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.97]"
          >
            <ChevronDown className="w-4 h-4" />
            <span>Tiếp tục làm bài câu {minQNum}–{maxQNum}</span>
          </button>
        </div>
    </AccessibleDialog>
  );
}
