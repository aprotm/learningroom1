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
  GraduationCap
} from "lucide-react";

export const revalidate = 60;

export default async function HomePage() {
  const exams = await getAllExams();
  const publishedExams = exams.filter((e) => e.isPublished);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      {/* Header Navigation */}
      <Header />

      {/* Main Content Area (Spacious max-w-7xl container) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-12 sm:space-y-16">
        {/* FAST PRACTICE & HSA EXAM LAUNCHER (KHỐI TRỌNG TÂM DÀNH CHO HỌC SINH) */}
        <StudentPracticeHub />

        {/* CÁC ĐỀ THI ĐÃ BIÊN SOẠN SẴN TRONG KHO (NẾU MUỐN LÀM ĐỀ CỐ ĐỊNH) */}
        {publishedExams.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-slate-200/90">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                  Kho Đề Mẫu Đã Biên Soạn Sẵn ({publishedExams.length} đề)
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Các đề thi hoàn chỉnh được biên soạn và xuất bản cố định để học sinh ôn luyện.
                </p>
              </div>

              <Link
                href="/exams"
                className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 self-start sm:self-auto"
              >
                Xem tất cả đề thi &rarr;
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

