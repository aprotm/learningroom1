# TÀI LIỆU KỸ THUẬT: TOOL 1 - HSA_OPTIMIZED (BATCH RUNNER V2)

> **Mã công cụ:** `HSA_OPTIMIZED`  
> **Lối tắt Desktop:** `D:\admin\Desktop\HSA_OPTIMIZED.bat`  
> **Thư mục mã nguồn:** `E:\testcapture\HSA_EXAM_TOOL_OPTIMIZED`  
> **Đối tượng sử dụng:** Developer Backend / Data Engineer tiếp nhận và vận hành hệ thống cào & trích xuất đề thi HSA tự động.

---

## 1. TỔNG QUAN & BỐI CẢNH DỰ ÁN

### 1.1. Mục đích công cụ
`HSA_OPTIMIZED` là hệ thống trích xuất dữ liệu đề thi HSA thế hệ 2 (V2), thiết kế chuyên biệt cho việc **chạy hàng loạt quy mô lớn (Batch Processing), vận hành liên tục xuyên đêm (Full Auto)** mà không yêu cầu can thiệp thủ công. 

Công cụ giải quyết 3 bài toán lớn mà phiên bản V1 gặp phải:
1. **Tránh nghẽn Rate-Limit (HTTP 429):** Tự động xoay vòng đa khóa API (Gemini Multi-Project Pool) trên nhiều project Google Cloud độc lập.
2. **Chống rò rỉ bộ nhớ (Memory Leak) và Crash giữa chừng:** Kiến trúc xử lý luân phiên từng đề, tự động dọn dẹp bộ đệm ảnh trong RAM, lưu trạng thái hoàn thành để tự động bỏ qua (Skip) các đề đã xử lý thành công (Idempotency).
3. **Phân luồng độc lập 4 môn thi HSA:** Hỗ trợ chạy đơn lẻ từng môn hoặc toàn bộ 4 môn:
   - Tư duy định lượng (Toán học).
   - Tư duy định tính (Ngữ văn).
   - Tiếng Anh.
   - Khoa học (Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí).

---

## 2. KIẾN TRÚC & FLOWCHART HOẠT ĐỘNG

### 2.1. Luồng xử lý dữ liệu tổng thể (End-to-End Pipeline)

```mermaid
flowchart TD
    Start(["Khởi chạy HSA_OPTIMIZED.bat"]) --> Menu{"Người dùng chọn chế độ [1-7]"}
    
    Menu -->|"[1] Tư duy định lượng"| SetDL["Set Subject: Tu duy dinh luong"]
    Menu -->|"[2] Tư duy định tính"| SetDT["Set Subject: Tu duy dinh tinh"]
    Menu -->|"[3] Tiếng Anh"| SetTA["Set Subject: Tieng Anh"]
    Menu -->|"[4] Khoa học"| SetKH["Set Subject: Khoa Hoc"]
    Menu -->|"[5] Full Auto"| SetAll["Flag: --all (Toàn bộ 4 môn)"]
    
    SetDL --> Exec["structured_extractor.py"]
    SetDT --> Exec
    SetTA --> Exec
    SetKH --> Exec
    SetAll --> Exec
    
    subgraph CoreEngine ["Lõi Thực Thi: structured_extractor.py"]
        Exec --> InitEnv["Nạp .env & Khởi tạo API Key Pool (Multi-Project)"]
        InitEnv --> ScanList["Quét danh sách đề thi đầu vào (INPUT hoặc Crawled)"]
        ScanList --> CheckDone{"Đề đã có trong OUTPUT chưa?"}
        CheckDone -->|"Đã có & không có --force"| SkipExam["Bỏ qua đề (Skip) -> Chuyển đề tiếp theo"]
        CheckDone -->|"Chưa có"| SmokeTest["Stage 0: Smoke Test Anchor Detection"]
        
        SmokeTest -->|"Thất bại (<45 header)"| AbortFail["Dừng khẩn cấp: Tránh lãng phí Quota"]
        SmokeTest -->|"Thành công"| ProcessExam["Stage 1-6: Trích xuất song song"]
        
        subgraph ParallelExtraction ["Xử lý Song Song & Cắt Lát"]
            ProcessExam --> SegSplit["Semantic Segmenter: Phân vùng Stem / Explain / Passage"]
            SegSplit --> CVAlign["CV Snap-to-Whitespace: Hút BBox về thung lũng khoảng trắng"]
            CVAlign --> CallVLM["Gọi Gemini Flash (Luân phiên Client Pool)"]
            CallVLM --> ValIntegrity["Validator: Kiểm tra Schema Pydantic & 3 Bước Sư Phạm"]
        end
        
        ValIntegrity --> Export["Xuất Bản Dữ Liệu Đồng Thời"]
    end
    
    subgraph OutFiles ["Tệp Đầu Ra: TEST_OUTPUT_OPTIMIZED/"]
        Export --> OutJSON["_Bank.json (Chuẩn Web)"]
        Export --> OutMD["_Bank.md (Markdown KaTeX)"]
        Export --> OutDOCX["_Bank.docx (Word In Ấn)"]
        Export --> OutIMG["Thư mục ảnh cắt lát đã khử nhiễu"]
    end

    Export --> CheckMore{"Còn đề tiếp theo?"}
    CheckMore -->|"Còn"| CheckDone
    CheckMore -->|"Hết danh sách"| Done(["Hoàn tất toàn bộ lô"])
```

