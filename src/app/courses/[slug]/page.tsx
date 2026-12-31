import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CourseLessonStudio } from "@/components/courses/CourseLessonStudio";
import { getCurrentSession } from "@/lib/auth";
import {
  ALL_COURSE_LESSONS,
  getAdjacentLessons,
  getLessonBySlug,
} from "@/data/courses/curriculumIndex";

export function generateStaticParams() {
  return ALL_COURSE_LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) {
    return { title: "Không tìm thấy chuyên đề | HSARoom" };
  }
  return {
    title: `${lesson.title} | Chuyên đề HSA — HSARoom`,
    description: lesson.subtitle,
  };
}

export default async function CourseLessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  if (!lesson) {
    notFound();
  }

  const { prev, next } = getAdjacentLessons(slug);
  const session = await getCurrentSession();
  const isAdmin = session?.role === "admin";

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <div className="no-print">
        <Header />
      </div>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto px-4 py-12 text-sm text-[#57534E]">
              Đang tải bài học...
            </div>
          }
        >
          <CourseLessonStudio
            lesson={lesson}
            prevLesson={prev}
            nextLesson={next}
            isAdmin={isAdmin}
          />
        </Suspense>
      </main>
      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
}
