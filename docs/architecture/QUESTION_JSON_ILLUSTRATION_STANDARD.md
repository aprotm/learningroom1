# CẨM NANG ĐỊNH DẠNG JSON & QUY CHUẨN BIÊN SOẠN HÌNH MINH HỌA (HSAROOM EMERALD)
**Tài liệu dành cho:** Ban Chuyên môn, Biên tập viên Đề thi & Kỹ sư Dữ liệu (Content & Data Team)  
**Phạm vi áp dụng:** Bộ đề thi chuẩn hóa HSA trong `src/data/exams/*.json` và `src/data/db/question_bank.json`  
**Phiên bản:** 1.0 (Quy chuẩn hóa dựa trên phong cách tối giản Fervid & HSARoom Emerald)

---

## 1. MỤC TIÊU & TẠI SAO PHẢI CHUẨN HÓA?

Trước đây, câu hỏi có hình minh họa thường dùng ảnh chụp màn hình cắt vội từ đề PDF, dẫn đến:
1. Độ phân giải kém, chữ số bị vỡ hạt mờ nhòe trên màn hình di động.
2. Màu sắc lộn xộn (nền xám, watermark nguồn khác, viền khung rối mắt).
3. Thiếu dữ liệu số liệu nguồn gốc, khi cần dịch đề hoặc đổi giao diện không thể tái tạo lại được.

Quy chuẩn này thiết lập phương pháp biên soạn hiện đại: **Lưu trữ dữ liệu số liệu gốc có cấu trúc (`chart_spec`)** và **Xuất ảnh đồ họa chuẩn 1024px Retina với phong cách HSARoom Emerald (`#0B3B24`)**.

---

## 2. QUY CHUẨN ĐẶT TÊN & TỔ CHỨC FILE TÀI NGUYÊN

Mọi hình ảnh phục vụ đề thi bắt buộc đặt tại thư mục tĩnh:
```
public/images/exams/[ma_de_thi]/[ten_hinh_anh].png
```
- **Quy tắc đặt tên file:** `q[so_cau]_[loai_hinh]_[mo_ta_ngan].png`
  - Ví dụ biểu đồ cột câu 12 đề Định lượng 01: `q12_bar_coffee_export.png`
  - Ví dụ biểu đồ tròn câu 18 đề Định lượng 01: `q18_pie_family_expense.png`
  - Ví dụ đồ thị hàm số câu 35 đề Định lượng 01: `q35_plot_integral_f_x.png`
  - Ví dụ hình không gian câu 41 đề Định lượng 01: `q41_geo_pyramid_sabc.png`
- **Kích thước chuẩn:** Chiều rộng cố định `1024px`, chiều cao từ `680px - 750px` (tỉ lệ 3:2 hoặc 4:3).
- **Định dạng file:** PNG 24-bit hoặc WebP, nền trắng thuần `#FFFFFF`.

---

## 3. CẤU TRÚC TRƯỜNG DỮ LIỆU TRONG QUESTION JSON SCHEMA

Một câu hỏi có hình minh họa hoàn chỉnh bắt buộc chứa các trường sau:

```json
{
  "id": "q_dl01_012",
  "questionNumber": 12,
  "type": "multiple-choice",
  "subject": "math",
  "topic": "data_analysis",
  "text": "Dựa vào biểu đồ dưới đây về sản lượng lúa xuất khẩu 5 tháng đầu năm, hãy cho biết tháng nào có sản lượng tăng nhiều nhất so với tháng ngay trước đó?",
  "imageUrl": "/images/exams/dinh-luong-01/q12_bar_coffee_export.png",
  "chart_spec": {
    "type": "bar",
    "theme": "emerald",
    "title": "Sản lượng lúa xuất khẩu 5 tháng đầu năm",
    "categories": ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5"],
    "values": [180, 165, 210, 195, 250],
    "ylabel": "Sản lượng (nghìn tấn)",
    "ymax": 300
  },
  "options": [
    { "id": "A", "text": "Tháng 2" },
    { "id": "B", "text": "Tháng 3" },
    { "id": "C", "text": "Tháng 4" },
    { "id": "D", "text": "Tháng 5" }
  ],
  "correctAnswerId": "D",
  "explanation": "..."
}
```

