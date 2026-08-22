import Link from "next/link";
import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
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

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 w-full space-y-12">
        {/* FAST PRACTICE & HSA EXAM LAUNCHER (KHỐI TRỌNG TÂM DÀNH CHO HỌC SINH) */}
        <StudentPracticeHub />

        {/* CÁC ĐỀ THI ĐÃ BIÊN SOẠN SẴN TRONG KHO (NẾU MUỐN LÀM ĐỀ CỐ ĐỊNH) */}
        {publishedExams.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-slate-600" />
                  Kho Đề Mẫu Đã Biên Soạn Sẵn ({publishedExams.length} đề)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Các đề thi hoàn chỉnh được biên soạn và xuất bản cố định để học sinh ôn luyện.
                </p>
              </div>

              <Link
                href="/exams"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                Xem tất cả &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publishedExams.slice(0, 6).map((exam) => (
                <Link
                  key={exam.id}
                  href={`/exam/${exam.id}`}
                  className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs hover:border-blue-400 hover:shadow-sm transition-all group flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        exam.category === "full"
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : exam.category === "quantitative"
                          ? "bg-sky-50 text-sky-700"
                          : exam.category === "qualitative"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-purple-50 text-purple-700"
                      }`}>
                        {exam.category === "full" ? "Full 3 Phần" : exam.category}
                      </span>
                      <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {exam.durationMinutes}p
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                      {exam.title}
                    </h4>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>{exam.totalQuestions} câu hỏi</span>
                    <span className="text-blue-600 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      Vào thi <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 font-medium">
        <p>Hệ Thống Luyện Thi Đánh Giá Năng Lực ĐHQG Hà Nội (HSA) — Thiết kế tối giản, thân thiện với học sinh.</p>
      </footer>
    </div>
  );
}
