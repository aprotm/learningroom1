"use client";

import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import {
  AlertTriangle,
  Lightbulb,
  Compass,
  HelpCircle,
  GitFork,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Layers,
  Sparkles,
} from "lucide-react";
import { replaceInlineTags } from "@/lib/lessonParser";
import { preprocessLatex, enhanceKatexHtml } from "@/lib/latexHelper";
import katex from "katex";

function MathSpan({ math, className = "" }: { math: string; className?: string }) {
  const html = useMemo(() => {
    try {
      const rawHtml = katex.renderToString(math, { throwOnError: false });
      return enhanceKatexHtml(rawHtml);
    } catch {
      return math;
    }
  }, [math]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export type CalloutVariant = "warning" | "tip" | "mentor_note" | "retry_hint";

interface CalloutBlockProps {
  variant: CalloutVariant;
  content: string;
}

const VARIANT_CONFIG: Record<
  CalloutVariant,
  {
    title: string;
    subTitle: string;
    icon: React.ComponentType<{ className?: string }>;
    borderColor: string;
    bgColor: string;
    iconBg: string;
    iconColor: string;
    titleColor: string;
  }
> = {
  warning: {
    title: "CẢNH BÁO BẪY SAI",
    subTitle: "Điểm mất điểm phổ biến của học sinh",
    icon: AlertTriangle,
    borderColor: "border-amber-400",
    bgColor: "bg-amber-50/60 dark:bg-amber-950/20",
    iconBg: "bg-amber-500",
    iconColor: "text-white",
    titleColor: "text-amber-800 dark:text-amber-300",
  },
  tip: {
    title: "MẸO THI CỬ",
    subTitle: "Chiến thuật tối ưu thời gian làm bài",
    icon: Lightbulb,
    borderColor: "border-emerald-400",
    bgColor: "bg-emerald-50/60 dark:bg-emerald-950/20",
    iconBg: "bg-emerald-500",
    iconColor: "text-white",
    titleColor: "text-emerald-800 dark:text-emerald-300",
  },
  mentor_note: {
    title: "LỜI NHẮN TỪ GIA SƯ",
    subTitle: "Định hướng tư duy & Phương pháp học",
    icon: Compass,
    borderColor: "border-indigo-400",
    bgColor: "bg-gradient-to-br from-indigo-50/70 via-blue-50/40 to-slate-50/50 dark:from-indigo-950/30 dark:to-slate-900/40",
    iconBg: "bg-indigo-600",
    iconColor: "text-white",
    titleColor: "text-indigo-900 dark:text-indigo-200",
  },
  retry_hint: {
    title: "GỢI Ý TƯ DUY",
    subTitle: "Xem xét lại bản chất toán học",
    icon: HelpCircle,
    borderColor: "border-purple-400",
    bgColor: "bg-purple-50/60 dark:bg-purple-950/20",
    iconBg: "bg-purple-500",
    iconColor: "text-white",
    titleColor: "text-purple-800 dark:text-purple-300",
  },
};

export const CalloutBlock: React.FC<CalloutBlockProps> = ({ variant, content }) => {
  const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.tip;
  const Icon = config.icon;

  // Check if this mentor note is the opening overview note (Mentor Note 1)
  const isOpeningMentorNote =
    variant === "mentor_note" &&
    content.toLowerCase().includes("lập bbt cho hàm hợp") &&
    content.toLowerCase().includes("khung xử lý chung cho 5 dạng");

  const processedContent = useMemo(() => {
    return preprocessLatex(replaceInlineTags(content));
  }, [content]);

  if (isOpeningMentorNote) {
    return (
      <div className="my-6 rounded-3xl border-2 border-indigo-300/90 dark:border-indigo-800/80 bg-gradient-to-b from-indigo-50/80 via-white to-blue-50/40 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 shadow-sm overflow-hidden transition-all">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-indigo-600/10 dark:bg-indigo-900/30 border-b border-indigo-200/60 dark:border-indigo-800/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                LỜI NHẮN TỪ GIA SƯ <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </h4>
              <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 font-medium">
                Định hướng tư duy trước khi bắt đầu bài học
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 shadow-2xs">
            Chiến thuật HSA
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Formatted Content with Natural Breaks */}
          <div className="space-y-3 text-[15px] sm:text-[16px] text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
            <p className="font-medium text-slate-900 dark:text-white">
              Khi đề cho đồ thị hoặc bảng biến thiên của <MathSpan math="f(x)" className="font-bold text-blue-600" /> rồi hỏi số cực trị của hàm hợp <MathSpan math="f(u)" className="font-bold text-indigo-600" />:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-900/60 flex items-start gap-3.5">
                <XCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-black text-rose-800 dark:text-rose-300 uppercase tracking-wide">
                    Con đường cũ (Tránh dùng)
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 text-sm sm:text-base leading-relaxed mt-1">
                    Lập BBT cho hàm hợp — con đường <strong className="text-rose-900 dark:text-rose-200 font-bold">chậm nhất</strong> và <strong className="text-rose-900 dark:text-rose-200 font-bold">rất dễ sai sót</strong> trong phòng thi.
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3.5">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                    Kỹ thuật Sơ đồ V
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 text-sm sm:text-base leading-relaxed mt-1">
                    Thay thế hoàn toàn: chuyển bài toán cực trị thành <strong className="text-emerald-900 dark:text-emerald-200 font-bold">đếm giao điểm trực quan</strong> ngay trên hình vẽ.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SƠ ĐỒ TƯ DUY (MINDMAP) */}
          <div className="rounded-3xl border-2 border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-indigo-100 dark:border-indigo-900/60 gap-2">
              <span className="text-sm sm:text-base font-black text-indigo-950 dark:text-indigo-200 uppercase tracking-wide flex items-center gap-2">
                <GitFork className="w-5 h-5 text-indigo-600 shrink-0" /> Sơ đồ tư duy: Khung xử lý thống nhất 5 dạng bài
              </span>
              <span className="text-xs sm:text-sm text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-800 self-start sm:self-auto">
                Học 1 quy trình lõi — Giải trọn 5 dạng
              </span>
            </div>

            {/* Mindmap flowchart */}
            <div className="space-y-4">
              {/* Root node */}
              <div className="flex justify-center">
                <div className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm sm:text-base font-extrabold tracking-wide shadow-md flex items-center gap-2.5">
                  <Layers className="w-5 h-5 text-amber-300" />
                  <span>KỸ THUẬT SƠ ĐỒ V (QUY TRÌNH 4 BƯỚC)</span>
                </div>
              </div>

              {/* Connecting line */}
              <div className="flex justify-center">
                <div className="w-0.5 h-5 bg-indigo-300 dark:bg-indigo-700" />
              </div>

              {/* 5 Branches Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 text-center">
                {/* Dạng 1 */}
                <div className="p-4 sm:p-4.5 rounded-2xl bg-blue-50/90 dark:bg-blue-950/50 border-2 border-blue-500 dark:border-blue-500 shadow-xs ring-2 ring-blue-100 dark:ring-blue-900/40 flex flex-col justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-blue-700 dark:text-blue-300 uppercase tracking-wider">
                      Dạng 1
                    </div>
                    <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white my-2">
                      <MathSpan math="f(u)" /> cơ bản
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="inline-block px-2.5 py-1 text-xs font-bold text-white bg-emerald-600 rounded-full shadow-2xs">
                      Bài này học
                    </span>
                  </div>
                </div>

                {/* Dạng 2 */}
                <div className="p-4 sm:p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Dạng 2
                    </div>
                    <div className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 my-2">
                      <MathSpan math="f(ax+b)" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    Tịnh tiến hoành độ
                  </div>
                </div>

                {/* Dạng 3 */}
                <div className="p-4 sm:p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Dạng 3
                    </div>
                    <div className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 my-2">
                      <MathSpan math="f(\lvert x \rvert)" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    Đối xứng đồ thị
                  </div>
                </div>

                {/* Dạng 4 */}
                <div className="p-4 sm:p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 transition-colors flex flex-col justify-between">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Dạng 4
                    </div>
                    <div className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 my-2">
                      <MathSpan math="\lvert f(u) \rvert" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    Gấp đồ thị
                  </div>
                </div>

                {/* Dạng 5 */}
                <div className="p-4 sm:p-4.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 transition-colors flex flex-col justify-between col-span-1 sm:col-span-2 lg:col-span-1">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Dạng 5
                    </div>
                    <div className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 my-2">
                      Tham số <MathSpan math="m" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 py-1 px-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    Cô lập <MathSpan math="m" />
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-4 text-center font-medium">
              💡 Nắm chắc bài học này, bạn sẽ làm chủ nền tảng vững chắc cho cả 5 dạng biến thể trên.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Generic refined callout for other mentor notes, warnings, tips, retry_hints
  return (
    <div
      className={`my-6 p-5 sm:p-6 rounded-2xl border-l-4 border ${config.borderColor} ${config.bgColor} shadow-2xs transition-all`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`w-7 h-7 rounded-lg ${config.iconBg} ${config.iconColor} flex items-center justify-center shrink-0 shadow-xs`}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <span className={`text-xs font-black tracking-wider uppercase block ${config.titleColor}`}>
            {config.title}
          </span>
          <span className="text-[11px] text-slate-500 font-medium block">
            {config.subTitle}
          </span>
        </div>
      </div>

      <div className="text-slate-800 dark:text-slate-200 text-sm sm:text-[15.5px] leading-[1.8] font-normal pl-0 sm:pl-1">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
        >
          {processedContent}
        </ReactMarkdown>
      </div>
    </div>
  );
};