---

## 4. BỐN MẪU DỮ LIỆU JSON ĐIỂN HÌNH

### Mẫu 1: Câu hỏi Xử lý số liệu - Biểu đồ cột (Bar Chart)
```json
{
  "id": "hsa_dl01_q15",
  "questionNumber": 15,
  "type": "multiple-choice",
  "text": "Biểu đồ cột dưới đây thể hiện sản lượng lúa xuất khẩu của một vùng trong 5 tháng đầu năm. Tổng sản lượng lúa xuất khẩu trong cả 5 tháng đạt bao nhiêu nghìn tấn?",
  "imageUrl": "/images/exams/dinh-luong-01/q15_bar_rice_export.png",
  "chart_spec": {
    "type": "bar",
    "theme": "emerald",
    "title": "Sản lượng lúa xuất khẩu 5 tháng đầu năm",
    "categories": ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5"],
    "values": [180, 165, 210, 195, 250],
    "ylabel": "Sản lượng (nghìn tấn)",
    "ymax": 300
  },
  "options": [
    { "id": "A", "text": "980 nghìn tấn" },
    { "id": "B", "text": "1000 nghìn tấn" },
    { "id": "C", "text": "1020 nghìn tấn" },
    { "id": "D", "text": "950 nghìn tấn" }
  ],
  "correctAnswerId": "B",
  "explanation": "**Phương pháp:**\n- Dạng toán: Đọc hiểu và tính toán tổng số liệu từ biểu đồ cột.\n- Mấu chốt tư duy: Cộng trực tiếp các giá trị số hiển thị trên đỉnh của 5 cột.\n\n**Lời giải chi tiết:**\n- Bước 1: Liệt kê số liệu 5 tháng:\n  $$180 + 165 + 210 + 195 + 250$$\n- Bước 2: Thực hiện phép cộng:\n  $$1000\\text{ (nghìn tấn)}$$\n\n**Kết luận:**\n- Đáp án: Chọn B"
}
```

---

### Mẫu 2: Câu hỏi Xử lý số liệu - Biểu đồ tròn (Pie Chart)
```json
{
  "id": "hsa_dl01_q19",
  "questionNumber": 19,
  "type": "multiple-choice",
  "text": "Biểu đồ dưới đây biểu diễn cơ cấu chi tiêu hằng tháng của một hộ gia đình. Biết tổng chi tiêu trong tháng của hộ gia đình là $20\\text{ triệu đồng}$. Hỏi số tiền gia đình chi cho khoản **Ăn uống** nhiều hơn khoản **Nhà ở** là bao nhiêu triệu đồng?",
  "imageUrl": "/images/exams/dinh-luong-01/q19_pie_family_expense.png",
  "chart_spec": {
    "type": "pie",
    "theme": "emerald",
    "title": "Cơ cấu chi tiêu hằng tháng của hộ gia đình (tổng = 100 %)",
    "labels": ["Ăn uống", "Nhà ở", "Giáo dục", "Đi lại", "Khác"],
    "values": [35, 25, 18, 12, 10]
  },
  "options": [
    { "id": "A", "text": "1.5 triệu đồng" },
    { "id": "B", "text": "2.0 triệu đồng" },
    { "id": "C", "text": "2.5 triệu đồng" },
    { "id": "D", "text": "3.0 triệu đồng" }
  ],
  "correctAnswerId": "B",
  "explanation": "**Phương pháp:**\n- Dạng toán: Tính toán phần trăm chênh lệch từ biểu đồ tròn cơ cấu.\n- Mấu chốt tư duy: Tính hiệu số phần trăm giữa 2 mục trước khi nhân với tổng chi tiêu.\n\n**Lời giải chi tiết:**\n- Bước 1: Tìm chênh lệch phần trăm giữa Ăn uống và Nhà ở:\n  $$35\\% - 25\\% = 10\\%$$\n- Bước 2: Tính số tiền chênh lệch tương ứng:\n  $$20 \\times 10\\% = 2.0\\text{ (triệu đồng)}$$\n\n**Kết luận:**\n- Đáp án: Chọn B"
}
```

