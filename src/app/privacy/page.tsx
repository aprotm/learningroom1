import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { 
  Lock, 
  ShieldCheck, 
  EyeOff, 
  Database, 
  CheckCircle2, 
  Clock, 
  UserCheck,
  Trash2
} from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Chính Sách Bảo Mật Quyền Riêng Tư | HSA Practice Platform",
  description: "Cam kết bảo mật dữ liệu học sinh, nguyên tắc thu thập tối thiểu và không thương mại hóa thông tin cá nhân của HSA Practice Platform.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex-1 w-full space-y-10">
        
        {/* Page Header */}
        <div className="space-y-4 text-center sm:text-left border-b border-slate-200 pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-black uppercase tracking-wider">
            <Lock className="w-4 h-4 text-emerald-600" /> Cam Kết Bảo Mật Thông Tin
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Chính Sách Bảo Mật Quyền Riêng Tư
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Chúng tôi hiểu rằng thông tin cá nhân và dữ liệu học tập của học sinh là vô cùng quan trọng. Chính sách này mô tả minh bạch cách thức nền tảng <strong>HSA Practice Platform</strong> thu thập, bảo vệ và cam kết không thương mại hóa dữ liệu của bạn.
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Áp dụng từ mùa thi 2025 - 2026
            </span>
            <span>•</span>
            <span>Cập nhật lần cuối: Tháng 09/2026</span>
          </div>
        </div>

        {/* 3 Pillars of Privacy */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <EyeOff className="w-5 h-5" />
            </div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base">Không Bán Dữ Liệu</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Cam kết 100% không bán hoặc chia sẻ thông tin học sinh cho bên thứ ba, trung tâm gia sư hay nhà quảng cáo.
            </p>
          </div>

          <div className="p-5 bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base">Thu Thập Tối Thiểu</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Chỉ lưu trữ email, tên hiển thị và điểm số làm bài để thống kê tiến độ cá nhân của chính bạn.
            </p>
          </div>

          <div className="p-5 bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base">Mã Hóa Tuyệt Đối</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mật khẩu được băm mã hóa một chiều (Bcrypt Salt) và đường truyền được bảo vệ bằng chứng chỉ bảo mật SSL/TLS.
            </p>
          </div>
        </div>

        {/* Detailed Privacy Sections */}
        <div className="space-y-10 text-slate-800 text-sm sm:text-base leading-relaxed">

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center justify-center">1</span>
              Dữ Liệu Thu Thập & Mục Đích Sử Dụng
            </h2>
            <p>
              Hệ thống chỉ thu thập các dữ liệu cần thiết phục vụ trực tiếp cho trải nghiệm luyện thi:
            </p>
            <ul className="list-disc list-inside space-y-2 pl-2 text-slate-700">
              <li><strong>Thông tin định danh:</strong> Tên hiển thị (Nickname do bạn tự đặt), Địa chỉ Email (dùng để đăng nhập và khôi phục mật khẩu).</li>
              <li><strong>Dữ liệu học tập:</strong> Lịch sử bài thi đã làm, thời gian hoàn thành từng phần thi, điểm số từng phân môn để hệ thống phân tích điểm mạnh / điểm yếu và gợi ý luyện tập.</li>
              <li><strong>Dữ liệu kỹ thuật cơ bản:</strong> Địa chỉ IP và loại trình duyệt để phục vụ công tác giám sát an ninh và chống hành vi cào quét dữ liệu tự động.</li>
            </ul>
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-950 font-medium">
              💡 <strong>Lưu ý:</strong> Nền tảng TUYỆT ĐỐI KHÔNG thu thập số Căn cước công dân (CCCD), số điện thoại cá nhân, địa chỉ nhà riêng hay bất kỳ thông tin tài chính nhạy cảm nào.
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center justify-center">2</span>
              Bảng Xếp Hạng & Tính Năng Ẩn Danh
            </h2>
            <p>
              Nền tảng cung cấp tính năng Bảng Xếp Hạng (Leaderboard) để tạo động lực thi đua học tập giữa các thí sinh.
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-700">
              <li>Trên bảng xếp hạng chỉ hiển thị <strong>Tên hiển thị (Nickname)</strong> và điểm số của bài thi.</li>
              <li>Địa chỉ Email và các thông tin định danh khác của bạn không bao giờ bị công khai trên hệ thống.</li>
              <li>Bạn có thể tự do thay đổi Nickname thành tên ẩn danh bất cứ lúc nào trong trang cá nhân.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center justify-center">3</span>
              Lưu Trữ An Toàn & Bảo Mật Hạ Tầng
            </h2>
            <p>
              Dữ liệu của người dùng được lưu trữ an toàn trên các dịch vụ đám mây tiêu chuẩn quốc tế (Next.js / Firebase / Cloudflare) với tường lửa bảo vệ 24/7. Toàn bộ phiên đăng nhập được xác thực thông qua JSON Web Token (JWT) được mã hóa an toàn ở phía client.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center justify-center">4</span>
              Quyền Quản Lý & Yêu Cầu Xóa Dữ Liệu (Right to be Forgotten)
            </h2>
            <p>
              Học sinh luôn có toàn quyền kiểm soát đối với dữ liệu của mình:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-700">
              <li>Bạn có quyền xem lại toàn bộ lịch sử thi và điểm số cá nhân tại trang Lịch Sử.</li>
              <li>Nếu bạn muốn xóa vĩnh viễn tài khoản và toàn bộ lịch sử thi khỏi cơ sở dữ liệu, bạn chỉ cần gửi yêu cầu về email <span className="font-mono text-blue-700 font-bold">hotro.hsaplatform@gmail.com</span> với tiêu đề <em>[Yêu cầu xóa tài khoản]</em>. Ban quản trị sẽ xử lý và xóa sạch dữ liệu trong vòng 24 giờ.</li>
            </ul>
          </section>

        </div>

        {/* Bottom Navigation */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/terms"
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            &larr; Xem Điều Khoản Dịch Vụ
          </Link>

          <Link
            href="/disclaimer"
            className="text-xs sm:text-sm font-bold text-amber-700 hover:text-amber-800"
          >
            Tuyên Bố Miễn Trừ & Bản Quyền &rarr;
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  );
}
