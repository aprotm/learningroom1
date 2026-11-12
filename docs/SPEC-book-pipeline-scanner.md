# ĐẶC TẢ KỸ THUẬT: MODULE QUÉT & XỬ LÝ SÁCH TỪ QII_PDF_EXTRACTOR (BOOK PIPELINE SCANNER)

> **Mã đặc tả:** `SPEC-book-pipeline-scanner`  
> **Phiên bản:** 1.0  
> **Phương pháp luận:** Spec-Driven Development (SDD) & Karpathy Guidelines

---

## 1. MỤC TIÊU & TỔNG QUAN HỆ THỐNG (OBJECTIVE)

### 1.1. Hiện trạng & Giải thích `[1] Scan All`
- **Hiện trạng:** Tùy chọn `[1] Scan All` trong `HSA_PIPELINE_TOOL.bat` hiện tại chỉ thực thi:
  ```bash
  node scripts/hsa_pipeline_engine.js --all --mode scan
  ```
  Lệnh này duyệt qua thư mục đề thi web nội bộ (`src/data/exams/*.json` gồm 43 đề thi mẫu) ở chế độ kiểm định tĩnh (read-only), kiểm tra 8 cổng chất lượng (KaTeX, đáp án, ngữ cảnh, hình ảnh) mà **không quét sách**, không cho phép chọn thư mục sách từ `QII_PDF_EXTRACTOR`, không phân loại môn, và không thực hiện giải đề hay kết xuất folder chuẩn.
- **Mục tiêu tính năng mới:**
  Bổ sung tùy chọn `[5] Quét & Xử lý sách từ QII_PDF_EXTRACTOR` cho phép:
  1. Tự động phát hiện hoặc chọn Sách (`EMP`, `TOCT`, `PME` hoặc thư mục tùy chọn).
  2. Chọn Môn học cần quét (`Tu_Duy_Dinh_Luong`, `Tu_Duy_Dinh_Tinh`, v.v.).
  3. Lựa chọn chế độ xử lý linh hoạt:
     - `[A]` Xử lý toàn bộ câu chưa có giải (`Needs_Solution`).
     - `[B]` Xử lý theo số lượng (Batch slice $N$ câu: 10, 20, 50...).
     - `[C]` Chỉ quét kiểm định (Scan Only - không gọi AI, không tốn API key).
  4. Áp dụng chuẩn **Mô hình Đồng bộ Kép (In-place & Standardized Export)** và **Vòng đời tệp an toàn (Safe Sync)**.

---

## 2. BẢN ĐỒ NĂNG LỰC (CAPABILITY MAP)

| Module ID | Trách nhiệm chính | Phụ thuộc |
|---|---|---|
| `book-discovery` | Quét `books_registry.json` và thư mục `QII_PDF_EXTRACTOR\Output` để liệt kê danh sách sách và môn khả dụng. | Hệ thống tệp |
| `interactive-cli` | Menu tương tác người dùng trong console (chọn sách -> chọn môn -> chọn chế độ A/B/C -> nhập số lượng câu). | `book-discovery` |
| `batch-collector` | Lọc và thu thập các câu hỏi cần giải từ `Needs_Solution/<MÔN>/`, chuẩn hóa schema đầu vào (EMP -> HSA). | `book-discovery` |
| `pipeline-executor`| Tích hợp `pedagogical_solver_engine` và `svg_render_engine`, gọi AI Pool giải đề và áp đặt chuẩn KaTeX Web-Safe. | `batch-collector` |
| `dual-syncer` | Ghi đè file con tại `Needs_Solution`, sao chép file đạt chuẩn sang `Ready/<MÔN>`, xuất file gộp `<SÁCH>_<MÔN>_READY_ALL.json` và cập nhật `preview_pipeline_output.html`. | `pipeline-executor` |

---

## 3. CẤU TRÚC THƯ MỤC ĐẦU VÀO & ĐẦU RA THỐNG NHẤT

### 3.1. Thư mục đầu vào (Input)
```text
E:\testcapture\QII_PDF_EXTRACTOR\Output\
├── books_registry.json
└── <BOOK_ID>\ (ví dụ: EMP, TOCT, PME)
    └── Questions\
        └── Needs_Solution\
            ├── Tu_Duy_Dinh_Luong\
            │   ├── BEMPK0001.json
            │   └── ...
            └── Tu_Duy_Dinh_Tinh\
```

