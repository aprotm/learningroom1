"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Play, 
  Calculator, 
  FileText, 
  Globe2, 
  Compass, 
  Clock, 
  Layers, 
  ArrowRight,
  Sparkles,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Zap,
  Check,
  ShieldCheck,
  BarChart3,
  Award,
  HelpCircle
} from "lucide-react";
import Link from "next/link";

export function StudentPracticeHub() {
  const router = useRouter();
  const [selectedGroup, setSelectedGroup] = useState<"group-1" | "group-2" | "group-3">("group-1");
  const [loadingMode, setLoadingMode] = useState<string | null>(null);

  const handleStartExam = async (mode: string) => {
    try {
      setLoadingMode(mode);
      const res = await fetch("/api/exams/start-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });

      const data = await res.json();
      if (data.success && data.redirectTo) {
        router.push(data.redirectTo);
      } else {
        alert(data.error || "Không thể khởi tạo phòng thi.");
        setLoadingMode(null);
      }
    } catch {
      alert("Lỗi kết nối khi khởi tạo đề thi.");
      setLoadingMode(null);
    }
  };

  const getFullModeName = () => {
    if (selectedGroup === "group-1") return "full-group-1";
    if (selectedGroup === "group-2") return "full-group-2";
    return "full-group-3";
  };

  const getSelectedGroupName = () => {
    if (selectedGroup === "group-1") return "Tổ hợp 1: Tiếng Anh";
    if (selectedGroup === "group-2") return "Tổ hợp 2: Lý - Hóa - Sinh";
    return "Tổ hợp 3: Sinh - Sử - Địa";
  };

  return (
    <div className="space-y-12 font-sans">
      
      {/* 1. KHỐI GIỚI THIỆU & VÀO THI ĐỀ FULL CHUẨN HSA (150 CÂU - 195 PHÚT) */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden space-y-8">
        
        {/* Subtle Decorative Gradient */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-100/40 via-indigo-100/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Header Title & Badges */}
        <div className="space-y-3 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Cấu trúc Chuẩn Hóa 2025–2026</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Chấm Điểm Thang 150</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200/70 text-purple-700 text-xs font-bold">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              <span>195 Phút / 3 Phần Thi</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            Luyện Thi ĐGNL ĐHQGHN Chuẩn Cấu Trúc
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl font-normal">
            Hệ thống mô phỏng kỳ thi Đánh giá Năng lực Đại học Quốc gia Hà Nội (HSA) với ngân hàng câu hỏi bám sát định dạng thi mới nhất, bộ đếm giờ từng phần độc lập và giải thích chi tiết.
          </p>
        </div>

        {/* Cấu trúc 3 phần thi thực tế & Chọn tổ hợp phần 3 */}
        <div className="space-y-5 relative z-10">
          
          {/* Hàng 2 Phần Bắt Buộc */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phần 1 */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-2 hover:border-blue-300 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200/50">
                  Phần 1 · Bắt buộc
                </span>
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600" /> 75 phút
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Tư Duy Định Lượng (Toán Học)
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                50 câu gồm 35 câu trắc nghiệm 4 lựa chọn và 15 câu điền đáp số chính xác.
              </p>
            </div>

            {/* Phần 2 */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-2 hover:border-emerald-300 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/50">
                  Phần 2 · Bắt buộc
                </span>
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" /> 60 phút
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Tư Duy Định Tính (Ngữ Văn)
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                50 câu trắc nghiệm đọc hiểu văn bản, ngôn ngữ học và lập luận logic văn học.
              </p>
            </div>
          </div>

          {/* Khối chọn Phần 3 với 3 tổ hợp cố định */}
          <div className="bg-gradient-to-b from-purple-50/50 to-slate-50 border-2 border-purple-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs sm:text-sm font-black text-purple-900 uppercase tracking-wider block">
                  Phần 3 (Tự chọn): Chọn 1 trong 3 Tổ Hợp Môn
                </span>
                <span className="text-xs text-purple-800/80 font-medium block mt-0.5">
                  50 câu / 60 phút · Thí sinh chọn tổ hợp phù hợp với thế mạnh xét tuyển đại học
                </span>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-purple-100 text-purple-800 shrink-0 self-start sm:self-auto">
                Đang chọn: {selectedGroup === "group-1" ? "Tổ hợp 1" : selectedGroup === "group-2" ? "Tổ hợp 2" : "Tổ hợp 3"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* Tổ hợp 1 */}
              <button
                type="button"
                onClick={() => setSelectedGroup("group-1")}
                className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                  selectedGroup === "group-1"
                    ? "border-purple-600 bg-white shadow-sm ring-4 ring-purple-100"
                    : "border-slate-200/80 bg-white/80 hover:bg-white text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                    selectedGroup === "group-1" ? "bg-purple-100 text-purple-800" : "bg-slate-100 text-slate-600"
                  }`}>
                    Tổ hợp 1
                  </span>
                  {selectedGroup === "group-1" ? (
                    <CheckCircle2 className="w-5 h-5 text-purple-600" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-slate-300" />
                  )}
                </div>
                <div>
                  <strong className="text-base text-slate-900 font-extrabold block">Tiếng Anh</strong>
                  <span className="text-xs text-slate-500 font-medium">50 câu trắc nghiệm ngôn ngữ</span>
                </div>
                <div className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200/40 w-fit">
                  Khối D01, A01, Ngôn ngữ
                </div>
              </button>

              {/* Tổ hợp 2 */}
              <button
                type="button"
                onClick={() => setSelectedGroup("group-2")}
                className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                  selectedGroup === "group-2"
                    ? "border-purple-600 bg-white shadow-sm ring-4 ring-purple-100"
                    : "border-slate-200/80 bg-white/80 hover:bg-white text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                    selectedGroup === "group-2" ? "bg-purple-100 text-purple-800" : "bg-slate-100 text-slate-600"
                  }`}>
                    Tổ hợp 2
                  </span>
                  {selectedGroup === "group-2" ? (
                    <CheckCircle2 className="w-5 h-5 text-purple-600" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-slate-300" />
                  )}
                </div>
                <div>
                  <strong className="text-base text-slate-900 font-extrabold block">Vật lý, Hóa học, Sinh học</strong>
                  <span className="text-xs text-slate-500 font-medium">Khoa học Tự nhiên (KHTN)</span>
                </div>
                <div className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200/40 w-fit">
                  Khối A00, B00, Kỹ thuật, Y Dược
                </div>
              </button>

              {/* Tổ hợp 3 */}
              <button
                type="button"
                onClick={() => setSelectedGroup("group-3")}
                className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                  selectedGroup === "group-3"
                    ? "border-purple-600 bg-white shadow-sm ring-4 ring-purple-100"
                    : "border-slate-200/80 bg-white/80 hover:bg-white text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                    selectedGroup === "group-3" ? "bg-purple-100 text-purple-800" : "bg-slate-100 text-slate-600"
                  }`}>
                    Tổ hợp 3
                  </span>
                  {selectedGroup === "group-3" ? (
                    <CheckCircle2 className="w-5 h-5 text-purple-600" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-slate-300" />
                  )}
                </div>
                <div>
                  <strong className="text-base text-slate-900 font-extrabold block">Sinh học, Lịch sử, Địa lí</strong>
                  <span className="text-xs text-slate-500 font-medium">Khoa học Xã hội & Đời sống</span>
                </div>
                <div className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200/40 w-fit">
                  Khối C00, D, KHXH & Nhân văn
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 relative z-10">
          <button
            type="button"
            disabled={Boolean(loadingMode)}
            onClick={() => handleStartExam(getFullModeName())}
            className="flex-1 sm:flex-initial px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-base sm:text-lg font-black shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
          >
            {loadingMode?.startsWith("full") ? (
              <>
                <span className="animate-spin text-lg">⏳</span>
                <span>Đang thiết lập phòng thi...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-white shrink-0" />
                <span>Vào Làm Đề Full ({getSelectedGroupName()})</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </>
            )}
          </button>

          <Link
            href="/exams"
            className="px-6 py-4 rounded-2xl border border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Xem Kho Đề Có Sẵn &rarr;</span>
          </Link>
        </div>
      </section>

      {/* 2. LUYỆN TẬP NHANH THEO TỪNG PHÂN MÔN ĐỘC LẬP (50 CÂU) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <Zap className="w-6 h-6 text-amber-500" />
              Luyện Tập Nhanh Từng Phân Môn Độc Lập
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Rèn luyện phản xạ theo từng kỹ năng mục tiêu với đề 50 câu chọn lọc ngẫu nhiên từ ngân hàng câu hỏi.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 self-start sm:self-auto bg-slate-100 px-3 py-1 rounded-full">
            50 câu ngẫu nhiên / lượt
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1: Toán */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold shadow-xs transition-transform group-hover:scale-105">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200/40">
                  Phần 1
                </span>
                <h3 className="font-black text-base text-slate-900 group-hover:text-blue-600 transition-colors mt-1">
                  Tư Duy Định Lượng
                </h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Toán học, hàm số, hình không gian, xác suất và xử lý số liệu bảng biểu.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                <span>50 câu / 75 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("quantitative")}
              className="w-full py-3 rounded-xl bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-800 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "quantitative" ? "Đang khởi tạo..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 2: Văn */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center font-bold shadow-xs transition-transform group-hover:scale-105">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/40">
                  Phần 2
                </span>
                <h3 className="font-black text-base text-slate-900 group-hover:text-emerald-600 transition-colors mt-1">
                  Tư Duy Định Tính
                </h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ngữ văn, phong cách ngôn ngữ, tư duy đọc hiểu và suy luận logic ngữ cảnh.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                <span>50 câu / 60 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("qualitative")}
              className="w-full py-3 rounded-xl bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white text-slate-800 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "qualitative" ? "Đang khởi tạo..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 3: Tiếng Anh */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs hover:border-purple-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center font-bold shadow-xs transition-transform group-hover:scale-105">
                <Globe2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200/40">
                  Phần 3 (Tự chọn)
                </span>
                <h3 className="font-black text-base text-slate-900 group-hover:text-purple-600 transition-colors mt-1">
                  Môn Tiếng Anh
                </h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ngữ pháp, từ vựng học thuật, đọc hiểu đoạn văn và giao tiếp ngữ nghĩa.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-purple-500" />
                <span>50 câu / 60 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("english")}
              className="w-full py-3 rounded-xl bg-slate-100 group-hover:bg-purple-600 group-hover:text-white text-slate-800 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "english" ? "Đang khởi tạo..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 4: Khoa học */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center font-bold shadow-xs transition-transform group-hover:scale-105">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/40">
                  Phần 3 (Tự chọn)
                </span>
                <h3 className="font-black text-base text-slate-900 group-hover:text-amber-600 transition-colors mt-1">
                  Môn Khoa Học
                </h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tổ hợp các câu hỏi KHTN (Lý, Hóa, Sinh) và KHXH (Sử, Địa) phân hóa cao.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>50 câu / 60 phút</span>
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("science")}
              className="w-full py-3 rounded-xl bg-slate-100 group-hover:bg-amber-600 group-hover:text-white text-slate-800 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "science" ? "Đang khởi tạo..." : "Luyện tập ngay →"}
            </button>
          </div>
        </div>
      </section>

      {/* 3. TRUST & SYSTEM FEATURES BAR */}
      <section className="bg-slate-100/70 border border-slate-200/80 rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-700">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">Chấm Điểm & Phân Tích Năng Lực</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Hệ thống tự động chấm điểm thang 150, vẽ biểu đồ Radar năng lực 8 môn và thống kê điểm mạnh, điểm yếu.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">Mô Phỏng Phòng Thi CBT Thật</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Đồng hồ đếm ngược từng phần, khóa phần thi khi hết giờ và cơ chế tự động lưu bài làm chống mất dữ liệu.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">Sổ Tay Lỗi Sai Tự Động</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Mỗi câu làm sai tự động lưu vào Sổ tay lỗi sai cá nhân kèm lời giải thích KaTeX chi tiết để ôn tập lại.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

