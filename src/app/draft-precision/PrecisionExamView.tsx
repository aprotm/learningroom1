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
import { LatexEditorialHero } from "@/components/home/LatexEditorialHero";
import { StudentActivityStreakCard } from "@/components/home/StudentActivityStreakCard";
import { HsaExamStructureSection } from "@/components/home/HsaExamStructureSection";
import { TargetScoreCalculator } from "@/components/home/TargetScoreCalculator";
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

    // Sort exams by priority: Full -> Quantitative -> Qualitative -> English -> Science
    const getExamPriority = (exam: ExamSummary) => {
      const isQuant = exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
      const isQual = exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
      const isEng = exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
      const isSci = exam.category === "science" || exam.title.toLowerCase().includes("khoa học");
      const isFull = exam.category === "full" || exam.durationMinutes > 60;

      if (isFull) return 1;
      if (isQuant) return 2;
      if (isQual) return 3;
      if (isEng) return 4;
      if (isSci) return 5;
      return 6;
    };

    filtered.sort((a, b) => {
      const pA = getExamPriority(a);
      const pB = getExamPriority(b);
      if (pA !== pB) return pA - pB;
      return a.title.localeCompare(b.title, "vi");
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
        {/* 🔹 KHỐI 1: HERO — CỬA SỔ KHẢO THÍ CHUẨN LATEX & TIKZ NEOBRUTALISM      */}
        {/* ======================================================================= */}
        <section id="hero-section" className="pt-2 sm:pt-4">
          <LatexEditorialHero />
        </section>

        {/* ======================================================================= */}
        {/* 🔹 ĐIỂM DANH HẰNG NGÀY & NHẬT KÝ ÔN LUYỆN (DAILY STREAK)               */}
        {/* ======================================================================= */}
        <section id="daily-streak-section" className="scroll-mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 bg-white rounded-2xl border-2 border-slate-900 p-6 sm:p-8 shadow-brutal flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 font-mono font-bold text-xs uppercase">
                  <span>●</span>
                  <span>THỬ THÁCH HẰNG NGÀY · DUY TRÌ PHẢN XẠ</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-sans font-black text-slate-950 tracking-tight">
                  Điểm Danh & Nhật Ký Luyện Đề Tuần
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed">
                  Thi ĐGNL HSA là bài kiểm tra phản xạ và sự bền bỉ. Giải đúng 1 câu hỏi trên bảng đề thi mỗi ngày để tự động ghi nhận điểm danh, duy trì chuỗi Streak và tích lũy điểm kinh nghiệm (+20 XP).
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 font-mono">
                <div className="p-3 sm:p-4 rounded-xl bg-slate-50 border-2 border-slate-900 shadow-brutal-sm text-center">
                  <div className="text-[11px] text-slate-500 font-bold uppercase">Mục tiêu ngày</div>
                  <div className="text-base sm:text-xl font-black text-blue-700 mt-0.5">15 Phút</div>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-slate-50 border-2 border-slate-900 shadow-brutal-sm text-center">
                  <div className="text-[11px] text-slate-500 font-bold uppercase">Thưởng điểm danh</div>
                  <div className="text-base sm:text-xl font-black text-amber-600 mt-0.5">+20 XP</div>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-slate-50 border-2 border-slate-900 shadow-brutal-sm text-center">
                  <div className="text-[11px] text-slate-500 font-bold uppercase">Chu kỳ rà soát</div>
                  <div className="text-base sm:text-xl font-black text-emerald-700 mt-0.5">7 Ngày</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <StudentActivityStreakCard />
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
        {/* 🔹 KHỐI 3: CẤU TRÚC ĐỀ THI 195 PHÚT & BÀN TÍNH MỤC TIÊU ĐIỂM SỐ        */}
        {/* ======================================================================= */}
        <HsaExamStructureSection />
        <TargetScoreCalculator />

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
                const isFull = exam.category === "full" || exam.durationMinutes > 60;

                const badgeLabel = isFull
                  ? "Toàn Diện HSA"
                  : isQuant 
                  ? "Tư Duy Định Lượng" 
                  : isQual 
                  ? "Tư Duy Định Tính" 
                  : isEng 
                  ? "Tiếng Anh" 
                  : isSci
                  ? "Khoa Học"
                  : "Đề Thi HSA";

                const badgeStyle = isFull
                  ? "bg-rose-100 text-rose-950 border-rose-900"
                  : isQuant 
                  ? "bg-blue-100 text-blue-950 border-blue-900" 
                  : isQual
                  ? "bg-amber-100 text-amber-950 border-amber-900"
                  : isEng 
                  ? "bg-indigo-100 text-indigo-950 border-indigo-900" 
                  : isSci
                  ? "bg-emerald-100 text-emerald-950 border-emerald-900"
                  : "bg-slate-100 text-slate-950 border-slate-900";

                const structureTag = isFull
                  ? "3 phần thi độc lập · 150 câu"
                  : isQuant
                  ? "35 trắc nghiệm + 15 điền số"
                  : isQual
                  ? "25 câu đơn + 5 bài đọc chùm"
                  : isEng
                  ? "30 câu lẻ + 3 bài đọc chùm"
                  : "Trắc nghiệm + Điền đáp án";

                const formattedCode = exam.id.toUpperCase().replace(/^HSA-/, "");

                return (
                  <div
                    key={exam.id}
                    className="bg-white rounded-2xl border-2 border-slate-900 p-5 flex flex-col justify-between space-y-4 shadow-brutal-sm hover:shadow-brutal hover:-translate-y-1 transition-all"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2.5 py-0.5 rounded-md font-mono font-bold text-[11px] border ${badgeStyle}`}>
                          {badgeLabel}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                          MÃ: {formattedCode}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-sans font-black text-slate-950 line-clamp-2 leading-snug">
                        {exam.title}
                      </h3>

                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-700 font-mono text-[11px]">
                        <Layers className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>{structureTag}</span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-sans">
                        {exam.description || `Đề thi chuẩn hóa Trung tâm Khảo thí ĐHQGHN, tích hợp chấm điểm tự động và lời giải chi tiết.`}
                      </p>
                    </div>

                    <div className="pt-3 border-t-2 border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-xs font-mono text-slate-600">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{exam.durationMinutes}p</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span>{exam.totalQuestions || 50} câu</span>
                        </span>
                      </div>

                      <Link
                        href={`/exam/${exam.id}`}
                        className="btn-brutal px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-mono font-bold text-xs border-2 border-slate-900 shadow-brutal-sm flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                      >
                        <span>Vào thi</span>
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
