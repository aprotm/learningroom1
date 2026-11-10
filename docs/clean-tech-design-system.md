# HỆ THỐNG THIẾT KẾ CLEAN TECH & LIGHT ACADEMIC (HSA DESIGN SYSTEM)

> **Áp dụng bắt buộc cho:** Toàn bộ giao diện người dùng trên nền tảng HSA Master (`/`, `/exams`, `/dashboard`, `/studio`, `QuestionRenderer`, `Header`, `Footer`).
> **Phương châm:** Khảo thí chuẩn mực – Hiện đại tinh giản – Tương phản WCAG AA – Tuyệt đối không màu mè, không hoạt hình, không rác thị giác.

---

## 1. BẢNG MÀU CHỦ ĐẠO (60-30-10 PALETTE)

| Phân Vùng | Tỉ Lệ | Mã Màu | Mục Đích Sử Dụng |
| :--- | :---: | :--- | :--- |
| **Nền Canvas & Bề mặt Thẻ** | **60%** | `#F8FAFC` (Slate 50)<br>`#FFFFFF` (Pure White) | Nền trang tổng thể và bề mặt thẻ câu hỏi (`.question-card`). Tạo cảm giác tờ giấy thi sáng rõ, thoáng mắt. |
| **Cấu trúc & Phân lớp** | **30%** | `#F1F5F9` (Slate 100)<br>`#E2E8F0` (Slate 200)<br>`#0F172A` (Slate 900) | Viền thẻ mảnh, thanh điều hướng (`Header`), nền tag/badge môn học, và màu chữ văn bản chính (`text-slate-900`). |
| **Điểm Nhấn Tương Phản** | **10%** | `#2563EB` (Blue 600)<br>`#10B981` (Emerald 500)<br>`#F59E0B` (Amber 500) | Nút hành động chính (`primary`), phương án đúng (`correct`), và cảnh báo bẫy sai lầm (`warning`). |

---

## 2. PHÂN ĐỊNH TRẠNG THÁI TƯƠNG TÁC (INTERACTION STATES)

Mọi thành phần tương tác (nút bấm, ô trắc nghiệm, liên kết) bắt buộc có 4 trạng thái thị giác rõ ràng:

### 2.1. Phương án trắc nghiệm (`.option-pill`)
1. **Mặc định (Idle):** Nền `#F8FAFC`, viền `1px solid #E2E8F0`, chữ `#334155`.
2. **Di chuột (Hover):** Nền `#F1F5F9`, viền `#CBD5E1`, con trỏ `pointer`.
3. **Đang chọn (Selected):** Viền `2px solid #2563EB`, nền `#EFF6FF`, chữ `#1E40AF`.
4. **Đáp án đúng (Correct):** Viền `2px solid #10B981`, nền `#ECFDF5`, chữ `#065F46`, kèm huy hiệu `✓ Đáp án đúng`.
5. **Đáp án sai (Incorrect - khi đối chiếu):** Viền `2px solid #EF4444`, nền `#FEF2F2`, chữ `#991B1B`, gạch ngang nhẹ.

---

## 3. NGUYÊN TẮC TYPOGRAPHY & ĐỘ ĐỌC (LEGIBILITY)

1. **Giới hạn 2 họ font duy nhất trên toàn hệ thống:**
   - **Font UI / Tiếng Việt:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
   - **Font Toán học (KaTeX & SVG):** `'Times New Roman', 'KaTeX_Main', serif`.
2. **Kích thước font tối thiểu:**
   - Cấm dùng chữ dưới `12px` cho bất kỳ nội dung đọc hiểu hay thông số nào.
   - Nội dung câu hỏi (`.question-text`): `16px`, `line-height: 1.7`.
   - Phương án trắc nghiệm (`.option-text`): `14.5px` - `15px`.
   - Chú thích và metadata: `12px` - `13px`, in hoa nhẹ hoặc `font-weight: 600`.
3. **Hiển thị công thức KaTeX:**
   - Tỉ lệ kích thước `1.12em` hài hòa với chữ tiếng Việt, màu chữ `#0F172A`.
   - Công thức hiển thị độc lập (`$$...$$`) luôn đặt trong khối cuộn ngang `overflow-x: auto`, cấm để công thức tràn ra ngoài mép màn hình mobile.

---

## 4. BỀ MẶT, VIỀN & ĐỔ BÓNG (SURFACE & SHADOW)

1. **Cấm viền đen dày và bóng đổ hoạt hình:**
   - Tuyệt đối không dùng `border-2 border-black` hay bóng đổ gắt `shadow-[4px_4px_0_#000]` (phong cách Brutalism/Retro hoạt hình không phù hợp với khảo thí học thuật).
2. **Đổ bóng đa tầng nhẹ nhàng (Ambient Shadow):**
   - Thẻ câu hỏi chuẩn: `background: #ffffff`, `border: 1px solid #E2E8F0`, `border-radius: 16px`, `box-shadow: 0 2px 4px rgba(0,0,0,0.02), 0 10px 20px -10px rgba(0,0,0,0.04)`.
   - Thanh điều hướng (`Header`): `bg-slate-100/90 border border-slate-200/80` co gọn trong dạng thanh viên thuốc nổi.
3. **Vùng chứa hình vẽ minh họa SVG:**
   - Nền trắng thuần `#ffffff`, viền mảnh `1px solid #CBD5E1`, bo góc `12px`.
   - Đệm viền (padding) tối thiểu `16px` ở mọi phía để chống chữ và nét vẽ sát mép viền.

---

## 5. CÔNG THỨC 3 TẦNG SƯ PHẠM (PEDAGOGICAL BOXES)

Khi trình bày lời giải và phân tích, tuân thủ đúng 3 khối nhận diện màu sắc:

1. **Khối Phương pháp (Màu Xanh Dương):**
   - Viền trái `3px solid #2563EB`, nền `#F8FAFC`.
   - Tiêu đề: `Phương pháp & Dấu hiệu nhận biết`.
2. **Khối Lời giải chi tiết (Màu Trắng/Xám Chuẩn):**
   - Nền trắng, từng bước tách bạch bằng gạch đầu dòng rõ ràng: `- Bước 1: ...`, `- Bước 2: ...`.
   - Mỗi biểu thức toán học đặt trên một dòng khối riêng `$$...$$`.
3. **Khối Cảnh báo bẫy sai lầm (Màu Hổ Phách - Amber Box):**
   - Viền trái `3px solid #F59E0B`, nền `#FFFBEB`, chữ `#92400E`.
   - Chỉ rõ lỗi kinh điển mà học sinh hay mắc (ví dụ: quên điều kiện xác định, nhầm lẫn giữa bội chẵn và bội lẻ).
