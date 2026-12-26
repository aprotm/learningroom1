# TÀI LIỆU CHUYỂN GIAO KIẾN TRÚC VÀ CẤU TRÚC HỆ THỐNG WEB
## HSA Master — Nền Tảng Thi Thử ĐGNL ĐHQGHN Chuẩn Hóa

> **Mục đích tài liệu:** Đóng gói toàn bộ kiến trúc kỹ thuật, cấu trúc thư mục, luồng dữ liệu (data flow), đặc tả mô hình đề thi (JSON Schema) và quy trình vận hành để phục vụ công tác chuyển giao công nghệ, phân định ranh giới giữa **Phát triển Kỹ thuật (Web Dev)** và **Biên tập Nội dung (Content Editor)**.
>
> **Điểm vào bắt buộc khi chuyển giao (Canonical Web Workflow):** Mọi kỹ sư và AI Agent tiếp nhận dự án **luôn mở trước** tệp sơ đồ tương tác [docs/architecture/hsa-web-workflow.html](architecture/hsa-web-workflow.html) (nguồn: `.archify/workflow-hsa-web-platform-20261217-204050/candidate.json`) để nắm toàn bộ luồng Thí sinh CBT, Auth/RBAC, Thông báo và Lưu trữ kèm tọa độ mã nguồn (`sources`).

---

## PHẦN 1: TỔNG QUAN CÔNG NGHỆ (TECH STACK)

| Lớp (Layer) | Công nghệ / Thư viện | Phiên bản | Vai trò kỹ thuật |
|---|---|---|---|
| **Core Framework** | Next.js (App Router, Turbopack) | `16.x` / `15.x` | Server Components, Server Actions, Route Handlers, Streaming SSR |
| **Language** | TypeScript | `5.x` | Strict Type-checking toàn bộ luồng dữ liệu đề thi và kết quả |
| **Styling** | Tailwind CSS + Lucide React | `v4` | Hệ thống thiết kế EdTech hiện đại, responsive đa thiết bị |
| **Math Typography** | KaTeX (ghim phiên bản `overrides`) | `0.16.47` | Render công thức Toán/Lý/Hóa, căn chỉnh trục phân số, vlist chính xác |
| **Math Markdown** | `remark-math` + `rehype-katex` | Latest | Parse Markdown chứa `$inline$` và `$$block$$` KaTeX |
| **Authentication** | Custom Session (Cookie HTTP-Only, JWT/bcrypt) | Internal | Bảo mật tài khoản thí sinh & phân quyền Quản trị viên (Admin) |
| **Data Storage** | Local JSON Exam Bank + SQLite DB Layer | Hybrid | Đề thi lưu theo file JSON cấu trúc; User/Attempt lưu cơ sở dữ liệu |
| **Hosting & CI/CD** | Vercel Serverless Platform + GitHub | Production | Auto-deploy mỗi khi push commit lên nhánh `main` |

---

## PHẦN 2: CẤU TRÚC THƯ MỤC DỰ ÁN (PROJECT DIRECTORY STRUCTURE)

