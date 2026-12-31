"use client";

import React, { useMemo, useState } from "react";
import {
  Upload,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Copy,
  FileText,
  Image as ImageIcon,
  Search,
  X,
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import type { StudioBatchItem } from "@/lib/studioService";

export interface ParsedAiItem {
  id: string;
  answer: string;
  solution: string;
  hasMethod: boolean;
  hasDetail: boolean;
  hasConclusion: boolean;
  hasMath: boolean;
}

interface StudioAiStationTabProps {
  aiJsonInput: string;
  setAiJsonInput: (value: string) => void;
  aiValidationMsg: { valid: boolean; text: string; count?: number } | null;
  parsedAiItems: ParsedAiItem[];
  aiImporting: boolean;
  onSubmitAiJson: () => void;
  textBatches: StudioBatchItem[];
  imageBatches: StudioBatchItem[];
  loadingBatches: boolean;
  copiedMemory: Record<string, string>;
  onCopyPrompt: (text: string, label: string, key: string) => void;
}

const MAX_BYTES = 2 * 1024 * 1024;

export function StudioAiStationTab({
  aiJsonInput,
  setAiJsonInput,
  aiValidationMsg,
  parsedAiItems,
  aiImporting,
  onSubmitAiJson,
  textBatches,
  imageBatches,
  loadingBatches,
  copiedMemory,
  onCopyPrompt,
}: StudioAiStationTabProps) {
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewSearch, setPreviewSearch] = useState("");
  const [previewFilter, setPreviewFilter] = useState<
    "all" | "has_ans" | "missing_ans" | "pedagogical"
  >("all");

  const payloadBytes = useMemo(
    () => new TextEncoder().encode(aiJsonInput).length,
    [aiJsonInput]
  );

  const filteredPreviewItems = useMemo(() => {
    let items = parsedAiItems;
    if (previewSearch.trim()) {
      const q = previewSearch.trim().toLowerCase();
      items = items.filter(
        (it) => it.id.toLowerCase().includes(q) || it.solution.toLowerCase().includes(q)
      );
    }
    if (previewFilter === "has_ans") {
      items = items.filter((it) => it.answer.length > 0);
    } else if (previewFilter === "missing_ans") {
      items = items.filter((it) => it.answer.length === 0);
    } else if (previewFilter === "pedagogical") {
      items = items.filter((it) => it.hasMethod && it.hasDetail && it.hasConclusion);
    }
    return items;
  }, [parsedAiItems, previewSearch, previewFilter]);

  return (
    <div className="space-y-6">
      {/* Import Dock */}
      <div className="bg-white border border-[#E6E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6E2D8]">
          <div>
            <h2 className="text-sm font-semibold text-[#141413]">
              Trạm thu nhận kết quả AI
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              Dán mảng JSON lời giải để kiểm tra cú pháp KaTeX và nạp vào ngân hàng.
            </p>
          </div>
          <span
            className={`font-mono text-xs tabular-nums ${
              payloadBytes > MAX_BYTES ? "text-[#B4342E] font-semibold" : "text-[#57534E]"
            }`}
          >
            {(payloadBytes / 1024).toFixed(1)} KB / 2048 KB
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="md:col-span-2 space-y-2">
            <textarea
              rows={7}
              value={aiJsonInput}
              onChange={(e) => setAiJsonInput(e.target.value)}
              placeholder='Dán mảng JSON vào đây (ví dụ: [{"id": "BEMPK0001", "answer": "A", "solution": "..."}])'
              className="w-full p-3 rounded-xl text-xs bg-[#FAF9F5] border border-[#E6E2D8] font-mono text-[#141413] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
            />

            {aiValidationMsg && (
              <div
                className={`p-2.5 rounded-lg text-xs font-medium flex items-center gap-2 border ${
                  aiValidationMsg.valid
                    ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                    : "bg-[#FEF2F2] text-[#B4342E] border-[#FECACA]"
                }`}
              >
                {aiValidationMsg.valid ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{aiValidationMsg.text}</span>
              </div>
            )}
          </div>

          <div className="bg-[#FAF9F5] border border-[#E6E2D8] rounded-xl p-4 space-y-3 text-xs text-[#57534E]">
            <div className="font-semibold text-[#141413]">Cơ chế kiểm định</div>
            <ul className="space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Giới hạn tối đa 2 MB và 250 câu hỏi mỗi lượt nạp.</li>
              <li>Tự bọc công thức toán và chuẩn hóa dấu xuống dòng.</li>
              <li>Câu có cờ cách ly sẽ được giữ nguyên trạng thái cách ly.</li>
            </ul>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={!aiValidationMsg?.valid || parsedAiItems.length === 0 || payloadBytes > MAX_BYTES}
                onClick={() => setIsPreviewModalOpen(true)}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>Xem trước ({parsedAiItems.length} câu)</span>
              </button>

              <button
                type="button"
                disabled={aiImporting || !aiValidationMsg?.valid || payloadBytes > MAX_BYTES}
                onClick={onSubmitAiJson}
                className="w-full min-h-[38px] px-3 py-2 rounded-lg bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                <span>{aiImporting ? "Đang nạp..." : "Nạp trực tiếp"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Batch Queues */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <div className="bg-white border border-[#E6E2D8] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D8]">
            <span className="flex items-center gap-2 text-sm font-semibold text-[#141413]">
              <FileText className="w-4 h-4 text-[#047857]" aria-hidden="true" />
              <span>Lô thuần chữ ({textBatches.length})</span>
            </span>
            <span className="text-xs text-[#57534E]">Sao chép prompt giải nhanh</span>
          </div>

          {loadingBatches ? (
            <div className="p-8 text-center text-xs text-[#57534E]">Đang tải lô...</div>
          ) : textBatches.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#047857] font-medium bg-[#ECFDF5] rounded-lg border border-[#A7F3D0]">
              Không còn lô thuần chữ nào cần giải.
            </div>
          ) : (
            <div className="space-y-3">
              {textBatches.map((b) => {
                const memKey = `${b.first_id}_${b.last_id}`;
                const copiedLabel = copiedMemory[memKey];
                return (
                  <div
                    key={b.idx}
                    className={`p-3.5 rounded-xl border space-y-2.5 ${
                      b.isDone
                        ? "bg-[#ECFDF5]/40 border-[#A7F3D0]"
                        : b.isPartial
                        ? "bg-[#FBF2EE]/60 border-[#F0D5C8]"
                        : "bg-[#FAF9F5] border-[#E6E2D8]"
                    }`}
                  >
                    <div className="flex items-center flex-wrap gap-2 text-xs">
                      <span className="font-mono font-semibold px-2 py-0.5 rounded bg-white border border-[#E6E2D8] text-[#141413]">
                        #{b.idx + 1}
                      </span>
                      <span className="font-mono font-semibold text-[#141413]">
                        {b.first_id} - {b.last_id}
                      </span>
                      <span className="text-[#57534E]">({b.count} câu)</span>
                      {b.isDone ? (
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                          Xong {b.solved}/{b.total}
                        </span>
                      ) : b.isPartial ? (
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#FBF2EE] text-[#9A4326] border border-[#F0D5C8]">
                          Đang nạp {b.solved}/{b.total}
                        </span>
                      ) : null}
                      {copiedLabel && (
                        <span className="text-xs text-[#047857]">
                          Đã copy: {copiedLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onCopyPrompt(b.prompt_full, `Trọn lô ${b.count} câu`, memKey)
                        }
                        className="flex-1 min-h-[34px] px-2.5 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Trọn lô</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onCopyPrompt(b.prompt_half1, "Nửa đầu", memKey)}
                        className="min-h-[34px] px-2.5 rounded-lg bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] text-xs font-medium cursor-pointer"
                      >
                        Nửa đầu
                      </button>
                      <button
                        type="button"
                        onClick={() => onCopyPrompt(b.prompt_half2, "Nửa sau", memKey)}
                        className="min-h-[34px] px-2.5 rounded-lg bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] text-xs font-medium cursor-pointer"
                      >
                        Nửa sau
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E6E2D8] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D8]">
            <span className="flex items-center gap-2 text-sm font-semibold text-[#141413]">
              <ImageIcon className="w-4 h-4 text-[#9A4326]" aria-hidden="true" />
              <span>Lô có hình ({imageBatches.length})</span>
            </span>
            <span className="text-xs text-[#57534E]">25 câu mỗi lô</span>
          </div>

          {loadingBatches ? (
            <div className="p-8 text-center text-xs text-[#57534E]">Đang tải lô...</div>
          ) : imageBatches.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#047857] font-medium bg-[#ECFDF5] rounded-lg border border-[#A7F3D0]">
              Không còn lô hình vẽ nào cần giải.
            </div>
          ) : (
            <div className="space-y-3">
              {imageBatches.map((b) => {
                const memKey = `img_${b.first_id}_${b.last_id}`;
                return (
                  <div
                    key={b.idx}
                    className={`p-3.5 rounded-xl border space-y-2.5 ${
                      b.isDone
                        ? "bg-[#ECFDF5]/40 border-[#A7F3D0]"
                        : "bg-[#FAF9F5] border-[#E6E2D8]"
                    }`}
                  >
                    <div className="flex items-center flex-wrap gap-2 text-xs">
                      <span className="font-mono font-semibold px-2 py-0.5 rounded bg-[#FBF2EE] text-[#9A4326] border border-[#F0D5C8]">
                        Hình #{b.idx + 1}
                      </span>
                      <span className="font-mono font-semibold text-[#141413]">
                        {b.first_id} - {b.last_id}
                      </span>
                      <span className="text-[#57534E]">({b.count} câu)</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onCopyPrompt(
                          b.prompt_full,
                          `Lô hình ${b.first_id} - ${b.last_id}`,
                          memKey
                        )
                      }
                      className="w-full min-h-[34px] px-3 rounded-lg bg-[#9A4326] hover:bg-[#7F351D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Sao chép prompt lô hình ({b.count} câu)</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {isPreviewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141413]/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Thẩm định lô kết quả AI"
            className="bg-white rounded-2xl border border-[#E6E2D8] shadow-[0_20px_50px_-20px_rgba(20,20,19,0.28)] max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E6E2D8] bg-[#FAF9F5] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-[#141413]">
                  Thẩm định lô kết quả AI ({parsedAiItems.length} câu)
                </h2>
                <p className="text-xs text-[#57534E]">
                  Kiểm tra hiển thị KaTeX và đáp án trước khi ghi vào hệ thống.
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng xem trước"
                onClick={() => setIsPreviewModalOpen(false)}
                className="p-2 rounded-lg text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[#E6E2D8] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ["all", `Tất cả (${parsedAiItems.length})`],
                    [
                      "has_ans",
                      `Có đáp án (${parsedAiItems.filter((x) => x.answer).length})`,
                    ],
                    [
                      "pedagogical",
                      `Đủ 3 phần (${parsedAiItems.filter((x) => x.hasMethod && x.hasDetail && x.hasConclusion).length})`,
                    ],
                    [
                      "missing_ans",
                      `Thiếu đáp án (${parsedAiItems.filter((x) => !x.answer).length})`,
                    ],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPreviewFilter(key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      previewFilter === key
                        ? "bg-[#141413] text-white"
                        : "bg-[#F2EFE9] text-[#57534E] hover:text-[#141413]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-60">
                <Search
                  className="w-3.5 h-3.5 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Lọc mã câu..."
                  value={previewSearch}
                  onChange={(e) => setPreviewSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAF9F5]">
              {filteredPreviewItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E6E2D8] rounded-xl p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6E2D8]">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-[#78716C]">#{idx + 1}</span>
                      <span className="font-mono font-semibold px-2 py-0.5 rounded bg-[#F2EFE9] text-[#141413]">
                        {item.id}
                      </span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded border ${
                          item.answer
                            ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                            : "bg-[#FBF2EE] text-[#9A4326] border-[#F0D5C8]"
                        }`}
                      >
                        Đáp án: {item.answer || "Chưa có"}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-[#141413] leading-relaxed max-h-56 overflow-y-auto">
                    {item.solution ? (
                      <MathText text={item.solution} />
                    ) : (
                      <span className="text-[#78716C] italic">Không có nội dung lời giải.</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-3.5 border-t border-[#E6E2D8] bg-white flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#57534E]">
                Đang duyệt {filteredPreviewItems.length} / {parsedAiItems.length} câu.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-[#E6E2D8] text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  disabled={aiImporting || parsedAiItems.length === 0}
                  onClick={() => {
                    setIsPreviewModalOpen(false);
                    onSubmitAiJson();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                >
                  {aiImporting ? "Đang nạp..." : `Xác nhận nạp ${parsedAiItems.length} câu`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
