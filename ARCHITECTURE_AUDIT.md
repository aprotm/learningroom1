# BÁO CÁO KIỂM TOÁN KIẾN TRÚC & HẠ TẦNG (ARCHITECTURE AUDIT)
**Dự Án:** Nền tảng Đánh Giá Năng Lực HSA Master (ĐHQGHN)  
**Giai Đoạn:** PHASE 0 — Audit & Foundation  
**Vai Trò:** Senior Product Engineer + Backend Architect + Technical Product Manager  
**Ngày Lập:** 18/09/2026  

---

## 1. Kiến Trúc Hệ Thống Hiện Tại (Current Architecture)

### 1.1. Tổng quan Công nghệ (Stack)
* **Frontend:** Next.js 16.3.0 (App Router), React 19.2.8, Tailwind CSS v4, Lucide Icons, Framer Motion (13.0.0).
* **Toán học & Markdown:** KaTeX `0.16.47` (ghim cố định theo tiêu chuẩn chống vỡ cấu trúc inline strut), `react-markdown`, `remark-math`, `rehype-katex`, `rehype-raw`.
* **Backend Runtime:** Next.js API Routes (Node.js runtime), Server Actions (`src/actions/auth.ts`).
* **Authentication:** Custom JWT (`jose` HMAC-SHA256) lưu trữ trong HTTP-Only cookie (`hsa_auth_session`). Mật khẩu băm bằng `bcryptjs` (salt 10).
* **Storage / Database Layer:** **Chế độ Fallback Cục bộ (Local Filesystem)** là nguồn dữ liệu thực tế đang hoạt động 100%. Firebase Admin SDK được tích hợp dưới dạng tùy chọn (optional) và hiện **CHƯA ĐƯỢC CẤU HÌNH** trong môi trường chạy.

### 1.2. Phân cấp Thư mục
```
E:/hsa-practice-platform/
├── src/
│   ├── app/                    # Next.js App Router (Giao diện + API Routes)
│   │   ├── api/
│   │   │   ├── admin/          # API sao chép ảnh, health check, migrate Firebase
│   │   │   ├── auth/           # Đăng nhập, đăng ký, phiên làm việc
│   │   │   ├── exams/          # Lấy đề, sinh đề tự động, bắt đầu luyện tập
│   │   │   └── questions/      # Truy vấn ngân hàng câu hỏi
│   │   ├── exam/[id]/          # Phòng luyện thi trực tuyến CBT
│   │   ├── exams/              # Danh mục kho đề thi
│   │   ├── dashboard/          # Hồ sơ năng lực học sinh
│   │   └── mistakes/           # Sổ tay lỗi sai thông minh (Spaced Repetition)
│   ├── components/
│   │   ├── exam/               # ExamEngine, QuestionRenderer, Timer, ExamNavigator...
│   │   ├── dashboard/          # StudentDashboardView, RadarCompetencyChart...
│   │   └── home/               # StudentPracticeHub (Bento Grid)
│   ├── data/
│   │   ├── db/                 # CƠ SỞ DỮ LIỆU CỤC BỘ (JSON)
│   │   │   ├── question_bank.json  (~1.07 MB, ~450+ câu hỏi)
│   │   │   ├── users.json          (Tài khoản người dùng & hash)
│   │   │   ├── attempts.json       (Lịch sử làm bài thi)
│   │   │   └── audit_logs.json     (Nhật ký bảo mật hệ thống)
│   │   └── exams/              # 5 file đề mẫu JSON cố định (150 câu chuẩn hóa)
│   └── lib/                    # Core logic: db.ts, questionBankService.ts, auth.ts...
└── public/exams/               # Ảnh tĩnh sơ đồ/đồ thị câu hỏi (De_0001, De_0002...)
```

---

## 2. Luồng Dữ Liệu Hiện Tại (Current Data Flow)

```
[Thí sinh / Trình duyệt]
       │
       ▼ (1. Yêu cầu tải đề)
[Next.js Server: /exam/[id]]
       │
       ▼ (2. Đọc đề từ RAM cache hoặc disk)
[src/lib/examService.ts] ──> [src/data/exams/*.json hoặc src/data/db/question_bank.json]
       │
       ▼ (3. Trả về toàn bộ Exam JSON bao gồm CẢ ĐÁP ÁN & LỜI GIẢI!)  <-- [LỖ HỔNG P0]
[Client: ExamEngine.tsx]
       │
       ▼ (4. Thí sinh thao tác: chọn đáp án, đổi câu, gắn cờ)
[localStorage: hsa_exam_state_{id}] (Tự động lưu tạm trên trình duyệt)
       │
       ▼ (5. Bấm nộp bài)
[Client: ResultSummary.tsx] (TỰ TÍNH ĐIỂM TRÊN TRÌNH DUYỆT!)        <-- [LỖ HỔNG P0]
       │
       ▼ (6. Gửi điểm tự tính lên Server Action)
[Server Action: saveExamAttemptAction] ──> [src/data/db/attempts.json]
       │
       ▼ (7. Lưu câu sai vào localStorage client)
[localStorage: hsa_student_mistakes_v1] ──> [Trang /mistakes]
```

