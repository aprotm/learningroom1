# TÀI LIỆU KỸ THUẬT: TOOL 2 - RUN_TRICH_XUAT_DE & HSA_EXAM_TOOL (CORE VISION ENGINE)

> **Mã công cụ:** `HSA_EXAM_TOOL`  
> **Lối tắt Desktop:** `D:\admin\Desktop\Run_Trich_Xuat_De.bat` và `Run_Trich_Xuat_Hinh_Anh.bat`  
> **Thư mục mã nguồn:** `E:\testcapture\HSA_EXAM_TOOL`  
> **Đối tượng sử dụng:** Developer Computer Vision / AI Engineer cần nghiên cứu thuật toán bóc tách thị giác gốc, bộ trích xuất hình ảnh độc lập và hạ tầng kiểm thử QA.

---

## 1. TỔNG QUAN & NGUYÊN LÝ THIẾT KẾ CỐT LÕI

`HSA_EXAM_TOOL` là bộ công cụ nền tảng (V1 Core Engine) nơi phát triển và thẩm định các thuật toán xử lý ảnh, bóc tách đề thi và bóc tách đồ thị hình học.

Trong khi `HSA_OPTIMIZED` tập trung vào việc tự động hóa chạy hàng loạt xuyên đêm, `HSA_EXAM_TOOL` cung cấp hai công cụ can thiệp sâu:
1. **`Run_Trich_Xuat_De.bat`:** Trích xuất có cấu trúc và **hợp nhất (Unification) 2 nguồn dữ liệu: "Đề Gốc" (Stem) và "Đáp Án - Lời Giải" (Key - Explanation)** theo đúng mã định danh câu hỏi (`ID`).
2. **`Run_Trich_Xuat_Hinh_Anh.bat` (`image_extractor_cli.py`):** Bộ công cụ bóc tách hình ảnh chuyên sâu, hỗ trợ kéo-thả (Drag & Drop) từng trang ảnh hoặc từng thư mục để bóc tách toàn bộ đồ thị, hình học không gian, sơ đồ mạch điện bằng thị giác kết hợp AI và Computer Vision thuần túy.

---

## 2. FLOWCHART HOẠT ĐỘNG: HỢP NHẤT ĐỀ THI & BÓC TÁCH HÌNH ẢNH

```mermaid
flowchart TD
    subgraph InputSources ["Nguồn Dữ Liệu Đầu Vào"]
        InStem["Ảnh Đề Thi Gốc (Stem Image)"]
        InKey["Ảnh Đáp Án & Lời Giải (Key Image)"]
        InSingle["Ảnh đơn lẻ / Thư mục (Kéo-thả)"]
    end

    subgraph DualPassEngine ["Kiến Trúc Bóc Tách Kép: Dual-Pass & OR-Gate"]
        InStem --> Stage0["Stage 0: Universal Anchor Detection"]
        InKey --> Stage0
        InSingle --> CLI_Extract["image_extractor_cli.py"]

        Stage0 --> SplitZone["Phân vùng độc lập: Stem Zone vs. Explain Zone"]
        
        SplitZone --> Pass1["Pass 1: AI VLM BBox Detection (Gemini Vision)"]
        SplitZone --> Pass2["Pass 2: CV Heuristic Detection (Contour/Sobel/Canny)"]
        
        Pass1 --> ORGate{"Cổng Hợp Nhất OR-Gate"}
        Pass2 --> ORGate
        
        ORGate -->|"Chỉ AI thấy"| Val1["Xác thực mật độ nét vẽ (Edge Density)"]
        ORGate -->|"Chỉ CV thấy"| Val2["Xác thực kích thước & tỷ lệ co dãn (Aspect Ratio)"]
        ORGate -->|"Cả 2 cùng thấy"| HighConf["Hợp nhất BBox (IoU Merge) - Độ tin cậy cao"]
        
        Val1 --> Deduplication["Lọc trùng lặp & Loại bỏ BBox rác (Header/Logo)"]
        Val2 --> Deduplication
        HighConf --> Deduplication
    end

    subgraph GeometryRefinement ["Hiệu Chỉnh Hình Học (Snap-to-Whitespace)"]
        Deduplication --> SnapEngine["CV Projection Profile Scanning"]
        SnapEngine -->|"Quét 4 hướng"| ExpandOut["Dời viền ra khỏi vùng nét vẽ"]
        ExpandOut -->|"Chạm khoảng trắng"| LockBBox["Khóa viền tại thung lũng pixel 0"]
        LockBBox --> Padding["Bổ sung Padding an toàn (crop_padding_px = 18)"]
        Padding --> CropFile["Cắt và lưu file ảnh PNG sắc nét"]
    end

    subgraph UnificationMerge ["Hợp Nhất Dữ Liệu Câu Hỏi"]
        CropFile --> MatchID["Ghép nối theo ID: Đề bài + Đáp án + Lời giải + Ảnh"]
        MatchID --> PydanticVal["Validate Schema Pydantic (100% Type-Safe)"]
        PydanticVal --> FinalBank["Xuất file: _Bank.json, _Bank.md, _Bank.docx"]
    end
```

---

## 3. CÁC THÀNH PHẦN KỸ THUẬT QUAN TRỌNG TRONG `image_pipeline/`

