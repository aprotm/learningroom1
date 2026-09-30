import fs from "fs";
import path from "path";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { LessonRenderer } from "@/components/lesson/LessonRenderer";
import {
  ChevronRight,
  Clock,
  Award,
  Layers,
  Sparkles,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Calculator,
  ShieldCheck,
} from "lucide-react";
import { MathSpan } from "@/components/lesson/MathSpan";

export const metadata = {
  title: "Lesson L3: Khôi phục mốc cực trị từ đồ thị biến đổi | HSA Course",
  description:
    "Bài học chuẩn HSAROOM MARKUP CONTRACT SPEC v1.1 / Brief v3.2: Dỡ bỏ lớp biến đổi f(ax+b), f(|x|), |f(x)| để khôi phục mốc cực trị thật của f trước khi chạy Sơ đồ V.",
};

export default async function LessonL3Page() {
  const lessonFilePath = path.join(
    process.cwd(),
    "src",
    "data",
    "lessons",
    "l3_graph_transform_extreme_recovery.lesson.md"
  );

  let rawContent = "";
  try {
    rawContent = fs.readFileSync(lessonFilePath, "utf-8");
  } catch (err) {
    rawContent = "# Không tìm thấy nội dung bài học";
  }

  const tocItems = [
    { id: "sec-muc-tieu-3-viec-ban-lam-duoc", label: "Mục tiêu — 3 việc làm được" },
    { id: "sec-vi-du-mau", label: "Ví dụ mẫu (BBT f(2x+1))" },
    { id: "sec-quy-trinh-4-buoc", label: "Quy trình 4 bước" },
    { id: "sec-cai-bay-duy-nhat-quen-the-moc", label: "Cái bẫy duy nhất: Quên thế mốc" },
    { id: "sec-chien-thuat-phong-thi", label: "Chiến thuật phòng thi" },
    { id: "sec-bang-tra-cuu-khoi-phuc-moc-theo-kieu-de", label: "Bảng tra cứu 3 kiểu đề" },
    { id: "sec-casio-khi-u-x-la-ham-bac-3", label: "Casio: u(x) bậc 3" },
    { id: "sec-luyen-ngay-5-cau", label: "Luyện ngay — 5 câu" },
    { id: "sec-lo-trinh-luyen", label: "Lộ trình luyện 3 ngày" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans pb-20">
      <Header />

      {/* Top Breadcrumb & Metadata Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-6">
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-3.5 flex-wrap">
            <Link href="/" className="hover:text-blue-600 transition-colors">
              Trang Chủ
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link href="/courses" className="hover:text-blue-600 transition-colors">
              Khóa Học HSA
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-700 dark:text-slate-300 font-semibold">
              Toán Học (Định Lượng)
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-blue-600 font-bold">
              Lesson L3
            </span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 text-xs font-black uppercase tracking-wider">
                  STAGE 1: CONTENT VERIFIED
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> BRIEF v3.2 SPEC
                </span>
                <span className="text-xs text-slate-500 font-mono font-medium">
                  ID: l3_graph_transform_extreme_recovery
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                Khôi Phục Mốc Cực Trị Từ Đồ Thị Biến Đổi
              </h1>
            </div>

            {/* Quick Stats & Direct Jump to Practice */}
            <div className="flex items-center gap-3 flex-wrap self-start md:self-auto shrink-0">
              <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100/90 dark:bg-slate-800/90 px-4 py-2.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>7 phút đọc</span>
                </div>
                <span className="text-slate-300 dark:text-slate-700 font-light">|</span>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-600" />
                  <span>Vận dụng cao</span>
                </div>
              </div>

              <a
                href="#practice-section"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-black text-sm shadow-md shadow-indigo-500/20 transition-all cursor-pointer group active:scale-95"
              >
                <span>🎯 Luyện tập ngay (5 câu)</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Main Article Column */}
          <main className="lg:col-span-7 xl:col-span-8 2xl:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 md:p-12 border border-slate-200/90 dark:border-slate-800 shadow-sm">
            <LessonRenderer content={rawContent} />
          </main>

          {/* Sticky Sidebar */}
          <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 2xl:col-span-4 sticky top-24 space-y-6">
            {/* Table of Contents Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-blue-600" /> Mục lục bài học
              </h3>
              <nav className="space-y-1.5">
                {tocItems.map((item, idx) => {
                  const isPractice = item.id.includes("luyen-ngay") || item.id.includes("practice");
                  return (
                    <a
                      key={idx}
                      href={isPractice ? "#practice-section" : `#${item.id}`}
                      className={`group flex items-start gap-3 py-2.5 px-3 rounded-xl transition-all ${
                        isPractice
                          ? "bg-indigo-50/90 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200/80 dark:border-indigo-800/60 shadow-2xs hover:bg-indigo-100/90"
                          : "text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/80 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 transition-colors ${
                          isPractice
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-blue-600 group-hover:text-white"
                        }`}
                      >
                        {isPractice ? "🎯" : idx + 1}
                      </span>
                      <span className="text-sm font-semibold leading-snug flex-1">
                        {item.label}
                      </span>
                      {isPractice && (
                        <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded-md bg-indigo-200/70 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 shrink-0">
                          BÀI TẬP
                        </span>
                      )}
                    </a>
                  );
                })}
              </nav>
            </div>

            {/* Learning Graph Node Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-indigo-600" /> Learning Graph Nodes
              </h3>

              <div className="space-y-4">
                {/* Prerequisite */}
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/90 dark:border-amber-800/60 shadow-2xs space-y-1">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Tiền đề (Prerequisite)
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                    L2: Kỹ thuật Sơ đồ V và quy trình 4 bước
                  </div>
                  <div className="text-xs text-amber-800/80 dark:text-amber-300/80 font-medium">
                    Yêu cầu đã thành thạo đếm điểm cắt xuyên và cộng cực trị riêng của u(x)
                  </div>
                </div>

                {/* Target Skill */}
                <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border-2 border-blue-500/80 dark:border-blue-500/60 shadow-xs space-y-1.5 ring-2 ring-blue-500/10">
                  <div className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Kỹ năng đích (Target Skill)
                  </div>
                  <div className="text-base font-extrabold text-blue-950 dark:text-blue-100">
                    Khôi phục mốc cực trị từ f(ax+b), f(|x|), |f(x)|
                  </div>
                  <div className="text-xs text-blue-700 dark:text-blue-300 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Chuẩn HSA 95+ điểm
                  </div>
                </div>

                {/* Next Node */}
                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/90 dark:border-indigo-800/60 shadow-2xs space-y-1">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                    Nút kế tiếp (Next Node)
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                    L4: Cực trị khi đầu ra chứa trị tuyệt đối |f(u)|
                  </div>
                  <div className="text-xs text-indigo-800/80 dark:text-indigo-300/80 font-medium">
                    Phương pháp đếm mới khi hàm ngoài bị gấp qua trục hoành
                  </div>
                </div>
              </div>
            </div>

            {/* Casio Quick Note */}
            <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-3xl p-6 shadow-md space-y-3.5 border border-slate-800">
              <div className="flex items-center gap-2.5 text-amber-400 font-black text-sm uppercase tracking-wide">
                <Calculator className="w-5 h-5" />
                <span>Casio Tip: Quét bảng u(x) bậc 3</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Với hàm bậc ba $u(x) = x^3 - 3x$, dùng TABLE <kbd className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-md text-amber-300 font-mono text-xs font-bold">MENU 8</kbd> với Step = 1 hoặc 0.5 để đọc ngay giá trị cực đại $y=2$ tại $x=-1$ và cực tiểu $y=-2$ tại $x=1$ trước khi kẻ các đường ngang $y=t_i$.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
