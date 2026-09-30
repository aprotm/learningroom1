# Tái Định Vị & Tối Giản Hóa Trang Chủ HSA Master

## Problem Statement
Làm thế nào để tinh gọn thông tin và tái cấu trúc trang chủ HSA Master từ một landing page nhồi nhét quá nhiều tính năng phân tán sang một giao diện học thuật điềm đạm, lấy **Phòng Luyện Thi Chuẩn HSA** làm trung tâm tuyệt đối và giới thiệu giá trị nền tảng một cách súc tích nhất?

---

## Recommended Direction
Chuyển đổi triệt để tư duy thiết kế từ **"Show Feature"** (khoe tính năng AI, thuật toán, mẹo thi vi mô) sang **"Core Practice & Clarity"** (tập trung vào hành động cốt lõi của thí sinh):

1. **Phòng Thi Thử Chuẩn HSA là Trung Tâm Tuyệt Đối (Hero Section)**:
   - Định danh quy chuẩn khảo thí: 150 câu hỏi · 195 phút · Thang điểm 150 · 3 phần thi độc lập.
   - Thao tác 1 chạm: Chọn nhanh tổ hợp Phần 3 (Tiếng Anh / KHTN / KHXH) và kích hoạt phòng thi ngay lập tức.
   - Loại bỏ hoàn toàn các banner streak gamification hoạt họa lòe loẹt gây phân tâm học sinh.

2. **Khái Quát Giá Trị Bằng 3 Trụ Cột Khảo Thí (Minimalist 3-Pillar Intro)**:
   - **Cấu Trúc Chuẩn Khảo Thí**: Mô phỏng 1:1 format đề thi ĐGNL ĐHQGHN với 3 phần độc lập làm trong 195 phút.
   - **Đánh Giá Năng Lực Toàn Diện**: Chấm điểm tự động trên thang 150, bóc tách tốc độ và độ chính xác từng phổ kỹ năng.
   - **Khắc Phục Điểm Mù**: Sổ tay thông minh tự động lưu vết câu sai, hỗ trợ rèn luyện lặp lại có chủ đích để triệt tiêu lỗi.

3. **Tách Bạch Phạm Vi (Separation of Concerns)**:
   - Các kỹ thuật giải toán chuyên sâu (như Sơ đồ V, kỹ thuật giải nhanh đạo hàm) và mục tiêu band điểm cụ thể (110+ HSA) được đưa về đúng vị trí trong mục **Khóa Học (`/courses`)** và **Bảng Tiến Độ Cá Nhân (`/dashboard`)**, không đưa lên làm marketing phân tán ở trang chủ.

---

## Key Assumptions to Validate
- [x] **Học sinh cần vào phòng thi ngay khi mở trang**: Kiểm chứng qua CTA nổi bật `[ Bắt đầu thi thử ngay ]` với tỷ lệ click cao hơn so với việc đọc nhiều đoạn giới thiệu dài.
- [x] **Giảm tải nhận thức (Cognitive Load)**: Tinh giảm số lượng badge từ 10+ xuống tối đa 2 badge cần thiết giúp học sinh tập trung ngay vào nhiệm vụ học tập.
- [x] **Tính tin cậy học thuật**: Giao diện tông màu slate-900 / blue-600 với viền mảnh chuẩn CleanShot/Linear tạo cảm giác nghiêm túc, chuẩn mực như phần mềm thi thật của Trung tâm Khảo thí ĐHQGHN.

---

## MVP Scope
- **Hero Hub**: Card tối giản `Thi Thử Chuẩn HSA (150 câu · 195 phút · Thang điểm 150)` với bộ chọn tổ hợp Phần 3 không dùng emoji hoạt hình.
- **Sprint Practice**: 2 ô luyện tập nhanh (15 phút phản xạ nhanh & 30 phút đọc hiểu ngữ liệu).
- **Mistake Review Card**: Ô dẫn trực tiếp đến Sổ tay lỗi sai kèm số câu tồn đọng.
- **3-Pillar Value Grid**: 3 card giới thiệu đơn giản, súc tích năng lực nền tảng.
- **Exam Bank**: Lưới đề thi mẫu xuất bản tinh gọn.

---

## Not Doing (and Why)
- **Không nhắc đến "Sơ đồ V" trên Trang Chủ**: Sơ đồ V là một phương pháp toán học cụ thể thuộc chuyên đề Khảo sát hàm số trong Khóa học, không đại diện cho toàn bộ kỳ thi gồm cả Văn học, Khoa học, Tiếng Anh.
- **Không đưa mục tiêu cụ thể "110 HSA" làm khẩu hiệu**: Mỗi học sinh có một mục tiêu riêng (90, 100, 110, 120+). Việc áp đặt con số 110 lên trang chủ gây cảm giác ép buộc và mang tính chất slogan quảng cáo thay vì công cụ khảo thí khách quan.
- **Không dùng emoji hoạt hình lòe loẹt hay hiệu ứng rung lắc (animate-ping)**: Giữ vững phong cách nghiêm túc, tạo sự tập trung tối đa cho người học.

---

## Open Questions & Continuous Evolution
- Có nên cho phép học sinh tùy chỉnh hiển thị "Lần thi gần nhất & điểm số" trực tiếp trên Hero nếu đã đăng nhập? (Đã quy hoạch vào Dashboard cá nhân để trang chủ luôn nhẹ nhàng và tải nhanh).
