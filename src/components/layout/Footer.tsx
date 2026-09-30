import Link from "next/link";
import { 
  ShieldCheck, 
  FileText, 
  Lock, 
  AlertCircle, 
  GraduationCap, 
  Heart, 
  HelpCircle, 
  Mail,
  Scale,
  Sparkles
} from "lucide-react";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export function Footer() {
  // Tạm ẩn footer theo yêu cầu UI/UX tối ưu không gian hiển thị toàn trang
  return null;

  return (
    <footer className="bg-white border-t border-slate-200/80 text-slate-600 font-sans mt-auto">
      {/* Upper Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          
          {/* Column 1: Brand & Purpose */}
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center p-1 shadow-xs">
                <HsaLogoIcon size={30} />
              </div>
              <div>
                <span className="text-base font-black text-slate-900 tracking-tight block leading-tight">
                  HSA Master
                </span>
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
                  Luyện Thi ĐGNL ĐHQGHN
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Nền tảng hỗ trợ ôn luyện đề thi ĐGNL ĐHQGHN chuẩn cấu trúc 2025–2026 với cơ chế chấm điểm tự động và phân tích năng lực chi tiết.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1 text-rose-500 font-bold">
                <Heart className="w-4 h-4 fill-rose-500" />
              </span>
              <span>Dự án giáo dục cộng đồng phi lợi nhuận</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3.5">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-blue-600" /> Công Cụ Luyện Thi
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link href="/" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Trang chủ Luyện đề HSA
                </Link>
              </li>
              <li>
                <Link href="/exams" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Ngân Hàng Đề Thi Khảo Thí
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-slate-600 hover:text-blue-600 transition-colors">
                  Dashboard & Phân Tích Năng Lực
                </Link>
              </li>
              <li>
                <Link href="/admin/exams" className="text-slate-400 hover:text-purple-600 transition-colors">
                  Cổng Quản Trị Hệ Thống
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Policies */}
          <div className="space-y-3.5">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-emerald-600" /> Điều Khoản & Pháp Lý
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm font-medium">
              <li>
                <Link href="/disclaimer" className="text-slate-700 hover:text-blue-600 transition-colors flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Tuyên Bố Miễn Trừ & Bản Quyền</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>Điều Khoản Dịch Vụ</span>
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-slate-600 hover:text-blue-600 transition-colors flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Chính Sách Bảo Mật Dữ Liệu</span>
                </Link>
              </li>
              <li>
                <Link href="/terms#donation" className="text-slate-400 hover:text-slate-600 transition-colors text-xs">
                  Quy định Đóng góp Duy trì Server
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Trust & Contact */}
          <div className="space-y-3.5">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-600" /> Hỗ Trợ & Bản Quyền
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Mọi góp ý cải tiến nội dung câu hỏi hoặc phản hồi bản quyền xin liên hệ bộ phận quản trị:
            </p>
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1 text-xs font-medium text-slate-700">
              <div className="flex items-center gap-1.5 text-slate-900 font-bold">
                <Mail className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>hotro.hsaplatform@gmail.com</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Xử lý & phản hồi yêu cầu rà soát trong 24-48 giờ.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Mandatory Comprehensive Disclaimer Banner */}
      <div className="bg-slate-100/80 border-t border-slate-200/80 px-4 sm:px-6 lg:px-8 py-6 text-slate-500 text-[11px] sm:text-xs leading-relaxed">
        <div className="max-w-7xl mx-auto space-y-2 text-center sm:text-left">
          <p className="font-bold text-slate-700 flex items-center justify-center sm:justify-start gap-1.5">
            <span>⚠️ Tuyên Bố Miễn Trừ Trách Nhiệm (Disclaimer):</span>
          </p>
          <p>
            HSA Master là một dự án phần mềm mô phỏng phòng thi độc lập phục vụ mục đích học tập phi thương mại cho cộng đồng học sinh. Nền tảng <strong>không trực thuộc, không đại diện và không có bất kỳ liên kết chính thức nào</strong> với Đại học Quốc gia Hà Nội (VNU) hay Trung tâm Khảo thí ĐHQGHN. Mọi câu hỏi trên hệ thống được tham khảo, sưu tầm từ các nguồn tư liệu học tập công khai để học sinh rèn luyện kỹ năng làm bài. Kết quả luyện thi chỉ mang tính chất tham khảo, không cấu thành cam kết hay đảm bảo điểm số thi chính thức.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-slate-400 text-[11px] border-t border-slate-200/60 mt-3">
            <p>© {new Date().getFullYear()} HSA Master Platform. Mọi quyền được bảo lưu.</p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/terms" className="hover:text-slate-600 transition-colors">Điều khoản</Link>
              <span>•</span>
              <Link href="/privacy" className="hover:text-slate-600 transition-colors">Bảo mật</Link>
              <span>•</span>
              <Link href="/disclaimer" className="hover:text-slate-600 transition-colors">Miễn trừ trách nhiệm</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

