import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CoursesCatalogClient } from "@/components/courses/CoursesCatalogClient";

export const metadata = {
  title: "Khóa Học HSA — Luyện Thi Đánh Giá Năng Lực ĐHQGHN",
  description:
    "Hệ thống khóa học và chuyên đề trọng tâm theo các phương pháp đếm nhanh, tối ưu thời gian làm bài thi HSA.",
};

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <Header />
      <CoursesCatalogClient />
      <Footer />
    </div>
  );
}
