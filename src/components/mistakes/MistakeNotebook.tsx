"use client";

import React, { useState, useEffect, useMemo } from "react";
import { MistakeItem } from "@/types/mistake";
import { 
  getLocalMistakes, 
  toggleMistakeMastered, 
  deleteMistakeItem,
  clearAllMasteredMistakes 
} from "@/lib/mistakeStorage";
import { preprocessLatex } from "@/lib/latexHelper";
import { shouldShowStandaloneImage } from "@/lib/questionLayoutHelper";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { 
  BookMarked, 
  CheckCircle2, 
  Trash2, 
  Sparkles, 
  Zap, 
  Check, 
  X, 
  ChevronDown, 
  ChevronUp
} from "lucide-react";
import Link from "next/link";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import { SolutionRenderer } from "@/components/exam/SolutionRenderer";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";

function MistakeSafeImg({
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
      <span className="block py-2 px-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600">
        Không thể tải hình ảnh
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={() => setErrorSrc(src)} className={className} />
  );
}

const mistakeMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-2 w-full max-w-md">
        <MistakeSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa"}
          className="max-h-56 max-w-full w-auto h-auto rounded-xl object-contain"
        />
      </span>
    );
  },
};

const mistakeOptionMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-1.5 w-full max-w-xs">
        <MistakeSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa phương án"}
          className="max-h-36 max-w-full w-auto h-auto rounded-lg object-contain"
        />
      </span>
    );
  },
};

export interface MistakeNotebookProps {
  initialMistakes?: MistakeItem[];
  mistakes?: MistakeItem[];
  defaultExpanded?: boolean;
}

