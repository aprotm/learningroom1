"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ExamSummary } from "@/types/exam";
import { UserSession } from "@/types/user";
import { MathText } from "@/components/ui/MathText";
import { HERO_QUESTIONS, HeroQuestionItem } from "@/components/home/LatexEditorialHero";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  FileText,
  Search,
  Sparkles,
  HelpCircle,
  Layers,
  ChevronRight,
  AlertTriangle
} from "lucide-react";

interface CleanTechHomePageProps {
  initialExams: ExamSummary[];
  session?: UserSession | null;
}

export function CleanTechHomePage({ initialExams = [], session = null }: CleanTechHomePageProps) {
  // Sample Question State
  const [activeTab, setActiveTab] = useState<number>(0);
  const [fillValue, setFillValue] = useState<string>("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSurrendered, setIsSurrendered] = useState<boolean>(false);

  // Exam Catalog State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "quantitative" | "qualitative" | "english" | "science" | "full">("all");
  const [visibleCount, setVisibleCount] = useState<number>(12);

  const currentQ: HeroQuestionItem = HERO_QUESTIONS[activeTab] || HERO_QUESTIONS[0];

  const handleTabChange = (idx: number) => {
    setActiveTab(idx);
    setFillValue("");
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsSurrendered(false);
  };

  const handleFillSubmit = () => {
    if (!fillValue.trim()) return;
    setIsSubmitted(true);
    setIsSurrendered(false);
  };

  const handleOptionSelect = (optId: string) => {
    if (isSubmitted) return;
    setSelectedOption(optId);
    setIsSubmitted(true);
    setIsSurrendered(false);
  };

  const handleSurrender = () => {
    setIsSurrendered(true);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setFillValue("");
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsSurrendered(false);
  };

  const isCorrect = currentQ.type === "fill-in"
    ? fillValue.trim() === currentQ.correctAnswer
    : selectedOption === currentQ.correctAnswer;

  // Filter exams dynamically
  const { filteredExams, counts } = useMemo(() => {
    let quant = 0;
    let qual = 0;
    let eng = 0;
    let sci = 0;
    let full = 0;

    initialExams.forEach((e) => {
      const isQuant = e.category === "quantitative" || e.title.toLowerCase().includes("định lượng");
      const isQual = e.category === "qualitative" || e.title.toLowerCase().includes("định tính");
      const isEng = e.category === "english" || e.title.toLowerCase().includes("tiếng anh");
      const isSci = e.category === "science" || e.title.toLowerCase().includes("khoa học");
      const isFull = e.category === "full" || (e.durationMinutes > 60 && !isQuant && !isQual && !isEng && !isSci);

      if (isQuant) quant++;
      if (isQual) qual++;
      if (isEng) eng++;
      if (isSci) sci++;
      if (isFull) full++;
    });

    const filtered = initialExams.filter((exam) => {
      const matchesSearch =
        exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (exam.description && exam.description.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (activeFilter === "all") return true;
      if (activeFilter === "quantitative") {
        return exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
      }
      if (activeFilter === "qualitative") {
        return exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
      }
      if (activeFilter === "english") {
        return exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
      }
      if (activeFilter === "science") {
        return exam.category === "science" || exam.title.toLowerCase().includes("khoa học");
      }
      if (activeFilter === "full") {
        return exam.category === "full" || exam.durationMinutes > 60;
      }
      return true;
    });

    return {
      filteredExams: filtered,
      counts: {
        all: initialExams.length,
        quantitative: quant,
        qualitative: qual,
        english: eng,
        science: sci,
        full,
      },
    };
  }, [initialExams, searchQuery, activeFilter]);

  const displayedExams = filteredExams.slice(0, visibleCount);

  return (
    <div className="w-full bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. HERO SECTION: Clean Tech Studio Architecture */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 sm:pb-16 space-y-8">
          
          {/* Header Title & Value Proposition */}
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              <span>Khảo thí Đánh giá Năng lực ĐHQGHN (HSA)</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight leading-tight">
              Luyện thi HSA thực chiến theo chuẩn ma trận ĐHQGHN
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
              Hệ thống đề thi 150 câu mô phỏng đúng cấu trúc 3 phần thi độc lập. Mỗi câu hỏi đi kèm cơ chế nhận diện dấu hiệu, các bước biến đổi tách bạch và phân tích chi tiết bẫy sai lầm.
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#exam-catalog"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Vào kho đề thi ({initialExams.length} đề)</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="#sample-question"
              className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span>Làm thử câu mẫu có giải bẫy</span>
            </a>
          </div>

          {/* 3 Core Educational Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1.5">
              <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm">
                <FileText className="w-4 h-4" />
                <span>3 Phần thi độc lập</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Định lượng (75 phút) · Định tính (60 phút) · Tự chọn Khoa học hoặc Tiếng Anh (60 phút).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1.5">
              <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Cảnh báo bẫy sai lầm</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Chỉ rõ sai số hay gặp ở câu vận dụng cao, dấu hiệu tư duy giúp tiết kiệm thời gian làm bài.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1.5">
              <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm">
                <Clock className="w-4 h-4" />
                <span>Khảo thí chuẩn thời gian</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Đồng hồ đếm ngược từng phần, tự động khóa khi hết giờ và trả điểm chi tiết theo thang 150.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 2. SAMPLE QUESTION WORKBENCH: Clean Studio Interactive Experience */}
      <section id="sample-question" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                Trải Nghiệm Khảo Thí Tương Tác
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Câu hỏi mẫu kèm phân tích sư phạm
              </h2>
            </div>
            
            {/* Subject Tabs */}
            <div className="inline-flex p-1 bg-slate-200/70 rounded-xl text-xs font-medium self-start sm:self-auto overflow-x-auto max-w-full">
              {[
                { label: "Toán 3D (TikZ)", idx: 0 },
                { label: "Đồ thị hàm số", idx: 1 },
                { label: "Ngữ văn", idx: 2 },
                { label: "Vật lí", idx: 3 },
                { label: "Tiếng Anh", idx: 4 },
              ].map((tab) => (
                <button
                  key={tab.idx}
                  type="button"
                  onClick={() => handleTabChange(tab.idx)}
                  className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.idx
                      ? "bg-white text-slate-900 font-bold shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Question Card */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            
            {/* Question Meta Bar */}
            <div className="bg-slate-50/80 border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200/80">
                  {currentQ.badge}
                </span>
                <span className="text-slate-500 font-medium">
                  {currentQ.indexInfo}
                </span>
              </div>
              <span className="text-slate-500 text-[11px]">
                {currentQ.type === "fill-in" ? "Nhập số nguyên / thập phân" : "Chọn 1 trong 4 phương án"}
              </span>
            </div>

            {/* Question Content & Interactive Area */}
            <div className="p-6 sm:p-8 space-y-6">
              
              {/* Question Stem */}
              <div className="text-base text-slate-900 font-normal leading-relaxed">
                <MathText text={currentQ.stem} />
              </div>

              {/* TikZ Geometry or Diagram Image (if applicable) */}
              {currentQ.hasImage && currentQ.imageSrc && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentQ.imageSrc}
                    alt="Hình vẽ đề thi HSA"
                    className="max-h-64 w-auto object-contain bg-white p-2 rounded-lg border border-slate-200 shadow-xs"
                  />
                  {currentQ.imageCaption && (
                    <div className="text-xs text-slate-500 mt-2 text-center">
                      <MathText text={currentQ.imageCaption} />
                    </div>
                  )}
                </div>
              )}

              {/* Response Area */}
              <div className="pt-2">
                {currentQ.type === "fill-in" ? (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-slate-700">
                      <MathText text="Nhập đáp số biểu thức $T$:" />
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5 max-w-md">
                      <input
                        type="text"
                        value={fillValue}
                        onChange={(e) => setFillValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleFillSubmit();
                        }}
                        placeholder="Ví dụ: -6"
                        disabled={isSubmitted}
                        className="flex-1 min-w-[140px] px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                      />
                      {!isSubmitted ? (
                        <>
                          <button
                            type="button"
                            onClick={handleFillSubmit}
                            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-xs cursor-pointer"
                          >
                            Chấm điểm
                          </button>
                          <button
                            type="button"
                            onClick={handleSurrender}
                            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition-all cursor-pointer"
                          >
                            Xem lời giải
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Làm lại</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        Chọn một phương án đúng nhất:
                      </label>
                      {!isSubmitted && (
                        <button
                          type="button"
                          onClick={handleSurrender}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
                        >
                          Chưa rõ cách giải? Xem hướng dẫn
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentQ.options?.map((opt) => {
                        const isChosen = selectedOption === opt.id;
                        const isAnswer = opt.id === currentQ.correctAnswer;

                        let cardStyle = "border-slate-200 bg-slate-50/50 hover:bg-slate-100/70 hover:border-slate-300 text-slate-800";
                        if (isSubmitted) {
                          if (isAnswer) {
                            cardStyle = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                          } else if (isChosen && !isAnswer) {
                            cardStyle = "border-red-400 bg-red-50 text-red-950 line-through opacity-80";
                          } else {
                            cardStyle = "border-slate-100 bg-slate-50/30 text-slate-400 opacity-60";
                          }
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleOptionSelect(opt.id)}
                            disabled={isSubmitted}
                            className={`p-3.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${cardStyle}`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs shrink-0">
                                {opt.label}
                              </span>
                              <span>
                                <MathText text={opt.text} />
                              </span>
                            </div>

                            {isSubmitted && isAnswer && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                            )}
                            {isSubmitted && isChosen && !isAnswer && (
                              <XCircle className="w-4 h-4 text-red-500 shrink-0 ml-2" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Immediate Pedagogical Explanation & Trap Breakdown */}
              {isSubmitted && (
                <div className="mt-6 p-5 sm:p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    {isSurrendered ? (
                      <div className="flex items-center gap-2 text-blue-900 font-semibold text-sm">
                        <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>Chế độ học tập: Đáp án chuẩn là <strong>{currentQ.correctAnswer}</strong></span>
                      </div>
                    ) : isCorrect ? (
                      <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Chính xác! Kết quả là {currentQ.correctAnswer}.</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>Chưa chính xác. Đáp án đúng là {currentQ.correctAnswer}.</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Làm lại câu này</span>
                    </button>
                  </div>

                  {/* Mấu chốt tư duy */}
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Mấu chốt tư duy:
                    </div>
                    <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <MathText text={currentQ.reason} />
                    </div>
                  </div>

                  {/* Các bước giải chi tiết */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Các bước biến đổi:
                    </div>
                    <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-800 space-y-1.5">
                      {currentQ.steps.map((st, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-blue-600 font-bold">•</span>
                          <div className="flex-1 leading-relaxed">
                            <MathText text={st} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cảnh báo bẫy sai lầm */}
                  <div className="p-3.5 bg-amber-50 rounded-lg border border-amber-200/80 text-amber-950 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                      <span>Cảnh báo bẫy sai lầm:</span>
                    </div>
                    <p className="text-xs sm:text-sm text-amber-900 leading-relaxed font-normal">
                      {currentQ.trapWarning}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </section>

      {/* 3. EXAM MATRIX: HSA Exam Structure Overview */}
      <section className="py-10 bg-white border-t border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              Khung Đề Thi Chuẩn Hóa
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
              Cấu trúc bài thi ĐGNL ĐHQGHN (Tổng 195 phút · 150 câu)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">Bắt buộc</span>
                <span className="text-xs text-slate-500 font-medium">75 Phút</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Phần 1: Tư duy Định lượng</h3>
                <p className="text-xs text-slate-500 mt-1">Toán học & Xử lí số liệu</p>
              </div>
              <ul className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-200">
                <li>• 35 câu trắc nghiệm 4 lựa chọn</li>
                <li>• 15 câu điền đáp án ngắn (tự luận số)</li>
                <li>• Thang điểm: 50 điểm</li>
              </ul>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">Bắt buộc</span>
                <span className="text-xs text-slate-500 font-medium">60 Phút</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Phần 2: Tư duy Định tính</h3>
                <p className="text-xs text-slate-500 mt-1">Ngôn ngữ & Văn học</p>
              </div>
              <ul className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-200">
                <li>• 25 câu hỏi đơn lẻ (từ vựng, ngữ pháp)</li>
                <li>• 25 câu dạng chùm (5 ngữ cảnh đọc hiểu)</li>
                <li>• Thang điểm: 50 điểm</li>
              </ul>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">Tự chọn</span>
                <span className="text-xs text-slate-500 font-medium">60 Phút</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Phần 3: Khoa học / Ngoại ngữ</h3>
                <p className="text-xs text-slate-500 mt-1">Chọn 3 môn KHTN/KHXH hoặc Tiếng Anh</p>
              </div>
              <ul className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-200">
                <li>• Tuyến B1: Lí, Hóa, Sinh, Sử, Địa (chọn 3)</li>
                <li>• Tuyến B2: 50 câu Tiếng Anh khảo thí</li>
                <li>• Thang điểm: 50 điểm</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. REAL EXAM CATALOG: Active and Served Exams */}
      <section id="exam-catalog" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                Thư Viện Đề Thi Có Sẵn
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Kho đề thi thực chiến ({initialExams.length} đề khả dụng)
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm mã đề, tên đề thi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto text-xs">
            <button
              type="button"
              onClick={() => { setActiveFilter("all"); setVisibleCount(12); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === "all"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Tất cả ({counts.all})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("quantitative"); setVisibleCount(12); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === "quantitative"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Định lượng ({counts.quantitative})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("qualitative"); setVisibleCount(12); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === "qualitative"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Định tính ({counts.qualitative})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("science"); setVisibleCount(12); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === "science"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Khoa học ({counts.science})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("english"); setVisibleCount(12); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === "english"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Tiếng Anh ({counts.english})
            </button>

            <button
              type="button"
              onClick={() => { setActiveFilter("full"); setVisibleCount(12); }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === "full"
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              Đề toàn phần ({counts.full})
            </button>
          </div>

          {/* Exam Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedExams.map((exam) => (
              <div
                key={exam.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium border border-blue-200/60">
                      {exam.category === "quantitative" ? "Tư duy định lượng" :
                       exam.category === "qualitative" ? "Tư duy định tính" :
                       exam.category === "science" ? "Khoa học" :
                       exam.category === "english" ? "Tiếng Anh" : "Đề toàn phần"}
                    </span>
                    <span className="text-slate-500 flex items-center gap-1 font-mono text-[11px]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{exam.durationMinutes} phút</span>
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm line-clamp-2 leading-snug">
                    {exam.title}
                  </h3>

                  {exam.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {exam.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {exam.totalQuestions} câu hỏi
                  </span>

                  <Link
                    href={`/exam/${exam.id}`}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Vào làm đề</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {visibleCount < filteredExams.length && (
            <div className="text-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                Xem thêm đề thi (còn {filteredExams.length - visibleCount} đề)
              </button>
            </div>
          )}

        </div>
      </section>

      {/* Session Banner (for logged-in student) */}
      {session && (
        <section className="py-6 border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-blue-600 uppercase">Tài khoản thí sinh</div>
              <p className="text-sm font-semibold text-slate-900">
                Đã đăng nhập: {session.fullName || session.username} ({session.email})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-all"
              >
                Bàn làm việc
              </Link>
              <Link
                href="/mistakes"
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-all"
              >
                Sổ tay câu sai
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
