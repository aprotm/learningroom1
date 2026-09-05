import Link from "next/link";
import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ExamCard } from "@/components/exam/ExamCard";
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
  Sparkles,
  Flame,
  CheckCircle2,
  GraduationCap,
  TrendingUp,
  Zap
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
    { key: "", label: "Tất cả đề thi", count: allExams.length, icon: BookOpen },
    { key: "full", label: "Đề Full 150 câu", count: allExams.filter(e => e.category === "full" || e.sectionsCount >= 3).length, icon: Layers },
    { key: "quantitative", label: "Định lượng (Toán)", count: allExams.filter(e => e.category === "quantitative").length, icon: Calculator },
    { key: "qualitative", label: "Định tính (Văn)", count: allExams.filter(e => e.category === "qualitative").length, icon: FileText },
    { key: "english", label: "Tiếng Anh", count: allExams.filter(e => e.category === "english").length, icon: Globe2 },
    { key: "science", label: "Khoa học (KHTN/XH)", count: allExams.filter(e => e.category === "science").length, icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-slate-50/80 flex flex-col font-sans">
      {/* Top Header */}
      <Header />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-8">
        
        {/* ===== HERO BANNER KHO ĐỀ (9STUDY STYLE ROYAL NAVY GRADIENT) ===== */}
        <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-10 rounded-3xl shadow-xl border border-blue-900/40 relative overflow-hidden space-y-6">
          
          {/* Glowing backdrop elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-black uppercase tracking-wider">
                <GraduationCap className="w-4 h-4 text-blue-400" /> Ngân Hàng Đề Thi Khảo Thí ĐGNL HSA
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                Kho Đề Thi Thử HSA ĐHQGHN Chuẩn Hóa
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Hệ thống đề thi trắc nghiệm chuẩn cấu trúc 3 phần thi ĐGNL ĐHQGHN. Hỗ trợ 2 chế độ <strong>Thi Thử Tính Giờ</strong> và <strong>Luyện Tập Tự Do</strong> với lời giải KaTeX chi tiết.
              </p>
            </div>

            {/* Quick 3 Stat Pills */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 text-center shrink-0">
              <div className="space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-blue-400">{allExams.length}</div>
                <div className="text-[11px] text-slate-300 font-medium">Đề có sẵn</div>
              </div>
              <div className="space-y-0.5 border-x border-white/10 px-3">
                <div className="text-xl sm:text-2xl font-black text-emerald-400">150</div>
                <div className="text-[11px] text-slate-300 font-medium">Câu / Đề Full</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-purple-400">195p</div>
                <div className="text-[11px] text-slate-300 font-medium">Chuẩn HSA</div>
              </div>
            </div>
          </div>

          {/* Search Form Inside Hero */}
          <div className="pt-2 relative z-10">
            <form className="relative max-w-2xl" method="GET" action="/exams">
              {currentCategory && (
                <input type="hidden" name="category" value={currentCategory} />
              )}
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="search"
                defaultValue={searchQuery}
                placeholder="Tìm kiếm theo tên đề thi, mã đề, năm thi (ví dụ: HSA 2025, Đề số 1)..."
                className="w-full pl-12 pr-4 py-3.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-slate-900/90 transition-all font-medium shadow-inner"
              />
            </form>
          </div>

        </div>

        {/* ===== CATEGORY FILTER BAR ===== */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm custom-scrollbar">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = (cat.key === "" && !currentCategory) || currentCategory === cat.key;
              
              return (
                <Link
                  key={cat.key}
                  href={cat.key ? `/exams?category=${cat.key}` : "/exams"}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-black whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{cat.label}</span>
                  {cat.count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
                    }`}>
                      {cat.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* ===== EXAMS GRID ===== */}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam) => (
              <ExamCard key={exam.id} exam={exam} />
            ))}
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
