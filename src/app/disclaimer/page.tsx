import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { 
  ShieldAlert, 
  Scale, 
  BookOpen, 
  Mail, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  Clock
} from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Tuyên Bố Miễn Trừ Trách Nhiệm & Bản Quyền | HSA Practice Platform",
  description: "Tuyên bố miễn trừ trách nhiệm pháp lý, bản quyền tác giả và quy định sử dụng hợp lý của HSA Practice Platform.",
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex-1 w-full space-y-10">
        
        {/* Page Header */}
        <div className="space-y-4 text-center sm:text-left border-b border-slate-200 pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-amber-600" /> Văn Bản Pháp Lý & Bản Quyền
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Tuyên Bố Miễn Trừ Trách Nhiệm & Sở Hữu Trí Tuệ
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Văn bản này xác lập các giới hạn trách nhiệm pháp lý, quyền sở hữu trí tuệ và quy trình bảo vệ quyền tác giả đối với toàn bộ người dùng khi truy cập và sử dụng nền tảng <strong>HSA Practice Platform</strong>.
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Hiệu lực: Mùa thi 2025 - 2026
            </span>
            <span>•</span>
            <span>Cập nhật lần cuối: Tháng 09/2026</span>
          </div>
        </div>

        {/* Highlight Summary Box */}
        <div className="p-6 bg-blue-50/80 border border-blue-200 rounded-3xl space-y-3">
          <div className="flex items-center gap-2.5 text-blue-950 font-black text-sm sm:text-base">
            <Info className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Tóm Lược Các Điểm Cốt Lõi (Executive Summary)</span>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-blue-900 leading-relaxed">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Độc lập phi thương mại:</strong> Nền tảng là công cụ phần mềm rèn luyện kỹ năng do sinh viên phát triển độc lập, không đại diện hay trực thuộc ĐHQGHN.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Mục đích Sử dụng Hợp lý (Fair Use):</strong> Dữ liệu câu hỏi được tổng hợp từ nguồn tài liệu mở, đề thi thử công khai phục vụ nghiên cứu và tự học.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span><strong>Cơ chế Gỡ bỏ trong 24-48h:</strong> Cam kết tiếp nhận và gỡ bỏ ngay lập tức bất kỳ nội dung nào nếu có khiếu nại bản quyền hợp pháp từ chủ sở hữu.</span>
            </li>
          </ul>
        </div>

        {/* Detailed Legal Sections */}
        <div className="space-y-10 text-slate-800 text-sm sm:text-base leading-relaxed">

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-slate-900 text-white text-xs font-black flex items-center justify-center">1</span>
              Không Đại Diện & Không Liên Kết Với ĐHQG Hà Nội
            </h2>
            <p>
              Tên gọi kỳ thi <strong>HSA (High School Student Assessment)</strong>, <strong>ĐHQGHN (VNU)</strong> và các thuật ngữ liên quan thuộc quyền sở hữu trí tuệ của Đại học Quốc gia Hà Nội và Trung tâm Khảo thí ĐHQGHN.
            </p>
            <p>
              Nền tảng HSA Practice Platform khẳng định:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-700">
              <li>Nền tảng hoàn toàn là một <strong>dự án kỹ thuật độc lập</strong> do cá nhân lập trình viên/sinh viên nghiên cứu và phát triển.</li>
              <li>Nền tảng <strong>KHÔNG</strong> phải là trang thông tin điện tử chính thức, không có ủy quyền hay liên kết hợp tác tài chính/tổ chức với ĐHQGHN.</li>
              <li>Việc sử dụng các từ khóa "HSA", "ĐGNL" trên hệ thống hoàn toàn nằm trong khuôn khổ mô tả công năng tương thích (Nominative Fair Use) nhằm giúp học sinh nhận biết cấu trúc bài thi đang ôn luyện.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-slate-900 text-white text-xs font-black flex items-center justify-center">2</span>
              Nguồn Gốc Dữ Liệu & Bản Quyền Nội Dung Câu Hỏi
            </h2>
            <p>
              Nền tảng đóng vai trò là một <strong>Công Cụ Phần Mềm Mô Phỏng (Software as a Practice Tool)</strong> và cung cấp môi trường làm bài thi trắc nghiệm trực tuyến.
            </p>
            <p>
              Về dữ liệu câu hỏi trong ngân hàng đề:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-700">
              <li>Nội dung các câu hỏi được sưu tầm, chọn lọc và số hóa từ các nguồn tài liệu học tập công khai, đề khảo sát, đề thi thử của các trường THPT trên toàn quốc và tài liệu do cộng đồng người học đóng góp.</li>
              <li>Nền tảng không tuyên bố quyền sở hữu tác giả độc quyền đối với các câu hỏi học thuật được tổng hợp từ nguồn mở.</li>
              <li>Mục đích lưu trữ và số hóa dữ liệu này hoàn toàn phục vụ phi lợi nhuận cho việc tự học, nghiên cứu và rèn luyện kỹ năng giải đề của học sinh THPT theo các quy định về giới hạn quyền tác giả cho mục đích giảng dạy và học tập cá nhân.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-slate-900 text-white text-xs font-black flex items-center justify-center">3</span>
              Quy Trình Tiếp Nhận & Xử Lý Khiếu Nại Bản Quyền (Notice & Takedown)
            </h2>
            <p>
              Chúng tôi luôn tôn trọng quyền sở hữu trí tuệ của các tác giả, thầy cô và tổ chức giáo dục. Nếu quý tác giả hoặc đơn vị sở hữu bản quyền phát hiện bất kỳ nội dung nào trên hệ thống thuộc quyền sở hữu hợp pháp của mình và không mong muốn xuất hiện trên nền tảng:
            </p>
            
            <div className="p-5 bg-slate-100 rounded-2xl border border-slate-200 space-y-3 my-3">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Mail className="w-4 h-4 text-blue-600" /> Kênh tiếp nhận thông báo bản quyền:
              </div>
              <p className="font-mono text-sm text-blue-700 bg-white p-3 rounded-xl border border-slate-200 inline-block">
                hotro.hsaplatform@gmail.com
              </p>
              <p className="text-xs text-slate-600">
                Quý vị vui lòng gửi kèm: (1) Đường link hoặc ID câu hỏi liên quan, (2) Minh chứng quyền tác giả hoặc ủy quyền hợp pháp. Ban quản trị sẽ tiến hành <strong>xác minh và gỡ bỏ hoàn toàn nội dung đó khỏi máy chủ trong vòng 24 - 48 giờ làm việc</strong> mà không gây bất kỳ tranh chấp nào.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-slate-900 text-white text-xs font-black flex items-center justify-center">4</span>
              Miễn Trừ Trách Nhiệm Về Kết Quả Thi Cử & Học Tập
            </h2>
            <p>
              Nền tảng cung cấp thuật toán chấm điểm, thống kê thời gian làm bài và phân tích năng lực nhằm hỗ trợ học sinh tự đánh giá sự tiến bộ cá nhân.
            </p>
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 text-xs sm:text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Cảnh báo quan trọng:</strong> Điểm số thi thử trên nền tảng chỉ có giá trị tham khảo. Ban quản trị không đảm bảo, không cam kết và không chịu trách nhiệm pháp lý đối với kết quả thi thực tế của thí sinh trong kỳ thi HSA chính thức hoặc kết quả xét tuyển đại học của bất kỳ người dùng nào.
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-slate-900 text-white text-xs font-black flex items-center justify-center">5</span>
              Tính Sẵn Sàng Kỹ Thuật & Gián Đoạn Dịch Vụ
            </h2>
            <p>
              Nền tảng hoạt động trên hạ tầng đám mây và luôn nỗ lực duy trì độ ổn định cao nhất. Tuy nhiên, ban quản trị được miễn trừ trách nhiệm trong các trường hợp gián đoạn dịch vụ bất khả kháng, bao gồm nhưng không giới hạn ở: sự cố đường truyền mạng Internet quốc tế, mất điện diện rộng, bảo trì định kỳ của nhà cung cấp dịch vụ máy chủ, hoặc các cuộc tấn công từ chối dịch vụ (DDoS) từ bên ngoài.
            </p>
          </section>

        </div>

        {/* Bottom Actions */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/terms"
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            &larr; Xem Điều Khoản Dịch Vụ
          </Link>

          <Link
            href="/"
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black rounded-2xl shadow-xs transition-all"
          >
            Quay Về Trang Luyện Đề
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  );
}
