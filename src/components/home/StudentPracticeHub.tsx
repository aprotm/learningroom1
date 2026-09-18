"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Play, 
  Calculator, 
  FileText, 
  Globe2, 
  Compass, 
  Clock, 
  Layers, 
  ArrowRight,
  Sparkles,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Zap,
  Check,
  ShieldCheck,
  BarChart3,
  Award,
  Flame,
  Target,
  BookMarked,
  TrendingUp,
  Cpu,
  HelpCircle
} from "lucide-react";
import Link from "next/link";

export function StudentPracticeHub() {
  const router = useRouter();
  const [selectedGroup, setSelectedGroup] = useState<"group-1" | "group-2" | "group-3">("group-1");
  const [loadingMode, setLoadingMode] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<"100" | "110" | "120">("110");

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

  const getSelectedGroupName = () => {
    if (selectedGroup === "group-1") return "Tổ hợp 1: Tiếng Anh";
    if (selectedGroup === "group-2") return "Tổ hợp 2: Lý - Hóa - Sinh";
    return "Tổ hợp 3: Sinh - Sử - Địa";
  };

  return (
    <div className="space-y-10 font-sans">
      
      {/* ===== TOP GAMIFIED BANNER: STREAK & LEVEL QUICK BAR ===== */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-900/90 via-indigo-900/90 to-slate-900 text-white shadow-md border border-white/10 relative overflow-hidden">
        {/* Glow ambient */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-xl shrink-0">
            🔥
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-black text-amber-300 uppercase tracking-wider">
                Chuỗi Streak Ôn Luyện: 5 Ngày Liên Tiếp
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-bold">
                +150 XP Hôm nay
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300 font-medium">
              Duy trì thói quen luyện ít nhất 15 câu mỗi ngày để giữ vững phong độ phòng thi!
            </p>
          </div>
        </div>

        {/* Quick Streak Action */}
        <div className="flex items-center gap-2 relative z-10 w-full sm:w-auto justify-end">
          <button
            type="button"
            disabled={Boolean(loadingMode)}
            onClick={() => handleStartExam("sprint-15")}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Sprint 15 Phút Cứu Streak</span>
          </button>
        </div>
      </div>

      {/* ===== BENTO BOX GRID LAUNCHER ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        
        {/* TILE 1: HERO TILE (7 Cols on lg) - PHÒNG THI FULL 150 CÂU */}
        <div className="lg:col-span-7 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col justify-between space-y-6">
          
          {/* Ambient Glows */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

          {/* Header Badges & Title */}
          <div className="space-y-3 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-extrabold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                Chuẩn Định Dạng 2026
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold tracking-wide">
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                Thang Điểm 150
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-extrabold tracking-wide">
                <Clock className="w-3.5 h-3.5 text-purple-400" />
                195 Phút · 3 Phần Độc Lập
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
              Phòng Thi Thử Chuẩn HSA ĐHQGHN
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
              Mô phỏng 100% trải nghiệm thi trên máy tính (CBT): Tự động đếm ngược từng phần thi, khóa phần thi khi hết giờ và cung cấp lời giải thích KaTeX chuyên sâu.
            </p>
          </div>

          {/* Phần 3 Selector */}
          <div className="space-y-3 relative z-10 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-400" />
                Chọn Tổ Hợp Phần 3 (50 câu - 60 phút):
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Tổ hợp 1 */}
              <button
                type="button"
                onClick={() => setSelectedGroup("group-1")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-1.5 ${
                  selectedGroup === "group-1"
                    ? "bg-blue-600/30 border-blue-400 ring-2 ring-blue-400/50 text-white"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-white/10">
                    Tổ hợp 1
                  </span>
                  {selectedGroup === "group-1" && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                </div>
                <strong className="text-sm font-bold block">Tiếng Anh</strong>
                <span className="text-[11px] text-slate-400">Khối D01, A01, Ngoại ngữ</span>
              </button>

              {/* Tổ hợp 2 */}
              <button
                type="button"
                onClick={() => setSelectedGroup("group-2")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-1.5 ${
                  selectedGroup === "group-2"
                    ? "bg-purple-600/30 border-purple-400 ring-2 ring-purple-400/50 text-white"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-white/10">
                    Tổ hợp 2
                  </span>
                  {selectedGroup === "group-2" && <CheckCircle2 className="w-4 h-4 text-purple-400" />}
                </div>
                <strong className="text-sm font-bold block">Lý - Hóa - Sinh</strong>
                <span className="text-[11px] text-slate-400">Khoa học Tự nhiên (KHTN)</span>
              </button>

              {/* Tổ hợp 3 */}
              <button
                type="button"
                onClick={() => setSelectedGroup("group-3")}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-1.5 ${
                  selectedGroup === "group-3"
                    ? "bg-amber-600/30 border-amber-400 ring-2 ring-amber-400/50 text-white"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-white/10">
                    Tổ hợp 3
                  </span>
                  {selectedGroup === "group-3" && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                </div>
                <strong className="text-sm font-bold block">Sinh - Sử - Địa</strong>
                <span className="text-[11px] text-slate-400">Khoa học Xã hội (KHXH)</span>
              </button>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative z-10">
            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam(getFullModeName())}
              className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm sm:text-base font-black shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 group"
            >
              {loadingMode?.startsWith("full") ? (
                <>
                  <span className="animate-spin text-lg">⏳</span>
                  <span>Đang khởi tạo phòng thi...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-white shrink-0 group-hover:scale-110 transition-transform" />
                  <span>Vào Thi Đề Full 150 Câu Ngay ({getSelectedGroupName().split(":")[0]})</span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            <Link
              href="/exams"
              className="py-4 px-5 rounded-2xl border border-white/15 bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-bold transition-all text-center flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Kho Đề Cố Định</span>
            </Link>
          </div>
        </div>

        {/* TILE 2 & 3 (5 Cols on lg) - STACKED BENTO TILES */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
          
          {/* Mini Tile A: SPRINT 15 PHÚT (TĂNG TỐC PHẢN XẠ) */}
          <div className="bento-card p-5 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-white border-2 border-amber-200/80 flex flex-col justify-between space-y-3 group">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-600 fill-amber-600" />
                  Sprint Tốc Độ
                </span>
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-600" /> 15 Phút
                </span>
              </div>
              <h3 className="font-black text-base text-slate-900 group-hover:text-amber-600 transition-colors">
                Thử Thách Phản Xạ 15 Phút
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                15 câu hỏi trắc nghiệm tổng hợp bất kỳ giúp kích hoạt tư duy nhanh và giữ vững streak học tập mỗi ngày.
              </p>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("sprint-15")}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {loadingMode === "sprint-15" ? "Đang tải..." : "Bắt đầu 15 phút ngay →"}
            </button>
          </div>

          {/* Mini Tile B: LUYỆN CHÙM NGỮ LIỆU ĐỌC HIỂU */}
          <div className="bento-card p-5 bg-gradient-to-br from-purple-500/10 via-indigo-500/5 to-white border-2 border-purple-200/80 flex flex-col justify-between space-y-3 group">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-purple-600" />
                  Đặc Quyền ĐGNL
                </span>
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-purple-600" /> 30 Phút
                </span>
              </div>
              <h3 className="font-black text-base text-slate-900 group-hover:text-purple-600 transition-colors">
                Luyện Chùm Đọc Hiểu & Ngữ Liệu Dài
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Các đoạn trích Văn học, Lịch sử, Khoa học kèm chùm câu hỏi con liên hoàn — điểm cốt lõi giúp bứt phá 110+.
              </p>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("group-passage")}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {loadingMode === "group-passage" ? "Đang tải..." : "Luyện chùm văn bản ngay →"}
            </button>
          </div>

        </div>
      </div>

      {/* ===== ROW 2: SỔ TAY LỖI SAI + TARGET DỰ ĐOÁN ĐIỂM ===== */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
        
        {/* TILE: SỔ TAY LỖI SAI THÔNG MINH (Spaced Repetition) (6 cols) */}
        <div className="md:col-span-6 bento-card p-6 sm:p-7 bg-gradient-to-br from-rose-500/10 via-pink-500/5 to-white border-2 border-rose-200/80 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1">
                <BookMarked className="w-3 h-3 text-rose-600" />
                AI Spaced Repetition
              </span>
              <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200/40">
                Tự động gom câu sai
              </span>
            </div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">
              Sổ Tay Câu Hỏi Sai & Ôn Lại
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-normal">
              Mỗi câu trả lời sai trong phòng thi sẽ tự động được hệ thống đánh dấu và gom vào Sổ tay lỗi sai cá nhân, hỗ trợ học sinh ôn luyện ngắt quãng cho đến khi thành thạo.
            </p>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <Link
              href="/mistakes"
              className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm text-center shadow-sm shadow-rose-500/20 transition-all flex items-center justify-center gap-2"
            >
              <BookMarked className="w-4 h-4" />
              <span>Mở Sổ Tay Lỗi Sai Của Bạn</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* TILE: TARGET ĐIỂM HSA & GỢI Ý TRƯỜNG ĐẠI HỌC (6 cols) */}
        <div className="md:col-span-6 bento-card p-6 sm:p-7 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-white border-2 border-emerald-200/80 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1">
                <Target className="w-3 h-3 text-emerald-600" />
                Target Readiness
              </span>
              <span className="text-xs font-black text-emerald-700">
                Mục tiêu: {selectedTarget}+ Điểm
              </span>
            </div>

            <h3 className="text-lg font-black text-slate-900 tracking-tight">
              Mục Tiêu & Cơ Hội Xét Tuyển Đại Học
            </h3>

            {/* Target Selectors */}
            <div className="flex items-center gap-2 pt-1">
              {(["100", "110", "120"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTarget(t)}
                  className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    selectedTarget === t
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  }`}
                >
                  {t}+ Điểm
                </button>
              ))}
            </div>

            {/* Target University Suggestion Box */}
            <div className="p-3 bg-white/90 rounded-xl border border-emerald-200/60 text-xs space-y-1">
              <span className="font-extrabold text-slate-800 block">
                {selectedTarget === "120"
                  ? "🏆 Top 1% Toàn Quốc: Cơ hội rộng mở vào các ngành Hot nhất"
                  : selectedTarget === "110"
                  ? "🎯 Top 5% Thí Sinh: Cơ hội xét tuyển cao vào khối trường Top đầu"
                  : "🚀 Đạt Chuẩn Ngưỡng Đảm Bảo Chất Lượng Đầu Vào"}
              </span>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                {selectedTarget === "120"
                  ? "ĐH Ngoại Thương, ĐH Bách Khoa Hà Nội, Khoa CNTT - ĐH Công Nghệ ĐHQGHN, ĐH Y Hà Nội."
                  : selectedTarget === "110"
                  ? "ĐH Kinh Tế - ĐHQGHN, Học Viện Ngoại Giao, ĐH Quốc Tế, Khoa Luật ĐHQGHN."
                  : "ĐH Khoa Học Tự Nhiên, ĐH Sư Phạm Hà Nội, ĐH Thương Mại, HV Tài Chính."}
              </p>
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between text-xs text-emerald-800 font-bold">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              Tăng trung bình 12–18 điểm sau 2 tuần luyện đề
            </span>
            <Link href="/dashboard" className="hover:underline flex items-center gap-1">
              Xem Radar &rarr;
            </Link>
          </div>
        </div>

      </div>

      {/* ===== ROW 3: LUYỆN TẬP TỪNG PHÂN MÔN ĐỘC LẬP (50 CÂU) ===== */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-600" />
              Luyện Tập Nhanh Theo Từng Phân Môn Độc Lập
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Củng cố từng phần thi riêng biệt với đề 50 câu chọn lọc ngẫu nhiên từ ngân hàng câu hỏi.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 self-start sm:self-auto bg-slate-100 px-3 py-1 rounded-full">
            50 câu ngẫu nhiên / lượt
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1: Toán */}
          <div className="bento-card p-5 bg-white flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/40">
                  Phần 1
                </span>
                <h4 className="font-black text-base text-slate-900 group-hover:text-blue-600 transition-colors mt-1">
                  Tư Duy Định Lượng
                </h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Toán học, hàm số, hình không gian, xác suất và điền đáp số chính xác.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                <span>50 câu / 75 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("quantitative")}
              className="w-full py-2.5 rounded-xl bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-800 text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "quantitative" ? "Đang khởi tạo..." : "Luyện môn Toán →"}
            </button>
          </div>

          {/* Card 2: Văn */}
          <div className="bento-card p-5 bg-white flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/40">
                  Phần 2
                </span>
                <h4 className="font-black text-base text-slate-900 group-hover:text-emerald-600 transition-colors mt-1">
                  Tư Duy Định Tính
                </h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ngữ văn, tiếng Việt thực hành, phong cách ngôn ngữ và đọc hiểu logic.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                <span>50 câu / 60 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("qualitative")}
              className="w-full py-2.5 rounded-xl bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white text-slate-800 text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "qualitative" ? "Đang khởi tạo..." : "Luyện môn Văn →"}
            </button>
          </div>

          {/* Card 3: Tiếng Anh */}
          <div className="bento-card p-5 bg-white flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                <Globe2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200/40">
                  Phần 3 (Tự chọn)
                </span>
                <h4 className="font-black text-base text-slate-900 group-hover:text-purple-600 transition-colors mt-1">
                  Môn Tiếng Anh
                </h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ngữ pháp, từ vựng học thuật, đọc hiểu đoạn văn và giao tiếp ngôn ngữ.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-purple-500" />
                <span>50 câu / 60 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("english")}
              className="w-full py-2.5 rounded-xl bg-slate-100 group-hover:bg-purple-600 group-hover:text-white text-slate-800 text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "english" ? "Đang khởi tạo..." : "Luyện Tiếng Anh →"}
            </button>
          </div>

          {/* Card 4: Khoa học */}
          <div className="bento-card p-5 bg-white flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center font-bold shadow-2xs group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/40">
                  Phần 3 (Tự chọn)
                </span>
                <h4 className="font-black text-base text-slate-900 group-hover:text-amber-600 transition-colors mt-1">
                  Môn Khoa Học
                </h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tổ hợp các câu hỏi KHTN (Lý, Hóa, Sinh) và KHXH (Sử, Địa) phân hóa cao.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>50 câu / 60 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("science")}
              className="w-full py-2.5 rounded-xl bg-slate-100 group-hover:bg-amber-600 group-hover:text-white text-slate-800 text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "science" ? "Đang khởi tạo..." : "Luyện Khoa Học →"}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}

