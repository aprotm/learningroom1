"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Download,
  Search,
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import {
  ALL_COURSE_LESSONS,
  LEGACY_V_DIAGRAM_SERIES,
  type SubjectKey,
} from "@/data/courses/curriculumIndex";

type SubjectFilter = "all" | SubjectKey;

export function CoursesCatalogClient({ isAdmin = false }: { isAdmin?: boolean }) {
  const [filter, setFilter] = useState<SubjectFilter>("all");
  const [query, setQuery] = useState<string>("");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredLessons = ALL_COURSE_LESSONS.filter((lesson) => {
    const matchSubject = filter === "all" || lesson.subject === filter;
    const matchQuery =
      !normalizedQuery ||
      lesson.title.toLowerCase().includes(normalizedQuery) ||
      lesson.subtitle.toLowerCase().includes(normalizedQuery);
    return matchSubject && matchQuery;
  });

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#141413]">
      {/* Hero Header */}
      <section className="border-b border-[#E6E2D8] bg-[#F2EFE9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.15] text-[#141413]">
            Chuyên đề trọng tâm HSA
          </h1>
          <p className="text-base text-[#57534E] leading-[1.65] max-w-2xl">
            Tổng hợp kiến thức trọng tâm, hình vẽ minh họa, ví dụ và bài tập theo cấu trúc đề ĐGNL ĐHQGHN.
          </p>
        </div>
      </section>

      {/* Filter & 12-Lesson Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "all", label: "Tất cả (12)" },
                { key: "quant", label: "Định lượng (6)" },
                { key: "qual", label: "Định tính (4)" },
                { key: "elective", label: "Tự chọn (2)" },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                    active
                      ? "bg-[#141413] border-[#141413] text-white"
                      : "bg-white border-[#E6E2D8] text-[#57534E] hover:text-[#141413]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm chuyên đề..."
              className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-white border border-[#E6E2D8] text-sm text-[#141413] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#047857]"
            />
          </div>
        </div>

        {filteredLessons.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E6E2D8] p-10 text-center text-sm text-[#57534E]">
            Không tìm thấy chuyên đề phù hợp với từ khóa “{query}”.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filteredLessons.map((lesson) => (
              <article
                key={lesson.slug}
                className="rounded-2xl bg-white border border-[#E6E2D8] p-5 flex flex-col justify-between gap-4 hover:border-[#047857]/45 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        lesson.subject === "elective"
                          ? "bg-[#FBF2EE] text-[#9A4326]"
                          : "bg-[#EBF5F0] text-[#065F46]"
                      }`}
                    >
                      {lesson.subjectLabel}
                    </span>
                    <span className="font-mono text-[#57534E]">{lesson.readTime}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#141413] leading-snug">
                    {lesson.title}
                  </h2>
                  <div className="text-sm text-[#57534E] leading-[1.6]">
                    <MathText text={lesson.subtitle} />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Link
                    href={`/courses/${lesson.slug}`}
                    className="flex-1 min-h-[42px] rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold px-3.5 py-2 inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Vào học</span>
                  </Link>
                  {isAdmin && (
                    <a
                      href={lesson.pdfPath}
                      download={`HSARoom-${lesson.slug}.pdf`}
                      className="min-h-[42px] rounded-xl bg-[#FAF9F5] hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] text-xs font-semibold px-3 py-2 inline-flex items-center gap-1.5 transition-colors shrink-0"
                      title={`Tải PDF bài học ${lesson.shortTitle}`}
                    >
                      <Download className="w-3.5 h-3.5 text-[#047857]" />
                      <span>PDF</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Secondary Section: Deep-dive Legacy Series & Handbook */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
        <div className="rounded-3xl bg-[#F2EFE9] border border-[#E6E2D8] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413]">
              Chuỗi 5 bài luyện sâu Sơ đồ V
            </h2>
            <p className="text-sm text-[#57534E] leading-[1.65]">
              Bộ 5 bài chuyên đề về kỹ thuật đếm cực trị hàm hợp kèm ví dụ và bài tập luyện tập.
            </p>
            <Link
              href="/handbook"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] hover:text-[#065F46] pt-2"
            >
              <span>Mở Sổ tay công thức HSA</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {LEGACY_V_DIAGRAM_SERIES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl bg-white border border-[#E6E2D8] hover:border-[#047857]/50 px-4 py-3 text-sm font-medium text-[#141413] flex items-center justify-between gap-2 transition-colors"
              >
                <span className="truncate">{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#047857] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
