"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Play, 
  Sparkles, 
  Calculator, 
  FileText, 
  Globe2, 
  Compass, 
  Clock, 
  CheckCircle2, 
  Layers, 
  ArrowRight,
  ShieldAlert,
  Flame
} from "lucide-react";

export function StudentPracticeHub() {
  const router = useRouter();
  const [electivePart, setElectivePart] = useState<"english" | "science">("english");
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

  return (
    <div className="space-y-8 font-sans">
      {/* KHỐI CHÍNH: VÀO PHÒNG THI ĐỀ FULL CHUẨN HSA (150 CÂU - 195 PHÚT) */}
      <div className="bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 rounded-3xl p-6 sm:p-8 md:p-10 text-white shadow-xl relative overflow-hidden">
        {/* Glow background */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold text-sky-200">
            <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            Mô Phỏng Phòng Thi Thực Tế 100% (Đề Sinh Ngẫu Nhiên)
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight">
            Thi Thử ĐGNL Chuẩn Cấu Trúc HSA
          </h2>

          <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
            Hệ thống tự động bốc đề ngẫu nhiên từ Ngân hàng câu hỏi tập trung. Trải nghiệm trọn vẹn 3 phần thi liên tục với đồng hồ đếm ngược từng phần, bảng phiếu trả lời OMR và lời giải chi tiết.
          </p>

          {/* Cấu trúc 3 phần thi */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3.5">
              <span className="text-[11px] font-bold text-sky-300 uppercase tracking-wider block">Phần 1: Bắt buộc</span>
              <span className="text-sm font-black block mt-0.5">Tư duy Định lượng (Toán)</span>
              <span className="text-xs text-slate-300 mt-1 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-sky-300" /> 50 câu / 75 phút
              </span>
            </div>

            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3.5">
              <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block">Phần 2: Bắt buộc</span>
              <span className="text-sm font-black block mt-0.5">Tư duy Định tính (Văn)</span>
              <span className="text-xs text-slate-300 mt-1 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-emerald-300" /> 50 câu / 60 phút
              </span>
            </div>

            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-3.5 ring-1 ring-amber-300/40">
              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block">Phần 3: TỰ CHỌN (1 trong 2)</span>
              <div className="mt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setElectivePart("english")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    electivePart === "english"
                      ? "bg-amber-400 text-slate-950 shadow-xs"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  Tiếng Anh
                </button>
                <button
                  type="button"
                  onClick={() => setElectivePart("science")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    electivePart === "science"
                      ? "bg-amber-400 text-slate-950 shadow-xs"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  Khoa học
                </button>
              </div>
              <span className="text-xs text-slate-300 mt-1.5 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-amber-300" /> 50 câu / 60 phút
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam(electivePart === "english" ? "full-english" : "full-science")}
              className="px-8 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-base font-black shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
            >
              {loadingMode?.startsWith("full") ? (
                <>
                  <span className="animate-spin text-lg">⏳</span> Đang bốc đề ngẫu nhiên...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-slate-950" />
                  VÀO THI FULL ĐỀ CHUẨN HSA (150 CÂU - 195 PHÚT)
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <span className="text-xs text-slate-300 font-medium text-center sm:text-left">
              Đang chọn: <strong>{electivePart === "english" ? "Phần 3: Tiếng Anh" : "Phần 3: Khoa học (KHTN & KHXH)"}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* KHỐI 2: LUYỆN TẬP TỪNG PHẦN ĐỘC LẬP (50 CÂU/PHẦN) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" /> Luyện Tập Theo Từng Phần Độc Lập
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Dành cho học sinh muốn tập trung ôn luyện một kỹ năng cụ thể trong thời gian rảnh.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Định lượng (Toán) */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Calculator className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Phần 1: Tư Duy Định Lượng</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Toán học, xử lý số liệu, tư duy logic và giải quyết vấn đề.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-2 pt-1">
                <Clock className="w-3.5 h-3.5 text-blue-500" /> 50 câu / 75 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("quantitative")}
              className="w-full py-2.5 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "quantitative" ? "Đang tạo đề..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 2: Định tính (Văn) */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Phần 2: Tư Duy Định Tính</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ngữ văn, ngôn ngữ, đọc hiểu văn bản và diễn đạt lập luận.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-2 pt-1">
                <Clock className="w-3.5 h-3.5 text-emerald-500" /> 50 câu / 60 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("qualitative")}
              className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "qualitative" ? "Đang tạo đề..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 3: Tiếng Anh */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Globe2 className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Phần 3: Tiếng Anh</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đọc hiểu tiếng Anh, ngữ pháp, từ vựng và hoàn thành câu.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-2 pt-1">
                <Clock className="w-3.5 h-3.5 text-purple-500" /> 50 câu / 60 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("english")}
              className="w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "english" ? "Đang tạo đề..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 4: Khoa học */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-amber-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Compass className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900">Phần 3: Khoa Học (KHTN/XH)</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Vật lý, Hóa học, Sinh học, Lịch sử và Địa lý.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-2 pt-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" /> 50 câu / 60 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("science")}
              className="w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "science" ? "Đang tạo đề..." : "Luyện tập ngay →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
