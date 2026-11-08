"use client";

import { QuarantineStudioTab } from "@/components/admin/QuarantineStudioTab";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/ui/MathText";
import { 
  Sparkles, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Flag, 
  Layers, 
  Copy, 
  Check, 
  Edit3, 
  ChevronRight, 
  ChevronDown, 
  Filter, 
  BookOpen, 
  Upload, 
  Download, 
  Image as ImageIcon, 
  Maximize2, 
  X, 
  ArrowLeft, 
  ArrowRight,
  Database,
  RefreshCw,
  SlidersHorizontal,
  FileText,
  AlertTriangle,
  Eye
} from "lucide-react";
import type { StudioQuestion, StudioSummary, StudioBatchItem } from "@/lib/studioService";

function getOptionDisplay(opt: any, optIdx: number): { label: string; text: string } {
  if (!opt) return { label: String.fromCharCode(65 + optIdx), text: "" };
  if (typeof opt === "string") {
    const trimmed = opt.trim();
    const match = trimmed.match(/^([A-D])[\.\:\)]\s*([\s\S]*)$/i);
    if (match) {
      return { label: match[1].toUpperCase(), text: match[2] };
    }
    return { label: String.fromCharCode(65 + optIdx), text: trimmed };
  }
  if (typeof opt === "object") {
    const rawLabel = opt.label || opt.key || String.fromCharCode(65 + optIdx);
    const label = String(rawLabel).replace(/[\.\:\)]/g, "").trim().toUpperCase();
    const text = String(opt.text || opt.content || opt.value || "");
    return { label, text };
  }
  return { label: String.fromCharCode(65 + optIdx), text: String(opt) };
}

