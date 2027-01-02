"use client";

import React, { useState, useEffect } from "react";
import { ExamSummary, Exam, Question, Section } from "@/types/exam";
import { 
  X, 
  Clock, 
  Layers, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Zap,
  HelpCircle,
  Eye,
  ChevronRight,
  ChevronLeft,
  RotateCw,
  FileQuestion,
  GraduationCap
} from "lucide-react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { preprocessLatex } from "@/lib/latexHelper";
import { shouldShowStandaloneImage } from "@/lib/questionLayoutHelper";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";
import { AccessibleDialog, AccessibleDialogTitle } from "@/components/ui/AccessibleDialog";
import { SolutionRenderer } from "./SolutionRenderer";

function PreviewSafeImg({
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

const previewMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-2 w-full max-w-md">
        <PreviewSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa"}
          className="max-h-56 max-w-full w-auto h-auto rounded-lg object-contain"
        />
      </span>
    );
  },
};

const previewOptionMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-1.5 w-full max-w-xs">
        <PreviewSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa phương án"}
          className="max-h-28 max-w-full w-auto h-auto rounded object-contain"
        />
      </span>
    );
  },
};

interface ExamPreviewModalProps {
  exam: ExamSummary | Exam;
  isOpen: boolean;
  onClose: () => void;
  initialExamDetail?: Exam | null;
  defaultRevealAll?: boolean;
}