### 3.2. Thư mục đầu ra chuẩn hóa (Output Standardized)
```text
E:\testcapture\QII_PDF_EXTRACTOR\Output\<BOOK_ID>\Questions\
├── Needs_Solution\<MON>\                 <-- (Được cập nhật in-place: solution, answer, figures)
├── Ready\<MON>\                          <-- (Nhận bản copy của từng file JSON đã PASS 8 cổng)
│   ├── BEMPK0001.json
│   ├── ...
│   └── <BOOK_ID>_<MON>_READY_ALL.json    <-- (Tệp gộp toàn bộ câu hỏi đã sẵn sàng nạp DB/Web)
└── ...

E:\hsa-practice-platform\public\
└── preview_pipeline_output.html          <-- (Bảng đối chiếu hình ảnh & lời giải trực quan)
```

---

## 4. QUY CÁCH DÒNG LỆNH & GIAO DIỆN CONSOLE

### 4.1. Tích hợp trong `HSA_PIPELINE_TOOL.bat`
```text
========================================================
   HSA MASTER EXAM PIPELINE TOOL
   Tu Dong Quet - Render Do Hoa SVG - Giai De Chuan Su Pham
========================================================
 Thu muc goc: E:\hsa-practice-platform

[1] Chay kiem dinh toan bo de thi cu trong src/data/exams (Scan All)
[2] Chay tron goi Pipeline tren SOLVED_TARGET_QUESTIONS.json
[3] Mo xem truoc Contact Sheet tren trinh duyet
[4] Chay kiem tra 8 Cong chat luong (QA Tester Engine)
[5] Quet & Xu ly sach tu QII_PDF_EXTRACTOR (Chon sach, mon, so luong)

Nhap lua chon [1-5] (Mac dinh 2): 5
```

### 4.2. Giao diện bước tương tác (Interactive Flow)
```text
--- [BƯỚC 1: CHỌN SÁCH CẦN XỬ LÝ] ---
[1] EMP  : Luyện thi ĐGNL chuyên đề Tu Duy Định Lượng Empire Team
[2] TOCT : Tổng ôn cấp tốc Định lượng và định tính
[3] PME  : Phân tích và giải đề mẫu
[4] Nhập đường dẫn thư mục sách tùy chọn...
Chọn sách [1-4] (Mặc định 1): 1

--- [BƯỚC 2: CHỌN MÔN HỌC] ---
[1] Tu_Duy_Dinh_Luong (Hiện có: 786 câu)
[2] Tu_Duy_Dinh_Tinh  (Hiện có: 16 câu)
Chọn môn [1-2] (Mặc định 1): 1

--- [BƯỚC 3: CHỌN CHẾ ĐỘ XỬ LÝ] ---
[A] Xử lý toàn bộ câu chưa có giải trong Needs_Solution
[B] Xử lý theo số lượng giới hạn (Batch slice: ví dụ 10, 20, 50 câu)
[C] Chỉ quét kiểm định định dạng (Scan Only - Không tốn API Key)
Chọn chế độ [A/B/C] (Mặc định B): B
Nhập số lượng câu cần xử lý (ví dụ: 10): 10
```

### 4.3. Chạy qua dòng lệnh (CLI Non-interactive Flags)
Hỗ trợ chạy tự động không cần người dùng nhập liệu:
```bash
node scripts/hsa_pipeline_engine.js --book EMP --subject Tu_Duy_Dinh_Luong --limit 10 --mode all
node scripts/hsa_pipeline_engine.js --book EMP --subject Tu_Duy_Dinh_Luong --mode scan
```

---

## 5. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA)

1. **Menu Console thân thiện, không crash:** Chạy trực tiếp qua `HSA_PIPELINE_TOOL.bat` hoặc lệnh node độc lập, hỗ trợ chọn số và phím bấm tự nhiên.
2. **Khả năng tự động phát hiện sách:** Tự động đọc danh sách sách từ `QII_PDF_EXTRACTOR\Output` và `books_registry.json`.
3. **Đồng bộ kép chính xác:** 
   - File trong `Needs_Solution` được cập nhật đầy đủ `solution`, `answer`, `figures`.
   - File trong `Ready/<MÔN>` được sao chép sang mà không làm mất trường dữ liệu gốc nào.
   - File tổng hợp `<BOOK>_<MON>_READY_ALL.json` hợp lệ và vượt qua 8 cổng kiểm định (0 lỗi).
4. **Cập nhật Contact Sheet:** Tự động đẩy các câu mới xử lý lên trang `public/preview_pipeline_output.html` để kiểm tra trực quan.