---

### Mẫu 3: Câu hỏi Giải tích - Đồ thị hàm số & Miền tích phân
```json
{
  "id": "hsa_dl01_q38",
  "questionNumber": 38,
  "type": "multiple-choice",
  "text": "Cho hàm số $y = f(x)$ xác định và liên tục trên đoạn $[-2; 6]$ có đồ thị gồm một nửa đường tròn bán kính 1 và các đoạn thẳng như hình vẽ dưới đây. Tính tích phân $I = \\int_{-2}^{6} f(x) \\text{d}x$.",
  "imageUrl": "/images/exams/dinh-luong-01/q38_plot_integral_f_x.png",
  "chart_spec": {
    "type": "function_graph",
    "theme": "emerald",
    "title": "Đồ thị hàm số y = f(x) trên đoạn [-2; 6]",
    "domain": [-2, 6],
    "components": [
      { "type": "semi_circle", "center": [-1, 0], "radius": 1, "domain": [-2, 0] },
      { "type": "polyline", "points": [[0, 0], [2, 2], [4, -2], [6, 0]] }
    ],
    "shaded": true
  },
  "options": [
    { "id": "A", "text": "\\frac{\\pi}{2}" },
    { "id": "B", "text": "\\pi" },
    { "id": "C", "text": "\\frac{\\pi}{2} + 2" },
    { "id": "D", "text": "\\frac{\\pi}{4}" }
  ],
  "correctAnswerId": "A",
  "explanation": "**Phương pháp:**\n- Dạng toán: Ý nghĩa hình học của tích phân (tính diện tích hình phẳng).\n- Mấu chốt tư duy: Phân tách tích phân thành tổng diện tích các phần nằm phía trên trừ đi phần nằm phía dưới trục hoành.\n\n**Lời giải chi tiết:**\n- Bước 1: Tính tích phân trên $[-2; 0]$ (Nửa hình tròn bán kính 1):\n  $$S_1 = \\frac{1}{2} \\pi R^2 = \\frac{1}{2} \\pi \\cdot 1^2 = \\frac{\\pi}{2}$$\n- Bước 2: Tính tích phân trên $[0; 6]$ (Hai tam giác đối xứng qua trục hoành):\n  $$S_{\\text{trên}} = \\frac{1}{2} \\times 3 \\times 2 = 3$$\n  $$S_{\\text{dưới}} = \\frac{1}{2} \\times 3 \\times 2 = 3$$\n  Do phần thứ hai nằm dưới trục hoành nên tích phân triệt tiêu:\n  $$\\int_{0}^{6} f(x) \\text{d}x = 3 - 3 = 0$$\n- Bước 3: Tổng tích phân toàn đoạn:\n  $$I = \\frac{\\pi}{2} + 0 = \\frac{\\pi}{2}$$\n\n**Kết luận:**\n- Đáp án: Chọn A"
}
```

---

### Mẫu 4: Câu hỏi Hình học không gian 3D (TikZ Vector)
```json
{
  "id": "hsa_dl01_q43",
  "questionNumber": 43,
  "type": "short_answer",
  "text": "Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác vuông tại $B$, $AB=a$, $BC=a\\sqrt{3}$. Cạnh bên $SA$ vuông góc với mặt phẳng đáy và $SA=2a$. Gọi $M$ là trung điểm cạnh $AB$. Tính khoảng cách từ điểm $M$ đến mặt phẳng $(SBC)$ theo $a$ (kết quả làm tròn dưới dạng hệ số nhân với $\\sqrt{5}a/5$).",
  "imageUrl": "/images/exams/dinh-luong-01/q43_geo_pyramid_sabc.png",
  "figures": [
    {
      "key": "fig_sabc",
      "type": "tikz",
      "caption": "Mô hình khoảng cách khối chóp S.ABC",
      "src_url": "/images/exams/dinh-luong-01/q43_geo_pyramid_sabc.png"
    }
  ],
  "correctAnswerId": "1",
  "explanation": "..."
}
```

