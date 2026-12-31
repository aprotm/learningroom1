import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HandbookClient } from "@/components/handbook/HandbookClient";

export const metadata: Metadata = {
  title: "Sổ Tay Công Thức Toán & Phản Xạ Tư Duy HSA ĐHQGHN",
  description:
    "Tổng hợp toàn bộ công thức trọng tâm, kỹ thuật bấm máy Casio fx-580VN X trong 30 giây và cảnh báo bẫy thi thường gặp từ 125 đề thi ĐGNL ĐHQGHN.",
  keywords: [
    "Sổ tay công thức HSA",
    "Toán HSA ĐHQGHN",
    "Bấm máy Casio fx-580VN X",
    "Phản xạ định lượng",
    "Bẫy thi HSA",
  ],
  openGraph: {
    title: "Sổ Tay Công Thức Toán HSA — HSA Master",
    description:
      "Hệ thống công thức KaTeX chuẩn mực, mẹo bấm máy Casio 30 giây và phương pháp giải nhanh cho 50 câu toán HSA.",
    type: "website",
  },
};

export default function HandbookPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#141413] flex flex-col font-sans selection:bg-[#047857] selection:text-white">
      {/* Thanh dieu huong */}
      <Header />

      {/* Vung noi dung tuong tac chinh */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 space-y-8">
        <HandbookClient />
      </main>

      {/* Chan trang */}
      <Footer />
    </div>
  );
}
