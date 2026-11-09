# TỔNG HỢP TOÀN DIỆN CÁC LỖI TỪ DỮ LIỆU ĐẦU VÀO & QUY CHUẨN DÀNH CHO AGENT LÀM ĐỀ HSA

> **Tài liệu bàn giao kỹ thuật:** Dành riêng cho Agent / Pipeline biên tập câu hỏi thi Đánh giá năng lực ĐHQGHN (HSA).  
> **Căn cứ phân tích:** Dữ liệu thực nghiệm trích xuất từ 6.215 câu hỏi Định lượng, 9.716 câu hỏi Ngân hàng trung tâm, 1.132 câu Studio và 18 phiếu phản ánh lỗi thực tế trên hệ thống.

---

## 1. TỔNG QUAN THỐNG KÊ LỖI ĐẦU VÀO (INPUT DEFECT METRICS)

Qua quá trình rà soát toàn diện trên 43 file đề thi, cơ sở dữ liệu `question_bank.json`, `studio_questions.json` và hệ thống báo cáo lỗi `question_reports.json`, các lỗi phát sinh tập trung vào **6 nhóm chính**:

| Nhóm Lỗi | Hạng Mục Lỗi | Số Lượng Phát Hiện | Mức Độ Nghiêm Trọng | Hậu Quả Trên Giao Diện |
| :--- | :--- | :---: | :---: | :--- |
| **Nhóm 1** | Lỗi TeX escape (`\r\right)`, `ight)`, `\left` thiếu đóng) | **1.511 vị trí** | **CRITICAL** | KaTeX parser vỡ, hiện dòng code đỏ (`#cc0000`) |
| **Nhóm 2** | Trùng lặp ngữ liệu & nhồi đoạn văn vào tiêu đề | **238 câu chùm** | **HIGH** | Giao diện bị nhân đôi bài đọc, chữ biến thành ALL-CAPS |
| **Nhóm 3** | Nhắc tới hình vẽ/đồ thị nhưng không có ảnh đính kèm | **41 câu hỏi** | **BLOCKER** | Học sinh không có dữ kiện làm bài (bị cô lập) |
| **Nhóm 4** | Khai báo trùng ảnh (`imageUrl` + Markdown `![...]` trong text) | **18 câu hỏi** | **MEDIUM** | Màn hình hiển thị 2 ảnh giống hệt nhau xếp chồng |
| **Nhóm 5** | Đề thi thiếu câu (46/50 câu) & sai tỷ lệ câu điền đáp án | **17 đề thi** | **HIGH** | Vi phạm ma trận ĐHQGHN, admin tool cảnh báo thiếu đề |
| **Nhóm 6** | Sai đề, thiếu dữ kiện, lệch bảng xét dấu do OCR/nhập liệu | **18 phiếu báo** | **HIGH** | Học sinh khiếu nại, dữ kiện toán học vô nghiệm/sai đáp số |

---

## 2. PHÂN TÍCH CHI TIẾT 6 NHÓM LỖI & QUY TẮC PHÒNG NGỪA

### NHÓM 1: CÁC DỊ TẬT LATEX & BỘ PHÂN TÍCH KATEX (CHỮ ĐỎ `#cc0000`)

#### 1.1. Lỗi mất dấu escape dẫn tới `\r\right)` hoặc `ight)`
- **Cơ chế lỗi:** Khi chuyển đổi chuỗi qua các bộ lọc regex hoặc parse JSON không đúng cách, ký tự `\r` bị hiểu là mã điều khiển xuống dòng (Carriage Return `0x0D`). Khi ghép chuỗi lại hoặc sửa lỗi tự động, lệnh `\right)` bị biến thành `\r\right)` hoặc mất hẳn dấu gạch chéo thành `ight)`.
- **Hậu quả:** KaTeX hiểu `\r` là macro dấu mũ tròn (ring accent trong tiếng Latinh), ném lỗi:  
  `KaTeX parse error: Got function '\right' with no arguments as argument to '\r'`.  
  Hoặc `Expected '\right', got 'EOF'` khi `\left(` không tìm thấy `\right)`.
