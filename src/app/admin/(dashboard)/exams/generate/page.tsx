"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BankStats, ExamGenerationConfig, BankSection } from "@/types/questionBank";
import { ExamCategory } from "@/types/exam";
import { 
  Shuffle, 
  Sparkles, 
  Calculator, 
  FileText, 
  Compass, 
  Globe2, 
  Layers, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import Link from "next/link";

export default function AdminGenerateExamPage() {
  const router = useRouter();
  const [stats, setStats] = useState<BankStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Configuration
  const [preset, setPreset] = useState<string>("full-hsa");
  const [examTitle, setExamTitle] = useState("Đề Thi ĐGNL ĐHQGHN - Sinh Ngẫu Nhiên Số 01");
  const [examId, setExamId] = useState(`hsa-random-${Date.now().toString().slice(-4)}`);
  const [examCategory, setExamCategory] = useState<ExamCategory>("full");
  const [totalDuration, setTotalDuration] = useState(195);

  // Section Counts
  const [quantCount, setQuantCount] = useState(50);
  const [qualCount, setQualCount] = useState(50);
  const [scienceCount, setScienceCount] = useState(50);
  const [englishCount, setEnglishCount] = useState(0);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/questions?limit=1");
        const data = await res.json();
        if (data.stats) {
          setStats(data.stats);
        }
      } catch (err) {
        console.error("Error loading stats:", err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const handleApplyPreset = (type: string) => {
    setPreset(type);
    setError(null);

    const randomSuffix = Math.floor(100 + Math.random() * 900);

    if (type === "full-hsa") {
      setExamTitle(`Đề Thi Chuẩn HSA 150 Câu (Phần 3: Tiếng Anh) #${randomSuffix}`);
      setExamId(`hsa-full-en-${randomSuffix}`);
      setExamCategory("full");
      setTotalDuration(195);
      setQuantCount(50);
      setQualCount(50);
      setScienceCount(0);
      setEnglishCount(50);
    } else if (type === "full-hsa-science") {
      setExamTitle(`Đề Thi Chuẩn HSA 150 Câu (Phần 3: Khoa Học) #${randomSuffix}`);
      setExamId(`hsa-full-sci-${randomSuffix}`);
      setExamCategory("full");
      setTotalDuration(195);
      setQuantCount(50);
      setQualCount(50);
      setScienceCount(50);
      setEnglishCount(0);
    } else if (type === "quantitative") {
      setExamTitle(`Đề Luyện Tư Duy Định Lượng (Sinh Ngẫu Nhiên #${randomSuffix})`);
      setExamId(`dinh-luong-random-${randomSuffix}`);
      setExamCategory("quantitative");
      setTotalDuration(75);
      setQuantCount(50);
      setQualCount(0);
      setScienceCount(0);
      setEnglishCount(0);
    } else if (type === "qualitative") {
      setExamTitle(`Đề Luyện Tư Duy Định Tính (Sinh Ngẫu Nhiên #${randomSuffix})`);
      setExamId(`dinh-tinh-random-${randomSuffix}`);
      setExamCategory("qualitative");
      setTotalDuration(60);
      setQuantCount(0);
      setQualCount(50);
      setScienceCount(0);
      setEnglishCount(0);
    } else if (type === "science") {
      setExamTitle(`Đề Luyện Khoa Học Tự Nhiên & Xã Hội (Sinh Ngẫu Nhiên #${randomSuffix})`);
      setExamId(`khoa-hoc-random-${randomSuffix}`);
      setExamCategory("science");
      setTotalDuration(60);
      setQuantCount(0);
      setQualCount(0);
      setScienceCount(50);
      setEnglishCount(0);
    } else if (type === "english") {
      setExamTitle(`Đề Luyện Tiếng Anh HSA (Sinh Ngẫu Nhiên #${randomSuffix})`);
      setExamId(`tieng-anh-random-${randomSuffix}`);
      setExamCategory("english");
      setTotalDuration(60);
      setQuantCount(0);
      setQualCount(0);
      setScienceCount(0);
      setEnglishCount(50);
    }
  };

  const handleGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const sections = [];

    if (quantCount > 0) {
      sections.push({
        id: "sec-quant",
        title: "Phần 1: Tư duy định lượng (Toán học)",
        sectionType: "quantitative" as BankSection,
        count: quantCount,
        durationMinutes: preset === "full-hsa" ? 75 : totalDuration,
      });
    }

    if (qualCount > 0) {
      sections.push({
        id: "sec-qual",
        title: "Phần 2: Tư duy định tính (Ngữ văn)",
        sectionType: "qualitative" as BankSection,
        count: qualCount,
        durationMinutes: preset === "full-hsa" ? 60 : totalDuration,
      });
    }

    if (scienceCount > 0) {
      sections.push({
        id: "sec-sci",
        title: "Phần 3: Khoa học Tự nhiên & Xã hội",
        sectionType: "science" as BankSection,
        count: scienceCount,
        durationMinutes: preset === "full-hsa" ? 60 : totalDuration,
      });
    }

    if (englishCount > 0) {
      sections.push({
        id: "sec-eng",
        title: "Phần Ngoại ngữ: Tiếng Anh",
        sectionType: "english" as BankSection,
        count: englishCount,
        durationMinutes: totalDuration,
      });
    }

    if (sections.length === 0) {
      setError("Vui lòng chọn ít nhất 1 phần thi có số lượng câu hỏi > 0.");
      return;
    }

    const payload: ExamGenerationConfig = {
      id: examId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-"),
      title: examTitle.trim(),
      category: examCategory,
      durationMinutes: totalDuration,
      sections,
    };

    try {
      setGenerating(true);
      const res = await fetch("/api/exams/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        alert(`Đã sinh thành công đề thi "${payload.title}" (${sections.reduce((a, b) => a + b.count, 0)} câu hỏi bốc ngẫu nhiên)!`);
        router.push("/admin/exams");
      } else {
        setError(data.error || "Không thể sinh đề thi.");
      }
    } catch (err: any) {
      setError("Lỗi kết nối khi gửi yêu cầu sinh đề.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/questions"
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Shuffle className="w-6 h-6 text-amber-500" /> Sinh Đề Thi Ngẫu Nhiên Từ Ngân Hàng
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động bốc ngẫu nhiên câu hỏi theo cấu hình từng phần và xuất bản thành đề thi hoàn chỉnh.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Preset Selector Cards */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
          1. Chọn mẫu cấu hình đề thi chuẩn
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => handleApplyPreset("full-hsa")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              preset === "full-hsa"
                ? "border-amber-400 bg-amber-50/50 ring-2 ring-amber-200 shadow-xs"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Layers className="w-4 h-4 text-amber-600" />
              <span className="font-extrabold text-xs text-slate-900">Đề Full HSA (Phần 3: Tiếng Anh)</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              50 Định lượng + 50 Định tính + 50 Tiếng Anh (195 phút).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset("full-hsa-science")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              preset === "full-hsa-science"
                ? "border-amber-400 bg-amber-50/50 ring-2 ring-amber-200 shadow-xs"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Layers className="w-4 h-4 text-amber-600" />
              <span className="font-extrabold text-xs text-slate-900">Đề Full HSA (Phần 3: Khoa Học)</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              50 Định lượng + 50 Định tính + 50 Khoa học (195 phút).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset("quantitative")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              preset === "quantitative"
                ? "border-blue-400 bg-blue-50/50 ring-2 ring-blue-200 shadow-xs"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Calculator className="w-4 h-4 text-blue-600" />
              <span className="font-extrabold text-xs text-slate-900">Tư Duy Định Lượng</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              50 câu Toán học chuyên sâu (75 phút).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset("qualitative")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              preset === "qualitative"
                ? "border-emerald-400 bg-emerald-50/50 ring-2 ring-emerald-200 shadow-xs"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span className="font-extrabold text-xs text-slate-900">Tư Duy Định Tính</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              50 câu Ngữ văn - Tiếng Việt (60 phút).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset("science")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              preset === "science"
                ? "border-amber-400 bg-amber-50/50 ring-2 ring-amber-200 shadow-xs"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Compass className="w-4 h-4 text-amber-600" />
              <span className="font-extrabold text-xs text-slate-900">Khoa Học Tự Nhiên & XH</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              50 câu Lý, Hóa, Sinh, Sử, Địa (60 phút).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleApplyPreset("english")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              preset === "english"
                ? "border-purple-400 bg-purple-50/50 ring-2 ring-purple-200 shadow-xs"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Globe2 className="w-4 h-4 text-purple-600" />
              <span className="font-extrabold text-xs text-slate-900">Ngoại Ngữ Tiếng Anh</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              50 câu Tiếng Anh chuyên sâu (60 phút).
            </p>
          </button>
        </div>
      </div>

      {/* Generation Form Configuration */}
      <form onSubmit={handleGenerateSubmit} className="space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
          <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
            2. Thông tin đề thi & Cấu hình chi tiết
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Tên Đề Thi:
              </label>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mã Đề (ID URL):
              </label>
              <input
                type="text"
                required
                value={examId}
                onChange={(e) => setExamId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Section Pickers */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <span className="text-xs font-bold text-slate-600 block">
              Số lượng câu hỏi bốc ngẫu nhiên từ kho cho từng phần:
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-blue-900 block">1. Tư duy định lượng (Toán)</span>
                  <span className="text-[10px] text-blue-600">Kho có sẵn: {stats?.quantitative || 0} câu</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max={stats?.quantitative || 200}
                  value={quantCount}
                  onChange={(e) => setQuantCount(Number(e.target.value))}
                  className="w-20 px-3 py-1.5 bg-white border border-blue-200 rounded-xl text-xs font-bold text-center text-blue-900"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-emerald-900 block">2. Tư duy định tính (Văn)</span>
                  <span className="text-[10px] text-emerald-600">Kho có sẵn: {stats?.qualitative || 0} câu</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max={stats?.qualitative || 200}
                  value={qualCount}
                  onChange={(e) => setQualCount(Number(e.target.value))}
                  className="w-20 px-3 py-1.5 bg-white border border-emerald-200 rounded-xl text-xs font-bold text-center text-emerald-900"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-amber-900 block">3. Khoa học Tự nhiên & Xã hội</span>
                  <span className="text-[10px] text-amber-600">Kho có sẵn: {stats?.science || 0} câu</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max={stats?.science || 200}
                  value={scienceCount}
                  onChange={(e) => setScienceCount(Number(e.target.value))}
                  className="w-20 px-3 py-1.5 bg-white border border-amber-200 rounded-xl text-xs font-bold text-center text-amber-900"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-purple-900 block">4. Ngoại ngữ (Tiếng Anh)</span>
                  <span className="text-[10px] text-purple-600">Kho có sẵn: {stats?.english || 0} câu</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max={stats?.english || 200}
                  value={englishCount}
                  onChange={(e) => setEnglishCount(Number(e.target.value))}
                  className="w-20 px-3 py-1.5 bg-white border border-purple-200 rounded-xl text-xs font-bold text-center text-purple-900"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700">
              Tổng số câu hỏi sẽ được sinh: <strong className="text-amber-600 text-sm">{quantCount + qualCount + scienceCount + englishCount} câu</strong>
            </span>
            <span className="text-slate-500 font-medium">
              Thời gian làm bài: <strong>{totalDuration} phút</strong>
            </span>
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end gap-3">
          <Link
            href="/admin/questions"
            className="px-5 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
          >
            Hủy bỏ
          </Link>

          <button
            type="submit"
            disabled={generating || (quantCount + qualCount + scienceCount + englishCount === 0)}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer"
          >
            {generating ? (
              <>
                <span className="animate-spin">⏳</span> Đang bốc ngẫu nhiên & xuất bản đề...
              </>
            ) : (
              <>
                <Shuffle className="w-4 h-4" /> Bốc ngẫu nhiên & Xuất bản đề thi ngay
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
