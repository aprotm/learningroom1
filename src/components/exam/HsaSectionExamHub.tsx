"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Calculator, 
  BookOpen, 
  Compass, 
  Globe2, 
  Clock, 
  ArrowRight, 
  Check, 
  Shuffle,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

interface HsaSectionExamHubProps {
  onFilterCategory?: (category: "quantitative" | "qualitative" | "english" | "science") => void;
  className?: string;
}

export type ScienceSubjectKey = "vat-li" | "hoa-hoc" | "sinh-hoc" | "lich-su" | "dia-li";

interface ScienceSubjectMeta {
  key: ScienceSubjectKey;
  label: string;
  iconText: string;
}

const SCIENCE_SUBJECTS: ScienceSubjectMeta[] = [
  { key: "vat-li", label: "Vật lí", iconText: "⚛️" },
  { key: "hoa-hoc", label: "Hóa học", iconText: "🧪" },
  { key: "sinh-hoc", label: "Sinh học", iconText: "🧬" },
  { key: "lich-su", label: "Lịch sử", iconText: "📜" },
  { key: "dia-li", label: "Địa lí", iconText: "🌍" },
];

export function HsaSectionExamHub({ className = "" }: HsaSectionExamHubProps) {
  const router = useRouter();
  const [loadingTitle, setLoadingTitle] = useState<string | null>(null);

  // Part 3 Track State: 'science' (B1) or 'english' (B2)
  const [part3Track, setPart3Track] = useState<"science" | "english">("science");

  // Part 3 Science Subjects State: exactly 3 subjects
  const [selectedSubjects, setSelectedSubjects] = useState<ScienceSubjectKey[]>([
    "vat-li",
    "hoa-hoc",
    "sinh-hoc",
  ]);

  const toggleSubject = (key: ScienceSubjectKey) => {
    if (selectedSubjects.includes(key)) {
      if (selectedSubjects.length <= 1) return;
      setSelectedSubjects(selectedSubjects.filter((s) => s !== key));
    } else {
      if (selectedSubjects.length >= 3) {
        // Shift first subject or replace
        setSelectedSubjects([...selectedSubjects.slice(1), key]);
      } else {
        setSelectedSubjects([...selectedSubjects, key]);
      }
    }
  };

  const applyPreset = (preset: "natural" | "social") => {
    if (preset === "natural") {
      setSelectedSubjects(["vat-li", "hoa-hoc", "sinh-hoc"]);
    } else {
      setSelectedSubjects(["sinh-hoc", "lich-su", "dia-li"]);
    }
  };

  const handleStartRandomSectionExam = async (mode: string, extraBody?: Record<string, any>, title?: string) => {
    try {
      setLoadingTitle(title || "Đang bốc câu hỏi ngẫu nhiên và tạo phòng thi...");
      const res = await fetch("/api/exams/start-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, ...extraBody }),
      });

      const data = await res.json();
      if (data.success && data.redirectTo) {
        router.push(data.redirectTo);
      } else {
        alert(data.error || "Không thể khởi tạo phòng thi.");
        setLoadingTitle(null);
      }
    } catch {
      alert("Lỗi kết nối khi khởi tạo đề thi.");
      setLoadingTitle(null);
    }
  };

  return (
    <section className={`bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 lg:p-10 space-y-8 ${className}`}>
      {loadingTitle && (
        <LoadingScreen
          title={loadingTitle}
          subtitle="Hệ thống đang cấu hình đồng hồ đếm ngược và kiểm tra gói câu hỏi..."
          mode="exam"
          fullScreen={true}
        />
      )}

      {/* Header Container */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-bold tracking-wide">
            <Shuffle className="w-3.5 h-3.5 text-blue-600" />
            <span>Sinh Đề Ngẫu Nhiên · Chuẩn Khung Khảo Thí ĐHQGHN</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Luyện Thi Từng Phần Độc Lập
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
            Mỗi lượt bấm sẽ tự động bốc ngẫu nhiên câu hỏi mới từ ngân hàng 6.000+ câu theo chuẩn cấu trúc thời gian thực của ĐHQGHN, khóa đồng hồ riêng từng phần và tính điểm độc lập thang 50.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-600 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 self-start md:self-auto shrink-0 font-medium">
          <Clock className="w-4 h-4 text-slate-500" />
          <span>Timer Lock per Section</span>
        </div>
      </div>

      {/* 3 Section Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* =================================================================== */}
        {/* CARD 1: PHẦN 1 - TƯ DUY ĐỊNH LƯỢNG                                   */}
        {/* =================================================================== */}
        <div className="group rounded-2xl bg-slate-50/60 hover:bg-white border border-slate-200/90 hover:border-blue-500/70 p-6 flex flex-col justify-between space-y-6 transition-all duration-200 hover:shadow-md">
          <div className="space-y-4">
            {/* Visual Illustrative Banner */}
            <div className="w-full aspect-[8/3] bg-slate-900 overflow-hidden rounded-xl border border-slate-200/60">
              <img
                src="/banners/banner_hsa_quantitative.png"
                alt="Tư Duy Định Lượng"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 text-[11px] font-black uppercase tracking-wide">
                Phần 1 · Bắt buộc
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-mono text-xs font-bold shadow-2xs">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                75 Phút
              </span>
            </div>

            {/* Title & Subject */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-blue-600">
                <Calculator className="w-4 h-4" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Toán Học & Xử Lý Số Liệu</span>
              </div>
              <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-700 transition-colors">
                Tư Duy Định Lượng
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                Đánh giá năng lực suy luận toán học, khảo sát hàm số, hình học không gian Oxyz, tổ hợp xác suất, thống kê và mô hình dữ liệu thực tế.
              </p>
            </div>

            {/* Minimal Spec Bar (Phương án 1) */}
            <div className="bg-white rounded-xl py-2.5 px-3.5 border border-slate-200/90 flex items-center justify-between text-xs shadow-2xs">
              <span className="font-semibold text-slate-700">50 câu hỏi</span>
              <span className="text-slate-300">·</span>
              <span className="font-bold text-blue-600">Thang điểm: 50 / 50</span>
            </div>

            {/* Dynamic Pick Tag */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/80">
              <Shuffle className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Bốc ngẫu nhiên từ kho đề HSA mới mỗi lượt thi</span>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleStartRandomSectionExam("quantitative", {}, "Đang bốc 50 câu Định Lượng ngẫu nhiên (75 phút)...")}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow-sm cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>Bắt Đầu Thi Định Lượng (75p)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* CARD 2: PHẦN 2 - TƯ DUY ĐỊNH TÍNH                                   */}
        {/* =================================================================== */}
        <div className="group rounded-2xl bg-slate-50/60 hover:bg-white border border-slate-200/90 hover:border-emerald-500/70 p-6 flex flex-col justify-between space-y-6 transition-all duration-200 hover:shadow-md">
          <div className="space-y-4">
            {/* Visual Illustrative Banner */}
            <div className="w-full aspect-[8/3] bg-slate-900 overflow-hidden rounded-xl border border-slate-200/60">
              <img
                src="/banners/banner_hsa_qualitative.png"
                alt="Tư Duy Định Tính"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-black uppercase tracking-wide">
                Phần 2 · Bắt buộc
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-mono text-xs font-bold shadow-2xs">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                60 Phút
              </span>
            </div>

            {/* Title & Subject */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-600">
                <BookOpen className="w-4 h-4" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Ngôn Ngữ – Văn Học & Đọc Hiểu</span>
              </div>
              <h3 className="text-xl font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                Tư Duy Định Tính
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                Đánh giá năng lực sử dụng tiếng Việt, nhận diện lỗi diễn đạt, phong cách hành văn và phân tích sâu 5 chùm văn bản ngữ cảnh.
              </p>
            </div>

            {/* Minimal Spec Bar (Phương án 1) */}
            <div className="bg-white rounded-xl py-2.5 px-3.5 border border-slate-200/90 flex items-center justify-between text-xs shadow-2xs">
              <span className="font-semibold text-slate-700">50 câu hỏi</span>
              <span className="text-slate-300">·</span>
              <span className="font-bold text-emerald-600">Thang điểm: 50 / 50</span>
            </div>

            {/* Dynamic Pick Tag */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100/80">
              <Shuffle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Bốc ngẫu nhiên từ kho đề HSA mới mỗi lượt thi</span>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleStartRandomSectionExam("qualitative", {}, "Đang bốc 50 câu Định Tính ngẫu nhiên (60 phút)...")}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow-sm cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>Bắt Đầu Thi Định Tính (60p)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* CARD 3: PHẦN 3 - KHOA HỌC HOẶC TIẾNG ANH (TỰ CHỌN)                 */}
        {/* =================================================================== */}
        <div className="group rounded-2xl bg-slate-50/60 hover:bg-white border border-slate-200/90 hover:border-purple-500/70 p-6 flex flex-col justify-between space-y-6 transition-all duration-200 hover:shadow-md">
          <div className="space-y-4">
            {/* Visual Illustrative Banner (Dynamic track switch) */}
            <div className="w-full aspect-[8/3] bg-slate-900 overflow-hidden rounded-xl border border-slate-200/60">
              <img
                src={part3Track === "science" ? "/banners/banner_hsa_science.png" : "/banners/banner_hsa_english.png"}
                alt={part3Track === "science" ? "Khoa Học Tự Nhiên & Xã Hội" : "Ngoại Ngữ Tiếng Anh"}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200/80 text-[11px] font-black uppercase tracking-wide">
                Phần 3 · Tự chọn
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-mono text-xs font-bold shadow-2xs">
                <Clock className="w-3.5 h-3.5 text-purple-600" />
                60 Phút
              </span>
            </div>

            {/* Title & Subject */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-purple-600">
                <Compass className="w-4 h-4" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Tuyến B1 (Khoa Học) hoặc B2 (Tiếng Anh)</span>
              </div>
              <h3 className="text-xl font-black text-slate-900 group-hover:text-purple-700 transition-colors">
                Khoa Học hoặc Tiếng Anh
              </h3>
            </div>

            {/* Clean Segmented Control Switcher */}
            <div className="grid grid-cols-2 p-1 bg-slate-200/70 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setPart3Track("science")}
                className={`py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  part3Track === "science"
                    ? "bg-white text-purple-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Khoa Học (Chọn 3 môn)</span>
              </button>
              <button
                type="button"
                onClick={() => setPart3Track("english")}
                className={`py-1.5 px-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  part3Track === "english"
                    ? "bg-white text-purple-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>Tiếng Anh (50 câu)</span>
              </button>
            </div>

            {/* Track Content: SCIENCE vs ENGLISH */}
            {part3Track === "science" ? (
              <div className="space-y-3 bg-white rounded-xl p-3.5 border border-slate-200/90 text-xs shadow-2xs">
                <div className="flex items-center justify-between text-slate-700">
                  <span className="font-semibold text-slate-900">Chọn đúng 3 môn thi:</span>
                  <span className="font-mono text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200/60">
                    {selectedSubjects.length} / 3 môn
                  </span>
                </div>

                {/* 5 Subjects Toggle Pills */}
                <div className="grid grid-cols-5 gap-1.5">
                  {SCIENCE_SUBJECTS.map((sub) => {
                    const isSelected = selectedSubjects.includes(sub.key);
                    return (
                      <button
                        key={sub.key}
                        type="button"
                        onClick={() => toggleSubject(sub.key)}
                        className={`py-1.5 px-1 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                          isSelected
                            ? "bg-purple-50 border-purple-400 text-purple-900 font-bold shadow-2xs"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <span className="text-sm">{sub.iconText}</span>
                        <span className="text-[10px] whitespace-nowrap">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1.5 pt-1 text-[11px]">
                  <span className="text-slate-400">Preset:</span>
                  <button
                    type="button"
                    onClick={() => applyPreset("natural")}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors cursor-pointer"
                  >
                    KHTN (Lý-Hóa-Sinh)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("social")}
                    className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors cursor-pointer"
                  >
                    KHXH (Sinh-Sử-Địa)
                  </button>
                </div>

                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 flex items-center justify-between">
                  <span>50 câu hỏi (3 môn đã chọn)</span>
                  <span className="font-bold text-purple-700">Thang điểm: 50 / 50</span>
                </div>
              </div>
            ) : (
              /* Minimal Spec Bar (Phương án 1) */
              <div className="bg-white rounded-xl py-2.5 px-3.5 border border-slate-200/90 flex items-center justify-between text-xs shadow-2xs">
                <span className="font-semibold text-slate-700">50 câu hỏi</span>
                <span className="text-slate-300">·</span>
                <span className="font-bold text-purple-600">Thang điểm: 50 / 50</span>
              </div>
            )}

            {/* Dynamic Pick Tag */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-purple-50/50 p-2.5 rounded-lg border border-purple-100/80">
              <Shuffle className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <span>
                {part3Track === "science"
                  ? `Bốc ngẫu nhiên 50 câu từ 3 môn đã chọn`
                  : `Bốc ngẫu nhiên từ kho đề Tiếng Anh mới mỗi lượt thi`}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            {part3Track === "science" ? (
              <button
                type="button"
                disabled={selectedSubjects.length !== 3}
                onClick={() =>
                  handleStartRandomSectionExam(
                    "science",
                    { subjects: selectedSubjects },
                    `Đang bốc 50 câu Khoa Học ngẫu nhiên (${selectedSubjects.map((s) => SCIENCE_SUBJECTS.find((m) => m.key === s)?.label).join(", ")})...`
                  )
                }
                className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 active:bg-purple-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow-sm cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>
                  {selectedSubjects.length === 3
                    ? "Bắt Đầu Thi Khoa Học (60p)"
                    : `Chọn thêm ${3 - selectedSubjects.length} môn để thi`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStartRandomSectionExam("english", {}, "Đang bốc 50 câu Tiếng Anh ngẫu nhiên (60 phút)...")}
                className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow-sm cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Bắt Đầu Thi Tiếng Anh (60p)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
