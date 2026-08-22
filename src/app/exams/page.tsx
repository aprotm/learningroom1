import Link from "next/link";
import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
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

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        
        {/* Title & Filter Bar (Minimalist) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-blue-600" /> Kho Đề Thi Luyện HSA
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Lựa chọn đề thi thử toàn diện 150 câu hoặc ôn luyện chuyên sâu theo từng môn.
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
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
              />
            </form>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 border-t border-slate-100 pt-4 text-xs">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = (cat.key === "" && !currentCategory) || currentCategory === cat.key;
              
              return (
                <Link
                  key={cat.key}
                  href={cat.key ? `/exams?category=${cat.key}` : "/exams"}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Exam Cards Grid (Clean & Structured) */}
        {filteredExams.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800 mb-1">Không tìm thấy đề thi phù hợp</h3>
            <p className="text-xs text-slate-500 mb-4">Hãy thử thay đổi từ khóa tìm kiếm hoặc chọn danh mục khác.</p>
            <Link
              href="/exams"
              className="inline-flex items-center px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
            >
              Xem tất cả đề thi
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExams.map((exam) => {
              const isFull = exam.category === "full";
              
              return (
                <div
                  key={exam.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs hover:border-blue-400 transition-all flex flex-col justify-between overflow-hidden group p-5 space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isFull 
                          ? "bg-blue-50 text-blue-700 border border-blue-200" 
                          : exam.category === "quantitative"
                          ? "bg-sky-50 text-sky-700 border border-sky-200"
                          : exam.category === "qualitative"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : exam.category === "science"
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : "bg-purple-50 text-purple-700 border border-purple-200"
                      }`}>
                        {isFull ? "Full 3 Phần" : exam.category}
                      </span>
                      <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {exam.durationMinutes} phút
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                      {exam.title}
                    </h3>

                    {exam.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {exam.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">
                      {exam.totalQuestions} câu hỏi
                    </span>

                    <Link
                      href={`/exam/${exam.id}`}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-2xs cursor-pointer"
                    >
                      Làm bài ngay <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 font-medium">
        <p>Hệ Thống Luyện Thi Đánh Giá Năng Lực ĐHQG Hà Nội (HSA) — Giao diện tối giản, thân thiện với học sinh.</p>
      </footer>
    </div>
  );
}