- **Ví dụ thực tế trong đề `dinh-luong-03-q47`:**
  ```latex
  % ❌ SAI (Gây chữ đỏ)
  S = \left(\overrightarrow{MI} + \overrightarrow{IA}\r\right) \cdot \left(\overrightarrow{MI} + \overrightarrow{IB}\r\right)
  \Rightarrow I\left(-\dfrac{3}{16}; \dfrac{1}{8}; \dfrac{1}{2}ight)

  % ✅ ĐÚNG (Chuẩn KaTeX)
  S = \left(\overrightarrow{MI} + \overrightarrow{IA}\right) \cdot \left(\overrightarrow{MI} + \overrightarrow{IB}\right)
  \Rightarrow I\left(-\dfrac{3}{16}; \dfrac{1}{8}; \dfrac{1}{2}\right)
  ```
- **Quy tắc bắt buộc cho Agent:** Trong chuỗi JSON, ký tự backslash luôn phải được escape kép `\\right)`. Tuyệt đối không để sót chuỗi `ight)` hoặc `\r\right)`.

#### 1.2. Lỗi `\left[` hoặc `\left\{` không có dấu đóng `\right.`
- **Cơ chế lỗi:** Khi trình bày hệ phương trình hoặc tuyển tập nghiệm bằng `\left[ \begin{array}{l} ... \end{array}`, tác giả quên dấu chấm kết thúc `\right.`.
- **Ví dụ thực tế trong đề `dinh-luong-05-q40`:**
  ```latex
  % ❌ SAI
  \left[ \begin{array}{l} m^2 + m - 2 < 0 \\ II' > R + R' \end{array} \right. \Leftrightarrow \left

  % ✅ ĐÚNG
  \left[ \begin{aligned} m^2 + m - 2 < 0 \\ II' > R + R' \end{aligned} \right.
  ```

#### 1.3. Lỗi lệnh xuống dòng `\\` nằm ngoài môi trường toán học
- **Cơ chế lỗi:** Viết công thức nhiều dòng trong `$$...$$` nhưng không bọc trong môi trường `\begin{aligned} ... \end{aligned}`.
- **Quy tắc bắt buộc:** Bất kỳ khối công thức `$$...$$` nào có từ 2 dòng trở lên (chứa `\\`) bắt buộc phải bọc bằng `\begin{aligned} ... \end{aligned}`.

#### 1.4. Lỗi lồng dấu `$` (`Nested Delimiters`)
- **Cơ chế lỗi:** Trong câu giải thích có đoạn: `Khi đó: $$S = 8MI^2 + $\overrightarrow{IA}$.$\overrightarrow{IB}$...$$`. Dấu `$` bị mở lặp bên trong khối `$$...$$`, làm vỡ toàn bộ cấu trúc hiển thị toán.
- **Quy tắc bắt buộc:** Tuyệt đối không dùng dấu `$` đơn lẻ bên trong khối `$$...$$`.

---

### NHÓM 2: LỖI CẤU TRÚC NGỮ LIỆU ĐỌC HIỂU (PASSAGE & CONTEXT CLUSTERS)

#### 2.1. Lỗi nhồi toàn bộ bài trích vào `groupInstruction`
- **Cơ chế lỗi:** Tác giả đưa cả bài văn 1.800 chữ vào trường `groupInstruction`:  
  `"groupInstruction": "Dựa vào thông tin dưới đây để trả lời các câu hỏi từ 16-20:\n\n(1) Pháp chạy, Nhật hàng..."`  
  Đồng thời lại gán chính văn bản đó vào trường `sharedPassage`.
- **Hậu quả:** Khi render trên giao diện:
  + Thanh tiêu đề cột trái (vốn dành cho nhãn ngắn 3-5 từ) nhận nguyên chuỗi 1.800 từ và bị class CSS `uppercase tracking-wider` biến thành khối chữ IN HOA toàn bộ (ALL-CAPS).
  + Thân bài đọc bên dưới lại in tiếp lần thứ hai `sharedPassage` $\to$ Người dùng nhìn thấy 2 bài văn giống hệt nhau xếp chồng.
