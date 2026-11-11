# CẨM NANG TOÀN DIỆN: SOẠN ĐỀ, RENDER ĐỒ HỌA, TOOL QUÉT & GIẢI ĐỀ CHUẨN HSA
## (HSA MASTER EXAM PIPELINE: AUTHORING, RENDERING, SCANNER & SOLVER SPECIFICATION)

> **Căn cứ kỹ thuật:**
> - Khung ma trận đề thi ĐGNL HSA chính thức do ĐHQGHN công bố.
> - Quy chuẩn đồ họa vector đơn sắc [`SVG_RENDER_RULES.md`](./SVG_RENDER_RULES.md).
> - Đặc tả phòng chống dị tật đề thi [`HSA_QUESTION_AUTHORING_DEFECT_SPECIFICATION.md`](./HSA_QUESTION_AUTHORING_DEFECT_SPECIFICATION.md).
> - Chuẩn mực sư phạm giải đề thực chiến [`hsa-solution-pedagogy.md`](../.agents/rules/hsa-solution-pedagogy.md).
>
> **Đối tượng áp dụng:** Bắt buộc cho toàn bộ 4 nhánh công việc:
> 1. **Bên Soạn đề & Trích xuất (Authoring & Ingestion Team / Content AI)**
> 2. **Bên Render Đồ họa (SVG Rendering Engine / Graphics AI)**
> 3. **Bên Phát triển Tool Quét & Kiểm định (Automated Linter & Scanner Tool)**
> 4. **Bên Giải đề Tự động (Solver Engine / Pedagogical Solver AI)**

---

# PHẦN 1: QUY CHUẨN DÀNH CHO BÊN SOẠN ĐỀ (EXAM AUTHORING)

## 1.1. Khung Schema JSON Chuẩn Mực (Strict Question Contract)

Mỗi câu hỏi nạp vào hệ thống bắt buộc phải tuân thủ cấu trúc dữ liệu sau:

```json
{
  "id": "hsa-dl-01-q15",
  "section": "quantitative",
  "subject": "Toán học",
  "topic": "Hàm số & Đồ thị",
  "type": "mcq",
  "questionNumber": 15,
  "text": "Cho hàm số bậc ba $y = f(x)$ có đồ thị như hình vẽ bên. Phương trình $f(x^2) + 1 = 0$ có bao nhiêu nghiệm thực phân biệt?",
  "figures": [
    {
      "key": "FIG_1",
      "type": "svg",
      "caption": "Đồ thị hàm số bậc ba y = f(x)",
      "svg_code": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 460 320\" width=\"100%\" stroke=\"#000000\" fill=\"none\" font-family=\"'Times New Roman', 'KaTeX_Main', serif\" style=\"max-width: 420px; height: auto; display: block; margin: 0 auto;\">...</svg>"
    }
  ],
  "options": [
    { "id": "A", "label": "A", "text": "$2$." },
    { "id": "B", "label": "B", "text": "$4$." },
    { "id": "C", "label": "C", "text": "$6$." },
    { "id": "D", "label": "D", "text": "$3$." }
  ],
  "correctAnswerId": "B",
  "explanation": "**1. Phương pháp & Mấu chốt tư duy:**\n- Dạng toán: Tương giao đồ thị hàm hợp $y = f(u(x))$.\n- Mấu chốt tư duy: Đặt $t = x^2$ ($t \\ge 0$). Chuyển phương trình về $f(t) = -1$ và đếm số giao điểm với đường thẳng $y = -1$ có hoành độ dương.\n\n**2. Lời giải chi tiết:**\n- Bước 1: Biến đổi phương trình ban đầu:\n  $$f(x^2) + 1 = 0 \\Leftrightarrow f(x^2) = -1$$\n- Bước 2: Đặt ẩn phụ $t = x^2$ với điều kiện $t \\ge 0$. Phương trình trở thành:\n  $$f(t) = -1$$\n- Bước 3: Dựa vào đồ thị, đường thẳng $y = -1$ cắt đồ thị $y = f(t)$ tại 3 điểm:\n  $$\\left[ \\begin{aligned} t_1 &\\in (-2; -1) \\text{ (loại vì } t_1 < 0) \\\\ t_2 &\\in (0; 1) \\text{ (thỏa mãn } t_2 > 0) \\\\ t_3 &> 1 \\text{ (thỏa mãn } t_3 > 0) \\end{aligned} \\right.$$\n- Bước 4: Mỗi giá trị $t > 0$ sinh ra đúng 2 nghiệm phân biệt $x = \\pm \\sqrt{t}$. Do đó:\n  Số nghiệm thực phân biệt của phương trình là $2 \\times 2 = 4$.\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\n- Kỹ thuật suy luận nhanh: Kẻ thước ngang tại $y = -1$, chỉ lấy phần giao bên phải trục tung $Oy$ ($t > 0$). Có 2 giao điểm dương $\\to 2 \\times 2 = 4$ nghiệm.\n- Cảnh báo bẫy sai lầm: Học sinh hay quên điều kiện $t = x^2 \\ge 0$, vội vã đếm cả 3 giao điểm dẫn tới chọn sai phương án C ($6$ nghiệm).\n\n**4. Kết luận:**\n- Đáp án: Chọn B."
}
```

