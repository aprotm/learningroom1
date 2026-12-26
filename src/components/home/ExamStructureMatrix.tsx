"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, FileCheck2, Cpu, BookOpen, Compass } from "lucide-react";

interface ExamModuleCardProps {
  sectionNumber: string;
  badgeType: "required" | "elective";
  title: string;
  timeLimit: string;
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
    sectionNumber: "Phần 1 · Bắt buộc",
    badgeType: "required",
    title: "Toán học & Xử lý số liệu",
    timeLimit: "75 phút",
    description:
      "Tư duy định lượng, khảo sát hàm số, giải tích, xác suất thống kê và hình học không gian Oxyz.",
    specs: ["50 câu hỏi", "35 MCQ + 15 điền số"],
    ctaLabel: "Luyện phần định lượng",
    ctaHref: "/exams?category=quantitative",
    imageSrc: "/Images/editorial/part1-quantitative.jpg",
    imageAlt: "Minh họa hình chóp tam giác và đường cong parabol theo nét mực than trên giấy kem",
    icon: <Cpu className="w-4 h-4 text-[#047857]" />,
  },
  {
    sectionNumber: "Phần 2 · Bắt buộc",
    badgeType: "required",
    title: "Ngôn ngữ – Văn học",
    timeLimit: "60 phút",
    description:
      "Tư duy định tính, đọc hiểu 5 chùm ngữ liệu (mỗi chùm 5 câu), từ vựng và lỗi diễn đạt tiếng Việt.",
    specs: ["50 câu trắc nghiệm", "Giao diện chia đôi 2 cột"],
    ctaLabel: "Luyện phần định tính",
    ctaHref: "/exams?category=qualitative",
    imageSrc: "/Images/editorial/part2-qualitative.jpg",
    imageAlt: "Minh họa cuốn sách mở và bút máy cổ điển theo phong cách biên tập trên giấy kem",
    icon: <BookOpen className="w-4 h-4 text-[#047857]" />,
  },
  {
    sectionNumber: "Phần 3 · Tự chọn",
    badgeType: "elective",
    title: "Khoa học hoặc Tiếng Anh",
    timeLimit: "60 phút",
    description:
      "Chọn Tuyến B1 (3 trong 5 môn Lí, Hóa, Sinh, Sử, Địa) hoặc Tuyến B2 (Tiếng Anh học thuật).",
    specs: ["50 câu hỏi", "Tuyến B1 hoặc B2"],
    ctaLabel: "Luyện phần tự chọn",
    ctaHref: "/exams?category=science",
    imageSrc: "/Images/editorial/part3-science-english.jpg",
    imageAlt: "Minh họa lăng kính, quỹ đạo nguyên tử và địa cầu theo nét mực than trên giấy kem",
    icon: <Compass className="w-4 h-4 text-[#C96442]" />,
  },
];

export function ExamStructureMatrix() {
  return (
    <section
      aria-labelledby="exam-matrix-heading"
      className="w-full space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E2D8] pb-5">
        <div className="space-y-2 max-w-2xl">
          <h2
            id="exam-matrix-heading"
            className="font-serif text-2xl sm:text-4xl font-semibold text-[#141413] tracking-[-0.02em] leading-[1.2]"
          >
            Ma trận 3 phần thi chuẩn ĐHQGHN
          </h2>
          <p className="text-base text-[#57534E] leading-[1.65]">
            150 câu hỏi trong 195 phút, đồng hồ khóa độc lập từng phần. Chọn đúng phần muốn luyện để bắt đầu ngay.
          </p>
        </div>

        <span className="inline-flex self-start md:self-auto items-center gap-1.5 text-xs font-mono font-semibold px-3 py-1.5 rounded-lg bg-[#F2EFE9] border border-[#E6E2D8] text-[#334155] tabular-nums shrink-0">
          <Clock className="w-3.5 h-3.5 text-[#047857]" />
          <span>75p + 60p + 60p = 195p</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {MODULES.map((module) => (
          <div
            key={module.sectionNumber}
            className="group rounded-2xl bg-white border border-[#E6E2D8] flex flex-col justify-between overflow-hidden shadow-[0_1px_2px_rgba(20,20,19,0.04)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#047857]/50 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 transition-[border-color,transform,box-shadow] duration-200"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-[#F2EFE9] border-b border-[#E6E2D8]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={module.imageSrc}
                alt={module.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold ${
                      module.badgeType === "elective"
                        ? "bg-[#FBF2EE] text-[#9A4326]"
                        : "bg-[#EBF5F0] text-[#065F46]"
                    }`}
                  >
                    {module.icon}
                    <span>{module.sectionNumber}</span>
                  </span>
                  <span className="font-mono font-semibold text-[#57534E] tabular-nums">
                    {module.timeLimit}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#141413] tracking-[-0.015em] leading-snug">
                  {module.title}
                </h3>

                <p className="text-sm text-[#57534E] leading-[1.65]">
                  {module.description}
                </p>
              </div>

              <div className="space-y-4 pt-3 border-t border-[#E6E2D8]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#334155]">
                  {module.specs.map((spec) => (
                    <span key={spec} className="inline-flex items-center gap-1">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                      <span>{spec}</span>
                    </span>
                  ))}
                </div>

                <Link
                  href={module.ctaHref}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-center flex items-center justify-center gap-2 border border-[#E6E2D8] bg-[#FAF9F5] text-[#141413] hover:bg-[#047857] hover:border-[#047857] hover:text-white active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150"
                >
                  <span>{module.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
