"use client";

import React, { useState, useEffect } from "react";
import { 
  Wrench, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  X, 
  ArrowRight, 
  Layers, 
  Clock, 
  FileText, 
  Check, 
  ChevronRight,
  ShieldCheck,
  Zap
} from "lucide-react";
import type { IncompleteExamReport } from "@/types/examAutoFill";

interface ExamAutoFillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ExamAutoFillModal({ isOpen, onClose, onSuccess }: ExamAutoFillModalProps) {
  const [reports, setReports] = useState<IncompleteExamReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [fixingAll, setFixingAll] = useState(false);
  const [fixingId, setFixingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setMessage(null);
      const res = await fetch("/api/admin/exams/autofill");
      const data = await res.json();
      if (data.success) {
        setReports(data.incompleteExams || []);
      }
    } catch (err) {
      console.error("Failed to load incomplete exams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchReports();
    }
  }, [isOpen]);

  const handleFixSingle = async (examId: string) => {
    try {
      setFixingId(examId);
      setMessage(null);
      const res = await fetch("/api/admin/exams/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: "success", text: data.message });
        await fetchReports();
        if (onSuccess) onSuccess();
      } else {
        setMessage({ type: "error", text: data.error || "Không thể vá đề thi." });
      }
    } catch {
      setMessage({ type: "error", text: "Lỗi kết nối khi gọi API vá đề." });
    } finally {
      setFixingId(null);
    }
  };

  const handleFixAll = async () => {
    try {
      setFixingAll(true);
      setMessage(null);
      const res = await fetch("/api/admin/exams/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: "success", text: data.message });
        await fetchReports();
        if (onSuccess) onSuccess();
      } else {
        setMessage({ type: "error", text: data.error || "Lỗi trong quá trình tự động vá đề." });
      }
    } catch {
      setMessage({ type: "error", text: "Lỗi kết nối khi tự động vá toàn bộ đề." });
    } finally {
      setFixingAll(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/30 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                Công Cụ Vá Đề & Chuẩn Hóa Cấu Trúc ĐHQGHN
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-bold uppercase">
                  Admin Tool
                </span>
              </h3>
              <p className="text-xs text-slate-300">
                Tự động kiểm kê và bù đắp các câu hỏi còn thiếu cho đề thi theo đúng ma trận HSA chính thức.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status / Alert Bar */}
        {message && (
          <div className={`px-6 py-3 text-xs font-bold flex items-center justify-between border-b ${
            message.type === "success" 
              ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}>
            <span className="flex items-center gap-2">
              {message.type === "success" ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
              {message.text}
            </span>
            <button type="button" onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Trạng Thái Đề Thi</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">{reports.length}</span>
                <span className="text-xs text-slate-500">đề cần bổ sung câu</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Quy Chuẩn Đề Full HSA</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-blue-600">150</span>
                <span className="text-xs text-slate-500">câu (50 ĐL + 50 ĐT + 50 TC)</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Quy Chuẩn Đề Phân Môn</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-black text-emerald-600">50</span>
                <span className="text-xs text-slate-500">câu / đề chuyên đề</span>
              </div>
            </div>
          </div>

          {/* Action Callout if reports exist */}
          {reports.length > 0 ? (
            <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Phát hiện {reports.length} đề thi chưa đủ số lượng câu hỏi</span>
                </div>
                <p className="text-xs text-amber-700 leading-relaxed max-w-xl">
                  Bấm nút bên cạnh để tự động phân tích và bù đắp các câu hỏi trắc nghiệm, câu điền đáp án và chùm ngữ cảnh từ Ngân Hàng Câu Hỏi Tập Trung vào từng phần bị thiếu.
                </p>
              </div>

              <button
                type="button"
                disabled={fixingAll || loading}
                onClick={handleFixAll}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-600/30 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer shrink-0"
              >
                {fixingAll ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Đang Tự Động Vá...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Tự Động Vá Tất Cả ({reports.length} đề)</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-emerald-900">
                Toàn Bộ Đề Thi Đã Đạt Chuẩn 100%!
              </h4>
              <p className="text-xs text-emerald-700 max-w-md mx-auto">
                Không có đề thi nào bị thiếu câu hỏi. Toàn bộ đề Full HSA đã đủ 150 câu và các đề phân môn đã đủ 50 câu.
              </p>
            </div>
          )}

          {/* List of Incomplete Exams */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Danh Sách Đề Thi & Tiến Độ Câu Hỏi ({reports.length})
              </h4>
              <button
                type="button"
                onClick={fetchReports}
                disabled={loading}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Quét lại</span>
              </button>
            </div>

            {loading ? (
              <div className="text-center py-8 text-xs text-slate-500">
                Đang quét toàn bộ thư viện đề thi...
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
                Mọi đề thi đều trong trạng thái hoàn hảo.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                {reports.map((rep) => (
                  <div key={rep.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {rep.id}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          rep.isFullHsa 
                            ? "bg-purple-100 text-purple-700" 
                            : "bg-blue-100 text-blue-700"
                        }`}>
                          {rep.isFullHsa ? "Full HSA 150 câu" : "Chuyên đề"}
                        </span>
                      </div>
                      
                      <h5 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {rep.title}
                      </h5>

                      {/* Missing section badges */}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                        <span className="text-slate-500">Hiện có: <strong className="text-slate-900">{rep.totalQuestions}/{rep.expectedQuestions} câu ({rep.completionPercent}%)</strong></span>
                        <span className="text-slate-300">·</span>
                        {rep.missingSections.map((ms, i) => (
                          <span key={i} className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-medium">
                            {ms.sectionTitle}: thiếu {ms.missingCount} câu
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={fixingId === rep.id || fixingAll}
                      onClick={() => handleFixSingle(rep.id)}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      {fixingId === rep.id ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang vá...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 text-amber-400" />
                          <span>Vá đề này</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Hệ thống tự động đồng bộ số câu và cập nhật lại bài thi lên giao diện học sinh.
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
}
