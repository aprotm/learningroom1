"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  RefreshCw,
  CheckCircle2,
  Copy,
  Check,
  X,
  Wrench,
} from "lucide-react";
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

  const [resolvingItem, setResolvingItem] = useState<QuarantinedItem | null>(null);
  const [resolveImageUrl, setResolveImageUrl] = useState<string>("");
  const [resolveText, setResolveText] = useState<string>("");
  const [resolveExplanation, setResolveExplanation] = useState<string>("");
  const [submittingResolve, setSubmittingResolve] = useState<boolean>(false);

  const fetchQuarantinedItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/studio/quarantine");
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        onShowToast(data.error || "Không thể tải danh sách câu hỏi cách ly.");
      }
    } catch {
      onShowToast("Lỗi kết nối khi tải danh sách cách ly.");
    } finally {
      setLoading(false);
    }
  }, [onShowToast]);

  useEffect(() => {
    fetchQuarantinedItems();
  }, [fetchQuarantinedItems]);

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

  const stats = useMemo(
    () => ({
      total: items.length,
      missing_figure: items.filter((i) => i.reason === "missing_figure").length,
      katex_error: items.filter((i) => i.reason === "katex_error").length,
      pending_review: items.filter((i) => i.reason === "pending_review").length,
    }),
    [items]
  );

  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openResolveModal = (item: QuarantinedItem) => {
    setResolvingItem(item);
    setResolveImageUrl("");
    setResolveText(item.textSnippet);
    setResolveExplanation("");
  };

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
        onShowToast(`Đã khôi phục câu ${resolvingItem.id}.`);
        setItems((prev) => prev.filter((q) => q.id !== resolvingItem.id));
        setResolvingItem(null);
      } else {
        onShowToast(data.error || "Không thể khôi phục câu hỏi.");
      }
    } catch {
      onShowToast("Lỗi hệ thống khi khôi phục câu hỏi.");
    } finally {
      setSubmittingResolve(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-[#FBF2EE] border border-[#F0D5C8] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm sm:text-base font-semibold text-[#9A4326]">
            Trạm cách ly và kiểm định khảo thí
          </h2>
          <p className="text-xs text-[#57534E] max-w-3xl leading-relaxed">
            Các câu hỏi thiếu hình vẽ hoặc cần rà soát cú pháp KaTeX được tách riêng khỏi đề thi trực tiếp cho tới khi được xử lý.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchQuarantinedItems}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-white border border-[#E6E2D8] text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] cursor-pointer disabled:opacity-50 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
          <span>Đồng bộ danh mục</span>
        </button>
      </div>

      {/* 4-Column Hairline KPI Strip */}
      <div className="bg-white border border-[#E6E2D8] rounded-xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E6E2D8]">
        <div className="p-4">
          <div className="text-xs font-medium text-[#57534E]">Đang cách ly</div>
          <div className="font-mono text-2xl font-semibold text-[#9A4326] tabular-nums mt-1">
            {stats.total}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-[#57534E]">Thiếu hình ảnh</div>
          <div className="font-mono text-2xl font-semibold text-[#B4342E] tabular-nums mt-1">
            {stats.missing_figure}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-[#57534E]">Lỗi KaTeX</div>
          <div className="font-mono text-2xl font-semibold text-[#141413] tabular-nums mt-1">
            {stats.katex_error}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-[#57534E]">Chờ rà soát</div>
          <div className="font-mono text-2xl font-semibold text-[#047857] tabular-nums mt-1">
            {stats.pending_review}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#E6E2D8] rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm mã câu hỏi, nội dung, tệp đề..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              ["all", `Tất cả (${stats.total})`],
              ["missing_figure", `Thiếu hình (${stats.missing_figure})`],
              ["katex_error", `Lỗi KaTeX (${stats.katex_error})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterReason(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filterReason === key
                  ? "bg-[#141413] text-white"
                  : "bg-[#F2EFE9] text-[#57534E] hover:text-[#141413]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="py-16 text-center text-xs text-[#57534E] bg-white rounded-xl border border-[#E6E2D8]">
          Đang tải danh mục cách ly...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-16 text-center text-xs text-[#57534E] bg-white rounded-xl border border-[#E6E2D8] space-y-2">
          <CheckCircle2 className="w-7 h-7 text-[#047857] mx-auto" aria-hidden="true" />
          <p className="font-semibold text-[#141413]">
            Không có câu hỏi cách ly nào khớp với bộ lọc.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white border border-[#E6E2D8] rounded-xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E6E2D8]">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-[#78716C]">#{idx + 1}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F2EFE9] text-[#141413] font-mono font-semibold">
                    {item.id}
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id)}
                      aria-label={`Sao chép mã ${item.id}`}
                      className="p-0.5 text-[#57534E] hover:text-[#141413] cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3 h-3 text-[#047857]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3 h-3" aria-hidden="true" />
                      )}
                    </button>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#FEF2F2] text-[#B4342E] border border-[#FECACA] font-medium">
                    {item.reasonText}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#FAF9F5] text-[#57534E] border border-[#E6E2D8]">
                    {item.subject}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openResolveModal(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Khắc phục và mở khóa</span>
                </button>
              </div>

              <div className="text-xs text-[#141413] leading-relaxed bg-[#FAF9F5] p-3 rounded-lg border border-[#E6E2D8]">
                <MathText text={item.textSnippet} />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E]">
                <span className="font-medium">
                  Tệp đề ảnh hưởng ({item.examFiles.length}):
                </span>
                {item.examFiles.map((f) => (
                  <span
                    key={f}
                    className="px-1.5 py-0.5 rounded bg-[#F2EFE9] text-[#57534E] font-mono text-xs"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resolve Modal */}
      {resolvingItem && (
        <div
          className="fixed inset-0 z-50 bg-[#141413]/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setResolvingItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Khắc phục câu hỏi cách ly"
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-[0_20px_50px_-20px_rgba(20,20,19,0.28)] border border-[#E6E2D8] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D8]">
              <div>
                <h3 className="text-sm font-semibold text-[#141413]">
                  Khắc phục và mở khóa câu hỏi
                </h3>
                <p className="text-xs font-mono text-[#57534E]">{resolvingItem.id}</p>
              </div>
              <button
                type="button"
                aria-label="Đóng hộp thoại"
                onClick={() => setResolvingItem(null)}
                className="p-1.5 rounded-lg text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#141413] mb-1">
                  Đường dẫn hình ảnh minh họa
                </label>
                <input
                  type="text"
                  value={resolveImageUrl}
                  onChange={(e) => setResolveImageUrl(e.target.value)}
                  placeholder="/Images/dinh_luong_04_q20.svg"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                />
                <p className="text-xs text-[#57534E] mt-1">
                  Chỉ chấp nhận đường dẫn /Images/... hoặc URL https:// công khai đuôi ảnh hợp lệ.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141413] mb-1">
                  Nội dung câu hỏi
                </label>
                <textarea
                  rows={3}
                  value={resolveText}
                  onChange={(e) => setResolveText(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#141413] mb-1">
                  Lời giải chi tiết (tùy chọn)
                </label>
                <textarea
                  rows={2}
                  value={resolveExplanation}
                  onChange={(e) => setResolveExplanation(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E6E2D8]">
              <button
                type="button"
                onClick={() => setResolvingItem(null)}
                disabled={submittingResolve}
                className="px-3.5 py-2 rounded-lg border border-[#E6E2D8] text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleResolveSubmit}
                disabled={submittingResolve}
                className="px-4 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {submittingResolve ? "Đang lưu..." : "Lưu và mở khóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
