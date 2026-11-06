# BẢN ĐỒ KIẾN TRÚC TOÀN HỆ THỐNG: BỘ 3 CÔNG CỤ DỮ LIỆU HSA

> **Dành cho:** Developer mới gia nhập đội ngũ phát triển nền tảng luyện thi ĐGNL HSA (HSARoom).  
> **Cập nhật:** Tháng 10/2026.

---

## 1. BỨC TRANH TOÀN CẢNH: 3 CÔNG CỤ ĐÓNG VAI TRÒ GÌ?

Trong không gian làm việc của dự án, trên màn hình Desktop có 3 biểu tượng công cụ chính:

```
                  +--------------------------------------------------------+
                  |               HỆ SINH THÁI DỮ LIỆU HSAROOM              |
                  +--------------------------------------------------------+
                                       |
          +----------------------------+----------------------------+
          |                            |                            |
          v                            v                            v
  [1] HSA_OPTIMIZED            [2] HSA_EXAM_TOOL            [3] QII_PDF_EXTRACTOR
  (Batch Runner V2)           (Core Vision Engine)        (Courseware Workstation)
  - Vận hành hàng loạt         - Thuật toán thị giác gốc   - Số hóa sách PDF lớn
  - Xoay vòng đa API Key       - Hợp nhất Đề & Lời giải    - Đóng gói Lô 50 câu giải AI
  - Chạy xuyên đêm 4 môn       - Bộ 49 bài test QA lõi     - Web Studio (localhost:5001)
```

| Tiêu chí so sánh | [1] HSA_OPTIMIZED (`HSA_OPTI...`) | [2] HSA_EXAM_TOOL (`Run_Trich_...`) | [3] QII (`QII`) |
| :--- | :--- | :--- | :--- |
| **Lối tắt Desktop** | `HSA_OPTIMIZED.bat` | `Run_Trich_Xuat_De.bat` | `QII.lnk` (`Run_QII.bat`) |
| **Thư mục mã nguồn** | `E:\testcapture\HSA_EXAM_TOOL_OPTIMIZED` | `E:\testcapture\HSA_EXAM_TOOL` | `E:\testcapture\QII_PDF_EXTRACTOR` |
| **Đầu vào chính** | Kho ảnh đề thi online cào từ hệ thống | Ảnh đề scan / Ảnh đáp án lẻ | File sách PDF chuyên đề (vài trăm trang) |
| **Cơ chế bóc tách ảnh** | Kế thừa Snap-to-Whitespace V2 | Dual-Pass BBox Engine & OR-Gate gốc | Phân tích trang PDF + CV Contour refinement |
| **Cơ chế giải quyết bài toán** | Tự động hóa hoàn toàn 1-Click | Tự động ghép Đề - Giải theo ID | Bóc tách thô $\to$ Đóng Lô 50 $\to$ AI giải $\to$ Hút kết quả |
| **Mục đích sử dụng** | Cào và xử lý số lượng lớn xuyên đêm | Kiểm thử thuật toán CV & trích xuất sâu | Xử lý chuyên đề lý thuyết & ngân hàng câu hỏi |

---

## 2. FLOWCHART TỔNG THỂ DÒNG CHẢY DỮ LIỆU ĐẾN PRODUCTION

```mermaid
flowchart LR
    subgraph Sources ["Nguồn Học Liệu Đầu Vào"]
        WebCrawl["Đề thi Online từ Web"]
        PDFBooks["Sách Chuyên Đề PDF"]
    end

    subgraph ProcessingEngines ["Bộ 3 Công Cụ Xử Lý Dữ Liệu"]
        WebCrawl --> Tool1["Tool 1: HSA_OPTIMIZED\n(Chạy cào & trích xuất hàng loạt)"]
        WebCrawl --> Tool2["Tool 2: HSA_EXAM_TOOL\n(Bóc tách thị giác & QA Test)"]
        PDFBooks --> Tool3["Tool 3: QII_PDF_EXTRACTOR\n(Bóc tách sách, cắt hình, đóng Lô)"]
    end

    subgraph StorageAndVerification ["Kho Lưu Trữ & Thẩm Định"]
        Tool1 --> BankOutput["TEST_OUTPUT_OPTIMIZED/\n(_Bank.json, _Bank.md, _Bank.docx)"]
        Tool2 --> BankOutput
        Tool3 --> ThreeVaults{"Router 3 Kho Lưu Trữ"}
        
        ThreeVaults -->|"Hoàn chỉnh"| Ready["Ready_For_Web/"]
        ThreeVaults -->|"Cần bổ sung"| Needs["Needs_Solution_Processing/"]
        ThreeVaults -->|"Bị lỗi"| Flagged["Flagged_Review/"]
        
        Needs --> BatchStudio["Trạm Studio: Giải Lô 50 câu qua AI"]
        BatchStudio -->|"Tự động hút file"| Ready
    end

    subgraph ProductionPlatform ["Nền Tảng Sản Phẩm (HSARoom)"]
        Ready --> TursoSync["Turso Cloud Database (studio_questions)"]
        Ready --> ImgSync["public/Images/ (Ảnh Web)"]
        TursoSync --> WebLive["https://hsaroom.vercel.app/admin/studio"]
    end
```

---

## 3. BẢNG TRA CỨU NHANH (CHEATSHEET) CHO DEVELOPER MỚI

### Khi nào dùng công cụ nào?
1. **Bạn muốn cào hàng loạt tất cả các đề môn Toán hoặc Khoa học và để máy tự chạy không cần ngồi canh?**  
   $\to$ Nhấp đúp vào **`HSA_OPTIMIZED.bat`** trên Desktop (chọn `[1]` hoặc `[5]`).
2. **Bạn muốn kiểm tra một trang ảnh có đồ thị phức tạp xem thuật toán Computer Vision cắt BBox có bị lẹm nét hay không?**  
   $\to$ Kéo file ảnh thả vào **`Run_Trich_Xuat_Hinh_Anh.bat`** trên Desktop.
3. **Bạn có một cuốn sách PDF mới (như bộ đề mới xuất bản) cần đưa vào ngân hàng đề thi HSARoom?**  
   $\to$ Nhấp đúp vào icon **`QII`** trên Desktop $\to$ Chọn `[1]` để quét sách.
4. **Bạn muốn mở giao diện Web để copy prompt giải các câu hỏi còn thiếu lời giải?**  
   $\to$ Nhấp đúp vào icon **`QII`** trên Desktop $\to$ Chọn `[8]` (mở `http://127.0.0.1:5001`).
5. **Sau khi tải file giải từ Claude/Gemini về máy, làm sao để cập nhật vào hệ thống nhanh nhất?**  
   $\to$ Nhấp đúp vào icon **`QII`** trên Desktop $\to$ Chọn `[9]` (Hệ thống tự hút file từ thư mục Downloads trong 3 giây).

---

## 4. DANH MỤC TÀI LIỆU CHI TIẾT
- Chi tiết Tool 1: [TOOL_1_HSA_OPTIMIZED.md](file:///E:/testcapture/docs/developer_guides/TOOL_1_HSA_OPTIMIZED.md)
- Chi tiết Tool 2: [TOOL_2_HSA_EXAM_TOOL.md](file:///E:/testcapture/docs/developer_guides/TOOL_2_HSA_EXAM_TOOL.md)
- Chi tiết Tool 3: [TOOL_3_QII_PDF_EXTRACTOR.md](file:///E:/testcapture/docs/developer_guides/TOOL_3_QII_PDF_EXTRACTOR.md)