```text
hsa-practice-platform/
├── data/
│   └── exams/                   # [QUAN TRỌNG CHO CONTENT TEAM] Kho file JSON đề thi
│       ├── dinh-luong-01.json   # Đề mẫu Tư duy Định lượng (Toán)
│       ├── dinh-tinh-01.json    # Đề mẫu Tư duy Định tính (Văn)
│       ├── tieng-anh-01.json    # Đề mẫu Tiếng Anh
│       └── khtn-01.json         # Đề mẫu Khoa học Tự nhiên
│
├── public/                      # Static assets (images, fonts, svgs)
│   └── uploads/                 # Ảnh câu hỏi, hình minh họa hình học, bảng biểu
│
├── src/
│   ├── actions/                 # Next.js Server Actions (Auth, Exam submission)
│   │   ├── auth.ts              # Đăng ký, đăng nhập, đăng xuất
│   │   └── exam.ts              # Nộp bài thi, chấm điểm tự động
│   │
│   ├── app/                     # App Router Pages & API Routes
│   │   ├── layout.tsx           # Root layout (Fonts, Meta, KaTeX CSS)
│   │   ├── page.tsx             # Trang chủ (Hero, Practice Hub, Tuyển tập đề)
│   │   ├── globals.css          # Global CSS, KaTeX font-size & rendering tuning
│   │   │
│   │   ├── (auth)/              # Cụm trang xác thực
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   │
│   │   ├── exams/page.tsx       # Kho đề thi (Bộ lọc môn, tìm kiếm, danh sách thẻ đề)
│   │   │
│   │   ├── dashboard/page.tsx   # Dashboard học sinh (Radar chart, KPI, Lịch sử thi)
│   │   │
│   │   ├── exam/                # [PHÒNG THI CBT - VÙNG BẢO MẬT CAO]
│   │   │   └── [id]/
│   │   │       ├── page.tsx     # Buồng thi chính thức
│   │   │       └── result/      # Bảng điểm, phân tích câu đúng/sai, lời giải
│   │   │
│   │   ├── admin/               # Cổng Quản Trị Hệ Thống (Dành cho Admin)
│   │   │   ├── (dashboard)/
│   │   │   │   ├── exams/       # Quản lý xuất bản đề thi
│   │   │   │   ├── questions/   # Ngân hàng câu hỏi & Bộ chỉnh sửa chi tiết
│   │   │   │   └── import/      # Công cụ Upload & Validate file JSON đề thi
│   │   │   └── layout.tsx
│   │   │
│   │   ├── api/                 # REST Endpoints
│   │   │   ├── exams/
│   │   │   │   ├── start-practice/ # API tạo phiên thi động (Full HSA hoặc Chuyên đề)
│   │   │   │   └── route.ts
│   │   │   └── questions/
│   │   │
│   │   └── (legal)/             # Các trang pháp lý & điều khoản
│   │       ├── disclaimer/page.tsx # Tuyên bố miễn trừ trách nhiệm
│   │       ├── terms/page.tsx      # Điều khoản dịch vụ
│   │       └── privacy/page.tsx    # Chính sách bảo mật
│   │
│   ├── components/              # Hệ thống Component React UI
│   │   ├── layout/
│   │   │   ├── Header.tsx       # Thanh điều hướng Glassmorphism, role switcher
│   │   │   └── Footer.tsx       # Footer 4 cột đồng bộ nhận diện thương hiệu
│   │   │
│   │   ├── home/
│   │   │   └── StudentPracticeHub.tsx # 1-Click Launcher (Đề Full 3 Phần & 4 Phân môn)
│   │   │
│   │   ├── exam/                # Component phòng thi
│   │   │   ├── ExamEngine.tsx   # Cỗ máy thi CBT: State machine, timer, autosave
│   │   │   ├── QuestionRenderer.tsx # Render câu hỏi trắc nghiệm / điền số, KaTeX, ảnh
│   │   │   ├── ExamCard.tsx     # Thẻ đề thi (Cover 16:9, modal preview)
│   │   │   ├── ExamPreviewModal.tsx # Xem trước cấu trúc đề thi
│   │   │   ├── QuestionNavigator.tsx # Lưới câu hỏi 1-150 câu
│   │   │   ├── SharedContext.tsx # Hiển thị bài đọc chung cho chùm câu hỏi
│   │   │   └── AntiCheatWrapper.tsx # Chống copy, chống devtools, cảnh báo rời màn hình
│   │   │
│   │   ├── dashboard/
│   │   │   ├── StudentDashboardView.tsx # Giao diện chính Dashboard học sinh
│   │   │   └── RadarCompetencyChart.tsx # Biểu đồ mạng nhện năng lực 8 phân môn
│   │   │
│   │   └── admin/               # Component quản trị
│   │       ├── AdminSidebar.tsx
│   │       └── QuestionEditModal.tsx # Form sửa câu hỏi, đáp án, ảnh & KaTeX live preview
│   │
│   ├── lib/                     # Utilities & Business Logic
│   │   ├── auth.ts              # Session decoder, verify quyền
│   │   ├── db.ts                # Database connector (SQLite/Users/Attempts)
│   │   ├── examService.ts       # Đọc, ghi và parse file JSON từ `data/exams`
│   │   ├── examGenerator.ts     # Trộn đề thi động theo ma trận HSA 2025–2026
│   │   └── latexHelper.ts       # Chuẩn hóa cú pháp KaTeX, fix backslash escape
│   │
│   └── types/                   # Định nghĩa Type Definitions (TypeScript)
│       ├── exam.ts              # Schema cấu trúc Đề thi, Câu hỏi, Lựa chọn
│       └── user.ts              # Schema User, Session, Lượt thi, Điểm số
│
├── tests/                       # Automated Test Suite
│   └── katex-regression.test.js # Test hồi quy render KaTeX 6/6 kịch bản
└── package.json                 # Dependencies & KaTeX overrides
```

