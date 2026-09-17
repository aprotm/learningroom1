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
  ArrowRight
} from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const exams = await getAllExams();
  const publishedExams = exams.filter((e) => e.isPublished);

  return (
    <div className="min-h-screen bg-slate-50/60 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Header Navigation */}
      <Header />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-14">
        {/* FAST PRACTICE & HSA EXAM LAUNCHER (KHỐI TRỌNG TÂM DÀNH CHO HỌC SINH) */}
        <StudentPracticeHub />

        {/* KHO ĐỀ MẪU ĐÃ BIÊN SOẠN SẴN */}
        {publishedExams.length > 0 && (
          <section className="space-y-6 pt-8 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-1.5">
                  <Sparkles className="w-3 h-3" /> Tuyển Tập Đề Thi Cố Định
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                  Kho Đề Mẫu Xuất Bản ({publishedExams.length} đề thi)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Đề thi chuẩn cấu trúc được biên soạn cố định kèm hướng dẫn giải chi tiết cho từng câu hỏi.
                </p>
              </div>

              <Link
                href="/exams"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline self-start sm:self-auto group"
              >
                <span>Xem toàn bộ ngân hàng đề thi</span>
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


