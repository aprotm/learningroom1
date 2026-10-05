"use client";

import React, { useState } from "react";
import { Question } from "@/types/exam";
import { ReportIssueType } from "@/types/questionBank";
import { AlertTriangle, X, Send, CheckCircle2, Clock } from "lucide-react";

interface QuestionReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: Question | null;
  examId: string;
  examTitle?: string;
  onSuccess?: () => void;
}

const ISSUE_OPTIONS: Array<{ type: ReportIssueType; label: string; desc: string }> = [
  {
    type: "WRONG_QUESTION",
    label: "Sai đề bài / Thiếu dữ kiện",
    desc: "Đề bài thiếu giả thiết, số liệu mâu thuẫn hoặc câu hỏi bị cắt cụt",
  },
  {
    type: "WRONG_ANSWER",
    label: "Sai đáp án / Không có đáp án",
    desc: "Bốn phương án không có kết quả đúng hoặc key hệ thống chấm sai",
  },
  {
    type: "LATEX_OR_IMAGE_ERROR",
    label: "Lỗi công thức LaTeX / Mờ ảnh",
    desc: "Công thức toán bị lỗi cú pháp, hiển thị đè nhau hoặc hình vẽ bị mất",
  },
  {
    type: "AMBIGUOUS",
    label: "Đề gây hiểu lầm / Trùng đáp án",
    desc: "Cách diễn đạt đa nghĩa hoặc có 2 phương án hoàn toàn giống nhau",
  },
  {
    type: "OTHER",
    label: "Lỗi khác",
    desc: "Các vấn đề khác về nội dung hoặc trải nghiệm thi",
  },
];

export function QuestionReportModal({
  isOpen,
  onClose,
  question,
  examId,
  examTitle,
  onSuccess,
}: QuestionReportModalProps) {
  const [selectedIssue, setSelectedIssue] = useState<ReportIssueType>("WRONG_QUESTION");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Clean reset whenever question changes or modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedIssue("WRONG_QUESTION");
      setDescription("");
      setIsSubmitting(false);
      setSubmitted(false);
      setErrorMsg(null);
    }
  }, [isOpen, question?.id]);

  // Clean up any pending timer on unmount
  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClose = React.useCallback(() => {
    if (isSubmitting) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setErrorMsg(null);
    setDescription("");
    setSelectedIssue("WRONG_QUESTION");
    setSubmitted(false);
    onClose();
  }, [isSubmitting, onClose]);

  // Escape key handler
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen || !question) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 3) {
      setErrorMsg("Vui lòng nhập mô tả chi tiết lỗi (tối thiểu 3 ký tự).");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/exam/report-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id,
          examId,
          examTitle,
          issueType: selectedIssue,
          description: description.trim(),
          questionSnippet: question.text?.slice(0, 200),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gửi báo cáo thất bại.");
      }

      setSubmitted(true);
      if (onSuccess) onSuccess();

      timerRef.current = setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Đã có lỗi xảy ra khi gửi báo cáo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={handleClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Báo lỗi câu hỏi</h3>
              <p className="text-xs text-slate-500 font-medium">
                Câu {question.questionNumber} {question.subject ? `• ${question.subject}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors disabled:opacity-40 cursor-pointer"
            title="Đóng cửa sổ (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success State */}
        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
            </div>
            <h4 className="text-base font-bold text-slate-800">Đã gửi phản hồi thành công!</h4>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Hệ thống khảo thí đã ghi nhận. Bạn hãy tiếp tục làm bài thi nhé!
            </p>
          </div>
        ) : (
          /* Form Content */
          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
            {/* Countdown Non-interference Warning */}
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-800 text-xs font-medium">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Đồng hồ thi vẫn đang đếm ngược. Góp ý này sẽ được gửi ngầm tới Quản trị viên.
              </span>
            </div>

            {/* Issue Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Vấn đề bạn gặp phải:
              </label>
              <div className="grid grid-cols-1 gap-2">
                {ISSUE_OPTIONS.map((opt) => (
                  <label
                    key={opt.type}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedIssue === opt.type
                        ? "border-blue-600 bg-blue-50/60 text-blue-900 shadow-2xs"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="reportIssue"
                      checked={selectedIssue === opt.type}
                      onChange={() => setSelectedIssue(opt.type)}
                      className="mt-0.5 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="text-xs">
                      <div className="font-bold">{opt.label}</div>
                      <div className="text-slate-500 text-[11px] mt-0.5">{opt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Description Textarea */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
                <span>Chi tiết lỗi cụ thể:</span>
                <span className="text-[11px] font-normal text-slate-400">
                  {description.length}/500 ký tự
                </span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                rows={3}
                placeholder="Ví dụ: Phương án C bị gõ nhầm 12 thay vì 24, hình vẽ không hiển thị đồ thị..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-hidden resize-none text-slate-800 placeholder:text-slate-400"
                required
              />
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="text-xs text-rose-600 font-semibold bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                {errorMsg}
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmitting || description.trim().length < 3}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Đang gửi...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Gửi báo lỗi</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