---

## PHẦN 3: ĐẶC TẢ DỮ LIỆU ĐỀ THI (EXAM DATA CONTRACT FOR CONTENT TEAM)

Đây là chuẩn giao tiếp duy nhất giữa **Tool xuất đề / Team biên tập** và **Web System**. Mọi file JSON đặt trong thư mục `data/exams/` hoặc import qua cổng `/admin/import` phải tuân theo cấu trúc này:

### 1. Cấu trúc Đề thi (Exam File JSON)
```json
{
  "id": "dinh-luong-01",
  "title": "Đề Khảo Thí Tư Duy Định Lượng Số 01",
  "description": "Đề thi gồm 50 câu môn Toán: 35 câu trắc nghiệm và 15 câu điền số.",
  "durationMinutes": 75,
  "totalQuestions": 50,
  "sectionsCount": 1,
  "category": "quantitative",
  "isPublished": true,
  "sections": [
    {
      "id": "sec-01",
      "title": "Phần 1: Tư duy Định lượng (Toán học)",
      "timeLimitMinutes": 75,
      "questionsCount": 50,
      "contexts": [],
      "questions": []
    }
  ]
}
```

### 2. Định dạng Câu hỏi Trắc nghiệm (Multiple Choice)
```json
{
  "id": "q-001",
  "orderNumber": 1,
  "type": "multiple_choice",
  "stem": "Cho hàm số $y = \\frac{2x+1}{x-1}$. Tiệm cận đứng của đồ thị hàm số là đường thẳng:",
  "imageUrl": null,
  "options": [
    { "key": "A", "text": "$x = 1$", "imageUrl": null },
    { "key": "B", "text": "$x = 2$", "imageUrl": null },
    { "key": "C", "text": "$y = 2$", "imageUrl": null },
    { "key": "D", "text": "$x = -1$", "imageUrl": null }
  ],
  "correctAnswers": ["A"],
  "explanation": "Ta có $\\lim_{x \\to 1^+} y = +\\infty \\Rightarrow x = 1$ là tiệm cận đứng.",
  "subject": "Toán học",
  "difficulty": "nhan_biet"
}
```

### 3. Định dạng Câu hỏi Điền Đáp Số (Fill-in-the-blank)
```json
{
  "id": "q-036",
  "orderNumber": 36,
  "type": "fill_in_the_blank",
  "stem": "Tìm giá trị nhỏ nhất của hàm số $f(x) = x^2 - 4x + 7$ trên đoạn $[0; 3]$.",
  "imageUrl": null,
  "options": [],
  "correctAnswers": ["3"],
  "explanation": "Ta có $f'(x) = 2x - 4 = 0 \\Leftrightarrow x = 2 \\in [0; 3]$. $f(0) = 7$, $f(2) = 3$, $f(3) = 4$. Vậy $\\min = 3$.",
  "subject": "Toán học",
  "difficulty": "van_dung"
}
```

### 4. Định dạng Chùm Câu Hỏi Có Bài Đọc Chung (Reading Context)
```json
{
  "contexts": [
    {
      "id": "ctx-ngu-van-01",
      "title": "Đọc văn bản sau và trả lời từ câu 1 đến câu 5",
      "passage": "Nội dung đoạn trích văn học hoặc bài đọc hiểu tiếng Anh tại đây..."
    }
  ],
  "questions": [
    {
      "id": "q-01",
      "contextId": "ctx-ngu-van-01",
      "stem": "Nội dung chính của đoạn văn thứ nhất là gì?",
      "..." : "..."
    }
  ]
}
```