- **Quy chuẩn phân tách trường bắt buộc cho Agent:**
  ```json
  {
    "passageTitle": "Ngữ liệu đọc hiểu (Câu 16 - 20)",
    "groupInstruction": "Dựa vào thông tin dưới đây để trả lời các câu hỏi từ 16 đến 20:",
    "sharedPassage": "(1) Pháp chạy, Nhật hàng, vua Bảo Đại thoái vị. Dân ta đã đánh đổ các xiềng xích thực dân gần một trăm năm nay để gây dựng nên nước Việt Nam Dân chủ Cộng hòa...\n(Hồ Chí Minh, Tuyên ngôn Độc lập, Ngữ văn 12)"
  }
  ```
  + `passageTitle`: Tối đa 60 ký tự, là nhãn định danh ngắn (ví dụ: `"Tuyên ngôn Độc lập - Hồ Chí Minh"` hoặc `"Ngữ liệu đọc hiểu tham chiếu"`).
  + `groupInstruction`: Chỉ chứa câu mệnh lệnh chỉ dẫn (1 dòng duy nhất).
  + `sharedPassage` (hoặc `passage`): Chứa nội dung tác phẩm/đoạn trích thuần túy, không chèn lại câu chỉ dẫn "Dựa vào thông tin...".

#### 2.2. Lỗi câu hỏi mồ côi (Orphan Passage Question)
- **Cơ chế lỗi:** Đề bài ghi: *"Xác định phép liên kết về hình thức được sử dụng trong đoạn (7) của văn bản trên"* nhưng cả `passage`, `sharedPassage`, `contextId` đều để trống `null`. Học sinh mở đề thi lên không hề có bài đọc để tham chiếu.
- **Quy tắc bắt buộc:** Mọi câu hỏi có cụm từ "đoạn trích", "văn bản trên", "bài thơ trên", "theo tác giả trong đoạn" bắt buộc phải có `sharedPassage` hoặc `passage` đi kèm.

---

### NHÓM 3: LỖI HÌNH VẼ, ĐỒ THỊ VÀ BẢNG BIẾN THIÊN (MISSING & DUPLICATE IMAGES)

#### 3.1. 41 câu hỏi nhắc đến hình vẽ nhưng khuyết ảnh (Missing Figures)
- **Thống kê:** Phát hiện 41 câu hỏi trong 125 đề Toán nhắc tới "như hình vẽ", "có bảng biến thiên như sau", "đồ thị như hình dưới" nhưng `imageUrl` là `null` và không có hình trong text.
- **Nguyên nhân:** File nguồn OCR từ bản in PDF nhận diện được text nhưng bỏ sót phần cắt (crop) ảnh hoặc không gắn link ảnh vào câu hỏi.
- **Quy tắc bắt buộc:**
  + Nếu bài toán cần đồ thị/hình vẽ: Bắt buộc trường `imageUrl` phải trỏ tới file ảnh vật lý hợp lệ (ví dụ: `"Images/dinh-luong-02-q15.png"`).
  + Nếu là bảng biến thiên hoặc bảng số liệu đơn giản: Có thể vẽ bằng LaTeX mảng `\begin{array}` hoặc cú pháp bảng Markdown chuẩn, tuyệt đối không viết văn bản suông "có bảng biến thiên như sau:" rồi để trống.

#### 3.2. Lỗi khai báo ảnh lặp đôi (Duplicate Image Declaration)
- **Cơ chế lỗi:** Vừa khai báo trường `imageUrl: "Images/hinh1.png"`, vừa chèn thẻ Markdown `![Hình minh họa](Images/hinh1.png)` vào cuối trường `text`.
- **Hậu quả:** Giao diện thi render cả hai khiến học sinh nhìn thấy 2 hình ảnh giống hệt nhau.
- **Quy tắc bắt buộc:** Chỉ khai báo ảnh tại duy nhất trường `imageUrl: "Images/..."`. Không chèn thêm thẻ Markdown ảnh vào trong trường `text`.

