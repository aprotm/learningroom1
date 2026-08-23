"use client";

import { useState, useEffect, useMemo } from "react";
import { BankQuestion, BankSection, BankStats } from "@/types/questionBank";
import { BankHealthReport } from "@/lib/questionHealthService";
import { QuestionEditModal } from "@/components/admin/QuestionEditModal";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
import { 
  HelpCircle, 
  Search, 
  Trash2, 
  Shuffle, 
  Upload, 
  Calculator, 
  FileText, 
  Compass, 
  Globe2, 
  CheckCircle2, 
  Layers,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Sparkles,
  AlertTriangle,
  Copy,
  Wand2,
  ShieldCheck,
  Edit3,
  Pencil
} from "lucide-react";

interface QuestionGroupBlock {
  type: "group";
  groupId: string;
  groupInstruction?: string;
  sharedPassage?: string;
  section: BankSection;
  subject?: string;
  source?: string;
  questions: BankQuestion[];
}

interface SingleQuestionBlock {
  type: "single";
  question: BankQuestion;
}

type DisplayBlock = QuestionGroupBlock | SingleQuestionBlock;

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<BankStats | null>(null);
  const [healthReport, setHealthReport] = useState<BankHealthReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [fixing, setFixing] = useState(false);

  // Filter & Search states
  const [activeSection, setActiveSection] = useState<string>("");
  const [activeType, setActiveType] = useState<string>(""); // '', 'ocr_error', 'duplicate', 'missing_answer'
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  // Edit Modal state
  const [editingQuestion, setEditingQuestion] = useState<BankQuestion | null>(null);

  // Fetch Questions from API
  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeSection) params.set("section", activeSection);
      if (search.trim()) params.set("search", search.trim());
      params.set("limit", limit.toString());
      params.set("offset", ((page - 1) * limit).toString());

      const res = await fetch(`/api/questions?${params.toString()}`);
      const data = await res.json();

      if (data.questions) {
        setQuestions(data.questions);
        setTotal(data.total);
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Error fetching questions:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Health Report
  const fetchHealthReport = async () => {
    try {
      const res = await fetch("/api/admin/health-check");
      const data = await res.json();
      if (data.success && data.report) {
        setHealthReport(data.report);
      }
    } catch (err) {
      console.error("Error fetching health report:", err);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [activeSection, page, limit]);

  useEffect(() => {
    fetchHealthReport();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchQuestions();
  };

  // Auto clean OCR formatting and deduplicate
  const handleAutoCleanAndFix = async () => {
    if (!confirm("Hệ thống sẽ tự động chuẩn hóa dấu tiếng Việt và loại bỏ các câu hỏi bị trùng lặp. Bạn có muốn tiếp tục?")) return;

    try {
      setFixing(true);
      const res = await fetch("/api/admin/health-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auto-fix" }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Dọn dẹp thành công! Đã xử lý ${data.fixedErrorsCount} câu lỗi và loại bỏ ${data.deletedDuplicatesCount} câu trùng.`);
        setHealthReport(data.report);
        fetchQuestions();
      } else {
        alert(data.error || "Có lỗi xảy ra khi dọn dẹp.");
      }
    } catch {
      alert("Lỗi kết nối khi dọn dẹp.");
    } finally {
      setFixing(false);
    }
  };

  // Delete Question
  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng?")) return;

    try {
      const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
      if (res.ok) {
        setQuestions((prev) => prev.filter((q) => q.id !== id));
        setTotal((prev) => prev - 1);
        fetchHealthReport();
      } else {
        alert("Lỗi khi xóa câu hỏi.");
      }
    } catch {
      alert("Lỗi kết nối khi xóa câu hỏi.");
    }
  };

  // Check correct option matching (Strict Exact Match, no substring confusion)
  const isOptionCorrect = (opt: { id: string; text: string }, q: BankQuestion): boolean => {
    if (!q.correctAnswerId) return false;
    const cId = q.correctAnswerId.trim();
    if (opt.id === cId) return true;
    if (opt.id.toLowerCase() === cId.toLowerCase()) return true;

    const optKey = opt.id.replace(/^opt-/, "").trim().toUpperCase();
    const cKey = cId.replace(/^opt-/, "").trim().toUpperCase();
    if (optKey.length === 1 && cKey.length === 1 && optKey === cKey) return true;

    const cleanStr = (s: string) =>
      (s || "")
        .toLowerCase()
        .replace(/\(\d+\)/g, "")
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    const normOpt = cleanStr(opt.text);
    const normAns = cleanStr(cId);
    if (normOpt && normAns && normOpt === normAns) {
      return true;
    }

    return false;
  };

  // Xóa nhanh toàn bộ câu hỏi rỗng
  const handlePurgeEmpty = async () => {
    if (!confirm("Bạn có chắc chắn muốn xóa tất cả các câu hỏi bị rỗng hoặc lỗi nội dung?")) return;
    try {
      setFixing(true);
      const res = await fetch("/api/questions/purge-empty", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        alert(data.message || `Đã dọn dẹp ${data.purgedCount} câu rỗng.`);
        fetchHealthReport();
        fetchQuestions();
      } else {
        alert(data.error || "Không thể dọn dẹp.");
      }
    } catch {
      alert("Lỗi kết nối khi xóa câu hỏi rỗng.");
    } finally {
      setFixing(false);
    }
  };

  // Filter questions based on health status
  const filteredQuestions = useMemo(() => {
    if (!activeType) return questions;
    if (activeType === "missing_answer") {
      return questions.filter((q) => {
        if (q.type === "multiple-choice" && q.options && q.options.length > 0) {
          return !q.options.some((opt) => isOptionCorrect(opt, q));
        }
        return !q.correctAnswerId;
      });
    }
    if (activeType === "ocr_error" && healthReport) {
      return questions.filter((q) => {
        const status = healthReport.flaggedQuestions[q.id];
        return status && status.issues.some((i) => i.type !== "DUPLICATE");
      });
    }
    if (activeType === "duplicate" && healthReport) {
      return questions.filter((q) => {
        const status = healthReport.flaggedQuestions[q.id];
        return status && status.duplicateOf && status.duplicateOf.length > 0;
      });
    }
    return questions;
  }, [questions, activeType, healthReport]);

  // Group questions by groupId into single Block
  const displayBlocks = useMemo(() => {
    const blocks: DisplayBlock[] = [];
    const groupMap = new Map<string, QuestionGroupBlock>();

    for (const q of filteredQuestions) {
      if (q.groupId && (q.isGroup || q.sharedPassage)) {
        let existing = groupMap.get(q.groupId);
        if (!existing) {
          existing = {
            type: "group",
            groupId: q.groupId,
            groupInstruction: q.groupInstruction,
            sharedPassage: q.sharedPassage,
            section: q.section,
            subject: q.subject,
            source: q.source,
            questions: [],
          };
          groupMap.set(q.groupId, existing);
          blocks.push(existing);
        }
        existing.questions.push(q);
      } else {
        blocks.push({
          type: "single",
          question: q,
        });
      }
    }

    // Sort sub-questions within each group
    blocks.forEach((b) => {
      if (b.type === "group") {
        b.questions.sort((a, b) => (a.groupOrder || 0) - (b.groupOrder || 0));
      }
    });

    return blocks;
  }, [filteredQuestions]);

  const totalPages = Math.ceil(total / limit) || 1;

  const sectionTabs = [
    { key: "", label: "Tất cả", count: stats?.total || 0, icon: Layers },
    { key: "quantitative", label: "Định lượng (Toán)", count: stats?.quantitative || 0, icon: Calculator },
    { key: "qualitative", label: "Định tính (Văn)", count: stats?.qualitative || 0, icon: FileText },
    { key: "english", label: "Tiếng Anh", count: stats?.english || 0, icon: Globe2 },
    { key: "science", label: "Khoa học", count: stats?.science || 0, icon: Compass },
  ];

  const sectionColors = {
    quantitative: "bg-blue-50 text-blue-700 border-blue-200",
    qualitative: "bg-emerald-50 text-emerald-700 border-emerald-200",
    science: "bg-amber-50 text-amber-700 border-amber-200",
    english: "bg-purple-50 text-purple-700 border-purple-200",
  };

  const sectionNames = {
    quantitative: "Định lượng",
    qualitative: "Định tính",
    science: "Khoa học",
    english: "Tiếng Anh",
  };

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Header & Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-purple-600" /> Ngân Hàng Câu Hỏi
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700">
              {total} câu
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý, chỉnh sửa trực quan và xuất bản đề thi ngẫu nhiên chuẩn HSA.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs"
          >
            <Upload className="w-4 h-4 text-emerald-600" /> Nạp đề OCR / MD
          </Link>

          <Link
            href="/admin/exams/generate"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-xs hover:shadow transition-all"
          >
            <Shuffle className="w-4 h-4" /> Sinh Đề Ngẫu Nhiên
          </Link>
        </div>
      </div>

      {/* 2. Compact Quality & Audit Status Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-slate-900">
                Độ Chuẩn Xác Dữ Liệu: <strong className="text-emerald-600">{healthReport?.healthScore ?? 100}%</strong>
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">
                ({healthReport?.healthyCount ?? total} câu hợp lệ)
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Tự động kiểm soát câu trùng lặp, lỗi ký tự OCR và đáp án đúng.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveType(activeType === "ocr_error" ? "" : "ocr_error");
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
              activeType === "ocr_error"
                ? "bg-amber-500 text-white shadow-xs"
                : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Lỗi OCR: {healthReport?.errorCount ?? 0}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveType(activeType === "duplicate" ? "" : "duplicate");
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
              activeType === "duplicate"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"
            }`}
          >
            <Copy className="w-3.5 h-3.5" />
            Trùng lặp: {healthReport?.duplicateCount ?? 0}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveType(activeType === "missing_answer" ? "" : "missing_answer");
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
              activeType === "missing_answer"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100"
            }`}
          >
            ❓ Chưa có đáp án
          </button>

          <button
            type="button"
            disabled={fixing}
            onClick={handlePurgeEmpty}
            className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
            title="Quét và xóa tất cả các câu hỏi rỗng"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            Xóa câu rỗng ({healthReport?.issueBreakdown?.EMPTY_CONTENT ?? 0})
          </button>

          <button
            type="button"
            disabled={fixing}
            onClick={handleAutoCleanAndFix}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Wand2 className="w-3.5 h-3.5" />
            {fixing ? "Đang xử lý..." : "🧹 Dọn Dẹp 1-Click"}
          </button>
        </div>
      </div>

      {/* 3. Filter Section Tabs & Search */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {sectionTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveSection(tab.key);
                  setPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-purple-600 text-white shadow-xs"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Limit row */}
        <div className="flex items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm nội dung đề bài, lời giải, mã câu hỏi ID..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </form>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>Hiển thị:</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700"
            >
              <option value="15">15 câu</option>
              <option value="25">25 câu</option>
              <option value="50">50 câu</option>
              <option value="100">100 câu</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Question Cards List */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 space-y-3 bg-white rounded-3xl border border-slate-200">
          <div className="inline-block animate-spin text-3xl">⏳</div>
          <p className="text-xs font-semibold">Đang tải dữ liệu ngân hàng câu hỏi...</p>
        </div>
      ) : displayBlocks.length === 0 ? (
        <div className="py-16 text-center text-slate-400 space-y-2 bg-white rounded-3xl border border-slate-200">
          <HelpCircle className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">Không tìm thấy câu hỏi nào phù hợp</p>
          <p className="text-xs text-slate-400">Thử xóa bộ lọc hoặc tìm kiếm từ khóa khác.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayBlocks.map((block, bIdx) => {
            // CASE 1: GROUP BLOCK (Chùm đọc hiểu)
            if (block.type === "group") {
              return (
                <div
                  key={`grp-block-${block.groupId || bIdx}`}
                  className="bg-white rounded-2xl border-2 border-purple-200 p-5 shadow-2xs space-y-4"
                >
                  {/* Group Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-[11px] font-black flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" /> Chùm Đọc Hiểu ({block.questions.length} câu)
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">ID: {block.groupId}</span>
                    </div>

                    <span className="text-xs text-purple-700 font-bold">
                      {sectionNames[block.section]} • {block.subject || "Văn bản chung"}
                    </span>
                  </div>

                  {/* Shared Passage */}
                  {block.sharedPassage && (
                    <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-100 text-xs leading-relaxed text-slate-800 font-sans">
                      <div className="text-[10px] font-black text-purple-900 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" /> Văn Bản Bài Đọc Dùng Chung:
                      </div>
                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                        {block.sharedPassage}
                      </ReactMarkdown>
                    </div>
                  )}

                  {/* Sub Questions List */}
                  <div className="space-y-3 pl-2 border-l-2 border-purple-100">
                    {block.questions.map((q, qIdx) => {
                      const health = healthReport?.flaggedQuestions[q.id];
                      return (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3 hover:border-purple-300 transition-all"
                        >
                          {/* Sub Question Header */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[11px] font-black">
                                Câu {q.groupOrder || qIdx + 1}/{block.questions.length}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">ID: {q.id}</span>

                              {health && health.issues.map((iss, iIdx) => (
                                <span
                                  key={`iss-${iIdx}`}
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200"
                                >
                                  {iss.message}
                                </span>
                              ))}
                            </div>

                            {/* Quick Action: EDIT & DELETE */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => setEditingQuestion(q)}
                                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                                title="Chỉnh sửa câu hỏi này"
                              >
                                <Pencil className="w-3.5 h-3.5" /> Sửa
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(q.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                title="Xóa câu hỏi con này"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Sub Question Text */}
                          <div className="prose prose-slate max-w-none text-slate-900 text-xs sm:text-sm font-medium leading-relaxed font-sans">
                            <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                              {q.text}
                            </ReactMarkdown>
                          </div>

                          {/* Image if present */}
                          {q.imageUrl && (
                            <div className="p-2 bg-white border border-slate-200 rounded-xl inline-block max-w-xs">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={q.imageUrl} alt="Minh họa" className="max-h-48 rounded-lg object-contain" />
                            </div>
                          )}

                          {/* Options */}
                          {q.options && q.options.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                              {q.options.map((opt, oIdx) => {
                                const isCorrect = isOptionCorrect(opt, q);
                                return (
                                  <div
                                    key={opt.id}
                                    className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs transition-all ${
                                      isCorrect
                                        ? "border-emerald-400 bg-emerald-50/90 ring-1 ring-emerald-200 font-semibold"
                                        : "border-slate-200 bg-white text-slate-700"
                                    }`}
                                  >
                                    <span className={`w-5 h-5 rounded-md font-bold flex items-center justify-center text-[10px] shrink-0 ${
                                      isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                                    }`}>
                                      {String.fromCharCode(65 + oIdx)}
                                    </span>
                                    <div className={`prose prose-xs max-w-none font-sans ${isCorrect ? "text-emerald-950 font-bold" : "text-slate-700"}`}>
                                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                        {opt.text}
                                      </ReactMarkdown>
                                    </div>
                                    {isCorrect && (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-auto" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Explanation */}
                          {q.explanation && (
                            <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-xs">
                              <span className="font-extrabold text-blue-700 block mb-0.5">💡 Lời giải:</span>
                              <div className="prose prose-slate prose-xs max-w-none text-slate-700 leading-relaxed font-sans">
                                <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                  {q.explanation}
                                </ReactMarkdown>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            }

            // CASE 2: SINGLE QUESTION BLOCK
            const q = block.question;
            const health = healthReport?.flaggedQuestions[q.id];

            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs hover:border-slate-300 transition-all space-y-3.5 font-sans"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${sectionColors[q.section]}`}>
                      {sectionNames[q.section]}
                    </span>

                    {q.subject && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {q.subject}
                      </span>
                    )}

                    <span className="text-[10px] text-slate-400 font-mono">
                      ID: {q.id}
                    </span>

                    {q.imageUrl && (
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        🖼️ Có ảnh
                      </span>
                    )}

                    {health && health.issues.map((iss, iIdx) => (
                      <span
                        key={`iss-single-${iIdx}`}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200"
                      >
                        {iss.message}
                      </span>
                    ))}
                  </div>

                  {/* Actions: EDIT & DELETE */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingQuestion(q)}
                      className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                      title="Chỉnh sửa câu hỏi: đề bài, đáp án, lời giải, hình ảnh"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Chỉnh Sửa
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Xóa câu hỏi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Question Text */}
                <div className="prose prose-slate max-w-none text-slate-900 text-xs sm:text-sm font-medium leading-relaxed font-sans">
                  <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                    {q.text}
                  </ReactMarkdown>
                </div>

                {/* Image if present */}
                {q.imageUrl && (
                  <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl inline-block max-w-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={q.imageUrl} alt="Minh họa câu hỏi" className="max-h-56 rounded-lg object-contain" />
                  </div>
                )}

                {/* Options */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = isOptionCorrect(opt, q);
                      return (
                        <div
                          key={opt.id}
                          className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs transition-all ${
                            isCorrect
                              ? "border-emerald-400 bg-emerald-50/90 ring-1 ring-emerald-200 font-semibold"
                              : "border-slate-200 bg-slate-50/50 text-slate-700"
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-md font-bold flex items-center justify-center text-[10px] shrink-0 ${
                            isCorrect ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                          }`}>
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <div className={`prose prose-xs max-w-none font-sans ${isCorrect ? "text-emerald-950 font-bold" : "text-slate-700"}`}>
                            <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                              {opt.text}
                            </ReactMarkdown>
                          </div>
                          {isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-auto" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Fill-in numerical answer */}
                {(!q.options || q.options.length === 0) && q.correctAnswerId && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-emerald-800">Đáp án điền số:</span>
                    <span className="font-mono font-black text-emerald-700">{q.correctAnswerId}</span>
                  </div>
                )}

                {/* Explanation */}
                {q.explanation && (
                  <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-xs">
                    <span className="font-extrabold text-blue-700 block mb-0.5">💡 Lời giải:</span>
                    <div className="prose prose-slate prose-xs max-w-none text-slate-700 leading-relaxed font-sans">
                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                        {q.explanation}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}



      {/* 5. Clean Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs font-semibold text-slate-600">
          <div>
            Trang <strong>{page}</strong> / <strong>{totalPages}</strong> (Tổng {total} câu)
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Trước
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Sau <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 6. Question Edit Modal */}
      {editingQuestion && (
        <QuestionEditModal
          question={editingQuestion}
          isOpen={Boolean(editingQuestion)}
          onClose={() => setEditingQuestion(null)}
          onSave={(updatedQ) => {
            setQuestions((prev) => prev.map((q) => (q.id === updatedQ.id ? updatedQ : q)));
            fetchHealthReport();
          }}
        />
      )}
    </div>
  );
}
