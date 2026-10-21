"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { ExamSummary, Exam, ExamCategory } from "@/types/exam";
import { 
  Search, 
  Plus, 
  Trash2, 
  Eye, 
  Upload, 
  FileText, 
  Clock, 
  Layers, 
  BookOpen, 
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Shuffle,
  Copy,
  Check,
  Download,
  LayoutGrid,
  List,
  Sparkles,
  ArrowUpDown,
  ChevronRight,
  Play,
  Compass,
  ShieldCheck,
  Flame,
  Zap,
  RefreshCw,
  BarChart2,
  Filter,
  X,
  Calendar,
  SlidersHorizontal,
  HelpCircle,
  Wrench
} from "lucide-react";
import { ExamAutoFillModal } from "@/components/admin/ExamAutoFillModal";

export default function AdminExamsPage() {
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "title" | "questions" | "duration">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  
  // Modals & Active states
  const [inspectingExamId, setInspectingExamId] = useState<string | null>(null);
  const [inspectingExam, setInspectingExam] = useState<Exam | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isAutoFillModalOpen, setIsAutoFillModalOpen] = useState(false);
  const [fixingExamId, setFixingExamId] = useState<string | null>(null);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/exams");
      if (res.ok) {
        const data = await res.json();
        setExams(data);
      }
    } catch (err) {
      console.error("Error loading exams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  // Inspect Exam Modal Fetch
  const handleOpenInspect = async (id: string) => {
    setInspectingExamId(id);
    setLoadingDetail(true);
    try {
      const res = await fetch(`/api/exams/${id}`);
      if (res.ok) {
        const data: Exam = await res.json();
        setInspectingExam(data);
      }
    } catch (err) {
      console.error("Error inspecting exam:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseInspect = () => {
    setInspectingExamId(null);
    setInspectingExam(null);
  };

  // Copy Exam ID to Clipboard
  const handleCopyId = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Export Exam as JSON
  const handleExportJson = (exam: Exam | ExamSummary, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exam, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${exam.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Delete Exam
  const handleDelete = async (id: string, title: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!window.confirm(`Bạn có chắc chắn muốn xóa đề thi:\n"${title}" (ID: ${id})?\n\nHành động này sẽ xóa vĩnh viễn đề khỏi hệ thống.`)) {
      return;
    }

    try {
      setDeletingId(id);
      const res = await fetch(`/api/exams/${id}`, { method: "DELETE" });
      if (res.ok) {
        setExams(prev => prev.filter(e => e.id !== id));
        if (inspectingExamId === id) {
          handleCloseInspect();
        }
      } else {
        alert("Có lỗi xảy ra khi xóa đề thi.");
      }
    } catch (err) {
      alert("Lỗi kết nối khi xóa đề thi.");
    } finally {
      setDeletingId(null);
    }
  };

  // Quick Auto-Fix Exam
  const handleQuickFixExam = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      setFixingExamId(id);
      const res = await fetch("/api/admin/exams/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId: id }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        fetchExams();
      } else {
        alert(data.error || "Không thể vá đề thi.");
      }
    } catch {
      alert("Lỗi kết nối khi vá đề thi.");
    } finally {
      setFixingExamId(null);
    }
  };

  // Statistics calculation
  const stats = useMemo(() => {
    const total = exams.length;
    const fullCount = exams.filter(e => e.category === "full").length;
    const sectionCount = exams.filter(e => e.category !== "full").length;
    const emptyCount = exams.filter(e => e.totalQuestions === 0).length;
    const totalQuestionsSum = exams.reduce((acc, e) => acc + (e.totalQuestions || 0), 0);
    return { total, fullCount, sectionCount, emptyCount, totalQuestionsSum };
  }, [exams]);

  // Filtering & Sorting
  const filteredExams = useMemo(() => {
    return exams.filter(exam => {
      // Search match
      const query = search.toLowerCase().trim();
      const matchSearch = !query || 
        exam.title.toLowerCase().includes(query) || 
        exam.id.toLowerCase().includes(query) ||
        (exam.description && exam.description.toLowerCase().includes(query));

      if (!matchSearch) return false;

      // Category filter
      if (selectedCategory === "all") return true;
      if (selectedCategory === "empty") return exam.totalQuestions === 0;
      if (selectedCategory === "incomplete") {
        const target = exam.category === "full" ? 150 : 50;
        return exam.totalQuestions > 0 && exam.totalQuestions < target;
      }
      return exam.category === selectedCategory;
    }).sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "questions") return (b.totalQuestions || 0) - (a.totalQuestions || 0);
      if (sortBy === "duration") return (b.durationMinutes || 0) - (a.durationMinutes || 0);
      // default "newest"
      return (new Date(b.createdAt || 0).getTime()) - (new Date(a.createdAt || 0).getTime());
    });
  }, [exams, search, selectedCategory, sortBy]);

  // Helper for Category Metadata
  const getCategoryMeta = (category: ExamCategory) => {
    switch (category) {
      case "full":
        return {
          label: "Full HSA 150 câu",
          target: 150,
          bg: "bg-blue-50 text-blue-700 border-blue-200",
          badgeBg: "bg-blue-600 text-white",
          dotColor: "bg-blue-500",
          icon: ShieldCheck
        };
      case "quantitative":
        return {
          label: "Định lượng (Toán)",
          target: 50,
          bg: "bg-sky-50 text-sky-700 border-sky-200",
          badgeBg: "bg-sky-600 text-white",
          dotColor: "bg-sky-500",
          icon: Zap
        };
      case "qualitative":
        return {
          label: "Định tính (Văn học)",
          target: 50,
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          badgeBg: "bg-emerald-600 text-white",
          dotColor: "bg-emerald-500",
          icon: BookOpen
        };
      case "science":
        return {
          label: "Khoa học (KHTN/KHXH)",
          target: 50,
          bg: "bg-purple-50 text-purple-700 border-purple-200",
          badgeBg: "bg-purple-600 text-white",
          dotColor: "bg-purple-500",
          icon: Compass
        };
      case "english":
        return {
          label: "Tiếng Anh",
          target: 50,
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          badgeBg: "bg-amber-600 text-white",
          dotColor: "bg-amber-500",
          icon: Sparkles
        };
      default:
        return {
          label: "Đề thi chung",
          target: 150,
          bg: "bg-slate-50 text-slate-700 border-slate-200",
          badgeBg: "bg-slate-700 text-white",
          dotColor: "bg-slate-500",
          icon: FileText
        };
    }
  };

  const incompleteCount = useMemo(() => {
    return exams.filter((e) => {
      const meta = getCategoryMeta(e.category);
      return (e.totalQuestions || 0) < meta.target;
    }).length;
  }, [exams]);

  return (
    <div className="space-y-6 pb-16">
      
      {/* 1. Header Banner & Quick Action Launchpad */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white p-6 sm:p-8 shadow-xl border border-slate-800">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              HSA Question Bank Manager v2.5
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Kho Đề Thi Chuẩn Cấu Trúc ĐHQGHN
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Quản lý danh sách đề thi, tạo đề mới và nhập liệu câu hỏi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsAutoFillModalOpen(true)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all backdrop-blur-xs cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                incompleteCount > 0
                  ? "bg-amber-500/25 hover:bg-amber-500/40 border-amber-400 text-amber-200 shadow-md shadow-amber-500/20"
                  : "bg-white/10 hover:bg-white/20 border-white/15 text-white"
              }`}
            >
              <Wrench className="w-4 h-4 text-amber-400" />
              <span>Vá Đề Thiếu Câu</span>
              {incompleteCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                  {incompleteCount}
                </span>
              )}
            </button>

            <Link
              href="/admin/import"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition-all backdrop-blur-xs cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              Import OCR
            </Link>

            <Link
              href="/admin/exams/generate"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs font-bold transition-all backdrop-blur-xs cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <Shuffle className="w-4 h-4 text-amber-400" />
              Sinh Đề Tự Động
            </Link>

            <Link
              href="/admin/exams/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-blue-500/25 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              Thêm Đề Mới (JSON)
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics & Health Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Exams */}
        <div 
          onClick={() => setSelectedCategory("all")}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            selectedCategory === "all"
              ? "bg-blue-50/80 border-blue-400 shadow-xs ring-2 ring-blue-500/20"
              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              Tổng kho
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black text-slate-900">{stats.total}</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">
              Đề thi đã xuất bản ({stats.totalQuestionsSum.toLocaleString()} câu hỏi)
            </div>
          </div>
        </div>

        {/* Full 150 Exams */}
        <div 
          onClick={() => setSelectedCategory("full")}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            selectedCategory === "full"
              ? "bg-indigo-50/80 border-indigo-400 shadow-xs ring-2 ring-indigo-500/20"
              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
              195 Phút
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black text-slate-900">{stats.fullCount}</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">
              Đề Full chuẩn HSA (3 Phần thi)
            </div>
          </div>
        </div>

        {/* Section Modules */}
        <div 
          onClick={() => setSelectedCategory("quantitative")}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            ["quantitative", "qualitative", "science", "english"].includes(selectedCategory)
              ? "bg-emerald-50/80 border-emerald-400 shadow-xs ring-2 ring-emerald-500/20"
              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              Từng phần
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black text-slate-900">{stats.sectionCount}</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">
              Đề luyện phân môn chuyên đề
            </div>
          </div>
        </div>

        {/* Alert / Incomplete Exams */}
        <div 
          onClick={() => setSelectedCategory(stats.emptyCount > 0 ? "empty" : "incomplete")}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            ["empty", "incomplete"].includes(selectedCategory)
              ? "bg-amber-50/80 border-amber-400 shadow-xs ring-2 ring-amber-500/20"
              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              stats.emptyCount > 0 ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              stats.emptyCount > 0 ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"
            }`}>
              {stats.emptyCount > 0 ? "Cần rà soát" : "Sẵn sàng"}
            </span>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-black text-slate-900">{stats.emptyCount}</div>
            <div className="text-xs text-slate-500 font-medium mt-0.5">
              Đề rỗng (0 câu hỏi cần nạp)
            </div>
          </div>
        </div>
      </div>

      {/* 3. Toolbar: Filter Tabs, Search, Sort & View Mode */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-4">
        
        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs font-bold">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
              selectedCategory === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            🌟 Tất cả ({exams.length})
          </button>

          <button
            onClick={() => setSelectedCategory("full")}
            className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
              selectedCategory === "full"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-blue-50 text-blue-700 hover:bg-blue-100"
            }`}
          >
            🛡️ Full 150 câu ({exams.filter(e => e.category === "full").length})
          </button>

          <button
            onClick={() => setSelectedCategory("quantitative")}
            className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
              selectedCategory === "quantitative"
                ? "bg-sky-600 text-white shadow-xs"
                : "bg-sky-50 text-sky-700 hover:bg-sky-100"
            }`}
          >
            📐 Định lượng ({exams.filter(e => e.category === "quantitative").length})
          </button>

          <button
            onClick={() => setSelectedCategory("qualitative")}
            className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
              selectedCategory === "qualitative"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            📖 Định tính ({exams.filter(e => e.category === "qualitative").length})
          </button>

          <button
            onClick={() => setSelectedCategory("science")}
            className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
              selectedCategory === "science"
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-purple-50 text-purple-700 hover:bg-purple-100"
            }`}
          >
            🔬 Khoa học ({exams.filter(e => e.category === "science").length})
          </button>

          <button
            onClick={() => setSelectedCategory("english")}
            className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
              selectedCategory === "english"
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-amber-50 text-amber-700 hover:bg-amber-100"
            }`}
          >
            🌐 Tiếng Anh ({exams.filter(e => e.category === "english").length})
          </button>

          {stats.emptyCount > 0 && (
            <button
              onClick={() => setSelectedCategory("empty")}
              className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer ${
                selectedCategory === "empty"
                  ? "bg-rose-600 text-white shadow-xs"
                  : "bg-rose-50 text-rose-700 hover:bg-rose-100"
              }`}
            >
              ⚠️ Đề 0 câu ({stats.emptyCount})
            </button>
          )}
        </div>

        {/* Search, Sort, View Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên đề, mã đề ID..."
              className="w-full pl-10 pr-9 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            {search && (
              <button 
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {/* Sort Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="newest">Mới nhất</option>
                <option value="title">Tên đề A - Z</option>
                <option value="questions">Số lượng câu hỏi</option>
                <option value="duration">Thời lượng thi</option>
              </select>
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode("grid")}
                title="Chế độ thẻ (Grid)"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-blue-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                title="Chế độ bảng (Table)"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-blue-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={fetchExams}
              title="Tải lại danh sách"
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-blue-600" : ""}`} />
            </button>
          </div>
        </div>

      </div>

      {/* 4. Main Content: Grid View or Table View */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-3xl border border-slate-200 p-6 animate-pulse space-y-4">
              <div className="h-5 bg-slate-200 rounded-lg w-1/3" />
              <div className="h-6 bg-slate-200 rounded-lg w-3/4" />
              <div className="h-4 bg-slate-200 rounded-lg w-1/2" />
              <div className="h-10 bg-slate-100 rounded-2xl" />
            </div>
          ))}
        </div>
      ) : filteredExams.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
            <FileText className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">Không tìm thấy đề thi phù hợp</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Thử tìm kiếm với từ khóa khác hoặc thay đổi bộ lọc chuyên mục bên trên.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => { setSearch(""); setSelectedCategory("all"); }}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Đặt lại bộ lọc
            </button>
            <Link
              href="/admin/exams/generate"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              ⚡ Sinh đề mới từ kho
            </Link>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExams.map((exam) => {
            const meta = getCategoryMeta(exam.category);
            const targetQuestions = meta.target;
            const progressPercent = Math.min(100, Math.round(((exam.totalQuestions || 0) / targetQuestions) * 100));
            const isEmpty = exam.totalQuestions === 0;
            const isFull = progressPercent >= 100;
            const Icon = meta.icon;

            return (
              <div
                key={exam.id}
                className="bg-white rounded-3xl border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden group"
              >
                {/* Card Top Banner / Category */}
                <div className="p-5 pb-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border ${meta.bg}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {meta.label}
                    </span>

                    {/* Copied ID badge */}
                    <button
                      type="button"
                      onClick={(e) => handleCopyId(exam.id, e)}
                      title="Sao chép mã ID đề"
                      className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {copiedId === exam.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>{exam.id}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Title */}
                  <h3 
                    onClick={() => handleOpenInspect(exam.id)}
                    className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug cursor-pointer"
                  >
                    {exam.title}
                  </h3>

                  {/* Description preview */}
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {exam.description || "Bộ đề thi đánh giá năng lực ĐHQGHN biên soạn theo cấu trúc chuẩn năm 2025."}
                  </p>
                </div>

                {/* Card Middle: Metrics & Completeness Progress */}
                <div className="px-5 py-3 bg-slate-50/80 border-y border-slate-100 space-y-3">
                  
                  {/* Meta Specs */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-600 font-medium">
                      <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span>{exam.durationMinutes} phút</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 font-medium">
                      <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{exam.sectionsCount} phần thi</span>
                    </div>
                  </div>

                  {/* Question Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-500">Tiến độ nạp câu hỏi:</span>
                      {isEmpty ? (
                        <span className="text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> 0 câu (Rỗng)
                        </span>
                      ) : isFull ? (
                        <span className="text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> {exam.totalQuestions}/{targetQuestions} câu (100%)
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-amber-600 font-bold">
                            {exam.totalQuestions}/{targetQuestions} câu ({progressPercent}%)
                          </span>
                          <button
                            type="button"
                            disabled={fixingExamId === exam.id}
                            onClick={(e) => handleQuickFixExam(exam.id, e)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Zap className="w-3 h-3" />
                            <span>{fixingExamId === exam.id ? "Đang vá..." : "Vá ngay"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isEmpty
                            ? "w-0"
                            : isFull
                            ? "bg-emerald-500"
                            : "bg-blue-600"
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                </div>

                {/* Card Bottom: Action Toolbar */}
                <div className="p-4 bg-white flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {/* Inspect Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenInspect(exam.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                      title="Xem cấu trúc chi tiết"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      Chi tiết
                    </button>

                    {/* Export JSON */}
                    <button
                      type="button"
                      onClick={(e) => handleExportJson(exam, e)}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      title="Tải về file JSON"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      disabled={deletingId === exam.id}
                      onClick={(e) => handleDelete(exam.id, exam.title, e)}
                      className="p-2 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
                      title="Xóa đề thi"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Go to Exam Room */}
                  <Link
                    href={`/exam/${exam.id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs hover:shadow cursor-pointer"
                  >
                    <span>Vào thi</span>
                    <ExternalLink className="w-3 h-3 opacity-80" />
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-slate-500 uppercase text-[11px] font-bold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Mã Đề (ID)</th>
                  <th className="px-5 py-3.5">Tên Đề Thi</th>
                  <th className="px-5 py-3.5">Phân Loại</th>
                  <th className="px-5 py-3.5">Tiến Độ Câu Hỏi</th>
                  <th className="px-5 py-3.5">Thời Lượng</th>
                  <th className="px-5 py-3.5 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExams.map((exam) => {
                  const meta = getCategoryMeta(exam.category);
                  const targetQuestions = meta.target;
                  const progressPercent = Math.min(100, Math.round(((exam.totalQuestions || 0) / targetQuestions) * 100));
                  const isEmpty = exam.totalQuestions === 0;
                  const isFull = progressPercent >= 100;

                  return (
                    <tr key={exam.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4 font-mono font-bold text-slate-700">
                        <button
                          type="button"
                          onClick={(e) => handleCopyId(exam.id, e)}
                          title="Click để sao chép ID"
                          className="inline-flex items-center gap-1 hover:text-blue-600 cursor-pointer"
                        >
                          {exam.id}
                          {copiedId === exam.id ? (
                            <Check className="w-3 h-3 text-emerald-600 ml-1" />
                          ) : (
                            <Copy className="w-3 h-3 opacity-40 hover:opacity-100 ml-1" />
                          )}
                        </button>
                      </td>

                      <td className="px-5 py-4 max-w-sm">
                        <div 
                          onClick={() => handleOpenInspect(exam.id)}
                          className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer truncate"
                        >
                          {exam.title}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {exam.sectionsCount} phần thi • {exam.description || "Chuẩn cấu trúc HSA"}
                        </div>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${meta.bg}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor}`} />
                          {meta.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 w-48">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className={isEmpty ? "text-rose-600 font-bold" : isFull ? "text-emerald-600" : "text-slate-700"}>
                              {exam.totalQuestions}/{targetQuestions} câu
                            </span>
                            <span className="text-slate-400">{progressPercent}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isEmpty ? "w-0" : isFull ? "bg-emerald-500" : "bg-blue-600"
                              }`}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-700 whitespace-nowrap">
                        {exam.durationMinutes} phút
                      </td>

                      <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenInspect(exam.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold transition-colors cursor-pointer"
                          title="Xem chi tiết đề thi"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          Chi tiết
                        </button>

                        <Link
                          href={`/exam/${exam.id}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold transition-colors cursor-pointer"
                          title="Vào phòng thi sinh"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                          Vào thi
                        </Link>

                        <button
                          type="button"
                          disabled={deletingId === exam.id}
                          onClick={(e) => handleDelete(exam.id, exam.title, e)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition-colors cursor-pointer disabled:opacity-50"
                          title="Xóa đề"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Exam Detail Inspection Modal */}
      {inspectingExamId && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white flex items-start justify-between">
              <div className="space-y-1.5 pr-6">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/30 border border-blue-400/30 text-[11px] font-black uppercase text-blue-200">
                    Chi Tiết Đề Thi (Admin Inspector)
                  </span>
                  <span className="font-mono text-xs text-slate-300">
                    ID: {inspectingExamId}
                  </span>
                </div>
                <h2 className="text-xl font-black text-white leading-snug">
                  {inspectingExam ? inspectingExam.title : "Đang tải thông tin..."}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCloseInspect}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-slate-700">
              {loadingDetail || !inspectingExam ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600" />
                  <p className="text-xs font-bold">Đang phân tích cấu trúc đề thi...</p>
                </div>
              ) : (
                <>
                  {/* Summary Metric Strip */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
                      <Clock className="w-4 h-4 text-blue-600 mx-auto" />
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Thời lượng</div>
                      <div className="text-base font-black text-slate-900">{inspectingExam.durationMinutes} phút</div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
                      <Layers className="w-4 h-4 text-indigo-600 mx-auto" />
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Tổng câu hỏi</div>
                      <div className="text-base font-black text-slate-900">
                        {inspectingExam.totalQuestions || inspectingExam.sections.reduce((acc, s) => acc + (s.questions?.length || 0), 0)} câu
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 mx-auto" />
                      <div className="text-[11px] font-bold text-slate-400 uppercase">Số phần thi</div>
                      <div className="text-base font-black text-slate-900">{inspectingExam.sections?.length || 0} phần</div>
                    </div>
                  </div>

                  {/* Description */}
                  {inspectingExam.description && (
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                        Mô tả & Hướng dẫn:
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                        {inspectingExam.description}
                      </p>
                    </div>
                  )}

                  {/* Sections Breakdown */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
                      <span>Cấu trúc các phần thi ({inspectingExam.sections?.length}):</span>
                      <span className="text-[11px] text-slate-500 font-normal">
                        Chuẩn cấu trúc ĐHQGHN
                      </span>
                    </h4>

                    <div className="space-y-2.5">
                      {inspectingExam.sections?.map((sec, idx) => {
                        const qCount = sec.questions?.length || 0;
                        return (
                          <div
                            key={sec.id || idx}
                            className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-colors space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 text-xs font-black flex items-center justify-center">
                                  {idx + 1}
                                </span>
                                <span className="text-sm font-bold text-slate-900">
                                  {sec.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                                <span>{sec.durationMinutes} phút</span>
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                                  qCount === 0 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                                }`}>
                                  {qCount} câu hỏi
                                </span>
                              </div>
                            </div>

                            {sec.description && (
                              <p className="text-xs text-slate-500 pl-8">
                                {sec.description}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Actions inside Inspector */}
                  <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-2.5">
                    <div className="text-xs font-black text-blue-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Thao tác nhanh cho Quản trị viên:
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/exam/${inspectingExam.id}?mode=exam`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        ⏱️ Làm thử (Chế độ Thi Thử)
                      </Link>

                      <Link
                        href={`/exam/${inspectingExam.id}?mode=practice`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        🎯 Luyện tập (Xem KaTeX ngay)
                      </Link>

                      <button
                        type="button"
                        onClick={(e) => handleExportJson(inspectingExam, e)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-500" />
                        Tải JSON đề
                      </button>
                    </div>
                  </div>

                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={handleCloseInspect}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-white text-xs font-bold transition-colors cursor-pointer"
              >
                Đóng
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => handleDelete(inspectingExamId, inspectingExam?.title || inspectingExamId, e)}
                  className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Xóa đề này
                </button>
                <Link
                  href={`/exam/${inspectingExamId}`}
                  target="_blank"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  Mở trang làm bài <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Exam Auto-Fill & Health Modal */}
      <ExamAutoFillModal
        isOpen={isAutoFillModalOpen}
        onClose={() => setIsAutoFillModalOpen(false)}
        onSuccess={fetchExams}
      />

    </div>
  );
}
