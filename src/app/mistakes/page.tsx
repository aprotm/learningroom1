import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MistakeNotebook } from "@/components/mistakes/MistakeNotebook";

export const metadata = {
  title: "Sổ Lỗi Sai Thông Minh | HSA Practice Platform",
  description: "Tự động lưu trữ và phân loại các câu hỏi làm sai trong quá trình thi thử ĐGNL ĐHQGHN, hỗ trợ luyện tập ngắt quãng (Spaced Repetition).",
};

export default function MistakesPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />
      
      <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 sm:py-12 flex-1">
        <MistakeNotebook />
      </main>

      <Footer />
    </div>
  );
}
