import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CoursesCatalogClient } from "@/components/courses/CoursesCatalogClient";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Chuyên Đề HSA — Luyện Thi Đánh Giá Năng Lực ĐHQGHN",
  description:
    "Hệ thống chuyên đề trọng tâm theo cấu trúc đề thi Đánh giá năng lực ĐHQGHN.",
};

export default async function CoursesPage() {
  const session = await getCurrentSession();
  const isAdmin = session?.role === "admin";

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex flex-col font-sans">
      <Header />
      <CoursesCatalogClient isAdmin={isAdmin} />
      <Footer />
    </div>
  );
}
