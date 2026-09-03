import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  CreditCard,
  Ban,
  Scale
} from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Điều Khoản Dịch Vụ | HSA Practice Platform",
  description: "Điều khoản sử dụng, quyền và nghĩa vụ của người dùng và quy định về đóng góp duy trì máy chủ trên HSA Practice Platform.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex-1 w-full space-y-10">
        
        {/* Page Header */}
        <div className="space-y-4 text-center sm:text-left border-b border-slate-200 pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-900 text-xs font-black uppercase tracking-wider">
            <FileText className="w-4 h-4 text-blue-600" /> Thỏa Thuận Người Dùng
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Điều Khoản Sử Dụng Dịch Vụ
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Chào mừng bạn đến với <strong>HSA Practice Platform</strong>. Khi bạn truy cập, đăng ký tài khoản hoặc sử dụng bất kỳ tính năng nào trên nền tảng, bạn xác nhận đã đọc, hiểu và đồng ý tuân thủ toàn bộ các điều khoản được quy định dưới đây.
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Áp dụng từ mùa thi 2025 - 2026
            </span>
            <span>•</span>
            <span>Cập nhật lần cuối: Tháng 09/2026</span>
          </div>
        </div>

        {/* Detailed Terms Sections */}
        <div className="space-y-10 text-slate-800 text-sm sm:text-base leading-relaxed">

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center">1</span>
              Quy Định Tạo & Bảo Mật Tài Khoản
            </h2>
            <p>
              Để lưu lại tiến độ ôn luyện, kết quả thi thử và lịch sử làm bài, người dùng cần khởi tạo tài khoản cá nhân:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-700">
              <li>Bạn có trách nhiệm bảo mật mật khẩu và thông tin đăng nhập của mình.</li>
              <li>Mỗi tài khoản được cấp cho <strong>một cá nhân duy nhất</strong> sử dụng cho mục đích học tập. Nghiêm cấm hành vi chia sẻ tài khoản cho nhiều người đồng thời hoặc bán lại tài khoản nhằm mục đích thương mại.</li>
              <li>Ban quản trị có quyền tạm khóa hoặc vô hiệu hóa các tài khoản có dấu hiệu đăng nhập bất thường từ hàng chục IP khác nhau trong thời gian ngắn.</li>
            </ul>
          </section>

          {/* Section 2: Anti-Scraping / Acceptable Use */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center">2</span>
              Quy Tắc Ứng Xử & Nghiêm Cấm Cào Quét Dữ Liệu (Anti-Abuse)
            </h2>
            <p>
              Người dùng cam kết sử dụng nền tảng một cách văn minh, lành mạnh và tuân thủ các quy tắc sau:
            </p>
            
            <div className="p-5 bg-rose-50 border border-rose-200 rounded-2xl space-y-2 text-rose-950 text-xs sm:text-sm">
              <div className="font-bold flex items-center gap-2 text-rose-700">
                <Ban className="w-4 h-4" /> Các hành vi bị nghiêm cấm tuyệt đối:
              </div>
              <ul className="list-disc list-inside space-y-1 text-rose-900">
                <li>Sử dụng bot, script tự động, công cụ cào dữ liệu (crawler / scraper) để trích xuất ngân hàng câu hỏi trên hệ thống.</li>
                <li>Tấn công từ chối dịch vụ (DDoS), chèn mã độc, dò quét lỗ hổng bảo mật của máy chủ.</li>
                <li>Gian lận can thiệp vào mã nguồn client để làm sai lệch kết quả điểm số trên bảng xếp hạng (Leaderboard).</li>
              </ul>
            </div>
          </section>

          {/* Section 3: Server Donation & Pricing (QUAN TRỌNG NHẤT VỀ KINH TẾ) */}
          <section id="donation" className="space-y-4 pt-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center">3</span>
              Bản Chất Khoản Đóng Góp Duy Trì Máy Chủ (Server Support Fee)
            </h2>
            <p>
              HSA Practice Platform là dự án được duy trì độc lập bởi sinh viên. Nhằm bù đắp chi phí thuê hạ tầng máy chủ đám mây, cơ sở dữ liệu và băng thông truyền tải, hệ thống áp dụng các mức đóng góp tự nguyện để mở khóa tính năng nâng cao:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-3">
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-500 uppercase">Gói 1: Theo Tháng</div>
                <div className="text-lg font-black text-slate-900">39.000 VNĐ / 30 ngày</div>
                <p className="text-xs text-slate-600">Phù hợp cho các bạn học sinh có nhu cầu luyện đề nước rút trước đợt thi.</p>
              </div>

              <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 space-y-2">
                <div className="text-xs font-bold text-purple-700 uppercase">Gói 2: Trọn Vẹn Mùa Thi (HSA Season Pass)</div>
                <div className="text-lg font-black text-purple-950">129.000 VNĐ / Đến 31/07</div>
                <p className="text-xs text-purple-900">Sử dụng không giới hạn toàn bộ tính năng và tự động kết thúc vào ngày 31/07 hàng năm (khi mùa thi HSA kết thúc).</p>
              </div>
            </div>

            <div className="p-4 bg-slate-100 rounded-2xl text-xs sm:text-sm text-slate-700 space-y-2 border border-slate-200">
              <p>
                <strong>Lưu ý pháp lý về khoản đóng góp:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Khoản phí này là sự hỗ trợ tài chính tự nguyện của người học nhằm duy trì máy chủ hoạt động liên tục và hỗ trợ phát triển các tính năng phần mềm mới.</li>
                <li>Khoản đóng góp này <strong>không phải là hợp đồng mua bán thương mại đối với quyền tác giả của câu hỏi</strong>.</li>
                <li>Toàn bộ tài khoản VIP theo mùa sẽ mặc định kết thúc chu kỳ vào ngày <strong>31/07 hàng năm</strong>.</li>
              </ul>
            </div>
          </section>

          {/* Section 4: Refund Policy */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center">4</span>
              Chính Sách Hoàn Phí (Refund Policy)
            </h2>
            <p>
              Vì các khoản đóng góp được áp dụng trực tiếp để thanh toán tài nguyên máy chủ theo thời gian thực và tài khoản VIP được kích hoạt mở khóa tức thì, hệ thống <strong>không hỗ trợ hoàn phí</strong> sau khi tài khoản đã được kích hoạt thành công, trừ trường hợp lỗi kỹ thuật xuất phát từ hệ thống khiến người dùng đã chuyển khoản nhưng không nhận được quyền truy cập trong vòng 48 giờ sau khi đã gửi yêu cầu hỗ trợ.
            </p>
          </section>

          {/* Section 5: Modification of Terms */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center">5</span>
              Quyền Điều Chỉnh Điều Khoản & Dịch Vụ
            </h2>
            <p>
              Ban quản trị có quyền cập nhật, chỉnh sửa nội dung của Điều khoản Dịch vụ này vào bất kỳ lúc nào để phù hợp với quy định pháp luật và sự phát triển của hệ thống. Các thay đổi quan trọng sẽ được thông báo công khai trên trang chủ hoặc gửi qua thông báo tài khoản.
            </p>
          </section>

        </div>

        {/* Bottom Navigation */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/privacy"
            className="text-xs sm:text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            Xem Chính Sách Bảo Mật Dữ Liệu &rarr;
          </Link>

          <Link
            href="/disclaimer"
            className="text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900"
          >
            Tuyên Bố Miễn Trừ Trách Nhiệm
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  );
}
