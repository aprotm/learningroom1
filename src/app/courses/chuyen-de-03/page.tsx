import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ChuyenDe03InteractiveView } from "@/components/courses/ChuyenDe03InteractiveView";
import { MathText } from "@/components/ui/MathText";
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
  title: "Chuyên Đề 3: Hệ Thức Lượng Trong Tam Giác & Vectơ | HSA Platform",
  description:
    "Lý thuyết trọng tâm, định lý Cosin, Sin, 5 công thức diện tích, công thức trung tuyến, phép toán vectơ và 13 ví dụ mẫu chuẩn hóa với đồ họa LaTeX TikZ chuẩn mực.",
};

const TOC_ITEMS = [
  { id: "sec-1", label: "1. Đẳng thức lượng giác cơ bản", type: "theory" },
  { id: "sec-2", label: "2. Định lý Cosin & Hệ quả góc", type: "theory" },
  { id: "sec-3", label: "3. Định lý Sin trong tam giác", type: "theory" },
  { id: "sec-4", label: "4. Diện tích tam giác & Bán kính R, r", type: "theory" },
  { id: "sec-5", label: "5. Độ dài đường trung tuyến", type: "theory" },
  { id: "sec-6", label: "6. Quy tắc trung điểm đoạn thẳng", type: "theory" },
  { id: "sec-7", label: "7. Quy tắc trọng tâm tam giác", type: "theory" },
  { id: "sec-8", label: "8. Hai vectơ cùng phương & Thẳng hàng", type: "theory" },
  { id: "sec-9", label: "9. Tích vô hướng & Tính chất", type: "theory" },
  { id: "vd-1", label: "Ví dụ 1: Tam giác ABC & Định lí Sin", type: "example", badge: "Điền số" },
  { id: "vd-2", label: "Ví dụ 2: Đường kính đĩa cổ tròn", type: "example", badge: "Điền số" },
  { id: "vd-3", label: "Ví dụ 3: Cắt miếng bìa tròn", type: "example", badge: "Điền số" },
  { id: "vd-4", label: "Ví dụ 4: Đo độ cao con diều", type: "example", badge: "Điền số" },
  { id: "vd-5", label: "Ví dụ 5: Chi phí lan can cong", type: "example", badge: "Điền số" },
  { id: "vd-6", label: "Ví dụ 6: Đường chéo hình bình hành", type: "example", badge: "MCQ" },
  { id: "vd-7", label: "Ví dụ 7: Tích vô hướng AM · BD", type: "example", badge: "Điền số" },
  { id: "vd-8", label: "Ví dụ 8: Ca nô vượt dòng sông chảy", type: "example", badge: "Điền số" },
  { id: "vd-9", label: "Ví dụ 9: Đo chiều cao tháp CD", type: "example", badge: "Điền số" },
  { id: "vd-10", label: "Ví dụ 10: Đoạn trung điểm MN²", type: "example", badge: "Điền số" },
  { id: "vd-11", label: "Ví dụ 11: Ba lực cân bằng OADB", type: "example", badge: "Điền số" },
  { id: "vd-12", label: "Ví dụ 12: Phân tích vectơ trọng tâm", type: "example", badge: "MCQ" },
  { id: "vd-13", label: "Ví dụ 13: Cầu dân sinh nối qua hồ", type: "example", badge: "Điền số" },
];

