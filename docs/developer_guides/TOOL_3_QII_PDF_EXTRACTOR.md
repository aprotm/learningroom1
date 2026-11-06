# TÀI LIỆU KỸ THUẬT: TOOL 3 - QII (PDF COURSEWARE & STUDIO WORKSTATION)

## Cập nhật: sách HSA trộn Định lượng và Định tính

Menu **[11]** nhận PDF bất kỳ trong `INPUT`, hỏi mã sách và khoảng trang cần quét. Tool đọc mục lục ở đầu hoặc cuối sách làm gợi ý, sau đó xác định môn theo nội dung từng câu. Đầu ra ở `Output/<mã sách>/Tu_Duy_Dinh_Luong` và `Output/<mã sách>/Tu_Duy_Dinh_Tinh`. Câu chưa rõ môn vào `Chua_Ro` để xem lại. Mỗi môn có bài học, câu hỏi, hình và các lô tối đa 50 câu (JSON và Word) để xử lý tiếp.

`Mixed_Review.html` hiển thị toàn bộ câu và đưa câu cần kiểm tra lên đầu. Nếu Gemini không đọc được trang, OCR cục bộ thử khôi phục; mọi câu từ OCR được đánh dấu cần xem lại và không đưa vào lô 50 câu. `mixed_manifest.json` ghi các trang đã hoàn tất để lần chạy tiếp không tạo trùng. Mã sách chỉ được dùng với một nội dung PDF; đổi PDF phải dùng mã mới. Nên thử 5 trang trước, kiểm tra bản xem lại, rồi mới chọn `all` cho toàn bộ sách.

Ví dụ thử nghiệm: `Tổng ôn cấp tốc Định lượng và định tính.pdf`, PDF trang 121–124, 130, 140. Trang 140 kích hoạt OCR cục bộ và 6 câu được đánh dấu kiểm tra. Đây là thử nghiệm mẫu, chưa phải xác nhận toàn bộ 206 trang đã chính xác.

> **Mã công cụ:** `QII_PDF_EXTRACTOR`  
> **Lối tắt Desktop:** `D:\admin\Desktop\QII.lnk` (Khởi chạy `Run_QII.bat` $\to$ `menu.py`)  
> **Thư mục mã nguồn:** `E:\testcapture\QII_PDF_EXTRACTOR`  
> **Đối tượng sử dụng:** Developer vận hành số hóa sách chuyên đề PDF lớn, quản lý trạm đóng gói Lô giải AI và kết nối trực tiếp với Web Platform (HSARoom Studio).

---

## 1. TỔNG QUAN & VAI TRÒ HỆ THỐNG

`QII` là trạm làm việc (Workstation) hoàn chỉnh và phức tạp nhất trong toàn bộ chuỗi công cụ. Trong khi Tool 1 và Tool 2 chuyên bóc tách đề thi đề thi scan/online dạng từng đề riêng lẻ, **QII xử lý các cuốn sách chuyên đề PDF đồ sộ (hàng trăm trang như bộ sách ĐGNL HSA của Empire Team)**, bóc tách cấu trúc học liệu từ Mục lục (TOC), cắt hình minh họa, tổ chức ngân hàng câu hỏi thành các Lô 50 câu để giải bài hàng loạt qua AI, và hợp nhất kết quả trở lại web.

