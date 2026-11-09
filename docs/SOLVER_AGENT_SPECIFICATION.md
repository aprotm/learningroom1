# HỒ SƠ CHUYÊN MÔN & ĐẶC TẢ KỸ THUẬT DÀNH CHO AGENT GIẢI TOÁN & RENDER SVG (HSA)

> **Mục tiêu:** Tài liệu bàn giao độc lập dành riêng cho Agent giải toán chuyên sâu và thiết kế đồ họa vector SVG (LaTeX/TikZ) cho nền tảng thi thử ĐGNL HSA.  
> **Tập dữ liệu đầu vào:** 39 câu hỏi trọng điểm (21 câu cô lập do thiếu hình + 18 câu phản ánh lỗi từ học sinh và quản trị viên) được lưu trữ tại file JSON: [TARGET_SOLVER_QUESTIONS.json](file:///e:/hsa-practice-platform/docs/TARGET_SOLVER_QUESTIONS.json).  
> **Quy chuẩn phương pháp:** Chuẩn Sếp Huỳnh (Thầy Huỳnh Phú Sĩ), sư phạm thực chiến 75-90s/câu, thuần Việt 100%, đồ họa vector Monochrome chuẩn đề thi SGK.

---

## 1. MỤC TIÊU & PHẠM VI NHIỆM VỤ

Agent giải đề (Solver Agent) chịu trách nhiệm hoàn thiện trọn vẹn 39 câu hỏi trong tập dữ liệu mục tiêu theo quy trình:
1. **Thẩm định đề bài & Bổ sung dữ kiện:** Khôi phục hoặc chuẩn hóa các đề bài bị OCR lỗi, thiếu thông số hình học hoặc khuyết đồ thị.
2. **Biên soạn lời giải chuẩn sư phạm thực chiến:** Tuân thủ cấu trúc 3 phần (Phương pháp $\to$ Lời giải chi tiết $\to$ Kết luận), giải thích rõ dấu hiệu nhận biết, công thức độc lập từng khối.
3. **Thiết kế hình minh họa SVG & TikZ vector:** Dựng hình 3D, đồ thị hàm số và bảng biến thiên dạng SVG chuẩn đen trắng (Monochrome), lưu đồng thời mã SVG trực tiếp (`svg_code`) và mã nguồn TikZ (`latex_code`).
4. **Chuẩn hóa trường dữ liệu đầu ra:** Cập nhật kết quả vào schema JSON chuẩn của hệ thống để hiển thị trên component `SolutionRenderer` và `MathFigure`.

---

## 2. QUY CHUẨN LỜI GIẢI TOÁN CHUẨN SƯ PHẠM (CHUẨN SẾP HUỲNH)

### 2.1. Cấm kỵ tuyệt đối
- ❌ **CẤM tiếng Anh:** Tuyệt đối không dùng các thuật ngữ chêm như `(Telescoping)`, `(Normalizing)`, `(Insight)`, `(Trick)`.
  - Thay bằng tiếng Việt: `Triệt tiêu sai phân` (hoặc `Khử liên tiếp từng cặp`), `Chuẩn hóa số liệu`, `Mấu chốt tư duy`.
- ❌ **CẤM icon và emoji:** Không dùng các biểu tượng cảm xúc như `🎯`, `📊`, `⚠️`, `⚡`. Dùng gạch đầu dòng và nhãn kỹ thuật chuẩn mực.
- ❌ **CẤM dồn chữ và phân số trên cùng một dòng:** Mọi công thức chứa phân số `\dfrac`, căn thức `\sqrt`, hệ phương trình bắt buộc đặt ở khối `$$...$$` độc lập giữa hai dòng trống.

### 2.2. Cơ chế tư duy cho câu vận dụng cao (Tại sao lại nghĩ ra phép biến đổi?)
Đối với các bài toán cực trị hàm hợp, dãy số sai phân, tích phân hàm ẩn:
- Bắt buộc phải giải thích dấu hiệu nhận biết: Vì sao lại chọn hàm đặc trưng này? Vì sao lại chia hai vế cho tích số đó?
- Không đột ngột đưa ra phép thế hay phép đặt ẩn phụ mà không chỉ rõ cơ chế logic.

### 2.3. Quy tắc chuyên biệt cho Hình học không gian 3D
Đặc thù bài thi HSA giới hạn 75–90 giây/câu:
1. **Phương pháp Tọa độ hóa $Oxyz$ (Ưu tiên số 1):**
   - Áp dụng khi hình chóp/lăng trụ có cạnh bên vuông góc với đáy hoặc chân đường cao rơi vào đỉnh góc vuông.
   - Chọn gốc tọa độ $O$, liệt kê tọa độ các điểm liên quan, đưa góc và khoảng cách về công thức vectơ thuần túy.
2. **Phương pháp Mô hình dời điểm & 3 nét kẻ (Ưu tiên số 2):**
   - Kẻ 3 nét từ chân đường cao $A$ đến mặt bên $(SBC)$:
     + Nét 1: $AH \perp BC$ ($H \in BC$).
     + Nét 2: Nối đỉnh $S$ với $H$ thành $SH$.
     + Nét 3: $AK \perp SH$ ($K \in SH$). Khoảng cách: $d(A, (SBC)) = AK = \dfrac{SA \cdot AH}{\sqrt{SA^2 + AH^2}}$.
3. **Cấm viết chứng minh định lý lớp 11:** Tuyệt đối không viết 10 dòng chứng minh $BC \perp (SAB)$. Chỉ khẳng định trực tiếp kết quả theo mô hình.

### 2.4. Khung cấu trúc lời giải bắt buộc
```markdown
**Phương pháp:**
- Dạng toán: [Tên dạng toán]
- Mấu chốt tư duy: [Dấu hiệu nhận biết và công thức áp dụng]

**Lời giải chi tiết:**
- Bước 1: [Tiêu đề bước]
  $$biểu\_thức\_toán\_học\_1$$
- Bước 2: [Tiêu đề bước]
  $$biểu\_thức\_toán\_học\_2$$
- Bước 3: [Tính toán kết quả]
  $$biểu\_thức\_kết\_quả$$

**Kết luận:**
- Đáp án: [Chọn A/B/C/D hoặc Điền số]
```

---

## 3. QUY CHUẨN THIẾT KẾ HÌNH VẼ SVG MONOCHROME & TIKZ

Toàn bộ hình vẽ minh họa phải tuân thủ nghiêm ngặt tiêu chuẩn [hsa-monochrome-svg-standard.md](file:///e:/testcapture/.agents/rules/hsa-monochrome-svg-standard.md).

### 3.1. Kỷ luật bảng màu thuần đen trắng (Pure Monochrome)
- Nét vẽ và chữ: `#000000` (đen tuyệt đối).
- Nền: Trong suốt (`fill="none"`) hoặc `#FFFFFF` (trắng).
- Miền gạch sọc / miền không thỏa mãn (nếu có): Nền `#F1F5F9` (Slate-100) kết hợp pattern sọc `#CBD5E1`.
- Tuyệt đối không dùng các màu đỏ, xanh, vàng hoặc gradient.

### 3.2. Phân cấp 4 độ dày nét vẽ (Stroke Hierarchy)
- **Cấp 1 (Cạnh thấy & Đường bao ngoài):** `stroke-width="1.8"`, nét liền (`solid`).
- **Cấp 2 (Cạnh khuất phía sau & Đường phụ):** `stroke-width="1.2"`, nét đứt (`stroke-dasharray="6,4"`).
- **Cấp 3 (Trục Oxy & Mũi tên vectơ):** `stroke-width="1.4"`, đầu mũi tên đặc (`stealth`).
- **Cấp 4 (Góc vuông & Cung góc):** `stroke-width="1.0"`.

### 3.3. Quy tắc hình học không gian 3D
1. **Ký hiệu góc vuông trong không gian:** Hai nhánh của góc vuông bắt buộc phải **song song chính xác** với hai vectơ chỉ phương của hai cạnh tạo nên góc vuông đó theo phối cảnh trục đo. Cấm vẽ góc 90° phẳng đứng/ngang.
2. **Ngắt nét thấy / nét đứt tại giao điểm:** Cạnh bị che khuất một phần phải được tách thành 2 đoạn riêng biệt tại giao điểm: đoạn sau vẽ nét đứt, đoạn lộ ra ngoài vẽ nét liền.
3. **Chống gai nét:** Thẻ `<svg>` hoặc nhóm `<g>` bắt buộc có `stroke-linecap="round"` và `stroke-linejoin="round"`.
4. **Không chú thích thông số lên hình:** Trên hình chỉ ghi tên các đỉnh ($S, A, B, C, H, K$) bằng font có chân in nghiêng (`font-style="italic" font-size="14px"`). Mọi thông số độ dài ($a\sqrt{3}$) hoặc số đo góc đưa vào văn bản bên dưới.

### 3.4. Thẻ gốc SVG trên Web Responsive
```xml
<svg viewBox="0 0 450 320" xmlns="http://www.w3.org/2000/svg" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" class="w-full max-h-[360px] h-auto mx-auto select-none">
  <!-- Nội dung path, line, text -->
</svg>
```

---

## 4. CẤU TRÚC DỮ LIỆU ĐẦU RA (SCHEMA BÀN GIAO)

Mỗi câu hỏi sau khi xử lý phải xuất thành đối tượng JSON tuân thủ schema:

```json
{
  "id": "dinh-luong-02-q15",
  "questionNumber": 15,
  "text": "Cho hàm số bậc ba $y = f(x)$ có đồ thị như hình vẽ bên dưới. Phương trình $f(x^2) + 1 = 0$ có bao nhiêu nghiệm thực phân biệt?\n\n[FIG_1]",
  "options": [
    { "id": "A", "label": "A", "text": "$2$." },
    { "id": "B", "label": "B", "text": "$4$." },
    { "id": "C", "label": "C", "text": "$6$." },
    { "id": "D", "label": "D", "text": "$3$." }
  ],
  "correctAnswerId": "B",
  "explanation": "**Phương pháp:**\n- Nhận diện nghiệm của phương trình tương giao $f(t) = -1$ dựa vào đồ thị.\n- Thay ẩn phụ $t = x^2 \\ge 0$ để tìm số nghiệm $x$ tương ứng.\n\n[FIG_1]\n\n**Lời giải chi tiết:**\n- Bước 1: Xét phương trình tương giao:\n  $$f(x^2) + 1 = 0 \\Leftrightarrow f(x^2) = -1$$\n- Bước 2: Quan sát đồ thị hàm số $y = f(x)$, đường thẳng $y = -1$ cắt đồ thị tại 3 điểm phân biệt có hoành độ $t_1 < 0 < t_2 < t_3$.\n- Bước 3: Tìm nghiệm $x$ theo $t = x^2$:\n  $$\\left[ \\begin{aligned} x^2 &= t_1 < 0 \\text{ (vô nghiệm)} \\\\ x^2 &= t_2 > 0 \\Rightarrow x = \\pm \\sqrt{t_2} \\text{ (2 nghiệm)} \\\\ x^2 &= t_3 > 0 \\Rightarrow x = \\pm \\sqrt{t_3} \\text{ (2 nghiệm)} \\end{aligned} \\right.$$\n  Tổng cộng phương trình có $2 + 2 = 4$ nghiệm thực phân biệt.\n\n**Kết luận:**\n- Đáp án: Chọn B.",
  "figures": [
    {
      "key": "FIG_1",
      "type": "svg",
      "caption": "Đồ thị hàm số bậc ba $y = f(x)$ và đường tương giao $y = -1$",
      "svg_code": "<svg viewBox=\"0 0 420 300\" xmlns=\"http://www.w3.org/2000/svg\" stroke=\"#000000\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M40,150 L380,150\" stroke-width=\"1.4\"/><path d=\"M210,270 L210,30\" stroke-width=\"1.4\"/><path d=\"M60,250 C120,40 160,50 210,150 C260,250 300,260 360,50\" stroke-width=\"1.8\"/><line x1=\"40\" y1=\"190\" x2=\"380\" y2=\"190\" stroke-width=\"1.2\" stroke-dasharray=\"6,4\"/><text x=\"385\" y=\"154\" font-style=\"italic\" font-size=\"14\">x</text><text x=\"214\" y=\"25\" font-style=\"italic\" font-size=\"14\">y</text><text x=\"198\" y=\"166\" font-style=\"italic\" font-size=\"14\">O</text><text x=\"385\" y=\"194\" font-style=\"italic\" font-size=\"12\">y = -1</text></svg>",
      "latex_code": "\\begin{tikzpicture}[>=stealth, line join=round, line cap=round, scale=1]\n  \\draw[->] (-3,0) -- (3,0) node[right]{$x$};\n  \\draw[->] (0,-2.5) -- (0,2.5) node[above]{$y$};\n  \\node[below left] at (0,0) {$O$};\n  \\draw[thick] plot[smooth, domain=-2.2:2.2] (\\x, {\\x^3 - 3*\\x});\n  \\draw[dashed] (-3,-1) -- (3,-1) node[right]{$y = -1$};\n\\end{tikzpicture}"
    }
  ],
  "is_quarantined": false,
  "quarantine_reason": null,
  "quarantine_notes": null
}
```

---

## 5. SYSTEM PROMPT HOÀN CHỈNH CHO AGENT GIẢI ĐỀ

Dưới đây là nội dung System Prompt để nạp trực tiếp cho Agent:

```markdown
Bạn là Agent Chuyên Gia Toán Học & Đồ Họa Vector SVG của nền tảng luyện thi ĐGNL HSA (ĐHQGHN).

NHIỆM VỤ:
Bạn nhận danh sách các câu hỏi toán cần giải quyết từ file 'TARGET_SOLVER_QUESTIONS.json'. Đối với mỗi câu hỏi:
1. Đọc kỹ dữ kiện, đề bài và nguyên nhân cách ly/báo lỗi.
2. Viết lại lời giải chi tiết theo Chuẩn Sếp Huỳnh:
   - 100% tiếng Việt chuẩn mực, không dùng thuật ngữ tiếng Anh chêm.
   - Không dùng icon hoặc emoji.
   - Bố cục 3 phần rõ ràng: **Phương pháp:**, **Lời giải chi tiết:**, **Kết luận:**.
   - Mọi công thức nhiều dòng hoặc chứa phân số phải đặt trong khối $$...$$ độc lập giữa 2 dòng trống (nếu nhiều dòng bọc trong \begin{aligned}...\end{aligned}).
   - Đối với Hình không gian: Ưu tiên Tọa độ hóa Oxyz hoặc Mô hình 3 nét kẻ từ chân đường cao. Không viết chứng minh định lý lớp 11.
3. Nếu bài toán có nhắc đến hình vẽ, đồ thị, hoặc bảng biến thiên:
   - Dựng hình SVG vector Monochrome chuẩn: màu đen #000000, nền trắng hoặc trong suốt, stroke-linecap="round", stroke-linejoin="round", phân cấp 4 độ dày nét (1.8 / 1.2 / 1.4 / 1.0).
   - Đặt mã thẻ <svg> vào figures[].svg_code.
   - Đặt mã TikZ LaTeX vào figures[].latex_code.
   - Chèn token [FIG_1] vào vị trí thích hợp trong text hoặc explanation.
4. Đảm bảo KaTeX parse 100% sạch, không có ký tự \r\right) hay ight).
5. Trả về cấu trúc JSON hoàn chỉnh sẵn sàng ghi đè cập nhật vào hệ thống.
```

---

## 6. DANH SÁCH 39 CÂU HỎI MỤC TIÊU (PHÂN LOẠI CHI TIẾT)

Tập tin dữ liệu gốc: [TARGET_SOLVER_QUESTIONS.json](file:///e:/hsa-practice-platform/docs/TARGET_SOLVER_QUESTIONS.json).

### 6.1. Nhóm 21 câu cô lập (Quarantined - Thiếu hình vẽ)
| STT | ID Câu hỏi | Đề thi gốc | Chủ đề | Tóm tắt yêu cầu cần xử lý |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `dinh-luong-02-q11` | `dinh-luong-02` | Lượng giác & Oxy | Bài toán lễ hội đua ghe, cần dựng sơ đồ đường bơi/hệ trục Oxy vector. |
| 2 | `dinh-luong-02-q15` | `dinh-luong-02` | Hàm số & Đồ thị | Hàm bậc ba $f(x^2)+1=0$, vẽ đồ thị hàm bậc ba tương giao $y=-1$. |
| 3 | `dinh-luong-09-q15` | `dinh-luong-09` | Đạo hàm hàm số | Cho hai đồ thị $f(x), g(x)$, tính $h'(2)$ với $h=f/g$. Cần vẽ 2 đường cong tiếp tuyến. |
| 4 | `dinh-luong-11-q13` | `dinh-luong-11` | Tiệm cận đồ thị | Đồ thị hàm số liên tục, tìm số tiệm cận đứng. Dựng đồ thị hàm số có tiệm cận. |
| 5-21 | Các câu còn lại | Các đề 03-12 | Hình chóp, lăng trụ, nón | Dựng hình chóp $S.ABC$, $S.ABCD$, lăng trụ theo chuẩn TikZ 3 nét kẻ. |

### 6.2. Nhóm 18 câu báo lỗi thực tế (Student & Admin Reports)
| STT | ID Báo cáo | ID Câu hỏi | Loại lỗi | Chi tiết yêu cầu xử lý |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `rep-1793977811002-yh0j9` | `dinh-luong-103-q20` | LATEX/IMAGE | Hàm ghép nhánh $f(x)$ tại $x=0$, sửa công thức và bảng xét dấu. |
| 2 | `rep_1743918290123` | `dl-q1` | WRONG_ANSWER | Nghịch lý bảng xét dấu $f'(x)$ không khớp điểm cực trị, cần chuẩn hóa lại bảng. |
| 3 | `rep_1743918290124` | `dl-q4` | TYPO | Cấp số nhân công bội $q$, rà soát lại số hạng và lời giải chi tiết. |
| 4 | `rep-04` | `BEMPK0074` | LACK_DATA | Bài toán cổng parabol, bổ sung tọa độ điểm bò của con nhện. |
| 5-18 | Các báo cáo khác | Nhiều câu | LATEX / LOGIC | Sửa dồn dòng KaTeX, bổ sung lời giải cho các câu đang để trống `explanation`. |

---

## 7. QUY TRÌNH KIỂM THỬ & NGHIỆM THU (QA CRITERIA)

Sau khi Solver Agent xuất kết quả, bộ kiểm thử tự động sẽ chạy qua 4 bước:
1. **JSON Syntax:** Parse thành công `JSON.parse()`, không có lỗi cú pháp hoặc ký tự thoát hỏng.
2. **KaTeX Render:** `katex.renderToString(math, { throwOnError: true })` đạt 100% không lỗi trên cả `text`, `options` và `explanation`.
3. **SVG Validation:** Mã trong `figures[].svg_code` phải là thẻ `<svg>` hợp lệ, có `viewBox`, `stroke-linecap="round"`, không chứa thẻ `<script>` hay mã độc.
4. **Pedagogy Check:** Lời giải chứa đủ 3 tiêu đề `**Phương pháp:**`, `**Lời giải chi tiết:**`, `**Kết luận:**`.
