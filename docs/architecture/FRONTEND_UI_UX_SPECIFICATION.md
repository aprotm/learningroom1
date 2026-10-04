# TÀI LIỆU ĐẶC TẢ KIẾN TRÚC FRONTEND, UI/UX & CẤU TRÚC HỆ THỐNG HSA MASTER
> **Dành cho:** Đội ngũ Kỹ thuật Frontend (Frontend Engineering Team)  
> **Phiên bản:** v2.0 (Chuẩn hóa Kiến trúc Thông tin & Trải nghiệm Người học)  
> **Trạng thái:** Production-Ready & Frozen Standard

---

## 1. TÔN CHỈ THIẾT KẾ & ĐỊNH HƯỚNG SẢN PHẨM (CORE PRODUCT & DESIGN PHILOSOPHY)

### 1.1. Khái Niệm Sản Phẩm
**HSA Master** là hệ thống luyện thi và khảo thí chuẩn hóa đánh giá năng lực ĐHQGHN (HSA), tập trung vào:
- **Tư duy Định lượng (Toán học)**
- **Tư duy Định tính (Ngữ văn - Ngôn ngữ)**
- **Khoa học Tự nhiên & Xã hội / Tiếng Anh**

### 1.2. Triết Lý Cốt Lõi: "State-First, Not Feature-Show"
- **Không phải:** Một landing page nhồi nhét 10+ banner tiếp thị tính năng ("Chúng tôi có AI, Spaced Repetition, Streak, Rank SSS, Radar...").
- **Mà là:** Một hệ thống thông minh trả lời ngay cho thí sinh 3 câu hỏi sống còn trong vòng 5 giây:
  1. *Tôi đang ở đâu trong lộ trình HSA?* (Mục tiêu 110+, điểm hiện tại, điểm yếu nhất).
  2. *Hôm nay tôi nên làm gì tiếp theo?* (Next Best Action: Củng cố 1 lỗ hổng cụ thể).
  3. *Làm thế nào để vào phòng thi chuẩn ngay lập tức?* (1 click vào thi 150 câu chuẩn hoặc Sprint 15p).

### 1.3. Phong Cách Thị Giác (Aesthetic Standard)
- Lấy cảm hứng từ chuẩn mực **CleanShot X**, **Linear**, **Apple Studio**:
  - Nền trắng/xám trung tính sạch sẽ (`#F8FAFC` / `#FFFFFF`), độ tương phản văn bản cao (`#0F172A`).
  - Đường viền mỏng tinh tế (`border-slate-200/80`), bóng đổ mềm mại (`shadow-xs` / `shadow-sm`).
  - Nút bấm hành động chính (Primary Action) màu xanh Electric Blue (`#2563EB`) kèm bo góc tròn mềm (`rounded-2xl`).
  - Giảm 60-70% các dải màu gradient sặc sỡ và nhấp nháy không mang ý nghĩa ngữ nghĩa (semantic).

---

## 2. KIẾN TRÚC PHÂN CẤP THÔNG TIN 4 TẦNG (4-TIER INFORMATION ARCHITECTURE)

```mermaid
graph TD
    A["TẦNG 1: CORE ACTION<br/>(Việc nên làm hôm nay - Next Best Action Card)"] --> B["TẦNG 2: LEARNING STATE<br/>(Mục tiêu 110+, 3 Trụ cột Năng lực, Lịch sử thi)"]
    B --> C["TẦNG 3: CORE ACTIVITIES<br/>(Thi Thử 150 câu, Sprint 15p, Đọc hiểu 30p, Sổ lỗi)"]
    C --> D["TẦNG 4: UNDERLYING INTELLIGENCE<br/>(AI Ops, Đồ thị kỹ năng DAG, Spaced Repetition, Leak Scanner)"]
```

