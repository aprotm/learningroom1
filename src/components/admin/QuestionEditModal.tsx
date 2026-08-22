"use client";

import { useState } from "react";
import { BankQuestion } from "@/types/questionBank";
import { X, Save, CheckCircle2, BookOpen, AlertCircle } from "lucide-react";

interface QuestionEditModalProps {
  question: BankQuestion;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedQuestion: BankQuestion) => void;
}

export function QuestionEditModal({ question, isOpen, onClose, onSave }: QuestionEditModalProps) {
  const [text, setText] = useState(question.text || "");
  const [type, setType] = useState(question.type || "multiple-choice");
  const [correctAnswerId, setCorrectAnswerId] = useState(question.correctAnswerId || "opt-A");
  const [explanation, setExplanation] = useState(question.explanation || "");
  const [sharedPassage, setSharedPassage] = useState(question.sharedPassage || "");
  const [options, setOptions] = useState<Array<{ id: string; text: string }>>(
    question.options && question.options.length > 0
      ? question.options
      : [
          { id: "opt-A", text: "" },
          { id: "opt-B", text: "" },
          { id: "opt-C", text: "" },
          { id: "opt-D", text: "" },
        ]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleOptionTextChange = (id: string, newText: string) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, text: newText } : opt)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!text.trim()) {
      setError("Vui lòng nhập nội dung câu hỏi.");
      return;
    }

    try {
      setSaving(true);
      const payload: Partial<BankQuestion> = {
        text: text.trim(),
        type,
        correctAnswerId: correctAnswerId.trim(),
        explanation: explanation.trim(),
        options: type === "multiple-choice" ? options : undefined,
        sharedPassage: question.isGroup || question.groupId ? sharedPassage.trim() : undefined,
      };

      const res = await fetch(`/api/questions/${question.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onSave(data.question);
        onClose();
      } else {
        setError(data.error || "Không thể lưu thay đổi.");
      }
    } catch {
      setError("Lỗi kết nối khi cập nhật câu hỏi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              ✏️ Chỉnh Sửa Câu Hỏi <span className="font-mono text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">ID: {question.id}</span>
            </h3>
            <span className="text-xs text-slate-500">
              Môn: <strong>{question.subject || question.section}</strong> {question.groupId && `• Chùm: ${question.groupId}`}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5 custom-scrollbar text-xs">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Shared Passage (if group) */}
          {(question.isGroup || question.groupId) && (
            <div className="space-y-1.5 p-4 bg-purple-50/50 rounded-2xl border border-purple-200">
              <label className="font-extrabold text-purple-950 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                <BookOpen className="w-4 h-4 text-purple-600" /> Bài Đọc Hiểu / Dữ Kiện Chung:
              </label>
              <textarea
                rows={4}
                value={sharedPassage}
                onChange={(e) => setSharedPassage(e.target.value)}
                placeholder="Nhập nội dung bài đọc hoặc dữ kiện dùng chung..."
                className="w-full p-3 bg-white border border-purple-200 rounded-xl font-sans text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed"
              />
            </div>
          )}

          {/* Question Text */}
          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] block">
              Nội Dung Đề Bài (Hỗ trợ Markdown & LaTeX $...$):
            </label>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Nhập nội dung câu hỏi..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-sans text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed font-medium"
            />
          </div>

          {/* Question Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] block mb-1.5">
                Dạng Câu Hỏi:
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as "multiple-choice" | "fill-in-the-blank")}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="multiple-choice">Trắc nghiệm 4 lựa chọn (A, B, C, D)</option>
                <option value="fill-in-the-blank">Điền số / Đáp án ngắn</option>
              </select>
            </div>

            {type === "fill-in-the-blank" && (
              <div>
                <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] block mb-1.5">
                  Đáp Án Điền Số / Tự Luận:
                </label>
                <input
                  type="text"
                  value={correctAnswerId}
                  onChange={(e) => setCorrectAnswerId(e.target.value)}
                  placeholder="Ví dụ: 12 hoặc -3.5"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            )}
          </div>

          {/* Multiple-Choice Options */}
          {type === "multiple-choice" && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] flex items-center justify-between">
                <span>Các Phương Án Lựa Chọn:</span>
                <span className="text-[10px] text-emerald-600 normal-case font-bold">● Tích tròn vào phương án đúng</span>
              </label>

              <div className="space-y-2">
                {options.map((opt, idx) => {
                  const keyLetter = String.fromCharCode(65 + idx);
                  const isCorrect = correctAnswerId === opt.id || correctAnswerId.toUpperCase() === `OPT-${keyLetter}` || correctAnswerId.toUpperCase() === keyLetter;

                  return (
                    <div
                      key={opt.id}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border transition-all ${
                        isCorrect
                          ? "border-emerald-400 bg-emerald-50/70 ring-1 ring-emerald-200"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setCorrectAnswerId(opt.id)}
                        className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isCorrect ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                        }`}
                        title="Đặt làm đáp án đúng"
                      >
                        {keyLetter}
                      </button>

                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) => handleOptionTextChange(opt.id, e.target.value)}
                        placeholder={`Nội dung phương án ${keyLetter}...`}
                        className="w-full p-2 bg-transparent text-xs text-slate-900 focus:outline-none font-medium"
                      />

                      {isCorrect && (
                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                          Đáp án đúng
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Explanation */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <label className="font-extrabold text-blue-800 uppercase tracking-wider text-[11px] block">
              💡 Lời Giải Chi Tiết:
            </label>
            <textarea
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Nhập lời giải hoặc hướng dẫn làm bài..."
              className="w-full p-3 bg-blue-50/40 border border-blue-200 rounded-xl font-sans text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors cursor-pointer"
            >
              Hủy
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black shadow-xs hover:shadow transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