---

### NHÓM 4: LỖI CẤU TRÚC ĐỀ THI & MA TRẬN ĐHQGHN (EXAM INTEGRITY)

#### 4.1. Đề thi thiếu số lượng câu (Lỗi 46/50 câu)
- **Thống kê:** 17 đề thi định lượng (như `dinh-luong-29`, `dinh-luong-30`, `dinh-luong-36`...) chỉ có 46 câu hỏi thay vì 50 câu.
- **Nguyên nhân:** Khi tách file từ các chùm câu hỏi 3 câu hoặc 5 câu, quá trình import bị drop một cụm câu cuối cùng (thường là câu 47-50).
- **Quy tắc bắt buộc:**
  + Đề chuyên đề (Định lượng, Định tính, Tiếng Anh, Khoa học): Phải có **đúng 50 câu hỏi** (không được 46, 48 hay 52 câu).
  + Đề Full HSA: Phải có **đúng 150 câu hỏi** chia làm 3 phần độc lập.

#### 4.2. Sai phân bổ dạng câu hỏi Phần 1 (Tư duy Định lượng)
- **Quy chuẩn ĐHQGHN:** Phần 1 gồm đúng:
  + **35 câu trắc nghiệm khách quan 4 lựa chọn (MCQ):** `type: "mcq"` hoặc `"multiple-choice"`, `options` gồm 4 phần tử.
  + **15 câu điền đáp án ngắn:** `type: "fill-in"` hoặc `"short_answer"`, `options` rỗng, học sinh tự nhập số nguyên hoặc số thập phân.
- **Lỗi phổ biến:** Nhiều đề đưa toàn bộ 50 câu thành trắc nghiệm A/B/C/D hoặc chỉ có 5-10 câu điền số.

---

### NHÓM 5: LỖI PHƯƠNG ÁN TRẮC NGHIỆM & ĐÁP ÁN (OPTIONS & ANSWER KEY)

#### 5.1. Lệnh LaTeX trần trong phương án trắc nghiệm
- **Cơ chế lỗi:** Phương án trắc nghiệm lưu dạng: `text: "\\frac{1}{2}"` hoặc `text: "\\cos \\varphi"` mà không bọc trong cặp `$...$`.
- **Quy tắc bắt buộc:** Mọi biểu thức toán học trong phương án trắc nghiệm đều phải bọc trong `$...$`, ví dụ: `text: "$\\dfrac{1}{2}$"`.

#### 5.2. Không nhất quán giữa `correctAnswerId` và `options`
- **Cơ chế lỗi:**
  + `options` có các `id` là `"opt-1"`, `"opt-2"`, `"opt-3"`, `"opt-4"` nhưng `correctAnswerId` lại ghi `"A"` hoặc `"1"`.
  + Hoặc ngược lại: `options` dùng nhãn `"A"`, `"B"`, `"C"`, `"D"` nhưng `correctAnswerId` lại ghi `"opt-16-d"`.
- **Quy tắc bắt buộc:** Cần chuẩn hóa đồng nhất:
  ```json
  {
    "options": [
      { "id": "A", "label": "A", "text": "$y' < 0, \\forall x \\neq -1$." },
      { "id": "B", "label": "B", "text": "$y' > 0, \\forall x \\neq -1$." },
      { "id": "C", "label": "C", "text": "$y' < 0, \\forall x \\in \\mathbb{R}$." },
      { "id": "D", "label": "D", "text": "$y' > 0, \\forall x \\in \\mathbb{R}$." }
    ],
    "correctAnswerId": "A"
  }
  ```

---

### NHÓM 6: LỖI SƯ PHẠM VÀ DỮ KIỆN TOÁN HỌC (TỪ PHẢN ÁNH THỰC TẾ)

Trích xuất từ danh sách 18 báo cáo của học sinh và quản trị viên trong `question_reports.json`:

1. **Bảng xét dấu đạo hàm bị nghịch lý (Câu `dl-q1`):** Các khoảng đổi dấu của $f'(x)$ không khớp với các điểm cực trị đã kết luận trong lời giải.
2. **Sai thông số bài toán thực tế (Câu `BEMPK0074`):** Bài toán cổng parabol rộng 12m, cao 15m; con nhện bò từ điểm $A$ đến điểm $X$ nhưng đề bài khuyết mất tung độ hoặc hoành độ của điểm $X$, khiến không thể tính được quãng đường.
3. **Hàm số phân nhánh khuyết tính liên tục (Câu `dinh-luong-103-q20`):** Cho hàm ghép nhánh nhưng công thức tại điểm ranh giới $x=0$ không xác định, dẫn tới kết quả không có giá trị $m$ thỏa mãn.
4. **Trống lời giải chi tiết:** Có 6 câu trong hệ thống ghi `"explanation": ""` $\to$ Học sinh làm xong không có căn cứ đối chiếu phương pháp.

---

## 3. KHUNG JSON CHUẨN MẪU CHO AGENT SOẠN ĐỀ (STRICT CONTRACT)

Mọi câu hỏi do Agent tạo ra phải tuân thủ nghiêm ngặt schema sau:

### 3.1. Dạng câu hỏi trắc nghiệm đơn lẻ (MCQ)
```json
{
  "id": "hsa-dl-01-q01",
  "section": "quantitative",
  "subject": "Toán học",
  "topic": "Hàm số & Đồ thị",
  "type": "mcq",
  "text": "Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = x(x - 1)^2 (x + 2)$ với mọi $x \\in \\mathbb{R}$. Số điểm cực trị của hàm số đã cho là",
  "imageUrl": null,
  "options": [
    { "id": "A", "label": "A", "text": "$1$." },
    { "id": "B", "label": "B", "text": "$2$." },
    { "id": "C", "label": "C", "text": "$3$." },
    { "id": "D", "label": "D", "text": "$4$." }
  ],
  "correctAnswerId": "B",
  "explanation": "**Phương pháp:**\n- Điểm cực trị của hàm số là nghiệm bội lẻ của phương trình $f'(x) = 0$.\n\n**Lời giải chi tiết:**\n- Bước 1: Giải phương trình đạo hàm bằng 0:\n  $$f'(x) = 0 \\Leftrightarrow x(x - 1)^2 (x + 2) = 0 \\Leftrightarrow \\left[ \\begin{aligned} x &= 0 \\\\ x &= 1 \\text{ (nghiệm kép)} \\\\ x &= -2 \\end{aligned} \\right.$$\n- Bước 2: Nhận xét tính đổi dấu của đạo hàm:\n  Qua $x = 0$ và $x = -2$, $f'(x)$ đổi dấu. Qua $x = 1$, $f'(x)$ không đổi dấu do là nghiệm bội hai.\n- Bước 3: Kết luận:\n  Hàm số có đúng 2 điểm cực trị.\n\n**Kết luận:**\n- Đáp án: Chọn B."
}
```

### 3.2. Dạng câu hỏi đọc hiểu theo chùm (Passage Cluster)
```json
{
  "id": "hsa-dt-01-q16",
  "section": "qualitative",
  "subject": "Ngữ văn",
  "topic": "Đọc hiểu Văn bản",
  "type": "mcq",
  "isGroup": true,
  "groupRange": "16-20",
  "passageTitle": "Tuyên ngôn Độc lập - Hồ Chí Minh",
  "groupInstruction": "Dựa vào thông tin dưới đây để trả lời các câu hỏi từ 16 đến 20:",
  "sharedPassage": "(1) Pháp chạy, Nhật hàng, vua Bảo Đại thoái vị. Dân ta đã đánh đổ các xiềng xích thực dân gần một trăm năm nay để gây dựng nên nước Việt Nam Dân chủ Cộng hòa...\n(Hồ Chí Minh, Tuyên ngôn Độc lập, Ngữ văn 12)",
  "text": "Xác định phép liên kết về hình thức được sử dụng trong đoạn (7) của văn bản trên.",
  "options": [
    { "id": "A", "label": "A", "text": "Phép nối, phép lặp, phép liên tưởng." },
    { "id": "B", "label": "B", "text": "Phép thế, phép nối, phép đồng nghĩa." },
    { "id": "C", "label": "C", "text": "Phép trái nghĩa, phép đồng nghĩa, phép liên tưởng." },
    { "id": "D", "label": "D", "text": "Phép lặp, phép nối, phép thế." }
  ],
  "correctAnswerId": "D",
  "explanation": "**Phương pháp:**\n- Phân tích ngữ cảnh và các phương thức liên kết câu trong tiếng Việt.\n\n**Lời giải chi tiết:**\n- Trong đoạn (7):\n  + Phép nối: sử dụng quan hệ từ \"và\".\n  + Phép lặp: lặp lại cụm từ \"tự do, độc lập\".\n  + Phép thế: dùng từ thay thế \"ấy\".\n\n**Kết luận:**\n- Đáp án: Chọn D."
}
```