### Các phân hệ chính trong Menu QII:
* **Phân hệ 1 (Toán học & Tư duy định lượng):** Quét đề thi, bóc tách cẩm nang bài học theo Mục lục (TOC Smart-Jump), xuất bản PDF Vector sách giáo khoa.
* **Phân hệ 2 (Tư duy định tính, Tiếng Anh, KHTN):** Quét đề thi Ngữ văn/Khoa học, bóc tách chùm câu hỏi đọc hiểu kèm ngữ cảnh chung (`sharedPassage`).
* **Công cụ Studio & Vận hành:**
  - Khởi chạy Web Server cục bộ tại `http://127.0.0.1:5001` ([qa_server.py](file:///E:/testcapture/QII_PDF_EXTRACTOR/qa_server.py)).
  - Tự động hút file kết quả AI giải từ thư mục `Downloads` ([merge_solved_batches.py](file:///E:/testcapture/QII_PDF_EXTRACTOR/merge_solved_batches.py)).

---

## 2. FLOWCHART HOẠT ĐỘNG: QUY TRÌNH SỐ HÓA PDF & VÒNG LẶP GIẢI AI

```mermaid
flowchart TD
    subgraph PDFIngestion ["1. Nạp Sách & Bóc Tách PDF"]
        PDFFile["Sách Chuyên Đề PDF (Trong INPUT/)"] --> P2I["pdf_ingestion.py: Render ảnh 300 DPI"]
        P2I --> TOC["toc_lesson_extractor.py: Quét Mục lục (TOC Smart-Jump)"]
        TOC --> PageImages["Tập ảnh trang sách theo chuyên đề"]
    end

    subgraph ExtractionAndRouting ["2. Trích Xuất & Phân Luồng Câu Hỏi"]
        PageImages --> RecEngine["pdf_reconstructor.py: Gọi Gemini Vision bóc tách"]
        RecEngine --> CropFigures["cv_analyzer.py: Cắt hình, lọc BBox rác & Snap khoảng trắng"]
        CropFigures --> Router["router.py: QuestionRouter"]
        
        Router -->|"Đủ Lời giải & Đáp án"| R_Ready["Output/EMP/Ready_For_Web/"]
        Router -->|"Thiếu Lời giải / Cần AI bổ sung"| R_Needs["Output/EMP/Needs_Solution_Processing/"]
        Router -->|"Bị lỗi / Nghi ngờ dữ liệu xấu"| R_Flag["Output/EMP/Flagged_Review/"]
    end

    subgraph BatchPackingWorkstation ["3. Đóng Gói Lô & Trạm Giải AI"]
        R_Needs --> Packager["batch_packager.py: Gom cụm thành các Lô 50 câu"]
        Packager --> OutBatches["_Batches_50_Va_Word/"]
        OutBatches --> OutDocx["File Word .docx (Duyệt mắt & In ấn)"]
        OutBatches --> OutPrompt["File Prompt .json (Dán vào AI: Claude / Gemini)"]
    end

    subgraph StudioInteraction ["4. Studio Tương Tác: Web & Tự Động Đồng Bộ"]
        OutPrompt --> WebStudio["qa_server.py: Mở Web Studio (http://127.0.0.1:5001)"]
        WebStudio -->|"1-Click Copy Prompt"| AI_Worker["Mô hình AI giải quyết Lô 50 câu"]
        AI_Worker -->|"Tải file JSON giải về"| DownloadsDir["Thư mục Downloads máy tính"]
        
        DownloadsDir --> AutoSync["merge_solved_batches.py: Tự động hút file từ Downloads"]
        AutoSync --> CheckPedagogy["Xác thực chuẩn Sư phạm HSA (Phương pháp, Lời giải, Kết luận)"]
        CheckPedagogy -->|"Hợp lệ 100%"| PromoteToReady["Cập nhật & Đẩy câu hỏi sang Ready_For_Web/"]
        CheckPedagogy -->|"Sai sót"| KeepInReview["Giữ lại kiểm tra"]
    end

    subgraph ProductionSync ["5. Đẩy Lên Nền Tảng HSARoom"]
        PromoteToReady --> CloudSync["DONG_BO_TIEN_DO_TU_WEB.bat / sync_cloud_to_local.js"]
        CloudSync --> TursoDB[("Turso libSQL Cloud Database")]
        PromoteToReady --> PublicImages["public/Images/ (Kho ảnh web sản phẩm)"]
    end
```

---

## 3. CHI TIẾT CÁC MODULE KỸ THUẬT NÒNG CỐT

### 3.1. Phân loại và Định tuyến câu hỏi ([router.py](file:///E:/testcapture/QII_PDF_EXTRACTOR/router.py))
Hàm định tuyến nhận diện tính đầy đủ của trường `solution`:
```python
class QuestionRouter:
    @staticmethod
    def route_question(q_data: dict) -> str:
        # 1. Kiểm tra cờ cách ly lỗi
        if q_data.get("is_flagged") or not q_data.get("question"):
            return "Flagged_Review"
            
        # 2. Kiểm tra chất lượng lời giải
        sol = q_data.get("solution", "").strip()
        ans = q_data.get("answer", "").strip()
        
        # Nếu lời giải chứa placeholder tạm bợ hoặc quá ngắn (< 30 ký tự)
        if not sol or "đang cập nhật" in sol.lower() or len(sol) < 30 or not ans:
            return "Needs_Solution_Processing"
            
        # 3. Đạt chuẩn đầy đủ đưa thẳng lên Web
        return "Ready_For_Web"
```

### 3.2. Đóng gói lô câu hỏi ([batch_packager.py](file:///E:/testcapture/QII_PDF_EXTRACTOR/batch_packager.py))
- Quét toàn bộ các câu hỏi nằm trong `Needs_Solution_Processing`.
- Tách thành 2 luồng độc lập:
  - **Lô Chữ (Text Batches):** Gồm các câu hỏi thuần túy công thức toán, không có hình vẽ (`_images == []`).
  - **Lô Hình (Image Batches):** Gồm các câu hỏi có chứa đồ thị hoặc hình học không gian (`_images != []`).
- Mỗi lô chứa đúng 50 câu hỏi.
- Xuất ra 3 tệp cho mỗi lô:
  1. `Batch_XX_PROMPT.txt`: Chứa toàn bộ câu hỏi và prompt định dạng chuẩn Markdown KaTeX 3 bước sư phạm để copy dán trực tiếp vào AI.
  2. `Batch_XX_DATA.json`: Dữ liệu JSON thô dùng để web load.
  3. `Batch_XX_REVIEW.docx`: File Word có hình ảnh chèn sẵn để in ra giấy hoặc biên tập thủ công.

### 3.3. Tự động hợp nhất kết quả giải ([merge_solved_batches.py](file:///E:/testcapture/QII_PDF_EXTRACTOR/merge_solved_batches.py))
- Cơ chế 1-Click: Tự động quét thư mục `C:\Users\Admin\Downloads` tìm các file có tên dạng `Batch_*_SOLVED.json` hoặc `Batch_*.json`.
- Phân tích cú pháp từng câu trong file tải về:
  - Kiểm tra trường `answer` có giá trị hay không.
  - Kiểm tra cấu trúc lời giải có đủ 3 phần: `**Phương pháp:**`, `**Lời giải chi tiết:**`, `**Kết luận:**`.
  - Giữ nguyên các BBox và đường dẫn ảnh `_images`, `_solution_images` đã có từ trước.
- Di chuyển tệp JSON tương ứng từ thư mục `Needs_Solution_Processing` sang `Ready_For_Web`.
- Tự động đóng gói lại (Repackage) các lô còn lại để số thứ tự luôn liên tục.

### 3.4. Trạm làm việc Web Studio Cục bộ ([qa_server.py](file:///E:/testcapture/QII_PDF_EXTRACTOR/qa_server.py))
- Chạy bằng Flask / Python HTTP Server tại địa chỉ: `http://127.0.0.1:5001`.
- Chức năng:
  - Nút **"Copy Prompt" 1-Click:** Tự động nạp nội dung 50 câu hỏi vào clipboard của hệ thống.
  - Vùng kéo thả (Dropzone) tiếp nhận trực tiếp file JSON lời giải từ AI.
  - Preview trực tiếp công thức toán học KaTeX và hình ảnh đính kèm trước khi đưa vào kho chính thức.

---

## 4. HƯỚNG DẪN THỰC THI QII DÀNH CHO DEVELOPER

### 4.1. Khởi động menu điều khiển trung tâm
Nhấp đúp vào icon `QII.lnk` trên Desktop hoặc chạy lệnh:
```bash
cd /d "E:\testcapture\QII_PDF_EXTRACTOR"
python menu.py
```

### 4.2. Các tác vụ thường dùng nhất
1. **Quét sách PDF mới (Tùy chọn 1):** Đặt file PDF vào thư mục `INPUT/`, chọn Tùy chọn 1, nhập mã sách (ví dụ `EMP`), trang bắt đầu và số trang cần quét.
2. **Mở Web Studio (Tùy chọn 8):** Mở trình duyệt tại `http://127.0.0.1:5001` để làm việc với các Lô câu hỏi.
3. **Hút kết quả vừa giải xong (Tùy chọn 9):** Tải file lời giải từ AI về máy, chọn Tùy chọn 9, hệ thống sẽ tự động tìm kiếm trong Downloads và cập nhật toàn bộ kho câu hỏi trong 3 giây.
4. **Tái đóng gói Lô câu hỏi thủ công:**
   ```bash
   python batch_packager.py
   ```
5. **Chạy kiểm tra chất lượng hình ảnh toàn bộ kho đề:**
   ```bash
   python audit_images.py
   ```

### 4.3. Kiểm tra ảnh crop Toán (nâng cấp 29/10/2026)

- Trong menu QII, chọn **10** để tạo và mở `Output/EMP/Needs_Solution_Processing/Tu_Duy_Dinh_Luong/Crop_Review.html`. Báo cáo xếp ảnh nghi lỗi lên trước, kèm câu hỏi và trang PDF gốc; việc kiểm tra không sửa ảnh.
- Khi cắt ảnh mới, `crop_quality_guard.py` chỉ tự bỏ dải chân trang xanh nếu nó phủ gần hết chiều ngang và chạm đáy ảnh. Trên bộ 184 ảnh Empire Team đã đối chiếu, quy tắc này chỉ tác động 2 ảnh có chân trang thực sự.
- Nếu ảnh cắt trông như một khối chữ, `gemini_crop_recheck.py` hỏi Gemini một lần nữa trên trang hiện tại và trang kế tiếp. Chỉ thay ảnh khi bản tìm lại có dấu hiệu hình vẽ rõ hơn và ít chữ rời hơn. Trường hợp không chắc chắn giữ kết quả cũ để người dùng xem trong báo cáo.
- `cv_analyzer.py` giữ ảnh gốc khi bước làm sạch có nguy cơ xóa nhiều nét mờ. Các bước này bổ sung cho khung cắt hiện có; không tự xử lý mọi trường hợp chữ dính hoặc AI chọn sai nhưng ảnh trông vẫn giống hình.