---

## PHẦN 4: NGUYÊN TẮC BIÊN SOẠN TOÁN & LATEX (KATEX RULES)

1. **Inline Math:** Đặt trong dấu `$` đơn, ví dụ: `$x^2 + 2x - 3 = 0$`, `$\\frac{a}{b}$`.
2. **Block Math:** Đặt trong cặp `$$` kép để xuống dòng căn giữa:
   ```markdown
   $$I = \int_{0}^{1} x e^x dx$$
   ```
3. **Ký tự thoát Backslash (`\`) trong JSON:**
   - Trong file `.json`, mỗi dấu gạch chéo phải viết kép: `\\frac`, `\\sqrt`, `\\le`, `\\ge`, `\\alpha`.
   - Tool tự động lọc đề bằng Python chỉ cần gọi `json.dump(..., ensure_ascii=False)` là tự động chuẩn hóa.
4. **Tránh thẻ HTML lồng sai:** Không dùng `<sup>`, `<sub>` trộn lẫn với KaTeX; hãy dùng thuần ký hiệu LaTeX `$x^2$` và `$x_1$`.

---

## PHẦN 5: CÁC LUỒNG VẬN HÀNH CHÍNH (KEY RUNTIME WORKFLOWS)

> **Sơ đồ tương tác chuẩn (Canonical Workflow):** Xem bản đầy đủ kèm tọa độ mã nguồn (`sources`), phân luồng Thông báo và cổng RBAC tại [docs/architecture/hsa-web-workflow.html](architecture/hsa-web-workflow.html).

```mermaid
flowchart TD
    A["Thí Sinh / Khách"] --> B["Trang Chủ / Hub Luyện Đề"]
    B -->|"Lựa chọn 1"| C["Vào Làm Đề Full 150 Câu (195p)"]
    B -->|"Lựa chọn 2"| D["Luyện Nhanh Phân Môn (50c)"]
    B -->|"Lựa chọn 3"| E["Kho Đề Mẫu Xuất Bản (/exams)"]
    
    C --> F["ExamEngine (Buồng thi CBT)"]
    D --> F
    E --> F
    
    F --> G["Timer độc lập từng phần"]
    F --> H["Autosave câu trả lời"]
    F --> I["Nộp bài (Submit)"]
    
    I --> J["Chấm điểm tự động thang 150"]
    J --> K["Trang Kết Quả & Sổ Tay Lỗi Sai"]
    K --> L["Lưu Lịch Sử & Vẽ Radar Năng Lực"]
```

---

## PHẦN 6: HƯỚNG DẪN DÀNH CHO TEAM BIÊN TẬP NỘI DUNG (CONTENT CHAT)

Khi bạn mở đoạn chat riêng để biên tập nội dung, bạn chỉ cần đưa thông tin theo các nguyên tắc sau:
1. **Nhiệm vụ đoạn chat mới:**
   - Chuyển đổi đề thô (Word / PDF / Ảnh OCR) thành cấu trúc JSON chuẩn ở **Phần 3**.
   - Kiểm tra và sửa lỗi công thức Toán LaTeX (đảm bảo không thiếu dấu ngoặc, đúng cú pháp).
   - Kiểm tra tính duy nhất của đáp án (câu trắc nghiệm phải có đúng 1 đáp án trong `correctAnswers: ["A"]`, câu điền số phải là số nguyên hoặc thập phân chuẩn).
   - Đặt đường dẫn ảnh vào thư mục `public/uploads/` (nếu câu hỏi có hình minh họa).
2. **Quy tắc nghiệm thu file đề:**
   - Đề Full HSA: Đúng 150 câu (50 Toán + 50 Văn + 50 Tổ hợp).
   - Đề Phân môn: Đúng 50 câu.
   - Thử import trực tiếp tại route `/admin/import` trên web. Nếu hệ thống báo xanh: *"Hợp lệ 100%"* là hoàn thành.