export default function ChuyenDe03Page() {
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
            <span className="text-blue-600 font-bold">Chuyên Đề 3</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider">
                  CHUYÊN ĐỀ 03 / 20
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> CHUẨN ĐỒ HỌA TIKZ LATEX
                </span>
                <span className="text-xs text-slate-500 font-mono font-medium">
                  ID: LEMP_CD03
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                Hệ Thức Lượng Trong Tam Giác & Vectơ
              </h1>
            </div>

            {/* Quick Stats & Action Button */}
            <div className="flex items-center gap-3 flex-wrap self-start md:self-auto shrink-0">
              <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 bg-slate-100 px-4 py-2.5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>35 phút học</span>
                </div>
                <span className="text-slate-300 font-light">|</span>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>13 ví dụ tương tác</span>
                </div>
              </div>

              <a
                href="#vd-1"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-sm transition-all cursor-pointer group active:scale-95"
              >
                <span>Luyện 13 Ví Dụ Mẫu</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout with 12-Column Grid (Wide screen 1720px) */}
      <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 sm:py-10 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Main Article Column (8 cols) */}
          <main className="lg:col-span-8 xl:col-span-8 2xl:col-span-8 bg-white rounded-3xl p-6 sm:p-10 md:p-12 border border-slate-200/90 shadow-2xs">
            <ChuyenDe03InteractiveView />
          </main>

          {/* Sticky Sidebar Column (4 cols) */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-4 2xl:col-span-4 sticky top-24 space-y-6">
            {/* Table of Contents Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-600 mb-4 flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-blue-600" /> Mục lục chuyên đề
              </h3>
              <nav className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
                {TOC_ITEMS.map((item, idx) => {
                  const isExample = item.type === "example";
                  return (
                    <a
                      key={idx}
                      href={`#${item.id}`}
                      className={`group flex items-center justify-between gap-2.5 py-2 px-3 rounded-xl transition-all ${
                        isExample
                          ? "hover:bg-blue-50 text-slate-700 hover:text-blue-700"
                          : "text-slate-800 hover:bg-slate-100 font-semibold"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md font-bold text-[11px] flex items-center justify-center shrink-0 ${
                            isExample
                              ? "bg-slate-100 text-slate-600 group-hover:bg-blue-600 group-hover:text-white"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {isExample ? idx - 8 : idx + 1}
                        </span>
                        <span className="text-xs truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </a>
                  );
                })}
              </nav>
            </div>

            {/* Quick Formula / Cheat Sheet Card */}
            <div className="bg-gradient-to-br from-blue-50/90 to-indigo-50/70 rounded-3xl p-6 border border-blue-100 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 text-blue-800 text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-blue-600" /> Mẹo thi ĐGNL HSA
              </div>
              <h4 className="font-bold text-slate-900 text-base">
                Bộ đôi vũ khí: Định lí Cosin & Sin
              </h4>
              <div className="text-xs text-slate-700 leading-relaxed space-y-1.5">
                <p>
                  <strong>Biết 2 cạnh + góc kẹp giữa:</strong> Dùng ngay Định lí Cosin tính cạnh thứ 3:
                </p>
                <div className="p-2.5 bg-white/90 rounded-xl border border-blue-200/60 text-xs text-blue-900 text-center font-mono">
                  <MathText text="$$a = \sqrt{b^2 + c^2 - 2bc\cos A}$$" />
                </div>
                <p className="pt-1">
                  <strong>Biết 1 cạnh + góc đối diện:</strong> Dùng ngay Định lí Sin tính đường kính đĩa tròn hoặc bán kính $R$:
                </p>
                <div className="p-2.5 bg-white/90 rounded-xl border border-blue-200/60 text-xs text-blue-900 text-center font-mono">
                  <MathText text="$$2R = \frac{a}{\sin A} \iff R = \frac{a}{2\sin A}$$" />
                </div>
              </div>
            </div>

            {/* Topic Progress Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 text-slate-600 text-xs font-black uppercase tracking-wider">
                <BookOpen className="w-4 h-4 text-blue-600" /> Khóa Học HSA 2026
              </div>
              <h4 className="font-bold text-slate-900 text-base">
                Chuyên đề Tư duy Định lượng
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Chuyên đề 3 hoàn thiện nền tảng Hình học phẳng & Vectơ. Tiếp theo là Chuyên đề 4 về Phương pháp tọa độ trong mặt phẳng Oxy.
              </p>
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-1">
                <span>Tiến độ phần mở đầu</span>
                <span className="text-blue-600 font-bold">3 / 20 bài</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: "15%" }} />
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}
