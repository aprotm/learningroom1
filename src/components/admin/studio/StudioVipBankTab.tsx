"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldOff,
  Tag,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import type { BankQuestion, BankStats } from "@/types/questionBank";
import { DEFAULT_VIP_BANK_SETTINGS, type VipBankSettings } from "@/lib/vipBankPolicy";
import { preprocessLatex } from "@/lib/latexHelper";
import { shouldShowStandaloneImage, resolveOptionGridMode } from "@/lib/questionLayoutHelper";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";
import { VipBadge3D, VipBankControlBanner } from "@/components/admin/VipBadge3D";

function VipSafeImg({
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
      <span className="block py-2 px-3 rounded-lg bg-[#FAF9F5] border border-[#E6E2D8] text-xs text-[#57534E]">
        Không thể tải hình ảnh
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={() => setErrorSrc(src)} className={className} />
  );
}

const vipMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-2 w-full max-w-md">
        <VipSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa"}
          className="max-h-56 max-w-full w-auto h-auto object-contain rounded"
        />
      </span>
    );
  },
};

const vipOptionMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-1.5 w-full max-w-xs">
        <VipSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa phương án"}
          className="max-h-36 max-w-full w-auto h-auto object-contain rounded"
        />
      </span>
    );
  },
};

function isVipOptionCorrect(opt: { id: string }, q: BankQuestion, idx: number): boolean {
  const cId = (q.correctAnswerId || "").trim();
  if (!cId) return false;
  if (opt.id === cId || opt.id.toLowerCase() === cId.toLowerCase()) return true;
  const letter = String.fromCharCode(65 + idx);
  const cMatch = cId.match(/([a-dA-D])$/);
  return Boolean(cMatch && cMatch[1].toUpperCase() === letter);
}

interface StudioVipBankTabProps {
  onShowToast: (msg: string) => void;
  onVipCountLoaded?: (count: number, allowInNormalExams: boolean) => void;
}