1. **Tầng 1 — Core Action**: Ngay đầu Dashboard là 1 thẻ duy nhất nổi bật: `🎯 VIỆC NÊN LÀM HÔM NAY`. Gợi ý bài luyện 10 câu đúng vào kỹ năng đang sai nhiều nhất gần đây.
2. **Tầng 2 — Learning State**: Thanh tiến độ mục tiêu điểm thi (ví dụ: `94 / 110 HSA`), thanh % của 3 trụ cột (Định lượng, Định tính, Khoa học/Tiếng Anh) và 3 kết quả thi gần nhất.
3. **Tầng 3 — Core Activities**: Các lối vào hành động chính: Vào thi đề Full 150 câu, Luyện nhanh 15 phút, Luyện đọc hiểu 30 phút, Ôn tập câu hỏi cần củng cố.
4. **Tầng 4 — Underlying Intelligence**: Toàn bộ thuật toán AI, phân tích xác suất, truy vết lỗ hổng tri thức, kiểm tra rò rỉ đáp án hoạt động **ngầm** phía sau để nuôi dữ liệu cho Tầng 1–3, tuyệt đối **không** tạo thành các banner tiếp thị đập vào mắt người dùng.

---

## 3. CẤU TRÚC ĐIỀU HƯỚNG & HỆ THỐNG TRANG (ROUTING & VIEW SPECIFICATIONS)

Cấu trúc URL dựa trên **Next.js 16 App Router** đặt tại `src/app/`:

| Tuyến đường (Route) | Mục đích | Thành phần chính | Quyền truy cập |
| :--- | :--- | :--- | :--- |
| `/` | Trang chủ & Luyện tập nhanh | `StudentPracticeHub`, `Header`, `Footer` | Public / Học sinh |
| `/exams` | Danh mục toàn bộ kho đề thi | `ExamCard`, Bộ lọc phân loại đề thi | Public / Học sinh |
| `/exam/[id]` | Phòng thi thời gian thực | `ExamEngine`, `QuestionRenderer`, `ResultSummary` | Học sinh |
| `/dashboard` | Bảng điều khiển tiến độ cá nhân | `NextBestActionCard`, `RadarCompetencyChart` | Học sinh (Auth) |
| `/mistakes` | Sổ tay câu hỏi cần củng cố | `MistakeNotebook`, Thẻ câu hỏi gập mở | Học sinh (Auth) |
| `/courses` | Thư viện chuyên đề bổ trợ | `CoursesCatalogClient`, `LessonRenderer` | Học sinh |
| `/admin/*` | Cổng Quản trị Khảo thí | `AdminSidebar`, `AdminHeader`, Ingest Gate | Quản trị viên (RBAC) |

---

## 4. CHI TIẾT CÁC MÀN HÌNH CHỦ ĐẠO TỪ A-Z

### 4.1. Global Header & Navigation (`src/components/layout/Header.tsx`)
- **Nguyên tắc**: Trả lời đúng 3 câu hỏi: *Tôi đang ở đâu? Đi đâu tiếp? Tài khoản của tôi ở đâu?*
- **Thanh điều hướng**: Gồm đúng 3 mục văn bản tối giản, không chứa icon màu mè:
  1. `Trang Chủ` (`/`)
  2. `Thi Thử` (`/exams`)
  3. `Tiến Độ` (`/dashboard`)
- **Góc phải**: Hợp nhất toàn bộ điều khiển vào **User Avatar Dropdown** (`UserDropdown.tsx`):
  - Hiển thị: Avatar + Tên thí sinh + Nhãn vai trò (`Học sinh` hoặc `Quản trị viên`).
  - Menu xổ xuống: `Bảng tiến độ cá nhân`, `Cài đặt`, `Chuyển sang Cổng Quản Trị` (nếu là Admin), `Đăng xuất`.
- **Mobile Bottom Navigation** (`MobileBottomNav.tsx`): Thanh bar cố định dưới cùng màn hình điện thoại với 3 tab tương ứng, chiều cao đạt chuẩn cảm ứng (h-14, ngón tay cái dễ chạm).

---

