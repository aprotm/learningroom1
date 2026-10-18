"use client";

import React, { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { preprocessLatex } from "@/lib/latexHelper";
import { X, BookOpen, ChevronDown } from "lucide-react";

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
  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanImageUrl = passageImageUrl
    ? passageImageUrl.startsWith("Images/")
      ? `/${passageImageUrl}`
      : passageImageUrl
    : undefined;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sliding Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="passage-drawer-title"
        className="relative z-10 w-full max-h-[85vh] bg-white rounded-t-2xl shadow-2xl flex flex-col border-t border-slate-200 animate-in slide-in-from-bottom duration-300"
      >
        {/* Drag handle */}
        <div className="pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing">
          <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
        </div>

        {/* Header Bar */}
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 text-[#0F766E] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="passage-drawer-title"
                className="text-sm font-bold text-slate-900 truncate"
              >
                Ngữ liệu chùm câu {minQNum} – {maxQNum}
              </h2>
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
            <div className="bg-teal-50/70 border-l-4 border-[#0F766E] p-3 rounded-r-lg text-xs sm:text-[13px] text-teal-900 font-medium">
              {instructionText}
            </div>
          )}

          {passageText && (
            <div className="prose prose-slate max-w-none text-[14.5px] leading-[1.75] text-[#2D3748] whitespace-pre-line">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
              >
                {preprocessLatex(passageText)}
              </ReactMarkdown>
            </div>
          )}

          {cleanImageUrl && (
            <div className="mt-3 bg-white p-2 rounded-lg border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cleanImageUrl}
                alt={`Ngữ liệu trực quan câu ${minQNum} - ${maxQNum}`}
                className="max-w-full h-auto rounded mx-auto"
                style={{ imageRendering: "-webkit-optimize-contrast" }}
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98]"
          >
            <ChevronDown className="w-4 h-4" />
            <span>Tiếp tục làm bài câu {minQNum}–{maxQNum}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
