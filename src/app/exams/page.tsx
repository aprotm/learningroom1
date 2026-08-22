import Link from "next/link";
import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { RandomExamLauncher } from "@/components/exam/RandomExamLauncher";
import { ExamCategory } from "@/types/exam";
import { 
  Brain, 
  Search, 
  Filter, 
  Clock, 
  Layers, 
  BookOpen, 
  Calculator, 
  FileText, 
  Compass, 
  Globe2, 
  ArrowRight,
  ChevronLeft
} from "lucide-react";

export const revalidate = 30;

interface ExamsPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
  }>;
}

export default async function ExamsPage({ searchParams }: ExamsPageProps) {
  const { category, search } = await searchParams;
  const allExams = await getAllExams();

  const currentCategory = category as ExamCategory | undefined;
  const searchQuery = search?.toLowerCase().trim() || "";

  const filteredExams = allExams.filter((exam) => {
    const matchesCategory = !currentCategory || exam.category === currentCategory;
    const matchesSearch = !searchQuery || 
      exam.title.toLowerCase().includes(searchQuery) ||
      (exam.description && exam.description.toLowerCase().includes(searchQuery));
    return matchesCategory && matchesSearch;
  });

  const categories = [
    { key: "", label: "Tất cả đề thi", icon: BookOpen },
    { key: "full", label: "Đề Full 150 câu", icon: Layers },
    { key: "quantitative", label: "Định lượng (Toán)", icon: Calculator },
    { key: "qualitative", label: "Định tính (Văn)", icon: FileText },
    { key: "science", label: "Khoa học", icon: Compass },
    { key: "english", label: "Tiếng Anh", icon: Globe2 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <Header />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        
        {/* Random Exam Generator Banner */}
        <RandomExamLauncher />

        {/* Title & Filter Bar */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Kho Đề Thi & Phòng Luyện HSA
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Lựa chọn bộ đề thi thử toàn diện hoặc luyện tập chuyên sâu theo từng môn học.
              </p>
            </div>

            {/* Search Input Form */}
            <form className="relative w-full md:w-80" method="GET" action="/exams">
              {currentCategory && (
                <input type="hidden" name="category" value={currentCategory} />
              )}
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="search"
                defaultValue={searchQuery}
                placeholder="Tìm kiếm tên đề thi..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </form>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-t border-slate-100 pt-4 text-xs">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = (cat.key === "" && !currentCategory) || currentCategory === cat.key;
              
              return (
                <Link
                  key={cat.key}
                  href={cat.key ? `/exams?category=${cat.key}` : "/exams"}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Exam Cards Grid */}
        {filteredExams.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 mb-1">Không tìm thấy đề thi phù hợp</h3>
            <p className="text-xs text-slate-500 mb-6">Hãy thử thay đổi từ khóa tìm kiếm hoặc chọn danh mục môn khác.</p>
            <Link
              href="/exams"
              className="inline-flex items-center px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              Xem tất cả đề thi
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => {
              const isFull = exam.category === "full";
              
              return (
                <div
                  key={exam.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between overflow-hidden group"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${
                        isFull 
                          ? "bg-blue-50 text-blue-700 border-blue-200" 
                          : exam.category === "quantitative"
                          ? "bg-sky-50 text-sky-700 border-sky-200"
                          : exam.category === "qualitative"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : exam.category === "science"
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}>
                        {isFull ? "Đề Full 150 câu" : exam.category === "quantitative" ? "Tư duy định lượng" : exam.category === "qualitative" ? "Tư duy định tính" : exam.category === "science" ? "Khoa học" : "Tiếng Anh"}
                      </span>

                      <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {exam.durationMinutes} phút
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-2 leading-snug">
                      {exam.title}
                    </h3>

                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">
                      {exam.description || "Bộ đề thi thử theo chuẩn cấu trúc Đánh giá năng lực của ĐHQG Hà Nội."}
                    </p>

                    <div className="text-xs text-slate-600 space-y-1.5 pt-3 border-t border-slate-100">
                      <div className="flex justify-between">
                        <span>Số phần thi:</span>
                        <strong className="text-slate-800">{exam.sectionsCount} phần</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Số lượng câu hỏi:</span>
                        <strong className="text-slate-800">{exam.totalQuestions} câu</strong>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      ID: {exam.id}
                    </span>
                    <Link
                      href={`/exam/${exam.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs hover:shadow transition-all"
                    >
                      Làm bài ngay <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