### 3.1. Phân đoạn ngữ nghĩa Stage 0 (Universal Anchor Detection)
- Tệp: [image_pipeline/semantic_segmenter.py](file:///E:/testcapture/HSA_EXAM_TOOL/image_pipeline/semantic_segmenter.py).
- Nguyên lý: Không dựa vào tọa độ pixel cố định vì mỗi đề scan có độ nghiêng, độ phân giải khác nhau. Thay vào đó, thuật toán nhận diện màu sắc đặc trưng (Color Masking):
  - **Dải xanh Header `Câu N`:**
    ```python
    b > 140, b > r + 30, b > g + 15, x_max <= 140
    ```
  - **Hộp hồng `Điền đáp án`:**
    ```python
    r > 200, 140 < g < 215, 140 < b < 215, r > g + 15
    ```
- Nhờ hai dải neo này, hệ thống bóc tách chính xác vị trí bắt đầu và kết thúc của từng câu hỏi với độ tin cậy tuyệt đối.

### 3.2. Cổng logic OR-Gate kết hợp AI và CV
- Tệp: [image_pipeline/dual_pass_engine.py](file:///E:/testcapture/HSA_EXAM_TOOL/image_pipeline/dual_pass_engine.py).
- Vấn đề: Nếu chỉ dùng AI VLM, mô hình dễ bỏ sót các hình vẽ nhỏ, đồ thị đơn giản hoặc bảng biến thiên mờ. Nếu chỉ dùng Computer Vision, thuật toán dễ cắt nhầm các đoạn văn bản có ký hiệu toán học đậm.
- Giải pháp: **OR-Gate**:
  - Tín hiệu hình ảnh được công nhận nếu: **(AI phát hiện VÀ vượt qua bộ lọc CV)** HOẶC **(CV phát hiện vùng nét vẽ thỏa mãn diện tích tối thiểu `recovery_min_area = 4000px` VÀ mật độ viền `min_edge_density >= 0.004`)**.
  - Triệt tiêu hoàn toàn điểm lỗi đơn lẻ (Single Point of Failure).

### 3.3. Thuật toán Snap-to-Whitespace (Hút khoảng trắng)
- Tệp: [image_pipeline/cv_analyzer.py](file:///E:/testcapture/HSA_EXAM_TOOL/image_pipeline/cv_analyzer.py).
- Khi BBox được đề xuất cắt lát, `CVVisualAnalyzer.refine_bbox_contours`:
  1. Chuyển ảnh vùng lân cận sang ảnh nhị phân (Otsu Thresholding) để tách mực đen và nền trắng.
  2. Tính tổng hình chiếu ngang và dọc (Horizontal/Vertical Projection Profile).
  3. Co hoặc giãn từng cạnh (Top, Bottom, Left, Right) cho đến khi gặp dải khoảng trắng tuyệt đối có bề dày tối thiểu 3-5 pixel.
  4. Đảm bảo chữ số chú thích ngoài biên (ví dụ số đỉnh $S, A, B, C$ hoặc tọa độ $1, 2, -3$) không bị lưỡi dao cắt đứt ngang.

---

## 4. HƯỚNG DẪN THỰC THI & SỬ DỤNG

### 4.1. Hợp nhất Đề thi & Đáp án qua `Run_Trich_Xuat_De.bat`
1. Đặt ảnh đề gốc vào thư mục: `E:\testcapture\HSA_EXAM_TOOL\INPUT` (hoặc đường dẫn cấu hình).
2. Nhấp đúp vào `Run_Trich_Xuat_De.bat` hoặc chạy:
   ```bash
   cd /d "E:\testcapture\HSA_EXAM_TOOL"
   python structured_extractor.py
   ```
3. Kết quả được lưu tại: `E:\testcapture\HSA_EXAM_TOOL\OUTPUT\`.

### 4.2. Trích xuất hình ảnh độc lập qua `Run_Trich_Xuat_Hinh_Anh.bat`
File batch này cung cấp menu tương tác hoặc hỗ trợ kéo thả:
- **Tùy chọn 1:** Trích xuất toàn bộ ảnh đề Toán (`Tu duy dinh luong`).
- **Tùy chọn 2:** Trích xuất toàn bộ ảnh đề Khoa học (`Khoa hoc`).
- **Tùy chọn 3:** Trích xuất toàn bộ kho đề.
- **Tùy chọn 5:** Nhập đường dẫn bất kỳ.
- **Kéo-thả (Drag & Drop):** Kéo bất kỳ file ảnh nào thả trực tiếp vào icon `Run_Trich_Xuat_Hinh_Anh.bat` trên màn hình Desktop, công cụ sẽ tự động kích hoạt chế độ phân tích và lưu ảnh vào thư mục `./extracted_output`.

Hoặc chạy lệnh trực tiếp:
```bash
python image_extractor_cli.py -i "path/to/image.png" -o "./output_images" --debug
```

---

## 5. BỘ KIỂM THỬ QA TỰ ĐỘNG (QA TEST SUITE)

Hệ thống tích hợp bộ kiểm thử toàn diện tại thư mục `qa_tests/`:
```bash
cd /d "E:\testcapture\HSA_EXAM_TOOL"

# Chạy toàn bộ 49 bài kiểm thử biên và kiểm thử đối kháng (Adversarial Tests)
pytest qa_tests/test_adversarial_all.py -v

# Chạy kiểm thử kiểm tra độ chính xác thuật toán Semantic Dual-Pass
pytest qa_tests/test_semantic_dual_pass.py -v

# Chạy so sánh với tập Ground-Truth chuẩn mực
pytest qa_tests/test_ground_truth_baseline.py -v
```
Toàn bộ mã kiểm thử phải đạt trạng thái **100% PASS** trước khi đưa ra sử dụng trong bất kỳ đợt cào dữ liệu mới nào.
