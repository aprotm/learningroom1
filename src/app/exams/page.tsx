import Link from "next/link";
import { getAllExams } from "@/lib/examService";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ExamCard } from "@/components/exam/ExamCard";
import { HsaSectionExamHub } from "@/components/exam/HsaSectionExamHub";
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
  const allExamsRaw = await getAllExams();
  // Exclude ephemeral student-generated exam sessions from official catalog
  const allExams = allExamsRaw.filter(
    (e) => !e.id.match(/-(?:en|soc|sci|sprint|random)-\d{4}$/) && !e.id.startsWith("drill_")
  );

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
      <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 sm:py-12 flex-1 space-y-8">
        
        {/* ===== HERO BANNER KHO ĐỀ (GIAO DIỆN SÁNG CHUẨN MỰC) ===== */}
        <div className="bg-white text-slate-900 p-6 sm:p-10 rounded-3xl border border-slate-200/90 shadow-xs relative overflow-hidden space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold uppercase tracking-wider">
                <GraduationCap className="w-4 h-4 text-blue-600" /> Ngân Hàng Đề Khảo Thí ĐGNL HSA
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-slate-900">
                Kho Đề Thi Thử HSA ĐHQGHN Chuẩn Hóa
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Tuyển tập đề thi thử ĐGNL Đại học Quốc gia Hà Nội mô phỏng phòng thi thật, đếm ngược từng phần độc lập và giải thích chi tiết đáp án.
              </p>
            </div>

            {/* Quick 3 Stat Pills */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center shrink-0">
              <div className="space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-blue-600">{allExams.length}</div>
                <div className="text-[11px] text-slate-500 font-medium">Đề có sẵn</div>
              </div>
              <div className="space-y-0.5 border-x border-slate-200 px-3">
                <div className="text-xl sm:text-2xl font-black text-emerald-600">150</div>
                <div className="text-[11px] text-slate-500 font-medium">Câu / Đề Full</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-purple-600">195p</div>
                <div className="text-[11px] text-slate-500 font-medium">Chuẩn HSA</div>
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
                placeholder="Tìm kiếm đề thi theo tên, mã đề, năm thi (ví dụ: HSA 2025, Đề số 1)..."
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200/90 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all font-medium"
              />
            </form>
          </div>
        </div>

        {/* ===== MỤC ĐẶC BIỆT: THI RIÊNG TỪNG PHẦN THEO MA TRẬN ĐHQGHN ===== */}
        <HsaSectionExamHub />

        {/* ===== CATEGORY FILTER BAR ===== */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm custom-scrollbar">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = (cat.key === "" && !currentCategory) || currentCategory === cat.key;
              
              return (
                <Link
                  key={cat.key}
                  href={cat.key ? `/exams?category=${cat.key}` : "/exams"}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                      : "bg-slate-100/80 text-slate-700 hover:bg-slate-200/70 hover:text-slate-900"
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
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">Không tìm thấy đề thi phù hợp</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              Không có đề thi nào khớp với từ khóa tìm kiếm hoặc danh mục bạn đã chọn.
            </p>
            <Link
              href="/exams"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold shadow-xs hover:bg-blue-700 transition-colors"
            >
              Xóa bộ lọc
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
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
