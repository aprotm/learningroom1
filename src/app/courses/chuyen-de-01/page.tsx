import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ChuyenDe01InteractiveView } from "@/components/courses/ChuyenDe01InteractiveView";
import {
  ChevronRight,
  Clock,
  Award,
  Layers,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Compass,
  CheckCircle,
} from "lucide-react";

export const metadata = {
  title: "Chuyên Đề 1: Bất Phương Trình & Hệ BPT Bậc Nhất Hai Ẩn | HSA Platform",
  description:
    "Lý thuyết trọng tâm, quy hoạch tuyến tính định lí cực biên và 9 ví dụ mẫu chuẩn hóa với hình vẽ LaTeX TikZ chuẩn mực.",
};

const TOC_ITEMS = [
  { id: "sec-1", label: "1. Bất phương trình bậc nhất hai ẩn", type: "theory" },
  { id: "sec-2", label: "2. Biểu diễn miền nghiệm bờ d", type: "theory" },
  { id: "sec-3", label: "3. Hệ bất phương trình bậc nhất hai ẩn", type: "theory" },
  { id: "sec-4", label: "4. Quy hoạch tuyến tính & Cực biên", type: "theory" },
  { id: "vd-1", label: "Ví dụ 1: Diện tích tứ giác OAIC", type: "example", badge: "Điền số" },
  { id: "vd-2", label: "Ví dụ 2: Cực trị L = y - x trên tam giác", type: "example", badge: "MCQ" },
  { id: "vd-3", label: "Ví dụ 3: Đường mức tịnh tiến vector n", type: "example", badge: "Điền số" },
  { id: "vd-4", label: "Ví dụ 4: Tìm tham số m trên miền ABCD", type: "example", badge: "Điền số" },
  { id: "vd-5", label: "Ví dụ 5: Tối ưu sản xuất mẫu A và B", type: "example", badge: "Điền số" },
  { id: "vd-6", label: "Ví dụ 6: Canh tác nông nghiệp ngô & đậu", type: "example", badge: "Điền số" },
  { id: "vd-7", label: "Ví dụ 7: Phân bổ hóa chất thô P, Q", type: "example", badge: "Điền số" },
  { id: "vd-8", label: "Ví dụ 8: Pha chế nước cam & táo", type: "example", badge: "MCQ" },
  { id: "vd-9", label: "Ví dụ 9: Bữa ăn dinh dưỡng chi phí thấp", type: "example", badge: "Điền số" },
];

export default function ChuyenDe01Page() {
  return (
    <div className="min-h-screen bg-slate-50/80 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <Header />

      {/* Top Breadcrumb & Metadata Header */}
      <div className="bg-white border-b border-slate-200/90">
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
            <span className="text-slate-700 font-semibold">Tư Duy Định Lượng</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-blue-600 font-bold">Chuyên Đề 1</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider">
                  CHUYÊN ĐỀ 01 / 20
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> CHUẨN ĐỒ HỌA TIKZ LATEX
                </span>
                <span className="text-xs text-slate-500 font-mono font-medium">
                  ID: LEMP_CD01
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                Bất Phương Trình & Hệ BPT Bậc Nhất Hai Ẩn
              </h1>
            </div>

            {/* Quick Stats & Action Button */}
            <div className="flex items-center gap-3 flex-wrap self-start md:self-auto shrink-0">
              <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 bg-slate-100 px-4 py-2.5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>25 phút học</span>
                </div>
                <span className="text-slate-300 font-light">|</span>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>9 ví dụ tương tác</span>
                </div>
              </div>

              <a
                href="#vd-1"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-sm transition-all cursor-pointer group active:scale-95"
              >
                <span>Luyện 9 Ví Dụ Mẫu</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Studio Workspace */}
      <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 flex-1">
        <ChuyenDe01InteractiveView />
      </div>

      <Footer />
    </div>
  );
}
