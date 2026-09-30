"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Play, 
  ArrowRight, 
  BookOpen, 
  Zap, 
  Clock,
  BookMarked
} from "lucide-react";
import Link from "next/link";
import { getLocalMistakes } from "@/lib/mistakeStorage";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

export function StudentPracticeHub() {
  const router = useRouter();
  const [selectedGroup, setSelectedGroup] = useState<"group-1" | "group-2" | "group-3">("group-1");
  const [loadingMode, setLoadingMode] = useState<string | null>(null);
  const [mistakeCount, setMistakeCount] = useState<number>(0);

  useEffect(() => {
    const loadCount = () => {
      const list = getLocalMistakes();
      setMistakeCount(list.filter(m => !m.isMastered).length);
    };
    loadCount();
    window.addEventListener("hsa_mistakes_updated", loadCount);
    return () => window.removeEventListener("hsa_mistakes_updated", loadCount);
  }, []);

  const handleStartExam = async (mode: string) => {
    try {
      setLoadingMode(mode);
      const res = await fetch("/api/exams/start-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });

      const data = await res.json();
      if (data.success && data.redirectTo) {
        router.push(data.redirectTo);
      } else {
        alert(data.error || "Không thể khởi tạo phòng thi.");
        setLoadingMode(null);
      }
    } catch {
      alert("Lỗi kết nối khi khởi tạo đề thi.");
      setLoadingMode(null);
    }
  };

  const getFullModeName = () => {
    if (selectedGroup === "group-1") return "full-group-1";
    if (selectedGroup === "group-2") return "full-group-2";
    return "full-group-3";
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Lively Loading Screen Overlay */}
      {loadingMode && (
        <LoadingScreen
          title="Đang Chuẩn Bị Phòng Thi Chuẩn HSA"
          subtitle="Hệ thống đang cấu hình môi trường khảo thí tiêu chuẩn ĐHQGHN..."
          mode="exam"
          fullScreen={true}
        />
      )}
      
      {/* ===== HERO: THI THỬ CHUẨN HSA ===== */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col justify-between space-y-6">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-4 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/20 backdrop-blur-md">
            Môi Trường Khảo Thí Chuẩn Hóa
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
            Thi Thử Chuẩn HSA (150 câu · 195 phút · Thang điểm 150)
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Mô phỏng 1:1 định dạng kỳ thi ĐGNL ĐHQGHN với 3 phần thi độc lập: Tư duy Định lượng (Toán), Tư duy Định tính (Văn học) và Phần tự chọn theo tổ hợp.
          </p>

          {/* Modern Segmented Selector for Section 3 */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <span className="text-xs text-slate-400 font-medium shrink-0">Tổ hợp Phần 3:</span>
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 gap-1">
              <button
                type="button"
                onClick={() => setSelectedGroup("group-1")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedGroup === "group-1"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>Tổ hợp 1: Tiếng Anh</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGroup("group-2")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedGroup === "group-2"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>Tổ hợp 2: KHTN (Lý - Hóa - Sinh)</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGroup("group-3")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedGroup === "group-3"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>Tổ hợp 3: KHXH (Sử - Địa)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 relative z-10">
          <button
            type="button"
            disabled={Boolean(loadingMode)}
            onClick={() => handleStartExam(getFullModeName())}
            className="py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-black shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            {loadingMode?.startsWith("full") ? (
              <>
                <span className="animate-spin text-lg">⏳</span>
                <span>Đang khởi tạo phòng thi...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white shrink-0" />
                <span>Bắt đầu thi thử ngay</span>
              </>
            )}
          </button>

          <Link
            href="/exams"
            className="text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-1.5 py-2"
          >
            <span>Xem toàn bộ kho đề &rarr;</span>
          </Link>
        </div>
      </div>

      {/* ===== SECONDARY: LUYỆN TẬP NHANH HÔM NAY ===== */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            Luyện Tập Nhanh Hôm Nay
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rèn luyện kỹ năng phản xạ và đọc hiểu với các bài luyện tập ngắn.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {/* Tile 1: 15 phút Phản xạ nhanh */}
          <div className="group relative bg-gradient-to-br from-amber-500/[0.08] via-amber-500/[0.02] to-white border border-amber-200/90 hover:border-amber-400 rounded-2xl p-5 shadow-xs hover:shadow-lg hover:shadow-amber-500/10 transition-all flex flex-col justify-between space-y-4 overflow-hidden">
            <div className="space-y-2 relative z-10">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[11px] flex items-center gap-1 border border-amber-300/60">
                  <Zap className="w-3 h-3 text-amber-600 fill-amber-600" />
                  15 phút · Phản xạ nhanh (15 câu)
                </span>
                <span className="text-xs text-slate-500 font-semibold flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-amber-600" /> 15p
                </span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-amber-700 transition-colors">
                Phản xạ nhanh (15 câu)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                15 câu hỏi trắc nghiệm tổng hợp bất kỳ giúp kích hoạt tư duy nhanh và rèn luyện tốc độ xử lý đề thi.
              </p>
            </div>

            <div className="pt-2 relative z-10">
              <button
                type="button"
                disabled={Boolean(loadingMode)}
                onClick={() => handleStartExam("sprint-15")}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs group-hover:shadow-md group-hover:shadow-amber-500/20"
              >
                {loadingMode === "sprint-15" ? "Đang tải..." : "Bắt đầu ngay →"}
              </button>
            </div>
          </div>

          {/* Tile 2: 30 phút Đọc hiểu ngữ liệu */}
          <div className="group relative bg-gradient-to-br from-purple-500/[0.08] via-indigo-500/[0.02] to-white border border-purple-200/90 hover:border-purple-400 rounded-2xl p-5 shadow-xs hover:shadow-lg hover:shadow-purple-500/10 transition-all flex flex-col justify-between space-y-4 overflow-hidden">
            <div className="space-y-2 relative z-10">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-extrabold text-[11px] flex items-center gap-1 border border-purple-300/60">
                  <BookOpen className="w-3 h-3 text-purple-600" />
                  30 phút · Đọc hiểu ngữ liệu (chùm câu)
                </span>
                <span className="text-xs text-slate-500 font-semibold flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-purple-600" /> 30p
                </span>
              </div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-purple-700 transition-colors">
                Đọc hiểu ngữ liệu (chùm câu)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Các đoạn trích Văn học, Lịch sử, Khoa học kèm chùm câu hỏi con liên hoàn — điểm cốt lõi giúp bứt phá band điểm cao.
              </p>
            </div>

            <div className="pt-2 relative z-10">
              <button
                type="button"
                disabled={Boolean(loadingMode)}
                onClick={() => handleStartExam("reading-30")}
                className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-[0.99] text-white font-black text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs group-hover:shadow-md group-hover:shadow-purple-600/20"
              >
                {loadingMode === "reading-30" ? "Đang tải..." : "Bắt đầu ngay →"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== TERTIARY: CÂU HỎI CẦN CỦNG CỐ ===== */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-white border border-emerald-200/80 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] flex items-center gap-1 border border-emerald-300/50">
              <BookMarked className="w-3 h-3 text-emerald-700" />
              Sổ tay lỗi sai
            </span>
            <span className="text-xs text-slate-500 font-medium font-mono">
              {mistakeCount} câu tồn đọng
            </span>
          </div>
          <h3 className="font-bold text-base sm:text-lg text-slate-900">
            Câu Hỏi Cần Củng Cố
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
            Các câu bạn làm sai được tự động lưu trữ để ôn tập theo mức độ thành thạo và lặp lại ngắt quãng.
          </p>
        </div>

        <Link
          href="/mistakes"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all self-start sm:self-auto shrink-0 flex items-center gap-1.5 cursor-pointer"
        >
          <span>Xem câu hỏi cần ôn ({mistakeCount})</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