---

## 3. Luồng Phòng Thi Hiện Tại (Current Exam Flow)

1. **Khởi tạo:**
   * Thí sinh vào `/exam/[id]`. Server Component gọi `getExamById(id)` và truyền nguyên vẹn đối tượng `exam` vào `ExamEngine`.
   * `useAutoSave` kiểm tra `localStorage`. Nếu có phiên làm dở trong 24h, hiển thị hộp thoại xác nhận khôi phục.
2. **Chọn Tổ Hợp (Nếu là đề Full 150 câu):**
   * Màn hình chờ (Intro) yêu cầu thí sinh chọn 1 trong 3 nhóm môn cho Phần 3 (Tiếng Anh / KHTN / KHXH).
3. **Làm Bài (Taking State):**
   * Chế độ xem: Câu đơn (Single) hoặc Toàn bộ đề (All).
   * Điều hướng: Phím tắt (`A`, `B`, `C`, `D`, `1`, `2`, `3`, `4`, `F`, `ArrowLeft/Right`, `j/k`).
   * Đếm ngược: `Timer.tsx` đếm ngược cục bộ trên máy thí sinh. Khi hết giờ từng phần, hệ thống tự động khóa phần đó và chuyển sang phần tiếp theo (hoặc nộp bài).
4. **Nộp bài & Chấm điểm:**
   * Khi hoàn thành phần cuối cùng, `handleSubmitExam()` dọn dẹp state trong `localStorage` và chuyển `examState` sang `"submitted"`.
   * `ResultSummary.tsx` so sánh `answers[q.id] === q.correctAnswerId`, tự tính điểm thang 150 và gửi qua `saveExamAttemptAction`.

---

## 4. Đường Ống Câu Hỏi Hiện Tại (Current Question Pipeline)

```
[File nguồn: .docx / Ảnh scan / Đề thi thô]
       │  (Vị trí: E:/testcapture/Trich_Xuat_De_Thi_AI)
       ▼
[AI Extraction Tools (Offline Python/LLM)]
       │  (Xuất ra De_0001_Bank.docx, .json, .md, thư mục Images/)
       ▼
[Kịch bản nhập liệu: scripts/rebuild_all_banks.js]
       │  (Đọc tất cả file .md trong Trich_Xuat_De_Thi_AI, parse regex, trích xuất ID nguồn)
       ▼
[src/data/db/question_bank.json] (~450+ câu hỏi, chia 4 phân môn: Toán, Văn, Anh, Khoa học)
       │
       ▼
[API sinh đề tự động: /api/exams/start-practice]
       │  (Lấy ngẫu nhiên từ question_bank.json, sinh đề mới lưu vào src/data/exams/)
       ▼
[Phòng thi CBT: /exam/[id]]
```

---

## 5. Đường Ống AI Hiện Tại (Current AI Pipeline)

* **Runtime AI:** **0%**. Ứng dụng web hiện tại không gọi trực tiếp bất kỳ API nào của OpenAI, Google Gemini hay Anthropic trong quá trình người dùng học tập/thi thử.
* **Offline AI:** Được sử dụng độc lập ở giai đoạn tiền xử lý (offline) để OCR, bóc tách cấu trúc câu hỏi từ tài liệu Word/PDF sang Markdown.
* **Đánh giá chi phí:** Chi phí AI vận hành runtime hiện tại là **0 VNĐ/tháng**. Đây là lợi thế lớn giúp kiểm soát chi phí ban đầu, không bị rủi ro cạn quota hay bùng nổ token.

---

## 6. Kiến Trúc Firebase Hiện Tại (Current Firebase Architecture)

* **Trạng thái cấu hình:** `isFirebaseConfigured = false`.
* **Biến môi trường:** File `.env.local` chưa được tạo; biến `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` chưa có giá trị.
* **Cơ chế hoạt động:** `src/lib/firebase.ts` tự động phát hiện thiếu credentials và rơi về chế độ `Hybrid Local Filesystem Fallback Mode`.
* **Cơ chế lưu trữ:** `src/lib/db.ts` kiểm tra nếu `firestore` khả dụng thì ghi song song; nếu không chỉ ghi vào các file JSON trong `src/data/db/`.
* **Điểm chuyển giao có sẵn:** Endpoint `/api/admin/migrate-to-firebase` đã được lập trình sẵn với cơ chế ghi batch (400 records/lần) để đẩy dữ liệu lên Firestore khi có credentials.

