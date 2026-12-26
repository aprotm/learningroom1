"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Atom,
  FlaskConical,
  Dna,
  ScrollText,
  Globe2,
  Clock,
  ArrowRight,
  Compass,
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
  icon: React.ComponentType<{ className?: string }>;
}

const SCIENCE_SUBJECTS: ScienceSubjectMeta[] = [
  { key: "vat-li", label: "Vật lí", icon: Atom },
  { key: "hoa-hoc", label: "Hóa học", icon: FlaskConical },
  { key: "sinh-hoc", label: "Sinh học", icon: Dna },
  { key: "lich-su", label: "Lịch sử", icon: ScrollText },
  { key: "dia-li", label: "Địa lí", icon: Globe2 },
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

  const handleStartRandomSectionExam = async (mode: string, extraBody?: Record<string, unknown>, title?: string) => {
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
    <section className={`bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 ${className}`}>
      {loadingTitle && (
        <LoadingScreen
          title={loadingTitle}
          subtitle="Hệ thống đang cấu hình đồng hồ đếm ngược và kiểm tra gói câu hỏi..."
          mode="exam"
          fullScreen={true}
        />
      )}

      {/* Header Container */}
      <div className="border-b border-slate-200/80 pb-5 space-y-1.5">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Luyện Thi Từng Phần Độc Lập
        </h2>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Mỗi lượt bấm tự động bốc ngẫu nhiên 50 câu mới theo cấu trúc chuẩn ĐHQGHN, khóa đồng hồ riêng từng phần và tính điểm thang 50.
        </p>
      </div>

      {/* 3 Section Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">

        {/* =================================================================== */}
        {/* CARD 1: PHẦN 1 - TƯ DUY ĐỊNH LƯỢNG                                   */}
        {/* =================================================================== */}
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-slate-300 p-5 flex flex-col justify-between space-y-5 transition-colors">
          <div className="space-y-4">
            <div className="w-full aspect-[8/3] bg-slate-100 overflow-hidden rounded-lg border border-slate-200">
              <img
                src="/banners/banner_hsa_quantitative.png"
                alt="Tư Duy Định Lượng"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-semibold">
                Phần 1 · Bắt buộc
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium tabular-nums">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                75 phút
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Tư Duy Định Lượng
              </h3>
              <p className="text-xs font-medium text-slate-600">
                Toán học &amp; Xử lí số liệu · 50 câu · Thang điểm 50
              </p>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                Suy luận toán học, khảo sát hàm số, hình học không gian Oxyz, tổ hợp xác suất, thống kê và xử lí số liệu thực tế.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleStartRandomSectionExam("quantitative", {}, "Đang bốc 50 câu Định Lượng ngẫu nhiên (75 phút)...")}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Bắt đầu thi (75 phút)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* CARD 2: PHẦN 2 - TƯ DUY ĐỊNH TÍNH                                   */}
        {/* =================================================================== */}
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-slate-300 p-5 flex flex-col justify-between space-y-5 transition-colors">
          <div className="space-y-4">
            <div className="w-full aspect-[8/3] bg-slate-100 overflow-hidden rounded-lg border border-slate-200">
              <img
                src="/banners/banner_hsa_qualitative.png"
                alt="Tư Duy Định Tính"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-semibold">
                Phần 2 · Bắt buộc
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium tabular-nums">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                60 phút
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Tư Duy Định Tính
              </h3>
              <p className="text-xs font-medium text-slate-600">
                Ngôn ngữ – Văn học · 50 câu · Thang điểm 50
              </p>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                Từ vựng, ngữ pháp tiếng Việt, lỗi diễn đạt, phong cách hành văn và phân tích sâu 5 chùm văn bản đọc hiểu.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleStartRandomSectionExam("qualitative", {}, "Đang bốc 50 câu Định Tính ngẫu nhiên (60 phút)...")}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Bắt đầu thi (60 phút)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* CARD 3: PHẦN 3 - KHOA HỌC HOẶC TIẾNG ANH (TỰ CHỌN)                 */}
        {/* =================================================================== */}
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-slate-300 p-5 flex flex-col justify-between space-y-5 transition-colors">
          <div className="space-y-4">
            <div className="w-full aspect-[8/3] bg-slate-100 overflow-hidden rounded-lg border border-slate-200">
              <img
                src={part3Track === "science" ? "/banners/banner_hsa_science.png" : "/banners/banner_hsa_english.png"}
                alt={part3Track === "science" ? "Khoa Học Tự Nhiên & Xã Hội" : "Ngoại Ngữ Tiếng Anh"}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-semibold">
                Phần 3 · Tự chọn
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium tabular-nums">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                60 phút
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Khoa Học hoặc Tiếng Anh
              </h3>
              <p className="text-xs font-medium text-slate-600">
                50 câu · Thang điểm 50
              </p>
            </div>

            {/* Clean Segmented Control Switcher */}
            <div className="grid grid-cols-2 p-1 bg-slate-200/70 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPart3Track("science")}
                className={`min-h-[36px] py-1.5 px-2.5 rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  part3Track === "science"
                    ? "bg-white text-slate-900 border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Khoa học (3 môn)</span>
              </button>
              <button
                type="button"
                onClick={() => setPart3Track("english")}
                className={`min-h-[36px] py-1.5 px-2.5 rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  part3Track === "english"
                    ? "bg-white text-slate-900 border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>Tiếng Anh</span>
              </button>
            </div>

            {part3Track === "science" ? (
              <div className="space-y-3 bg-white rounded-lg p-3.5 border border-slate-200 text-xs">
                <div className="flex items-center justify-between text-slate-700">
                  <span className="font-semibold text-slate-900">Chọn 3 môn thi:</span>
                  <span className="tabular-nums font-semibold text-slate-700">
                    {selectedSubjects.length}/3 môn
                  </span>
                </div>

                {/* 5 Subjects Toggle Pills */}
                <div className="grid grid-cols-5 gap-1.5">
                  {SCIENCE_SUBJECTS.map((sub) => {
                    const isSelected = selectedSubjects.includes(sub.key);
                    const Icon = sub.icon;
                    return (
                      <button
                        key={sub.key}
                        type="button"
                        onClick={() => toggleSubject(sub.key)}
                        className={`min-h-[48px] py-1.5 px-1 rounded-lg border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          isSelected
                            ? "bg-[#EFF6FF] border-[#2563EB] text-[#1E40AF] font-semibold"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] whitespace-nowrap">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                  <span className="text-slate-600">Tổ hợp nhanh:</span>
                  <button
                    type="button"
                    onClick={() => applyPreset("natural")}
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors cursor-pointer"
                  >
                    Lý - Hóa - Sinh
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("social")}
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors cursor-pointer"
                  >
                    Sinh - Sử - Địa
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                Đánh giá từ vựng, ngữ pháp, giao tiếp, 3 bài đọc hiểu học thuật (15 câu) và suy luận tình huống thực tế.
              </p>
            )}
          </div>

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
                className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>
                  {selectedSubjects.length === 3
                    ? "Bắt đầu thi (60 phút)"
                    : `Chọn thêm ${3 - selectedSubjects.length} môn`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStartRandomSectionExam("english", {}, "Đang bốc 50 câu Tiếng Anh ngẫu nhiên (60 phút)...")}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Bắt đầu thi (60 phút)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
