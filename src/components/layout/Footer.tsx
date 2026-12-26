import Link from "next/link";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export function Footer() {
  return (
    <footer className="bg-[#F2EFE9] border-t border-[#E6E2D8] font-sans py-14 mt-auto text-[#141413]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0">
                <HsaLogoIcon size={32} />
              </div>
              <span className="text-base font-extrabold text-[#141413] tracking-tight leading-none">
                HSA Master
              </span>
            </Link>
            <p className="text-sm text-[#57534E] leading-relaxed max-w-xs">
              Nền tảng luyện thi Đánh giá năng lực ĐHQGHN chuẩn cấu trúc 150 câu / 195 phút trên máy tính.
            </p>
          </div>

          {/* Column 2: Practice */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#141413]">Luyện thi</h2>
            <ul className="space-y-2 text-sm text-[#57534E]">
              <li>
                <Link href="/exams" className="hover:text-[#047857] transition-colors">
                  Kho đề thi thử
                </Link>
              </li>
              <li>
                <Link href="/exams?category=full" className="hover:text-[#047857] transition-colors">
                  Đề toàn phần 150 câu
                </Link>
              </li>
              <li>
                <Link href="/exams?category=quantitative" className="hover:text-[#047857] transition-colors">
                  Phần 1: Tư duy định lượng
                </Link>
              </li>
              <li>
                <Link href="/exams?category=qualitative" className="hover:text-[#047857] transition-colors">
                  Phần 2: Tư duy định tính
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Tools */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#141413]">Học thuật &amp; Công cụ</h2>
            <ul className="space-y-2 text-sm text-[#57534E]">
              <li>
                <Link href="/courses" className="hover:text-[#047857] transition-colors">
                  Chuyên đề trọng tâm
                </Link>
              </li>
              <li>
                <Link href="/handbook" className="hover:text-[#047857] transition-colors">
                  Sổ tay công thức
                </Link>
              </li>
              <li>
                <Link href="/mistakes" className="hover:text-[#047857] transition-colors">
                  Sổ lỗi sai tự động
                </Link>
              </li>
              <li>
                <Link href="/fast-scan" className="hover:text-[#047857] transition-colors">
                  Rà soát nhanh 10 phút
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#047857] transition-colors">
                  Bảng tiến độ học tập
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#141413]">Quy chế &amp; Pháp lý</h2>
            <ul className="space-y-2 text-sm text-[#57534E]">
              <li>
                <Link href="/privacy" className="hover:text-[#047857] transition-colors">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#047857] transition-colors">
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-[#047857] transition-colors">
                  Tuyên bố miễn trừ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E6E2D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#57534E]">
          <span>© 2026 HSARoom · HSA Master.</span>
          <span>Cấu trúc đề tham chiếu theo khung ĐGNL ĐHQGHN.</span>
        </div>
      </div>
    </footer>
  );
}