export function MistakeNotebook({
  initialMistakes,
  mistakes: propMistakes,
  defaultExpanded,
}: MistakeNotebookProps = {}) {
  const [mistakes, setMistakes] = useState<MistakeItem[]>(() => {
    if (Array.isArray(initialMistakes)) return initialMistakes;
    if (Array.isArray(propMistakes)) return propMistakes;
    return getLocalMistakes();
  });
  const [activeTab, setActiveTab] = useState<"all" | "unmastered" | "mastered">("all");
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({});
  
  // Practice Mode state
  const [practiceMode, setPracticeMode] = useState(false);
  const [practiceQueue, setPracticeQueue] = useState<MistakeItem[]>([]);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState<Record<string, boolean>>({});

  // Lightbox state
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [lightboxAlt, setLightboxAlt] = useState<string>("");

  const loadMistakes = () => {
    if (Array.isArray(initialMistakes) || Array.isArray(propMistakes)) return;
    setMistakes(getLocalMistakes());
  };

  useEffect(() => {
    loadMistakes();
    const handleUpdate = () => loadMistakes();
    window.addEventListener("hsa_mistakes_updated", handleUpdate);
    return () => window.removeEventListener("hsa_mistakes_updated", handleUpdate);
  }, []);

  // Filtered mistakes
  const filteredMistakes = useMemo(() => {
    return mistakes.filter(item => {
      if (activeTab === "all") return true;
      if (activeTab === "unmastered") return !item.isMastered;
      if (activeTab === "mastered") return item.isMastered;
      return true;
    });
  }, [mistakes, activeTab]);

  // Stats
  const totalCount = mistakes.length;
  const masteredCount = mistakes.filter(m => m.isMastered).length;
  const unmasteredCount = totalCount - masteredCount;

  const toggleExpand = (id: string) => {
    setExpandedQuestions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Start Practice with up to 10 unmastered mistakes
  const unmasteredList = useMemo(() => {
    return mistakes.filter(m => !m.isMastered).slice(0, 10);
  }, [mistakes]);

  const handleStartPractice = () => {
    if (unmasteredList.length === 0) return;
    setPracticeQueue([...unmasteredList]);
    setPracticeIndex(0);
    setPracticeAnswers({});
    setPracticeSubmitted({});
    setPracticeMode(true);
  };

  const handlePracticeSubmit = (questionId?: string) => {
    if (questionId) {
      setPracticeSubmitted(prev => ({ ...prev, [questionId]: true }));
      const q = practiceQueue.find(item => item.questionId === questionId);
      if (q && practiceAnswers[questionId] === q.correctAnswerId && !q.isMastered) {
        handleTogglePracticeMastered(questionId);
      }
    } else {
      const all: Record<string, boolean> = {};
      practiceQueue.forEach(q => { 
        all[q.questionId] = true; 
        if (practiceAnswers[q.questionId] === q.correctAnswerId && !q.isMastered) {
          handleTogglePracticeMastered(q.questionId);
        }
      });
      setPracticeSubmitted(all);
    }
  };

  const handleTogglePracticeMastered = (questionId: string) => {
    toggleMistakeMastered(questionId);
    setPracticeQueue(prev =>
      prev.map(q => (q.questionId === questionId ? { ...q, isMastered: !q.isMastered } : q))
    );
  };

  if (practiceMode && practiceQueue.length > 0) {
    const currentQ = practiceQueue[practiceIndex];
    const isLast = practiceIndex === practiceQueue.length - 1;
    const answeredCount = Object.keys(practiceAnswers).length;
    const isCurrentSubmitted = Boolean(practiceSubmitted[currentQ.questionId]);

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
        {/* Practice Mode Header */}
        <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#2563EB]">
              ÔN LUYỆN LẠI CÂU SAI
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1 text-slate-900">
              Câu hỏi {practiceIndex + 1} / {practiceQueue.length}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPracticeMode(false)}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
            >
              Thoát luyện tập
            </button>

            {!isCurrentSubmitted && (
              <button
                type="button"
                onClick={() => handlePracticeSubmit(currentQ.questionId)}
                className="px-5 py-2 min-h-[40px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
              >
                Chấm điểm ({answeredCount}/{practiceQueue.length})
              </button>
            )}
          </div>
        </div>

        {/* Current Practice Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-black">
              {currentQ.subject || "Toán học"}
            </span>
            <span className="text-xs text-slate-400 font-semibold">
              Nguồn: {currentQ.examTitle}
            </span>
          </div>

          {/* Question Text */}
          <div className="prose prose-slate max-w-none text-slate-900 text-base sm:text-lg font-medium leading-relaxed">
            <ReactMarkdown
              components={mistakeMarkdownComponents}
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
            >
              {preprocessLatex(currentQ.text)}
            </ReactMarkdown>
          </div>

          {/* Question Image if any */}
          {shouldShowStandaloneImage(currentQ.text, currentQ.imageUrl) &&
            currentQ.imageUrl &&
            isRenderableImageSrc(currentQ.imageUrl) && (
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 block w-full max-w-md group cursor-zoom-in">
                <button
                  type="button"
                  onClick={() => {
                    setLightboxSrc(normalizeImageSrc(currentQ.imageUrl));
                    setLightboxAlt("Hình ảnh câu hỏi");
                  }}
                  className="block w-full text-left cursor-zoom-in"
                >
                  <MistakeSafeImg
                    src={normalizeImageSrc(currentQ.imageUrl)}
                    alt="Hình minh họa"
                    className="max-h-56 max-w-full w-auto h-auto rounded-xl object-contain"
                  />
                </button>
              </div>
            )}

          {/* Options or Fill-in-the-blank input */}
          {currentQ.options && currentQ.options.length > 0 ? (
            <div className="space-y-3 pt-2">
              {currentQ.options.map((opt, oIdx) => {
                const letter = String.fromCharCode(65 + oIdx);
                const isSelected = practiceAnswers[currentQ.questionId] === opt.id;
                const isCorrect = currentQ.correctAnswerId === opt.id;

                let optClass = "border-slate-200 bg-white hover:border-blue-400 text-slate-800";
                if (isCurrentSubmitted) {
                  if (isCorrect) {
                    optClass = "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                  } else if (isSelected) {
                    optClass = "border-rose-500 bg-rose-50 text-rose-900 font-bold";
                  } else {
                    optClass = "border-slate-200 bg-slate-50/50 text-slate-400 opacity-60";
                  }
                } else if (isSelected) {
                  optClass = "border-blue-600 bg-blue-50/70 text-blue-950 font-bold shadow-xs";
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isCurrentSubmitted}
                    onClick={() => {
                      setPracticeAnswers(prev => ({ ...prev, [currentQ.questionId]: opt.id }));
                    }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${optClass}`}
                  >
                    <span className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center text-xs font-black shrink-0">
                      {letter}
                    </span>
                    <div className="flex-1 pt-0.5 text-sm sm:text-base">
                      {opt.text && (
                        <ReactMarkdown
                          components={mistakeOptionMarkdownComponents}
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                        >
                          {preprocessLatex(opt.text)}
                        </ReactMarkdown>
                      )}
                      {shouldShowStandaloneImage(opt.text, opt.imageUrl) &&
                        opt.imageUrl &&
                        isRenderableImageSrc(opt.imageUrl) && (
                          <div className="mt-1.5 block w-full max-w-xs">
                            <MistakeSafeImg
                              src={normalizeImageSrc(opt.imageUrl)}
                              alt={`Đáp án ${letter}`}
                              className="max-h-36 max-w-full w-auto h-auto rounded-lg object-contain"
                            />
                          </div>
                        )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Nhập đáp án của bạn:
              </label>
              <input
                type="text"
                disabled={isCurrentSubmitted}
                value={practiceAnswers[currentQ.questionId] || ""}
                onChange={(e) => {
                  setPracticeAnswers(prev => ({ ...prev, [currentQ.questionId]: e.target.value }));
                }}
                placeholder="Ví dụ: 12 hoặc 3.5..."
                className="w-full max-w-sm px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-blue-600 focus:outline-none text-base font-bold font-mono"
              />
              {isCurrentSubmitted && (
                <div className="flex items-center gap-2 pt-1 text-xs">
                  <span className="font-bold text-slate-600">Đáp án chính xác:</span>
                  <span className="font-mono font-black text-emerald-600 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200">
                    {currentQ.correctAnswerId}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Explanation if submitted */}
          {isCurrentSubmitted && (
            <div className="p-5 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between text-blue-900 font-black text-sm">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" /> Lời giải chi tiết:
                </span>
                <button
                  type="button"
                  onClick={() => handleTogglePracticeMastered(currentQ.questionId)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-colors flex items-center gap-1 cursor-pointer ${
                    currentQ.isMastered
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-blue-200 hover:bg-blue-300 text-blue-900"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" /> {currentQ.isMastered ? "Đã thành thạo" : "Đánh dấu đã hiểu"}
                </button>
              </div>
              <div className="prose prose-blue max-w-none text-slate-800 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                <SolutionRenderer
                  solutionText={currentQ.explanation}
                  hsiSolution={(currentQ as any).hsi_solution ?? (currentQ as any).hsiSolution ?? null}
                  verificationStatus={(currentQ as any).verificationStatus}
                  figures={currentQ.figures}
                  diagram={(currentQ as any).diagram}
                  customMarkdownComponents={mistakeMarkdownComponents}
                />
              </div>
              {shouldShowStandaloneImage(currentQ.explanation, currentQ.keyImageUrl) &&
                currentQ.keyImageUrl &&
                isRenderableImageSrc(currentQ.keyImageUrl) && (
                  <div className="p-2 bg-white rounded-xl border border-blue-100 block w-full max-w-md group cursor-zoom-in">
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxSrc(normalizeImageSrc(currentQ.keyImageUrl));
                        setLightboxAlt("Ảnh lời giải");
                      }}
                      className="block w-full text-left cursor-zoom-in"
                    >
                      <MistakeSafeImg
                        src={normalizeImageSrc(currentQ.keyImageUrl)}
                        alt="Ảnh lời giải key"
                        className="max-h-56 max-w-full w-auto h-auto rounded-lg object-contain"
                      />
                    </button>
                  </div>
                )}
            </div>
          )}

          {/* Navigation Prev / Next */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={practiceIndex === 0}
              onClick={() => setPracticeIndex(prev => prev - 1)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              &larr; Câu trước
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={() => setPracticeMode(false)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Check className="w-4 h-4" /> Hoàn tất luyện tập
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPracticeIndex(prev => prev + 1)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm transition-colors flex items-center gap-1 cursor-pointer shadow-sm"
              >
                Câu tiếp theo &rarr;
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* ===== CLEAN HEADER: CÂU HỎI CẦN CỦNG CỐ ===== */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Câu hỏi cần củng cố
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xl">
            Các câu bạn làm sai được tự động lưu trữ để ôn tập theo mức độ thành thạo.
          </p>
        </div>

        {unmasteredCount > 0 && (
          <button
            type="button"
            onClick={handleStartPractice}
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black shadow-sm transition-all flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>Luyện lại 10 câu sai</span>
          </button>
        )}
      </div>

      {/* ===== ÔN TẬP NGẮT QUÃNG CÂU SAI ===== */}
      {unmasteredCount > 0 && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono font-bold text-xs text-[#2563EB] uppercase tracking-wider">
              ÔN TẬP NGẮT QUÃNG · LỌC BẪY ĐỀ THI
            </p>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Ôn tập hôm nay: {Math.min(unmasteredCount, 10)} câu sai cần khắc phục
            </h2>
            <p className="text-xs text-slate-600 font-sans leading-relaxed max-w-xl">
              Hệ thống tự động xếp lịch ôn tập ngắt quãng sau 24h và 3 ngày để củng cố phản xạ và loại bỏ lỗi lặp lại.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartPractice}
            className="px-6 py-3 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-xs"
          >
            <Zap className="w-4 h-4 text-white" />
            <span>Bắt đầu ôn tập ngay</span>
            <span className="font-mono">→</span>
          </button>
        </div>
      )}

      {/* ===== TIẾN ĐỘ KHẮC PHỤC LỖ HỔNG ===== */}
      {totalCount > 0 && (
        <div className="bg-[#F8FAFC] p-4 sm:p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5 flex-1 max-w-md">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>Tiến Độ Khắc Phục Lỗi Sai:</span>
              <span className="text-[#059669] font-extrabold font-mono text-sm">
                {Math.round((masteredCount / Math.max(1, totalCount)) * 100)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full w-full bg-[#2563EB] rounded-full origin-left transition-transform duration-500"
                style={{ transform: `scaleX(${Math.round((masteredCount / Math.max(1, totalCount)) * 100) / 100})` }}
              />
            </div>
          </div>

          <div className="text-xs text-slate-700 font-medium bg-white px-3 py-2 rounded-xl border border-slate-200">
            Đã nắm vững: <strong className="text-[#059669] font-bold">{masteredCount} / {totalCount} câu</strong>
          </div>
        </div>
      )}

      {/* ===== 1-LINE STATUS BAR & FILTER PILLS ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="text-xs font-semibold text-slate-600">
          <strong className="text-rose-600 font-bold">{unmasteredCount} câu cần củng cố</strong>
          {" · "}
          <strong className="text-emerald-600 font-bold">{masteredCount} câu đã khắc phục</strong>
          {" · "}
          <strong className="text-slate-900 font-bold">{totalCount} tổng số câu sai</strong>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả ({totalCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("unmastered")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "unmastered"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-rose-50 text-rose-700 hover:bg-rose-100"
            }`}
          >
            Cần ôn ({unmasteredCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("mastered")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "mastered"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            Đã thành thạo ({masteredCount})
          </button>

          {masteredCount > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Bạn có chắc chắn muốn dọn sạch các câu hỏi đã đánh dấu hiểu bài?")) {
                  clearAllMasteredMistakes();
                }
              }}
              className="text-xs text-slate-400 hover:text-rose-600 font-bold flex items-center gap-1 transition-colors cursor-pointer ml-1 p-1.5"
              title="Dọn sạch câu đã hiểu"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ===== COLLAPSIBLE QUESTION CARDS LIST ===== */}
      {filteredMistakes.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {totalCount === 0 ? "Chưa có câu sai nào trong sổ!" : "Không có câu hỏi phù hợp với bộ lọc."}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {totalCount === 0
              ? "Khi bạn làm bài thi trên nền tảng, hệ thống sẽ tự động lưu các câu làm sai vào đây để bạn tiện ôn tập lại."
              : "Thử chọn mục khác hoặc tiếp tục làm bài thi mới để củng cố kiến thức."}
          </p>
          <div className="pt-2">
            <Link
              href="/exams"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
            >
              Vào kho đề luyện tập ngay &rarr;
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMistakes.map((item, idx) => {
            const isExpanded =
              expandedQuestions[item.questionId] !== undefined
                ? Boolean(expandedQuestions[item.questionId])
                : Boolean(
                    defaultExpanded ??
                      (typeof window === "undefined" ||
                        Array.isArray(initialMistakes) ||
                        Array.isArray(propMistakes))
                  );

            return (
              <div
                key={item.questionId}
                className={`rounded-2xl border transition-all bg-white shadow-xs overflow-hidden ${
                  item.isMastered
                    ? "border-emerald-200 bg-emerald-50/20"
                    : "border-slate-200/80 hover:border-slate-300"
                }`}
              >
                {/* Card Header & Preview (Semantics: dedicated buttons, no clickable div wrapper) */}
                <div className="p-4 sm:p-5 flex flex-col gap-2.5 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.questionId)}
                      aria-expanded={isExpanded}
                      className="flex items-center gap-2 flex-wrap text-left bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg"
                    >
                      <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-black flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#2563EB] border border-blue-200/60 text-[11px] font-bold">
                        {item.subject || "Toán học"}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        item.isMastered
                          ? "bg-emerald-50 text-[#059669] border border-emerald-200/60"
                          : "bg-red-50 text-[#DC2626] border border-red-200/60"
                      }`}>
                        {item.isMastered ? "Đã thành thạo" : "Cần củng cố"}
                      </span>
                      {item.failedCount > 1 && (
                        <span className="text-[11px] text-slate-600 font-medium">
                          (Sai {item.failedCount} lần)
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-600 font-medium hidden sm:inline">
                        {item.examTitle}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleMistakeMastered(item.questionId)}
                        className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                          item.isMastered
                            ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-800"
                            : "bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{item.isMastered ? "Đã hiểu" : "Đánh dấu hiểu"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMistakeItem(item.questionId)}
                        aria-label="Xóa câu hỏi khỏi sổ lỗi sai"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-600 hover:text-[#DC2626] transition-colors p-1 rounded-lg hover:bg-red-50 cursor-pointer"
                        title="Xóa câu hỏi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpand(item.questionId)}
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? "Thu gọn chi tiết" : "Xem chi tiết câu hỏi"}
                        className="min-h-[36px] px-2 py-1 rounded-lg text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 transition-colors flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                      >
                        <span className="hidden sm:inline">{isExpanded ? "Thu gọn" : "Xem chi tiết"}</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Truncated / Scannable Preview */}
                  {!isExpanded && (
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.questionId)}
                      className="text-left text-xs sm:text-sm text-slate-600 line-clamp-1 font-medium pl-8 bg-transparent border-0 p-0 cursor-pointer hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded"
                    >
                      {item.text
                        .replace(/(\$\$?)[^$]*\1/g, "[công thức]")
                        .replace(/\\\[[\s\S]*?\\\]/g, "[công thức]")
                        .replace(/\\\([\s\S]*?\\\)/g, "[công thức]")
                        .replace(/\s+/g, " ")
                        .trim()}
                    </button>
                  )}
                </div>

                {/* Collapsible Content */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 animate-in fade-in duration-150">
                    {/* Question Text */}
                    <div className="prose prose-slate max-w-none text-slate-900 text-sm sm:text-base font-medium leading-relaxed pt-2 whitespace-pre-line">
                      <ReactMarkdown
                        components={mistakeMarkdownComponents}
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(item.text)}
                      </ReactMarkdown>
                    </div>

                    {/* Question Image */}
                    {shouldShowStandaloneImage(item.text, item.imageUrl) &&
                      item.imageUrl &&
                      isRenderableImageSrc(item.imageUrl) && (
                        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 block w-full max-w-md group cursor-zoom-in">
                          <button
                            type="button"
                            onClick={() => {
                              setLightboxSrc(normalizeImageSrc(item.imageUrl));
                              setLightboxAlt("Hình ảnh đề bài");
                            }}
                            className="block w-full text-left cursor-zoom-in"
                          >
                            <MistakeSafeImg
                              src={normalizeImageSrc(item.imageUrl)}
                              alt="Hình ảnh đề bài"
                              className="max-h-56 max-w-full w-auto h-auto rounded-xl object-contain"
                            />
                          </button>
                        </div>
                      )}

                    {/* Options Comparison or Fill-in-the-blank */}
                    {item.options && item.options.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {item.options.map((opt, oIdx) => {
                          const letter = String.fromCharCode(65 + oIdx);
                          const isUserChoice = item.userAnswerId === opt.id;
                          const isCorrect = item.correctAnswerId === opt.id;

                          let optBoxStyle = "border-slate-200 bg-white text-slate-700";
                          let badge = null;

                          if (isCorrect) {
                            optBoxStyle = "border-emerald-500 bg-emerald-50/70 text-emerald-950 font-bold";
                            badge = (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black flex items-center gap-1">
                                <Check className="w-3 h-3" /> Đáp án đúng
                              </span>
                            );
                          } else if (isUserChoice) {
                            optBoxStyle = "border-rose-400 bg-rose-50/70 text-rose-950 line-through opacity-80";
                            badge = (
                              <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black flex items-center gap-1">
                                <X className="w-3 h-3" /> Lựa chọn của bạn
                              </span>
                            );
                          }

                          return (
                            <div
                              key={opt.id}
                              className={`p-3 rounded-xl border-2 transition-all flex items-start justify-between gap-2 text-xs sm:text-sm ${optBoxStyle}`}
                            >
                              <div className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center font-bold text-[11px] shrink-0">
                                  {letter}
                                </span>
                                <div className="pt-0.5 flex-1 min-w-0">
                                  {opt.text && (
                                    <ReactMarkdown
                                      components={mistakeOptionMarkdownComponents}
                                      remarkPlugins={[remarkGfm, remarkMath]}
                                      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                                    >
                                      {preprocessLatex(opt.text)}
                                    </ReactMarkdown>
                                  )}
                                  {shouldShowStandaloneImage(opt.text, opt.imageUrl) &&
                                    opt.imageUrl &&
                                    isRenderableImageSrc(opt.imageUrl) && (
                                      <div className="mt-1.5 block w-full max-w-xs">
                                        <MistakeSafeImg
                                          src={normalizeImageSrc(opt.imageUrl)}
                                          alt={`Đáp án ${letter}`}
                                          className="max-h-36 max-w-full w-auto h-auto rounded-lg object-contain"
                                        />
                                      </div>
                                    )}
                                </div>
                              </div>
                              {badge}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="p-3.5 rounded-xl border-2 border-rose-300 bg-rose-50/70 text-rose-950 text-xs sm:text-sm">
                          <div className="text-[11px] font-bold text-rose-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                            <X className="w-3.5 h-3.5" /> Câu trả lời của bạn:
                          </div>
                          <div className="font-mono font-bold text-sm sm:text-base">
                            {item.userAnswerId || "(Chưa nhập câu trả lời)"}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl border-2 border-emerald-400 bg-emerald-50/70 text-emerald-950 text-xs sm:text-sm">
                          <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider mb-1 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Đáp án chính xác:
                          </div>
                          <div className="font-mono font-bold text-sm sm:text-base">
                            {item.correctAnswerId || "(Chưa có đáp án)"}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Explanation */}
                    <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                      <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        <span>Lời giải chi tiết:</span>
                      </div>
                      <div className="prose prose-slate max-w-none text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                        <SolutionRenderer
                          solutionText={item.explanation}
                          hsiSolution={(item as any).hsi_solution ?? (item as any).hsiSolution ?? null}
                          verificationStatus={(item as any).verificationStatus}
                          figures={item.figures}
                          diagram={(item as any).diagram}
                          customMarkdownComponents={mistakeMarkdownComponents}
                        />
                      </div>
                      {shouldShowStandaloneImage(item.explanation, item.keyImageUrl) &&
                        item.keyImageUrl &&
                        isRenderableImageSrc(item.keyImageUrl) && (
                          <div className="p-2 bg-white rounded-xl border border-slate-200 block w-full max-w-md group cursor-zoom-in">
                            <button
                              type="button"
                              onClick={() => {
                                setLightboxSrc(normalizeImageSrc(item.keyImageUrl));
                                setLightboxAlt("Ảnh lời giải key");
                              }}
                              className="block w-full text-left cursor-zoom-in"
                            >
                              <MistakeSafeImg
                                src={normalizeImageSrc(item.keyImageUrl)}
                                alt="Ảnh lời giải key"
                                className="max-h-56 max-w-full w-auto h-auto rounded-lg object-contain"
                              />
                            </button>
                          </div>
                        )}
                    </div>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.questionId)}
                        className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>Thu gọn</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxSrc && (
        <ImageLightbox
          src={lightboxSrc}
          alt={lightboxAlt}
          isOpen={Boolean(lightboxSrc)}
          onClose={() => setLightboxSrc(null)}
        />
      )}

    </div>
  );
}
