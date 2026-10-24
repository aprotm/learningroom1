"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExamSummary } from "@/types/exam";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { 
  Play, 
  ArrowRight, 
  Clock, 
  BookOpen, 
  Target, 
  Search, 
  CheckCircle2, 
  Layers, 
  BookMarked,
  ShieldCheck,
  Brain,
  Repeat,
  ChevronRight,
  Calculator,
  Compass,
  FileText,
  SlidersHorizontal,
  GraduationCap
} from "lucide-react";
import { InteractiveHeroTeaser } from "@/components/home/InteractiveHeroTeaser";
import { HsaSectionExamHub } from "@/components/exam/HsaSectionExamHub";

import { UserSession } from "@/types/user";

interface PrecisionExamViewProps {
  initialExams: ExamSummary[];
  showHeader?: boolean;
  showFooter?: boolean;
  session?: UserSession | null;
}

export function PrecisionExamView({ 
  initialExams = [],
  showHeader = false,
  showFooter = false,
  session = null,
}: PrecisionExamViewProps) {
  const router = useRouter();
  const [loadingMode, setLoadingMode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "quantitative" | "qualitative" | "english" | "science" | "full">("all");
  const [visibleCount, setVisibleCount] = useState<number>(18);

  const handleStartPractice = async (mode: string) => {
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

  const scrollToCatalog = () => {
    const el = document.getElementById("exam-catalog");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filter exams dynamically from props
  const { filteredExams, counts } = useMemo(() => {
    let quant = 0;
    let qual = 0;
    let eng = 0;
    let sci = 0;
    let full = 0;

    initialExams.forEach((e) => {
      const isQuant = e.category === "quantitative" || e.title.toLowerCase().includes("định lượng");
      const isQual = e.category === "qualitative" || e.title.toLowerCase().includes("định tính");
      const isEng = e.category === "english" || e.title.toLowerCase().includes("tiếng anh");
      const isSci = e.category === "science" || e.title.toLowerCase().includes("khoa học");
      const isFull = e.category === "full" || (e.durationMinutes > 60 && !isQuant && !isQual && !isEng && !isSci);

      if (isQuant) quant++;
      if (isQual) qual++;
      if (isEng) eng++;
      if (isSci) sci++;
      if (isFull) full++;
    });

    const filtered = initialExams.filter((exam) => {
      const matchesSearch =
        exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (exam.description && exam.description.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (activeFilter === "all") return true;
      if (activeFilter === "quantitative") {
        return exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
      }
      if (activeFilter === "qualitative") {
        return exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
      }
      if (activeFilter === "english") {
        return exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
      }
      if (activeFilter === "science") {
        return exam.category === "science" || exam.title.toLowerCase().includes("khoa học");
      }
      if (activeFilter === "full") {
        return exam.category === "full" || exam.durationMinutes > 60;
      }
      return true;
    });

    return {
      filteredExams: filtered,
      counts: {
        all: initialExams.length,
        quantitative: quant,
        qualitative: qual,
        english: eng,
        science: sci,
        full: full,
      }
    };
  }, [initialExams, searchQuery, activeFilter]);

  const displayedExams = filteredExams.slice(0, visibleCount);

  return (
    <div className="w-full bg-[#FAFAFA] text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Loading Overlay */}
      {loadingMode && (
        <LoadingScreen
          title="Đang Chuẩn Bị Phòng Thi Chuẩn HSA"
          subtitle="Hệ thống đang nạp đề thi và cấu hình môi trường khảo thí ĐHQGHN..."
          mode="exam"
          fullScreen={true}
        />
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-16 sm:space-y-24">
        {session && (
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-500/30 rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
                  Không gian học tập thí sinh
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Chào mừng trở lại, {session.fullName || session.username}!
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Bảng điều khiển cá nhân hóa đã sẵn sàng với chẩn đoán điểm số, sổ tay câu sai và bài luyện tập mục tiêu.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/dashboard"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Bàn làm việc thí sinh</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/mistakes"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/15 transition-all cursor-pointer"
              >
                Sổ tay câu sai
              </Link>
            </div>
          </div>
        )}

        {/* ======================================================================= */}
        {/* 🔹 KHỐI 1: HERO — ĐỊNH VỊ GIÁ TRỊ & QUESTION AUTOPSY INTERACTIVE       */}
        {/* ======================================================================= */}
        <section id="hero-section" className="pt-2 sm:pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Cột trái: Thông điệp tinh gọn & CTA trực tiếp */}
            <div className="lg:col-span-6 space-y-6">
              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                <span>KHẢO THÍ ĐGNL ĐHQGHN · CHUẨN MA TRẬN 2026</span>
              </div>

              {/* Headline dứt khoát */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight leading-[1.15]">
                Luyện thi chuẩn hóa. <br />
                <span className="text-blue-600">Chuẩn hóa phản xạ.</span> <br />
                Tối ưu điểm số HSA.
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Nền tảng khảo thí chuyên sâu bám sát 150 câu theo cấu trúc chính thức của ĐHQGHN. 
                Đột phá phương pháp với Sơ đồ V giải nhanh hàm hợp và cơ chế tự động truy vết bẫy sai ngắt quãng.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-xs active:scale-[0.98] cursor-pointer"
                >
                  <span>Vào Luyện Đề Ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleStartPractice("full-group-1")}
                  className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-2xs active:scale-[0.98] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-slate-700 text-slate-700" />
                  <span>Thi Thử Đề Toàn Diện 150 Câu</span>
                </button>
              </div>

              {/* Live Metric Pills */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {counts.quantitative || 12} Đề Tư duy Định lượng
                </span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {counts.qualitative || 69} Đề Tư duy Định tính
                </span>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  {counts.english || 8} Đề Tiếng Anh (Đọc hiểu)
                </span>
                <span className="text-slate-300">·</span>
                <span>10.200+ Câu hỏi chuẩn hóa</span>
              </div>
            </div>

            {/* Cột phải: Khung giải phẫu câu hỏi tương tác (Interactive Question Autopsy) */}
            <div className="lg:col-span-6">
              <InteractiveHeroTeaser />
            </div>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* 🔹 KHỐI 2: MỤC ĐẶC BIỆT — LUYỆN THI RIÊNG BIỆT 3 PHẦN THEO MA TRẬN HSA */}
        {/* ======================================================================= */}
        <section id="blueprint-section" className="scroll-mt-8">
          <HsaSectionExamHub 
            onFilterCategory={(cat) => {
              setActiveFilter(cat);
              scrollToCatalog();
            }}
          />
        </section>

        {/* ======================================================================= */}
        {/* 🔹 KHỐI 3: PHƯƠNG PHÁP & NĂNG LỰC CỐT LÕI (CORE CAPABILITIES)            */}
        {/* ======================================================================= */}
        <section id="capabilities-section" className="space-y-6 pt-4 border-t border-slate-200/80">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Năng Lực Độc Quyền
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Phương Pháp Học Khác Biệt
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 hover:border-slate-300 transition-all shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Sơ Đồ V & Khảo Sát Nhanh
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Rút ngắn thời gian giải hàm hợp, tương giao đồ thị và cực trị từ 5 phút xuống còn 30 giây. Bóc tách chính xác điểm tiếp xúc đáy không làm sai lệch số nghiệm.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 hover:border-slate-300 transition-all shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                <BookMarked className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Sổ Sai Spaced Repetition
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tự động lưu trữ mọi câu bạn làm sai trong quá trình thi. Phân loại theo nguyên nhân (bẫy triệt tiêu, bẫy biên, nhầm công thức) và nhắc luyện lại đúng chu kỳ.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 hover:border-slate-300 transition-all shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Giao Diện Khảo Thí Chuẩn CBT
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mô phỏng 1:1 phần mềm thi chính thức của Trung tâm Khảo thí ĐHQGHN: Layout chia đôi ngữ cảnh, thanh điều hướng 50 câu, tự động lưu bài làm và chấm điểm tức thì.
              </p>
            </div>
          </div>
        </section>

        {/* ======================================================================= */}
        {/* 🔹 KHỐI 4: KHO ĐỀ THI THỰC CHIẾN (LIVE EXAM CATALOG)                    */}
        {/* ======================================================================= */}
        <section id="exam-catalog" className="space-y-6 pt-4 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Thư Viện Đề Thi Có Sẵn
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Kho Đề Chuẩn Hóa ({initialExams.length} Đề Thi Thực Chiến)
              </h2>
            </div>
            
            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm mã đề, tên đề..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto text-xs">
            <button
              type="button"
              onClick={() => { setActiveFilter("all"); setVisibleCount(18); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                activeFilter === "all"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Tất cả đề ({counts.all})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("quantitative"); setVisibleCount(18); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                activeFilter === "quantitative"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Tư duy Định lượng ({counts.quantitative})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("qualitative"); setVisibleCount(18); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                activeFilter === "qualitative"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Tư duy Định tính ({counts.qualitative})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("english"); setVisibleCount(18); }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                activeFilter === "english"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Tiếng Anh ({counts.english})
            </button>

            {counts.science > 0 && (
              <button
                type="button"
                onClick={() => { setActiveFilter("science"); setVisibleCount(18); }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeFilter === "science"
                    ? "bg-slate-900 text-white font-bold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                Khoa học ({counts.science})
              </button>
            )}

            {counts.full > 0 && (
              <button
                type="button"
                onClick={() => { setActiveFilter("full"); setVisibleCount(18); }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeFilter === "full"
                    ? "bg-slate-900 text-white font-bold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                Đề Toàn diện ({counts.full})
              </button>
            )}
          </div>

          {/* Exam Grid */}
          {displayedExams.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
              Không tìm thấy đề thi phù hợp với từ khóa "{searchQuery}".
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {displayedExams.map((exam) => {
                const isQuant = exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
                const isQual = exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
                const isEng = exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
                const isSci = exam.category === "science" || exam.title.toLowerCase().includes("khoa học");

                const badgeLabel = isQuant 
                  ? "Tư Duy Định Lượng" 
                  : isQual 
                  ? "Tư Duy Định Tính" 
                  : isEng 
                  ? "Tiếng Anh" 
                  : isSci
                  ? "Khoa Học"
                  : "Toàn Diện HSA";
                const badgeColor = isQuant 
                  ? "bg-blue-50 text-blue-700 border-blue-100" 
                  : isQual
                  ? "bg-amber-50 text-amber-700 border-amber-100"
                  : isEng 
                  ? "bg-indigo-50 text-indigo-700 border-indigo-100" 
                  : isSci
                  ? "bg-purple-50 text-purple-700 border-purple-100"
                  : "bg-emerald-50 text-emerald-700 border-emerald-100";

                return (
                  <div
                    key={exam.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 hover:border-slate-300 hover:shadow-xs transition-all"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-md font-semibold text-[11px] border ${badgeColor}`}>
                          {badgeLabel}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {exam.durationMinutes} phút
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-2 leading-snug">
                        {exam.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {exam.description || `Đề thi trắc nghiệm chuẩn hóa HSA gồm ${exam.totalQuestions || 50} câu hỏi.`}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">
                        {exam.totalQuestions || 50} câu hỏi
                      </span>

                      <Link
                        href={`/exam/${exam.id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                      >
                        <span>Vào thi ngay</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Show more button if there are more exams */}
          {filteredExams.length > visibleCount && (
            <div className="text-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 18)}
                className="px-6 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs transition-all shadow-2xs cursor-pointer"
              >
                Xem thêm 18 đề tiếp theo (Còn {filteredExams.length - visibleCount} đề)
              </button>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
