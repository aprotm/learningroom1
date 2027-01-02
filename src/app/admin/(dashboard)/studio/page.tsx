"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  CheckCircle2,
  Database,
  Upload,
  AlertTriangle,
  BookOpen,
  X,
} from "lucide-react";
import { QuarantineStudioTab } from "@/components/admin/QuarantineStudioTab";
import { AdminTelemetryLatticeWidget } from "@/components/admin/studio/AdminTelemetryLatticeWidget";
import {
  StudioQuestionBankTab,
  type StudioEditFormState,
} from "@/components/admin/studio/StudioQuestionBankTab";
import {
  StudioAiStationTab,
  type ParsedAiItem,
} from "@/components/admin/studio/StudioAiStationTab";
import { StudioMaterialsTab } from "@/components/admin/studio/StudioMaterialsTab";
import { StudioVipBankTab } from "@/components/admin/studio/StudioVipBankTab";
import { VipBadge3D } from "@/components/admin/VipBadge3D";
import type {
  StudioQuestion,
  StudioSummary,
  StudioBatchItem,
} from "@/lib/studioService";

type StudioTab = "bank" | "vip-bank" | "ai-station" | "quarantine" | "materials";

export default function AdminStudioPage() {
  const [activeTab, setActiveTab] = useState<StudioTab>("bank");
  const [quarantineCount, setQuarantineCount] = useState<number>(0);
  const [vipCount, setVipCount] = useState<number>(0);
  const [vipAllowInNormal, setVipAllowInNormal] = useState<boolean>(false);
  const [activeSubject, setActiveSubject] = useState<string>("all");
  const [activeStatus, setActiveStatus] = useState<string>("all");
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [activeSubcategory, setActiveSubcategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  const [materialsList, setMaterialsList] = useState<
    Array<{ chapter_number: number; chapter_title: string; page_number?: number }>
  >([]);
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [chapterContent, setChapterContent] = useState<string>("");
  const [loadingMaterials, setLoadingMaterials] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);
  const [questions, setQuestions] = useState<StudioQuestion[]>([]);
  const [summary, setSummary] = useState<StudioSummary | null>(null);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalQuestions, setTotalQuestions] = useState<number>(0);

  const [loadingBatches, setLoadingBatches] = useState<boolean>(false);
  const [textBatches, setTextBatches] = useState<StudioBatchItem[]>([]);
  const [imageBatches, setImageBatches] = useState<StudioBatchItem[]>([]);
  const [copiedMemory, setCopiedMemory] = useState<Record<string, string>>({});

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<StudioEditFormState>({
    question: "",
    options: [],
    answer: "",
    solution: "",
    passage: "",
    group_id: "",
    group_range: "",
    is_flagged: false,
  });
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  const [aiJsonInput, setAiJsonInput] = useState<string>("");
  const [aiValidationMsg, setAiValidationMsg] = useState<{
    valid: boolean;
    text: string;
    count?: number;
  } | null>(null);
  const [parsedAiItems, setParsedAiItems] = useState<ParsedAiItem[]>([]);
  const [aiImporting, setAiImporting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hsa_copied_batches_v2");
      if (stored) setCopiedMemory(JSON.parse(stored));
    } catch {}
  }, []);

  useEffect(() => {
    fetch("/api/admin/studio/quarantine")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.stats) {
          setQuarantineCount(data.stats.total);
        }
      })
      .catch(() => {});

    fetch("/api/admin/vip-settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (typeof data.vipCount === "number") setVipCount(data.vipCount);
          if (data.settings) setVipAllowInNormal(Boolean(data.settings.allowVipInNormalExams));
        }
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "vip" || params.get("pool") === "vip") {
      setActiveTab("vip-bank");
    }
  }, []);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeSubject !== "all") params.set("subject", activeSubject);
      if (activeStatus !== "all") params.set("status", activeStatus);
      if (activeCategory) params.set("category", activeCategory);
      if (activeSubcategory) params.set("subcategory", activeSubcategory);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      params.set("page", String(page));
      params.set("limit", "40");

      const res = await fetch(`/api/admin/studio/questions?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setQuestions(json.questions || []);
        setSummary(json.summary || null);
        setTotalPages(json.totalPages || 1);
        setTotalQuestions(json.totalQuestions || 0);
      } else {
        showToast(json.error || "Không thể tải danh sách câu hỏi.");
      }
    } catch {
      showToast("Lỗi kết nối khi tải câu hỏi.");
    } finally {
      setLoading(false);
    }
  }, [activeSubject, activeStatus, activeCategory, activeSubcategory, searchQuery, page, showToast]);

  const fetchBatches = useCallback(async () => {
    setLoadingBatches(true);
    try {
      const params = new URLSearchParams();
      if (activeSubject !== "all") params.set("subject", activeSubject);
      const res = await fetch(`/api/admin/studio/batches?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setTextBatches(json.text_batches || []);
        setImageBatches(json.image_batches || []);
      }
    } catch {
      showToast("Không thể tải danh sách lô.");
    } finally {
      setLoadingBatches(false);
    }
  }, [activeSubject, showToast]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    if (activeTab === "ai-station") {
      fetchBatches();
    }
  }, [activeTab, fetchBatches]);

  const loadChapter = useCallback(async (chNum: number) => {
    setSelectedChapter(chNum);
    setLoadingMaterials(true);
    try {
      const res = await fetch(`/api/admin/studio/materials?chapter=${chNum}`);
      const json = await res.json();
      if (json.success) {
        setChapterContent(json.content);
      }
    } catch {
      showToast("Không thể tải nội dung chuyên đề.");
    } finally {
      setLoadingMaterials(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (activeTab === "materials" && materialsList.length === 0) {
      setLoadingMaterials(true);
      fetch("/api/admin/studio/materials")
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.entries) {
            setMaterialsList(data.entries);
            if (data.entries.length > 0) {
              loadChapter(data.entries[0].chapter_number);
            }
          }
        })
        .catch(() => {})
        .finally(() => setLoadingMaterials(false));
    }
  }, [activeTab, materialsList.length, loadChapter]);

  useEffect(() => {
    const raw = aiJsonInput.trim();
    if (!raw) {
      setAiValidationMsg(null);
      setParsedAiItems([]);
      return;
    }
    try {
      let cleaned = raw;
      const mFence = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (mFence) cleaned = mFence[1].trim();
      else {
        const mArr = cleaned.match(/(\[\s*\{[\s\S]*\}\s*\])/);
        if (mArr) cleaned = mArr[1].trim();
      }
      const parsed = JSON.parse(cleaned);
      const arr = Array.isArray(parsed) ? parsed : parsed.questions || [parsed];
      const valid = arr.filter((x: any) => x && (x.id || x["id "] || x.ID));
      if (valid.length > 0) {
        const normalized: ParsedAiItem[] = valid.map((item: any) => {
          const rawId = item.id || item["id "] || item.ID;
          const ans = String(item.answer || item.dap_an || "").trim();
          const sol = String(item.solution || item.loi_giai || "").trim().replace(/\\n/g, "\n");
          return {
            id: String(rawId).trim(),
            answer: ans,
            solution: sol,
            hasMethod: sol.includes("Phương pháp"),
            hasDetail: sol.includes("Lời giải chi tiết"),
            hasConclusion: sol.includes("Kết luận"),
            hasMath:
              sol.includes("\\frac") ||
              sol.includes("\\sqrt") ||
              sol.includes("$") ||
              sol.includes("\\begin"),
          };
        });
        setParsedAiItems(normalized);
        setAiValidationMsg({
          valid: true,
          count: normalized.length,
          text: `Hợp lệ: ${normalized.length} câu (${normalized[0].id} - ${normalized[normalized.length - 1].id})`,
        });
      } else {
        setParsedAiItems([]);
        setAiValidationMsg({
          valid: false,
          text: "JSON hợp lệ nhưng không có trường id câu hỏi.",
        });
      }
    } catch {
      setParsedAiItems([]);
      setAiValidationMsg({
        valid: false,
        text: "Chuỗi JSON chưa đúng định dạng.",
      });
    }
  }, [aiJsonInput]);

  const handleOpenEdit = (q: StudioQuestion) => {
    setEditingId(q.id);
    setEditForm({
      question: q.question,
      options: q.options || [],
      answer: q.answer || "",
      solution: q.solution || "",
      passage: q.passage || "",
      group_id: q.group_id || "",
      group_range: q.group_range || "",
      is_flagged: q.is_flagged || q.status === "Flagged_Review",
    });
  };

  const handleSaveEdit = async (id: string) => {
    setSavingEdit(true);
    try {
      const res = await fetch("/api/admin/studio/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          question: editForm.question,
          options: editForm.options,
          answer: editForm.answer,
          solution: editForm.solution,
          passage: editForm.passage,
          group_id: editForm.group_id,
          group_range: editForm.group_range,
          is_flagged: editForm.is_flagged,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setEditingId(null);
        showToast(`Đã lưu câu hỏi ${id}.`);
        fetchQuestions();
      } else {
        showToast(json.error || "Không thể lưu câu hỏi.");
      }
    } catch {
      showToast("Lỗi kết nối khi lưu câu hỏi.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleFlag = async (q: StudioQuestion) => {
    const nextFlag = !q.is_flagged;
    try {
      const res = await fetch("/api/admin/studio/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: q.id, is_flagged: nextFlag }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(nextFlag ? `Đã cách ly câu ${q.id}.` : `Đã bỏ cách ly câu ${q.id}.`);
        fetchQuestions();
      }
    } catch {
      showToast("Lỗi kết nối khi cập nhật cờ cách ly.");
    }
  };

  const handleSubmitAiJson = async () => {
    if (!aiJsonInput.trim()) return;
    setAiImporting(true);
    try {
      const res = await fetch("/api/admin/studio/import-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw_json: aiJsonInput }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(`Đã nạp ${json.updatedCount} câu hỏi.`);
        setAiJsonInput("");
        setAiValidationMsg(null);
        setParsedAiItems([]);
        fetchQuestions();
        if (activeTab === "ai-station") fetchBatches();
      } else {
        showToast(json.error || "Không thể nạp lô dữ liệu.");
      }
    } catch {
      showToast("Lỗi kết nối khi nạp lô dữ liệu.");
    } finally {
      setAiImporting(false);
    }
  };

  const handleCopyPrompt = async (text: string, label: string, key: string) => {
    await navigator.clipboard.writeText(text);
    const updated = { ...copiedMemory, [key]: label };
    setCopiedMemory(updated);
    try {
      localStorage.setItem("hsa_copied_batches_v2", JSON.stringify(updated));
    } catch {}
    showToast(`Đã sao chép ${label}.`);
  };

  const progressPercent = useMemo(() => {
    if (!summary || summary.total === 0) return 0;
    return Math.round((summary.ready / summary.total) * 100);
  }, [summary]);

  const telemetryNodes = useMemo(() => {
    if (!summary) return [];
    return [
      {
        key: "Ready_For_Web",
        label: "Đã hoàn chỉnh",
        value: summary.ready,
        color: "#047857",
        description: "Đủ đáp án và lời giải",
      },
      {
        key: "needs_text",
        label: "Cần giải chữ",
        value: summary.needs_text,
        color: "#C96442",
        description: "Lô thuần văn bản",
      },
      {
        key: "needs_img",
        label: "Cần giải hình",
        value: summary.needs_img,
        color: "#334155",
        description: "Có hình vẽ minh họa",
      },
      {
        key: "Flagged_Review",
        label: "Cách ly kiểm tra",
        value: summary.flagged,
        color: "#B4342E",
        description: "Tách khỏi đề thi trực tiếp",
      },
    ];
  }, [summary]);

  const handleSelectTelemetryNode = (key: string) => {
    setActiveStatus(key);
    setPage(1);
    setActiveTab("bank");
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-[#141413] text-white px-4 py-3 rounded-xl shadow-[0_12px_32px_-12px_rgba(20,20,19,0.4)] text-xs font-medium flex items-center gap-2 border border-[#334155]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-[#141413]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl p-4 border border-[#E6E2D8]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Đóng ảnh phóng to"
              onClick={() => setLightboxImg(null)}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-[#FAF9F5] hover:bg-[#F2EFE9] text-[#141413] cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImg.startsWith("/") ? lightboxImg : `/${lightboxImg}`}
              alt="Hình minh họa phóng to"
              className="max-h-[80vh] w-auto object-contain rounded-lg mx-auto"
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border border-[#E6E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] tracking-[-0.02em]">
              HSARoom Admin Studio
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              Duyệt ngân hàng câu hỏi, nạp lô lời giải AI, xử lý trạm cách ly và tra cứu 25 chuyên đề.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Khu vực làm việc Studio"
            className="inline-flex flex-wrap bg-[#F2EFE9] p-1 rounded-xl border border-[#E6E2D8] gap-1"
          >
            {(
              [
                ["bank", "Kho Đề Tổng", Database],
                ["ai-station", "Trạm nạp AI", Upload],
                ["quarantine", `Cách ly (${quarantineCount})`, AlertTriangle],
                ["materials", "25 chuyên đề", BookOpen],
              ] as const
            ).map(([key, label, Icon]) => {
              const selected = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(key)}
                  className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    selected
                      ? "bg-white text-[#141413] border border-[#E6E2D8]"
                      : "text-[#57534E] hover:text-[#141413] border border-transparent"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      selected ? "text-[#047857]" : "text-[#78716C]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </button>
              );
            })}

            {/* Dedicated 3D VIP Bank Tab */}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "vip-bank"}
              onClick={() => setActiveTab("vip-bank")}
              className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === "vip-bank"
                  ? "hsa-vip-tab-active"
                  : "bg-[#FFFDF5] text-[#785307] border border-[#D4AF37]/60 hover:bg-[#FEF9E7]"
              }`}
            >
              <VipBadge3D size="xs" label="VIP" />
              <span>Kho Đề VIP</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums ${
                  activeTab === "vip-bank"
                    ? "bg-[#D4AF37]/25 text-[#FEF3C7]"
                    : "bg-[#FEF3C7] text-[#785307]"
                }`}
              >
                {vipCount}
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  vipAllowInNormal ? "bg-emerald-400" : "bg-amber-400"
                }`}
                title={
                  vipAllowInNormal
                    ? "Đang cho phép xuất hiện khi thi thường"
                    : "Đang khóa khỏi đề thi thường"
                }
              />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6E2D8]">
          <div className="inline-flex bg-[#FAF9F5] p-0.5 rounded-lg border border-[#E6E2D8] gap-1 text-xs">
            {(
              [
                ["all", "Tất cả phân môn"],
                ["Tu_Duy_Dinh_Luong", "Định lượng (BEMPK)"],
                ["Tu_Duy_Dinh_Tinh", "Định tính (BDTK)"],
              ] as const
            ).map(([subjKey, label]) => (
              <button
                key={subjKey}
                type="button"
                onClick={() => {
                  setActiveSubject(subjKey);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                  activeSubject === subjKey
                    ? "bg-white text-[#141413] font-semibold border border-[#E6E2D8]"
                    : "text-[#57534E] hover:text-[#141413] border border-transparent"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 text-xs text-[#57534E]">
            <span>Tiến độ hoàn thiện</span>
            <div className="w-28 h-2 rounded-full bg-[#E6E2D8] overflow-hidden">
              <div
                className="h-full w-full origin-left bg-[#047857] rounded-full transition-transform duration-300"
                style={{ transform: `scaleX(${progressPercent / 100})` }}
              />
            </div>
            <span className="font-mono font-semibold text-[#141413] tabular-nums">
              {progressPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* Hairline KPI Filter Strip */}
      {summary && (
        <div className="bg-white border border-[#E6E2D8] rounded-xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E2D8] overflow-hidden">
          {(
            [
              ["all", "Tổng ngân hàng", summary.total, "#141413"],
              ["Ready_For_Web", "Đã hoàn chỉnh", summary.ready, "#047857"],
              ["needs_text", "Cần giải chữ", summary.needs_text, "#9A4326"],
              ["needs_img", "Cần giải hình", summary.needs_img, "#334155"],
              ["Flagged_Review", "Cách ly kiểm tra", summary.flagged, "#B4342E"],
            ] as const
          ).map(([key, label, value, color]) => {
            const isSelected = activeStatus === key && activeTab === "bank";
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveStatus(key);
                  setPage(1);
                  setActiveTab("bank");
                }}
                className={`p-4 text-left transition-colors cursor-pointer ${
                  isSelected ? "bg-[#F2EFE9]" : "hover:bg-[#FAF9F5]"
                }`}
              >
                <span className="text-xs font-medium text-[#57534E] block">
                  {label}
                </span>
                <span
                  className="font-mono text-2xl font-semibold tabular-nums block mt-1"
                  style={{ color }}
                >
                  {value.toLocaleString("vi-VN")}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive 3D Telemetry Lattice */}
      {summary && activeTab === "bank" && (
        <AdminTelemetryLatticeWidget
          title="Cấu trúc kho câu hỏi Studio"
          subtitle="Chọn một khối cột 3D hoặc dòng bên phải để lọc nhanh trạng thái."
          nodes={telemetryNodes}
          activeKey={activeStatus === "all" ? undefined : activeStatus}
          onSelectNode={handleSelectTelemetryNode}
        />
      )}

      {/* Active Tab Content */}
      {activeTab === "bank" && (
        <StudioQuestionBankTab
          loading={loading}
          questions={questions}
          summary={summary}
          totalQuestions={totalQuestions}
          totalPages={totalPages}
          page={page}
          setPage={setPage}
          activeSubject={activeSubject}
          activeStatus={activeStatus}
          setActiveStatus={setActiveStatus}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          activeSubcategory={activeSubcategory}
          setActiveSubcategory={setActiveSubcategory}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          editingId={editingId}
          setEditingId={setEditingId}
          editForm={editForm}
          setEditForm={setEditForm}
          savingEdit={savingEdit}
          onOpenEdit={handleOpenEdit}
          onSaveEdit={handleSaveEdit}
          onToggleFlag={handleToggleFlag}
          onCopyPrompt={handleCopyPrompt}
          onOpenLightbox={setLightboxImg}
        />
      )}

      {activeTab === "vip-bank" && (
        <StudioVipBankTab
          onShowToast={showToast}
          onVipCountLoaded={(count, allow) => {
            setVipCount(count);
            setVipAllowInNormal(allow);
          }}
        />
      )}

      {activeTab === "ai-station" && (
        <StudioAiStationTab
          aiJsonInput={aiJsonInput}
          setAiJsonInput={setAiJsonInput}
          aiValidationMsg={aiValidationMsg}
          parsedAiItems={parsedAiItems}
          aiImporting={aiImporting}
          onSubmitAiJson={handleSubmitAiJson}
          textBatches={textBatches}
          imageBatches={imageBatches}
          loadingBatches={loadingBatches}
          copiedMemory={copiedMemory}
          onCopyPrompt={handleCopyPrompt}
        />
      )}

      {activeTab === "quarantine" && (
        <QuarantineStudioTab onShowToast={showToast} />
      )}

      {activeTab === "materials" && (
        <StudioMaterialsTab
          materialsList={materialsList}
          selectedChapter={selectedChapter}
          chapterContent={chapterContent}
          loadingMaterials={loadingMaterials}
          onSelectChapter={loadChapter}
        />
      )}
    </div>
  );
}
