"use client";

import { useEffect } from "react";
import { BankQuestion } from "@/types/questionBank";
import { preprocessLatex } from "@/lib/latexHelper";
import { normalizeImageSrc } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { 
  AlertTriangle, 
  X, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  ShieldAlert, 
  HelpCircle,
  Loader2 
} from "lucide-react";

export interface KeyOptionInfo {
  id: string;
  label: string; // "A", "B", "C", "D"
  text: string;
  imageUrl?: string;
}

export interface KeyChangeTarget {
  question: BankQuestion;
  currentOption: KeyOptionInfo | null;
  newOption: KeyOptionInfo;
}

interface ConfirmKeyChangeModalProps {
  isOpen: boolean;
  target: KeyChangeTarget | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: (questionId: string, newOptionId: string) => Promise<void>;
}

export function ConfirmKeyChangeModal({
  isOpen,
  target,
  isSubmitting = false,
  onClose,
  onConfirm,
}: ConfirmKeyChangeModalProps) {
  // Lắng nghe phím Escape để đóng modal an toàn
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !target) return null;

  const { question, currentOption, newOption } = target;

  const handleConfirmClick = async () => {
    if (isSubmitting) return;
    await onConfirm(question.id, newOption.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-key-title"
      >
        {/* Header cảnh báo nổi bật */}
        <div className="px-6 py-4.5 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 border-b border-amber-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 id="confirm-key-title" className="text-base sm:text-lg font-black text-slate-900 leading-snug flex items-center gap-2">
                Cảnh Báo Thay Đổi Đáp Án Đúng (Key)
              </h3>
              <p className="text-xs text-amber-900 font-medium mt-0.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Khóa bảo vệ phát hiện yêu cầu đổi key trắc nghiệm</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white/80 transition-all flex items-center justify-center cursor-pointer disabled:opacity-50"
            title="Đóng (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung chi tiết cần cân nhắc */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto font-sans flex-1">
          {/* Thông tin câu hỏi */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-black text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-lg">
                  ID: {question.id}
                </span>
                {question.subject && (
                  <span className="text-[11px] font-bold text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded-lg">
                    {question.subject}
                  </span>
                )}
                {question.topic && (
                  <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-lg">
                    {question.topic}
                  </span>
                )}
              </div>
            </div>

            {/* Trích đoạn đề bài */}
            <div className="text-xs sm:text-sm text-slate-800 line-clamp-3 leading-relaxed font-medium">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
              >
                {preprocessLatex(question.text || "")}
              </ReactMarkdown>
            </div>
          </div>

          {/* Bảng đối chiếu Trước & Sau khi đổi */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-600 uppercase tracking-wider block">
              Đối Chiếu Chuyển Đổi Đáp Án:
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto,1fr] gap-3 items-center">
              {/* Cũ */}
              <div className="p-3.5 rounded-2xl border border-emerald-300 bg-emerald-50/70 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Đáp án HIỆN TẠI
                  </span>
                  <span className="text-[10px] bg-emerald-200/70 text-emerald-900 px-1.5 py-0.5 rounded">
                    Đang tính điểm
                  </span>
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    {currentOption?.label || "?"}
                  </span>
                  <div className="text-xs sm:text-sm text-slate-900 font-semibold flex-1 leading-snug">
                    {currentOption?.text ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(currentOption.text)}
                      </ReactMarkdown>
                    ) : (
                      <span className="italic text-slate-400">Không có chữ (hoặc ảnh)</span>
                    )}
                    {currentOption?.imageUrl && (
                      <div className="mt-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={normalizeImageSrc(currentOption.imageUrl)} alt="Ảnh đáp án cũ" className="max-h-20 rounded object-contain border" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mũi tên chuyển giao */}
              <div className="flex justify-center sm:py-0 py-1">
                <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shadow-xs">
                  <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" />
                </div>
              </div>

              {/* Mới */}
              <div className="p-3.5 rounded-2xl border-2 border-amber-400 bg-amber-50/80 ring-2 ring-amber-300/40 space-y-1.5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Đáp án MỚI
                  </span>
                  <span className="text-[10px] bg-amber-200/80 text-amber-950 font-black px-1.5 py-0.5 rounded">
                    Dự kiến đổi sang
                  </span>
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <span className="w-7 h-7 rounded-xl bg-amber-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    {newOption.label}
                  </span>
                  <div className="text-xs sm:text-sm text-slate-900 font-bold flex-1 leading-snug">
                    {newOption.text ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(newOption.text)}
                      </ReactMarkdown>
                    ) : (
                      <span className="italic text-slate-400">Không có chữ (hoặc ảnh)</span>
                    )}
                    {newOption.imageUrl && (
                      <div className="mt-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={normalizeImageSrc(newOption.imageUrl)} alt="Ảnh đáp án mới" className="max-h-20 rounded object-contain border" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lời nhắc cảnh báo sư phạm & an toàn dữ liệu */}
          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/90 flex gap-3 text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed space-y-1">
              <p className="font-extrabold text-amber-900">
                Lưu ý quan trọng từ Hệ Thống Khảo Thí:
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-amber-900/90 font-medium">
                <li>
                  Thao tác này sẽ cập nhật ngay lập tức Key đáp án đúng cho câu hỏi <strong>{question.id}</strong> trên toàn hệ thống.
                </li>
                <li>
                  Toàn bộ bài thi thử và bảng thống kê kết quả của học sinh sẽ căn cứ theo đáp án <strong>{newOption.label}</strong> mới này.
                </li>
                <li>
                  Nếu bạn chỉ vô tình bấm nhầm khi cuộn trang, hãy nhấn <strong>Hủy bỏ</strong> để giữ nguyên đáp án ban đầu.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Hành Động */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200/90 flex items-center justify-end gap-3 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            Hủy bỏ (Giữ nguyên {currentOption?.label || "cũ"})
          </button>

          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-black shadow-md shadow-amber-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang cập nhật Key...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Xác nhận đổi sang đáp án [{newOption.label}]</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
