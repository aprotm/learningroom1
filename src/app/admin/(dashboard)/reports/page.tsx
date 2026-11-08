"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { QuestionReport, ReportStatus, ReportIssueType, BankQuestion } from "@/types/questionBank";
import { QuestionEditModal } from "@/components/admin/QuestionEditModal";
import { preprocessLatex } from "@/lib/latexHelper";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  RefreshCw,
  Edit3,
  XCircle,
  HelpCircle,
  Copy,
  Check,
  Eye,
  FileText,
  User,
  MessageSquare,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  X,
  Layers,
  CheckSquare,
  Square
} from "lucide-react";

const ISSUE_TYPE_CONFIG: Record<
  ReportIssueType,
  { label: string; color: string; badgeClass: string }
> = {
  WRONG_QUESTION: {
    label: "Sai đề / Thiếu dữ kiện",
    color: "rose",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  WRONG_ANSWER: {
    label: "Sai đáp án / Không có key",
    color: "amber",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  LATEX_OR_IMAGE_ERROR: {
    label: "Lỗi LaTeX / Mờ ảnh",
    color: "purple",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  AMBIGUOUS: {
    label: "Đề gây hiểu lầm / Trùng đáp án",
    color: "blue",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  OTHER: {
    label: "Vấn đề khác",
    color: "slate",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
  },
};

const STATUS_CONFIG: Record<
  ReportStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Chờ xử lý",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200 animate-pulse",
  },
  IN_REVIEW: {
    label: "Đang xem xét",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  RESOLVED: {
    label: "Đã khắc phục",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  REJECTED: {
    label: "Bác bỏ / Đề chuẩn",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

function getQuarantineReasonFromIssue(issueType?: ReportIssueType): string {
  switch (issueType) {
    case "WRONG_QUESTION":
      return "wrong_question";
    case "LATEX_OR_IMAGE_ERROR":
      return "missing_figure";
    case "WRONG_ANSWER":
      return "wrong_answer";
    default:
      return "pending_review";
  }
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<QuestionReport[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inReview: 0,
    resolved: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedIssueType, setSelectedIssueType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Multi-selection state
  const [selectedReportIds, setSelectedReportIds] = useState<Set<string>>(new Set());

  // Screen xác nhận cô lập Modal State
  const [quarantineModal, setQuarantineModal] = useState<{
    isOpen: boolean;
    reportIds: string[];
    questionIds: string[];
    reason: string;
    notes: string;
  } | null>(null);

  // Bulk Resolve Modal State
  const [bulkResolveModal, setBulkResolveModal] = useState<{
    isOpen: boolean;
    reportIds: string[];
    notes: string;
  } | null>(null);

  // Single Resolve Modal State
  const [resolvingReportId, setResolvingReportId] = useState<string | null>(null);
  const [resolutionText, setResolutionText] = useState("");

  // Edit Modal Integration
  const [editingQuestion, setEditingQuestion] = useState<BankQuestion | null>(null);
  const [activeReportForEdit, setActiveReportForEdit] = useState<QuestionReport | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<{
    id: number;
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4000);
  }, []);

  const fetchReports = useCallback(async (background = false) => {
    try {
      if (!background) setLoading(true);
      const res = await fetch("/api/admin/reports");
      const data = await res.json();
      if (data.success) {
        setReports(data.reports || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load reports:", err);
      showToast("Không thể tải danh sách báo cáo lỗi.", "error");
    } finally {
      if (!background) setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Escape key handler for modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (resolvingReportId) setResolvingReportId(null);
        if (quarantineModal) setQuarantineModal(null);
        if (bulkResolveModal) setBulkResolveModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [resolvingReportId, quarantineModal, bulkResolveModal]);

  /**
   * Optimistic In-Place Status Update
   * Cập nhật tức thì trên giao diện mà KHÔNG reload hay giật scroll của người dùng.
   */
  const handleOptimisticUpdateStatus = async (
    ids: string[],
    status: ReportStatus,
    notes?: string,
    questionSnippet?: string
  ) => {
    if (ids.length === 0) return;

    // Snapshot for rollback on failure
    const prevReports = [...reports];
    const prevStats = { ...stats };
    const now = new Date().toISOString();
    const idSet = new Set(ids);

    // Optimistically update reports in memory
    const nextReports = reports.map((r) => {
      if (idSet.has(r.id)) {
        return {
          ...r,
          status,
          resolutionNotes: notes !== undefined ? notes : r.resolutionNotes,
          questionSnippet: questionSnippet || r.questionSnippet,
          resolvedAt: status === "RESOLVED" || status === "REJECTED" ? now : r.resolvedAt,
        };
      }
      return r;
    });

    // Optimistically update KPI stats
    const nextStats = {
      total: nextReports.length,
      pending: nextReports.filter((r) => r.status === "PENDING").length,
      inReview: nextReports.filter((r) => r.status === "IN_REVIEW").length,
      resolved: nextReports.filter((r) => r.status === "RESOLVED").length,
      rejected: nextReports.filter((r) => r.status === "REJECTED").length,
    };

    setReports(nextReports);
    setStats(nextStats);

    // Deselect updated items
    setSelectedReportIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });

    setUpdatingId(ids.length === 1 ? ids[0] : "bulk");

    try {
      const promises = ids.map((id) =>
        fetch("/api/admin/reports", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status, resolutionNotes: notes, questionSnippet }),
        })
      );

      const results = await Promise.all(promises);
      const allSuccessful = results.every((res) => res.ok);

      if (!allSuccessful) {
        throw new Error("Một số báo cáo không thể cập nhật.");
      }

      showToast(
        ids.length === 1
          ? `Đã cập nhật câu hỏi [${STATUS_CONFIG[status].label}].`
          : `Đã cập nhật thành công ${ids.length} câu hỏi [${STATUS_CONFIG[status].label}].`,
        "success"
      );
    } catch (err: any) {
      console.error("Failed to update status:", err);
      // Rollback
      setReports(prevReports);
      setStats(prevStats);
      showToast(err.message || "Lỗi khi cập nhật trạng thái.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateStatus = (id: string, status: ReportStatus, notes?: string, questionSnippet?: string) => {
    return handleOptimisticUpdateStatus([id], status, notes, questionSnippet);
  };

  /**
   * Execute Quarantine (Cô lập câu hỏi)
   * Chạy song song không reload và cập nhật trạng thái IN_REVIEW kèm nhật ký cô lập.
   */
  const handleExecuteQuarantine = async (
    reportIds: string[],
    questionIds: string[],
    reason: string,
    notes: string
  ) => {
    if (questionIds.length === 0) return;
    setUpdatingId("quarantine-modal");

    try {
      const qPromises = questionIds.map((qId) =>
        fetch("/api/admin/studio/quarantine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "quarantine",
            questionId: qId,
            reason: reason || "pending_review",
            reasonText: notes || "Cách ly theo phản ánh của thí sinh",
          }),
        })
      );

      const qResults = await Promise.all(qPromises);
      const allQOk = qResults.every((r) => r.ok);
      if (!allQOk) {
        throw new Error("Không thể cô lập một số câu hỏi trong kho đề.");
      }

      const resolutionLog = `[ĐÃ CÔ LẬP] ${notes || "Đã ẩn khỏi kho đề hoạt động để thẩm định"} (${new Date().toLocaleTimeString("vi-VN")}).`;
      await handleOptimisticUpdateStatus(reportIds, "IN_REVIEW", resolutionLog);

      showToast(
        questionIds.length === 1
          ? `Đã cô lập thành công câu hỏi [${questionIds[0]}].`
          : `Đã cô lập thành công ${questionIds.length} câu hỏi khỏi kho đề trực tiếp!`,
        "success"
      );
      setQuarantineModal(null);
    } catch (err: any) {
      console.error("Quarantine error:", err);
      showToast(err.message || "Lỗi khi cô lập câu hỏi.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const openSingleQuarantineModal = (report: QuestionReport) => {
    setQuarantineModal({
      isOpen: true,
      reportIds: [report.id],
      questionIds: [report.questionId],
      reason: getQuarantineReasonFromIssue(report.issueType),
      notes: report.description
        ? `Phản ánh từ thí sinh: "${report.description}"`
        : "Cần kiểm tra và thẩm định câu hỏi",
    });
  };

  const openBulkQuarantineModal = () => {
    const ids = Array.from(selectedReportIds);
    const qIds = Array.from(
      new Set(ids.map((id) => reports.find((r) => r.id === id)?.questionId || "").filter(Boolean))
    );
    setQuarantineModal({
      isOpen: true,
      reportIds: ids,
      questionIds: qIds,
      reason: "pending_review",
      notes: `Cô lập hàng loạt ${qIds.length} câu hỏi theo phản ánh của thí sinh`,
    });
  };

  const openBulkResolveModal = () => {
    setBulkResolveModal({
      isOpen: true,
      reportIds: Array.from(selectedReportIds),
      notes: "Đã kiểm tra và cập nhật câu hỏi.",
    });
  };

  const handleBulkReject = () => {
    const count = selectedReportIds.size;
    if (window.confirm(`Xác nhận BÁC BỎ ${count} phản ánh đã chọn?\n\n(Đề bài đã chuẩn, phản ánh không chính xác)`)) {
      handleOptimisticUpdateStatus(
        Array.from(selectedReportIds),
        "REJECTED",
        "Đề bài đã chuẩn, phản ánh không chính xác."
      );
    }
  };

  const handleOpenEditQuestion = async (report: QuestionReport) => {
    try {
      let q: BankQuestion | null = null;
      const res = await fetch(`/api/questions/${encodeURIComponent(report.questionId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.id) {
          q = data;
        }
      }

      if (!q) {
        const searchRes = await fetch(`/api/questions?search=${encodeURIComponent(report.questionId)}&limit=1`);
        if (searchRes.ok) {
          const sData = await searchRes.json();
          if (sData.questions && sData.questions.length > 0) {
            q = sData.questions[0];
          }
        }
      }

      if (!q) {
        q = {
          id: report.questionId,
          section: "quantitative",
          type: "multiple-choice",
          text: report.questionSnippet || "Đang tải nội dung câu hỏi...",
          correctAnswerId: "opt-A",
          createdAt: new Date().toISOString(),
        };
      }

      setActiveReportForEdit(report);
      setEditingQuestion(q);
    } catch (err) {
      console.error("Failed to open question edit modal:", err);
      showToast("Lỗi khi mở trình chỉnh sửa câu hỏi.", "error");
    }
  };

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (selectedStatus !== "ALL" && r.status !== selectedStatus) {
        return false;
      }
      if (selectedIssueType !== "ALL" && r.issueType !== selectedIssueType) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchId = r.questionId.toLowerCase().includes(query);
        const matchExam = r.examTitle?.toLowerCase().includes(query) || r.examId.toLowerCase().includes(query);
        const matchStudent = r.studentName?.toLowerCase().includes(query);
        const matchDesc = r.description.toLowerCase().includes(query);
        if (!matchId && !matchExam && !matchStudent && !matchDesc) {
          return false;
        }
      }
      return true;
    });
  }, [reports, selectedStatus, selectedIssueType, searchQuery]);

  // Multi-select helpers
  const handleToggleSelect = (id: string) => {
    setSelectedReportIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const isAllFilteredSelected =
    filteredReports.length > 0 && filteredReports.every((r) => selectedReportIds.has(r.id));

  const isSomeFilteredSelected =
    filteredReports.some((r) => selectedReportIds.has(r.id)) && !isAllFilteredSelected;

  const handleToggleSelectAll = () => {
    if (isAllFilteredSelected) {
      setSelectedReportIds(new Set());
    } else {
      const allIds = new Set(filteredReports.map((r) => r.id));
      setSelectedReportIds(allIds);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 pb-28">
      {/* Toast Notification Container */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 max-w-md animate-in slide-in-from-top-3 fade-in duration-200">
          <div
            className={`p-4 rounded-2xl shadow-xl border flex items-center gap-3 ${
              toast.type === "success"
                ? "bg-slate-900 text-emerald-300 border-emerald-500/30"
                : toast.type === "error"
                ? "bg-slate-900 text-rose-300 border-rose-500/30"
                : "bg-slate-900 text-slate-100 border-slate-700"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : toast.type === "error" ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <Sparkles className="w-5 h-5 text-blue-400 shrink-0" />
            )}
            <p className="text-xs font-semibold leading-relaxed text-white">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="p-1 hover:bg-white/10 rounded-lg text-white/60 hover:text-white shrink-0 ml-auto cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Banner / Breadcrumb */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <span>Hệ thống Quản trị</span>
            <span>/</span>
            <span className="text-slate-800">Báo lỗi câu hỏi</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </span>
            Hộp Thư Báo Lỗi Câu Hỏi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Tiếp nhận và xử lý sự cố đề thi từ phòng thi của thí sinh theo chuẩn Khảo thí HSA.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchReports(false)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs shadow-2xs transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span>Đồng bộ</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setSelectedStatus("ALL")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedStatus === "ALL"
              ? "bg-slate-900 text-white border-slate-900 shadow-xs"
              : "bg-white text-slate-900 border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-xs"
          } space-y-1`}
        >
          <div className={`text-xs font-bold uppercase tracking-wider ${selectedStatus === "ALL" ? "text-slate-300" : "text-slate-500"}`}>
            Tổng báo cáo
          </div>
          <div className="text-2xl font-black">{stats.total}</div>
          <div className={`text-[11px] ${selectedStatus === "ALL" ? "text-slate-300" : "text-slate-400"}`}>
            Toàn bộ phản ánh đã ghi nhận
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus("PENDING")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
            selectedStatus === "PENDING"
              ? "bg-rose-600 text-white border-rose-600 shadow-xs"
              : "bg-white text-rose-700 border-rose-200 hover:border-rose-300 shadow-2xs hover:shadow-xs"
          } space-y-1`}
        >
          {stats.pending > 0 && (
            <div className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${selectedStatus === "PENDING" ? "bg-white" : "bg-rose-500 animate-ping"}`} />
          )}
          <div className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${selectedStatus === "PENDING" ? "text-rose-100" : "text-rose-600"}`}>
            <span className={`w-2 h-2 rounded-full ${selectedStatus === "PENDING" ? "bg-white" : "bg-rose-500"}`} />
            Chờ xử lý
          </div>
          <div className={`text-2xl font-black ${selectedStatus === "PENDING" ? "text-white" : "text-rose-600"}`}>{stats.pending}</div>
          <div className={`text-[11px] font-medium ${selectedStatus === "PENDING" ? "text-rose-100" : "text-rose-700/70"}`}>
            Cần ban khảo thí rà soát
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus("IN_REVIEW")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedStatus === "IN_REVIEW"
              ? "bg-blue-600 text-white border-blue-600 shadow-xs"
              : "bg-white text-blue-700 border-blue-200 hover:border-blue-300 shadow-2xs hover:shadow-xs"
          } space-y-1`}
        >
          <div className={`text-xs font-bold uppercase tracking-wider ${selectedStatus === "IN_REVIEW" ? "text-blue-100" : "text-blue-600"}`}>
            Đang xem xét
          </div>
          <div className={`text-2xl font-black ${selectedStatus === "IN_REVIEW" ? "text-white" : "text-blue-700"}`}>{stats.inReview}</div>
          <div className={`text-[11px] ${selectedStatus === "IN_REVIEW" ? "text-blue-100" : "text-slate-400"}`}>
            Đang được biên tập viên kiểm tra
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus("RESOLVED")}
          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedStatus === "RESOLVED"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
              : "bg-white text-emerald-700 border-emerald-200 hover:border-emerald-300 shadow-2xs hover:shadow-xs"
          } space-y-1`}
        >
          <div className={`text-xs font-bold uppercase tracking-wider ${selectedStatus === "RESOLVED" ? "text-emerald-100" : "text-emerald-600"}`}>
            Đã khắc phục
          </div>
          <div className={`text-2xl font-black ${selectedStatus === "RESOLVED" ? "text-white" : "text-emerald-700"}`}>{stats.resolved}</div>
          <div className={`text-[11px] ${selectedStatus === "RESOLVED" ? "text-emerald-100" : "text-slate-400"}`}>
            Đã cập nhật câu hỏi vào ngân hàng
          </div>
        </button>
      </div>

      {/* Filter, Search & Bulk Select Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3.5">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100">
          {[
            { id: "ALL", label: "Tất cả", count: stats.total },
            { id: "PENDING", label: "Chờ xử lý", count: stats.pending, alert: stats.pending > 0 },
            { id: "IN_REVIEW", label: "Đang xem xét", count: stats.inReview },
            { id: "RESOLVED", label: "Đã khắc phục", count: stats.resolved },
            { id: "REJECTED", label: "Bác bỏ", count: stats.rejected },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedStatus(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                selectedStatus === tab.id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  selectedStatus === tab.id
                    ? "bg-slate-700 text-slate-200"
                    : tab.alert
                    ? "bg-rose-100 text-rose-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Issue Type & Search Inputs */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo mã câu hỏi, tên thí sinh, tiêu đề đề thi hoặc từ khóa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-hidden text-slate-800 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 shrink-0">Loại lỗi:</span>
            <select
              value={selectedIssueType}
              onChange={(e) => setSelectedIssueType(e.target.value)}
              className="text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-hidden"
            >
              <option value="ALL">Tất cả loại lỗi</option>
              <option value="WRONG_QUESTION">Sai đề bài / Thiếu dữ kiện</option>
              <option value="WRONG_ANSWER">Sai đáp án / Không có key</option>
              <option value="LATEX_OR_IMAGE_ERROR">Lỗi LaTeX / Mờ ảnh</option>
              <option value="AMBIGUOUS">Đề gây hiểu lầm / Trùng đáp án</option>
              <option value="OTHER">Lỗi khác</option>
            </select>
          </div>
        </div>

        {/* Master Selection Row */}
        {filteredReports.length > 0 && (
          <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleToggleSelectAll}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-700 font-bold transition-colors cursor-pointer select-none"
              >
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                    isAllFilteredSelected
                      ? "bg-blue-600 border-blue-600 text-white"
                      : isSomeFilteredSelected
                      ? "bg-blue-100 border-blue-400 text-blue-600"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isAllFilteredSelected ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : isSomeFilteredSelected ? (
                    <div className="w-2 h-0.5 bg-blue-600 rounded-full" />
                  ) : null}
                </div>
                <span>
                  {isAllFilteredSelected
                    ? "Bỏ chọn tất cả"
                    : `Chọn tất cả (${filteredReports.length} câu)`}
                </span>
              </button>

              {selectedReportIds.size > 0 && (
                <span className="text-[11px] text-blue-700 font-bold bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  Đang chọn {selectedReportIds.size} câu
                </span>
              )}
            </div>

            <span className="text-[11px] text-slate-400 hidden md:inline">
              Mẹo: Chọn nhiều câu để thao tác &ldquo;Đã khắc phục&rdquo; hoặc &ldquo;Cô lập&rdquo; đồng loạt không reload trang
            </span>
          </div>
        )}
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-600">Đang tải danh sách báo lỗi đề thi...</p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-700">Không tìm thấy báo cáo lỗi nào</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Không có vé báo cáo nào phù hợp với bộ lọc hiện tại. Tất cả đề thi đang vận hành ổn định!
            </p>
          </div>
        ) : (
          filteredReports.map((report) => {
            const issueCfg = ISSUE_TYPE_CONFIG[report.issueType] || ISSUE_TYPE_CONFIG.OTHER;
            const statusCfg = STATUS_CONFIG[report.status] || STATUS_CONFIG.PENDING;
            const isSelected = selectedReportIds.has(report.id);
            const isBeingUpdated = updatingId === report.id;

            return (
              <div
                key={report.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden p-5 space-y-4 ${
                  isSelected
                    ? "border-blue-400 ring-2 ring-blue-500/15 shadow-md bg-blue-50/[0.03]"
                    : "border-slate-200/90 shadow-2xs hover:shadow-xs hover:border-slate-300"
                }`}
              >
                {/* Header Row */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {/* Individual Checkbox */}
                    <button
                      type="button"
                      onClick={() => handleToggleSelect(report.id)}
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? "bg-blue-600 border-blue-600 text-white shadow-2xs"
                          : "border-slate-300 hover:border-slate-400 bg-white"
                      }`}
                      title={isSelected ? "Bỏ chọn" : "Chọn câu hỏi này"}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${issueCfg.badgeClass}`}>
                      {issueCfg.label}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${statusCfg.badgeClass}`}>
                      {statusCfg.label}
                    </span>
                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(report.createdAt).toLocaleString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Copy Question ID */}
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold">
                      <span className="text-slate-400 text-[10px] select-none uppercase">ID:</span>
                      <span>{report.questionId}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(report.questionId);
                          setCopiedId(report.questionId);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="p-0.5 rounded hover:bg-slate-200 text-slate-500 cursor-pointer ml-1"
                        title="Sao chép Question ID"
                      >
                        {copiedId === report.questionId ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Metadata details */}
                <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                  {report.examTitle && (
                    <div className="flex items-center gap-1.5 font-medium">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Đề thi: <strong className="text-slate-700">{report.examTitle}</strong>
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 font-medium">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Thí sinh: <strong className="text-slate-700">{report.studentName || "Thí sinh"}</strong>
                    </span>
                  </div>
                </div>

                {/* Student Feedback Quote */}
                <div className="bg-rose-50/50 border border-rose-100/90 rounded-xl p-3.5 text-xs space-y-1">
                  <div className="font-bold text-rose-900 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-rose-500" />
                    Nội dung thí sinh phản ánh:
                  </div>
                  <p className="text-slate-800 leading-relaxed font-medium pl-5 italic">
                    &ldquo;{report.description}&rdquo;
                  </p>
                </div>

                {/* Question Preview Snippet */}
                {report.questionSnippet && (
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs space-y-1.5">
                    <div className="font-bold text-slate-600 uppercase text-[10px] tracking-wider flex items-center gap-1">
                      <Eye className="w-3 h-3 text-slate-400" />
                      Trích đoạn đề bài:
                    </div>
                    <div className="prose prose-xs max-w-none text-slate-800 font-medium line-clamp-3">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
                        components={{
                          img: () => null,
                        }}
                      >
                        {preprocessLatex(
                          (report.questionSnippet || "")
                            .replace(/!\[[\s\S]*?\]\([^)]+\)\s*/gi, "")
                            .replace(/<img[^>]*\/?>\s*/gi, "")
                            .trim()
                        )}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}

                {/* Resolution Notes (if any) */}
                {report.resolutionNotes && (
                  <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3 text-xs text-emerald-900 space-y-1">
                    <div className="font-bold flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Ghi chú khắc phục:
                    </div>
                    <p className="text-emerald-800 pl-4.5">{report.resolutionNotes}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    {/* 1-Click Launch Edit Modal */}
                    <button
                      type="button"
                      onClick={() => handleOpenEditQuestion(report)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer"
                      title="Mở QuestionEditModal để chỉnh sửa đề bài, đáp án hoặc hình vẽ ngay lập tức"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Sửa câu hỏi ngay</span>
                    </button>

                    {/* Quarantine / Isolate Question Modal Trigger */}
                    <button
                      type="button"
                      disabled={isBeingUpdated}
                      onClick={() => openSingleQuarantineModal(report)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                      title="Mở cửa sổ xác nhận cô lập câu hỏi này khỏi kho đề trực tiếp"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                      <span>Cô lập câu hỏi</span>
                    </button>
                  </div>

                  {/* Status Transition Actions */}
                  <div className="flex items-center gap-2">
                    {report.status !== "IN_REVIEW" && report.status !== "RESOLVED" && (
                      <button
                        type="button"
                        disabled={isBeingUpdated}
                        onClick={() => handleUpdateStatus(report.id, "IN_REVIEW")}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isBeingUpdated ? "Đang lưu..." : "Đang xem xét"}
                      </button>
                    )}

                    {report.status !== "RESOLVED" && (
                      <button
                        type="button"
                        disabled={isBeingUpdated}
                        onClick={() => {
                          setResolvingReportId(report.id);
                          setResolutionText("Đã kiểm tra và cập nhật câu hỏi.");
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isBeingUpdated ? "Đang lưu..." : "Đã khắc phục"}</span>
                      </button>
                    )}

                    {report.status !== "REJECTED" && (
                      <button
                        type="button"
                        disabled={isBeingUpdated}
                        onClick={() =>
                          handleUpdateStatus(report.id, "REJECTED", "Đề bài đã chuẩn, phản ánh không chính xác.")
                        }
                        className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                        title="Bác bỏ báo lỗi nếu đề bài hoàn toàn chuẩn xác"
                      >
                        Bác bỏ
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Floating Batch Action Bar */}
      {selectedReportIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-2xl w-full px-4 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="bg-slate-900/95 backdrop-blur-md text-white border border-slate-700/80 shadow-2xl rounded-2xl p-3 px-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center font-bold text-blue-400 text-xs">
                {selectedReportIds.size}
              </div>
              <div className="text-xs">
                <span className="font-bold text-white">Đã chọn {selectedReportIds.size} câu hỏi</span>
                <span className="text-slate-400 ml-2 hidden sm:inline">Chọn thao tác hàng loạt:</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openBulkResolveModal}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Đã khắc phục</span>
              </button>

              <button
                type="button"
                onClick={openBulkQuarantineModal}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Cô lập</span>
              </button>

              <button
                type="button"
                onClick={handleBulkReject}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>Bác bỏ</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedReportIds(new Set())}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer ml-1"
                title="Bỏ chọn tất cả"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screen Xác Nhận Cô Lập Modal (Quarantine Confirmation Modal) */}
      {quarantineModal && quarantineModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            if (!updatingId) setQuarantineModal(null);
          }}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-5 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Xác nhận cô lập câu hỏi
                  </h3>
                  <p className="text-xs text-slate-500">
                    Chuyển câu hỏi vào Trạm Cách Ly để kiểm định học thuật
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={() => setQuarantineModal(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Questions Badges */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                <span>Câu hỏi mục tiêu:</span>
                <span className="font-semibold text-amber-600 font-mono">
                  {quarantineModal.questionIds.length} câu
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200">
                {quarantineModal.questionIds.map((qId) => (
                  <span
                    key={qId}
                    className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-mono text-[11px] font-bold shadow-2xs"
                  >
                    {qId}
                  </span>
                ))}
              </div>
            </div>

            {/* Impact Warning Notice */}
            <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-3.5 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-950">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Cơ chế bảo vệ khảo thí:
              </div>
              <p className="text-amber-800 leading-relaxed pl-5">
                Các câu hỏi này sẽ được <strong>ẩn ngay lập tức khỏi toàn bộ đề thi trực tiếp</strong> của học sinh. Thí sinh làm bài thi sẽ không bị gián đoạn hay mất điểm oan.
              </p>
            </div>

            {/* Reason Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                Phân loại lý do cách ly:
              </label>
              <select
                value={quarantineModal.reason}
                onChange={(e) =>
                  setQuarantineModal((prev) => (prev ? { ...prev, reason: e.target.value } : null))
                }
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-hidden"
              >
                <option value="wrong_question">Sai đề bài / Thiếu dữ kiện bài toán</option>
                <option value="missing_figure">Thiếu hình vẽ minh họa / Mờ ảnh / Lỗi KaTeX</option>
                <option value="wrong_answer">Sai đáp án / Không có key chuẩn</option>
                <option value="pending_review">Chờ thẩm định học thuật tổng thể</option>
              </select>
            </div>

            {/* Notes Textarea */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                Ghi chú khảo thí &amp; hướng khắc phục:
              </label>
              <textarea
                value={quarantineModal.notes}
                onChange={(e) =>
                  setQuarantineModal((prev) => (prev ? { ...prev, notes: e.target.value } : null))
                }
                rows={3}
                placeholder="Nhập ghi chú cho đội ngũ biên tập viên (ví dụ: cần vẽ lại hình chóp S.ABCD, kiểm tra tham số m...)"
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 outline-hidden"
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={() => setQuarantineModal(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={() =>
                  handleExecuteQuarantine(
                    quarantineModal.reportIds,
                    quarantineModal.questionIds,
                    quarantineModal.reason,
                    quarantineModal.notes
                  )
                }
                className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>
                  {updatingId === "quarantine-modal"
                    ? "Đang lưu..."
                    : `Xác nhận cô lập (${quarantineModal.questionIds.length} câu)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Resolve Modal */}
      {bulkResolveModal && bulkResolveModal.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            if (!updatingId) setBulkResolveModal(null);
          }}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Xác nhận đã khắc phục hàng loạt
                </h3>
                <p className="text-xs text-slate-500">
                  Áp dụng cho {bulkResolveModal.reportIds.length} câu hỏi đã chọn
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Ghi chú khắc phục chung:
              </label>
              <textarea
                value={bulkResolveModal.notes}
                onChange={(e) =>
                  setBulkResolveModal((prev) => (prev ? { ...prev, notes: e.target.value } : null))
                }
                rows={3}
                placeholder="Ví dụ: Đã kiểm tra và cập nhật đề bài / đáp án chuẩn vào ngân hàng câu hỏi."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={() => setBulkResolveModal(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={async () => {
                  await handleOptimisticUpdateStatus(
                    bulkResolveModal.reportIds,
                    "RESOLVED",
                    bulkResolveModal.notes.trim()
                  );
                  setBulkResolveModal(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  {updatingId === "bulk"
                    ? "Đang lưu..."
                    : `Xác nhận hoàn thành (${bulkResolveModal.reportIds.length} câu)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Single Resolve Modal */}
      {resolvingReportId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            if (!updatingId) setResolvingReportId(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Xác nhận đã khắc phục lỗi
            </h3>
            <p className="text-xs text-slate-500">
              Vui lòng nhập ghi chú xử lý để lưu vào lịch sử khảo thí:
            </p>
            <textarea
              value={resolutionText}
              onChange={(e) => setResolutionText(e.target.value)}
              rows={3}
              placeholder="Ví dụ: Đã sửa lại đáp án đúng là B, cập nhật ảnh đồ thị hàm số..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-hidden"
            />
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={() => setResolvingReportId(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={async () => {
                  await handleOptimisticUpdateStatus([resolvingReportId], "RESOLVED", resolutionText.trim());
                  setResolvingReportId(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                {updatingId === resolvingReportId ? "Đang cập nhật..." : "Xác nhận hoàn thành"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1-Click QuestionEditModal */}
      {editingQuestion && (
        <QuestionEditModal
          question={editingQuestion}
          isOpen={Boolean(editingQuestion)}
          onClose={() => {
            setEditingQuestion(null);
            setActiveReportForEdit(null);
          }}
          onSave={async (updatedQ) => {
            if (activeReportForEdit) {
              await handleOptimisticUpdateStatus(
                [activeReportForEdit.id],
                activeReportForEdit.status === "PENDING" ? "RESOLVED" : activeReportForEdit.status,
                activeReportForEdit.resolutionNotes ||
                  "Đã chỉnh sửa và khắc phục câu hỏi trực tiếp qua QuestionEditModal.",
                updatedQ?.text
              );
            }
            setEditingQuestion(null);
            setActiveReportForEdit(null);
          }}
        />
      )}
    </div>
  );
}