### 4.2. Trang Chủ & Luyện Tập Nhanh (`src/components/home/StudentPracticeHub.tsx`)
1. **Hero Card (Phòng Thi Chuẩn HSA)**:
   - Nền tối cao cấp (`from-slate-950 via-slate-900 to-indigo-950`), viền `border-slate-800`.
   - Tiêu đề: `Thi Thử Chuẩn HSA (150 câu · 195 phút · Thang điểm 150)`.
   - Nút lựa chọn Tổ hợp Phần 3: Segmented Tab nhỏ gọn (Tổ hợp 1: Tiếng Anh / Tổ hợp 2: KHTN / Tổ hợp 3: KHXH).
   - 1 CTA chính: `[ Bắt đầu thi thử ngay ]` (Electric Blue).
   - Liên kết phụ: `Xem toàn bộ kho đề →` trỏ tới `/exams`.
2. **Luyện Tập Nhanh Hôm Nay (Quick Practice Tiles)**:
   - **Thẻ 1**: `⚡ 15 phút · Phản xạ nhanh (15 câu)` — Rèn tốc độ bấm máy và xử lý đề.
   - **Thẻ 2**: `📖 30 phút · Đọc hiểu ngữ liệu (chùm câu)` — Luyện các đoạn trích văn học, bài báo khoa học và chùm câu hỏi con.
3. **Thẻ Câu Hỏi Cần Củng Cố**:
   - Hiển thị số lượng câu đang làm sai (ví dụ: `7 câu cần ôn tập`) kèm nút dẫn trực tiếp vào `/mistakes`.

---

### 4.3. Phòng Thi Thử Chuẩn HSA (`src/app/exam/[id]/page.tsx` & `ExamEngine.tsx`)
1. **Thanh Header Phòng Thi (Top Examination Bar)**:
   - Tên đề thi + Badge tiến độ làm bài (ví dụ: `Đã làm: 42/150 câu`).
   - Đồng hồ đếm ngược (Countdown Timer) hiển thị định dạng `hh:mm:ss`, chuyển sang màu cam/đỏ khi còn dưới 10 phút.
   - Nút `Nộp bài sớm` kèm Modal xác nhận cảnh báo các câu chưa chọn đáp án.
2. **Khu vực Trình bày Câu hỏi (Center Canvas)**:
   - Số thứ tự câu hỏi lớn, rõ ràng.
   - Hỗ trợ câu hỏi đơn, câu hỏi chùm có ngữ liệu chung (`StimulusCluster`), và câu hỏi có hình ảnh riêng cho từng phương án (`OptionImage`).
   - Các phương án A, B, C, D hiển thị dạng thẻ chọn radio kích thước lớn, tương tác hover/active mượt mà.
   - Đối với câu hỏi điền số: Hộp nhập liệu lớn, tự động nhận diện dấu phẩy/chấm và phân số.
3. **Lưới Điều Hướng Câu Hỏi (Question Grid Palette)**:
   - Panel bên phải (hoặc ngăn kéo trượt trên điện thoại): Hiển thị lưới nút tròn 1–50 (hoặc 1–150).
   - Mã màu trạng thái:
     - Xám viền: Chưa làm.
     - Xanh dương: Đã chọn đáp án.
     - Viền vàng/cờ: Đã đánh dấu cần xem lại (Flag for review).
     - Đang chọn: Viền đen đậm nổi bật.
4. **An toàn Khảo thí (Zero Client-Side Leak)**:
   - API trả về dữ liệu đề thi đã qua hàm `sanitizeExamForClient`: Toàn bộ `correctAnswerId`, `explanation`, `keyImageUrl` bị triệt tiêu 100% ở phía server, chặn đứng hành vi gian lận Inspect Element / DevTools.

---

### 4.4. Sổ Lỗi Sai Thông Minh (`src/components/mistakes/MistakeNotebook.tsx`)
- **Tiêu đề tĩnh & Nhã nhặn**: "Câu hỏi cần củng cố — Các câu bạn làm sai được tự động lưu trữ để ôn tập theo mức độ thành thạo."
- **Thanh trạng thái 1 dòng**:
  `X câu cần củng cố · Y câu đã khắc phục · Z tổng số câu sai`