---

## 7. Các Phát Hiện Về An Ninh & Bảo Mật (Security Findings)

### Mức P0 — Nguy Hiểm Cực Kỳ Nghiêm Trọng (Critical)
1. **Lộ Đáp Án Khách Quan Trước Khi Nộp Bài (Client-Side Answer Leak):**
   * *Mô tả:* Server truyền toàn bộ đối tượng `exam` chứa trường `correctAnswerId` và `explanation` xuống trình duyệt ngay khi bắt đầu vào thi.
   * *Hậu quả:* Bất kỳ học sinh nào mở DevTools (F12) hoặc tab Network đều xem được toàn bộ 150 đáp án đúng ngay ở giây thứ nhất.
2. **Chấm Điểm Hoàn Toàn Ở Phía Trình Duyệt (Client-Side Scoring Tampering):**
   * *Mô tả:* `ResultSummary.tsx` tự so sánh đáp án trên trình duyệt rồi gửi điểm số (`score: 150`, `percentage: 100`) lên Server Action `saveExamAttemptAction`.
   * *Hậu quả:* Thí sinh có thể gửi bất kỳ điểm số nào lên máy chủ để giả mạo bảng xếp hạng (Leaderboard) mà không cần làm đúng câu hỏi nào.
3. **Khóa Bí Mật JWT Bị Hardcode Trong Mã Nguồn (Hardcoded JWT Fallback Secret):**
   * *Mô tả:* `src/lib/auth.ts` và `src/middleware.ts` sử dụng fallback `hsa_super_secret_enterprise_anti_hack_key_2026_x99` khi không có `process.env.JWT_SECRET`.
   * *Hậu quả:* Kẻ tấn công đọc mã nguồn có thể tự tạo token JWT với payload `role: "admin"` và kiểm soát toàn bộ hệ sinh thái mà không cần mật khẩu.
4. **Lỗ Hổng Bypass Quyền Quản Trị Tại API Đề Thi & Ngân Hàng Câu Hỏi:**
   * *Mô tả:* Các endpoint `PUT /api/exams/[id]`, `DELETE /api/exams/[id]` và `GET /api/questions` **hoàn toàn không kiểm tra quyền session**. `GET /api/questions` cho phép bất kỳ ai tải trọn bộ ngân hàng câu hỏi kèm đáp án qua một request HTTP thông thường.

### Mức P1 — Nguy Cơ Cao (High)
1. **Middleware Next.js Bỏ Sót Bảo Vệ `/api/*`:**
   * *Mô tả:* `src/middleware.ts` chỉ match `/admin/*`, `/dashboard/*`, `/auth/*` mà không bao quát các endpoint API quan trọng.
2. **Nguy Cơ Race Condition Khi Ghi Đồng Thời Vào File JSON:**
   * *Mô tả:* `src/lib/db.ts` sử dụng `fs.writeFileSync` trực tiếp vào `users.json`, `attempts.json`, `question_bank.json`. Khi có nhiều người dùng đồng thời nộp bài, file JSON có thể bị ghi đè không trọn vẹn (corrupted JSON).

### Mức P2 — Nguy Cơ Trung Bình (Medium)
1. **Dữ Liệu Sổ Lỗi Sai (Mistake Notebook) Lưu Độc Lập Ở Trình Duyệt:**
   * *Mô tả:* `localStorage` lưu trữ `hsa_student_mistakes_v1`. Khi học sinh đổi máy tính, dùng tab ẩn danh hoặc xóa cache, toàn bộ lịch sử lỗi sai bị mất trắng.
2. **Ảnh Sơ Đồ / Đồ Thị Đề Thi Công Khai Tuyệt Đối:**
   * *Mô tả:* Ảnh lưu tĩnh tại `public/exams/*/Images/` không có Signed URL hay Watermark server-side, dễ bị công cụ scraping quét sạch trong vài giây.

### Mức P3 — Tăng Cường & Phòng Vệ Sâu (Hardening)
1. **Rate Limiting Chỉ Lưu Trong Bộ Nhớ Cache Tạm:** Khi server khởi động lại (restart/deploy), các bộ đếm số lần đăng nhập sai bị xóa về 0.
2. **Thiếu Input Validation Schema (Zod) Tại Các Endpoint Nhận Payload JSON.**

