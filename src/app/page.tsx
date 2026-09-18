import Link from "next/link";
import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ExamCard } from "@/components/exam/ExamCard";
import { StudentPracticeHub } from "@/components/home/StudentPracticeHub";
import { 
  BookOpen, 
  Clock, 
  ChevronRight, 
  Layers, 
  FileText,
  HelpCircle,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Flame,
  Zap,
  ShieldCheck,
  BrainCircuit,
  Target
} from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const exams = await getAllExams();
  const publishedExams = exams.filter((e) => e.isPublished);

  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col font-sans selection:bg-blue-600 selection:text-white relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-100/40 via-indigo-50/20 to-transparent pointer-events-none -z-10 blur-3xl" />
      <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200/20 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Header Navigation */}
      <Header />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex-1 w-full space-y-12">
        {/* GEN-Z VALUE PROPOSITION STRIP */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-bold text-slate-800">Cổng Luyện Thi Chuẩn Hóa HSA ĐHQGHN</span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="hidden sm:inline text-slate-500">Cấu trúc 2025 – 2026 (Phần 3 Tự Chọn)</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <div className="flex items-center gap-1 text-blue-600 font-bold">
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Phân Tích Năng Lực AI</span>
            </div>
            <div className="flex items-center gap-1 text-rose-600 font-bold">
              <Flame className="w-3.5 h-3.5 fill-rose-500" />
              <span>Sổ Sai Spaced Repetition</span>
            </div>
            <div className="hidden md:flex items-center gap-1 text-emerald-600 font-bold">
              <Target className="w-3.5 h-3.5" />
              <span>Tự Tính Điểm Vào Trường Top</span>
            </div>
          </div>
        </div>

        {/* FAST PRACTICE & HSA EXAM LAUNCHER (KHỐI BENTO TRỌNG TÂM DÀNH CHO HỌC SINH) */}
        <StudentPracticeHub />

        {/* KHO ĐỀ MẪU ĐÃ BIÊN SOẠN SẴN */}
        {publishedExams.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black mb-1.5 border border-blue-100">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Ngân Hàng Đề Thi Khảo Thí
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                  Kho Đề Mẫu Xuất Bản ({publishedExams.length} đề thi chuẩn)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Đề thi đầy đủ lời giải chi tiết từng bước, minh họa đồ thị & công thức Toán LaTeX chuẩn xác.
                </p>
              </div>

              <Link
                href="/exams"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-300 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 hover:shadow-xs self-start sm:self-auto group transition-all"
              >
                <span>Xem tất cả {publishedExams.length} đề</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedExams.slice(0, 6).map((exam) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Comprehensive Legal & Compliance Footer */}
      <Footer />
    </div>
  );
}