- **Bộ lọc Trạng thái**: Các nút pill tối giản: `[ Tất cả ]`, `[ Cần ôn ]`, `[ Đã thành thạo ]`.
- **Thẻ Câu Hỏi Dạng Accordion (Collapsible)**:
  - Mặc định chỉ hiển thị tóm tắt ngắn: Mã câu, Môn, Lần sai gần nhất, Nút mở rộng.
  - Khi bấm mở: Hiển thị đầy đủ đề bài, công thức toán KaTeX, đáp án thí sinh đã chọn sai, lời giải chi tiết và nút `[ Đánh dấu đã thành thạo ]`.
  - Có chế độ `[ Luyện tập lại ]` để làm lại trực tiếp câu sai mà không nhìn trước đáp án.

---

### 4.5. Bảng Điều Khiển Năng Lực Học Sinh (`src/components/dashboard/StudentDashboardView.tsx`)
- **Tầng 1 (Core Action)**: Thẻ `NextBestActionCard.tsx` hiển thị duy nhất kỹ năng yếu nhất cần khắc phục kèm nút `[ Bắt đầu luyện ngay (10 câu) ]`.
- **Tầng 2 (Learning State)**:
  - Thước đo Mục tiêu HSA: Điểm hiện tại / Mục tiêu (ví dụ: `94 / 110`) với thanh progress bar chuyển tiếp mượt.
  - Ba Trụ Cột: Toán học (Định lượng), Ngữ văn (Định tính), Khoa học/Tiếng Anh (Tự chọn).
  - Biểu đồ mạng nhện (`RadarCompetencyChart.tsx`): 15 chiều năng lực khảo thí chuẩn HSA.
  - Lịch sử thi gần đây: Danh sách các bài thi đã làm, điểm số đạt được, thời gian hoàn thành.

---

### 4.6. Cổng Quản Trị & Kiểm Soát Khảo Thí (`src/app/admin/*`)
Hệ thống quản trị kiến trúc Hexagonal phân quyền RBAC 5 role chặt chẽ:
1. **Quản lý Câu hỏi & Đề thi**: Thêm, sửa, lint chất lượng câu hỏi, xem trước công thức LaTeX.
2. **Cổng Nhập Liệu (Ingestion Gate - MUST-1 & MUST-2)**:
   - Thẩm định gói đề từ `HSA_EXAM_TOOL` qua 5 rào cản bất khả xâm phạm (Đủ 50/50 câu, 0 phần tử lỗi `FAILED_*`, khớp ảnh 2 chiều, xác thực SHA-256).
   - Bộ quét rò rỉ đáp án tự động cách ly ảnh có khoanh bút đỏ hoặc tick xanh.
3. **Động cơ Chấm lại (Regrading Engine - MUST-8)**:
   - Phúc khảo và đính chính đáp án hàng loạt bằng việc sinh bản ghi `ScoreRevision` cộng thêm, không bao giờ ghi đè lên snapshot lịch sử của thí sinh.
4. **Sổ Cái Audit Bất Biến (Hash-Chained Audit Log - MUST-5)**:
   - Toàn bộ hành động quản trị được băm SHA-256 móc xích với bản ghi trước, tự động kiểm tra toàn vẹn chuỗi `verifyChainIntegrity()`.

---

## 5. QUY CHUẨN DESIGN SYSTEM, BẢNG MÀU & TOÁN HỌC (DESIGN TOKENS)

### 5.1. Bảng Màu Ngữ Nghĩa (Semantic Color Palette)
Tuyệt đối tuân thủ bảng màu semantic sau, không tùy tiện sinh thêm mã màu hex ngoài danh mục:

| Ý nghĩa | Tên Token | Mã Hex Tailwind | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| **Neutral Base** | `slate-50` / `white` | `#F8FAFC` / `#FFFFFF` | Nền trang, nền thẻ card, bề mặt UI |
| **Neutral Text** | `slate-900` / `slate-600` | `#0F172A` / `#475569` | Tiêu đề chính, văn bản giải thích |
| **Primary Action**| `blue-600` / `blue-500` | `#2563EB` / `#3B82F6` | Nút hành động chính, trạng thái đang chọn |
| **Success** | `emerald-600` / `green-600`| `#059669` / `#16A34A` | Đáp án đúng, trạng thái đã thành thạo |
| **Warning** | `amber-500` / `amber-600`| `#F59E0B` / `#D97706` | Cảnh báo thời gian, câu hỏi cần chú ý |
| **Error** | `red-600` / `red-500` | `#DC2626` / `#EF4444` | Đáp án sai, lỗi hệ thống, rò rỉ đáp án |
| **Accent Intel** | `purple-600` | `#9333EA` | Biểu tượng gợi ý học tập, năng lực AI |

