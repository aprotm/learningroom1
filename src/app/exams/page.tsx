import Link from "next/link";
import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ExamCategory } from "@/types/exam";

import { 
  Search, 
  Clock, 
  Layers, 
  BookOpen, 
  Calculator, 
  FileText, 
  Compass, 
  Globe2, 
  ArrowRight,
  ChevronRight,
  Sparkles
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
    { key: "english", label: "Tiếng Anh", icon: Globe2 },
    { key: "science", label: "Khoa học", icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header */}
      <Header />

      {/* Main Container (Spacious max-w-7xl layout) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-8">
        
        {/* Title & Filter Bar (Minimalist) */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-2xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                <BookOpen className="w-7 h-7 text-blue-600" /> Kho Đề Thi Luyện HSA
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Lựa chọn đề thi thử toàn diện 150 câu hoặc ôn luyện chuyên sâu theo từng môn.
              </p>
            </div>

            {/* Search Input Form */}
            <form className="relative w-full md:w-88" method="GET" action="/exams">
              {currentCategory && (
                <input type="hidden" name="category" value={currentCategory} />
              )}
              <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="search"
                defaultValue={searchQuery}
                placeholder="Tìm kiếm tên đề thi..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
              />
            </form>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 border-t border-slate-100 pt-5 text-xs sm:text-sm">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = (cat.key === "" && !currentCategory) || currentCategory === cat.key;
              
              return (
                <Link
                  key={cat.key}
                  href={cat.key ? `/exams?category=${cat.key}` : "/exams"}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Exams Grid */}
        {filteredExams.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-2xs space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Không tìm thấy đề thi phù hợp</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              Không có đề thi nào khớp với từ khóa tìm kiếm hoặc danh mục bạn đã chọn.
            </p>
            <Link
              href="/exams"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold shadow-xs hover:bg-blue-700 transition-colors"
            >
              Xóa bộ lọc
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredExams.map((exam) => (
              <Link
                key={exam.id}
                href={`/exam/${exam.id}`}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-2xs hover:border-blue-400 hover:shadow-md transition-all group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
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
                    <span className="text-xs sm:text-sm text-slate-400 font-semibold flex items-center gap-1">
                      <Clock className="w-4 h-4" /> {exam.durationMinutes} phút
                    </span>
                  </div>

                  <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                    {exam.title}
                  </h4>

                  {exam.description && (
                    <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed font-normal">
                      {exam.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm text-slate-500 font-medium">
                  <span>{exam.totalQuestions} câu hỏi • {exam.sectionsCount} phần</span>
                  <span className="text-blue-600 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                    Bắt đầu làm bài <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}