export function ExamPreviewModal({
  exam,
  isOpen,
  onClose,
  initialExamDetail,
  defaultRevealAll,
}: ExamPreviewModalProps) {
  const [examDetail, setExamDetail] = useState<Exam | null>(() => {
    if (initialExamDetail) return initialExamDetail;
    if (exam && Array.isArray((exam as Exam).sections)) {
      return exam as Exam;
    }
    return null;
  });
  const [loading, setLoading] = useState(false);
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen) {
      setExamDetail(null);
      setActiveSectionIdx(0);
      setRevealedAnswers({});
      return;
    }

    let isMounted = true;
    async function fetchExamDetail() {
      try {
        setLoading(true);
        const { secureFetchJson } = await import("@/lib/apiCipherClient");
        const data = await secureFetchJson<Exam>(`/api/exams/${exam.id}`);
        if (isMounted) {
          setExamDetail(data);
        }
      } catch (err) {
        console.error("Error loading exam preview:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchExamDetail();

    return () => {
      isMounted = false;
    };
  }, [isOpen, exam.id]);

  const currentSection = examDetail?.sections?.[activeSectionIdx] || examDetail?.sections?.[0];
  const sampleQuestions = currentSection?.questions?.slice(0, 3) || [];
  const totalQuestionsInExam = examDetail?.totalQuestions || 
    examDetail?.sections?.reduce((acc, s) => acc + (s.questions?.length || 0), 0) || 
    exam.totalQuestions;

  const toggleRevealAnswer = (qId: string) => {
    setRevealedAnswers(prev => ({
      ...prev,
      [qId]: !prev[qId]
    }));
  };

  return (
    <AccessibleDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      maxWidthClassName="max-w-4xl"
      panelClassName="rounded-3xl"
    >
      {/* ===== MODAL HEADER: MINI SCREEN BAR ===== */}
        <div className="p-5 sm:p-6 bg-[#F8FAFC] text-[#0F172A] relative flex items-start justify-between border-b border-slate-200">
          <div className="space-y-2 pr-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-xs font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> Xem trước đề thi
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#059669]">
                Chuẩn HSA 2025 - 2026
              </span>
              <span className="text-xs text-slate-600 font-mono">
                ID: {exam.id}
              </span>
            </div>
            
            <AccessibleDialogTitle className="text-lg sm:text-2xl font-bold leading-snug tracking-tight text-[#0F172A]">
              {exam.title}
            </AccessibleDialogTitle>

            {/* Quick Metrics Bar */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 pt-1">
              <span className="flex items-center gap-1 text-[#2563EB]">
                <Clock className="w-3.5 h-3.5" /> {exam.durationMinutes} phút
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-700">
                <Layers className="w-3.5 h-3.5 text-[#2563EB]" /> {totalQuestionsInExam} câu hỏi ({examDetail?.sections?.length || (exam as ExamSummary).sectionsCount || 3} phần)
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-[#059669]">
                <Sparkles className="w-3.5 h-3.5" /> Có sẵn KaTeX &amp; Lời giải
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ xem trước"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer shrink-0"
            title="Đóng cửa sổ xem trước"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ===== SECTION NAVIGATION TABS ===== */}
        {examDetail && examDetail.sections && examDetail.sections.length > 1 && (
          <div className="bg-slate-50 border-b border-slate-200 px-5 py-2.5 flex items-center gap-2 overflow-x-auto custom-scrollbar">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 shrink-0 mr-1">
              Phần thi:
            </span>
            {examDetail.sections.map((sec, idx) => (
              <button
                key={sec.id || idx}
                type="button"
                onClick={() => setActiveSectionIdx(idx)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeSectionIdx === idx
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <span>Phần {idx + 1}: {sec.title}</span>
                <span className={`text-[11px] px-1.5 py-0.2 rounded-md ${
                  activeSectionIdx === idx ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                }`}>
                  {sec.questions?.length || 0} câu
                </span>
              </button>
            ))}
          </div>
        )}

        {/* ===== MODAL BODY: LIVE QUESTION SAMPLER (MINI SCREEN) ===== */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-slate-700 custom-scrollbar flex-1 bg-slate-50/50">
          
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <RotateCw className="w-8 h-8 animate-spin text-[#2563EB] mx-auto" />
              <div className="text-sm font-bold text-slate-700">Đang tải dữ liệu câu hỏi từ kho đề...</div>
              <p className="text-xs text-slate-600">Đang khởi tạo các công thức KaTeX và đồ thị mẫu.</p>
            </div>
          ) : !examDetail || sampleQuestions.length === 0 ? (
            <div className="py-16 text-center space-y-4 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <FileQuestion className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h4 className="text-base font-bold text-slate-900">Đề thi đang được cập nhật câu hỏi</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Đề thi này đang trong tiến trình số hóa dữ liệu. Bạn có thể chọn đề thi khác hoặc bắt đầu sinh đề ngẫu nhiên từ Ngân hàng 1500+ câu.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/exams"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all"
                >
                  <BookOpen className="w-4 h-4" /> Khám phá các đề thi khác
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              
              {/* Sampler Notice Banner */}
              <div className="flex items-center justify-between gap-2 p-3.5 bg-blue-50/80 border border-blue-200/80 rounded-2xl text-xs text-blue-900 font-semibold">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    Trích hiển thị <strong>{sampleQuestions.length} câu hỏi mẫu</strong> trong <strong>{currentSection?.title || "Đề thi"}</strong> ({currentSection?.questions?.length || 0} câu):
                  </span>
                </div>
                <span className="hidden sm:inline text-[11px] text-blue-700 bg-white px-2.5 py-0.5 rounded-lg border border-blue-200">
                  {currentSection?.durationMinutes || 60} phút
                </span>
              </div>

              {/* Sample Question Cards */}
              <div className="space-y-4">
                {sampleQuestions.map((q: Question, qIdx: number) => {
                  const isRevealed =
                    revealedAnswers[q.id] !== undefined
                      ? Boolean(revealedAnswers[q.id])
                      : Boolean(defaultRevealAll ?? typeof window === "undefined");
                  const processedText = preprocessLatex(q.text || "");
                  const hsiSol = q.hsi_solution ?? q.hsiSolution ?? null;
                  const hasSolution = Boolean(q.explanation || hsiSol || q.diagram || q.keyImageUrl);

                  return (
                    <div
                      key={q.id || qIdx}
                      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 transition-all hover:border-slate-300"
                    >
                      {/* Question Top Badge */}
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center justify-center shadow-xs">
                            {q.questionNumber || qIdx + 1}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            Câu hỏi {q.questionNumber || qIdx + 1}
                          </span>
                          {q.subject && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                              {q.subject}
                            </span>
                          )}
                        </div>

                        <span className="text-[11px] font-bold text-slate-400">
                          {q.type === "fill-in-the-blank" ? "Điền đáp số" : "Trắc nghiệm 4 lựa chọn"}
                        </span>
                      </div>

                      {/* Question Content (Markdown + KaTeX) */}
                      <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                        <ReactMarkdown
                          components={previewMarkdownComponents}
                          remarkPlugins={[remarkMath, remarkGfm]}
                          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                        >
                          {processedText}
                        </ReactMarkdown>
                      </div>

                      {/* Question Image if exists */}
                      {shouldShowStandaloneImage(q.text, q.imageUrl) &&
                        q.imageUrl &&
                        isRenderableImageSrc(q.imageUrl) && (
                          <div className="p-2 bg-slate-50 rounded-xl border border-slate-200 block w-full max-w-md">
                            <PreviewSafeImg
                              src={normalizeImageSrc(q.imageUrl)}
                              alt="Hình minh họa câu hỏi"
                              className="max-h-56 max-w-full w-auto h-auto rounded-lg object-contain"
                            />
                          </div>
                        )}

                      {/* Options Grid */}
                      {q.options && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {q.options.map((opt, optIdx) => {
                            const optionLabel = ["A", "B", "C", "D"][optIdx] || String(optIdx + 1);
                            const isCorrectOpt = isRevealed && opt.id === q.correctAnswerId;

                            return (
                              <div
                                key={opt.id || optIdx}
                                className={`p-3 rounded-xl border text-xs sm:text-sm font-medium flex items-start gap-2.5 transition-colors ${
                                  isCorrectOpt
                                    ? "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold"
                                    : "bg-slate-50/70 border-slate-200/80 text-slate-700"
                                }`}
                              >
                                <span className={`w-5 h-5 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                                  isCorrectOpt
                                    ? "bg-emerald-600 text-white"
                                    : "bg-white text-slate-600 border border-slate-300"
                                }`}>
                                  {optionLabel}
                                </span>
                                <div className="flex-1 pt-0.5 leading-snug">
                                  {opt.text && (
                                    <ReactMarkdown
                                      components={previewOptionMarkdownComponents}
                                      remarkPlugins={[remarkMath, remarkGfm]}
                                      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                                    >
                                      {preprocessLatex(opt.text)}
                                    </ReactMarkdown>
                                  )}
                                  {shouldShowStandaloneImage(opt.text, opt.imageUrl) &&
                                    opt.imageUrl &&
                                    isRenderableImageSrc(opt.imageUrl) && (
                                      <div className="mt-1.5 p-1 bg-white border border-slate-200 rounded-lg block w-full max-w-xs">
                                        <PreviewSafeImg
                                          src={normalizeImageSrc(opt.imageUrl)}
                                          alt={`Ảnh ${optionLabel}`}
                                          className="max-h-28 max-w-full w-auto h-auto rounded object-contain"
                                        />
                                      </div>
                                    )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Fill in blank indicator */}
                      {q.type === "fill-in-the-blank" && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500 font-mono">
                          Ô nhập số: [ .................... ]
                        </div>
                      )}

                      {/* Toggle Explanation Preview */}
                      {hasSolution && (
                        <div className="pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => toggleRevealAnswer(q.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700 bg-blue-50/70 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            {isRevealed ? "Ẩn lời giải mẫu" : "Xem thử lời giải chi tiết của câu này"}
                          </button>

                          {isRevealed && (
                            <div className="mt-3 p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs sm:text-sm text-slate-800 space-y-2 animate-in fade-in">
                              <div className="prose prose-blue max-w-none leading-relaxed">
                                <SolutionRenderer
                                  solutionText={q.explanation}
                                  hsiSolution={hsiSol}
                                  verificationStatus={q.verificationStatus as any}
                                  figures={q.figures}
                                  diagram={q.diagram}
                                  customMarkdownComponents={previewMarkdownComponents}
                                />
                              </div>
                              {shouldShowStandaloneImage(q.explanation, q.keyImageUrl) &&
                                q.keyImageUrl &&
                                isRenderableImageSrc(q.keyImageUrl) && (
                                  <div className="p-2 bg-white rounded-xl border border-blue-100 block w-full max-w-sm">
                                    <PreviewSafeImg
                                      src={normalizeImageSrc(q.keyImageUrl)}
                                      alt="Ảnh lời giải"
                                      className="max-h-48 max-w-full w-auto h-auto rounded-lg object-contain"
                                    />
                                  </div>
                                )}
                            </div>
                          )}
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

        {/* ===== MODAL FOOTER: ACTION BAR ===== */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            Đóng xem trước
          </button>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/exam/${exam.id}?mode=practice`}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-[#059669]" />
              Luyện tập tự do
            </Link>

            <Link
              href={`/exam/${exam.id}?mode=exam`}
              className="flex-1 sm:flex-initial min-h-[44px] px-5 sm:px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm transition-colors shadow-xs flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 fill-white" />
              Vào thi chuẩn HSA
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
    </AccessibleDialog>
  );
}
