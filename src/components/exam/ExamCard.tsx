"use client";

import React from "react";
import Link from "next/link";
import { ExamSummary } from "@/types/exam";
import { Clock, ArrowRight } from "lucide-react";

interface ExamCardProps {
  exam: ExamSummary;
}

export function getExamBannerSrc(exam: { category?: string; title: string; durationMinutes: number }): string {
  const cat = exam.category?.toLowerCase() || "";
  const title = exam.title.toLowerCase();

  if (title.includes("sprint") || exam.durationMinutes <= 20) {
    return "/banners/banner_hsa_sprint.svg";
  }
  if (cat === "english" || title.includes("tiếng anh") || title.includes("ngoại ngữ")) {
    return "/banners/banner_hsa_english.png";
  }
  if (
    cat === "science" ||
    title.includes("khoa học") ||
    title.includes("sinh học") ||
    title.includes("vật lý") ||
    title.includes("hóa học") ||
    title.includes("lịch sử") ||
    title.includes("địa lí") ||
    title.includes("địa lý") ||
    title.includes("phần 3")
  ) {
    return "/banners/banner_hsa_science.png";
  }
  if (cat === "quantitative" || title.includes("định lượng") || title.includes("toán")) {
    return "/banners/banner_hsa_quantitative.png";
  }
  if (cat === "qualitative" || title.includes("định tính") || title.includes("ngữ văn") || title.includes("văn học")) {
    return "/banners/banner_hsa_qualitative.png";
  }
  return "/banners/banner_hero_hsa_2026.png";
}

export function ExamCard({ exam }: ExamCardProps) {
  const isSprint = exam.durationMinutes <= 20 || exam.title.toLowerCase().includes("sprint");
  const isEnglishTrack = exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
  const isScienceTrack = exam.category === "science" || exam.title.toLowerCase().includes("khoa học") || exam.title.toLowerCase().includes("sinh học");

  const categoryLabel = isSprint
    ? "Luyện Phản Xạ 15p"
    : isEnglishTrack
    ? "Tổ Hợp Tiếng Anh"
    : isScienceTrack
    ? "Khoa Học (KHTN & KHXH)"
    : {
        full: "Đề Full 150 câu",
        quantitative: "Tư duy Định lượng",
        qualitative: "Tư duy Định tính",
        english: "Tiếng Anh",
        science: "Khoa học",
      }[exam.category || "full"] || "Chuẩn HSA";

  // Clean up title: remove hash tags with 4+ digits like #1743, #3231, while preserving #01, #02
  const cleanTitle = exam.title.replace(/\s*#\d{4,}/g, "").trim();

  // Clean up description: eliminate robotic boilerplate
  const isBoilerplate = 
    !exam.description || 
    exam.description.includes("Đề thi được sinh tự động từ Ngân Hàng") ||
    exam.description.includes("tối đa 2-3 chùm câu");

  const cleanDescription = isBoilerplate
    ? (exam.category === "full"
        ? "Đề thi chuẩn cấu trúc 3 phần (150 câu · 195 phút). Đầy đủ lời giải chi tiết, đồ thị và công thức KaTeX."
        : exam.durationMinutes <= 20
        ? "15 câu hỏi phản xạ nhanh rèn luyện tư duy nhạy bén và tốc độ làm bài."
        : "50 câu hỏi chuyên đề trọng tâm bám sát ma trận đánh giá năng lực ĐHQGHN.")
    : exam.description;

  const bannerSrc = getExamBannerSrc(exam);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:border-blue-300 hover:shadow-lg transition-all flex flex-col justify-between">
      <div>
        {/* Visual 3D Thumbnail Banner */}
        <Link href={`/exam/${exam.id}`} className="block relative w-full aspect-[16/9] bg-[#EEF8FF] overflow-hidden group">
          <img
            src={bannerSrc}
            alt={cleanTitle}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 via-transparent to-transparent pointer-events-none" />
        </Link>

        {/* Card Body */}
        <div className="p-5 space-y-3">
          {/* 2 Necessary Badges: Phân môn & Thời gian */}
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200/60">
              {categoryLabel}
            </span>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{exam.durationMinutes} phút</span>
            </span>
          </div>

          {/* Title & Description */}
          <div>
            <Link href={`/exam/${exam.id}`}>
              <h3 className="text-base sm:text-lg font-black text-slate-900 hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                {cleanTitle}
              </h3>
            </Link>
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1.5 font-normal">
              {cleanDescription}
            </p>
          </div>
        </div>
      </div>

      {/* 1 Primary CTA Button */}
      <div className="p-5 pt-0">
        <Link
          href={`/exam/${exam.id}`}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm text-center shadow-xs transition-all flex items-center justify-center gap-2"
        >
          <span>Vào thi ngay</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