### 3.3. Dạng câu hỏi điền số ngắn (Numeric Fill-in)
```json
{
  "id": "hsa-dl-01-q36",
  "section": "quantitative",
  "subject": "Toán học",
  "topic": "Tổ hợp & Xác suất",
  "type": "fill-in",
  "text": "Có bao nhiêu số tự nhiên có $4$ chữ số đôi một khác nhau được lập từ các chữ số $1, 2, 3, 4, 5, 6$?",
  "imageUrl": null,
  "options": [],
  "correctAnswerId": "360",
  "explanation": "**Phương pháp:**\n- Số cách chọn và sắp xếp $4$ chữ số từ $6$ chữ số phân biệt là một chỉnh hợp chập $4$ của $6$.\n\n**Lời giải chi tiết:**\n- Số các số tự nhiên thỏa mãn là:\n  $$A_6^4 = \\dfrac{6!}{(6 - 4)!} = 6 \\cdot 5 \\cdot 4 \\cdot 3 = 360$$\n\n**Kết luận:**\n- Đáp số: 360."
}
```

---

## 4. BẢNG CHECKLIST NGHIỆM THU TỰ ĐỘNG (PRE-FLIGHT VALIDATION)

Trước khi xuất bất kỳ file đề thi JSON nào vào hệ thống, Agent làm đề bắt buộc phải chạy qua 8 bước kiểm thử tự động sau:

- [ ] **1. Kiểm tra cặp `$`:*** Tổng số ký tự `$` trong mỗi trường văn bản phải là số chẵn. Không có lệnh LaTeX nào nằm ngoài cặp `$`.
- [ ] **2. Kiểm tra KaTeX parse:** Chạy hàm `katex.renderToString(math, { throwOnError: true })` với 100% biểu thức. Lỗi KaTeX phải bằng đúng `0`.
- [ ] **3. Kiểm tra biến thể `ight)`:** Tìm kiếm bằng regex `/(^|[^\\])ight([)\]}|.])/`. Số kết quả phát hiện phải bằng `0`.
- [ ] **4. Kiểm tra ảnh vật lý:** Nếu `imageUrl` khác `null`, file ảnh tương ứng bắt buộc phải tồn tại trong thư mục `public/Images/`.
- [ ] **5. Kiểm tra khai báo kép:** Nếu `imageUrl` tồn tại, thân `text` tuyệt đối không được chứa cú pháp Markdown `![...]`.
- [ ] **6. Kiểm tra cấu trúc ngữ liệu:** Không đặt văn bản bài đọc vào `groupInstruction`. `passageTitle` không được vượt quá 80 ký tự.
- [ ] **7. Kiểm tra sĩ số đề:** Đề chuyên đề có chính xác 50 câu (gồm 35 MCQ + 15 điền số đối với Toán). Đề Full có chính xác 150 câu.
- [ ] **8. Kiểm tra tính sư phạm:** 100% câu hỏi có `explanation` đầy đủ 3 phần: `Phương pháp`, `Lời giải chi tiết` (tách dòng riêng khối `$$...$$`), `Kết luận`. Không dùng icon cảm xúc, không chêm tiếng Anh thừa.