## 1.2. Phân Định 3 Hình Thức Câu Hỏi

### A. Câu hỏi Trắc nghiệm Khách quan 4 lựa chọn (`"type": "mcq"`)
* `options` bắt buộc gồm đúng 4 phần tử với `id` và `label` là `"A"`, `"B"`, `"C"`, `"D"`.
* Mọi biểu thức toán học trong `text` của phương án bắt buộc phải bọc trong `$..$`. Ví dụ: `text: "$\\dfrac{1}{2}$."` (cấm viết trần `text: "\\frac{1}{2}"`).
* `correctAnswerId` phải mang giá trị `"A"`, `"B"`, `"C"` hoặc `"D"`.

### B. Câu hỏi Điền đáp án ngắn (`"type": "short_answer"` hoặc `"fill-in"`)
* `options` để mảng rỗng `[]`.
* `correctAnswerId` là con số thuần túy (số nguyên hoặc số thập phân tiếng Việt tối giản, ví dụ: `"360"`, `"11,897"`).
* Phần 1 (Tư duy Định lượng) bắt buộc phải có đúng **15 câu điền đáp án ngắn** (từ câu 36 đến câu 50).

### C. Câu hỏi Chùm Đọc hiểu Ngữ cảnh (Passage Cluster)
* **CẤM tuyệt đối nhồi bài đọc vào `groupInstruction`.**
* Bắt buộc phân tách 3 trường:
  * `passageTitle`: Nhãn ngắn $\le 60$ ký tự (ví dụ: `"Tuyên ngôn Độc lập - Hồ Chí Minh"`).
  * `groupInstruction`: 1 dòng mệnh lệnh chỉ dẫn (ví dụ: `"Dựa vào thông tin dưới đây để trả lời các câu hỏi từ 16 đến 20:"`).
  * `sharedPassage`: Chứa nội dung bài văn, bài đọc hoặc thí nghiệm thuần túy.

## 1.3. Kỷ Luật Soạn Thảo Toán Học & KaTeX Web-Safe
1. **Kiểm soát dấu gạch chéo escape:** Trong chuỗi JSON, lệnh `\right)` bắt buộc viết kép: `\\right)`. Tuyệt đối không để mã điều khiển Carriage Return `\r` biến lệnh thành `\r\right)` hoặc làm rụng gạch chéo thành `ight)`.
2. **Công thức nhiều dòng:** Mọi khối `$$...$$` có dấu xuống dòng `\\` bắt buộc phải bọc trong `\begin{aligned} ... \end{aligned}`.
3. **Phân dòng thoáng đạt:** Tuyệt đối không viết dồn chữ và phân số trên cùng một dòng. Mỗi công thức biến đổi chính phải đặt ở khối `$$...$$` riêng giữa 2 dòng trống.

---

# PHẦN 2: QUY CHUẨN DÀNH CHO BÊN RENDER ĐỒ HỌA (SVG RENDERING)

## 2.1. Kỷ Luật Màu Đơn Sắc (100% Pure Monochrome)
* Chỉ dùng 2 mã màu nhị phân:
  * Mực nét vẽ / Chữ / Điểm: `#000000` (đen tuyệt đối).
  * Nền canvas / Nền che chữ: `#ffffff` (trắng tuyệt đối) hoặc trong suốt (`fill="none"`).
* **CẤM TOÀN BỘ MÀU KHÁC:** Cấm màu xám (`#cbd5e1`, `#64748b`), cấm màu xanh emerald `#0B3B24` (từ chuẩn cũ), cấm màu đỏ, xanh, vàng, neon.
* **Miền gạch sọc / Miền diện tích:** Bắt buộc dùng `<pattern>` với nét kẻ đen `#000000` trên nền trắng `#ffffff`.