### 5.2. Tiêu Chuẩn Hiển Thị Công Thức Toán (KaTeX Typography Standard)
Toán học là "linh hồn" của nền tảng HSA. Đội ngũ frontend cần tuân thủ nghiêm ngặt cấu hình tại `src/lib/latexHelper.ts` và `src/app/globals.css`:
- **Chống chèn ép phân số & căn thức**: Các phân số độc lập tự động nâng cấp sang `\dfrac` để bảo toàn khoảng cách tử - mẫu, ngăn hiện tượng số mũ mẫu số đè lên dấu căn thức.
- **Phân số trong số mũ/chỉ số dưới**: Giữ nguyên `\frac` cỡ nhỏ để không làm vỡ baseline dòng chữ.
- **Bảng xét dấu & biến thiên**: Chuẩn hóa cú pháp `\begin{array}` với căn lề cột hoàn hảo giữa dòng $x$, $f'(x)$ và các điểm cực trị $-\infty, -1, 0, 2, +\infty$.
- **Tự động bọc công thức**: Nhận diện các phân số hoặc biểu thức toán trần chưa có dấu `$` để tự động bọc thẻ KaTeX, không để rơi rớt code thô ra giao diện người dùng.

---

## 6. DANH SÁCH "NOT DOING" (NGHIÊM CẤM THỰC HIỆN)

Để giữ vững đẳng cấp của một hệ thống khảo thí chuẩn mực và tránh suy thoái thành "AI-slop", đội ngũ Frontend cam kết:

1. ❌ **KHÔNG** đặt banner quảng cáo tính năng bừa bãi trên màn hình chính (không tạo các dải thông báo "chúng tôi có AI đỉnh cao", "hệ thống độc quyền").
2. ❌ **KHÔNG** sử dụng hệ thống huy hiệu xếp hạng game phi thực tế (như rank SSS, Kim cương, Tập sự) làm loãng sự tập trung ôn luyện nghiêm túc của học sinh.
3. ❌ **KHÔNG** ghi đè điểm số trực tiếp trong các snapshot thi lịch sử khi phúc khảo đề (bắt buộc dùng cơ chế cộng thêm `ScoreRevision`).
4. ❌ **KHÔNG** nhúng bất kỳ đáp án đúng nào vào thuộc tính HTML hoặc biến JS trong phòng thi trước khi thí sinh nộp bài.
5. ❌ **KHÔNG** tự ý lưu trữ dữ liệu hoặc đồng bộ mã nguồn sang ổ `C:` (chỉ duy trì tại `E:` và backup `D:`).
6. ❌ **KHÔNG** nuốt lỗi khi render KaTeX (nếu công thức lỗi cú pháp, hiển thị thẻ cảnh báo để bộ phận học thuật kịp thời phát hiện và biên tập lại).

---

## 7. CHECKLIST NGHIỆM THU DÀNH CHO FRONTEND DEVELOPER

- [ ] Header chuẩn 3 liên kết, không có chữ "Khảo thí 2025-2026" hay icon màu trong menu.
- [ ] Phòng thi mở mượt mà trong dưới 1 giây, công thức toán hiển thị sắc nét, không bị giật layout.
- [ ] Thẻ câu hỏi trong sổ lỗi mở gập êm ái, hỗ trợ xem lời giải và luyện tập tức thì.
- [ ] Responsive 100% trên cả 3 breakpoint: Mobile (375px+), Tablet (768px+), Desktop (1280px+).
- [ ] Toàn bộ 17 test suites kiểm thử tự động của hệ thống duy trì trạng thái 100% Green (`node --test tests/*.test.js`).
