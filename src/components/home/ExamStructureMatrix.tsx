"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, FileCheck2, Layers, Cpu, BookOpen, Compass } from "lucide-react";

interface ExamModuleCardProps {
  sectionNumber: string;
  badgeType: "required" | "elective";
  title: string;
  timeLimit: string;
  timeVariant?: "emerald" | "amber";
  description: string;
  specs: string[];
  ctaLabel: string;
  ctaHref: string;
  imageSrc: string;
  imageAlt: string;
  icon: React.ReactNode;
}

const MODULES: ExamModuleCardProps[] = [
  {
    sectionNumber: "PHẦN 1 · BẮT BUỘC",
    badgeType: "required",
    title: "Toán Học & Xử Lý Số Liệu",
    timeLimit: "75 Phút",
    timeVariant: "emerald",
    description:
      "Đánh giá tư duy định lượng, năng lực khảo sát hàm số, giải tích, xác suất thống kê và hình học không gian Oxyz.",
    specs: ["50 câu hỏi", "Thang điểm 50/50", "15 câu điền số ngắn"],
    ctaLabel: "Luyện Phần Định Lượng",
    ctaHref: "/exams?section=quantitative",
    imageSrc: "/banners/banner_hsa_quantitative.png",
    imageAlt: "Khối lập phương thủy tinh chứa ký hiệu toán học vi phân tích phân trừu tượng",
    icon: <Cpu className="w-4 h-4 text-emerald-400" />,
  },
  {
    sectionNumber: "PHẦN 2 · BẮT BUỘC",
    badgeType: "required",
    title: "Ngôn Ngữ - Văn Học",
    timeLimit: "60 Phút",
    timeVariant: "amber",
    description:
      "Đánh giá tư duy định tính, phân tích 5 chùm bài đọc hiểu ngữ cảnh, lỗi diễn đạt và nghệ thuật sử dụng tiếng Việt.",
    specs: ["50 câu trắc nghiệm", "Thang điểm 50/50", "Màn hình chia đôi 2 cột"],
    ctaLabel: "Luyện Phần Định Tính",
    ctaHref: "/exams?section=qualitative",
    imageSrc: "/banners/banner_hsa_qualitative.png",
    imageAlt: "Trang giấy trắng cotton bay nhẹ cùng bút máy kim loại titan cao cấp",
    icon: <BookOpen className="w-4 h-4 text-amber-400" />,
  },
  {
    sectionNumber: "PHẦN 3 · TỰ CHỌN",
    badgeType: "elective",
    title: "Khoa Học & Ngoại Ngữ",
    timeLimit: "60 Phút",
    timeVariant: "emerald",
    description:
      "Đánh giá tư duy khoa học liên môn (chọn 3 trong 5 môn Lí, Hóa, Sinh, Sử, Địa) hoặc Ngoại ngữ học thuật Tuyến B2.",
    specs: ["50 câu hỏi", "Thang điểm 50/50", "Tự chọn Tuyến B1 hoặc B2"],
    ctaLabel: "Luyện Phần Tự Chọn",
    ctaHref: "/exams?section=science",
    imageSrc: "/banners/banner_hsa_science.png",
    imageAlt: "Chuỗi xoắn kép DNA ngọc lục bảo kết hợp sóng âm thanh điện tử và quỹ đạo nguyên tử",
    icon: <Compass className="w-4 h-4 text-emerald-400" />,
  },
];

export function ExamStructureMatrix() {
  return (
    <section
      aria-labelledby="exam-matrix-heading"
      className="w-full relative rounded-3xl bg-[#0F172A] border border-slate-800/90 text-white overflow-hidden shadow-2xl p-6 sm:p-10"
    >
      {/* Ambient background glow accents matching Hero section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 w-80 h-80 bg-emerald-500/10 rounded-full blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 w-80 h-80 bg-blue-600/10 rounded-full blur-[110px]"
      />

      {/* Section Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6 mb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold tracking-wider uppercase">
            <Layers className="w-3.5 h-3.5" />
            <span>CẤU TRÚC KHẢO THÍ CHUẨN ĐHQGHN</span>
          </div>
          <h2
            id="exam-matrix-heading"
            className="text-2xl sm:text-3xl font-extrabold text-white tracking-[-0.03em] leading-tight"
          >
            Ma Trận Đề Thi HSA Toàn Phần (150 Câu · 195 Phút)
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            Mô phỏng 100% phần mềm khảo thí máy tính của Trung tâm Khảo thí ĐHQGHN. Hệ thống tự động khóa đồng hồ độc lập theo từng phần thi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Khóa Giờ Độc Lập 3 Phần</span>
          </span>
        </div>
      </div>

      {/* 3-Column Exam Module Cards Grid with Spring Tactile Feedback */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
        {MODULES.map((module) => (
          <motion.div
            key={module.sectionNumber}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="group relative rounded-2xl bg-[#1E293B]/80 hover:bg-[#1E293B] border border-white/10 hover:border-emerald-500/50 backdrop-blur-md transition-colors duration-300 flex flex-col justify-between overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.25)] hover:shadow-emerald-500/10 focus-within:ring-2 focus-within:ring-emerald-400"
          >
            {/* Visual Area (16:9 Aspect Ratio Abstract Tech 3D Render - 100% Clean No Text In Image) */}
            <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={module.imageSrc}
                alt={module.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              
              {/* Smooth gradient blend into dark card surface */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E293B] via-[#1E293B]/20 to-transparent"
              />

              {/* Floating Time Pill Badge */}
              <div className="absolute top-3.5 right-3.5 z-10">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold border backdrop-blur-md shadow-xs ${
                    module.timeVariant === "amber"
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                      : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>{module.timeLimit}</span>
                </span>
              </div>

              {/* Module Tag Pill */}
              <div className="absolute top-3.5 left-3.5 z-10">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-xs font-mono font-bold text-slate-300 backdrop-blur-md">
                  {module.icon}
                  <span>{module.sectionNumber}</span>
                </span>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug group-hover:text-emerald-300 transition-colors duration-200">
                  {module.title}
                </h3>
                
                {/* Description: Max 2 lines, high readability slate text, leading 1.6 */}
                <p className="text-sm text-slate-300 leading-[1.6]">
                  {module.description}
                </p>
              </div>

              {/* Stats & Format Highlights */}
              <div className="pt-2 border-t border-slate-700/60 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300">
                  {module.specs.map((spec, idx) => (
                    <React.Fragment key={spec}>
                      <span className="inline-flex items-center gap-1 text-slate-200">
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{spec}</span>
                      </span>
                      {idx < module.specs.length - 1 && (
                        <span aria-hidden="true" className="text-slate-600 font-bold">
                          •
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Ghost Button -> High-Conversion Brand Green Hover (<200ms) with Spring Tactile Feedback */}
              <div className="pt-1">
                <Link
                  href={module.ctaHref}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm text-center flex items-center justify-center gap-2 border border-white/20 bg-white/5 text-slate-200 transition-all duration-150 ease-out hover:bg-[#10B981] hover:border-[#10B981] hover:text-slate-950 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E293B]"
                >
                  <span>{module.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