## 2.2. Nguồn Gốc Đường Cong & Tham Số Giải Tích
* **CẤM vẽ tay Bézier:** Tuyệt đối không tự bịa các điểm điều khiển `C/S/Q` làm méo mó đồ thị bậc ba, gãy đỉnh cực trị.
* **Lấy mẫu giải tích:** Lấy mẫu liên tục từ **90 đến 200 điểm** $(x_i, f(x_i))$ với bước nhảy đều $dx \le 0.02$. Xuất thành đường cong `<path d="M x0,y0 L x1,y1 ... L xn,yn" />`.
* **Chấm đỉnh:** Bán kính cố định $r = 2.0$ (tối đa $2.5$), đệm viền trắng `stroke="#ffffff" stroke-width="0.5"`. Cấm vẽ chấm to thô $r=3.5-4.0$.

## 2.3. Ước Lượng Kích Thước & Nếp Gấp Màn Hình (Fold Discipline)

| Loại Hình | `viewBox` Chuẩn | `max-width` trên Web | Chiều cao Hiển thị Thực tế |
| :--- | :---: | :---: | :---: |
| **Đồ thị hàm số & Giải tích** | `0 0 460 320` | `420px` | `240px - 280px` |
| **Hình học không gian 3D** | `0 0 480 380` | `440px` | `280px - 320px` |
| **Bảng biến thiên / Bảng xét dấu** | `0 0 560 180` | `540px` | `140px - 160px` *(tiết kiệm 50% chiều cao)* |
| **Biểu đồ thống kê & Dữ liệu** | `0 0 520 320` | `480px` | `240px - 270px` |
| **Sóng cơ, Mạch điện, Thí nghiệm** | `0 0 500 260` | `460px` | `200px - 230px` |

* **Kỷ luật nếp gấp:** Chiều cao hiển thị luôn $\le 320\text{px}$ trên mobile để **Thân đề + Hình vẽ + Cả 4 phương án trắc nghiệm** cùng xuất hiện trên 1 màn hình đầu tiên mà không bị trôi trang.
* **Công thức cỡ chữ:** $\text{font-size} \ge 11 \times \dfrac{W_{\text{viewBox}}}{340}$ (đảm bảo chữ không nhỏ dưới $11\text{px}$ trên điện thoại rộng 340px).
* **Bảo vệ nhãn chống nét chém ngang:** Mọi thẻ `<text>` bắt buộc có:
  ```xml
  paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round"
  ```
* **Font duy nhất:** `font-family="'Times New Roman', 'KaTeX_Main', serif"`.
* **CẤM:** Thuộc tính `height="auto"` trực tiếp trên thẻ `<svg>` (gây phình 800px). Bắt buộc dùng `style="max-width: ...px; height: auto; display: block; margin: 0 auto;"`. Dung lượng $\le 12\text{ KB}$/hình.

---

# PHẦN 3: ĐẶC TẢ THUẬT TOÁN TOOL QUÉT KIỂM ĐỊNH (SCANNER & LINTER SPEC)

Mọi tệp đề thi JSON trước khi commit hoặc nạp vào ngân hàng bắt buộc phải vượt qua **Bộ 8 Cổng Kiểm Tra Tự Động (Pre-flight Validation Gates)**:

```
┌────────────────────────────────────────────────────────────────────────┐
│               BỘ 8 CỔNG KIỂM TRA TỰ ĐỘNG (PRE-FLIGHT GATES)            │
├────────────────────────────────────────────────────────────────────────┤
│ Gate 1: Check Chẵn/Lẻ Delimiter $ (Tổng số $ trên mỗi trường là CHẴN)   │
│ Gate 2: Check KaTeX Compile (katex.renderToString không ném lỗi)      │
│ Gate 3: Check Dị tật TeX Regex (0 lỗi \r\right) và 0 lỗi ight)        │
│ Gate 4: Check Multi-line Math (Mọi \\ trong $$..$$ phải có \begin{aligned}) │
│ Gate 5: Check Ngữ liệu Chùm (Cấm đưa bài đọc vào groupInstruction)    │
│ Gate 6: Check Ma trận ĐHQGHN (Đủ 50/150 câu, đúng 15 câu điền số)     │
│ Gate 7: Check Khớp Đáp Án (correctAnswerId khớp options và explanation)│
│ Gate 8: Check Đồ Họa SVG (100% Monochrome, không height="auto", <=12KB)│
└────────────────────────────────────────────────────────────────────────┘
```

## Mã Mẫu Thuật Toán Tool Quét (Node.js / TypeScript Scanner)

