"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Lightbulb,
  Printer,
  RotateCcw,
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import type { CourseLesson } from "@/data/courses/curriculumTypes";
import { LessonSimulatorSwitch } from "./widgets/LessonSimulatorSwitch";

interface CourseLessonStudioProps {
  lesson: CourseLesson;
  prevLesson: CourseLesson | null;
  nextLesson: CourseLesson | null;
  isAdmin?: boolean;
}

function LessonPrintWorksheet({ lesson }: { lesson: CourseLesson }) {
  return (
    <div className="bg-white text-[#141413] font-sans text-[10pt] leading-[1.42]">
      <style jsx global>{`
        @page {
          size: A4;
          margin: 10mm 11mm 11mm 11mm;
        }
        @media print {
          .no-print,
          nav.fixed {
            display: none !important;
          }
          body {
            background: #ffffff !important;
            padding-bottom: 0 !important;
            font-size: 9.5pt !important;
          }
          .katex {
            font-size: 0.96em !important;
          }
          .katex-display {
            margin: 0.35em 0 !important;
            overflow: visible !important;
          }
          .print-break-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <div className="max-w-[190mm] mx-auto px-3 py-2 space-y-3.5">
        {/* Compact A4 Masthead */}
        <header className="border-b-[1.5px] border-[#141413] pb-2 space-y-1">
          <div className="flex items-center justify-between gap-3 text-[8.5pt] font-mono text-[#57534E]">
            <span>HSARoom · Phiếu tự học ĐGNL ĐHQGHN</span>
            <span>
              {lesson.code} · {lesson.level}
            </span>
          </div>
          <h1 className="font-serif text-[16pt] font-bold leading-tight text-[#141413]">
            {lesson.title}
          </h1>
          <div className="text-[9.2pt] text-[#57534E] leading-snug">
            <MathText text={lesson.subtitle} />
          </div>
        </header>

        {/* 1. Core Summary & Formula */}
        <section className="space-y-1.5 print-break-avoid">
          <h2 className="text-[10.5pt] font-bold text-[#141413] border-b border-[#D6D1C4] pb-0.5">
            1. Tóm tắt trọng tâm &amp; Công thức
          </h2>
          <ul className="space-y-1 text-[9.3pt] list-decimal pl-5">
            {lesson.summaryBullets.map((bullet, idx) => (
              <li key={idx} className="leading-snug">
                <MathText text={bullet} />
              </li>
            ))}
          </ul>
          <div className="border border-[#D6D1C4] rounded px-3 py-1.5 text-center text-[9.8pt] bg-white">
            <MathText text={`$$${lesson.coreFormula}$$`} />
          </div>
          {lesson.coreNotes && (
            <div className="text-[8.8pt] text-[#334155] leading-snug">
              <strong>Điều kiện áp dụng:</strong>{" "}
              <MathText text={lesson.coreNotes} />
            </div>
          )}
          {lesson.variationTableLatex && (
            <div className="border border-[#D6D1C4] rounded px-2 py-1.5 text-center text-[8.8pt]">
              {lesson.variationTableTitle && (
                <div className="font-semibold text-[8.5pt] mb-0.5">
                  <MathText text={lesson.variationTableTitle} />
                </div>
              )}
              <MathText text={`$$${lesson.variationTableLatex}$$`} />
            </div>
          )}
        </section>

        {/* 2. Workflow Steps */}
        <section className="space-y-1.5 print-break-avoid">
          <h2 className="text-[10.5pt] font-bold text-[#141413] border-b border-[#D6D1C4] pb-0.5">
            2. <MathText text={lesson.workflowTitle} />
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {lesson.workflowSteps.map((step) => (
              <div
                key={step.number}
                className="border border-[#D6D1C4] rounded px-2.5 py-2 space-y-0.5"
              >
                <div className="text-[8.5pt] font-bold text-[#047857]">
                  Bước {step.number}: <MathText text={step.title} />
                </div>
                <div className="text-[8.5pt] text-[#334155] leading-snug">
                  <MathText text={step.detail} />
                </div>
                {step.formula && (
                  <div className="pt-0.5 text-center text-[8.5pt]">
                    <MathText text={`$$${step.formula}$$`} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {lesson.comparisonTable && (
            <table className="w-full text-[8.6pt] border-collapse border border-[#D6D1C4] mt-1">
              <thead>
                <tr className="bg-[#F2EFE9]">
                  {lesson.comparisonTable.headers.map((h) => (
                    <th
                      key={h}
                      className="px-2 py-1 font-semibold border border-[#D6D1C4] text-left"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lesson.comparisonTable.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-2 py-1 border border-[#D6D1C4] align-top ${
                          cIdx === 0 ? "font-semibold" : "text-[#334155]"
                        }`}
                      >
                        <MathText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* 3. Worked Examples & Traps */}
        <section className="space-y-2">
          <h2 className="text-[10.5pt] font-bold text-[#141413] border-b border-[#D6D1C4] pb-0.5">
            3. Ví dụ mẫu &amp; Bẫy thường gặp
          </h2>
          <div className="space-y-2">
            {lesson.examples.map((ex) => (
              <div
                key={ex.id}
                className="border border-[#D6D1C4] rounded px-3 py-2 space-y-1 print-break-avoid"
              >
                <div className="flex items-center justify-between gap-2 text-[8.8pt]">
                  <strong className="text-[#047857]">
                    <MathText text={ex.label} />
                  </strong>
                  <span className="text-[#57534E] text-[8pt]">
                    <MathText text={ex.methodTag} />
                  </span>
                </div>
                <div className="text-[9.2pt] leading-snug">
                  <MathText text={ex.prompt} />
                </div>
                <div className="border-t border-[#E6E2D8] pt-1 space-y-0.5 text-[8.7pt] leading-snug text-[#334155]">
                  {ex.steps.map((st, idx) => (
                    <div key={idx}>
                      <strong className="text-[#141413]">
                        B{idx + 1} (<MathText text={st.title} />):
                      </strong>{" "}
                      <MathText text={st.content} />
                    </div>
                  ))}
                  <div className="pt-0.5 font-semibold text-[#141413]">
                    Đáp án: <MathText text={ex.answer} />
                    {ex.keyTakeaway ? (
                      <span className="font-normal text-[#57534E]">
                        {" "}
                        · Lưu ý: <MathText text={ex.keyTakeaway} />
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5 print-break-avoid">
            {lesson.traps.map((trap) => (
              <div
                key={trap.title}
                className="border border-[#D6D1C4] rounded px-2.5 py-1.5 text-[8.5pt] leading-snug"
              >
                <strong className="text-[#9A4326] block">
                  Bẫy: <MathText text={trap.title} />
                </strong>
                <span className="text-[#334155]">
                  <MathText text={trap.warning} /> →{" "}
                  <strong>Cách tránh:</strong> <MathText text={trap.fix} />
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Printable Self-Study Practice */}
        <section className="space-y-1.5 print-break-avoid">
          <h2 className="text-[10.5pt] font-bold text-[#141413] border-b border-[#D6D1C4] pb-0.5">
            4. Bài tập tự luyện ({lesson.quickChecks.length} câu)
          </h2>
          <div className="space-y-2">
            {lesson.quickChecks.map((q, idx) => (
              <div
                key={q.id}
                className="border border-[#D6D1C4] rounded px-3 py-1.5 space-y-1 print-break-avoid"
              >
                <div className="text-[9.1pt] leading-snug">
                  <strong className="text-[#047857]">
                    Câu {idx + 1} ({q.levelTag}):
                  </strong>{" "}
                  <MathText text={q.prompt} />
                </div>
                {q.type === "mcq" && q.options ? (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[8.8pt]">
                    {q.options.map((opt) => (
                      <div key={opt.key}>
                        <strong>{opt.key}.</strong> <MathText text={opt.text} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[8.8pt] text-[#57534E] pt-0.5">
                    Trả lời: ___________________________
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 5. Compact Answer Key (No forced blank page!) */}
        <section className="pt-2 border-t border-dashed border-[#78716C] space-y-1.5 print-break-avoid">
          <h2 className="text-[9.5pt] font-bold text-[#141413]">
            5. Đáp án &amp; Hướng dẫn giải nhanh (đối chiếu sau khi tự làm)
          </h2>
          <div className="grid grid-cols-1 gap-1 text-[8.5pt] leading-snug text-[#334155]">
            {lesson.quickChecks.map((q, idx) => (
              <div key={`ans-${q.id}`}>
                <strong className="text-[#141413]">
                  Câu {idx + 1} — Đáp án {q.correctAnswer}:
                </strong>{" "}
                <MathText text={q.explanation} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function CourseLessonStudio({
  lesson,
  prevLesson,
  nextLesson,
  isAdmin = false,
}: CourseLessonStudioProps) {
  const searchParams = useSearchParams();
  const isPrintQuery = searchParams?.get("print") === "1";

  const [expandedExamples, setExpandedExamples] = useState<Record<string, boolean>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [activeSectionId, setActiveSectionId] = useState<string>("sec-1");
  const [readProgress, setReadProgress] = useState<number>(0);
  const printTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (printTimerRef.current) clearTimeout(printTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isPrintQuery && isAdmin) return;
    const sectionIds = ["sec-1", "sec-2", "sec-3", "sec-4", "sec-5"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));

    let rafId: number | null = null;
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setReadProgress(Math.max(0, Math.min(1, scrollTop / maxScroll)));
      rafId = null;
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isPrintQuery, isAdmin, lesson.slug]);

  function handleTocJump(e: React.MouseEvent<HTMLAnchorElement>, targetId: string) {
    const el = document.getElementById(targetId);
    if (!el) return;
    e.preventDefault();
    setActiveSectionId(targetId);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  if (isPrintQuery && isAdmin) {
    return <LessonPrintWorksheet lesson={lesson} />;
  }

  function handlePrintA4() {
    window.open(`/courses/${lesson.slug}?print=1`, "_blank", "noopener,noreferrer");
  }

  function toggleExample(id: string) {
    setExpandedExamples((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleHint(id: string) {
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function resetPractice() {
    setAnswers({});
    setSubmitted({});
    setOpenHints({});
  }

  function isAnswerCorrect(correct: string, value: string): boolean {
    return (
      value.trim().replace(",", ".").toLowerCase() ===
      correct.trim().replace(",", ".").toLowerCase()
    );
  }

  const correctCount = lesson.quickChecks.filter(
    (q) => submitted[q.id] && isAnswerCorrect(q.correctAnswer, answers[q.id] ?? "")
  ).length;

  const tocItems = [
    { href: "#sec-1", label: "1. Trọng tâm kiến thức" },
    { href: "#sec-2", label: "2. Minh họa trực quan" },
    { href: "#sec-3", label: "3. Các bước giải" },
    { href: "#sec-4", label: "4. Ví dụ minh họa" },
    { href: "#sec-5", label: `5. Luyện tập (${lesson.quickChecks.length} câu)` },
  ];

  return (
    <div className="bg-[#FAF9F5] text-[#141413] min-h-screen">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Mobile Action & Breadcrumb Bar */}
        <div className="lg:hidden rounded-2xl bg-white border border-[#E6E2D8] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#57534E] min-w-0">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 font-semibold text-[#141413] hover:text-[#047857] shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Chuyên đề HSA</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate">{lesson.shortTitle}</span>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={lesson.pdfPath}
                download={`HSARoom-${lesson.slug}.pdf`}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải PDF</span>
              </a>
              <button
                type="button"
                onClick={handlePrintA4}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>In A4</span>
              </button>
            </div>
          )}
        </div>

        {/* Desktop 2-Column Layout (248px Sticky TOC + Wide Content Pane) */}
        <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] gap-6 xl:gap-8 items-start">
          {/* Left Sticky Sidebar */}
          <aside className="hidden lg:block lg:sticky lg:top-20 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E6E2D8] overflow-hidden">
              {/* Composite-only reading progress bar */}
              <div className="h-[3px] w-full bg-[#F2EFE9]" aria-hidden="true">
                <div
                  className="h-full w-full bg-[#047857] origin-left transition-transform duration-150 ease-out"
                  style={{ transform: `scaleX(${readProgress})` }}
                />
              </div>

              <div className="p-4 space-y-4">
                <div className="space-y-2 pb-3 border-b border-[#E6E2D8]">
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] hover:text-[#047857] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Chuyên đề HSA</span>
                  </Link>
                  <div className="flex items-center justify-between gap-2 text-xs font-mono font-semibold text-[#047857]">
                    <span>{lesson.code} · {lesson.readTime}</span>
                    <span className="tabular-nums text-[#57534E]">{Math.round(readProgress * 100)}%</span>
                  </div>
                  <div className="text-sm font-bold text-[#141413] leading-snug">
                    {lesson.shortTitle}
                  </div>
                </div>

                <nav aria-label="Mục lục bài học" className="space-y-1">
                  {tocItems.map((item) => {
                    const targetId = item.href.replace("#", "");
                    const isActive = activeSectionId === targetId;
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={(e) => handleTocJump(e, targetId)}
                        aria-current={isActive ? "location" : undefined}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                          isActive
                            ? "bg-[#ECFDF5] text-[#047857] font-semibold"
                            : "text-[#57534E] font-medium hover:text-[#141413] hover:bg-[#FAF9F5]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 transition-opacity duration-150 ${
                            isActive ? "bg-[#047857] opacity-100" : "bg-[#D6D3CD] opacity-60"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </a>
                    );
                  })}
                </nav>

                {isAdmin && (
                  <div className="pt-3 border-t border-[#E6E2D8] space-y-2">
                    <a
                      href={lesson.pdfPath}
                      download={`HSARoom-${lesson.slug}.pdf`}
                      className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>Tải PDF phiếu tự học</span>
                    </a>
                    <button
                      type="button"
                      onClick={handlePrintA4}
                      className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF9F5] hover:bg-[#F2EFE9] border border-[#E6E2D8] text-[#141413] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Xem bản in A4</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {(prevLesson || nextLesson) && (
              <div className="bg-white rounded-2xl border border-[#E6E2D8] p-3 space-y-2">
                {prevLesson && (
                  <Link
                    href={`/courses/${prevLesson.slug}`}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#FAF9F5] text-xs transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                    <span className="text-[#57534E] truncate">{prevLesson.shortTitle}</span>
                  </Link>
                )}
                {nextLesson && (
                  <Link
                    href={`/courses/${nextLesson.slug}`}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-[#FAF9F5] text-xs transition-colors"
                  >
                    <span className="font-medium text-[#141413] truncate">
                      {nextLesson.shortTitle}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                  </Link>
                )}
              </div>
            )}
          </aside>

          {/* Main Editorial Article */}
          <article className="bg-white rounded-2xl border border-[#E6E2D8] p-6 sm:p-8 lg:p-9 space-y-8 min-w-0">
            <header className="space-y-3 border-b border-[#E6E2D8] pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-semibold text-[#047857]">
                <span>{lesson.code}</span>
                <span aria-hidden="true">·</span>
                <span>{lesson.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>{lesson.level}</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.2] text-[#141413]">
                {lesson.title}
              </h1>
              <div className="text-base text-[#57534E] leading-[1.65] max-w-3xl">
                <MathText text={lesson.subtitle} />
              </div>
            </header>

            {/* Layer 1: Core Summary */}
            <section id="sec-1" className="space-y-3 scroll-mt-20">
              <h2 className="font-serif text-xl font-semibold text-[#141413]">
                1. Trọng tâm kiến thức
              </h2>
              <div className="rounded-2xl bg-[#F2EFE9] border border-[#E6E2D8] p-5 space-y-4">
                <ul className="space-y-2.5 text-sm sm:text-[15px] text-[#141413] leading-[1.65]">
                  {lesson.summaryBullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#047857] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <MathText text={bullet} />
                      </div>
                    </li>
                  ))}
                </ul>
                {lesson.subject === "quant" && (
                  <div className="rounded-xl bg-white border border-[#E6E2D8] px-4 py-3 text-center overflow-x-auto">
                    <MathText text={`$$${lesson.coreFormula}$$`} />
                  </div>
                )}
                {lesson.coreNotes && (
                  <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 text-xs sm:text-sm text-[#065F46] leading-relaxed">
                    <strong className="text-[#047857]">Lưu ý quan trọng:</strong>{" "}
                    <MathText text={lesson.coreNotes} />
                  </div>
                )}
                {lesson.variationTableLatex && (
                  <div className="rounded-xl bg-white border border-[#E6E2D8] p-4 space-y-2 overflow-x-auto">
                    {lesson.variationTableTitle && (
                      <div className="text-xs font-bold text-[#047857]">
                        <MathText text={lesson.variationTableTitle} />
                      </div>
                    )}
                    <div className="text-center text-sm">
                      <MathText text={`$$${lesson.variationTableLatex}$$`} />
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Layer 2: Interactive Simulator */}
            <section id="sec-2" className="space-y-3 scroll-mt-20">
              <h2 className="font-serif text-xl font-semibold text-[#141413]">
                2. <MathText text={lesson.simulatorTitle} />
              </h2>
              <div className="text-sm text-[#57534E] leading-[1.6]">
                <MathText text={lesson.simulatorCaption} />
              </div>
              <LessonSimulatorSwitch simulatorKey={lesson.simulatorKey} isPrint={false} />
            </section>

            {/* Layer 3: Workflow Steps */}
            <section id="sec-3" className="space-y-4 scroll-mt-20">
              <h2 className="font-serif text-xl font-semibold text-[#141413]">
                3. Các bước giải
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {lesson.workflowSteps.map((step) => (
                  <div
                    key={step.number}
                    className="rounded-2xl bg-[#FAF9F5] border border-[#E6E2D8] p-4 flex flex-col gap-2"
                  >
                    <span className="font-mono text-xs font-bold text-[#047857]">
                      Bước {step.number}
                    </span>
                    <div className="text-sm font-bold text-[#141413]">
                      <MathText text={step.title} />
                    </div>
                    <div className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      <MathText text={step.detail} />
                    </div>
                    {step.formula && (
                      <div className="mt-auto pt-2 text-center bg-white rounded-lg border border-[#E6E2D8] px-2 py-2 overflow-x-auto text-xs">
                        <MathText text={`$$${step.formula}$$`} />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {lesson.comparisonTable && (
                <div className="space-y-2 pt-2">
                  <div className="text-sm font-bold text-[#141413]">
                    <MathText text={lesson.comparisonTable.title} />
                  </div>
                  <div className="overflow-x-auto rounded-2xl border border-[#E6E2D8]">
                    <table className="w-full text-sm text-left border-collapse">
                      <thead className="bg-[#F2EFE9] text-[#141413]">
                        <tr>
                          {lesson.comparisonTable.headers.map((h) => (
                            <th
                              key={h}
                              className="px-4 py-3 font-semibold border-b border-[#E6E2D8]"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-[#E6E2D8]">
                        {lesson.comparisonTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top ${
                                  cIdx === 0 ? "font-semibold text-[#141413]" : "text-[#57534E]"
                                }`}
                              >
                                <MathText text={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>

            {/* Layer 4: Curated Examples */}
            <section id="sec-4" className="space-y-4 scroll-mt-20">
              <h2 className="font-serif text-xl font-semibold text-[#141413]">
                4. Ví dụ minh họa
              </h2>
              <div className="space-y-4">
                {lesson.examples.map((ex) => {
                  const isOpen = Boolean(expandedExamples[ex.id]);
                  return (
                    <div
                      key={ex.id}
                      className="rounded-2xl border border-[#E6E2D8] bg-[#FAF9F5] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[#047857]">
                          <MathText text={ex.label} />
                        </span>
                      </div>
                      <div className="text-sm sm:text-[15px] text-[#141413] leading-[1.7]">
                        <MathText text={ex.prompt} />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-xs px-2.5 py-1 rounded-md bg-white border border-[#E6E2D8] text-[#57534E]">
                          Hướng giải: <MathText text={ex.methodTag} />
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleExample(ex.id)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white border border-[#E6E2D8] hover:border-[#047857]/50 text-xs font-semibold text-[#047857] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{isOpen ? "Ẩn lời giải" : "Xem lời giải từng bước"}</span>
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="mt-3 pt-4 border-t border-[#E6E2D8] space-y-3">
                          {ex.steps.map((st, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl bg-white border border-[#E6E2D8] p-4 space-y-1.5"
                            >
                              <div className="text-xs font-bold text-[#047857]">
                                Bước {idx + 1}: <MathText text={st.title} />
                              </div>
                              <div className="text-sm text-[#141413] leading-[1.7] whitespace-pre-line">
                                <MathText text={st.content} />
                              </div>
                            </div>
                          ))}
                          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#065F46] bg-[#EBF5F0] border border-[#059669]/25 px-3.5 py-1.5 rounded-lg">
                            <Check className="w-4 h-4" />
                            <span>
                              Đáp án: <MathText text={ex.answer} />
                            </span>
                          </div>
                          {ex.keyTakeaway && (
                            <div className="rounded-xl bg-[#F2EFE9] border border-[#E6E2D8] px-3.5 py-2.5 text-xs text-[#57534E]">
                              <strong className="text-[#141413]">Ghi nhớ nhanh:</strong>{" "}
                              <MathText text={ex.keyTakeaway} />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {lesson.traps.map((trap) => (
                  <div
                    key={trap.title}
                    className="rounded-2xl bg-[#FBF2EE] border border-[#E9C6B8] p-4 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[#9A4326]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        <MathText text={trap.title} />
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      <MathText text={trap.warning} />
                    </p>
                    <p className="text-xs sm:text-sm text-[#141413] font-medium leading-relaxed">
                      <strong>Cách tránh:</strong> <MathText text={trap.fix} />
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Layer 5: Practice */}
            <section id="sec-5" className="space-y-4 scroll-mt-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-[#141413]">
                  5. Luyện tập
                </h2>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#047857] bg-[#EBF5F0] px-2.5 py-1 rounded-lg">
                    Đã đúng: {correctCount} / {lesson.quickChecks.length}
                  </span>
                  <button
                    type="button"
                    onClick={resetPractice}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E6E2D8] bg-white text-[#57534E] hover:text-[#141413] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm lại</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {lesson.quickChecks.map((q, idx) => {
                  const val = answers[q.id] ?? "";
                  const isDone = Boolean(submitted[q.id]);
                  const isCorrect = isDone && isAnswerCorrect(q.correctAnswer, val);
                  const hintOpen = Boolean(openHints[q.id]);

                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-[#E6E2D8] bg-white p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold text-[#047857]">
                          Câu {idx + 1}
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F2EFE9] text-[#57534E] border border-[#E6E2D8]">
                          {q.levelTag}
                        </span>
                      </div>
                      <div className="text-sm sm:text-[15px] font-semibold text-[#141413] leading-relaxed">
                        <MathText text={q.prompt} />
                      </div>
                      {q.imageUrl && (
                        <div className="rounded-xl bg-white border border-[#E6E2D8] p-2.5 inline-block max-w-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={q.imageUrl}
                            alt={`Hình minh họa câu ${idx + 1}`}
                            className="w-full h-auto object-contain"
                          />
                        </div>
                      )}

                      {q.type === "numeric" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => {
                              setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                              setSubmitted((prev) => ({ ...prev, [q.id]: false }));
                            }}
                            placeholder="Nhập đáp án số"
                            className="min-h-[42px] w-48 rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] px-3.5 text-sm text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#047857]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSubmitted((prev) => ({ ...prev, [q.id]: true }))
                            }
                            className="min-h-[42px] px-4 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold cursor-pointer"
                          >
                            Kiểm tra
                          </button>
                        </div>
                      )}

                      {q.type === "mcq" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options?.map((opt) => {
                            const selected = val === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => {
                                  setAnswers((prev) => ({ ...prev, [q.id]: opt.key }));
                                  setSubmitted((prev) => ({ ...prev, [q.id]: true }));
                                }}
                                className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                                  selected
                                    ? "bg-[#EBF5F0] border-[#047857] text-[#065F46] font-semibold"
                                    : "bg-[#FAF9F5] border-[#E6E2D8] text-[#141413]"
                                }`}
                              >
                                <span className="font-mono font-bold mr-2">{opt.key}.</span>
                                <MathText text={opt.text} />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div>
                        <button
                          type="button"
                          onClick={() => toggleHint(q.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#047857] cursor-pointer"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>{hintOpen ? "Ẩn gợi ý" : "Gợi ý hướng nghĩ"}</span>
                        </button>
                        {hintOpen && (
                          <div className="mt-2 rounded-xl bg-[#FAF9F5] border border-[#E6E2D8] px-3.5 py-2 text-xs text-[#57534E]">
                            <MathText text={q.hint} />
                          </div>
                        )}
                      </div>

                      {isDone && (
                        <div
                          className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm border ${
                            isCorrect
                              ? "bg-[#EBF5F0] border-[#059669]/30 text-[#065F46]"
                              : "bg-[#FBF2EE] border-[#E9C6B8] text-[#9A4326]"
                          }`}
                        >
                          <strong>{isCorrect ? "Chính xác." : "Chưa đúng."}</strong>{" "}
                          <MathText text={q.explanation} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Mobile Prev / Next */}
            {(prevLesson || nextLesson) && (
              <nav className="lg:hidden pt-6 border-t border-[#E6E2D8] grid grid-cols-1 sm:grid-cols-2 gap-3">
                {prevLesson ? (
                  <Link
                    href={`/courses/${prevLesson.slug}`}
                    className="rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] p-3.5 flex items-center gap-2.5"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#047857] shrink-0" />
                    <span className="text-xs font-bold text-[#141413] truncate">
                      {prevLesson.shortTitle}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
                {nextLesson && (
                  <Link
                    href={`/courses/${nextLesson.slug}`}
                    className="rounded-xl border border-[#E6E2D8] bg-[#FAF9F5] p-3.5 flex items-center justify-end gap-2.5 text-right"
                  >
                    <span className="text-xs font-bold text-[#141413] truncate">
                      {nextLesson.shortTitle}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#047857] shrink-0" />
                  </Link>
                )}
              </nav>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
