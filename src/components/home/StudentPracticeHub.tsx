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
  CheckCircle2
} from "lucide-react";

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

  return (
    <div className="space-y-8 font-sans">
      {/* 1. KHỐI GIỚI THIỆU & VÀO THI ĐỀ FULL CHUẨN HSA (150 CÂU - 195 PHÚT) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Kỳ thi Đánh giá năng lực ĐHQG Hà Nội (HSA)
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            Luyện Thi ĐGNL ĐHQGHN Chuẩn Hóa
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mt-2 max-w-2xl font-normal">
            Hệ thống mô phỏng bài thi thực tế với 3 phần thi liên tục, đồng hồ đếm ngược từng phần và phiếu trả lời OMR trực quan, giúp thí sinh làm quen với áp lực thời gian và tối ưu điểm số.
          </p>
        </div>

        {/* Cấu trúc 3 phần thi thực tế & Chọn tổ hợp phần 3 */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-black text-blue-600 uppercase tracking-wider block">Phần 1: Bắt buộc</span>
              <span className="text-sm font-bold text-slate-900 block">Tư duy Định lượng (Toán học)</span>
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5" /> 50 câu / 75 phút
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-black text-emerald-600 uppercase tracking-wider block">Phần 2: Bắt buộc</span>
              <span className="text-sm font-bold text-slate-900 block">Tư duy Định tính (Ngữ văn)</span>
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5" /> 50 câu / 60 phút
              </span>
            </div>
          </div>

          {/* Khối chọn Phần 3 với 3 tổ hợp cố định & UX Note */}
          <div className="bg-purple-50/60 border-2 border-purple-200 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-xs font-black text-purple-950 uppercase tracking-wider">
                Phần 3 (Tự chọn): Chọn 1 trong 3 tổ hợp môn (50 câu / 60 phút)
              </span>
            </div>

            <p className="text-xs text-purple-900/80 italic font-medium leading-relaxed">
              (*) Lưu ý: Do giới hạn dữ liệu kho đề thi hiện tại, hệ thống hỗ trợ 3 tổ hợp môn cố định dưới đây cho Phần 3. Các tổ hợp tự do khác sẽ được cập nhật sau.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedGroup("group-1")}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-1 ${
                  selectedGroup === "group-1"
                    ? "border-purple-600 bg-white ring-2 ring-purple-200 shadow-2xs"
                    : "border-purple-100 bg-white/70 hover:bg-white text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-purple-900">Nhóm 1</span>
                  {selectedGroup === "group-1" && <CheckCircle2 className="w-4 h-4 text-purple-600" />}
                </div>
                <strong className="text-xs text-slate-900 font-extrabold block">Tiếng Anh</strong>
                <span className="text-[11px] text-slate-500">50 câu / 60 phút</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGroup("group-2")}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-1 ${
                  selectedGroup === "group-2"
                    ? "border-purple-600 bg-white ring-2 ring-purple-200 shadow-2xs"
                    : "border-purple-100 bg-white/70 hover:bg-white text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-purple-900">Nhóm 2</span>
                  {selectedGroup === "group-2" && <CheckCircle2 className="w-4 h-4 text-purple-600" />}
                </div>
                <strong className="text-xs text-slate-900 font-extrabold block">Vật lý, Hóa học, Sinh học</strong>
                <span className="text-[11px] text-slate-500">50 câu / 60 phút</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGroup("group-3")}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-1 ${
                  selectedGroup === "group-3"
                    ? "border-purple-600 bg-white ring-2 ring-purple-200 shadow-2xs"
                    : "border-purple-100 bg-white/70 hover:bg-white text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-purple-900">Nhóm 3</span>
                  {selectedGroup === "group-3" && <CheckCircle2 className="w-4 h-4 text-purple-600" />}
                </div>
                <strong className="text-xs text-slate-900 font-extrabold block">Sinh học, Lịch sử, Địa lí</strong>
                <span className="text-[11px] text-slate-500">50 câu / 60 phút</span>
              </button>
            </div>
          </div>
        </div>

        {/* Nút hành động chính */}
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
          <button
            type="button"
            disabled={Boolean(loadingMode)}
            onClick={() => handleStartExam(getFullModeName())}
            className="px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-black shadow-xs hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loadingMode?.startsWith("full") ? (
              <>
                <span className="animate-spin text-base">⏳</span> Đang tạo đề thi...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                Vào Làm Đề Full 150 Câu (195 Phút)
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <span className="text-xs text-slate-500 font-medium">
            (Đề sinh ngẫu nhiên từ ngân hàng 758 câu, tự động phân chia 3 phần thi liên tục)
          </span>
        </div>
      </div>

      {/* 2. LUYỆN TẬP NHANH THEO TỪNG KỸ NĂNG (50 CÂU) */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" /> Luyện Tập Từng Phần Độc Lập
          </h3>
          <span className="text-xs text-slate-500 font-medium">50 câu ngẫu nhiên / lần luyện</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Toán */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs hover:border-blue-400 hover:shadow-xs transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Calculator className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm text-slate-900">Phần 1: Tư Duy Định Lượng</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Toán học, xử lý số liệu & tư duy logic.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-blue-500" /> 50 câu / 75 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("quantitative")}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "quantitative" ? "Đang tạo..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 2: Văn */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs hover:border-emerald-400 hover:shadow-xs transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <FileText className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm text-slate-900">Phần 2: Tư Duy Định Tính</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ngữ văn, đọc hiểu bài đọc & lập luận.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-emerald-500" /> 50 câu / 60 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("qualitative")}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "qualitative" ? "Đang tạo..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 3: Tiếng Anh */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs hover:border-purple-400 hover:shadow-xs transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Globe2 className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm text-slate-900">Phần 3: Tiếng Anh</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đọc hiểu tiếng Anh, ngữ pháp & từ vựng.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-purple-500" /> 50 câu / 60 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("english")}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-purple-600 hover:text-white text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "english" ? "Đang tạo..." : "Luyện tập ngay →"}
            </button>
          </div>

          {/* Card 4: Khoa học */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs hover:border-amber-400 hover:shadow-xs transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Compass className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm text-slate-900">Phần 3: Khoa Học (KHTN/XH)</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Vật lý, Hóa học, Sinh học, Sử & Địa.
              </p>
              <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" /> 50 câu / 60 phút
              </div>
            </div>

            <button
              type="button"
              disabled={Boolean(loadingMode)}
              onClick={() => handleStartExam("science")}
              className="w-full py-2 rounded-xl bg-slate-100 hover:bg-amber-600 hover:text-white text-slate-800 text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {loadingMode === "science" ? "Đang tạo..." : "Luyện tập ngay →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