```javascript
/**
 * scanner_exam_linter.js — Tool quét kiểm định chất lượng đề thi chuẩn HSA
 */
const fs = require('fs');
const katex = require('katex');

function scanQuestion(q, idx) {
  const errors = [];
  const warnings = [];

  // Gate 1: Check Delimiters $
  const checkDollars = (field, text) => {
    if (!text) return;
    const matches = text.match(/\$/g);
    const count = matches ? matches.length : 0;
    if (count % 2 !== 0) {
      errors.push(`[Gate 1] Lẻ ký tự $ trong trường ${field} (tìm thấy ${count} dấu $)`);
    }
  };
  checkDollars('text', q.text);
  (q.options || []).forEach(o => checkDollars(`option_${o.id}`, o.text));
  checkDollars('explanation', q.explanation);

  // Gate 2: Check KaTeX Compile
  const testMath = (field, text) => {
    if (!text) return;
    const mathRegex = /\$\$([\s\S]*?)\$\$|\$([^\$\n]+?)\$/g;
    let match;
    while ((match = mathRegex.exec(text)) !== null) {
      const expr = match[1] || match[2];
      try {
        katex.renderToString(expr.trim(), { throwOnError: true });
      } catch (err) {
        errors.push(`[Gate 2] KaTeX parse lỗi trong ${field}: "${expr}" -> ${err.message}`);
      }
    }
  };
  testMath('text', q.text);
  (q.options || []).forEach(o => testMath(`option_${o.id}`, o.text));
  testMath('explanation', q.explanation);

  // Gate 3: Check Dị tật \r\right) hoặc ight)
  const fullText = JSON.stringify(q);
  if (/(^|[^a-zA-Z\\])ight[)\]}|.]/.test(fullText)) {
    errors.push(`[Gate 3] Phát hiện dị tật mất escape 'ight)'`);
  }
  if (/\\r\\right\)/.test(fullText)) {
    errors.push(`[Gate 3] Phát hiện dị tật ký tự điều khiển '\\r\\right)'`);
  }

  // Gate 4: Check Multi-line Math ngoài \begin{aligned}
  const displayRegex = /\$\$([\s\S]*?)\$\$/g;
  let dMatch;
  while ((dMatch = displayRegex.exec(q.explanation || '')) !== null) {
    const math = dMatch[1];
    if (math.includes('\\\\') && !math.includes('\\begin{')) {
      errors.push(`[Gate 4] Khối $$ chứa lệnh xuống dòng \\\\ nhưng khuyết \\begin{aligned}`);
    }
  }

  // Gate 5: Check Ngữ liệu Chùm
  if (q.isGroup || q.sharedPassage) {
    if (q.groupInstruction && q.groupInstruction.length > 200) {
      errors.push(`[Gate 5] groupInstruction quá dài (>200 ký tự), nghi vấn bị nhồi toàn bộ bài đọc`);
    }
    if (q.passageTitle && q.passageTitle.length > 80) {
      warnings.push(`[Gate 5] passageTitle vượt quá 80 ký tự`);
    }
  }

  // Gate 6: Check Hình thức & Options
  if (q.type === 'mcq') {
    if (!q.options || q.options.length !== 4) {
      errors.push(`[Gate 6] Câu trắc nghiệm MCQ bắt buộc có đúng 4 phương án A, B, C, D`);
    }
    if (!['A', 'B', 'C', 'D'].includes(String(q.correctAnswerId).trim().toUpperCase())) {
      errors.push(`[Gate 6] correctAnswerId của câu MCQ phải là A, B, C hoặc D (nhận được: "${q.correctAnswerId}")`);
    }
  }

  // Gate 7: Check Đồ họa SVG
  if (q.figures && q.figures.length > 0) {
    q.figures.forEach((fig, fIdx) => {
      const code = fig.svg_code || '';
      if (!code.includes('<svg') || !code.includes('</svg>')) {
        errors.push(`[Gate 7] Hình ${fIdx + 1}: Thiếu thẻ đóng/mở SVG hợp lệ`);
      }
      if (/height\s*=\s*["']auto["']/.test(code)) {
        errors.push(`[Gate 7] Hình ${fIdx + 1}: Chứa thuộc tính cấm height="auto"`);
      }
      if (/#(?!000000|ffffff|fff|000)[0-9a-fA-F]{3,6}/.test(code)) {
        errors.push(`[Gate 7] Hình ${fIdx + 1}: Vi phạm quy chuẩn đơn sắc (chứa mã màu ngoài #000/#fff)`);
      }
      const sizeKb = Buffer.byteLength(code, 'utf8') / 1024;
      if (sizeKb > 12) {
        warnings.push(`[Gate 7] Hình ${fIdx + 1}: Dung lượng ${sizeKb.toFixed(1)} KB vượt trần 12 KB`);
      }
    });
  }

  return { id: q.id || `Câu_${idx + 1}`, errors, warnings };
}