---

## 8. Nguồn Gốc & Bản Quyền Dữ Liệu (Content Provenance Audit)

* **Dữ liệu thô (Raw Source Data):**
  * Thư mục `E:/testcapture/Trich_Xuat_De_Thi_AI` chứa tài liệu nguồn dạng `.docx`, ảnh chụp cắt khung (`Question_Crops`), và file log lỗi bóc tách.
  * **Phát hiện ID bên thứ ba:** Nhiều câu hỏi có trường `id: "239803"`, `id: "239804"` — đây là định dạng mã câu hỏi của các trang luyện thi trực tuyến bên ngoài.
* **Dữ liệu phân phối (Production Question Data):**
  * `scripts/rebuild_all_banks.js` gán tiền tố `bq-md-[ExamName]-[ID]` và lưu vào `src/data/db/question_bank.json`.
* **Khuyến nghị chiến lược về bản quyền:**
  1. Tuyệt đối **không** dùng thủ thuật xóa dấu vết hay đổi tên nhằm che giấu nguồn gốc nội dung chưa rõ bản quyền.
  2. Tách bạch hoàn toàn giữa **Tập Dữ Liệu Thử Nghiệm Nội Bộ (Internal Staging/Test)** và **Ngân Hàng Đề Xuất Bản Chính Thức (Production Exam Bank)**.
  3. Xây dựng kế hoạch dịch chuyển có lộ trình sang: Đề minh họa chính thức của ĐHQGHN (Public Domain) $\rightarrow$ Nội dung biên soạn độc quyền chuẩn hóa theo ma trận năng lực (Original Content).

---

## 9. Điểm Nghẽn Hiện Tại (Current Bottlenecks)

1. **Bộ nhớ RAM Server Component:** File `question_bank.json` nặng hơn 1 MB được nạp toàn bộ vào RAM qua `Map<string, BankQuestion>`. Khi ngân hàng tăng lên 10,000 câu hỏi (~25 MB), mô hình đọc ghi nguyên file JSON sẽ gây lag server và tràn bộ nhớ.
2. **Quản lý trạng thái thi:** Trạng thái bài thi phụ thuộc hoàn toàn vào `localStorage` máy khách, thiếu heartbeat đồng bộ định kỳ với server để đảm bảo tính liên tục khi rớt mạng hoặc sập nguồn.

---

## 10. Nợ Kỹ Thuật (Technical Debt)

1. **Kiến trúc dữ liệu phân mảnh:**
   * Có 2 hệ thống quản lý câu hỏi song song: `src/lib/examService.ts` (quản lý file đề tĩnh `src/data/exams/*.json`) và `src/lib/questionBankService.ts` (quản lý ngân hàng câu hỏi `question_bank.json`).
2. **Logic kiểm tra đáp án nằm rải rác:** Logic so khớp chuỗi đáp án điền số và trắc nghiệm nằm ở cả client (`ResultSummary.tsx`) lẫn script (`rebuild_all_banks.js`), chưa có một thư viện chuẩn hóa dùng chung duy nhất (Single Source of Truth).
3. **Cơ chế lưu trữ hỗn hợp:** Trộn lẫn giữa file JSON, localStorage và các stub chờ Firestore mà không có một tầng Repository Interface thống nhất.

---

## 11. Rủi Ro Về Chi Phí (Cost Risks)

* **Chi phí hiện tại:** Gần như **0 USD/tháng** (lưu trữ cục bộ, deploy Vercel Hobby / Node local, không tốn token AI runtime).
* **Rủi ro tương lai:**
  * Nếu di chuyển sang Firebase Firestore mà không thiết kế cấu trúc dữ liệu tối ưu (ví dụ: query từng câu hỏi thay vì theo khối đề), chi phí đọc ghi (Document Reads) sẽ tăng vọt khi có hàng ngàn học sinh thi thử đồng thời.
  * Nếu tích hợp AI chấm giải thích trực tiếp theo từng lượt thi của học sinh mà không có bộ đệm (caching), chi phí API LLM sẽ ăn mòn toàn bộ biên lợi nhuận.

---

## 12. Rủi Ro Về Khả Năng Mở Rộng (Scalability Risks)

* **Giới hạn chịu tải của JSON File:** Node.js chạy đơn luồng (Single Thread). Khi vượt quá 50 người dùng đồng thời nộp bài thi cùng một giây, thao tác `fs.writeFileSync` sẽ gây nghẽn I/O nghiêm trọng, dẫn đến lỗi timeout (504 Gateway Timeout).
* **Vercel Serverless File System Constraint:** Trên nền tảng serverless như Vercel, hệ thống file là Read-Only (ngoại trừ thư mục `/tmp` tạm thời). Mọi thao tác ghi vào `src/data/db/` hiện tại **sẽ bị lỗi trên môi trường production Vercel** nếu không có database thực thụ (Firestore/Postgres).