---

## 3. CHI TIẾT CẤU TRÚC THƯ MỤC & FILE ĐIỀU HÀNH

```
E:\testcapture\HSA_EXAM_TOOL_OPTIMIZED/
├── .env                                # Cấu hình đa API Key (GEMINI_PROJECTS & GEMINI_API_KEY)
├── structured_extractor.py             # Engine trích xuất dữ liệu lõi V2 (148 KB)
├── crawler/                            # Bộ cào đề thi tự động Playwright
│   ├── hocmai_master.py                # Điều phối cào đa phân hệ
│   ├── hocmai_dinh_luong.py            # Cào đề Toán học
│   ├── hocmai_dinh_tinh.py             # Cào đề Ngữ văn
│   ├── hocmai_tieng_anh.py             # Cào đề Tiếng Anh
│   └── hocmai_khoa_hoc_options.py      # Cào đề Khoa học (Lý, Hóa, Sinh, Sử, Địa)
├── image_pipeline/                     # Pipeline thị giác máy tính và phân đoạn ngữ nghĩa
│   ├── config.py                       # Tham số BBox, màu sắc Header, ngưỡng IoU
│   ├── semantic_segmenter.py           # Phân tách Header Câu N, Box Điền Đáp Án
│   ├── dual_pass_engine.py             # Cổng OR-Gate kết hợp AI và CV
│   ├── cv_analyzer.py                  # Phân tích nét vẽ, tính khoảng trắng, lọc contour
│   ├── validator.py                    # Khử trùng lặp (IoU) và xếp hạng chất lượng hình
│   └── text_formatter.py               # Chuẩn hóa cú pháp Markdown & KaTeX
├── qa_tests/                           # Bộ kiểm thử tự động 49 bài test
└── remediation/                        # Các công cụ sửa lỗi dataset offline
    ├── offline_reformat_all_explanations.py
    └── reanchor_and_repair_dataset.py
```

---

## 4. HƯỚNG DẪN VẬN HÀNH DÀNH CHO DEVELOPER

### 4.1. Chuẩn bị môi trường & Thiết lập .env
Yêu cầu: **Python 3.10+**.

Trong file `E:\testcapture\HSA_EXAM_TOOL_OPTIMIZED\.env`:
```env
# Định dạng Multi-Project: ProjectName1:Key1,ProjectName2:Key2,...
GEMINI_PROJECTS=proj-alpha:AIzaSyA...,proj-beta:AIzaSyB...,proj-gamma:AIzaSyC...
# Hoặc danh sách key dự phòng ngăn cách bởi dấu phẩy:
GEMINI_API_KEY=AIzaSyA...,AIzaSyB...
```

