"use client";

import { useState, useEffect, useMemo } from "react";
import { BankQuestion, BankSection, BankStats, BankHealthReport, QuestionPsychometrics } from "@/types/questionBank";
import { detectSubjectMismatch } from "@/lib/subjectDetector";
import { detectBareLatex } from "@/lib/latexHelper";
import { shouldShowStandaloneImage, resolveOptionGridMode } from "@/lib/questionLayoutHelper";
import { QuestionEditModal } from "@/components/admin/QuestionEditModal";
import { ConfirmKeyChangeModal, KeyChangeTarget } from "@/components/admin/ConfirmKeyChangeModal";
import { VipBadge3D, VipBankControlBanner } from "@/components/admin/VipBadge3D";
import {
  BankPoolFilter,
  DEFAULT_VIP_BANK_SETTINGS,
  VipBankSettings,
  isVipQuestion,
  normalizePoolFilter,
} from "@/lib/vipBankPolicy";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";
import { Option } from "@/types/exam";
import { preprocessLatex } from "@/lib/latexHelper";

function AdminSafeImg({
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
      <span className="block py-2 px-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600">
        Không thể tải hình ảnh
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={() => setErrorSrc(src)} className={className} />
  );
}

const adminMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-2 w-full max-w-md">
        <AdminSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa"}
          className="max-h-64 max-w-full w-auto h-auto rounded-xl object-contain"
        />
      </span>
    );
  },
};

const adminOptionMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-1.5 w-full max-w-xs">
        <AdminSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa phương án"}
          className="max-h-36 max-w-full w-auto h-auto rounded object-contain"
        />
      </span>
    );
  },
};
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { 
  HelpCircle, 
  Search, 
  Activity, 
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
  AlertTriangle,
  Copy,
  Check,
  Wand2,
  ShieldCheck,
  Pencil,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  Image as ImageIcon,
  Flame,
  Atom,
  TestTube2,
  Dna,
  Landmark,
  MapPin,
  Eye,
  EyeOff,
  Zap,
  Tag,
  Lock,
  Unlock,
  ShieldAlert,
  ShieldOff,
  Crown,
  Database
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

function QuestionPsychometricsStrip({ p }: { p?: QuestionPsychometrics }) {
  if (!p || p.totalAttempts === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] font-medium text-slate-500 flex-wrap">
        <span className="font-bold text-slate-600 flex items-center gap-1">
          <Activity className="w-3 h-3 text-slate-400" /> Khảo thí:
        </span>
        <span className="text-slate-400">Chưa có lượt thi</span>
        <span className="text-slate-300">•</span>
        <span className="text-slate-400">P-value: Chưa xác định</span>
      </div>
    );
  }

  const pVal = p.difficultyIndex;
  const correctPct = Math.round((p.correctCount / p.totalAttempts) * 100);
  const incorrectPct = Math.round((p.incorrectCount / p.totalAttempts) * 100);
  const skippedPct = Math.round((p.skippedCount / p.totalAttempts) * 100);

  let tierLabel = "Rất khó / Phân loại cao";
  let tierBadge = "bg-rose-50 text-rose-700 border-rose-200";
  if (pVal >= 0.75) {
    tierLabel = "Dễ (Nhận biết)";
    tierBadge = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (pVal >= 0.50) {
    tierLabel = "Trung bình (Thông hiểu)";
    tierBadge = "bg-blue-50 text-blue-700 border-blue-200";
  } else if (pVal >= 0.25) {
    tierLabel = "Khó (Vận dụng)";
    tierBadge = "bg-amber-50 text-amber-700 border-amber-200";
  }

  return (
    <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50/90 border border-slate-200 text-[11px] flex-wrap font-medium">
      <div className="flex items-center gap-1 font-bold text-slate-700">
        <Activity className="w-3 h-3 text-purple-600" />
        <span className="text-slate-400 uppercase text-[9px]">Lượt làm:</span>
        <span>{p.totalAttempts}</span>
      </div>
      <span className="text-slate-300">•</span>
      <div className="flex items-center gap-1 text-emerald-700 font-semibold">
        <span>✓ Đúng: {p.correctCount} ({correctPct}%)</span>
      </div>
      <span className="text-slate-300">•</span>
      <div className="flex items-center gap-1 text-rose-700 font-semibold">
        <span>✗ Sai: {p.incorrectCount} ({incorrectPct}%)</span>
      </div>
      {p.skippedCount > 0 && (
        <>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1 text-slate-500 font-semibold">
            <span>○ Bỏ: {p.skippedCount} ({skippedPct}%)</span>
          </div>
        </>
      )}
      <span className="text-slate-300">•</span>
      <div className="flex items-center gap-1.5">
        <span className="text-slate-400 uppercase text-[9px]">Độ khó P:</span>
        <span className={`px-2 py-0.5 rounded-lg border font-bold text-[10px] ${tierBadge}`}>
          {pVal.toFixed(2)} — {tierLabel}
        </span>
      </div>
    </div>
  );
}

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<BankStats | null>(null);
  const [healthReport, setHealthReport] = useState<BankHealthReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [fixing, setFixing] = useState(false);

  // Filter & Search states
  const [activePool, setActivePool] = useState<BankPoolFilter>("standard");
  const [otherPoolMatch, setOtherPoolMatch] = useState<{ count: number; pool: "standard" | "vip" | "all" } | null>(null);
  const [vipSettings, setVipSettings] = useState<VipBankSettings>(DEFAULT_VIP_BANK_SETTINGS);
  const [savingVipSettings, setSavingVipSettings] = useState(false);
  const [togglingVipId, setTogglingVipId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("");
  const [activeSubject, setActiveSubject] = useState<string>("");
  const [activeTopic, setActiveTopic] = useState<string>("");
  const [activeType, setActiveType] = useState<string>(""); // '', 'ocr_error', 'duplicate', 'missing_answer'
  const [search, setSearch] = useState<string>("");
  const [pTierFilter, setPTierFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [isAggregating, setIsAggregating] = useState(false);
  const [isSyncingClassifier, setIsSyncingClassifier] = useState(false);

  // Visual Tools states
  const [expandAllExplanations, setExpandAllExplanations] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showToolsDropdown, setShowToolsDropdown] = useState(false);

  // Edit Modal state
  const [editingQuestion, setEditingQuestion] = useState<BankQuestion | null>(null);

  // Subject Mismatch filter & reassign state
  const [filterSubjectMismatch, setFilterSubjectMismatch] = useState(false);
  const [reassigningId, setReassigningId] = useState<string | null>(null);

  // Protected Key Change states (khóa bảo vệ chống bấm nhầm)
  const [pendingKeyChange, setPendingKeyChange] = useState<KeyChangeTarget | null>(null);
  const [isChangingKey, setIsChangingKey] = useState(false);
  const [isKeyLockActive, setIsKeyLockActive] = useState(true);
  const [keyToast, setKeyToast] = useState<{ message: string; type: "success" | "info" } | null>(null);


  // Fetch Questions from API
  const fetchQuestions = async (poolOverride?: BankPoolFilter, searchOverride?: string) => {
    try {
      setLoading(true);
      const effectivePool = poolOverride ?? activePool;
      const effectiveSearch = searchOverride !== undefined ? searchOverride : search;
      const params = new URLSearchParams();
      params.set("pool", effectivePool);
      if (activeSection) params.set("section", activeSection);
      if (activeSubject) params.set("subject", activeSubject);
      if (activeTopic) params.set("topic", activeTopic);
      if (effectiveSearch.trim()) params.set("search", effectiveSearch.trim());
      if (pTierFilter) params.set("pTier", pTierFilter);
      params.set("limit", limit.toString());
      params.set("offset", ((page - 1) * limit).toString());

      const res = await fetch(`/api/questions?${params.toString()}`);
      const data = await res.json();

      if (data.questions) {
        setQuestions(data.questions);
        setTotal(data.total);
        setStats(data.stats);
        setOtherPoolMatch(data.otherPoolMatch || null);
        if (data.vipSettings) {
          setVipSettings(data.vipSettings);
        }
      }
    } catch (err) {
      console.error("Error fetching questions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVipInNormalExams = async (nextAllow: boolean) => {
    try {
      setSavingVipSettings(true);
      const res = await fetch("/api/admin/vip-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowVipInNormalExams: nextAllow }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.settings) {
        setVipSettings(data.settings);
        setKeyToast({
          message:
            data.message ||
            (nextAllow
              ? "Đã BẬT: Câu hỏi VIP được phép xuất hiện khi thi bình thường."
              : "Đã TẮT: Câu hỏi VIP bị ẩn khỏi các đề thi bình thường."),
          type: "success",
        });
        setTimeout(() => setKeyToast(null), 4000);
      } else {
        alert(data.error || "Không thể cập nhật cấu hình Kho Đề VIP.");
      }
    } catch {
      alert("Lỗi kết nối khi lưu cấu hình Kho Đề VIP.");
    } finally {
      setSavingVipSettings(false);
    }
  };

  const handleToggleQuestionVip = async (q: BankQuestion) => {
    const currentlyVip = isVipQuestion(q);
    const nextVip = !currentlyVip;
    try {
      setTogglingVipId(q.id);
      const res = await fetch(`/api/questions/${q.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isVip: nextVip,
          tier: nextVip ? "VIP" : "STANDARD",
          vipBadge: nextVip ? "VIP" : "",
        }),
      });
      if (!res.ok) {
        alert("Không thể cập nhật trạng thái VIP của câu hỏi.");
        return;
      }
      setKeyToast({
        message: nextVip
          ? `Đã chuyển câu ${q.id} vào Kho Đề VIP.`
          : `Đã gỡ nhãn VIP và chuyển câu ${q.id} về Kho Đề Tổng.`,
        type: "success",
      });
      setTimeout(() => setKeyToast(null), 3500);
      fetchQuestions();
    } catch {
      alert("Lỗi kết nối khi cập nhật trạng thái VIP.");
    } finally {
      setTogglingVipId(null);
    }
  };

  const handleBatchAggregatePsychometrics = async () => {
    try {
      setIsAggregating(true);
      const res = await fetch("/api/admin/questions/aggregate-stats", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(data.message || "Tổng hợp dữ liệu khảo thí thành công!");
        fetchQuestions();
      } else {
        alert(data.error || "Không thể tổng hợp dữ liệu khảo thí.");
      }
    } catch {
      alert("Lỗi kết nối khi gửi yêu cầu tổng hợp dữ liệu khảo thí.");
    } finally {
      setIsAggregating(false);
    }
  };

  const handleSyncClassifier = async () => {
    try {
      setIsSyncingClassifier(true);
      const res = await fetch("/api/admin/classifier/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceAll: false }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(data.message || "Đồng bộ chuyên đề thành công!");
        fetchQuestions();
      } else {
        alert(data.error || "Không thể đồng bộ chuyên đề.");
      }
    } catch {
      alert("Lỗi kết nối khi đồng bộ chuyên đề từ Tool Phân Loại.");
    } finally {
      setIsSyncingClassifier(false);
      setShowToolsDropdown(false);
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
    const params = new URLSearchParams(window.location.search);
    const poolParam = params.get("pool");
    if (poolParam === "vip" || poolParam === "standard" || poolParam === "all") {
      setActivePool(normalizePoolFilter(poolParam));
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [activePool, activeSection, activeSubject, activeTopic, page, limit, pTierFilter]);

  useEffect(() => {
    fetchHealthReport();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchQuestions();
  };

  // Yêu cầu đổi Key - Mở bảng cảnh báo cân nhắc để chống bấm nhầm
  const handleRequestKeyChange = (q: BankQuestion, opt: Option, optIdx: number) => {
    const isAlreadyCorrect = isOptionCorrect(opt, q);
    if (isAlreadyCorrect) {
      setKeyToast({
        message: `Phương án ${String.fromCharCode(65 + optIdx)} hiện đã là đáp án đúng của câu ${q.id}.`,
        type: "info",
      });
      setTimeout(() => setKeyToast(null), 3000);
      return;
    }

    // Xác định thông tin đáp án đúng hiện tại
    const currentOptIdx = q.options?.findIndex((o) => isOptionCorrect(o, q)) ?? -1;
    const currentOpt = currentOptIdx >= 0 && q.options ? q.options[currentOptIdx] : null;

    const currentOptionData = currentOpt
      ? {
          id: currentOpt.id,
          label: String.fromCharCode(65 + currentOptIdx),
          text: currentOpt.text || "",
          imageUrl: currentOpt.imageUrl,
        }
      : null;

    const newOptionData = {
      id: opt.id,
      label: String.fromCharCode(65 + optIdx),
      text: opt.text || "",
      imageUrl: opt.imageUrl,
    };

    // Kích hoạt bảng cảnh báo cân nhắc
    setPendingKeyChange({
      question: q,
      currentOption: currentOptionData,
      newOption: newOptionData,
    });
  };

  // Xác nhận đổi Key sau khi người dùng đã cân nhắc kỹ trong Modal
  const handleConfirmKeyChange = async (questionId: string, newOptionId: string) => {
    try {
      setIsChangingKey(true);

      // Optimistic update
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === questionId ? { ...q, correctAnswerId: newOptionId } : q
        )
      );

      const res = await fetch(`/api/questions/${questionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correctAnswerId: newOptionId }),
      });

      if (!res.ok) {
        throw new Error("Lỗi máy chủ khi cập nhật đáp án");
      }

      setKeyToast({
        message: `Đã cập nhật đáp án đúng thành công cho câu ${questionId}.`,
        type: "success",
      });
      setTimeout(() => setKeyToast(null), 4000);
    } catch (err) {
      console.error("Lỗi cập nhật đáp án:", err);
      alert("Có lỗi xảy ra khi cập nhật đáp án. Vui lòng tải lại trang.");
      fetchQuestions();
    } finally {
      setIsChangingKey(false);
      setPendingKeyChange(null);
    }
  };

  // Sao chép nội dung câu hỏi + phương án vào Clipboard
  const handleCopyQuestion = (q: BankQuestion) => {
    let copyText = `${q.text}\n\n`;
    if (q.options && q.options.length > 0) {
      q.options.forEach((opt, idx) => {
        const letter = String.fromCharCode(65 + idx);
        copyText += `${letter}. ${opt.text}\n`;
      });
    }
    if (q.explanation) {
      copyText += `\nLời giải: ${q.explanation}\n`;
    }

    navigator.clipboard.writeText(copyText);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Toggle thu gọn/mở rộng lời giải trên từng thẻ
  const toggleExplanation = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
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
      setShowToolsDropdown(false);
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

  // Check correct option matching (Resilient Exact & Semantic Match)
  const isOptionCorrect = (opt: { id: string; text: string }, q: BankQuestion): boolean => {
    const cId = (q.correctAnswerId || "").trim();
    if (cId && (opt.id === cId || opt.id.toLowerCase() === cId.toLowerCase())) {
      return true;
    }

    const getLetter = (str: string) => {
      if (!str) return null;
      const m = str.trim().match(/([a-dA-D])$/);
      return m ? m[1].toUpperCase() : null;
    };

    const optLetter = getLetter(opt.id);
    const ansLetter = getLetter(cId);
    if (optLetter && ansLetter && optLetter === ansLetter) {
      return true;
    }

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

    // Explanation fallback for legacy OCR cases where cId had scanning noise
    if (q.explanation && optLetter) {
      const explMatch = q.explanation.match(/(?:chọn|đáp án|phương án)\s*(?:đáp án\s*)?([A-D])(?:\.|\s|$|\\)/i);
      if (explMatch && explMatch[1].toUpperCase() === optLetter) {
        return true;
      }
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
      setShowToolsDropdown(false);
    }
  };

  // Xóa toàn bộ các câu hỏi import OCR chưa hoàn thiện
  const handlePurgeImported = async () => {
    if (
      !confirm(
        "Bạn có chắc chắn muốn xóa TOÀN BỘ các câu hỏi import OCR chưa hoàn thiện? Thao tác này sẽ dọn dẹp các câu thô và bảo toàn các câu hỏi chuẩn."
      )
    )
      return;
    try {
      setFixing(true);
      const res = await fetch("/api/admin/questions/purge-imported", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        alert(data.message || `Đã dọn dẹp ${data.purgedCount} câu hỏi import.`);
        fetchHealthReport();
        fetchQuestions();
      } else {
        alert(data.error || "Không thể dọn dẹp câu hỏi import.");
      }
    } catch {
      alert("Lỗi kết nối khi xóa câu hỏi import.");
    } finally {
      setFixing(false);
      setShowToolsDropdown(false);
    }
  };

  // Chuyển nhanh câu hỏi sang môn học được hệ thống gợi ý
  const handleQuickReassignSubject = async (
    q: BankQuestion,
    newSection: BankSection,
    newSubject: string
  ) => {
    try {
      setReassigningId(q.id);
      const res = await fetch(`/api/questions/${q.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: newSection, subject: newSubject }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setQuestions((prev) =>
          prev.map((item) =>
            item.id === q.id
              ? { ...item, section: newSection, subject: newSubject }
              : item
          )
        );
        fetchHealthReport();
      } else {
        alert(data.error || "Không thể chuyển môn.");
      }
    } catch {
      alert("Lỗi kết nối khi chuyển môn học.");
    } finally {
      setReassigningId(null);
    }
  };

  // Filter questions based on health status & subject
  const filteredQuestions = useMemo(() => {
    let list = questions;

    // Sàng lọc câu hỏi nghi vấn sai môn
    if (filterSubjectMismatch) {
      return list.filter((q) => detectSubjectMismatch(q) !== null);
    }

    if (activeSubject) {
      list = list.filter((q) => q.subject === activeSubject);
    }

    if (activeType === "broken_options") {
      return list.filter((q) => {
        if (q.type === "multiple-choice") {
          return !q.options || q.options.length < 2 || q.options.some((o) => !o.text || o.text.trim() === "");
        }
        return false;
      });
    }
    if (activeType === "latex_error") {
      return list.filter((q) => {
        const text = q.text || "";
        const rawMatches = text.match(/(?<!\\)\$/g);
        const hasUnbalanced = Boolean(rawMatches && rawMatches.length % 2 !== 0);
        const hasBare =
          detectBareLatex(text) ||
          detectBareLatex(q.explanation || "") ||
          Boolean(q.options && q.options.some((o) => detectBareLatex(o.text || "")));
        return hasUnbalanced || hasBare;
      });
    }
    if (activeType === "missing_image") {
      const visualKeywords = [
        "như hình vẽ",
        "hình vẽ bên",
        "cho hình vẽ",
        "đồ thị bên",
        "hình bên là đồ thị",
        "bảng biến thiên như sau",
        "bảng xét dấu như sau",
        "sơ đồ bên",
        "biểu đồ bên",
      ];
      return list.filter((q) => {
        const lower = (q.text || "").toLowerCase();
        const mentionsVisual = visualKeywords.some((kw) => lower.includes(kw));
        const hasImage =
          Boolean(q.imageUrl) ||
          (q.text && q.text.includes("![")) ||
          Boolean(q.options && q.options.some((o) => o.imageUrl || (o.text && o.text.includes("!["))));
        return mentionsVisual && !hasImage;
      });
    }
    if (activeType === "missing_answer") {
      return list.filter((q) => {
        if (q.type === "multiple-choice" && q.options && q.options.length > 0) {
          return !q.options.some((opt) => isOptionCorrect(opt, q));
        }
        return !q.correctAnswerId;
      });
    }
    if (activeType === "ocr_error" && healthReport) {
      return list.filter((q) => {
        const status = healthReport.flaggedQuestions[q.id];
        return status && status.issues.some((i) => i.type !== "DUPLICATE");
      });
    }
    if (activeType === "duplicate" && healthReport) {
      return list.filter((q) => {
        const status = healthReport.flaggedQuestions[q.id];
        return status && status.duplicateOf && status.duplicateOf.length > 0;
      });
    }
    return list;
  }, [questions, activeType, activeSubject, healthReport, filterSubjectMismatch]);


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

  const subjectMismatchCount = useMemo(() => {
    return questions.filter((q) => detectSubjectMismatch(q) !== null).length;
  }, [questions]);

  const sectionTabs = [
    { key: "", label: "Tất cả", count: stats?.total || 0, icon: Layers },
    { key: "quantitative", label: "Định lượng (Toán)", count: stats?.quantitative || 0, icon: Calculator },
    { key: "qualitative", label: "Định tính (Văn)", count: stats?.qualitative || 0, icon: FileText },
    { key: "english", label: "Tiếng Anh", count: stats?.english || 0, icon: Globe2 },
    { key: "science", label: "Khoa học", count: stats?.science || 0, icon: Compass },
  ];


  // Các phân môn Khoa học (Phần 3 thi HSA)
  const scienceSubjects = [
    { name: "Vật lí", icon: Atom, color: "text-sky-600 bg-sky-50 border-sky-200" },
    { name: "Hóa học", icon: TestTube2, color: "text-amber-600 bg-amber-50 border-amber-200" },
    { name: "Sinh học", icon: Dna, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
    { name: "Lịch sử", icon: Landmark, color: "text-rose-600 bg-rose-50 border-rose-200" },
    { name: "Địa lí", icon: MapPin, color: "text-teal-600 bg-teal-50 border-teal-200" },
  ];

  const sectionColors: Record<string, string> = {
    quantitative: "bg-blue-50 text-blue-700 border-blue-200",
    qualitative: "bg-emerald-50 text-emerald-700 border-emerald-200",
    science: "bg-amber-50 text-amber-700 border-amber-200",
    english: "bg-purple-50 text-purple-700 border-purple-200",
  };

  const sectionNames: Record<string, string> = {
    quantitative: "Định lượng",
    qualitative: "Định tính",
    science: "Khoa học",
    english: "Tiếng Anh",
  };

  // Danh sách các chuyên đề (Topics) có câu hỏi thực tế để hiển thị trong bộ lọc
  const availableTopics = useMemo(() => {
    const topicCounts: Record<string, number> = {};
    if (stats?.byTopic) {
      Object.entries(stats.byTopic).forEach(([top, count]) => {
        topicCounts[top] = count;
      });
    }
    // Bổ sung các topic từ danh sách questions hiện tại nếu stats chưa kịp cập nhật
    questions.forEach((q) => {
      if (q.topic) {
        topicCounts[q.topic] = (topicCounts[q.topic] || 0);
      }
    });

    return Object.keys(topicCounts).sort((a, b) => a.localeCompare(b, "vi"));
  }, [stats?.byTopic, questions]);

  return (
    <div className="space-y-5 font-sans max-w-7xl mx-auto pb-16">
      {/* 1. Header & Quick Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-purple-600" /> Ngân Hàng Câu Hỏi HSA
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-800">
              {total} câu
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Quản lý, tìm kiếm trực quan và biên tập câu hỏi thi chuẩn ĐGNL HSA.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Nút Tiện ích & Dọn dẹp gọn gàng dạng Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowToolsDropdown(!showToolsDropdown)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>Tiện ích kho đề</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showToolsDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-30 space-y-1 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Chất lượng & Dọn dẹp
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveType(activeType === "ocr_error" ? "" : "ocr_error");
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-amber-50 text-slate-700 hover:text-amber-800 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Lỗi ký tự OCR
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                    {healthReport?.errorCount ?? 0}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveType(activeType === "duplicate" ? "" : "duplicate");
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 text-slate-700 hover:text-blue-800 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Copy className="w-3.5 h-3.5 text-blue-500" /> Câu trùng lặp
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                    {healthReport?.duplicateCount ?? 0}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveType(activeType === "broken_options" ? "" : "broken_options");
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-rose-50 text-slate-700 hover:text-rose-800 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500" /> Lỗi đáp án rỗng (Ảnh 1)
                  </span>
                  <span className="text-[10px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-bold">
                    {healthReport?.issueBreakdown?.EMPTY_OPTIONS ?? 0}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveType(activeType === "latex_error" ? "" : "latex_error");
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-amber-50 text-slate-700 hover:text-amber-800 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Calculator className="w-3.5 h-3.5 text-amber-500" /> Lỗi render LaTeX (Ảnh 2)
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                    {(healthReport?.issueBreakdown?.BARE_LATEX ?? 0) + (healthReport?.issueBreakdown?.UNBALANCED_LATEX ?? 0)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveType(activeType === "missing_image" ? "" : "missing_image");
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-500" /> Khuyết hình minh họa
                  </span>
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-bold">
                    {healthReport?.issueBreakdown?.MISSING_VISUAL_ASSET ?? 0}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveType(activeType === "missing_answer" ? "" : "missing_answer");
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-rose-50 text-slate-700 hover:text-rose-800 flex items-center gap-2 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-rose-500" />
                  <span>Câu chưa có đáp án</span>
                </button>

                <div className="border-t border-slate-100 my-1"></div>

                <button
                  type="button"
                  disabled={fixing}
                  onClick={handlePurgeImported}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-black text-rose-700 bg-rose-50 hover:bg-rose-100 flex items-center gap-2 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-700" />
                  <span>Xóa HẾT câu Import OCR thô</span>
                </button>

                <button
                  type="button"
                  disabled={fixing}
                  onClick={handlePurgeEmpty}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Xóa câu rỗng ({healthReport?.issueBreakdown?.EMPTY_CONTENT ?? 0})</span>
                </button>

                <button
                  type="button"
                  disabled={fixing}
                  onClick={handleAutoCleanAndFix}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-black text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100 flex items-center gap-2 transition-colors"
                >
                  <Wand2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{fixing ? "Đang xử lý..." : "Dọn Dẹp & Lọc Trùng 1-Click"}</span>
                </button>

                <div className="border-t border-slate-100 my-1"></div>

                <button
                  type="button"
                  disabled={isSyncingClassifier}
                  onClick={handleSyncClassifier}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-black text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100 flex items-center gap-2 transition-colors"
                  title="Gán nhãn chuyên đề chuẩn cho toàn bộ câu hỏi từ công cụ phân loại HSA Classifier"
                >
                  <Tag className={`w-3.5 h-3.5 text-indigo-600 ${isSyncingClassifier ? "animate-spin" : ""}`} />
                  <span>{isSyncingClassifier ? "Đang gán chuyên đề..." : "Đồng bộ Chuyên đề (HSA Classifier)"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Huy hiệu Chế độ Khóa Key bảo vệ chống bấm nhầm */}
          <div
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50/90 text-emerald-800 text-xs font-bold transition-all shadow-2xs select-none"
            title="Tính năng an toàn: Key trắc nghiệm được khóa bảo vệ. Khi muốn thay đổi đáp án, hệ thống sẽ mở bảng cảnh báo cân nhắc để tránh nhấn nhầm."
          >
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Khóa Key chống nhấn nhầm: Bật</span>
            <span className="sm:hidden">Khóa Key: Bật</span>
          </div>

          {/* Nút Tổng hợp dữ liệu khảo thí */}
          <button
            type="button"
            disabled={isAggregating}
            onClick={handleBatchAggregatePsychometrics}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50/80 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
            title="Quét lại toàn bộ lịch sử thi để tính lại số lượt Đúng/Sai/Bỏ và độ khó P-value"
          >
            <Activity className={`w-3.5 h-3.5 ${isAggregating ? "animate-spin text-blue-600" : "text-blue-500"}`} />
            <span>{isAggregating ? "Đang tổng hợp..." : "Tổng hợp khảo thí"}</span>
          </button>

          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs"
          >
            <Upload className="w-4 h-4 text-emerald-600" /> Nạp đề OCR / MD
          </Link>

          <Link
            href="/admin/exams/generate"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black shadow-xs hover:shadow transition-all"
          >
            <Shuffle className="w-4 h-4" /> Sinh Đề Ngẫu Nhiên
          </Link>
        </div>
      </div>

      {/* 1.5 Primary Bank Pool Switcher: Kho Đề Tổng vs Kho Đề VIP (3D Marker) */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div role="tablist" aria-label="Phân khu Kho Đề" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activePool === "standard"}
            onClick={() => {
              setActivePool("standard");
              setPage(1);
              window.history.replaceState(null, "", "/admin/questions");
            }}
            className={`px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
              activePool === "standard"
                ? "bg-[#047857] text-white shadow-xs"
                : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Database className="w-4 h-4" aria-hidden="true" />
            <span>Kho Đề Tổng</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums ${
                activePool === "standard"
                  ? "bg-white/20 text-white"
                  : "bg-slate-200/80 text-slate-700"
              }`}
            >
              {(stats?.standardCount ?? 0).toLocaleString("vi-VN")}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activePool === "vip"}
            onClick={() => {
              setActivePool("vip");
              setPage(1);
              window.history.replaceState(null, "", "/admin/questions?pool=vip");
            }}
            className={`px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-extrabold inline-flex items-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
              activePool === "vip"
                ? "hsa-vip-tab-active"
                : "bg-[#FFFDF5] text-[#785307] border-2 border-[#D4AF37]/60 hover:bg-[#FEF9E7]"
            }`}
          >
            <VipBadge3D size="xs" label="VIP" />
            <span>Kho Đề VIP</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums ${
                activePool === "vip"
                  ? "bg-[#D4AF37]/25 text-[#FEF3C7]"
                  : "bg-[#FEF3C7] text-[#785307]"
              }`}
            >
              {(stats?.vipCount ?? 0).toLocaleString("vi-VN")}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                vipSettings.allowVipInNormalExams
                  ? "bg-emerald-500/20 text-emerald-700 border border-emerald-500/40"
                  : activePool === "vip"
                  ? "bg-amber-400/20 text-[#FDE047] border border-amber-400/40"
                  : "bg-amber-100 text-amber-900 border border-amber-300"
              }`}
            >
              {vipSettings.allowVipInNormalExams ? "Mở thi thường" : "Chỉ Admin"}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activePool === "all"}
            onClick={() => {
              setActivePool("all");
              setPage(1);
              window.history.replaceState(null, "", "/admin/questions?pool=all");
            }}
            className={`px-3.5 py-2.5 min-h-[42px] rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
              activePool === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tất cả kho</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums ${
                activePool === "all"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {((stats?.standardCount ?? 0) + (stats?.vipCount ?? 0)).toLocaleString("vi-VN")}
            </span>
          </button>
        </div>

        {/* Quick status & switch link when viewing Standard/All */}
        {activePool !== "vip" && (
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#FFFDF5] border border-[#D4AF37]/40 text-xs">
            <span className="text-[#57534E] font-medium">
              Thi bình thường:{" "}
              <strong className={vipSettings.allowVipInNormalExams ? "text-[#047857]" : "text-[#854D0E]"}>
                {vipSettings.allowVipInNormalExams ? "Có trộn câu VIP" : "Ẩn câu VIP"}
              </strong>
            </span>
            <button
              type="button"
              disabled={savingVipSettings}
              onClick={() => handleToggleVipInNormalExams(!vipSettings.allowVipInNormalExams)}
              className="px-2.5 py-1 rounded-lg bg-[#1C1917] hover:bg-[#292524] text-[#FEF3C7] font-bold text-xs cursor-pointer transition-colors disabled:opacity-50"
            >
              {vipSettings.allowVipInNormalExams ? "Tắt trộn VIP" : "Bật trộn VIP"}
            </button>
          </div>
        )}
      </div>

      {/* Dedicated 3D VIP Control Banner when inside Kho Đề VIP tab */}
      {activePool === "vip" && (
        <VipBankControlBanner
          vipCount={stats?.vipCount ?? total}
          standardCount={stats?.standardCount ?? 0}
          settings={vipSettings}
          saving={savingVipSettings}
          onToggleAllowInNormalExams={handleToggleVipInNormalExams}
        />
      )}

      {/* 2. Filter Tabs & Detailed Sub-filters */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar" suppressHydrationWarning>
          {sectionTabs.map((tab) => {

            const Icon = tab.icon;
            const isActive = activeSection === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveSection(tab.key);
                  setActiveSubject("");
                  setPage(1);
                }}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-purple-600 text-white shadow-xs"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}

          {/* Nút lọc Sàng Lọc Sai Môn */}
          <button
            type="button"
            onClick={() => {
              setFilterSubjectMismatch((prev) => !prev);
              setPage(1);
            }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              filterSubjectMismatch
                ? "bg-amber-600 text-white shadow-xs ring-2 ring-amber-300"
                : "bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100"
            }`}
            title="Sàng lọc các câu hỏi nghi vấn bị gán sai môn học"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>⚠️ Sàng Lọc Sai Môn</span>
            {subjectMismatchCount > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  filterSubjectMismatch ? "bg-white text-amber-800" : "bg-amber-200 text-amber-950"
                }`}
              >
                {subjectMismatchCount}
              </span>
            )}
          </button>
        </div>

        {/* Error & Quality Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto p-2 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
          <span className="text-[11px] font-bold text-slate-500 px-2 flex items-center gap-1 shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-purple-600" /> Bộ lọc lỗi:
          </span>
          <button
            type="button"
            onClick={() => setActiveType("")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              activeType === ""
                ? "bg-slate-800 text-white shadow-xs"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setActiveType(activeType === "broken_options" ? "" : "broken_options")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeType === "broken_options"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Lỗi đáp án rỗng (Ảnh 1)
          </button>
          <button
            type="button"
            onClick={() => setActiveType(activeType === "latex_error" ? "" : "latex_error")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeType === "latex_error"
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" /> Lỗi render LaTeX (Ảnh 2)
          </button>
          <button
            type="button"
            onClick={() => setActiveType(activeType === "missing_image" ? "" : "missing_image")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeType === "missing_image"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Khuyết hình minh họa
          </button>
          <button
            type="button"
            onClick={() => setActiveType(activeType === "missing_answer" ? "" : "missing_answer")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              activeType === "missing_answer"
                ? "bg-rose-700 text-white shadow-xs"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Chưa có đáp án
          </button>
        </div>


        {/* Sub-filters cho phân môn Khoa học */}
        {activeSection === "science" && (
          <div className="flex items-center gap-2 overflow-x-auto p-2 bg-white rounded-2xl border border-slate-200/90 text-xs animate-in fade-in duration-100">
            <span className="text-[11px] font-bold text-slate-400 px-2 uppercase tracking-wider">Môn:</span>
            <button
              type="button"
              onClick={() => setActiveSubject("")}
              className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                !activeSubject ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tất cả môn
            </button>
            {scienceSubjects.map((sub) => {
              const SubIcon = sub.icon;
              const isSubActive = activeSubject === sub.name;
              return (
                <button
                  key={sub.name}
                  type="button"
                  onClick={() => setActiveSubject(sub.name)}
                  className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    isSubActive
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : `${sub.color} hover:opacity-80`
                  }`}
                >
                  <SubIcon className="w-3.5 h-3.5" />
                  <span>{sub.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Search & Visual Tools Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activePool === "vip"
                    ? "Tìm trong Kho Đề VIP (mã BVIPK, nội dung)..."
                    : activePool === "standard"
                    ? "Tìm trong Kho Đề Tổng (mã BEMPK, nội dung)..."
                    : "Tìm trong tất cả kho (mã câu hỏi ID, nội dung)..."
                }
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
            >
              Tìm
            </button>
            {search.trim() && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                  setOtherPoolMatch(null);
                  fetchQuestions(undefined, "");
                }}
                className="px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold shrink-0 cursor-pointer transition-colors"
                title="Xóa từ khóa tìm kiếm"
              >
                Xóa
              </button>
            )}
          </form>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end text-xs">
            {/* Toggle ẩn/hiện toàn bộ lời giải */}
            <button
              type="button"
              onClick={() => setExpandAllExplanations(!expandAllExplanations)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold transition-colors cursor-pointer ${
                expandAllExplanations
                  ? "bg-blue-50 border-blue-200 text-blue-700"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {expandAllExplanations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{expandAllExplanations ? "Thu gọn lời giải" : "Mở rộng lời giải"}</span>
            </button>

            {/* Bộ lọc Chuyên đề (Topic) */}
            <div className="flex items-center gap-1.5 text-slate-500 font-medium">
              <span className="hidden sm:inline flex items-center gap-1">
                <Tag className="w-3 h-3 text-indigo-500" /> Chuyên đề:
              </span>
              <select
                value={activeTopic}
                onChange={(e) => {
                  setActiveTopic(e.target.value);
                  setPage(1);
                }}
                className="max-w-[170px] sm:max-w-[210px] truncate px-2.5 py-1.5 bg-indigo-50/70 border border-indigo-200 rounded-lg text-xs font-bold text-indigo-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                title="Lọc câu hỏi theo chuyên đề chuẩn từ HSA Classifier"
              >
                <option value="">Tất cả chuyên đề ({availableTopics.length})</option>
                {availableTopics.map((top) => (
                  <option key={top} value={top}>
                    {top} {stats?.byTopic?.[top] ? `(${stats.byTopic[top]})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Bộ lọc độ khó khảo thí */}
            <div className="flex items-center gap-1.5 text-slate-500 font-medium">
              <span className="hidden sm:inline">Khảo thí:</span>
              <select
                value={pTierFilter}
                onChange={(e) => {
                  setPTierFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="">Tất cả độ khó P</option>
                <option value="EASY">Dễ (P ≥ 0.75)</option>
                <option value="MEDIUM">Trung bình (0.50 ≤ P &lt; 0.75)</option>
                <option value="HARD">Khó (0.25 ≤ P &lt; 0.50)</option>
                <option value="VERY_HARD">Rất khó (P &lt; 0.25)</option>
                <option value="UNATTEMPTED">Chưa có lượt thi (N = 0)</option>
              </select>
            </div>

            {/* Phân trang số câu */}
            <div className="flex items-center gap-1.5 text-slate-500 font-medium">
              <span>Hiển thị:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none"
              >
                <option value="15">15 câu</option>
                <option value="25">25 câu</option>
                <option value="50">50 câu</option>
                <option value="100">100 câu</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Question Cards List */}
      {loading ? (
        <div className="py-24 text-center text-slate-400 space-y-3 bg-white rounded-3xl border border-slate-200">
          <div className="inline-block animate-spin text-3xl">⏳</div>
          <p className="text-xs font-bold text-slate-600">Đang tải dữ liệu câu hỏi...</p>
        </div>
      ) : displayBlocks.length === 0 ? (
        <div className="py-16 px-4 text-center text-slate-400 space-y-3 bg-white rounded-3xl border border-slate-200">
          <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">
            Không tìm thấy câu hỏi nào phù hợp
            {activePool === "vip"
              ? " trong Kho Đề VIP"
              : activePool === "standard"
              ? " trong Kho Đề Tổng"
              : ""}
          </p>
          {otherPoolMatch && search.trim() ? (
            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 inline-block px-3.5 py-2 rounded-xl">
                Tìm thấy <strong>{otherPoolMatch.count}</strong> câu khớp{" "}
                <strong className="font-mono">{search.trim()}</strong> trong{" "}
                <strong>
                  {otherPoolMatch.pool === "standard"
                    ? "Kho Đề Tổng"
                    : otherPoolMatch.pool === "vip"
                    ? "Kho Đề VIP"
                    : "Tất cả kho"}
                </strong>
                .
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    const nextPool = otherPoolMatch.pool;
                    setActivePool(nextPool);
                    if (nextPool === "all") {
                      setActiveSection("");
                      setActiveSubject("");
                      setActiveTopic("");
                    }
                    setPage(1);
                    window.history.replaceState(
                      null,
                      "",
                      nextPool === "standard"
                        ? "/admin/questions"
                        : `/admin/questions?pool=${nextPool}`
                    );
                  }}
                  className="px-4 py-2 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {otherPoolMatch.pool === "standard"
                    ? "Chuyển sang Kho Đề Tổng để xem"
                    : otherPoolMatch.pool === "vip"
                    ? "Chuyển sang Kho Đề VIP để xem"
                    : "Tìm trong Tất cả kho"}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-400">
                Thử tìm kiếm với từ khóa khác, chuyển sang tab Tất cả kho hoặc xóa bộ lọc.
              </p>
              {activePool !== "all" && search.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setActivePool("all");
                    setPage(1);
                    window.history.replaceState(null, "", "/admin/questions?pool=all");
                  }}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
                >
                  Tìm trong Tất cả kho
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {displayBlocks.map((block, bIdx) => {
            // ==================== CASE 1: GROUP BLOCK (Chùm đọc hiểu) ====================
            if (block.type === "group") {
              return (
                <div
                  key={`grp-${block.groupId || bIdx}`}
                  className="bg-white rounded-3xl border-2 border-purple-200 p-6 shadow-2xs space-y-5"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-purple-100 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-purple-600 text-white text-xs font-black flex items-center gap-1.5 shadow-2xs">
                        <Layers className="w-3.5 h-3.5" /> Chùm Đọc Hiểu ({block.questions.length} câu)
                      </span>
                      <span className="text-xs text-slate-400 font-mono">ID: {block.groupId}</span>
                    </div>

                    <span className="text-xs text-purple-800 font-extrabold bg-purple-50 px-3 py-1 rounded-lg">
                      {sectionNames[block.section]} • {block.subject || "Văn bản chung"}
                    </span>
                  </div>

                  {block.sharedPassage && (
                    <div className="p-4 sm:p-5 bg-purple-50/40 rounded-2xl border border-purple-100 text-xs sm:text-sm leading-relaxed text-slate-800 font-sans">
                      <div className="text-[11px] font-black text-purple-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-purple-600" /> Văn Bản Bài Đọc Dùng Chung:
                      </div>
                      <div className="prose prose-slate max-w-none text-xs sm:text-sm leading-relaxed">
                        <ReactMarkdown
                          components={adminMarkdownComponents}
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                        >
                          {preprocessLatex(block.sharedPassage)}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3.5 pl-2 sm:pl-3 border-l-2 border-purple-200">
                    {block.questions.map((q, qIdx) => {
                      const isExpanded = expandAllExplanations || expandedCards[q.id];

                      return (
                        <div
                          key={q.id}
                          className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-3.5 hover:border-purple-300 hover:bg-white transition-all shadow-2xs"
                        >
                          {/* Sub Question Header */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-1 rounded-lg bg-purple-100 text-purple-800 text-xs font-black">
                                Câu {q.groupOrder || qIdx + 1}/{block.questions.length}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono">ID: {q.id}</span>
                              {q.topic && (
                                <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold flex items-center gap-1">
                                  <Tag className="w-2.5 h-2.5 text-indigo-500" />
                                  <span>{q.topic}</span>
                                </span>
                              )}
                              {q.imageUrl && (
                                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <ImageIcon className="w-3 h-3" /> Đề có ảnh
                                </span>
                              )}
                            </div>

                            {/* Card Actions */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopyQuestion(q)}
                                className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                                title="Sao chép nội dung câu hỏi"
                              >
                                {copiedId === q.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedId === q.id ? "Đã chép" : "Copy"}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setEditingQuestion(q)}
                                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                                title="Chỉnh sửa câu hỏi"
                              >
                                <Pencil className="w-3.5 h-3.5" /> Sửa
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(q.id)}
                                className="p-1.5 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                title="Xóa câu hỏi con"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Psychometrics Strip */}
                          <QuestionPsychometricsStrip p={q.psychometrics} />

                          {/* Subject Mismatch Alert & 1-Click Reassign */}
                          {(() => {
                            const mismatch = detectSubjectMismatch(q);
                            if (!mismatch) return null;
                            return (
                              <div className="p-3 bg-amber-50/90 border border-amber-300 rounded-xl flex items-center justify-between gap-3 flex-wrap animate-in fade-in">
                                <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                                  <span>
                                    <strong>Nghi vấn sai môn:</strong> {mismatch.reason}. Gợi ý:{" "}
                                    <span className="font-extrabold underline decoration-amber-500 text-amber-900">
                                      {mismatch.suggestedSubject}
                                    </span>
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  disabled={reassigningId === q.id}
                                  onClick={() => handleQuickReassignSubject(q, mismatch.suggestedSection, mismatch.suggestedSubject)}
                                  className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-black transition-all flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 disabled:opacity-50"
                                >
                                  <Zap className="w-3 h-3" />
                                  <span>{reassigningId === q.id ? "Đang chuyển..." : `⚡ Chuyển sang ${mismatch.suggestedSubject}`}</span>
                                </button>
                              </div>
                            );
                          })()}

                          {/* Sub Question Text */}
                          <div className="prose prose-slate max-w-none min-w-0 overflow-x-clip text-slate-900 text-[15px] sm:text-[15.5px] font-medium leading-[1.65] font-sans [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full [&_.katex-display]:py-1.5 [&_.katex-display]:my-1.5 [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:object-contain">

                            <ReactMarkdown
                              components={adminMarkdownComponents}
                              remarkPlugins={[remarkGfm, remarkMath]}
                              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                            >
                              {preprocessLatex(q.text)}
                            </ReactMarkdown>
                          </div>

                          {/* Image if present (deduplicated against Markdown/HTML embedded images) */}
                          {shouldShowStandaloneImage(q.text, q.imageUrl) &&
                            q.imageUrl &&
                            isRenderableImageSrc(q.imageUrl) && (
                              <div className="p-2 bg-white border border-slate-200 rounded-xl block w-full max-w-md">
                                <AdminSafeImg
                                  src={normalizeImageSrc(q.imageUrl)}
                                  alt="Ảnh đề bài"
                                  className="max-h-60 max-w-full w-auto h-auto rounded-lg object-contain"
                                />
                              </div>
                            )}

                          {/* Options */}
                          {q.options && q.options.length > 0 && (
                            <div className="space-y-1.5 min-w-0 max-w-full">
                              <div className={`grid grid-cols-1 gap-3 pt-1 ${resolveOptionGridMode(q.options) === "two-col" ? "sm:grid-cols-2" : ""}`}>
                                {q.options.map((opt, oIdx) => {
                                  const isCorrect = isOptionCorrect(opt, q);
                                  return (
                                    <div
                                      key={opt.id}
                                      onClick={() => handleRequestKeyChange(q, opt, oIdx)}
                                      className={`p-2.5 sm:p-3 rounded-2xl border flex items-start gap-2.5 min-w-0 max-w-full text-sm transition-colors cursor-pointer ${
                                        isCorrect
                                          ? "border-emerald-500 bg-emerald-50/90 ring-1 ring-emerald-200 font-bold"
                                          : "border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/20 text-slate-800"
                                      }`}
                                      title={isCorrect ? "Đáp án đúng hiện tại (đã khóa an toàn)" : "🔒 Key đã khóa chống nhấn nhầm. Bấm để mở bảng cảnh báo đổi đáp án"}
                                    >
                                      <span
                                        className={`w-7 h-7 rounded-xl font-black flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                                          isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
                                        }`}
                                      >
                                        {String.fromCharCode(65 + oIdx)}
                                      </span>
                                      <div className="prose prose-sm max-w-none min-w-0 flex-1 overflow-x-clip font-normal text-slate-800 text-sm [&_.katex-display]:my-1 [&_.katex-display]:overflow-x-auto [&_p]:my-0">
                                        {opt.text && (
                                          <ReactMarkdown
                                            components={adminOptionMarkdownComponents}
                                            remarkPlugins={[remarkGfm, remarkMath]}
                                            rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                                          >
                                            {preprocessLatex(opt.text.trim().replace(/^(\d+(?:[.,]\d+)?)\.$/, "$1"))}
                                          </ReactMarkdown>
                                        )}
                                        {shouldShowStandaloneImage(opt.text, opt.imageUrl) &&
                                          opt.imageUrl &&
                                          isRenderableImageSrc(opt.imageUrl) && (
                                            <div className="mt-1.5 p-1 bg-white border border-slate-200 rounded-lg block w-full max-w-xs">
                                              <AdminSafeImg
                                                src={normalizeImageSrc(opt.imageUrl)}
                                                alt={`Ảnh ${String.fromCharCode(65 + oIdx)}`}
                                                className="max-h-36 max-w-full w-auto h-auto rounded object-contain"
                                              />
                                            </div>
                                          )}
                                      </div>
                                      {isCorrect && (
                                        <div className="flex items-center gap-1 shrink-0 ml-auto text-emerald-700">
                                          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide bg-emerald-100 text-emerald-800 border border-emerald-200">
                                            <Lock className="w-3 h-3 text-emerald-700" /> Key đã khóa
                                          </span>
                                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="flex items-center gap-1.5 pt-0.5 text-[11px] text-slate-500 font-medium">
                                <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
                                <span>Key đã khóa bảo vệ chống bấm nhầm. Nhấp vào phương án để mở bảng cảnh báo cân nhắc thay đổi đáp án đúng.</span>
                              </div>
                            </div>
                          )}


                          {/* Explanation Toggle */}
                          {q.explanation && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => toggleExplanation(q.id)}
                                className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer py-1"
                              >
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                <span>{isExpanded ? "Thu gọn lời giải" : "💡 Xem lời giải chi tiết"}</span>
                              </button>

                              {isExpanded && (
                                <div className="mt-2 p-4 bg-blue-50/50 border border-blue-100 rounded-xl animate-in fade-in duration-150">
                                  <div className="max-w-none text-slate-800 text-[14.5px] leading-[1.7] font-sans overflow-x-clip [&_p]:my-1.5 [&_p]:text-[14.5px] [&_li]:text-[14.5px] [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full [&_.katex-display]:py-1.5">
                                    <ReactMarkdown
                                      components={adminMarkdownComponents}
                                      remarkPlugins={[remarkGfm, remarkMath]}
                                      rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                                    >
                                      {preprocessLatex(q.explanation)}
                                    </ReactMarkdown>
                                  </div>
                                  {shouldShowStandaloneImage(q.explanation, q.keyImageUrl) &&
                                    q.keyImageUrl &&
                                    isRenderableImageSrc(q.keyImageUrl) && (
                                      <div className="mt-2 p-1.5 bg-white rounded-lg border border-blue-100 block w-full max-w-sm">
                                        <AdminSafeImg
                                          src={normalizeImageSrc(q.keyImageUrl)}
                                          alt="Ảnh key"
                                          className="max-h-48 max-w-full w-auto h-auto rounded object-contain"
                                        />
                                      </div>
                                    )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            }

            // ==================== CASE 2: SINGLE QUESTION BLOCK ====================
            const q = block.question;
            const isExpanded = expandAllExplanations || expandedCards[q.id];
            const isVipQ = isVipQuestion(q);
            const needsOcr = Boolean(q.needsOcrReview);

            return (
              <div
                key={q.id}
                className={`bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs hover:border-slate-300 transition-colors space-y-4 font-sans ${
                  isVipQ ? "hsa-card-vip" : ""
                }`}
              >
                {/* Header Thẻ Câu Hỏi */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {isVipQ && (
                      <VipBadge3D
                        size="sm"
                        label="VIP"
                        title="Câu hỏi thuộc Kho Đề VIP do Admin quản lý"
                      />
                    )}
                    <span className={`px-2.5 py-1 rounded-xl text-[11px] font-black uppercase tracking-wide border ${sectionColors[q.section] || "bg-slate-50 text-slate-700"}`}>
                      {sectionNames[q.section]}
                    </span>
                    {needsOcr && (
                      <span className="px-2 py-0.5 rounded-lg bg-[#FBF2EE] text-[#9A4326] border border-[#F0D5C8] text-xs font-semibold">
                        Rà OCR
                      </span>
                    )}

                    {q.subject && (
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-800 text-[11px] font-bold">
                        {q.subject}
                      </span>
                    )}

                    {q.topic && (
                      <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold flex items-center gap-1 shadow-2xs">
                        <Tag className="w-3 h-3 text-indigo-500" />
                        <span>{q.topic}</span>
                      </span>
                    )}

                    <span className="text-xs text-slate-400 font-mono">
                      ID: {q.id}
                    </span>

                    {q.imageUrl && (
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <ImageIcon className="w-3 h-3" /> Đề có ảnh
                      </span>
                    )}
                    {q.keyImageUrl && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        🔑 Key có ảnh
                      </span>
                    )}
                  </div>

                  {/* Actions: VIP TOGGLE, COPY, EDIT, DELETE */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={togglingVipId === q.id}
                      onClick={() => handleToggleQuestionVip(q)}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                        isVipQ
                          ? "border-[#D4AF37]/60 bg-[#FFFDF5] text-[#785307] hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-[#FEF9E7] hover:border-[#D4AF37]/70 hover:text-[#785307]"
                      }`}
                      title={
                        isVipQ
                          ? "Gỡ khỏi Kho Đề VIP và chuyển về Kho Đề Tổng"
                          : "Đưa câu hỏi này vào Kho Đề VIP"
                      }
                    >
                      {isVipQ ? (
                        <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Crown className="w-3.5 h-3.5 text-[#B4860B]" aria-hidden="true" />
                      )}
                      <span>
                        {togglingVipId === q.id
                          ? "Đang lưu..."
                          : isVipQ
                          ? "Gỡ VIP"
                          : "Đưa vào VIP"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyQuestion(q)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      title="Sao chép đề bài và đáp án"
                    >
                      {copiedId === q.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === q.id ? "Đã chép" : "Copy đề"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingQuestion(q)}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                      title="Chỉnh sửa câu hỏi, đáp án, lời giải, hình ảnh"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Sửa
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Xóa câu hỏi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Psychometrics Strip */}
                <QuestionPsychometricsStrip p={q.psychometrics} />

                {/* Subject Mismatch Alert & 1-Click Reassign */}
                {(() => {
                  const mismatch = detectSubjectMismatch(q);
                  if (!mismatch) return null;
                  return (
                    <div className="p-4 bg-amber-50/90 border border-amber-300 rounded-2xl flex items-center justify-between gap-3 flex-wrap animate-in fade-in">
                      <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-amber-950">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                        <span>
                          <strong>Nghi vấn sai môn:</strong> {mismatch.reason}. Gợi ý chuyển sang:{" "}
                          <span className="font-extrabold underline decoration-amber-500 text-amber-900">
                            {mismatch.suggestedSubject} ({sectionNames[mismatch.suggestedSection] || mismatch.suggestedSection})
                          </span>
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={reassigningId === q.id}
                        onClick={() => handleQuickReassignSubject(q, mismatch.suggestedSection, mismatch.suggestedSubject)}
                        className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 disabled:opacity-50"
                        title="Bấm để chuyển ngay câu hỏi sang môn gợi ý"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{reassigningId === q.id ? "Đang chuyển..." : `⚡ Chuyển sang môn ${mismatch.suggestedSubject}`}</span>
                      </button>
                    </div>
                  );
                })()}

                {/* Question Text */}
                <div className="prose prose-slate max-w-none min-w-0 overflow-x-clip text-slate-900 text-[15px] sm:text-[15.5px] font-medium leading-[1.65] font-sans [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full [&_.katex-display]:py-1.5 [&_.katex-display]:my-1.5 [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:object-contain">

                  <ReactMarkdown
                    components={adminMarkdownComponents}
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(q.text)}
                  </ReactMarkdown>
                </div>

                {/* Image if present (deduplicated against Markdown/HTML embedded images) */}
                {shouldShowStandaloneImage(q.text, q.imageUrl) &&
                  q.imageUrl &&
                  isRenderableImageSrc(q.imageUrl) && (
                    <div className="p-2 bg-white border border-slate-200 rounded-2xl block w-full max-w-md">
                      <AdminSafeImg
                        src={normalizeImageSrc(q.imageUrl)}
                        alt="Minh họa đề bài"
                        className="max-h-64 max-w-full w-auto h-auto rounded-xl object-contain"
                      />
                    </div>
                  )}

                {/* Options Section */}
                {q.options && q.options.length > 0 && (
                  <div className="space-y-1.5 min-w-0 max-w-full">
                    <div className={`grid grid-cols-1 gap-3 pt-1 ${resolveOptionGridMode(q.options) === "two-col" ? "sm:grid-cols-2" : ""}`}>
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = isOptionCorrect(opt, q);
                        return (
                          <div
                            key={opt.id}
                            onClick={() => handleRequestKeyChange(q, opt, oIdx)}
                            className={`p-2.5 sm:p-3 rounded-2xl border flex items-start gap-2.5 min-w-0 max-w-full text-sm transition-colors cursor-pointer ${
                              isCorrect
                                ? "border-emerald-500 bg-emerald-50/90 ring-1 ring-emerald-200 font-bold"
                                : "border-slate-200 bg-slate-50/50 hover:border-amber-300 hover:bg-amber-50/20 text-slate-800"
                            }`}
                            title={isCorrect ? "Đáp án đúng hiện tại (đã khóa an toàn)" : "🔒 Key đã khóa chống nhấn nhầm. Bấm để mở bảng cảnh báo đổi đáp án"}
                          >
                            <span
                              className={`w-7 h-7 rounded-xl font-black flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                                isCorrect ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <div className="prose prose-sm max-w-none min-w-0 flex-1 overflow-x-clip font-normal text-slate-800 text-sm font-sans [&_.katex-display]:my-1 [&_.katex-display]:overflow-x-auto [&_p]:my-0">
                              {opt.text && (
                                <ReactMarkdown
                                  components={adminOptionMarkdownComponents}
                                  remarkPlugins={[remarkGfm, remarkMath]}
                                  rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                                >
                                  {preprocessLatex(opt.text.trim().replace(/^(\d+(?:[.,]\d+)?)\.$/, "$1"))}
                                </ReactMarkdown>
                              )}
                              {shouldShowStandaloneImage(opt.text, opt.imageUrl) &&
                                opt.imageUrl &&
                                isRenderableImageSrc(opt.imageUrl) && (
                                  <div className="mt-1.5 p-1 bg-white border border-slate-200 rounded-lg block w-full max-w-xs">
                                    <AdminSafeImg
                                      src={normalizeImageSrc(opt.imageUrl)}
                                      alt={`Ảnh ${String.fromCharCode(65 + oIdx)}`}
                                      className="max-h-36 max-w-full w-auto h-auto rounded object-contain"
                                    />
                                  </div>
                                )}
                            </div>
                            {isCorrect && (
                              <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <Lock className="w-3 h-3 text-emerald-700" /> Key đã khóa
                                </span>
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1.5 pt-1 text-xs text-slate-500 font-medium">
                      <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        <strong>Bảo vệ Key:</strong> Các đáp án được khóa an toàn để tránh nhấn nhầm. Nhấp vào phương án để mở bảng cảnh báo cân nhắc thay đổi key.
                      </span>
                    </div>
                  </div>
                )}


                {/* Fill-in numerical answer */}
                {(!q.options || q.options.length === 0) && q.correctAnswerId && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-emerald-800">Đáp án điền số:</span>
                    <span className="font-mono font-black text-emerald-700">{q.correctAnswerId}</span>
                  </div>
                )}

                {/* Explanation Section */}
                {q.explanation && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => toggleExplanation(q.id)}
                      className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer py-1"
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      <span>{isExpanded ? "Thu gọn lời giải" : "💡 Xem lời giải chi tiết"}</span>
                    </button>

                    {isExpanded && (
                      <div className="mt-2 p-4 bg-blue-50/50 border border-blue-100 rounded-2xl space-y-2 animate-in fade-in duration-150">
                        <div className="max-w-none text-slate-800 text-[14.5px] leading-[1.7] font-sans overflow-x-clip [&_p]:my-1.5 [&_p]:text-[14.5px] [&_li]:text-[14.5px] [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full [&_.katex-display]:py-1.5">
                          <ReactMarkdown
                            components={adminMarkdownComponents}
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                          >
                            {preprocessLatex(q.explanation)}
                          </ReactMarkdown>
                        </div>
                        {shouldShowStandaloneImage(q.explanation, q.keyImageUrl) &&
                          q.keyImageUrl &&
                          isRenderableImageSrc(q.keyImageUrl) && (
                            <div className="mt-2 p-2 bg-white rounded-xl border border-blue-100 block w-full max-w-md">
                              <AdminSafeImg
                                src={normalizeImageSrc(q.keyImageUrl)}
                                alt="Ảnh lời giải key"
                                className="max-h-56 max-w-full w-auto h-auto rounded-lg object-contain"
                              />
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Clean Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs font-semibold text-slate-600 bg-white p-4 rounded-2xl shadow-2xs">
          <div>
            Trang <strong>{page}</strong> / <strong>{totalPages}</strong> (Tổng {total} câu)
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer font-bold"
            >
              <ChevronLeft className="w-4 h-4" /> Trước
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer font-bold"
            >
              Sau <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 5. Question Edit Modal (All-in-One) */}
      {editingQuestion && (
        <QuestionEditModal
          question={editingQuestion}
          isOpen={Boolean(editingQuestion)}
          onClose={() => setEditingQuestion(null)}
          onSave={(updatedQ) => {
            setQuestions((prev) =>
              prev.map((q) => (q.id === updatedQ.id ? updatedQ : q))
            );
            fetchHealthReport();
          }}
        />
      )}

      {/* 6. Bảng cảnh báo cân nhắc thay đổi Key (Chống bấm nhầm) */}
      <ConfirmKeyChangeModal
        isOpen={Boolean(pendingKeyChange)}
        target={pendingKeyChange}
        isSubmitting={isChangingKey}
        onClose={() => setPendingKeyChange(null)}
        onConfirm={handleConfirmKeyChange}
      />

      {/* 7. Thông báo nổi (Floating Toast) trạng thái Key */}
      {keyToast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200 pointer-events-none">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs font-bold ${
              keyToast.type === "success"
                ? "bg-emerald-950 text-white border-emerald-700 shadow-emerald-950/20"
                : "bg-slate-900 text-white border-slate-700 shadow-slate-950/20"
            }`}
          >
            {keyToast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span>{keyToast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
