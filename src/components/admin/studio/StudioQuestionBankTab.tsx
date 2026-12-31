"use client";

import React from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  Flag,
  Copy,
  Check,
  Edit3,
  Filter,
  BookOpen,
  Image as ImageIcon,
  Maximize2,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import type { StudioQuestion, StudioSummary } from "@/lib/studioService";

export function getOptionDisplay(
  opt: unknown,
  optIdx: number
): { label: string; text: string } {
  if (!opt) return { label: String.fromCharCode(65 + optIdx), text: "" };
  if (typeof opt === "string") {
    const trimmed = opt.trim();
    const match = trimmed.match(/^([A-D])[.:)]\s*([\s\S]*)$/i);
    if (match) {
      return { label: match[1].toUpperCase(), text: match[2] };
    }
    return { label: String.fromCharCode(65 + optIdx), text: trimmed };
  }
  if (typeof opt === "object") {
    const record = opt as Record<string, unknown>;
    const rawLabel = String(record.label || record.key || String.fromCharCode(65 + optIdx));
    const label = rawLabel.replace(/[.:)]/g, "").trim().toUpperCase();
    const text = String(record.text || record.content || record.value || "");
    return { label, text };
  }
  return { label: String.fromCharCode(65 + optIdx), text: String(opt) };
}

export interface StudioEditFormState {
  question: string;
  options: string[];
  answer: string;
  solution: string;
  passage: string;
  group_id: string;
  group_range: string;
  is_flagged: boolean;
}

interface StudioQuestionBankTabProps {
  loading: boolean;
  questions: StudioQuestion[];
  summary: StudioSummary | null;
  totalQuestions: number;
  totalPages: number;
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  activeSubject: string;
  activeStatus: string;
  setActiveStatus: (value: string) => void;
  activeCategory: string;
  setActiveCategory: (value: string) => void;
  activeSubcategory: string;
  setActiveSubcategory: (value: string) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  editingId: string | null;
  setEditingId: (id: string | null) => void;
  editForm: StudioEditFormState;
  setEditForm: React.Dispatch<React.SetStateAction<StudioEditFormState>>;
  savingEdit: boolean;
  onOpenEdit: (q: StudioQuestion) => void;
  onSaveEdit: (id: string) => void;
  onToggleFlag: (q: StudioQuestion) => void;
  onCopyPrompt: (text: string, label: string, key: string) => void;
  onOpenLightbox: (src: string) => void;
}