export function StudioVipBankTab({
  onShowToast,
  onVipCountLoaded,
}: StudioVipBankTabProps) {
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [stats, setStats] = useState<BankStats | null>(null);
  const [vipSettings, setVipSettings] = useState<VipBankSettings>(DEFAULT_VIP_BANK_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [savingSetting, setSavingSetting] = useState(false);
  const [demotingId, setDemotingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const limit = 15;

  const fetchVipBank = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        pool: "vip",
        limit: String(limit),
        offset: String((page - 1) * limit),
      });
      if (submittedSearch.trim()) {
        params.set("search", submittedSearch.trim());
      }
      const res = await fetch(`/api/questions?${params.toString()}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.questions)) {
        setQuestions(data.questions);
        setTotal(data.total || 0);
        setStats(data.stats || null);
        if (data.vipSettings) {
          setVipSettings(data.vipSettings);
          onVipCountLoaded?.(data.stats?.vipCount ?? data.total ?? 0, Boolean(data.vipSettings.allowVipInNormalExams));
        } else {
          onVipCountLoaded?.(data.stats?.vipCount ?? data.total ?? 0, false);
        }
      }
    } catch (err) {
      console.error("Failed to fetch VIP bank:", err);
    } finally {
      setLoading(false);
    }
  }, [page, submittedSearch, onVipCountLoaded]);

  useEffect(() => {
    fetchVipBank();
  }, [fetchVipBank]);

  const handleToggleAllowNormal = async (nextVal: boolean) => {
    try {
      setSavingSetting(true);
      const res = await fetch("/api/admin/vip-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowVipInNormalExams: nextVal }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.settings) {
        setVipSettings(data.settings);
        onVipCountLoaded?.(stats?.vipCount ?? total, Boolean(data.settings.allowVipInNormalExams));
        onShowToast(data.message || "Đã cập nhật quyền phân phối Kho Đề VIP.");
      } else {
        onShowToast(data.error || "Không thể lưu cấu hình Kho Đề VIP.");
      }
    } catch {
      onShowToast("Lỗi kết nối khi lưu cấu hình Kho Đề VIP.");
    } finally {
      setSavingSetting(false);
    }
  };

  const handleRemoveFromVip = async (q: BankQuestion) => {
    try {
      setDemotingId(q.id);
      const res = await fetch(`/api/questions/${q.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVip: false, tier: "STANDARD", vipBadge: "" }),
      });
      if (!res.ok) {
        onShowToast(`Không thể gỡ nhãn VIP cho câu ${q.id}.`);
        return;
      }
      onShowToast(`Đã chuyển câu ${q.id} từ Kho Đề VIP về Kho Đề Tổng.`);
      fetchVipBank();
    } catch {
      onShowToast("Lỗi kết nối khi gỡ nhãn VIP.");
    } finally {
      setDemotingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-5">
      <VipBankControlBanner
        vipCount={stats?.vipCount ?? total}
        standardCount={stats?.standardCount ?? 0}
        settings={vipSettings}
        saving={savingSetting}
        onToggleAllowInNormalExams={handleToggleAllowNormal}
      />

      {/* Search & Quick Open Full Bank */}
      <div className="bg-white border border-[#E6E2D8] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSubmittedSearch(search);
          }}
          className="relative flex-1 max-w-md"
        >
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm câu hỏi VIP theo mã BVIPK, nội dung, chuyên đề..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E6E2D8] bg-[#FAF9F5] text-xs font-medium text-[#141413] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
          />
        </form>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold text-[#57534E]">
            Hiển thị <strong className="text-[#141413]">{questions.length}</strong> /{" "}
            <strong className="text-[#854D0E]">{total}</strong> câu VIP
          </span>
          <Link
            href="/admin/questions?pool=vip"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1C1917] hover:bg-[#292524] text-[#FEF3C7] text-xs font-bold border border-[#D4AF37]/60 transition-colors"
          >
            <span>Mở toàn trang Kho VIP</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* VIP Cards List */}
      {loading ? (
        <div className="bg-white border border-[#E6E2D8] rounded-xl py-16 text-center text-xs font-semibold text-[#57534E] flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#B4860B]" aria-hidden="true" />
          <span>Đang tải danh sách câu hỏi Kho Đề VIP...</span>
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-white border border-[#E6E2D8] rounded-xl py-14 text-center space-y-2">
          <p className="text-sm font-bold text-[#141413]">Không có câu hỏi VIP nào khớp bộ lọc</p>
          <p className="text-xs text-[#57534E]">
            Bạn có thể gắn nhãn VIP cho bất kỳ câu hỏi nào từ tab Kho Đề Tổng trong Ngân hàng câu hỏi.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {questions.map((q) => {
            const expanded = Boolean(expandedMap[q.id]);
            return (
              <article
                key={q.id}
                className="hsa-card-vip bg-white rounded-2xl p-5 border border-[#D4AF37]/50 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap pb-2.5 border-b border-[#F2EFE9]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <VipBadge3D size="sm" />
                    <span className="text-xs font-mono font-bold text-[#57534E]">{q.id}</span>
                    {q.topic && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FAF9F5] border border-[#E6E2D8] text-xs font-semibold text-[#57534E]">
                        <Tag className="w-3 h-3 text-[#B4860B]" aria-hidden="true" />
                        <span>{q.topic}</span>
                      </span>
                    )}
                    {q.imageUrl && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
                        <ImageIcon className="w-3 h-3" aria-hidden="true" />
                        <span>Có hình</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={demotingId === q.id}
                      onClick={() => handleRemoveFromVip(q)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E6E2D8] bg-white hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#B4342E] text-xs font-bold text-[#57534E] transition-colors cursor-pointer disabled:opacity-50"
                      title="Gỡ nhãn VIP và chuyển câu hỏi này về Kho Đề Tổng"
                    >
                      <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{demotingId === q.id ? "Đang chuyển..." : "Gỡ khỏi VIP"}</span>
                    </button>
                  </div>
                </div>

                <div className="prose prose-slate max-w-none text-sm text-[#141413] leading-relaxed [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full">
                  <ReactMarkdown
                    components={vipMarkdownComponents}
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(q.text)}
                  </ReactMarkdown>
                </div>

                {shouldShowStandaloneImage(q.text, q.imageUrl) &&
                  q.imageUrl &&
                  isRenderableImageSrc(q.imageUrl) && (
                    <div className="p-2 bg-white border border-[#E6E2D8] rounded-xl block w-full max-w-md">
                      <VipSafeImg
                        src={normalizeImageSrc(q.imageUrl)}
                        alt={`Hình minh họa ${q.id}`}
                        className="max-h-56 max-w-full w-auto h-auto object-contain rounded"
                      />
                    </div>
                  )}

                {q.options && q.options.length > 0 && (
                  <div
                    className={`grid grid-cols-1 gap-2.5 pt-1 ${
                      resolveOptionGridMode(q.options) === "two-col" ? "sm:grid-cols-2" : ""
                    }`}
                  >
                    {q.options.map((opt, oIdx) => {
                      const letter = String.fromCharCode(65 + oIdx);
                      const isCorrect = isVipOptionCorrect(opt, q, oIdx);
                      return (
                        <div
                          key={opt.id || oIdx}
                          className={`p-2.5 rounded-xl border flex items-start gap-2.5 text-xs sm:text-sm ${
                            isCorrect
                              ? "border-emerald-500 bg-emerald-50/80 text-emerald-950 font-semibold"
                              : "border-[#E6E2D8] bg-[#FAF9F5]/60 text-[#141413]"
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                              isCorrect
                                ? "bg-emerald-600 text-white"
                                : "bg-white border border-[#E6E2D8] text-[#57534E]"
                            }`}
                          >
                            {letter}
                          </span>
                          <div className="flex-1 min-w-0 leading-snug [&_p]:my-0">
                            {opt.text && (
                              <ReactMarkdown
                                components={vipOptionMarkdownComponents}
                                remarkPlugins={[remarkGfm, remarkMath]}
                                rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                              >
                                {preprocessLatex(opt.text.trim().replace(/^(\d+(?:[.,]\d+)?)\.$/, "$1"))}
                              </ReactMarkdown>
                            )}
                            {shouldShowStandaloneImage(opt.text, opt.imageUrl) &&
                              opt.imageUrl &&
                              isRenderableImageSrc(opt.imageUrl) && (
                                <div className="mt-1.5 p-1 bg-white border border-[#E6E2D8] rounded-lg block w-full max-w-xs">
                                  <VipSafeImg
                                    src={normalizeImageSrc(opt.imageUrl)}
                                    alt={`Đáp án ${letter}`}
                                    className="max-h-36 max-w-full w-auto h-auto object-contain rounded"
                                  />
                                </div>
                              )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {(q.explanation || (q.keyImageUrl && isRenderableImageSrc(q.keyImageUrl))) && (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMap((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] hover:underline cursor-pointer"
                    >
                      {expanded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{expanded ? "Thu gọn lời giải" : "Xem lời giải KaTeX"}</span>
                    </button>
                    {expanded && (
                      <div className="mt-2 p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E6E2D8] text-sm text-[#141413] leading-relaxed space-y-2 [&_.katex-display]:overflow-x-auto">
                        {q.explanation && (
                          <ReactMarkdown
                            components={vipMarkdownComponents}
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                          >
                            {preprocessLatex(q.explanation)}
                          </ReactMarkdown>
                        )}
                        {shouldShowStandaloneImage(q.explanation, q.keyImageUrl) &&
                          q.keyImageUrl &&
                          isRenderableImageSrc(q.keyImageUrl) && (
                            <div className="p-2 bg-white border border-[#E6E2D8] rounded-xl block w-full max-w-md">
                              <VipSafeImg
                                src={normalizeImageSrc(q.keyImageUrl)}
                                alt={`Ảnh lời giải ${q.id}`}
                                className="max-h-56 max-w-full w-auto h-auto object-contain rounded"
                              />
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white border border-[#E6E2D8] rounded-xl px-4 py-3 text-xs font-semibold text-[#57534E]">
          <span>
            Trang <strong className="text-[#141413]">{page}</strong> / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E6E2D8] hover:bg-[#FAF9F5] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Trước
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E6E2D8] hover:bg-[#FAF9F5] disabled:opacity-40 cursor-pointer"
            >
              Sau <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
