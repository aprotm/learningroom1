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
  Scale
} from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200/90 text-slate-600 font-sans mt-auto">
      {/* Upper Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          
          {/* Column 1: Brand & Purpose */}
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-xs">
                H
              </div>
              <span className="text-lg font-black text-slate-900 tracking-tight">
                HSA Practice
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Nền tảng công cụ mô phỏng phòng thi ĐGNL HSA ĐHQGHN trực quan, tinh gọn và thân thiện nhất dành cho học sinh THPT trên toàn quốc.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1 text-rose-500 font-bold">
                <Heart className="w-4 h-4 fill-rose-500" />
              </span>
              <span>Dự án cộng đồng độc lập vì học sinh</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3.5">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-blue-600" /> Công Cụ Luyện Thi
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link href="/" className="hover:text-blue-600 transition-colors">
                  Trang chủ Luyện đề HSA
                </Link>
              </li>
              <li>
                <Link href="/exams" className="hover:text-blue-600 transition-colors">
                  Kho Đề Mẫu Chuẩn Cấu Trúc
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-blue-600 transition-colors">
                  Lịch Sử & Bảng Điểm Cá Nhân
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-blue-600 transition-colors text-slate-400">
                  Cổng Quản Trị Hệ Thống
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Policies (QUAN TRỌNG) */}
          <div className="space-y-3.5">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-emerald-600" /> Điều Khoản & Pháp Lý
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm font-medium">
              <li>
                <Link href="/disclaimer" className="text-slate-700 hover:text-blue-600 transition-colors flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Tuyên Bố Miễn Trừ & Bản Quyền
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-700 hover:text-blue-600 transition-colors flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-500" /> Điều Khoản Dịch Vụ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-slate-700 hover:text-blue-600 transition-colors flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-500" /> Chính Sách Bảo Mật Dữ Liệu
                </Link>
              </li>
              <li>
                <Link href="/terms#donation" className="text-slate-500 hover:text-blue-600 transition-colors text-xs">
                  Quy định Đóng góp Duy trì Server
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Trust & Contact */}
          <div className="space-y-3.5">
            <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-600" /> An Toàn & Đóng Góp
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Mọi góp ý về nội dung câu hỏi hoặc phản hồi bản quyền xin gửi về kênh tiếp nhận quản trị:
            </p>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs font-medium text-slate-700">
              <div className="flex items-center gap-1.5 text-slate-900 font-bold">
                <Mail className="w-3.5 h-3.5 text-blue-600" /> hotro.hsaplatform@gmail.com
              </div>
              <p className="text-[11px] text-slate-500">
                Xử lý & phản hồi yêu cầu gỡ bỏ trong 24-48 giờ.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Mandatory Comprehensive Disclaimer Banner */}
      <div className="bg-slate-100/90 border-t border-slate-200 px-4 sm:px-6 lg:px-8 py-6 text-slate-500 text-[11px] sm:text-xs leading-relaxed">
        <div className="max-w-7xl mx-auto space-y-2 text-center sm:text-left">
          <p className="font-bold text-slate-700">
            ⚠️ Tuyên Bố Miễn Trừ Trách Nhiệm (Disclaimer):
          </p>
          <p>
            HSA Practice Platform là một dự án phần mềm mô phỏng phòng thi độc lập được phát triển phục vụ mục đích học tập phi thương mại cho cộng đồng học sinh THPT. Nền tảng <strong>không trực thuộc, không đại diện và không có bất kỳ liên kết chính thức nào</strong> với Đại học Quốc gia Hà Nội (VNU) hay Trung tâm Khảo thí ĐHQGHN. Mọi tài liệu và câu hỏi trên hệ thống được sưu tầm, tham khảo và tổng hợp từ các nguồn công khai phục vụ nghiên cứu và tự học. Kết quả luyện thi trên nền tảng chỉ mang tính chất tham khảo, không cấu thành cam kết hay đảm bảo điểm số thi thực tế.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-slate-400 text-[11px] border-t border-slate-200/60 mt-3">
            <p>© {new Date().getFullYear()} HSA Practice Platform. Mọi quyền được bảo lưu.</p>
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