### 4.2. Các câu lệnh chạy trực tiếp qua Terminal (CLI)

```bash
cd /d "E:\testcapture\HSA_EXAM_TOOL_OPTIMIZED"

# 1. Chạy toàn bộ kho đề môn Toán học (Tư duy định lượng)
python structured_extractor.py --subject "Tu duy dinh luong" --out-dir "E:\testcapture\TEST_OUTPUT_OPTIMIZED"

# 2. Chạy riêng 1 đề cụ thể để kiểm tra lỗi
python structured_extractor.py --subject "Tu duy dinh luong" --exam-id "De_0001" --force

# 3. Chạy Full Auto toàn bộ 4 môn thi xuyên đêm
python structured_extractor.py --all --out-dir "E:\testcapture\TEST_OUTPUT_OPTIMIZED"

# 4. Chạy chế độ Benchmark kiểm tra độ trễ P50/P95 và đo lường Quota
python structured_extractor.py --benchmark --subject "Tieng Anh"

# 5. Chạy mô phỏng tải mà không gọi Gemini API (Dry Run)
python structured_extractor.py --dry-run --subject "Tu duy dinh tinh"
```

---

## 5. CÁC CƠ CHẾ KỸ THUẬT THEN CHỐT CỦA BẢN OPTIMIZED

### 5.1. Cơ chế Multi-Project Client Rotation (Chống lỗi 429)
- Mã nguồn: `structured_extractor.py` (dòng 72-120).
- Hệ thống khởi tạo một mảng `CLIENTS` gồm nhiều `genai.Client(api_key=k)`. Mỗi Client gắn kèm một `threading.Lock()` riêng và theo dõi `last_call_timestamp`.
- Khi một luồng con cần gửi yêu cầu đến Gemini, hàm điều phối sẽ chọn Client có thời gian nghỉ dài nhất và kiểm tra luân phiên các model ứng viên (`gemini-3.5-flash-lite`, `gemini-flash-latest`, `gemini-3.6-flash`).
- Nếu một key bị báo `ResourceExhausted` (429), client đó lập tức bị đánh dấu tạm ngưng trong 60 giây mà không làm gián đoạn toàn bộ tiến trình.

### 5.2. Chốt an toàn Smoke Test (Fail-Fast Gate)
- Mã nguồn: hàm `smoke_test_anchor_detection()` trong `structured_extractor.py`.
- Trước khi chạy bất kỳ câu hỏi nào, ảnh trang đầu tiên của đề thi được đưa qua `SemanticSegmenter.find_anchors()`.
- Nếu số lượng dải màu Header "Câu N" tìm thấy nhỏ hơn 45 (chuẩn đề thi HSA có 50 câu), hệ thống lập tức ném ngoại lệ dừng khẩn cấp:
  ```
  [SMOKE TEST FAILED] Chỉ tìm được X header 'Câu N', kỳ vọng >= 45. Stage 0 lỗi — DỪNG.
  ```
- Ý nghĩa: Ngăn ngừa việc tiêu tốn hàng nghìn token Gemini trên những đề thi scan bị méo hình, lệch màu, hoặc thiếu trang.

### 5.3. Bóc tách ảnh Snap-to-Whitespace
- Khi cắt ảnh hình học hoặc đồ thị, tọa độ BBox do VLM trả về thường dính sát chữ hoặc lẹm mất nhãn điểm ($A, B, C, S$).
- `CVVisualAnalyzer.refine_bbox_contours()` quét biểu đồ mật độ điểm ảnh (Projection Profile) theo 4 hướng (trên, dưới, trái, phải) và tự động dời đường cắt đến vị trí khoảng trắng an toàn gần nhất (thung lũng pixel 0).
