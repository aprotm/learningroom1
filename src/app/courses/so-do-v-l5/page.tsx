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
  Stethoscope,
} from "lucide-react";
import { MathSpan } from "@/components/lesson/MathSpan";

export const metadata = {
  title: "Bài 5: Sơ đồ V phần 4 — Khi dấu tuyệt đối chui vào trong hàm | HSA Course",
  description:
    "Bài học chuẩn HSAROOM MARKUP CONTRACT SPEC v1.4 / Brief v3.3: Đếm cực trị của f(|u|) và |f(|u|)| bằng kỹ thuật gấp đồ thị và sơ đồ V.",
};

export default async function LessonL5Page() {
  const lessonFilePath = path.join(
    process.cwd(),
    "src",
    "data",
    "lessons",
    "l5_abs_inner_composition.lesson.md"
  );

  let rawContent = "";
  try {
    rawContent = fs.readFileSync(lessonFilePath, "utf-8");
  } catch (err) {
    rawContent = "# Không tìm thấy nội dung bài học";
  }

  const tocItems = [
    { id: "sec-hoc-xong-bai-nay-em-lam-duoc-ba-viec", label: "Mục tiêu — 3 việc làm được" },
    { id: "sec-vi-du-mo-dau-gap-truoc-dem-sau", label: "Ví dụ: Gấp trước, đếm sau" },
    { id: "sec-hai-buoc-then-chot", label: "Hai bước then chốt cho f(|u|)" },
    { id: "sec-cai-bay-ma-thay-thay-hoc-sinh-mac-nhieu-nhat", label: "Cái bẫy hay mắc: Quên gấp đầu vào" },
    { id: "sec-dang-kep-f-u-gap-hai-lan", label: "Dạng kép |f(|u|)| — Gấp hai lần" },
    { id: "sec-meo-thi-that-thay-hay-dung", label: "Mẹo thi thật" },
    { id: "sec-bang-ghi-nho-nhanh-in-ra-dan-goc-ban", label: "Bảng ghi nhớ nhanh" },
    { id: "sec-may-tinh-casio-soi-dang-ham-da-gap", label: "Casio: Soi dáng hàm đã gấp" },
    { id: "sec-tu-luyen-5-cau-thay-chon-ky", label: "Tự luyện — 5 câu mục tiêu" },
    { id: "sec-bat-benh-neu-em-ra-dap-so-la", label: "Bắt bệnh theo đáp số" },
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
              Bài 5
            </span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 text-xs font-black uppercase tracking-wider">
                  STAGE 1: CONTENT VERIFIED
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> BRIEF v3.3 SPEC
                </span>
                <span className="text-xs text-slate-500 font-mono font-medium">
                  ID: l5_abs_inner_composition
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                Sơ đồ V phần 4: Khi dấu tuyệt đối chui vào trong hàm
              </h1>
            </div>

            {/* Quick Stats & Direct Jump to Practice */}
            <div className="flex items-center gap-3 flex-wrap self-start md:self-auto shrink-0">
              <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100/90 dark:bg-slate-800/90 px-4 py-2.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>8 phút đọc</span>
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
                  const isPractice = item.id.includes("tu-luyen") || item.id.includes("practice");
                  const isDiagnosis = item.id.includes("bat-benh");
                  return (
                    <a
                      key={idx}
                      href={isPractice ? "#practice-section" : `#${item.id}`}
                      className={`group flex items-start gap-3 py-2.5 px-3 rounded-xl transition-all ${
                        isPractice
                          ? "bg-indigo-50/90 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200/80 dark:border-indigo-800/60 shadow-2xs hover:bg-indigo-100/90"
                          : isDiagnosis
                          ? "bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 font-bold border border-amber-200/80 dark:border-amber-800/60 hover:bg-amber-100/90"
                          : "text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/80 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 transition-colors ${
                          isPractice
                            ? "bg-indigo-600 text-white"
                            : isDiagnosis
                            ? "bg-amber-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-blue-600 group-hover:text-white"
                        }`}
                      >
                        {isPractice ? "🎯" : isDiagnosis ? "🩺" : idx + 1}
                      </span>
                      <span className="text-sm font-semibold leading-snug flex-1">
                        {item.label}
                      </span>
                      {isPractice && (
                        <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded-md bg-indigo-200/70 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 shrink-0">
                          BÀI TẬP
                        </span>
                      )}
                      {isDiagnosis && (
                        <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded-md bg-amber-200/70 dark:bg-amber-900 text-amber-800 dark:text-amber-200 shrink-0">
                          MỚI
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
                    Bài 4: Sơ đồ V phần 3 — Dấu giá trị tuyệt đối ở đầu ra
                  </div>
                  <div className="text-xs text-amber-800/80 dark:text-amber-300/80 font-medium">
                    Đã biết đếm cực trị với dạng <MathSpan math="\lvert f(u) \rvert" /> bằng quy trình 3 nguồn.
                  </div>
                </div>

                {/* Target Skill */}
                <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/90 dark:border-blue-800/60 shadow-2xs space-y-1">
                  <div className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    Kỹ năng đích (Target Skill)
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Đếm cực trị khi dấu giá trị tuyệt đối nằm bên trong hàm hợp
                  </div>
                  <div className="text-xs text-blue-800/80 dark:text-blue-300/80 font-mono">
                    Skill ID: abs_inner_composition_counting
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Diagnostic Card */}
            <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent rounded-3xl p-6 border border-amber-300/60 dark:border-amber-700/40 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200 font-black text-sm uppercase tracking-wider">
                <Stethoscope className="w-5 h-5 text-amber-600" /> Bắt bệnh tự động
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                Hệ thống tự động phát hiện bệnh nếu bạn quên gấp đầu vào hoặc nhầm lẫn giữa dạng <MathSpan math="f(|u|)" /> và <MathSpan math="|f(u)|" /> ngay khi bấm kiểm tra đáp số.
              </p>
              <div className="text-xs font-mono bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300">
                Rule: Gấp đầu vào (Oy) trước khi kẻ đường ngang Sơ đồ V!
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