---

## 5. QUY TRÌNH BIÊN TẬP HÌNH ẢNH 4 BƯỚC THỰC CHIẾN

Khi tạo đề thi mới hoặc cập nhật câu hỏi, biên tập viên thực hiện theo quy trình sau:

### Bước 1: Chuẩn bị dữ liệu số liệu
Xác định loại biểu đồ:
- Biểu đồ cột: Tên trục hoành, tên trục tung, danh sách danh mục, giá trị tương ứng.
- Biểu đồ tròn: Danh sách các khoản mục, giá trị % (bắt buộc tổng các mục = 100%).

### Bước 2: Chạy lệnh sinh ảnh tự động (CLI)
Mở terminal tại thư mục dự án và gọi script sinh ảnh:
```bash
# Sinh biểu đồ cột Emerald
python scripts/generate_hsa_chart.py \
  --type bar \
  --title "Sản lượng lúa xuất khẩu 5 tháng đầu năm" \
  --labels "Tháng 1, Tháng 2, Tháng 3, Tháng 4, Tháng 5" \
  --values "180, 165, 210, 195, 250" \
  --ylabel "Sản lượng (nghìn tấn)" \
  --theme emerald \
  --out "public/images/exams/dinh-luong-01/q12_bar_coffee_export.png"

# Sinh biểu đồ tròn Emerald
python scripts/generate_hsa_chart.py \
  --type pie \
  --title "Cơ cấu chi tiêu hằng tháng của hộ gia đình (tổng = 100 %)" \
  --labels "Ăn uống, Nhà ở, Giáo dục, Đi lại, Khác" \
  --values "35, 25, 18, 12, 10" \
  --theme emerald \
  --out "public/images/exams/dinh-luong-01/q18_pie_family_expense.png"
```

### Bước 3: Đưa ảnh vào thư mục dự án & nhúng vào JSON
- Kiểm tra file ảnh đã xuất hiện trong thư mục `public/images/exams/[ma_de]/`.
- Ghi trường `"imageUrl": "/images/exams/[ma_de]/[ten_anh].png"` vào file JSON câu hỏi.
- Ghi trường `"chart_spec"` để lưu trữ cấu hình sinh ảnh.

### Bước 4: Kiểm thử hiển thị trên web
Chạy lệnh kiểm tra đề thi:
```bash
node -e "
const fs = require('fs');
const exam = JSON.parse(fs.readFileSync('src/data/exams/dinh-luong-01.json'));
exam.questions.forEach(q => {
  if (q.imageUrl && !fs.existsSync('public' + q.imageUrl)) {
    console.error('Thiếu ảnh câu ' + q.questionNumber + ': ' + q.imageUrl);
  }
});
console.log('Kiểm tra hoàn tất!');
"
```

---

## 6. BẢNG CHECKLIST NGHIỆM THU CHẤT LƯỢNG (QC CHECKLIST)

Trước khi commit một câu hỏi có hình ảnh vào hệ thống, người biên tập phải kiểm tra 5 tiêu chí:

- [ ] **1. Độ sắc nét (Resolution):** Chiều rộng tối thiểu đạt `1024px`, không vỡ hạt khi zoom to trong Lightbox.
- [ ] **2. Tính nhất quán màu sắc (Emerald Theme):** Các nét viền và tiêu đề mang màu xanh ngọc `#0B3B24`, không pha tạp màu đỏ mận của Fervid hay màu neon lạ.
- [ ] **3. Tính chính xác số liệu:** Số liệu ghi trên hình vẽ phải khớp 100% với số liệu trong văn bản đề bài và bảng phương án A/B/C/D.
- [ ] **4. Nguyên lý Tufte (Sạch sẽ, không rác thị giác):** Không có khung viền hộp đóng kín bên ngoài, không có bóng đổ 3D, không có watermark hay logo lạ.
- [ ] **5. File tồn tại hợp lệ:** Đường dẫn `imageUrl` bắt đầu bằng `/images/exams/...` và file ảnh có thực trong thư mục `public/`.
