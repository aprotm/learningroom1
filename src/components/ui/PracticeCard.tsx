import React from "react";
import { BookOpen, ArrowRight } from "lucide-react";

interface PracticeCardProps {
  title: string;
  badge?: string;
  meta?: string;
  children: React.ReactNode;
  hasAction?: boolean;
  actionText?: string;
  onAction?: () => void;
  actionHref?: string;
  icon?: React.ReactNode;
}

export function PracticeCard({
  title,
  badge,
  meta,
  children,
  hasAction = true,
  actionText = "Bắt đầu làm bài",
  onAction,
  actionHref,
  icon,
}: PracticeCardProps) {
  return (
    <div className="relative w-full max-w-4xl mx-auto group">
      {/* Vệt sáng lơ lửng phía sau card (Ambient Glow) */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#5fbfff]/20 to-[#3b82f6]/20 blur-2xl opacity-75 group-hover:opacity-100 transition duration-500 rounded-[28px] pointer-events-none" />

      {/* Main Card */}
      <div className="relative overflow-hidden rounded-[24px] bg-[#F8FAFF]/90 backdrop-blur-xl border border-[#EAEDF4] shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] transition-all duration-300 hover:border-[#DBE7F8]">
        {/* Header với Flexbox Gap */}
        <div className="p-6 sm:p-[28px] border-b border-[#EAEDF4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-lg sm:text-xl font-bold text-[#0F1730] tracking-[-0.035em] flex items-center gap-3.5">
            <div className="p-2.5 sm:p-3 bg-white rounded-full shadow-2xs text-[#005fff] border border-[#EAEDF4] shrink-0">
              {icon || <BookOpen size={20} strokeWidth={2.5} />}
            </div>
            <span>{title}</span>
          </h3>

          {(badge || meta) && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              {badge && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#EEF8FF] text-[#005fff] border border-[#DBE7F8]">
                  {badge}
                </span>
              )}
              {meta && <span className="text-xs text-[#526180] font-medium">{meta}</span>}
            </div>
          )}
        </div>

        {/* Nội dung với Padding thoáng */}
        <div className="p-6 sm:p-[28px] text-[#405F7F] leading-relaxed text-[15px] sm:text-[16px]">
          {children}
        </div>

        {/* Footer Buttons với Micro-interactions */}
        {hasAction && (
          <div className="px-6 sm:px-[28px] py-4 sm:py-5 bg-white/60 border-t border-[#EAEDF4]/60 flex items-center justify-between gap-4">
            <span className="text-xs text-[#526180] font-medium hidden sm:inline">
              Chuẩn ma trận ĐHQGHN 2026
            </span>

            {actionHref ? (
              <a
                href={actionHref}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white text-xs sm:text-sm font-semibold shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105 transition-all duration-200 cursor-pointer"
              >
                <span>{actionText}</span>
                <ArrowRight size={16} />
              </a>
            ) : (
              <button
                type="button"
                onClick={onAction}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white text-xs sm:text-sm font-semibold shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105 transition-all duration-200 cursor-pointer"
              >
                <span>{actionText}</span>
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