export function StudioQuestionBankTab({
  loading,
  questions,
  summary,
  totalQuestions,
  totalPages,
  page,
  setPage,
  activeSubject,
  activeStatus,
  setActiveStatus,
  activeCategory,
  setActiveCategory,
  activeSubcategory,
  setActiveSubcategory,
  searchQuery,
  setSearchQuery,
  editingId,
  setEditingId,
  editForm,
  setEditForm,
  savingEdit,
  onOpenEdit,
  onSaveEdit,
  onToggleFlag,
  onCopyPrompt,
  onOpenLightbox,
}: StudioQuestionBankTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
      {/* Left Filter Rail */}
      <div className="bg-white border border-[#E6E2D8] rounded-xl p-4 space-y-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E2D8]">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#141413]">
            <Filter className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
            <span>Bộ lọc chuyên đề</span>
          </span>
          {(activeCategory || activeSubcategory || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory("");
                setActiveSubcategory("");
                setSearchQuery("");
                setPage(1);
              }}
              className="text-xs font-medium text-[#047857] hover:underline cursor-pointer"
            >
              Xóa lọc
            </button>
          )}
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder="Tìm mã câu hỏi, từ khóa..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-full pl-8 pr-3 py-2 rounded-lg text-xs bg-[#FAF9F5] border border-[#E6E2D8] text-[#141413] placeholder:text-[#78716C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus:bg-white transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="studio-status-filter"
            className="text-xs font-semibold text-[#57534E] block"
          >
            Trạng thái câu
          </label>
          <select
            id="studio-status-filter"
            value={activeStatus}
            onChange={(e) => {
              setActiveStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-2.5 py-2 rounded-lg text-xs bg-[#FAF9F5] border border-[#E6E2D8] text-[#141413] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="Ready_For_Web">Đã hoàn chỉnh</option>
            <option value="needs_text">Cần giải chữ</option>
            <option value="needs_img">Cần giải hình</option>
            <option value="Flagged_Review">Đang cách ly</option>
          </select>
        </div>

        {summary && (
          <div className="space-y-2 pt-2 border-t border-[#E6E2D8] max-h-[52vh] overflow-y-auto">
            <div className="text-xs font-semibold text-[#57534E]">
              Danh mục chuyên đề
            </div>
            {Object.entries(summary.categories).map(([subjKey, cats]) => {
              if (activeSubject !== "all" && activeSubject !== subjKey) return null;
              const isDT = subjKey === "Tu_Duy_Dinh_Tinh";
              return (
                <div key={subjKey} className="space-y-1 pb-2">
                  <div className="text-xs font-semibold text-[#78716C] px-1">
                    {isDT ? "Ngôn ngữ và Định tính" : "Toán học và Định lượng"}
                  </div>
                  {Object.entries(cats).map(([catKey, catData]) => {
                    const isCatActive = activeCategory === catKey;
                    return (
                      <div key={catKey} className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isCatActive) {
                              setActiveCategory("");
                              setActiveSubcategory("");
                            } else {
                              setActiveCategory(catKey);
                              setActiveSubcategory("");
                            }
                            setPage(1);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isCatActive
                              ? "bg-[#ECFDF5] text-[#047857] font-semibold"
                              : "text-[#141413] hover:bg-[#F2EFE9]"
                          }`}
                        >
                          <span className="truncate">{catData.name || catKey}</span>
                          <span className="font-mono text-xs text-[#57534E] tabular-nums shrink-0">
                            {catData.ready}/{catData.total}
                          </span>
                        </button>

                        {isCatActive && catData.subcategories && (
                          <div className="pl-3 space-y-0.5">
                            {Object.entries(catData.subcategories).map(
                              ([subKey, subData]) => (
                                <button
                                  key={subKey}
                                  type="button"
                                  onClick={() => {
                                    setActiveSubcategory(
                                      activeSubcategory === subKey ? "" : subKey
                                    );
                                    setPage(1);
                                  }}
                                  className={`w-full text-left px-2 py-1 rounded-md text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                    activeSubcategory === subKey
                                      ? "bg-[#F2EFE9] text-[#141413] font-semibold"
                                      : "text-[#57534E] hover:bg-[#FAF9F5] hover:text-[#141413]"
                                  }`}
                                >
                                  <span className="truncate">
                                    {subData.title || subKey}
                                  </span>
                                  <span className="font-mono text-xs text-[#78716C] tabular-nums shrink-0">
                                    {subData.total}
                                  </span>
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Question Stream */}
      <div className="lg:col-span-3 space-y-4">
        <div className="bg-white border border-[#E6E2D8] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-[#57534E]">
            {loading ? (
              <span>Đang tải câu hỏi...</span>
            ) : (
              <span>
                Hiển thị{" "}
                <strong className="font-mono text-[#141413] tabular-nums">
                  {questions.length}
                </strong>{" "}
                /{" "}
                <span className="font-mono tabular-nums">
                  {totalQuestions.toLocaleString("vi-VN")}
                </span>{" "}
                câu hỏi
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1.5 rounded-lg border border-[#E6E2D8] bg-white text-[#141413] font-medium disabled:opacity-40 disabled:pointer-events-none hover:bg-[#F2EFE9] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Trước</span>
            </button>
            <span className="font-mono text-[#57534E] tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1.5 rounded-lg border border-[#E6E2D8] bg-white text-[#141413] font-medium disabled:opacity-40 disabled:pointer-events-none hover:bg-[#F2EFE9] flex items-center gap-1 cursor-pointer"
            >
              <span>Sau</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E6E2D8] rounded-xl p-12 text-center text-[#57534E] text-xs flex flex-col items-center gap-2">
            <RefreshCw className="w-5 h-5 text-[#047857]" aria-hidden="true" />
            <span>Đang đồng bộ danh sách câu hỏi...</span>
          </div>
        ) : questions.length === 0 ? (
          <div className="bg-white border border-[#E6E2D8] rounded-xl p-12 text-center text-[#57534E] text-xs">
            Không tìm thấy câu hỏi nào phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          questions.map((q) => {
            const isFlagged = q.is_flagged || q.status === "Flagged_Review";
            const isReady = q.status === "Ready_For_Web" && !isFlagged;
            const isEditing = editingId === q.id;
            const isDT = q.subject === "Tu_Duy_Dinh_Tinh" || q.id.startsWith("BDTK");

            return (
              <div
                key={q.id}
                id={`card-${q.id}`}
                className={`bg-white rounded-xl border p-5 space-y-4 ${
                  isFlagged ? "border-[#B4342E]/50" : "border-[#E6E2D8]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E2D8]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-[#141413] bg-[#F2EFE9] px-2 py-0.5 rounded border border-[#E6E2D8]">
                      {q.id}
                    </span>

                    {isFlagged ? (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#FEF2F2] text-[#B4342E] border border-[#FECACA] inline-flex items-center gap-1">
                        <Flag className="w-3 h-3" aria-hidden="true" />
                        Cách ly
                      </span>
                    ) : isReady ? (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        Hoàn chỉnh
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#FBF2EE] text-[#9A4326] border border-[#F0D5C8] inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Chờ lời giải
                      </span>
                    )}

                    <span className="px-2 py-0.5 rounded text-xs text-[#57534E] bg-[#FAF9F5] border border-[#E6E2D8]">
                      {isDT ? "Ngôn ngữ" : "Toán học"}
                    </span>

                    {q.subcategory_title && (
                      <span className="px-2 py-0.5 rounded text-xs text-[#57534E] bg-[#FAF9F5] border border-[#E6E2D8]">
                        {q.subcategory_title}
                      </span>
                    )}

                    {q.group_range && (
                      <span className="px-2 py-0.5 rounded text-xs font-medium text-[#9A4326] bg-[#FBF2EE] border border-[#F0D5C8]">
                        Chùm {q.group_range}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const opts =
                          q.options && q.options.length
                            ? `Phương án:\n${q.options
                                .map((o, idx) => {
                                  const { label, text } = getOptionDisplay(o, idx);
                                  return `${label}. ${text}`;
                                })
                                .join("\n")}`
                            : "";
                        const prompt = `Hãy giải câu hỏi ${q.id}:\nĐề bài: ${q.question}\n${opts}\n\nTrả về JSON:\n[{"id":"${q.id}","answer":"...","solution":"..."}]`;
                        onCopyPrompt(prompt, `Câu ${q.id}`, q.id);
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#57534E] hover:text-[#141413] bg-[#FAF9F5] hover:bg-[#F2EFE9] border border-[#E6E2D8] transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Hỏi AI</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFlag(q)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1 cursor-pointer ${
                        isFlagged
                          ? "bg-[#FEF2F2] text-[#B4342E] border-[#FECACA] hover:bg-[#FEE2E2]"
                          : "bg-[#FAF9F5] text-[#57534E] border-[#E6E2D8] hover:bg-[#F2EFE9]"
                      }`}
                    >
                      <Flag className="w-3 h-3" aria-hidden="true" />
                      <span>{isFlagged ? "Bỏ cách ly" : "Cách ly"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : onOpenEdit(q))}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#047857] hover:bg-[#065F46] text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      <span>{isEditing ? "Đóng" : "Sửa"}</span>
                    </button>
                  </div>
                </div>

                {q.passage && (
                  <div className="bg-[#F2EFE9] border border-[#E6E2D8] rounded-xl p-3.5 space-y-1.5 text-xs text-[#141413]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#9A4326]">
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        Ngữ liệu đọc hiểu{" "}
                        {q.group_range ? `(Chùm ${q.group_range})` : ""}
                      </span>
                    </div>
                    <div className="leading-relaxed">
                      <MathText text={q.passage} />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#57534E]">
                    Nội dung câu hỏi
                  </div>
                  <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E6E2D8] text-sm text-[#141413] leading-relaxed">
                    <MathText text={q.question} />
                  </div>
                </div>

                {q.images && q.images.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#57534E]">
                      Hình minh họa
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {q.images.map((imgName, imgIdx) => {
                        const imgSrc = imgName.startsWith("/")
                          ? imgName
                          : imgName.startsWith("Images/")
                          ? `/${imgName}`
                          : `/Images/${imgName}`;
                        return (
                          <button
                            key={imgIdx}
                            type="button"
                            className="relative group border border-[#E6E2D8] rounded-xl overflow-hidden bg-white hover:border-[#047857] cursor-pointer"
                            onClick={() => onOpenLightbox(imgSrc)}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imgSrc}
                              alt={`Hình minh họa cho ${q.id}`}
                              className="h-40 w-auto object-contain p-2"
                            />
                            <span className="absolute inset-0 bg-[#141413]/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                              <Maximize2 className="w-4 h-4" aria-hidden="true" />
                              <span>Xem lớn</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {q.options && q.options.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#57534E]">
                      Phương án lựa chọn
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, optIdx) => {
                        const { label, text } = getOptionDisplay(opt, optIdx);
                        return (
                          <div
                            key={optIdx}
                            className="px-3 py-2 rounded-lg bg-[#FAF9F5] border border-[#E6E2D8] text-[#141413] flex items-start gap-2"
                          >
                            <span className="font-mono font-semibold text-[#57534E] shrink-0">
                              {label}.
                            </span>
                            <div className="leading-relaxed">
                              <MathText text={text} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-[#57534E]">
                    Đáp án đúng:
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      q.answer
                        ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                        : "bg-[#FBF2EE] text-[#9A4326] border-[#F0D5C8]"
                    }`}
                  >
                    {q.answer ? <MathText text={q.answer} /> : "Chưa có đáp án"}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#57534E]">
                    Lời giải chi tiết
                  </div>
                  <div className="bg-[#FAF9F5] p-3.5 rounded-xl border border-[#E6E2D8] text-xs leading-relaxed text-[#141413]">
                    {q.solution ? (
                      <MathText text={q.solution} />
                    ) : (
                      <span className="text-[#78716C] italic">
                        Chưa có lời giải chi tiết. Nhấn Sửa để nhập hoặc sao chép lô gửi AI.
                      </span>
                    )}

                    {q.solution_images && q.solution_images.length > 0 && (
                      <div className="pt-3 mt-3 border-t border-[#E6E2D8] space-y-1.5">
                        <div className="text-xs font-semibold text-[#57534E] flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                          <span>Hình minh họa lời giải ({q.solution_images.length})</span>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {q.solution_images.map((solImg, sIdx) => {
                            const solImgSrc = solImg.startsWith("/")
                              ? solImg
                              : solImg.startsWith("Images/")
                              ? `/${solImg}`
                              : `/Images/${solImg}`;
                            return (
                              <button
                                key={sIdx}
                                type="button"
                                className="relative group border border-[#E6E2D8] rounded-xl overflow-hidden bg-white hover:border-[#047857] cursor-pointer"
                                onClick={() => onOpenLightbox(solImgSrc)}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={solImgSrc}
                                  alt={`Hình lời giải ${sIdx + 1} cho ${q.id}`}
                                  className="h-40 w-auto object-contain p-2"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="pt-4 border-t border-[#E6E2D8] space-y-3.5 bg-[#F2EFE9]/60 p-4 rounded-xl border">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6E2D8]">
                      <span className="text-xs font-semibold text-[#141413]">
                        Biên tập câu hỏi {q.id}
                      </span>
                      <span className="text-xs text-[#57534E]">
                        Tự chuyển sang Hoàn chỉnh khi có đủ đáp án và lời giải
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#57534E] block mb-1">
                        Đoạn trích đọc hiểu (nếu có)
                      </label>
                      <textarea
                        rows={3}
                        value={editForm.passage}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, passage: e.target.value }))
                        }
                        className="w-full p-2.5 rounded-lg text-xs bg-white border border-[#E6E2D8] font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-[#57534E] block mb-1">
                          Mã nhóm
                        </label>
                        <input
                          type="text"
                          value={editForm.group_id}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, group_id: e.target.value }))
                          }
                          className="w-full p-2 rounded-lg text-xs bg-white border border-[#E6E2D8] font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#57534E] block mb-1">
                          Phạm vi câu
                        </label>
                        <input
                          type="text"
                          value={editForm.group_range}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, group_range: e.target.value }))
                          }
                          className="w-full p-2 rounded-lg text-xs bg-white border border-[#E6E2D8] font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#57534E] block mb-1">
                        Đề bài (LaTeX)
                      </label>
                      <textarea
                        rows={3}
                        value={editForm.question}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, question: e.target.value }))
                        }
                        className="w-full p-2.5 rounded-lg text-xs bg-white border border-[#E6E2D8] font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label className="text-xs font-semibold text-[#57534E] block mb-1">
                          Đáp án đúng
                        </label>
                        <input
                          type="text"
                          value={editForm.answer}
                          onChange={(e) =>
                            setEditForm((prev) => ({ ...prev, answer: e.target.value }))
                          }
                          className="w-full p-2 rounded-lg text-xs bg-white border border-[#E6E2D8] font-mono font-semibold text-[#141413] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                        />
                      </div>

                      <label className="flex items-center gap-2 pt-5 text-xs font-semibold text-[#B4342E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editForm.is_flagged}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              is_flagged: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 rounded border-[#E6E2D8] accent-[#B4342E]"
                        />
                        <span>Gắn cờ cách ly</span>
                      </label>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#57534E] block mb-1">
                        Lời giải chi tiết
                      </label>
                      <textarea
                        rows={6}
                        value={editForm.solution}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, solution: e.target.value }))
                        }
                        className="w-full p-2.5 rounded-lg text-xs bg-white border border-[#E6E2D8] font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3.5 py-2 rounded-lg text-xs font-semibold text-[#57534E] hover:bg-[#E6E2D8]/60 cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => onSaveEdit(q.id)}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#047857] hover:bg-[#065F46] text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{savingEdit ? "Đang lưu..." : "Lưu và đồng bộ"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}

        {totalPages > 1 && (
          <div className="bg-white border border-[#E6E2D8] rounded-xl p-3 flex items-center justify-center gap-3 text-xs">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-[#E6E2D8] bg-white font-medium text-[#141413] hover:bg-[#F2EFE9] disabled:opacity-40 cursor-pointer"
            >
              Trang trước
            </button>
            <span className="font-mono font-semibold text-[#141413] tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-[#E6E2D8] bg-white font-medium text-[#141413] hover:bg-[#F2EFE9] disabled:opacity-40 cursor-pointer"
            >
              Trang sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
