import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

export function EditorialClosingCta() {
  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
      <div className="rounded-2xl bg-[#F2EFE9] border border-[#E6E2D8] px-6 py-12 sm:px-12 sm:py-14 text-center space-y-6">
        <div className="max-w-2xl mx-auto space-y-3">
          <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#141413] tracking-[-0.02em] leading-[1.2]">
            Bắt đầu một đề thử đúng nhịp phòng máy ngay hôm nay
          </h2>
          <p className="text-base text-[#57534E] leading-[1.65]">
            Làm một bài kiểm tra thực tế để biết rõ điểm mạnh, lỗ hổng và phân bổ thời gian tối ưu cho kỳ thi ĐGNL ĐHQGHN.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/exams"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm sm:text-base font-bold active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <span>Vào kho đề thi thử</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/handbook"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#FAF9F5] text-[#141413] border border-[#E6E2D8] text-sm sm:text-base font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <BookOpen className="w-4 h-4 text-[#C96442]" />
            <span>Mở sổ tay công thức</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
