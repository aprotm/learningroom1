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

  // Edit Modal Integration
  const [editingQuestion, setEditingQuestion] = useState<BankQuestion | null>(null);
  const [activeReportForEdit, setActiveReportForEdit] = useState<QuestionReport | null>(null);
  const [resolvingReportId, setResolvingReportId] = useState<string | null>(null);
  const [resolutionText, setResolutionText] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/reports");
      const data = await res.json();
      if (data.success) {
        setReports(data.reports || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load reports:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Escape key handler for resolving modal
  useEffect(() => {
    if (!resolvingReportId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setResolvingReportId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [resolvingReportId]);

  const handleUpdateStatus = async (id: string, status: ReportStatus, notes?: string, questionSnippet?: string) => {
    try {
      setUpdatingId(id);
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, resolutionNotes: notes, questionSnippet }),
      });
      if (res.ok) {
        await fetchReports();
      } else {
        const data = await res.json();
        alert(data.error || "Không thể cập nhật trạng thái báo cáo.");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Lỗi kết nối khi cập nhật trạng thái báo cáo.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenEditQuestion = async (report: QuestionReport) => {
    try {
      // 1. Try fetching directly by questionId
      let q: BankQuestion | null = null;
      const res = await fetch(`/api/questions/${encodeURIComponent(report.questionId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.id) {
          q = data;
        }
      }

      // 2. Fallback: search in central bank
      if (!q) {
        const searchRes = await fetch(`/api/questions?search=${encodeURIComponent(report.questionId)}&limit=1`);
        if (searchRes.ok) {
          const sData = await searchRes.json();
          if (sData.questions && sData.questions.length > 0) {
            q = sData.questions[0];
          }
        }
      }

      // 3. Fallback: build minimal question from report snippet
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
    }
  };

  const handleQuarantineQuestion = async (report: QuestionReport) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn CÔ LẬP câu hỏi [${report.questionId}]?\n\nCâu hỏi này sẽ bị ẩn ngay lập tức khỏi toàn bộ đề thi của thí sinh để phục vụ sửa lỗi.`
      )
    ) {
      return;
    }
    try {
      setUpdatingId(report.id);
      const res = await fetch("/api/admin/studio/quarantine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quarantine",
          questionId: report.questionId,
          reason: "pending_review",
          reasonText: report.description,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        await handleUpdateStatus(
          report.id,
          "IN_REVIEW",
          `[ĐÃ CÔ LẬP] Tự động ẩn khỏi kho đề thi để thẩm định sửa chữa (${new Date().toLocaleTimeString("vi-VN")}).`
        );
        alert(`Đã cô lập thành công câu hỏi ${report.questionId}! Thí sinh sẽ không còn gặp câu hỏi này nữa.`);
      } else {
        alert(data.error || "Không thể cô lập câu hỏi.");
      }
    } catch (err) {
      console.error("Failed to quarantine question:", err);
      alert("Lỗi kết nối khi cô lập câu hỏi.");
    } finally {
      setUpdatingId(null);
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

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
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
            onClick={fetchReports}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs shadow-2xs transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span>Làm mới</span>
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

      {/* Filter and Search Bar */}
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
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                selectedStatus === tab.id
                  ? "bg-slate-700 text-slate-200"
                  : tab.alert
                  ? "bg-rose-100 text-rose-700"
                  : "bg-slate-100 text-slate-600"
              }`}>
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

            return (
              <div
                key={report.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-all overflow-hidden p-5 space-y-4"
              >
                {/* Header Row */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2 flex-wrap">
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
                      <span>Đề thi: <strong className="text-slate-700">{report.examTitle}</strong></span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 font-medium">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Thí sinh: <strong className="text-slate-700">{report.studentName || "Thí sinh"}</strong></span>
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

                    {/* Quarantine / Isolate Question from Candidate Pools */}
                    <button
                      type="button"
                      disabled={updatingId !== null}
                      onClick={() => handleQuarantineQuestion(report)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                      title="Ẩn ngay câu hỏi này khỏi toàn bộ kho đề thi của học sinh"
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
                        disabled={updatingId !== null}
                        onClick={() => handleUpdateStatus(report.id, "IN_REVIEW")}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {updatingId === report.id ? "Đang lưu..." : "Đang xem xét"}
                      </button>
                    )}

                    {report.status !== "RESOLVED" && (
                      <button
                        type="button"
                        disabled={updatingId !== null}
                        onClick={() => {
                          setResolvingReportId(report.id);
                          setResolutionText("Đã kiểm tra và cập nhật câu hỏi.");
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{updatingId === report.id ? "Đang lưu..." : "Đã khắc phục"}</span>
                      </button>
                    )}

                    {report.status !== "REJECTED" && (
                      <button
                        type="button"
                        disabled={updatingId !== null}
                        onClick={() => handleUpdateStatus(report.id, "REJECTED", "Đề bài đã chuẩn, phản ánh không chính xác.")}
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

      {/* Quick Resolution Prompt Modal */}
      {resolvingReportId && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => {
            if (!updatingId) setResolvingReportId(null);
          }}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4"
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
                  await handleUpdateStatus(resolvingReportId, "RESOLVED", resolutionText.trim());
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
              await handleUpdateStatus(
                activeReportForEdit.id,
                activeReportForEdit.status === "PENDING" ? "RESOLVED" : activeReportForEdit.status,
                activeReportForEdit.resolutionNotes || "Đã chỉnh sửa và khắc phục câu hỏi trực tiếp qua QuestionEditModal.",
                updatedQ?.text
              );
            } else {
              await fetchReports();
            }
            setEditingQuestion(null);
            setActiveReportForEdit(null);
          }}
        />
      )}
    </div>
  );
}
