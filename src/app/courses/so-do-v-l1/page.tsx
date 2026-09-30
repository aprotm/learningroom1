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
  ShieldCheck,
  BookOpen,
  ArrowRight,
} from "lucide-react";

export const metadata = {
  title: "Bài 1: Đạo hàm hàm hợp — Nền tảng hai cửa | HSA Course",
  description:
    "Bài 1 module Sơ đồ V & Ghép trục: Viết đạo hàm tích và tách đúng hai họ phương trình u'(x) = 0 và u(x) = t_i.",
};

export default async function LessonL1Page() {
  const lessonFilePath = path.join(
    process.cwd(),
    "src",
    "data",
    "lessons",
    "l1_derivative_composite_function.lesson.md"
  );

  let rawContent = "";
  try {
    rawContent = fs.readFileSync(lessonFilePath, "utf-8");
  } catch (err) {
    rawContent = "# Không tìm thấy nội dung bài học";
  }

  const tocItems = [
    { id: "sec-muc-tieu-3-viec-ban-lam-duoc", label: "Mục tiêu — 3 việc làm được" },
    { id: "sec-vi-du-mau", label: "Ví dụ mẫu (Hàm bậc 3)" },
    { id: "sec-quy-trinh-3-buoc", label: "Quy trình 3 bước lập phương trình" },
    { id: "sec-cai-bay-duy-nhat-bo-mat-thua-so-u-x", label: "Cái bẫy duy nhất: Bỏ mất u'(x)" },
    { id: "sec-chien-thuat-phong-thi", label: "Chiến thuật phòng thi" },
    { id: "sec-bang-tra-cuu-doc-moc-t-i-o-dau", label: "Bảng tra cứu mốc t_i" },
    { id: "sec-luyen-ngay-5-cau", label: "Luyện ngay — 5 câu" },
    { id: "sec-lo-trinh-luyen", label: "Lộ trình luyện 2 ngày" },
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
              Hàm hợp: Sơ đồ V & Ghép trục
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-blue-600 font-bold">
              Bài 1
            </span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 text-xs font-black uppercase tracking-wider">
                  BÀI 1 / 7
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> SẴN SÀNG
                </span>
                <span className="text-xs text-slate-500 font-mono font-medium">
                  ID: l1_derivative_composite_function
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                Đạo Hàm Hàm Hợp — Nền Tảng Hai Cửa
              </h1>
            </div>

            {/* Quick Stats & Direct Jump to Practice */}
            <div className="flex items-center gap-3 flex-wrap self-start md:self-auto shrink-0">
              <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100/90 dark:bg-slate-800/90 px-4 py-2.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>5 phút đọc</span>
                </div>
                <span className="text-slate-300 dark:text-slate-700 font-light">|</span>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Thông hiểu</span>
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

            {/* Topic Progress Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/60 dark:from-slate-900 dark:to-slate-800/80 rounded-3xl p-6 border border-blue-100/80 dark:border-slate-700/60">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 text-xs font-black uppercase tracking-wider mb-2">
                <BookOpen className="w-4 h-4" /> Lộ trình 7 bài
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                Hàm hợp: Sơ đồ V & Ghép trục
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                Một quy trình đếm xuyên suốt bảy bài: đọc mốc của f, phác hàm trong, kẻ đường ngang và đếm chỗ cắt xuyên. Mỗi bài thêm đúng một khúc mới.
              </p>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1.5">
                <span>Tiến độ chuyên đề</span>
                <span className="text-blue-600 dark:text-blue-400 font-bold">1 / 7 bài</span>
              </div>
              <div className="w-full h-2 rounded-full bg-blue-100 dark:bg-slate-700 overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: "14%" }} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