export default function AdminStudioPage() {
  // Navigation & Filter State
  const [activeTab, setActiveTab] = useState<"bank" | "ai-station" | "materials" | "quarantine">("bank");
  const [quarantineCount, setQuarantineCount] = useState<number>(16);
  const [activeSubject, setActiveSubject] = useState<string>("all");
  const [activeStatus, setActiveStatus] = useState<string>("all");
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [activeSubcategory, setActiveSubcategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  // Materials State
  const [materialsList, setMaterialsList] = useState<Array<{ chapter_number: number; chapter_title: string; page_number?: number }>>([]);
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [chapterContent, setChapterContent] = useState<string>("");
  const [loadingMaterials, setLoadingMaterials] = useState<boolean>(false);

  // Data State
  const [loading, setLoading] = useState<boolean>(true);
  const [questions, setQuestions] = useState<StudioQuestion[]>([]);
  const [summary, setSummary] = useState<StudioSummary | null>(null);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalQuestions, setTotalQuestions] = useState<number>(0);

  // Batches State
  const [loadingBatches, setLoadingBatches] = useState<boolean>(false);
  const [textBatches, setTextBatches] = useState<StudioBatchItem[]>([]);
  const [imageBatches, setImageBatches] = useState<StudioBatchItem[]>([]);
  
  // Fetch Quarantine Count
  useEffect(() => {
    fetch("/api/admin/studio/quarantine")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.stats) {
          setQuarantineCount(data.stats.total);
        }
      })
      .catch(() => {});
  }, []);

  const [copiedMemory, setCopiedMemory] = useState<Record<string, string>>({});

  // Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    question: string;
    options: string[];
    answer: string;
    solution: string;
    passage: string;
    group_id: string;
    group_range: string;
    is_flagged: boolean;
  }>({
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

  // AI Import State
  const [aiJsonInput, setAiJsonInput] = useState<string>("");
  const [aiValidationMsg, setAiValidationMsg] = useState<{ valid: boolean; text: string; count?: number } | null>(null);
  const [parsedAiItems, setParsedAiItems] = useState<Array<{
    id: string;
    answer: string;
    solution: string;
    hasMethod: boolean;
    hasDetail: boolean;
    hasConclusion: boolean;
    hasMath: boolean;
  }>>([]);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);
  const [previewSearch, setPreviewSearch] = useState<string>("");
  const [previewFilter, setPreviewFilter] = useState<"all" | "has_ans" | "missing_ans" | "pedagogical">("all");
  const [aiImporting, setAiImporting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Lightbox State
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  // Show Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load Copied Memory from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("hsa_copied_batches_v2");
      if (stored) setCopiedMemory(JSON.parse(stored));
    } catch {}
  }, []);

  // Fetch Questions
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
        showToast(`Lỗi: ${json.error || "Không thể tải danh sách câu hỏi"}`);
      }
    } catch (err: any) {
      showToast(`Lỗi kết nối: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [activeSubject, activeStatus, activeCategory, activeSubcategory, searchQuery, page]);

  // Fetch Batches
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
    } catch (err: any) {
      console.error("Batches fetch error:", err);
    } finally {
      setLoadingBatches(false);
    }
  }, [activeSubject]);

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
    } catch (e) {
      console.error("Error loading chapter:", e);
    } finally {
      setLoadingMaterials(false);
    }
  }, []);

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
        .catch(console.error)
        .finally(() => setLoadingMaterials(false));
    }
  }, [activeTab, materialsList.length, loadChapter]);

  // Validate AI Input Live & Pre-parse for Inspection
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
        const normalized = valid.map((item: any) => {
          const rawId = item.id || item["id "] || item.ID;
          const ans = String(item.answer || item.dap_an || "").trim();
          let sol = String(item.solution || item.loi_giai || "").trim();
          sol = sol.replace(/\\n/g, "\n");
          return {
            id: String(rawId).trim(),
            answer: ans,
            solution: sol,
            hasMethod: sol.includes("Phương pháp"),
            hasDetail: sol.includes("Lời giải chi tiết"),
            hasConclusion: sol.includes("Kết luận"),
            hasMath: sol.includes("\\frac") || sol.includes("\\sqrt") || sol.includes("$") || sol.includes("\\begin"),
          };
        });
        setParsedAiItems(normalized);
        const first = normalized[0].id;
        const last = normalized[normalized.length - 1].id;
        setAiValidationMsg({
          valid: true,
          count: normalized.length,
          text: `Hợp lệ: Phát hiện ${normalized.length} câu giải (${first} ➔ ${last})`,
        });
      } else {
        setParsedAiItems([]);
        setAiValidationMsg({
          valid: false,
          text: "JSON hợp lệ nhưng không tìm thấy trường ID câu hỏi (BEMPK... / BDTK...)",
        });
      }
    } catch (err: any) {
      setParsedAiItems([]);
      setAiValidationMsg({
        valid: false,
        text: `Chuỗi JSON chưa hoàn chỉnh: ${err.message}`,
      });
    }
  }, [aiJsonInput]);

  const filteredPreviewItems = useMemo(() => {
    let items = parsedAiItems;
    if (previewSearch.trim()) {
      const q = previewSearch.trim().toLowerCase();
      items = items.filter((it) => it.id.toLowerCase().includes(q) || it.solution.toLowerCase().includes(q));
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

  // Handle Edit Toggle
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
        showToast(`Đã lưu câu hỏi ${id} thành công!`);
        fetchQuestions();
      } else {
        showToast(`Lỗi lưu: ${json.error}`);
      }
    } catch (err: any) {
      showToast(`Lỗi: ${err.message}`);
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
        body: JSON.stringify({
          id: q.id,
          is_flagged: nextFlag,
        }),
      });
      const json = await res.json();
      if (json.success) {
        showToast(nextFlag ? `Đã cách ly câu ${q.id} vào Flagged_Review` : `Đã bỏ cách ly câu ${q.id}`);
        fetchQuestions();
      }
    } catch (err: any) {
      showToast(`Lỗi: ${err.message}`);
    }
  };

  // Submit AI JSON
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
        showToast(`Đã nạp thành công ${json.updatedCount} câu hỏi vào Cloud Turso!`);
        setAiJsonInput("");
        setAiValidationMsg(null);
        setParsedAiItems([]);
        setIsPreviewModalOpen(false);
        fetchQuestions();
        if (activeTab === "ai-station") fetchBatches();
      } else {
        showToast(`Lỗi nạp: ${json.error}`);
      }
    } catch (err: any) {
      showToast(`Lỗi kết nối: ${err.message}`);
    } finally {
      setAiImporting(false);
    }
  };

  // Copy Prompt Helpers
  const copyPromptToClipboard = async (text: string, label: string, key: string) => {
    await navigator.clipboard.writeText(text);
    const updated = { ...copiedMemory, [key]: label };
    setCopiedMemory(updated);
    try {
      localStorage.setItem("hsa_copied_batches_v2", JSON.stringify(updated));
    } catch {}
    showToast(`Đã copy ${label} vào Clipboard!`);
  };

  // Calculate Progress Percent
  const progressPercent = useMemo(() => {
    if (!summary || summary.total === 0) return 0;
    return Math.round((summary.ready / summary.total) * 100);
  }, [summary]);

  return (
    <div className="space-y-6 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      
      {/* Pre-Import Preview & Inspection Modal */}
      {isPreviewModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in"
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <div 
            className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900">
                      Thẩm Định & Xem Trước Lô Kết Quả AI
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                      {parsedAiItems.length} câu hỏi
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Kiểm tra trực quan công thức KaTeX, cấu trúc sư phạm và đáp án trước khi ghi vào Cloud Turso
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPreviewModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="p-3 sm:px-5 py-2.5 border-b border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
                <button
                  onClick={() => setPreviewFilter("all")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    previewFilter === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Tất cả ({parsedAiItems.length})
                </button>
                <button
                  onClick={() => setPreviewFilter("has_ans")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    previewFilter === "has_ans" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  Có đáp án ({parsedAiItems.filter((x) => x.answer).length})
                </button>
                <button
                  onClick={() => setPreviewFilter("pedagogical")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    previewFilter === "pedagogical" ? "bg-indigo-600 text-white" : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  }`}
                >
                  Chuẩn sư phạm HSA ({parsedAiItems.filter((x) => x.hasMethod && x.hasDetail && x.hasConclusion).length})
                </button>
                <button
                  onClick={() => setPreviewFilter("missing_ans")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    previewFilter === "missing_ans" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                  }`}
                >
                  Chưa có đáp án ({parsedAiItems.filter((x) => !x.answer).length})
                </button>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Lọc theo mã câu (BEMPK...)..."
                  value={previewSearch}
                  onChange={(e) => setPreviewSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-slate-50/50">
              {filteredPreviewItems.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Không có câu hỏi nào khớp với bộ lọc tìm kiếm.
                </div>
              ) : (
                filteredPreviewItems.map((item, idx) => (
                  <div key={item.id} className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-400">#{idx + 1}</span>
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/60">
                          {item.id}
                        </span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                          item.answer ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}>
                          Đáp án: {item.answer || "Chưa có"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                        <span className={`px-2 py-0.5 rounded ${item.hasMethod ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                          {item.hasMethod ? "✓ Phương pháp" : "Thiếu Phương pháp"}
                        </span>
                        <span className={`px-2 py-0.5 rounded ${item.hasDetail ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                          {item.hasDetail ? "✓ Lời giải" : "Thiếu Lời giải"}
                        </span>
                        <span className={`px-2 py-0.5 rounded ${item.hasConclusion ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                          {item.hasConclusion ? "✓ Kết luận" : "Thiếu Kết luận"}
                        </span>
                        {item.hasMath && (
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                            KaTeX Math
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-50/70 p-3 rounded-lg border border-slate-100 text-xs text-slate-800 leading-relaxed font-sans max-h-60 overflow-y-auto">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Lời giải hiển thị (Live KaTeX Preview):
                      </div>
                      {item.solution ? (
                        <MathText text={item.solution} />
                      ) : (
                        <span className="text-slate-400 italic">Không có nội dung lời giải</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:px-5 border-t border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Đang duyệt {filteredPreviewItems.length} / {parsedAiItems.length} câu. Bấm nạp để cập nhật tức thì lên Turso Cloud.
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="text-xs cursor-pointer"
                >
                  Quay lại sửa JSON
                </Button>
                <Button
                  disabled={aiImporting || parsedAiItems.length === 0}
                  onClick={handleSubmitAiJson}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-4 rounded-lg cursor-pointer"
                >
                  {aiImporting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  <span>Xác Nhận Nạp {parsedAiItems.length} Câu Vào Turso Cloud</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button 
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              onClick={() => setLightboxImg(null)}
            >
              <X className="w-5 h-5" />
            </button>
            <img 
              src={lightboxImg.startsWith("/") ? lightboxImg : `/${lightboxImg}`} 
              alt="Diagram enlarged" 
              className="max-h-[80vh] w-auto object-contain rounded-lg mx-auto" 
            />
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900">HSARoom All-in-One Studio</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase">
                  Remote Cloud 24/7
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Quản lý, duyệt ngân hàng câu hỏi và thẩm định kết quả AI
              </p>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="inline-flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 self-start md:self-auto">
            <button
              onClick={() => setActiveTab("bank")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "bank"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200/60 font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Database className="w-3.5 h-3.5 text-blue-600" />
              <span>Ngân Hàng Câu Hỏi & Duyệt Bài</span>
            </button>
            <button
              onClick={() => setActiveTab("ai-station")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "ai-station"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200/60 font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Upload className="w-3.5 h-3.5 text-indigo-600" />
              <span>Trạm Nạp AI & Lô 50 Câu</span>
            </button>
            <button
              onClick={() => setActiveTab("quarantine")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "quarantine"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200/60 font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Trạm Cách Ly & Kiểm Định</span>
              {quarantineCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-mono font-bold">
                  {quarantineCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("materials")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === "materials"
                  ? "bg-white text-slate-900 shadow-2xs border border-slate-200/60 font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>Sổ Tay & 25 Chuyên Đề</span>
            </button>
          </div>
        </div>

        {/* Subject Switcher Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="inline-flex bg-slate-100/70 p-0.5 rounded-lg border border-slate-200/60 gap-1 text-xs">
            <button
              onClick={() => { setActiveSubject("all"); setPage(1); }}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeSubject === "all" ? "bg-white text-slate-900 shadow-2xs font-bold" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Tất cả phân môn
            </button>
            <button
              onClick={() => { setActiveSubject("Tu_Duy_Dinh_Luong"); setPage(1); }}
              className={`px-3 py-1 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeSubject === "Tu_Duy_Dinh_Luong" ? "bg-white text-blue-700 shadow-2xs font-bold" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              Toán học & Định lượng (BEMPK)
            </button>
            <button
              onClick={() => { setActiveSubject("Tu_Duy_Dinh_Tinh"); setPage(1); }}
              className={`px-3 py-1 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeSubject === "Tu_Duy_Dinh_Tinh" ? "bg-white text-purple-700 shadow-2xs font-bold" : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              Ngôn ngữ & Văn học (BDTK)
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Tiến độ hoàn thiện:</span>
            <div className="w-28 h-2 rounded-full bg-slate-200 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-300" 
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-bold text-slate-700 tabular-nums">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Bento Stats Row */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div 
            onClick={() => { setActiveStatus("all"); setPage(1); }}
            className={`p-4 rounded-xl bg-white border cursor-pointer transition-all ${
              activeStatus === "all" ? "border-blue-600 shadow-xs ring-2 ring-blue-500/10" : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Tổng ngân hàng</span>
            <span className="text-2xl font-black text-slate-900 tabular-nums">{summary.total.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">câu hỏi trên Cloud</span>
          </div>

          <div 
            onClick={() => { setActiveStatus("Ready_For_Web"); setPage(1); }}
            className={`p-4 rounded-xl bg-white border cursor-pointer transition-all ${
              activeStatus === "Ready_For_Web" ? "border-emerald-600 shadow-xs ring-2 ring-emerald-500/10" : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">Đã hoàn chỉnh</span>
            </div>
            <span className="text-2xl font-black text-emerald-600 tabular-nums">{summary.ready.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-600/80 block mt-0.5">đủ đáp án + lời giải</span>
          </div>

          <div 
            onClick={() => { setActiveStatus("needs_text"); setPage(1); }}
            className={`p-4 rounded-xl bg-white border cursor-pointer transition-all ${
              activeStatus === "needs_text" ? "border-amber-600 shadow-xs ring-2 ring-amber-500/10" : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">Cần giải chữ</span>
            </div>
            <span className="text-2xl font-black text-amber-600 tabular-nums">{summary.needs_text.toLocaleString()}</span>
            <span className="text-[10px] text-amber-600/80 block mt-0.5">copy prompt giải nhanh</span>
          </div>

          <div 
            onClick={() => { setActiveStatus("needs_img"); setPage(1); }}
            className={`p-4 rounded-xl bg-white border cursor-pointer transition-all ${
              activeStatus === "needs_img" ? "border-indigo-600 shadow-xs ring-2 ring-indigo-500/10" : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span className="text-[11px] font-semibold text-indigo-700 uppercase tracking-wider">Cần giải hình</span>
            </div>
            <span className="text-2xl font-black text-indigo-600 tabular-nums">{summary.needs_img.toLocaleString()}</span>
            <span className="text-[10px] text-indigo-600/80 block mt-0.5">có sơ đồ hình minh họa</span>
          </div>

          <div 
            onClick={() => { setActiveStatus("Flagged_Review"); setPage(1); }}
            className={`p-4 rounded-xl bg-white border cursor-pointer transition-all ${
              activeStatus === "Flagged_Review" ? "border-rose-600 shadow-xs ring-2 ring-rose-500/10" : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">Cách ly kiểm tra</span>
            </div>
            <span className="text-2xl font-black text-rose-600 tabular-nums">{summary.flagged.toLocaleString()}</span>
            <span className="text-[10px] text-rose-600/80 block mt-0.5">tách riêng, không lên web</span>
          </div>
        </div>
      )}

      {/* MODE 1: QUESTION BANK & EDITOR */}
      {activeTab === "bank" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Left Column: Category Hierarchy & Search Filters */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-4 lg:sticky lg:top-6">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Filter className="w-3.5 h-3.5 text-blue-600" />
                <span>BỘ LỌC CHUYÊN ĐỀ</span>
              </div>
              {(activeCategory || activeSubcategory || searchQuery) && (
                <button
                  onClick={() => {
                    setActiveCategory("");
                    setActiveSubcategory("");
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="text-[11px] text-blue-600 hover:underline cursor-pointer"
                >
                  Xóa lọc
                </button>
              )}
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm mã câu hỏi, từ khóa..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-50 border border-slate-200 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
              />
            </div>

            {/* Status Select */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Trạng thái câu</label>
              <select
                value={activeStatus}
                onChange={(e) => { setActiveStatus(e.target.value); setPage(1); }}
                className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:border-blue-600 font-medium"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="Ready_For_Web">✓ Đã hoàn chỉnh (Ready)</option>
                <option value="needs_text">⚡ Cần giải chữ (No Image)</option>
                <option value="needs_img">🖼 Cần giải hình (Has Image)</option>
                <option value="Flagged_Review">🚩 Đã cách ly (Flagged)</option>
              </select>
            </div>

            {/* Category Tree Navigation */}
            {summary && (
              <div className="space-y-1 pt-2 max-h-[50vh] overflow-y-auto scrollbar-thin">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Danh mục chuyên đề
                </label>
                {Object.entries(summary.categories).map(([subjKey, cats]) => {
                  if (activeSubject !== "all" && activeSubject !== subjKey) return null;
                  const isDT = subjKey === "Tu_Duy_Dinh_Tinh";
                  return (
                    <div key={subjKey} className="space-y-1 mb-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
                        {isDT ? "Văn học • Định tính" : "Toán học • Định lượng"}
                      </div>
                      {Object.entries(cats).map(([catKey, catData]) => {
                        const isCatActive = activeCategory === catKey;
                        return (
                          <div key={catKey} className="space-y-0.5">
                            <button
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
                              className={`w-full text-left px-2 py-1 rounded-md text-xs font-medium flex items-center justify-between transition-colors ${
                                isCatActive 
                                  ? "bg-blue-50 text-blue-800 font-bold" 
                                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                              }`}
                            >
                              <span className="truncate">{catData.name || catKey}</span>
                              <span className="text-[10px] font-semibold text-slate-400 ml-1">
                                {catData.ready}/{catData.total}
                              </span>
                            </button>

                            {isCatActive && catData.subcategories && (
                              <div className="pl-3 space-y-0.5 border-l border-slate-200 ml-2">
                                {Object.entries(catData.subcategories).map(([subKey, subData]) => (
                                  <button
                                    key={subKey}
                                    onClick={() => {
                                      setActiveSubcategory(activeSubcategory === subKey ? "" : subKey);
                                      setPage(1);
                                    }}
                                    className={`w-full text-left px-2 py-0.5 rounded text-[11px] flex items-center justify-between transition-colors ${
                                      activeSubcategory === subKey
                                        ? "bg-slate-200 text-slate-900 font-bold"
                                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                                    }`}
                                  >
                                    <span className="truncate">{subData.title || subKey}</span>
                                    <span className="text-[9px] text-slate-400">{subData.total}</span>
                                  </button>
                                ))}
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

          {/* Right Column: Question Cards Stream */}
          <div className="lg:col-span-3 space-y-4">
            {/* Action Bar */}
            <div className="bg-white border border-slate-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
              <div className="text-slate-600">
                {loading ? (
                  <span className="text-slate-400 font-medium">Loading...</span>
                ) : (
                  <>
                    Hiển thị <strong className="text-slate-900 font-bold">{questions.length}</strong> / {totalQuestions} câu hỏi
                    {activeStatus !== "all" && <span className="text-blue-600 ml-1">({activeStatus})</span>}
                  </>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-slate-700 font-medium disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Trước</span>
                </button>
                <span className="text-slate-600 font-medium">Trang {page} / {totalPages}</span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-slate-700 font-medium disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 flex items-center gap-1"
                >
                  <span>Sau</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                <RefreshCw className="w-5 h-5 animate-spin text-slate-400" />
                <span className="font-medium tracking-wide">Loading...</span>
              </div>
            ) : questions.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500 text-xs">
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
                    className={`bg-white rounded-2xl border transition-all ${
                      isFlagged
                        ? "border-rose-300 shadow-xs ring-1 ring-rose-500/10"
                        : "border-slate-200/80 shadow-2xs hover:border-slate-300"
                    } p-5 space-y-4`}
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/60">
                          {q.id}
                        </span>

                        {isFlagged ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                            <Flag className="w-3 h-3 fill-rose-500" />
                            Cách ly (Flagged)
                          </span>
                        ) : isReady ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Đã hoàn chỉnh (Ready)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-600" />
                            Chờ lời giải
                          </span>
                        )}

                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600">
                          {isDT ? "Văn học" : "Toán học"}
                        </span>

                        {q.subcategory_title && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-50 text-slate-500 border border-slate-200/60">
                            {q.subcategory_title}
                          </span>
                        )}

                        {q.group_range && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200/60">
                            Chùm câu {q.group_range}
                          </span>
                        )}
                      </div>

                      {/* Header Actions */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            const prompt = `Bạn là Chuyên gia Đề thi HSA.\nHãy giải câu hỏi ${q.id} sau:\nĐề bài: ${q.question}\n${q.options && q.options.length ? `Phương án:\n${q.options.map((o: any, idx: number) => { const { label, text } = getOptionDisplay(o, idx); return `${label}. ${text}`; }).join('\n')}` : ''}\n\nTrả về duy nhất 1 JSON:\n[\n  {\n    "id": "${q.id}",\n    "answer": "...",\n    "solution": "**Phương pháp:**\\n...\\n\\n**Lời giải chi tiết:**\\n...\\n\\n**Kết luận:**\\nChọn..."\n  }\n]`;
                            copyPromptToClipboard(prompt, `Câu hỏi ${q.id}`, q.id);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors flex items-center gap-1 cursor-pointer"
                          title="Copy riêng câu này kèm prompt chuẩn"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Hỏi AI</span>
                        </button>

                        <button
                          onClick={() => handleToggleFlag(q)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1 cursor-pointer ${
                            isFlagged
                              ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                              : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100"
                          }`}
                        >
                          <Flag className={`w-3 h-3 ${isFlagged ? "fill-rose-500" : ""}`} />
                          <span>{isFlagged ? "Bỏ cách ly" : "Cách ly"}</span>
                        </button>

                        <button
                          onClick={() => (isEditing ? setEditingId(null) : handleOpenEdit(q))}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{isEditing ? "Đóng" : "Sửa"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Passage Box (if any) */}
                    {q.passage && (
                      <div className="bg-amber-50/50 border border-amber-200/70 rounded-xl p-3.5 space-y-1.5 text-xs text-amber-950">
                        <div className="flex items-center gap-1.5 font-bold text-[11px] text-amber-800 uppercase tracking-wider">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>ĐOẠN TRÍCH ĐỌC HIỂU / NGỮ LIỆU {q.group_range ? `(Chùm câu ${q.group_range})` : ""}</span>
                        </div>
                        <div className="leading-relaxed">
                          <MathText text={q.passage} />
                        </div>
                      </div>
                    )}

                    {/* Question Content */}
                    <div className="space-y-2 text-xs text-slate-800 leading-relaxed font-normal">
                      <div className="font-semibold text-[11px] text-slate-400 uppercase tracking-wider">Nội dung câu hỏi</div>
                      <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 text-[13px] leading-relaxed">
                        <MathText text={q.question} />
                      </div>
                    </div>

                    {/* Images (if any) */}
                    {q.images && q.images.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-semibold text-[11px] text-slate-400 uppercase tracking-wider">Hình minh họa</div>
                        <div className="flex flex-wrap gap-3">
                          {q.images.map((imgName, imgIdx) => {
                            const imgSrc = imgName.startsWith("/") ? imgName : imgName.startsWith("Images/") ? `/${imgName}` : `/Images/${imgName}`;
                            return (
                              <div 
                                key={imgIdx} 
                                className="relative group border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs hover:border-blue-400 cursor-pointer"
                                onClick={() => setLightboxImg(imgSrc)}
                              >
                                <img
                                  src={imgSrc}
                                  alt={`Diagram for ${q.id}`}
                                  className="h-44 w-auto object-contain p-2"
                                />
                                <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                                  <Maximize2 className="w-4 h-4" />
                                  <span>Xem lớn</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Options Grid */}
                    {q.options && q.options.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-semibold text-[11px] text-slate-400 uppercase tracking-wider">Phương án lựa chọn</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {q.options.map((opt: any, optIdx: number) => {
                            const { label, text } = getOptionDisplay(opt, optIdx);
                            return (
                              <div
                                key={optIdx}
                                className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-800 flex items-start gap-2"
                              >
                                <span className="font-bold text-slate-500 uppercase shrink-0">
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

                    {/* Correct Answer Strip */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Đáp án đúng:</span>
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        q.answer ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80" : "bg-amber-50 text-amber-700 border border-amber-200/80"
                      }`}>
                        {q.answer ? <MathText text={q.answer} /> : "Chưa có đáp án"}
                      </span>
                    </div>

                    {/* Solution Box (HSARoom 3-step Pedagogy) */}
                    <div className="space-y-1.5">
                      <div className="font-semibold text-[11px] text-slate-400 uppercase tracking-wider">
                        Lời giải chi tiết (Chuẩn Sư phạm HSARoom)
                      </div>
                      <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70 text-xs leading-relaxed text-slate-800">
                        {q.solution ? (
                          <div className="prose-xs max-w-none space-y-1">
                            <MathText text={q.solution} />
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">
                            Chưa có lời giải chi tiết. Bấm nút Sửa để nhập hoặc sao chép lô câu hỏi gửi AI giải.
                          </span>
                        )}
                        {q.solution_images && q.solution_images.length > 0 && (
                          <div className="pt-3 mt-3 border-t border-slate-200/70 space-y-1.5">
                            <div className="font-semibold text-[11px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
                              <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Hình minh họa lời giải ({q.solution_images.length})</span>
                            </div>
                            <div className="flex flex-wrap gap-3">
                              {q.solution_images.map((solImg, sIdx) => {
                                const solImgSrc = solImg.startsWith("/") ? solImg : solImg.startsWith("Images/") ? `/${solImg}` : `/Images/${solImg}`;
                                return (
                                  <div
                                    key={sIdx}
                                    className="relative group border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs hover:border-indigo-400 cursor-pointer"
                                    onClick={() => setLightboxImg(solImgSrc)}
                                  >
                                    <img
                                      src={solImgSrc}
                                      alt={`Solution diagram ${sIdx + 1} for ${q.id}`}
                                      className="h-44 w-auto object-contain p-2"
                                    />
                                    <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                                      <Maximize2 className="w-4 h-4" />
                                      <span>Xem lớn</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Inline Editor Drawer */}
                    {isEditing && (
                      <div className="pt-4 border-t border-slate-200 space-y-3.5 bg-slate-50/50 p-4 rounded-xl border">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                          <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                            Biên tập câu hỏi: {q.id}
                          </span>
                          <span className="text-[10px] text-slate-400">Tự động đẩy vào Ready_For_Web khi có đủ đáp án + lời giải</span>
                        </div>

                        {/* Passage Edit */}
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            Đoạn trích đọc hiểu (Passage - nếu có)
                          </label>
                          <textarea
                            rows={3}
                            value={editForm.passage}
                            onChange={(e) => setEditForm({ ...editForm, passage: e.target.value })}
                            className="w-full p-2.5 rounded-lg text-xs bg-white border border-slate-200 font-mono focus:border-blue-600 focus:outline-none"
                            placeholder="Nhập ngữ liệu đọc hiểu dùng chung cho cả chùm câu..."
                          />
                        </div>

                        {/* Group ID & Range */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Mã nhóm (Group ID)</label>
                            <input
                              type="text"
                              value={editForm.group_id}
                              onChange={(e) => setEditForm({ ...editForm, group_id: e.target.value })}
                              className="w-full p-2 rounded-lg text-xs bg-white border border-slate-200 font-mono focus:border-blue-600 focus:outline-none"
                              placeholder="Ví dụ: grp_De_01_g01"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Phạm vi câu (Group Range)</label>
                            <input
                              type="text"
                              value={editForm.group_range}
                              onChange={(e) => setEditForm({ ...editForm, group_range: e.target.value })}
                              className="w-full p-2 rounded-lg text-xs bg-white border border-slate-200 font-mono focus:border-blue-600 focus:outline-none"
                              placeholder="Ví dụ: 13-15"
                            />
                          </div>
                        </div>

                        {/* Question Stem */}
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">Đề bài (LaTeX)</label>
                          <textarea
                            rows={3}
                            value={editForm.question}
                            onChange={(e) => setEditForm({ ...editForm, question: e.target.value })}
                            className="w-full p-2.5 rounded-lg text-xs bg-white border border-slate-200 font-mono focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        {/* Answer */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Đáp án đúng</label>
                            <input
                              type="text"
                              value={editForm.answer}
                              onChange={(e) => setEditForm({ ...editForm, answer: e.target.value })}
                              className="w-full p-2 rounded-lg text-xs bg-white border border-slate-200 font-mono font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                              placeholder="A, B, C, D hoặc số điền..."
                            />
                          </div>

                          <div className="flex items-center gap-2 pt-6">
                            <input
                              type="checkbox"
                              id={`check-flag-${q.id}`}
                              checked={editForm.is_flagged}
                              onChange={(e) => setEditForm({ ...editForm, is_flagged: e.target.checked })}
                              className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                            />
                            <label htmlFor={`check-flag-${q.id}`} className="text-xs font-semibold text-rose-700 cursor-pointer">
                              Gắn cờ cách ly (không đưa vào Ready)
                            </label>
                          </div>
                        </div>

                        {/* Solution */}
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            Lời giải chi tiết (Tuân thủ chuẩn 3 bước: Phương pháp, Lời giải chi tiết, Kết luận)
                          </label>
                          <textarea
                            rows={6}
                            value={editForm.solution}
                            onChange={(e) => setEditForm({ ...editForm, solution: e.target.value })}
                            className="w-full p-2.5 rounded-lg text-xs bg-white border border-slate-200 font-mono focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        {/* Save Actions */}
                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200/70 transition-colors"
                          >
                            Hủy
                          </button>
                          <button
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(q.id)}
                            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {savingEdit ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            <span>Lưu & Đồng Bộ Lên Cloud Turso</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center justify-center gap-3 text-xs">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  ❮ Trang trước
                </button>
                <span className="font-bold text-slate-800">Trang {page} / {totalPages}</span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Trang sau ❯
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: AI STATION & BATCH QUEUE */}
      {activeTab === "ai-station" && (
        <div className="space-y-6">
          {/* Smart Import Dock */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200/60 font-bold">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Trạm Thu Nhận Kết Quả AI (Tự Động Bọc KaTeX & Phân Loại)</h2>
                  <p className="text-xs text-slate-500">Dán trực tiếp mảng JSON do AI sinh ra vào đây để hệ thống tự động cập nhật ngân hàng</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <div className="md:col-span-2 space-y-2">
                <textarea
                  rows={6}
                  value={aiJsonInput}
                  onChange={(e) => setAiJsonInput(e.target.value)}
                  placeholder="Dán (Ctrl+V) mảng JSON câu trả lời từ AI vào đây (ví dụ: [{ 'id': 'BEMPK0001', 'answer': 'A', 'solution': '...' }])..."
                  className="w-full p-3 rounded-xl text-xs bg-slate-50 border border-slate-200 font-mono focus:bg-white focus:border-blue-600 focus:outline-none"
                />

                {aiValidationMsg && (
                  <div className={`p-2.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
                    aiValidationMsg.valid ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}>
                    {aiValidationMsg.valid ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />}
                    <span>{aiValidationMsg.text}</span>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3 text-xs text-slate-600">
                <div className="font-bold text-slate-900 text-xs">Cơ chế xử lý tự động:</div>
                <div className="space-y-1.5 text-[11px] text-slate-600">
                  <div>1. Tự sửa lỗi JSON key và khoảng trắng thừa.</div>
                  <div>2. Tự bọc công thức trần (\frac, \sqrt) bằng engine KaTeX an toàn.</div>
                  <div>3. Câu sạch chuyển sang <strong>Ready_For_Web</strong>, câu có cờ vào <strong>Flagged_Review</strong>.</div>
                </div>

                <div className="space-y-2 pt-1">
                  <Button
                    disabled={!aiValidationMsg?.valid || parsedAiItems.length === 0}
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-lg transition-all shadow-xs cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Xem Trước & Thẩm Định ({parsedAiItems.length} câu)</span>
                  </Button>

                  <Button
                    disabled={aiImporting || !aiValidationMsg?.valid}
                    onClick={handleSubmitAiJson}
                    variant="outline"
                    className="w-full border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs py-2 rounded-lg transition-all cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
                  >
                    {aiImporting ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                    )}
                    <span>Nạp Trực Tiếp (Bỏ qua xem)</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* 2-Column Batch Queue */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Left Column: Text Batches */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-bold text-slate-900">
                    Lô Thuần Chữ Cần Giải ({textBatches.length} lô)
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">1-Click Copy dán vào chat AI</span>
              </div>

              {loadingBatches ? (
                <div className="p-8 text-center text-xs text-slate-400">Loading...</div>
              ) : textBatches.length === 0 ? (
                <div className="p-8 text-center text-xs text-emerald-700 font-semibold bg-emerald-50 rounded-xl">
                  ✓ Không còn lô thuần chữ nào cần giải cho phân môn này!
                </div>
              ) : (
                <div className="space-y-3">
                  {textBatches.map((b) => {
                    const memKey = `${b.first_id}_${b.last_id}`;
                    const copiedLabel = copiedMemory[memKey];

                    return (
                      <div
                        key={b.idx}
                        className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                          b.isDone
                            ? "bg-emerald-50/30 border-emerald-200"
                            : b.isPartial
                            ? "bg-amber-50/30 border-amber-200"
                            : "bg-slate-50/60 border-slate-200/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">
                              Lô #{b.idx + 1}
                            </span>
                            <span className="font-mono text-xs font-bold text-slate-800">
                              {b.first_id} ➔ {b.last_id}
                            </span>
                            <span className="text-[11px] text-slate-400">({b.count} câu)</span>

                            {b.isDone ? (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                                ✓ Đã xong ({b.solved}/{b.total})
                              </span>
                            ) : b.isPartial ? (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                                Đang nạp ({b.solved}/{b.total})
                              </span>
                            ) : null}

                            {copiedLabel && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                ✓ Đã copy ({copiedLabel})
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Copy Buttons */}
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant={b.isDone ? "outline" : "default"}
                            onClick={() => copyPromptToClipboard(b.prompt_full, `Trọn lô ${b.count} câu`, memKey)}
                            className="flex-1 text-xs h-7 cursor-pointer"
                          >
                            <Copy className="w-3 h-3 mr-1" />
                            <span>Copy Trọn Lô ({b.count} câu)</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyPromptToClipboard(b.prompt_half1, "Nửa đầu", memKey)}
                            className="text-xs h-7 cursor-pointer"
                          >
                            Nửa đầu
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyPromptToClipboard(b.prompt_half2, "Nửa sau", memKey)}
                            className="text-xs h-7 cursor-pointer"
                          >
                            Nửa sau
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Image Batches */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-bold text-slate-900">
                    Lô Có Hình Cần Giải ({imageBatches.length} lô)
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">25 câu/lô kèm hình</span>
              </div>

              {loadingBatches ? (
                <div className="p-8 text-center text-xs text-slate-400">Loading...</div>
              ) : imageBatches.length === 0 ? (
                <div className="p-8 text-center text-xs text-emerald-700 font-semibold bg-emerald-50 rounded-xl">
                  ✓ Không còn lô hình vẽ nào cần giải!
                </div>
              ) : (
                <div className="space-y-3">
                  {imageBatches.map((b) => {
                    const memKey = `img_${b.first_id}_${b.last_id}`;
                    return (
                      <div
                        key={b.idx}
                        className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                          b.isDone
                            ? "bg-emerald-50/30 border-emerald-200"
                            : b.isPartial
                            ? "bg-amber-50/30 border-amber-200"
                            : "bg-slate-50/60 border-slate-200/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                              Lô Hình #{b.idx + 1}
                            </span>
                            <span className="font-mono text-xs font-bold text-slate-800">
                              {b.first_id} ➔ {b.last_id}
                            </span>
                            <span className="text-[11px] text-slate-400">({b.count} câu)</span>

                            {b.isDone ? (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                                ✓ Đã xong ({b.solved}/{b.total})
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => copyPromptToClipboard(b.prompt_full, `Prompt Lô Hình ${b.first_id} - ${b.last_id}`, memKey)}
                          className="w-full text-xs h-7 bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          <span>Copy Prompt Lô Hình ({b.count} câu)</span>
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 4: QUARANTINE LAB */}
      {activeTab === "quarantine" && (
        <QuarantineStudioTab onShowToast={showToast} />
      )}

      {/* MODE 3: MATERIALS & 25 CHAPTERS */}
      {activeTab === "materials" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Left Column: Chapters Navigation List */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-3 lg:sticky lg:top-6">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-800">
              <BookOpen className="w-4 h-4 text-amber-600" />
              <span>25 CHUYÊN ĐỀ HSA TOÁN HỌC</span>
            </div>

            <div className="space-y-1 max-h-[70vh] overflow-y-auto scrollbar-thin">
              {materialsList.map((ch) => {
                const isActive = selectedChapter === ch.chapter_number;
                return (
                  <button
                    key={ch.chapter_number}
                    onClick={() => loadChapter(ch.chapter_number)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex items-start gap-2.5 cursor-pointer ${
                      isActive
                        ? "bg-amber-50 text-amber-950 font-bold border border-amber-200/80 shadow-2xs"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                    }`}
                  >
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      isActive ? "bg-amber-200 text-amber-900" : "bg-slate-100 text-slate-500"
                    }`}>
                      #{ch.chapter_number}
                    </span>
                    <span className="leading-snug">{ch.chapter_title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Markdown & Math Reader View */}
          <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-4">
            {loadingMaterials ? (
              <div className="p-16 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-amber-600" />
                <span>Loading...</span>
              </div>
            ) : chapterContent ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-amber-100 text-amber-800">
                      Chuyên đề {selectedChapter}
                    </span>
                    <span className="text-xs text-slate-400">Đầy đủ lý thuyết & bài tập chuẩn HSA</span>
                  </div>
                </div>

                <div className="prose prose-slate max-w-none text-xs leading-relaxed">
                  <MathText text={chapterContent} />
                </div>
              </div>
            ) : (
              <div className="p-16 text-center text-xs text-slate-400">
                Chọn một chuyên đề bên trái để bắt đầu đọc tài liệu.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
