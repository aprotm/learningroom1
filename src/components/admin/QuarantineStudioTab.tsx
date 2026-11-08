"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { 
  AlertTriangle, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink, 
  Image as ImageIcon, 
  Eye, 
  X, 
  Wand2, 
  ShieldCheck, 
  FileText,
  HelpCircle,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/ui/MathText";

export interface QuarantinedItem {
  id: string;
  examFiles: string[];
  questionNumber?: number;
  subject: string;
  topic?: string;
  reason: "missing_figure" | "katex_error" | "pending_review";
  reasonText: string;
  textSnippet: string;
  optionsCount: number;
  hasImageUrl: boolean;
  quarantinedAt: string;
  status: "QUARANTINED" | "RESOLVED";
}

interface QuarantineStudioTabProps {
  onShowToast: (msg: string) => void;
}

export function QuarantineStudioTab({ onShowToast }: QuarantineStudioTabProps) {
  const [items, setItems] = useState<QuarantinedItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [filterReason, setFilterReason] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State for Resolving Quarantined Item
  const [resolvingItem, setResolvingItem] = useState<QuarantinedItem | null>(null);
  const [resolveImageUrl, setResolveImageUrl] = useState<string>("");
  const [resolveText, setResolveText] = useState<string>("");
  const [resolveExplanation, setResolveExplanation] = useState<string>("");
  const [submittingResolve, setSubmittingResolve] = useState<boolean>(false);

  // Fetch Quarantined List
  const fetchQuarantinedItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/studio/quarantine");
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        onShowToast("Không thể tải danh sách câu hỏi cách ly.");
      }
    } catch (err: any) {
      console.error("Error fetching quarantine items:", err);
      onShowToast("Lỗi kết nối khi tải danh sách cách ly.");
    } finally {
      setLoading(false);
    }
  }, [onShowToast]);

  useEffect(() => {
    fetchQuarantinedItems();
  }, [fetchQuarantinedItems]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filterReason !== "all" && item.reason !== filterReason) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesId = item.id.toLowerCase().includes(q);
        const matchesText = item.textSnippet.toLowerCase().includes(q);
        const matchesFile = item.examFiles.some((f) => f.toLowerCase().includes(q));
        if (!matchesId && !matchesText && !matchesFile) return false;
      }
      return true;
    });
  }, [items, filterReason, search]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: items.length,
      missing_figure: items.filter((i) => i.reason === "missing_figure").length,
      katex_error: items.filter((i) => i.reason === "katex_error").length,
      pending_review: items.filter((i) => i.reason === "pending_review").length,
    };
  }, [items]);

  // Copy helper
  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Resolve Modal
  const openResolveModal = (item: QuarantinedItem) => {
    setResolvingItem(item);
    setResolveImageUrl("");
    setResolveText(item.textSnippet);
    setResolveExplanation("");
  };

  // Submit Resolve
  const handleResolveSubmit = async () => {
    if (!resolvingItem) return;
    setSubmittingResolve(true);
    try {
      const res = await fetch("/api/admin/studio/quarantine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "unquarantine",
          questionId: resolvingItem.id,
          imageUrl: resolveImageUrl.trim() ? resolveImageUrl.trim() : undefined,
          text: resolveText.trim() !== resolvingItem.textSnippet ? resolveText : undefined,
          explanation: resolveExplanation.trim() ? resolveExplanation : undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onShowToast(`Đã khôi phục câu ${resolvingItem.id} thành công!`);
        setItems((prev) => prev.filter((q) => q.id !== resolvingItem.id));
        setResolvingItem(null);
      } else {
        onShowToast(data.error || "Lỗi khi khôi phục câu hỏi");
      }
    } catch (err: any) {
      console.error("Resolve error:", err);
      onShowToast("Lỗi hệ thống khi khôi phục câu hỏi.");
    } finally {
      setSubmittingResolve(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Introduction */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-5 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500 text-white shadow-2xs">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <h2 className="text-base font-bold text-amber-950">
                Trạm Cách Ly & Kiểm Định Khảo Thí (Quarantine & Health Lab)
              </h2>
            </div>
            <p className="text-xs text-amber-900/80 max-w-3xl leading-relaxed">
              Các câu hỏi bên dưới đã được cách ly tự động khỏi nguồn thi trực tiếp do thiếu file hình ảnh minh họa hoặc cần thẩm định học thuật. Thí sinh làm bài thi sẽ không bị ảnh hưởng tiêu cực và được tự động ghi nhận điểm tuyệt đối.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchQuarantinedItems}
              disabled={loading}
              className="text-xs font-semibold bg-white border-amber-300 text-amber-900 hover:bg-amber-100/50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              <span>Đồng Bộ Danh Mục</span>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Statistic Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-white border border-amber-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Tổng Câu Đang Cách Ly</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1 font-mono">{stats.total}</div>
          <p className="text-[11px] text-slate-400 mt-1">Bảo vệ an toàn cho bài thi</p>
        </div>

        <div className="bg-white border border-rose-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Thiếu File Hình Ảnh</span>
            <ImageIcon className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-600 mt-1 font-mono">{stats.missing_figure}</div>
          <p className="text-[11px] text-slate-400 mt-1">Cần bổ sung file SVG/PNG</p>
        </div>

        <div className="bg-white border border-purple-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Dị Tật Cú Pháp KaTeX</span>
            <FileText className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-purple-600 mt-1 font-mono">{stats.katex_error}</div>
          <p className="text-[11px] text-slate-400 mt-1">Đã được self-healing tại runtime</p>
        </div>

        <div className="bg-white border border-emerald-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Trạng Thái Kho Đề</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-1 font-mono">100%</div>
          <p className="text-[11px] text-slate-400 mt-1">Không sập component render</p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo Question ID, nội dung đề bài, tên file đề..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all"
          />
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilterReason("all")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              filterReason === "all"
                ? "bg-amber-500 text-white font-bold"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả ({stats.total})
          </button>
          <button
            onClick={() => setFilterReason("missing_figure")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              filterReason === "missing_figure"
                ? "bg-rose-600 text-white font-bold"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Thiếu hình ({stats.missing_figure})
          </button>
          <button
            onClick={() => setFilterReason("katex_error")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              filterReason === "katex_error"
                ? "bg-purple-600 text-white font-bold"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Lỗi KaTeX ({stats.katex_error})
          </button>
        </div>
      </div>

      {/* Quarantined Items List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400 flex flex-col items-center gap-2 bg-white rounded-2xl border border-slate-200/80">
          <RefreshCw className="w-6 h-6 animate-spin text-amber-500" />
          <span>Đang tải danh mục cách ly...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200/80 space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="font-bold text-slate-700">Không tìm thấy câu hỏi cách ly nào phù hợp</p>
          <p className="text-slate-400 text-[11px]">Toàn bộ câu hỏi trong bộ lọc này đã được giải quyết hoặc đạt chuẩn</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/90 hover:border-amber-300 rounded-xl p-4 sm:p-5 shadow-2xs transition-all space-y-3"
            >
              {/* Top Row: Badges, ID, Affected Files */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
                    #{idx + 1}
                  </span>

                  {/* Question ID + Copy */}
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                    <span className="font-bold">{item.id}</span>
                    <button
                      onClick={() => handleCopy(item.id)}
                      className="p-0.5 hover:text-slate-900 cursor-pointer"
                      title="Sao chép ID"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  {/* Reason Badge */}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/60">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{item.reasonText}</span>
                  </span>

                  {/* Subject */}
                  <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-50 text-slate-600 border border-slate-200/60">
                    {item.subject}
                  </span>
                </div>

                {/* Right Action: Resolve & Restore */}
                <Button
                  size="sm"
                  onClick={() => openResolveModal(item)}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer shadow-2xs h-8 px-3"
                >
                  <Wand2 className="w-3.5 h-3.5 mr-1.5" />
                  <span>Khắc Phục & Mở Khóa</span>
                </Button>
              </div>

              {/* Question Stem Excerpt */}
              <div className="text-xs text-slate-800 leading-relaxed bg-slate-50/60 p-3 rounded-lg border border-slate-100">
                <MathText text={item.textSnippet} />
              </div>

              {/* Affected Exam Files */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                <span className="font-semibold text-slate-600">Đang xuất hiện trong {item.examFiles.length} file đề:</span>
                {item.examFiles.map((f) => (
                  <span
                    key={f}
                    className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px]"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resolve & Restore Modal */}
      {resolvingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl border border-slate-200 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-md bg-amber-500 text-white">
                  <Wand2 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Khắc Phục & Mở Khóa Câu Hỏi Cách Ly
                  </h3>
                  <p className="text-[11px] font-mono text-slate-500">{resolvingItem.id}</p>
                </div>
              </div>

              <button
                onClick={() => setResolvingItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* Image URL Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Đường dẫn tệp hình ảnh / SVG minh họa (`imageUrl`):
                </label>
                <input
                  type="text"
                  value={resolveImageUrl}
                  onChange={(e) => setResolveImageUrl(e.target.value)}
                  placeholder="Ví dụ: /Images/dinh_luong_04_q20_graph.svg hoặc /Images/dinh_luong_02_q11.png"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Hình ảnh cần tuân thủ quy chuẩn monochrome đen trắng theo chuẩn khảo thí.
                </p>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nội dung câu hỏi (chỉnh sửa công thức nếu cần):
                </label>
                <textarea
                  rows={3}
                  value={resolveText}
                  onChange={(e) => setResolveText(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Optional Explanation */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lời giải chi tiết (tùy chọn):
                </label>
                <textarea
                  rows={2}
                  value={resolveExplanation}
                  onChange={(e) => setResolveExplanation(e.target.value)}
                  placeholder="Bổ sung các bước giải chuẩn sư phạm..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Preview Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span className="text-[11px] font-bold text-slate-600 block">Xem trước hiển thị:</span>
                <div className="text-xs text-slate-800">
                  <MathText text={resolveText} />
                </div>
                {resolveImageUrl && (
                  <div className="mt-2 p-2 bg-white rounded-lg border border-slate-200 inline-block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveImageUrl}
                      alt="Hình minh họa xem trước"
                      className="max-h-40 w-auto object-contain"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setResolvingItem(null)}
                disabled={submittingResolve}
                className="text-xs cursor-pointer"
              >
                Hủy bỏ
              </Button>
              <Button
                size="sm"
                onClick={handleResolveSubmit}
                disabled={submittingResolve}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer shadow-2xs"
              >
                {submittingResolve ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                )}
                <span>Lưu & Mở Khóa Phục Vụ</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