// Hàm quét toàn bộ đề thi
function scanExamFile(filePath) {
  console.log(`Đang quét kiểm định tệp: ${filePath}`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const questions = Array.isArray(data) ? data : data.questions;

  let totalErrors = 0;
  let totalWarnings = 0;

  questions.forEach((q, idx) => {
    const res = scanQuestion(q, idx);
    if (res.errors.length > 0 || res.warnings.length > 0) {
      console.log(`\n❌ [${res.id}]:`);
      res.errors.forEach(e => console.log(`   - ERROR: ${e}`));
      res.warnings.forEach(w => console.log(`   - WARN:  ${w}`));
      totalErrors += res.errors.length;
      totalWarnings += res.warnings.length;
    }
  });

  console.log(`\n========================================`);
  console.log(`KẾT QUẢ QUÉT: ${totalErrors} LỖI | ${totalWarnings} CẢNH BÁO`);
  console.log(`ĐÁNH GIÁ: ${totalErrors === 0 ? '✅ ĐẠT CHUẨN (PASS)' : '⛔ TỪ CHỐI NẠP (FAIL)'}`);
  return totalErrors === 0;
}

module.exports = { scanQuestion, scanExamFile };
```

---

# PHẦN 4: QUY CHUẨN DÀNH CHO BÊN GIẢI ĐỀ (STANDARDIZED SOLVER ENGINE)

Mọi lời giải do Solver AI hoặc giáo viên biên soạn bắt buộc tuân thủ **Khuôn mẫu 4 Khối Sư Phạm Chuẩn Sếp Huỳnh**:

```markdown
**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: [Tên dạng toán chính xác theo ma trận đề HSA]
- Mấu chốt tư duy: [Chỉ rõ tại sao lại nghĩ ra phép biến đổi này, dấu hiệu nhận diện then chốt]

**2. Lời giải chi tiết:**
- Bước 1: [Tiêu đề bước 1]
  $$biểu\_thức\_toán\_học\_1$$
- Bước 2: [Tiêu đề bước 2]
  $$biểu\_thức\_toán\_học\_2$$
- Bước 3: [Tính toán ra kết quả cuối cùng]
  $$biểu\_thức\_kết\_quả$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Kỹ thuật bấm máy Casio fx-580VN X / Mẹo giải nhanh: [Hướng dẫn bấm máy 1 dòng hoặc công thức tính nhanh 30s]
- Cảnh báo bẫy sai lầm: [Chỉ rõ các bẫy đề thi hay gài, các sai lầm dẫn tới phương án nhiễu A/B/C/D]

**4. Kết luận:**
- Đáp án: [Chọn A/B/C/D kèm nội dung, hoặc Con số thuần túy đối với câu điền khuyết]
```

## Các Quy Tắc Sư Phạm Bất Biến Cho Solver
1. **Kỷ luật ngôn ngữ thuần Việt:** Cấm chêm tiếng Anh không cần thiết:
   * `Telescoping` $\to$ `Khử liên tiếp từng cặp` hoặc `Triệt tiêu sai phân`.
   * `Normalizing` $\to$ `Chuẩn hóa số liệu`.
   * `Insight` $\to$ `Mấu chốt tư duy`.
2. **Cấm toàn bộ Icon & Emoji:** Không dùng `🎯`, `📊`, `⚠️`, `⚡`. Dùng tiêu đề in đậm kỹ thuật và gạch đầu dòng.
3. **Chiến thuật Hình học không gian:**
   * **Ưu tiên 1 (Tọa độ hóa $Oxyz$):** Đặt hệ trục tại điểm có 3 tia vuông góc. Biến toàn bộ bài toán góc và khoảng cách thành đại số vectơ.
   * **Ưu tiên 2 (Mô hình dời điểm & 3 nét kẻ):** Dời về chân đường cao, kẻ 3 nét ($AH \perp BC \to SH \to AK \perp SH$).
   * **Cấm diễn giải chứng minh định lý lớp 11:** Không viết 10 dòng chứng minh định lý 3 đường vuông góc. Nêu thẳng công thức tính.
4. **Chuẩn số thập phân tiếng Việt:** Dùng dấu phẩy bọc trong dấu ngoặc nhọn `{,}`: ví dụ `$11{,}897$` để tránh khoảng trắng thừa trong KaTeX.
