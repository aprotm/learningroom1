"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExamSummary } from "@/types/exam";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { getLocalMistakes } from "@/lib/mistakeStorage";
import { 
  Play, 
  ArrowRight, 
  Clock, 
  BookOpen, 
  Sparkles, 
  Zap, 
  Target, 
  Search, 
  CheckCircle2, 
  BarChart3, 
  Layers, 
  BookMarked,
  ShieldCheck,
  Brain,
  Repeat,
  Check,
  TrendingUp,
  FileCheck,
  Compass,
  ChevronRight,
  Calculator,
  LayoutGrid,
  Table as TableIcon,
  Globe2,
  FileText
} from "lucide-react";
import { StudentActivityStreakCard } from "@/components/home/StudentActivityStreakCard";
import { InteractiveHeroTeaser } from "@/components/home/InteractiveHeroTeaser";
import { BentoPillarsShowcase } from "@/components/home/BentoPillarsShowcase";
import { HsaAutopsyHeroSpotlight } from "@/components/home/HsaAutopsyHeroSpotlight";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/ScrollReveal";
import { MathText } from "@/components/ui/MathText";

interface PrecisionExamViewProps {
  initialExams: ExamSummary[];
  showHeader?: boolean;
  showFooter?: boolean;
}

export function PrecisionExamView({ 
  initialExams,
  showHeader = true,
  showFooter = true
}: PrecisionExamViewProps) {
  const router = useRouter();
  const [selectedGroup, setSelectedGroup] = useState<"group-1" | "group-2" | "group-3">("group-1");
  const [loadingMode, setLoadingMode] = useState<string | null>(null);
  const [mistakeCount, setMistakeCount] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"smart" | "table">("smart");

  // State for Smart Series Selectors
  const [selectedSprintId, setSelectedSprintId] = useState<string>("hsa-sprint-2101");
  const [selectedEngId, setSelectedEngId] = useState<string>("hsa-full-en-1743");

  useEffect(() => {
    const loadCount = () => {
      const list = getLocalMistakes();
      setMistakeCount(list.filter((m) => !m.isMastered).length);
    };
    loadCount();
    window.addEventListener("hsa_mistakes_updated", loadCount);
    return () => window.removeEventListener("hsa_mistakes_updated", loadCount);
  }, []);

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

  const getFullModeName = () => {
    if (selectedGroup === "group-1") return "full-group-1";
    if (selectedGroup === "group-2") return "full-group-2";
    return "full-group-3";
  };

  // Filter exams for Table & Search
  const filteredExams = initialExams.filter((exam) => {
    const matchesSearch =
      exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exam.description && exam.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;
    if (activeFilter === "all") return true;
    if (activeFilter === "sprint") return exam.durationMinutes <= 20 || exam.title.toLowerCase().includes("sprint");
    if (activeFilter === "full") return exam.durationMinutes > 60 && (exam.category === "full" || exam.title.toLowerCase().includes("toàn diện") || exam.title.toLowerCase().includes("tổ hợp"));
    if (activeFilter === "quantitative") return exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
    if (activeFilter === "qualitative") return exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
    if (activeFilter === "science") return exam.category === "science" || exam.title.toLowerCase().includes("khoa học") || exam.title.toLowerCase().includes("sinh học");
    if (activeFilter === "english") return exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
    return true;
  });

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // 5 Bài học chuyên đề Hàm hợp — Sơ đồ V & Ghép trục
  const featuredLessons = [
    {
      id: "so-do-v-l1",
      number: "Bài 1",
      title: "Đạo hàm hàm hợp — Quy trình 2 cửa đọc mốc chuẩn xác",
      meta: "5 phút đọc · 5 câu luyện",
      level: "Thông hiểu",
      href: "/courses/so-do-v-l1",
      highlight: "Nền tảng hai cửa: u'(x) = 0 và u(x) = t_i, đọc mốc chuẩn xác không nhầm sang tung độ"
    },
    {
      id: "so-do-v-l2",
      number: "Bài 2",
      title: "Sơ đồ V phần 1 — Đếm cực trị với hàm lõi bậc 2",
      meta: "6 phút đọc · 4 câu luyện",
      level: "Vận dụng",
      href: "/courses/so-do-v-l2",
      highlight: "Nắm vững quy trình 4 bước sơ đồ V, hóa giải bẫy điểm chạm tiếp xúc"
    },
    {
      id: "so-do-v-l3",
      number: "Bài 3",
      title: "Sơ đồ V phần 2 — Xử lý đồ thị đã biến đổi f(ax+b) và f(|x|)",
      meta: "7 phút đọc · 5 câu luyện",
      level: "Vận dụng cao",
      href: "/courses/so-do-v-l3",
      highlight: "Khôi phục mốc cực trị gốc của f(x) trước khi ráp vào hàm trong u(x)"
    },
    {
      id: "so-do-v-l4",
      number: "Bài 4",
      title: "Sơ đồ V phần 3 — Dấu giá trị tuyệt đối ở đầu ra |f(u)| & bẫy đếm trùng",
      meta: "8 phút đọc · 4 câu luyện",
      level: "Vận dụng cao",
      href: "/courses/so-do-v-l4",
      highlight: "Công thức N = A + B, kiểm soát giao điểm cắt xuyên trục hoành và loại bỏ điểm đếm trùng"
    },
    {
      id: "so-do-v-l5",
      number: "Bài 5",
      title: "Sơ đồ V phần 4 — Khi dấu tuyệt đối nằm bên trong f(|u|) & đồ thị chữ W",
      meta: "8 phút đọc · 5 câu luyện",
      level: "Vận dụng cao",
      href: "/courses/so-do-v-l5",
      highlight: "Tư duy trục đối xứng chẵn, phân tích nhánh u >= 0 và dáng đồ thị chữ W đa đáy"
    }
  ];

  // Danh sách các đề Sprint có sẵn
  const sprintOptions = [
    { id: "hsa-sprint-2101", label: "Đề 01", desc: "Đề số 01" },
    { id: "hsa-sprint-4232", label: "Đề 02", desc: "Đề số 02" },
    { id: "hsa-sprint-4684", label: "Đề 03", desc: "Đề số 03" },
    { id: "hsa-sprint-8651", label: "Đề 04", desc: "Đề số 04" },
    { id: "hsa-sprint-9063", label: "Đề 05", desc: "Đề số 05" },
    { id: "hsa-sprint-1932", label: "Đề 06", desc: "Đề số 06" },
  ];

  // Danh sách các đề Tiếng Anh có sẵn
  const englishOptions = [
    { id: "hsa-full-en-1743", label: "Đề 02", desc: "Đề thi số 02" },
    { id: "hsa-full-en-3131", label: "Đề 03", desc: "Đề thi số 03" },
    { id: "hsa-full-en-3231", label: "Đề 04", desc: "Đề thi số 04" },
    { id: "hsa-full-en-4833", label: "Đề 05", desc: "Đề thi số 05" },
    { id: "hsa-full-en-9179", label: "Đề 06", desc: "Đề thi số 06" },
  ];

  const getCleanExamMeta = (exam: ExamSummary) => {
    const isSprint = exam.durationMinutes <= 20 || exam.title.toLowerCase().includes("sprint");
    const isEn = exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
    const isSci = exam.category === "science" || exam.title.toLowerCase().includes("khoa học") || exam.title.toLowerCase().includes("sinh học");
    const isQuant = exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
    const isQual = exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");

    let code = "HSA-FULL";
    let badge = "Toàn Diện (150 câu)";
    let badgeColor = "bg-blue-50 text-blue-700 border-blue-200/60";

    if (isSprint) {
      code = "HSA-SPRINT";
      badge = "Phản xạ 15p (15 câu)";
      badgeColor = "bg-amber-50 text-amber-800 border-amber-200";
    } else if (isEn) {
      code = "HSA-ENG";
      badge = "Tổ Hợp 1: Tiếng Anh";
      badgeColor = "bg-indigo-50 text-indigo-700 border-indigo-200/60";
    } else if (isSci) {
      code = "HSA-SCI";
      badge = "Tổ Hợp 2/3: Khoa Học";
      badgeColor = "bg-purple-50 text-purple-700 border-purple-200/60";
    } else if (isQuant) {
      code = "HSA-MATH";
      badge = "Tư Duy Định Lượng";
      badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200/60";
    } else if (isQual) {
      code = "HSA-LIT";
      badge = "Tư Duy Định Tính";
      badgeColor = "bg-rose-50 text-rose-700 border-rose-200/60";
    }

    return { code, badge, badgeColor, isSprint };
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0F1730] font-sans antialiased selection:bg-[#005fff] selection:text-white flex flex-col justify-between">
      {/* Loading Overlay */}
      {loadingMode && (
        <LoadingScreen
          title="Đang Chuẩn Bị Phòng Thi Chuẩn HSA"
          subtitle="Hệ thống đang cấu hình môi trường khảo thí tiêu chuẩn ĐHQGHN..."
          mode="exam"
          fullScreen={true}
        />
      )}

      {/* ========================================================================= */}
      {/* 1. HEADER CHUẨN ĐỒNG BỘ VỚI WEB CHÍNH (Precision Tech Style)              */}
      {/* ========================================================================= */}
      {showHeader && (
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            {/* Logo Brand */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <HsaLogoIcon size={34} />
              <div className="flex flex-col">
                <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                  HSA Master
                </span>
                <span className="text-[10px] text-slate-500 font-mono leading-none">
                  Draft Preview (Smart Optimized)
                </span>
              </div>
            </Link>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <button onClick={() => scrollToSection("hero-section")} className="hover:text-blue-600 transition-colors cursor-pointer">
                Giới Thiệu
              </button>
              <button onClick={() => scrollToSection("pillars-section")} className="hover:text-blue-600 transition-colors cursor-pointer">
                3 Trụ Cột
              </button>
              <button onClick={() => scrollToSection("featured-course")} className="hover:text-blue-600 transition-colors cursor-pointer font-bold text-blue-600">
                Chuyên Đề
              </button>
              <button onClick={() => scrollToSection("how-it-works")} className="hover:text-blue-600 transition-colors cursor-pointer">
                3 Bước Học
              </button>
              <button onClick={() => scrollToSection("practice-hub")} className="text-slate-900 font-semibold hover:text-blue-600 transition-colors cursor-pointer">
                Thi Thử
              </button>
              <button onClick={() => scrollToSection("exam-library")} className="hover:text-blue-600 transition-colors cursor-pointer">
                Kho Đề
              </button>
              <Link href="/mistakes" className="hover:text-blue-600 transition-colors flex items-center gap-1.5">
                <span>Sổ Lỗi Sai</span>
                {mistakeCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-600 font-mono text-[10px] border border-rose-200">
                    {mistakeCount}
                  </span>
                )}
              </Link>
            </nav>

            {/* User Controls */}
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all"
              >
                Đăng Nhập
              </Link>
              <button
                onClick={() => scrollToSection("practice-hub")}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold px-4 py-2 transition-all flex items-center gap-1.5 shadow-xs shadow-blue-500/20 cursor-pointer"
              >
                <span>Vào Luyện Thi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* ========================================================================= */}
      {/* 2. MAIN LANDING & PRACTICE CONTENT                                        */}
      {/* ========================================================================= */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16 flex-1">
        
        {/* ======================================================================= */}
        {/* 🔹 KHỐI 1: HERO — ĐỊNH VỊ GIÁ TRỊ & TRẢI NGHIỆM TRỰC TIẾP               */}
        {/* ======================================================================= */}
        <section id="hero-section" className="relative pt-2 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Cột Trái: Thông điệp tinh gọn, thực chất */}
            <ScrollReveal direction="up" delay={0.05} duration={0.6} className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF8FF] border border-[#DBE7F8] text-[#005fff] text-xs font-bold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>ĐGNL ĐHQGHN 2026 · HỆ THỐNG KHẢO THÍ CHUẨN HÓA</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F1730] tracking-[-0.035em] leading-[1.15]">
                Học Đúng Trọng Tâm. <br />
                <span className="bg-gradient-to-r from-[#005fff] via-[#3b82f6] to-[#005fff] bg-clip-text text-transparent">
                  Bứt Phá Điểm Số HSA ĐHQGHN.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#405F7F] max-w-xl leading-relaxed">
                Nền tảng khảo thí và chẩn đoán năng lực bám sát ma trận 150 câu 2026. Thay vì giải tay dàn trải, hệ thống chỉ rõ lỗ hổng kiến thức, cung cấp phương pháp đếm nhanh và tự động lưu sổ lỗi lặp lại ngắt quãng (Spaced Repetition).
              </p>

              {/* Nhóm nút hành động chính (CTA) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  onClick={() => scrollToSection("practice-hub")}
                  className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105 cursor-pointer group"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Bắt Đầu Thi Thử 150 Câu</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>

                <Link
                  href="/exam/hsa-sprint-2101"
                  className="px-6 py-3.5 rounded-full bg-white border border-[#EAEDF4] hover:border-[#DBE7F8] text-[#0F1730] font-semibold text-sm transition-all text-center hover:bg-[#EEF8FF]/30 cursor-pointer shadow-2xs flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                  <span>Luyện Nhanh 15 Phút</span>
                </Link>

                <button
                  onClick={() => scrollToSection("pillars-section")}
                  className="px-3 py-3.5 text-xs sm:text-sm font-bold text-[#526180] hover:text-[#005fff] transition-colors cursor-pointer text-center sm:text-left"
                >
                  Khám phá 3 trụ cột →
                </button>

                <button
                  onClick={() => scrollToSection("autopsy-spotlight")}
                  className="px-3 py-3.5 text-xs sm:text-sm font-bold text-[#526180] hover:text-[#005fff] transition-colors cursor-pointer text-center sm:text-left flex items-center justify-center sm:justify-start gap-1"
                >
                  <span>Khám nghiệm tử huyệt</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                </button>
              </div>

              {/* Dòng cam kết & chỉ số học thuật chuẩn */}
              <div className="pt-4 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>150 câu chuẩn ma trận</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>3 phần thi độc lập</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% KaTeX chuẩn nét</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Spaced Repetition</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Cột Phải: Thử Thách Trực Tiếp & Chuỗi Streak Học Tập */}
            <ScrollReveal direction="up" delay={0.15} duration={0.6} className="lg:col-span-5 flex items-center justify-center w-full">
              <InteractiveHeroTeaser />
            </ScrollReveal>

          </div>
        </section>

        {/* ======================================================================= */}
        {/* 🔹 KHỐI 1.5: BENTO GRID 3 TRỤ CỘT ĐỘT PHÁ CỦA HSA MASTER                 */}
        {/* ======================================================================= */}
        <BentoPillarsShowcase />

        {/* ======================================================================= */}
        {/* 🔹 KHỐI 2: HSA EXAM AUTOPSY™ — KHÁM NGHIỆM TỬ HUYỆT BÀI THI             */}
        {/* ======================================================================= */}
        <ScrollReveal direction="up" delay={0.08} duration={0.6}>
          <HsaAutopsyHeroSpotlight />
        </ScrollReveal>

        {/* ======================================================================= */}
        {/* 🔹 KHỐI 3: SPOTLIGHT CHUYÊN ĐỀ ĐANG MỞ (FEATURED COURSE)                 */}
        {/* ======================================================================= */}
        <section id="featured-course" className="scroll-mt-20 space-y-6 pt-2">
          <ScrollReveal direction="up" delay={0.05}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] text-xs font-bold border border-[#DBE7F8]">
                  <Compass className="w-3.5 h-3.5 text-[#005fff]" />
                  <span>Chuyên Đề Trọng Tâm Đang Mở</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F1730] tracking-[-0.035em]">
                  Chuyên Đề Trọng Tâm: Hàm Hợp — Sơ Đồ V & Ghép Trục
                </h2>
                <p className="text-xs sm:text-sm text-[#405F7F] max-w-3xl leading-relaxed">
                  Một phương pháp xuyên suốt giúp giải quyết triệt để các câu hỏi cực trị hàm hợp vận dụng cao trong phần Tư duy Định lượng.
                </p>
              </div>

              <Link
                href="/courses"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-[#EAEDF4] hover:border-[#DBE7F8] text-xs sm:text-sm font-semibold text-[#005fff] hover:bg-[#EEF8FF]/30 shadow-2xs hover:shadow-sm transition-all self-start sm:self-auto shrink-0 group cursor-pointer"
              >
                <span>Xem toàn bộ chuyên đề</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </ScrollReveal>

          {/* Danh sách 5 bài học tóm tắt chuẩn 9study */}
          <StaggerContainer staggerDelay={0.06} className="bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] rounded-[24px] divide-y divide-[#EAEDF4] shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] overflow-hidden">
            {featuredLessons.map((lesson) => (
              <StaggerItem key={lesson.id}>
                <Link
                  href={lesson.href}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#EEF8FF]/40 transition-colors group block"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-white group-hover:bg-[#005fff] text-[#005fff] group-hover:text-white border border-[#EAEDF4] flex items-center justify-center font-bold text-xs shrink-0 transition-colors shadow-2xs">
                      {lesson.number}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-[#0F1730] group-hover:text-[#005fff] tracking-[-0.035em] transition-colors">
                        <MathText text={lesson.title} />
                      </h3>
                      <p className="text-xs text-[#526180] mt-0.5">
                        <MathText text={lesson.highlight} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                    <span className="text-[11px] sm:text-xs font-medium text-[#526180] bg-white border border-[#EAEDF4] px-3 py-1 rounded-full shadow-2xs">
                      {lesson.meta}
                    </span>
                    <span className="text-[11px] sm:text-xs font-semibold text-[#005fff] bg-[#EEF8FF] border border-[#DBE7F8] px-3 py-1 rounded-full">
                      {lesson.level}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#526180] group-hover:text-[#005fff] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <ScrollReveal direction="up" delay={0.1}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 rounded-[24px] bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)]">
              <div>
                <div className="font-bold text-base sm:text-lg tracking-[-0.035em]">
                  Sẵn sàng giải quyết trọn vẹn câu hỏi cực trị hàm hợp?
                </div>
                <div className="text-xs sm:text-sm text-blue-100 mt-1">
                  5 bài học chuẩn mực · 23 câu luyện tập có giải thích chi tiết · Tối ưu Casio
                </div>
              </div>

              <Link
                href="/courses/so-do-v-l1"
                className="w-full sm:w-auto px-7 py-3 rounded-full bg-white hover:bg-slate-50 text-[#005fff] font-bold text-xs sm:text-sm text-center shadow-md transform active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                Bắt đầu học từ Bài 1 &rarr;
              </Link>
            </div>
          </ScrollReveal>
        </section>

        {/* ======================================================================= */}
        {/* ======================================================================= */}
        {/* 🔹 KHỐI 3: 3 BƯỚC HỌC TẬP THỰC TẾ (HIGHLIGHTED BOX & CHIA BÀI)            */}
        {/* ======================================================================= */}
        <section id="how-it-works" className="scroll-mt-20 space-y-8 pt-4">
          <ScrollReveal direction="up" delay={0.05}>
            <div className="text-center max-w-2xl mx-auto space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider border border-blue-200/80 shadow-2xs">
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                <span>Quy Trình Học Tập Thực Chất · Chuẩn Ma Trận HSA</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F1730] tracking-tight">
                3 Bước Học Tập Thực Tế
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                Không học dàn trải lý thuyết suông. Mỗi chuyên đề đi thẳng từ bản chất phương pháp đến nhận diện bẫy đề thi và khắc phục dứt điểm câu sai.
              </p>
            </div>
          </ScrollReveal>

          {/* 3 HIGHLIGHTED BOXES WITH 9STUDY CAPSULES */}
          <StaggerContainer staggerDelay={0.12} className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
            
            {/* BOX 1: BLUE HIGHLIGHTED BOX */}
            <StaggerItem className="h-full flex flex-col">
              <div className="h-full relative rounded-[24px] p-6 sm:p-7 border border-[#EAEDF4] bg-[#F8FAFF]/95 backdrop-blur-xl shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:shadow-lg hover:border-[#DBE7F8] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
              <div className="space-y-4">
                {/* Header step & badges */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-3.5 py-1 rounded-full bg-[#005fff] text-white font-bold text-xs uppercase tracking-wider shadow-xs">
                      Chặng 01
                    </span>
                    <span className="text-[11px] font-semibold text-[#005fff] bg-[#EEF8FF] px-3 py-1 rounded-full flex items-center gap-1 border border-[#DBE7F8]">
                      <Clock className="w-3 h-3 text-[#005fff]" /> 5–8 phút
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white text-[#005fff] border border-[#EAEDF4] flex items-center justify-center group-hover:bg-[#005fff] group-hover:text-white transition-all shadow-2xs">
                    <Calculator className="w-5 h-5" />
                  </div>
                </div>

                {/* Title */}
                <div>
                  <h3 className="font-bold text-[#0F1730] text-lg leading-snug tracking-[-0.035em]">
                    Bước 1: Nắm chắc phương pháp (5–8 phút)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#405F7F] mt-1.5 leading-relaxed">
                    Mỗi bài học chỉ tập trung vào một quy tắc duy nhất. Đồ thị vẽ chuẩn toán học, có kèm thao tác bấm máy tính Casio để kiểm tra nhanh.
                  </p>
                </div>

                {/* Chia bài - Key Action Checklist */}
                <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] space-y-2 text-xs shadow-2xs">
                  <div className="font-bold text-[#0F1730] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#005fff]" /> Nội dung bài học cốt lõi:
                  </div>
                  <ul className="space-y-1.5 text-[#405F7F]">
                    <li className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#005fff] shrink-0 mt-0.5" />
                      <span>Quy trình 2 cửa đọc mốc cực trị hàm hợp</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#005fff] shrink-0 mt-0.5" />
                      <span>Sơ đồ V & đồ thị chữ W chuẩn toán học</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#005fff] shrink-0 mt-0.5" />
                      <span>Thao tác Casio fx-580VN X kiểm tra dưới 30s</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Target Highlight Strip */}
              <div className="mt-5 pt-3.5 border-t border-[#EAEDF4] flex items-center justify-between text-xs font-bold text-[#005fff]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#005fff]" />
                  Đồ thị & thao tác Casio thực chiến
                </span>
                <span className="text-[#005fff] group-hover:translate-x-1 transition-transform font-bold">→</span>
              </div>
            </div>
            </StaggerItem>

            {/* BOX 2: INDIGO HIGHLIGHTED BOX */}
            <StaggerItem className="h-full flex flex-col">
              <div className="h-full relative rounded-[24px] p-6 sm:p-7 border border-[#EAEDF4] bg-[#F8FAFF]/95 backdrop-blur-xl shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:shadow-lg hover:border-[#DBE7F8] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
                <div className="space-y-4">
                  {/* Header step & badges */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-3.5 py-1 rounded-full bg-[#3b82f6] text-white font-bold text-xs uppercase tracking-wider shadow-xs">
                        Chặng 02
                      </span>
                      <span className="text-[11px] font-semibold text-[#3b82f6] bg-[#EEF8FF] px-3 py-1 rounded-full flex items-center gap-1 border border-[#DBE7F8]">
                        <Target className="w-3 h-3 text-[#3b82f6]" /> 4–5 câu then chốt
                      </span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white text-[#3b82f6] border border-[#EAEDF4] flex items-center justify-center group-hover:bg-[#3b82f6] group-hover:text-white transition-all shadow-2xs">
                      <Target className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="font-bold text-[#0F1730] text-lg leading-snug tracking-[-0.035em]">
                      Bước 2: Luyện ngay 4–5 câu then chốt
                    </h3>
                    <p className="text-xs sm:text-sm text-[#405F7F] mt-1.5 leading-relaxed">
                      Làm bài tập mục tiêu bám sát định dạng đề thi. Nhận diện ngay các bẫy đề thi hay gài (tiếp xúc đỉnh, đếm trùng, nghiệm kép).
                    </p>
                  </div>

                  {/* Chia bài - Key Action Checklist */}
                  <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] space-y-2 text-xs shadow-2xs">
                    <div className="font-bold text-[#0F1730] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#3b82f6]" /> Kỹ năng bẻ khóa bẫy đề:
                    </div>
                    <ul className="space-y-1.5 text-[#405F7F]">
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#3b82f6] shrink-0 mt-0.5" />
                        <span>Hóa giải bẫy đếm trùng và nghiệm kép</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#3b82f6] shrink-0 mt-0.5" />
                        <span>
                          <MathText text="Nhận diện điểm tiếp xúc đỉnh u(x) = m" />
                        </span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#3b82f6] shrink-0 mt-0.5" />
                        <span>Chẩn đoán đúng/sai và phân tích lỗi tại chỗ</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Bottom Target Highlight Strip */}
                <div className="mt-5 pt-3.5 border-t border-[#EAEDF4] flex items-center justify-between text-xs font-bold text-[#3b82f6]">
                  <span className="flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-[#3b82f6]" />
                    Hóa giải bẫy đếm nghiệm
                  </span>
                  <span className="text-[#3b82f6] group-hover:translate-x-1 transition-transform font-bold">→</span>
                </div>
              </div>
            </StaggerItem>

            {/* BOX 3: EMERALD HIGHLIGHTED BOX */}
            <StaggerItem className="h-full flex flex-col">
              <div className="h-full relative rounded-[24px] p-6 sm:p-7 border border-[#EAEDF4] bg-[#F8FAFF]/95 backdrop-blur-xl shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:shadow-lg hover:border-[#DBE7F8] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
                <div className="space-y-4">
                  {/* Header step & badges */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-3.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider shadow-xs">
                        Chặng 03
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1 border border-emerald-200">
                        <Repeat className="w-3 h-3 text-emerald-600" /> Spaced Repetition
                      </span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white text-emerald-600 border border-[#EAEDF4] flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-2xs">
                      <BookMarked className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="font-bold text-[#0F1730] text-lg leading-snug tracking-[-0.035em]">
                      Bước 3: Tự động lưu và sửa câu sai
                    </h3>
                    <p className="text-xs sm:text-sm text-[#405F7F] mt-1.5 leading-relaxed">
                      Những câu làm sai được tự động ghi nhận vào sổ theo dõi kèm nguyên nhân sai sót, giúp bạn ôn lại đúng chỗ hổng trước kỳ thi.
                    </p>
                  </div>

                  {/* Chia bài - Key Action Checklist */}
                  <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] space-y-2 text-xs shadow-2xs">
                    <div className="font-bold text-[#0F1730] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                      <BookMarked className="w-3.5 h-3.5 text-emerald-600" /> Cơ chế khắc phục lỗ hổng:
                    </div>
                    <ul className="space-y-1.5 text-[#405F7F]">
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Tự động phân loại: Cần ôn vs Đã thành thạo</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Nhắc lịch ôn lại ngắt quãng (Ngày 1, 3, 7)</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Thu hồi trọn vẹn điểm số bị mất oan</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Bottom Target Highlight Strip */}
                <div className="mt-5 pt-3.5 border-t border-[#EAEDF4] flex items-center justify-between text-xs font-bold text-emerald-600">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Sổ theo dõi & lặp lại ngắt quãng
                  </span>
                  <span className="text-emerald-600 group-hover:translate-x-1 transition-transform font-bold">→</span>
                </div>
              </div>
            </StaggerItem>

          </StaggerContainer>
        </section>

        {/* ======================================================================= */}
        {/* ======================================================================= */}
        {/* 🔹 KHỐI 5: PHÒNG THI MÔ PHỎNG HSA (EXAM SECTION)                         */}
        {/* ======================================================================= */}
        <section id="practice-hub" className="scroll-mt-20 space-y-8 pt-4">
          <ScrollReveal direction="up" delay={0.05}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200/60 mb-1">
                  ⚡ TRUNG TÂM LUYỆN ĐỀ TRỰC TUYẾN
                </div>
                <h2 className="text-2xl font-extrabold text-[#0F1730] tracking-tight">
                  Thi Thử Thực Chiến Theo Ma Trận HSA
                </h2>
              </div>
              <span className="text-xs text-slate-500 font-medium">Cấu trúc đề cập nhật mới nhất 2026</span>
            </div>
          </ScrollReveal>

          {/* ===== BÀN ĐIỀU KHIỂN THI THỬ CHUẨN HSA — 9study Soft Look ===== */}
          <ScrollReveal direction="up" delay={0.1}>
            <div className="relative group">
              {/* Ambient Blue Glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-[#5fbfff]/20 to-[#3b82f6]/20 blur-2xl opacity-75 group-hover:opacity-100 transition duration-500 rounded-[28px] pointer-events-none" />

              <div className="relative bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] rounded-[24px] p-6 sm:p-8 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] text-[#0F1730] flex flex-col justify-between space-y-6 transition-all hover:border-[#DBE7F8]">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF8FF] border border-[#DBE7F8] text-[#005fff] text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                    MÔ HÌNH THI FULL 150 CÂU KHẢO THÍ
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[#0F1730] tracking-[-0.035em]">
                      Thi Thử Thực Chiến Theo Ma Trận HSA
                    </h3>
                    <div className="text-xs text-[#526180] font-semibold mt-1">
                      (150 câu · 195 phút · Thang điểm 150)
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#405F7F] max-w-2xl leading-relaxed">
                    Đề thi đầy đủ 3 phần độc lập (Định lượng, Định tính, Tự chọn Tiếng Anh/KHTN/KHXH) với giao diện làm bài, đồng hồ đếm ngược và bảng điểm chi tiết.
                  </p>

                  {/* 3 Lựa chọn nhanh */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                    <span className="text-xs text-[#526180] font-semibold shrink-0">Chọn Tổ hợp thi:</span>
                    <div className="inline-flex flex-wrap p-1 rounded-full bg-white border border-[#EAEDF4] gap-1 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setSelectedGroup("group-1")}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          selectedGroup === "group-1"
                            ? "bg-[#005fff] text-white shadow-xs"
                            : "text-[#526180] hover:text-[#0F1730] hover:bg-[#EEF8FF]/50"
                        }`}
                      >
                        Đề Toàn Diện: Tổ hợp 1 (Tiếng Anh)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGroup("group-2")}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          selectedGroup === "group-2"
                            ? "bg-[#005fff] text-white shadow-xs"
                            : "text-[#526180] hover:text-[#0F1730] hover:bg-[#EEF8FF]/50"
                        }`}
                      >
                        Đề Toàn Diện: Tổ hợp 2 (KHTN: Lý - Hóa - Sinh)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGroup("group-3")}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          selectedGroup === "group-3"
                            ? "bg-[#005fff] text-white shadow-xs"
                            : "text-[#526180] hover:text-[#0F1730] hover:bg-[#EEF8FF]/50"
                        }`}
                      >
                        Đề Toàn Diện: Tổ hợp 3 (KHXH: Sử - Địa)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3 border-t border-[#EAEDF4]">
                  <button
                    onClick={() => handleStartPractice(getFullModeName())}
                    className="px-7 py-3 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Vào Thi Đề Full 150 Câu Ngay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => scrollToSection("exam-library")}
                    className="px-6 py-3 rounded-full bg-white border border-[#EAEDF4] text-[#0F1730] font-semibold text-xs sm:text-sm text-center transition-all hover:border-[#DBE7F8] hover:bg-[#EEF8FF]/30 cursor-pointer shadow-2xs"
                  >
                    Xem Toàn Bộ Kho Đề ({initialExams.length}) →
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* ======================================================================= */}
        {/* ======================================================================= */}
        {/* 🔹 KHỐI 6: KHO ĐỀ MẪU TỐI ƯU THÔNG MINH (NON-BLOATED SMART CATALOG)      */}
        {/* ======================================================================= */}
        <section id="exam-library" className="space-y-6 pt-6 border-t border-[#EAEDF4]">
          {/* Header & Controls */}
          <ScrollReveal direction="up" delay={0.05}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] font-mono text-xs font-bold border border-[#DBE7F8] mb-1.5">
                  KHO ĐỀ THI KHẢO THÍ CHUẨN HÓA ({initialExams.length} ĐỀ)
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.035em] text-[#0F1730]">
                  Ngân Hàng Đề Thi Khảo Thí Thông Minh
                </h2>
                <p className="text-xs sm:text-sm text-[#405F7F] mt-1 max-w-2xl leading-relaxed">
                  Hệ thống gom nhóm bộ đề khoa học, loại bỏ thẻ lặp trùng lặp và hỗ trợ bảng tra cứu kinh điển theo ma trận ĐHQGHN 2026.
                </p>
              </div>

              {/* Smart View Switcher: Grid vs Classic Table */}
              <div className="flex items-center gap-1.5 bg-[#EEF8FF]/60 p-1.5 rounded-full border border-[#DBE7F8] shrink-0 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("smart")}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "smart"
                      ? "bg-white text-[#005fff] shadow-xs border border-[#EAEDF4]"
                      : "text-[#526180] hover:text-[#0F1730]"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#005fff]" />
                  <span>Bộ Đề Trọng Tâm</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "table"
                      ? "bg-white text-[#005fff] shadow-xs border border-[#EAEDF4]"
                      : "text-[#526180] hover:text-[#0F1730]"
                  }`}
                >
                  <TableIcon className="w-3.5 h-3.5 text-[#005fff]" />
                  <span>Bảng Tra Cứu</span>
                </button>
              </div>
            </div>

            {/* Search bar & Filter Pills */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3">
              <div className="relative max-w-md w-full">
                <Search className="w-4 h-4 text-[#526180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo mã đề, tên đề, phân môn..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#EAEDF4] rounded-full text-xs sm:text-sm placeholder:text-[#526180]/60 text-[#0F1730] focus:outline-none focus:ring-2 focus:ring-[#005fff]/20 focus:border-[#005fff] transition-all shadow-2xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-white border border-[#EAEDF4] text-xs shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveFilter("all")}
                  className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    activeFilter === "all" ? "bg-[#005fff] text-white shadow-xs" : "text-[#526180] hover:text-[#0F1730]"
                  }`}
                >
                  Tất cả ({initialExams.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter("full")}
                  className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    activeFilter === "full" ? "bg-[#005fff] text-white shadow-xs" : "text-[#526180] hover:text-[#0F1730]"
                  }`}
                >
                  Đề Full 150 câu
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter("sprint")}
                  className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    activeFilter === "sprint" ? "bg-[#005fff] text-white shadow-xs" : "text-[#526180] hover:text-[#0F1730]"
                  }`}
                >
                  Luyện Tốc Độ 15p
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter("english")}
                  className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    activeFilter === "english" ? "bg-[#005fff] text-white shadow-xs" : "text-[#526180] hover:text-[#0F1730]"
                  }`}
                >
                  Tiếng Anh
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFilter("science")}
                  className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
                    activeFilter === "science" ? "bg-[#005fff] text-white shadow-xs" : "text-[#526180] hover:text-[#0F1730]"
                  }`}
                >
                  Khoa học
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* =================================================================== */}
          {/* VIEW 1: SMART BUNDLE CARDS (6 Smart Cards instead of 23 bloated)     */}
          {/* =================================================================== */}
          {viewMode === "smart" ? (
            <StaggerContainer staggerDelay={0.07} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
              
              {/* SMART CARD 1: SPRINT SERIES (Gom 7 đề Sprint) */}
              <StaggerItem className="h-full flex flex-col">
                <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] hover:border-[#DBE7F8] rounded-[24px] p-6 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group relative overflow-hidden">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 font-extrabold text-[11px] flex items-center gap-1 border border-amber-200">
                        <Zap className="w-3 h-3 text-amber-600 fill-amber-600" />
                        Phản xạ 15 phút (15 câu)
                      </span>
                      <span className="text-xs font-mono text-[#526180]">15p · 7 đề</span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F1730] group-hover:text-amber-700 tracking-[-0.035em] transition-colors">
                        Sprint Series: Luyện Phản Xạ Nhanh
                      </h3>
                      <p className="text-xs text-[#405F7F] mt-1 leading-relaxed">
                        Bộ 7 đề trắc nghiệm ngắn quét toàn bộ dạng câu hỏi nhận biết - thông hiểu, tối ưu phản xạ dưới áp lực 1 phút/câu.
                      </p>
                    </div>

                    {/* Smart Series Selector */}
                    <div className="pt-2 border-t border-[#EAEDF4] space-y-1.5">
                      <div className="text-[11px] font-semibold text-[#526180] font-mono">CHỌN ĐỀ TRONG BỘ (7 ĐỀ):</div>
                      <div className="flex flex-wrap gap-1.5">
                        {sprintOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedSprintId(opt.id)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              selectedSprintId === opt.id
                                ? "bg-amber-500 text-[#0F1730] shadow-xs"
                                : "bg-white text-[#405F7F] border border-[#EAEDF4] hover:bg-slate-50"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/exam/${selectedSprintId}`}
                    className="w-full py-3 px-4 rounded-full bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-[#0F1730] font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <span>Bắt đầu {sprintOptions.find(o => o.id === selectedSprintId)?.desc || "Đề Sprint"} (15p)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </StaggerItem>

              {/* SMART CARD 2: CHUỖI ĐỀ TỔ HỢP 1 TIẾNG ANH (Gom 5 đề Tiếng Anh) */}
              <StaggerItem className="h-full flex flex-col">
                <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] hover:border-[#DBE7F8] rounded-[24px] p-6 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] font-extrabold text-[11px] flex items-center gap-1 border border-[#DBE7F8]">
                        <Globe2 className="w-3 h-3 text-[#005fff]" />
                        Tổ Hợp 1: Tiếng Anh (150 câu)
                      </span>
                      <span className="text-xs font-mono text-[#526180]">195p · 5 đề</span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F1730] group-hover:text-[#005fff] tracking-[-0.035em] transition-colors">
                        Chuỗi Đề Thi Chuẩn: Tổ Hợp Tiếng Anh
                      </h3>
                      <p className="text-xs text-[#405F7F] mt-1 leading-relaxed">
                        Cấu trúc chuẩn 3 phần: Định lượng (50 câu) + Định tính (50 câu) + Ngoại ngữ Tiếng Anh (50 câu) bám sát đề thi ĐHQGHN.
                      </p>
                    </div>

                    {/* Smart Series Selector */}
                    <div className="pt-2 border-t border-[#EAEDF4] space-y-1.5">
                      <div className="text-[11px] font-semibold text-[#526180] font-mono">CHỌN ĐỀ TRONG BỘ (5 ĐỀ):</div>
                      <div className="flex flex-wrap gap-1.5">
                        {englishOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedEngId(opt.id)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              selectedEngId === opt.id
                                ? "bg-[#005fff] text-white shadow-xs"
                                : "bg-white text-[#405F7F] border border-[#EAEDF4] hover:bg-slate-50"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/exam/${selectedEngId}`}
                    className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] hover:brightness-105 active:scale-[0.99] text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)]"
                  >
                    <span>Vào Thi {englishOptions.find(o => o.id === selectedEngId)?.desc || "Đề Tiếng Anh"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </StaggerItem>

              {/* SMART CARD 3: TỔ HỢP 2/3 KHOA HỌC TỰ NHIÊN & XÃ HỘI */}
              <StaggerItem className="h-full flex flex-col">
                <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] hover:border-[#DBE7F8] rounded-[24px] p-6 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-extrabold text-[11px] flex items-center gap-1 border border-indigo-200/60">
                        <Compass className="w-3 h-3 text-indigo-600" />
                        Tổ Hợp 2/3: Khoa Học (150 câu)
                      </span>
                      <span className="text-xs font-mono text-[#526180]">195p · Đầy đủ</span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F1730] group-hover:text-indigo-600 tracking-[-0.035em] transition-colors">
                        Đề Thi Chuẩn: Khoa Học Tự Nhiên & XÃ HỘI
                      </h3>
                      <p className="text-xs text-[#405F7F] mt-1 leading-relaxed">
                        Mô phỏng 3 phần độc lập: Toán học + Ngữ văn + Phần 3 liên môn Sinh học, Lịch sử, Địa lí với ma trận đề thi 2026.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EAEDF4] space-y-1 text-xs text-[#405F7F]">
                      <div className="flex items-center justify-between">
                        <span>Độ phân hóa:</span>
                        <span className="font-bold text-[#005fff]">Vận dụng cao</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Kiểm duyệt:</span>
                        <span className="font-semibold text-emerald-600">100% Ma trận chuẩn</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/exam/hsa-full-soc-5995"
                    className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] hover:brightness-105 active:scale-[0.99] text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)]"
                  >
                    <span>Vào Thi Đề Khoa Học (195p)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </StaggerItem>

              {/* SMART CARD 4: ĐỀ MẪU TOÀN DIỆN SỐ 01 (FLAGSHIP) */}
              <StaggerItem className="h-full flex flex-col">
                <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] hover:border-[#DBE7F8] rounded-[24px] p-6 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] font-extrabold text-[11px] border border-[#DBE7F8]">
                        🏆 Đề Toàn Diện Tiêu Chuẩn
                      </span>
                      <span className="text-xs font-mono text-[#526180]">150 câu · 195p</span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F1730] group-hover:text-[#005fff] tracking-[-0.035em] transition-colors">
                        Đề Thi Thử Toàn Diện HSA (Đề Số 01)
                      </h3>
                      <p className="text-xs text-[#405F7F] mt-1 leading-relaxed">
                        Đề thi chuẩn hóa khảo thí ĐHQGHN. Đầy đủ bảng biến thiên, đồ thị không gian, bảng xét dấu KaTeX và phân tích năng lực.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EAEDF4] space-y-1 text-xs text-[#405F7F]">
                      <div className="flex items-center justify-between">
                        <span>Mã định danh:</span>
                        <span className="font-mono text-[#005fff] font-bold">HSA-FULL-01</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Lời giải chi tiết:</span>
                        <span className="text-emerald-600 font-medium">Đầy đủ 150 câu</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/exam/hsa-full-01"
                    className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] hover:brightness-105 active:scale-[0.99] text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)]"
                  >
                    <span>Vào Thi Đề Số 01 Ngay</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </StaggerItem>

              {/* SMART CARD 5: CHUYÊN ĐỀ ĐỊNH LƯỢNG (TOÁN HỌC) */}
              <StaggerItem className="h-full flex flex-col">
                <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] hover:border-[#DBE7F8] rounded-[24px] p-6 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] font-extrabold text-[11px] border border-[#DBE7F8]">
                        📐 Tư Duy Định Lượng (Toán)
                      </span>
                      <span className="text-xs font-mono text-[#526180]">50 câu · 75p</span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F1730] group-hover:text-[#005fff] tracking-[-0.035em] transition-colors">
                        Luyện Kỹ Năng: Tư Duy Định Lượng #01
                      </h3>
                      <p className="text-xs text-[#405F7F] mt-1 leading-relaxed">
                        Tập trung 50 câu hỏi Toán học: Hàm số, Tích phân, Mũ - Logarit, Hình không gian Oxyz và Xác suất thống kê.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EAEDF4] flex items-center justify-between text-xs text-[#526180]">
                      <span>Mục tiêu tốc độ:</span>
                      <span className="font-mono font-bold text-[#0F1730]">1.5 phút/câu</span>
                    </div>
                  </div>

                  <Link
                    href="/exam/dinh-luong-01"
                    className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] hover:brightness-105 active:scale-[0.99] text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)]"
                  >
                    <span>Luyện 50 Câu Toán (75p)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </StaggerItem>

              {/* SMART CARD 6: CHUYÊN ĐỀ ĐỊNH TÍNH (NGỮ VĂN) */}
              <StaggerItem className="h-full flex flex-col">
                <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] hover:border-[#DBE7F8] rounded-[24px] p-6 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-4 group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-extrabold text-[11px] border border-emerald-200">
                        📖 Tư Duy Định Tính (Văn)
                      </span>
                      <span className="text-xs font-mono text-[#526180]">50 câu · 60p</span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F1730] group-hover:text-emerald-700 tracking-[-0.035em] transition-colors">
                        Luyện Kỹ Năng: Tư Duy Định Tính #01
                      </h3>
                      <p className="text-xs text-[#405F7F] mt-1 leading-relaxed">
                        Chùm ngữ liệu dài Văn học & Ngôn ngữ tiếng Việt, rèn luyện kỹ năng đọc hiểu suy luận và loại trừ phương án nhiễu.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EAEDF4] flex items-center justify-between text-xs text-[#526180]">
                      <span>Mục tiêu đọc nhanh:</span>
                      <span className="font-mono font-bold text-[#0F1730]">1.2 phút/câu</span>
                    </div>
                  </div>

                  <Link
                    href="/exam/dinh-tinh-01"
                    className="w-full py-3 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_16px_-4px_rgba(16,185,129,0.4)]"
                  >
                    <span>Luyện 50 Câu Văn (60p)</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </StaggerItem>

            </StaggerContainer>
          ) : (
            /* =================================================================== */
            /* VIEW 2: CLASSIC ACADEMIC TABLE (High density, zero visual clutter) */
            /* =================================================================== */
            <ScrollReveal direction="up" delay={0.05}>
              <div className="bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] rounded-[24px] overflow-hidden shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#EAEDF4] bg-white/80 text-[#526180] font-mono text-[11px] uppercase tracking-wider">
                        <th className="py-3.5 px-5">Mã Đề</th>
                        <th className="py-3.5 px-5">Tên Đề Thi</th>
                        <th className="py-3.5 px-5">Phân Môn / Tổ Hợp</th>
                        <th className="py-3.5 px-5">Thời Lượng</th>
                        <th className="py-3.5 px-5">Số Câu</th>
                        <th className="py-3.5 px-5">Độ Khó</th>
                        <th className="py-3.5 px-5 text-right">Thao Tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEDF4]">
                      {filteredExams.map((exam) => {
                        const { code, badge, badgeColor, isSprint } = getCleanExamMeta(exam);
                        const cleanTitle = exam.title.replace(/\s*#\d+/g, "").trim();
                        return (
                          <tr key={exam.id} className="hover:bg-[#EEF8FF]/50 transition-colors">
                            <td className="py-3.5 px-5 font-mono font-bold text-[#005fff]">
                              {code}
                            </td>
                            <td className="py-3.5 px-5 font-bold text-[#0F1730]">
                              {cleanTitle}
                            </td>
                            <td className="py-3.5 px-5">
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeColor}`}>
                                {badge}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#526180]">
                              {exam.durationMinutes} phút
                            </td>
                            <td className="py-3.5 px-5 font-mono text-[#526180]">
                              {isSprint ? "15 câu" : (exam.totalQuestions ? `${exam.totalQuestions} câu` : (exam.durationMinutes > 60 ? "150 câu" : "50 câu"))}
                            </td>
                            <td className="py-3.5 px-5">
                              <span className={`text-[11px] font-medium ${isSprint ? "text-amber-600" : "text-emerald-600"}`}>
                                {isSprint ? "Thông hiểu" : "Chuẩn ma trận"}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <Link
                                href={`/exam/${exam.id}`}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] hover:brightness-105 text-white font-bold text-xs transition-all shadow-[0_4px_10px_-2px_rgba(59,130,246,0.4)]"
                              >
                                <span>Vào thi</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </ScrollReveal>
          )}
        </section>

      </main>

      {/* ========================================================================= */}
      {/* 3. FOOTER CHUẨN                                                           */}
      {/* ========================================================================= */}
      {showFooter && (
        <footer className="border-t border-slate-200 bg-white py-8 mt-12">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <HsaLogoIcon size={20} />
              <span className="font-semibold text-slate-700">HSA Master</span>
              <span>—</span>
              <span>Nền tảng học phương pháp & khảo thí HSA ĐHQGHN</span>
            </div>
            <div>Bản quyền © 2026. Mọi quyền được bảo lưu.</div>
          </div>
        </footer>
      )}
    </div>
  );
}