---

## 13. Những Gì TUYỆT ĐỐI KHÔNG ĐƯỢC THAY ĐỔI (What Should NOT Be Changed)

1. **Giao diện & Tiện ích Phòng Thi (Exam Ergonomics):**
   * Bố cục câu hỏi, bộ chọn đáp án, hiển thị công thức toán KaTeX (`0.16.47`), bảng điều hướng OMR Palette, phím tắt thao tác nhanh (`A/B/C/D`, `F`, mũi tên).
2. **Cấu trúc Đề Thi HSA ĐHQGHN:**
   * Cấu trúc 3 phần: Phần 1 Toán (50 câu - 75p), Phần 2 Văn (50 câu - 60p), Phần 3 Tự chọn (50 câu - 60p), tổng thời gian 195 phút, thang điểm 150.
3. **Công thức hiển thị KaTeX:** Giữ nguyên quy tắc ghim phiên bản KaTeX và xử lý escape backslash hiện tại, không nâng cấp bừa bãi tránh vỡ giao diện công thức Toán học.

---

## 14. Lộ Trình Di Chuyển Khuyến Nghị (Recommended Migration Sequence)

```
[BƯỚC 1: VÁ BẢO MẬT & BẢO TOÀN DỮ LIỆU CỤC BỘ (Không đổi DB)]
- Bỏ đáp án đúng khỏi payload gửi xuống trình duyệt khi bắt đầu thi.
- Chuyển logic chấm điểm về Server (Server-Side Scoring).
- Đóng toàn bộ các lỗ hổng xác thực tại các route /api/*.
- Đưa JWT_SECRET bắt buộc vào biến môi trường.

[BƯỚC 2: CHUẨN HÓA SCHEMA DỮ LIỆU KHẢO THÍ (Giai đoạn 2)]
- Thiết kế Data Repository Layer: Tách biệt Storage Engine với Business Logic.
- Bổ sung Skill Taxonomy và Metadata cho từng câu hỏi định lượng.

[BƯỚC 3: KẾT NỐI HẠ TẦNG ĐÁM MÂY (Khi có chứng chỉ Firebase / Cloud DB)]
- Kích hoạt Firestore thông qua script di chuyển dữ liệu có sẵn.
- Đảm bảo cơ chế chạy song song (Hybrid) mượt mà, không gián đoạn dịch vụ.
```

---

## 15. Đánh Giá Mức Độ Sẵn Sàng Cho Giai Đoạn 1 (Phase 1 Readiness Assessment)

| Tiêu Chí | Trạng Thái | Đánh Giá Chi Tiết |
|---|---|---|
| **Cấu trúc đề thi HSA** | 🟢 ĐÃ SẴN SÀNG | Đầy đủ 3 phần, 150 câu, chia phân môn chuẩn 2025-2026. |
| **Giao diện phòng thi CBT** | 🟢 ĐÃ SẴN SÀNG | Điều hướng mượt mà, phím tắt nhạy, hỗ trợ cả Desktop lẫn Mobile. |
| **Công thức Toán & Đồ thị** | 🟢 ĐÃ SẴN SÀNG | KaTeX 0.16.47 ổn định, ảnh đồ thị hiển thị rõ nét. |
| **Lưu trữ phiên & Tự động lưu** | 🟡 ĐẠT MỘT PHẦN | Lưu tốt trên localStorage, nhưng cần cơ chế lưu trên server. |
| **Bảo mật đề & Chấm điểm** | 🔴 CHƯA ĐẠT (BLOCKER) | **Bắt buộc phải chuyển chấm điểm về Server trước khi mở cho học sinh dùng thật.** |
| **Bảo vệ API Quản Trị** | 🔴 CHƯA ĐẠT (BLOCKER) | **Cần khóa các endpoint PUT/DELETE và public question dump.** |

**Kết luận:** Hệ thống đã hoàn thiện 85% trải nghiệm người dùng (UX/UI), nhưng **CHƯA ĐỦ ĐIỀU KIỆN ĐỂ MỞ RỘNG (PRODUCTION-READY)** do 2 lỗ hổng bảo mật cấp độ P0 về lộ đáp án và chấm điểm client-side. Cần tập trung giải quyết triệt để 2 lỗ hổng này trong Phase 1.
