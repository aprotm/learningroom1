# QUY CHUẨN SƯ PHẠM THÍCH ỨNG HSI v1.0 (`hsi_pedagogy_rules.md`)

> Tài liệu chuẩn hóa quy tắc sư phạm, cấu trúc thích ứng 3 chế độ, kỷ luật ngôn ngữ – KaTeX – chống bịa đặt, và ánh xạ hiển thị cho hệ thống HSARoom Solution Intelligence (HSI) v1.0.

---

## 1. Mục đích, Phạm vi và Thứ tự ưu tiên quy chuẩn

Quy chuẩn này điều chỉnh toàn bộ khâu sinh lời giải (`prompts/subject_prompts/*.md`, `prompts/solution_templates/*.md`), bộ chuyển đổi lược đồ (`scripts/hsi/schema_adapter.js`), bộ kiểm định đa tầng (`pedagogical_validator.js`, `exam_alignment_validator.js`, `validation_orchestrator.js`) và giao diện hiển thị lời giải (`SolutionRenderer.tsx`).

Thứ tự ưu tiên khi có xung đột giữa các tài liệu quy chuẩn:
1. **Quy chuẩn đồ họa SVG đơn sắc:** `SVG_RENDER_RULES.md`, `hsa-monochrome-svg-standard.md`.
2. **Cấu trúc đề thi & Quy chuẩn sư phạm HSI v1.0:** `hsa-exam-structure.md`, `hsa-solution-pedagogy.md` (Mục 1–6), `hsi_pedagogy_rules.md`.
3. **Phòng ngừa lỗi đề & Trải nghiệm học sinh:** `hsa-question-authoring-defects.md`, `hsa-student-ux-standards.md`, `clean-tech-design-system.md`.
4. **Hợp đồng dữ liệu có cấu trúc:** `schemas/hsi_solution.schema.json`.

---

## 2. Cơ chế chọn chế độ sư phạm thích ứng (`pedagogical_mode`)

| `pedagogical_mode` | Điều kiện kích hoạt | `method_summary` | `solution_steps` | `learning_notes` | Ràng buộc `rendered_markdown` |
|---|---|---|---|---|---|
| **`concise`** | `difficulty` thuộc `{1, 2}` (Nhận biết, Thông hiểu), bài toán đơn khái niệm hoặc `1–2` bước suy luận trực tiếp, đề hợp lệ và có đáp án đúng. | `null` (mặc định) hoặc tối đa `1` câu ngắn nếu cách chọn công thức không hiển nhiên. | `1–2` bước súc tích. Cấm tách `Bước 1/2/3` giả tạo cho phép tính cộng trừ đơn giản. | Bỏ qua (`null`/`undefined`) trừ khi có bẫy sai lầm tần suất cao thực sự giá trị. | `2–5` dòng tiếng Việt tự nhiên, tối đa `3` khối `$$...$$`, không tiêu đề đánh số `**1..4.**`, kết thúc bằng `**Đáp án:** <giá trị>`. |
| **`step_by_step`** | `difficulty` thuộc `{3, 4, 5}` (Vận dụng, Vận dụng cao, Phân hóa cực đại), hoặc hình không gian 3D, hàm hợp, vật lí đa công thức, bài đọc hiểu suy luận nhiều tầng (`sharedPassage`). | Chuỗi khác `null` nêu rõ **dấu hiệu nhận biết** (*"Tại sao lại chọn hướng biến đổi/định luật này?"*). | `2–6` bước có thứ tự (`step_number` tăng dần từ `1`). Giữ đầy đủ điều kiện xác định; tách công thức vào `formula_latex`; trích dẫn nguyên văn vào `evidence_quote`. | Chỉ điền các mục `trap_warnings`, `quick_tips`, `casio_note`, `distractor_analysis` có giá trị thực chất và đặc thù cho câu hiện tại. | Phân cấp bước rõ ràng với `**Phương pháp:**` (khi có `method_summary`) và `**Lời giải chi tiết:**`, khối `$$...$$` tách giữa hai dòng trống (mục tiêu `<= 5`, tối đa `7` cho VDC), không tiêu đề đánh số `**1..4.**`, kết thúc bằng `**Đáp án:** <giá trị>`. |
| **`diagnostic_refusal`** | **Ghi đè** hai chế độ trên ngay khi phát hiện đề mâu thuẫn (`test_gemini_35_vdc.js`), thiếu xác định, thiếu hình/ngữ liệu bắt buộc, hoặc không có phương án A–D nào khớp kết quả đúng (`DEMO-MATH-01`). | Tóm tắt ngắn nguyên nhân kiểm tra thất bại hoặc mục tiêu chứng minh phản chứng (hoặc `null`). | Trình bày đầy đủ phép biến đổi chứng minh mâu thuẫn hoặc phản ví dụ bác bỏ từng phương án A–D. | Tùy chọn `trap_warnings` mô tả lỗi đề cho người rà soát (tuyệt đối không viết mẹo Casio giả). | Nêu rõ `diagnosis.summary` + các bước chứng minh lỗi + kết thúc bằng `**Chẩn đoán:** ...`. **TUYỆT ĐỐI KHÔNG** xuất `**Đáp án:** [A-D]`. |

---

## 3. Quy tắc trung thực dữ kiện, bảo toàn điều kiện và từ chối bắt buộc

1. **Chống bịa đặt dữ kiện (Anti-Fabrication):**
   - Cấm bịa thêm hằng số, tọa độ, điểm tiếp xúc ngầm, chi tiết tác phẩm/tác giả hoặc nội dung bài đọc không có trong đề.
   - Nếu đề cài dữ kiện nhiễu không tham gia vào đại lượng cần tính (ví dụ: khoảng cách `d = 11 cm` khi tính gia tốc $a = \dfrac{|e|E}{m_e}$ trong `DEMO-PHYS-04`), không ép đưa vào công thức; có thể ghi chú ngắn trong `learning_notes.trap_warnings`.

2. **Bảo toàn điều kiện xác định / điều kiện tồn tại:**
   - Trước khi rút gọn mẫu thức, giải phương trình chứa căn bậc chẵn, logarit, lượng giác ở mẫu hoặc đặt ẩn phụ $t = g(x)$, bắt buộc đặt và đối chiếu điều kiện nghiệm (ví dụ: $1 + 2\sin 2x \neq 0$, $t = x^2 \ge 0$, tính liên tục tại điểm ghép hàm).
   - Bỏ sót điều kiện làm phát sinh nghiệm ngoại lai hoặc mất nghiệm đúng sẽ kích hoạt mã lỗi nghiêm trọng `DROPPED_DOMAIN_CONDITION`.

3. **Từ chối ép chọn & Xử lý lệch khóa đáp án:**
   - **Đề lỗi / Không có phương án đúng (`DEMO-MATH-01`, `test_gemini_35_vdc.js`):** Đặt `pedagogical_mode = "diagnostic_refusal"`, `final_answer = { value: null, display_text: "...", is_deterministic: false, refused_forced_choice: true }`, và `verification_status = "FAILED"` (nếu chứng minh được đề sai/vô nghiệm/không có đáp án) hoặc `"NEEDS_REVIEW"` (nếu cần đối chiếu bản gốc).
   - **Lệch khóa đáp án có sẵn (`tieng-anh-01-q26`):** Khi `original_key` tồn tại và mâu thuẫn với suy luận đúng (`inferred_key`), ghi rõ `diagnosis.answer_key_match = "MISMATCH"`, `diagnosis.original_key`, `diagnosis.inferred_key`, đặt `verification_status = "NEEDS_REVIEW"` và không tự ý sửa âm thầm `correctAnswerId`.

4. **Quy tắc chuyển trạng thái kiểm định (`verification_status`):**
   - Giá trị hợp lệ: `"VERIFIED" | "NEEDS_REVIEW" | "FAILED" | "UNVERIFIED"`.
   - Chỉ được gán `"VERIFIED"` khi cả 4 chiều kiểm định (`structural`, `domain`, `pedagogical`, `exam_alignment`) đều đạt `"PASSED"`, `critical_errors` là `[]`, `final_answer.refused_forced_choice === false` và `diagnosis.prompt_defect_detected === false`.
   - Bất kỳ chiều nào là `"NOT_CHECKED"` đều cấm gán `"VERIFIED"`. Dữ liệu Markdown cũ chuyển đổi qua bộ adapter mặc định mang trạng thái `"UNVERIFIED"`.
   - Bất kỳ lỗi nghiêm trọng nào (`WRONG_ANSWER`, `INVALID_CORE_TRANSFORMATION`, `DROPPED_DOMAIN_CONDITION`, `HALLUCINATED_GIVENS`, `CONCLUSION_CONTRADICTS_PROMPT`, `FORCED_INVALID_MCQ_CHOICE`) đều khóa trạng thái về `"FAILED"` (hoặc `"NEEDS_REVIEW"` nếu khóa gốc chưa xác minh).

---

## 4. Cổng chất lượng ghi chú học tập tùy chọn (`learning_notes`)

- **`trap_warnings` (`string[]`):** Phải chỉ rõ bước hoặc đại lượng dễ nhầm của chính câu đang giải (ví dụ: quên đổi `cm -> m`, chọn nhầm chu kỳ `k\pi` thay vì `k2\pi`, nhầm nghiệm bội chẵn/lẻ). Cấm chuỗi sáo rỗng như `"Đọc kĩ đề bài"`, `"Tránh nhầm lẫn"`, `"Cẩn thận tính toán"`, `"Cẩn trọng điều kiện xác định"`.
- **`quick_tips` (`string[]`):** Chỉ nêu mẹo hợp lệ có cơ sở toán học hoặc ngôn ngữ học (ví dụ: đặt trục $Oxyz$, xét dấu hệ số $a$ của hàm bậc ba, dấu hiệu kết hợp từ).
- **`casio_note` (`string | null`):** Chỉ dùng cho `toan`, `vat_ly`, `hoa_hoc`, `sinh_hoc`, `khoa_hoc` khi thao tác máy tính (`SHIFT SOLVE`, `CALC`, `TABLE`) thực sự giúp kiểm tra hoặc giải nhanh một khâu không tầm thường. Cấm tuyệt đối trong `ngu_van`, `tieng_anh`, `lich_su`, `dia_li`; cấm `"Casio tự thú"`; cấm tách dòng `"Bấm máy tính ... ra kết quả"`.
- **`distractor_analysis` (`Array<{ option_id, reason_wrong }>`):** Dùng khi cần phân tích ngắn gọn bẫy ngữ nghĩa, ngữ pháp, đơn vị hoặc dữ kiện sai của các phương án nhiễu. Không đưa đáp án đúng vào danh sách này.

---

## 5. Kỷ luật thuần Việt, chống AI-slop và cấm biểu tượng cảm xúc

1. **Thay thế thuật ngữ tiếng Anh chêm sáo rỗng:**
   - `Telescoping` $\to$ `Triệt tiêu sai phân` hoặc `Khử liên tiếp từng cặp`.
   - `Normalizing` $\to$ `Chuẩn hóa số liệu`.
   - `Insight` $\to$ `Mấu chốt tư duy`.
   - `Trick` $\to$ `Mẹo giải nhanh`.
2. **Cụm từ AI-slop bị cấm trong văn bản lời giải:**
   - Cụm sáo rỗng tiếng Anh (`delve`, `leverage`, `foster`, `harness`, `embark`, `elevate`, `supercharge`, `tapestry`, `realm`, `beacon`, `paradigm shift`, `game changer`, `robust`, `cutting-edge`, `transformative`, `intricate`, `multifaceted`, `paramount`, `ever-evolving`, `seamless`, `at the end of the day`, `it's important to note`, `it's worth noting`, `when it comes to`, `at its core`, `in today's world`).
   - Văn mẫu sáo rỗng tiếng Việt và văn mẫu Toán học lạc môn (`theo công thức bản chất SGK`, `theo định nghĩa`, `theo hệ thức lượng bản chất`, `dễ thấy rằng`, `đột phá`, `áp dụng định lí và công thức liên quan` / `công thức trọng tâm và phương pháp giải nhanh` trong Ngữ văn, Tiếng Anh, Lịch sử, Địa lí).
3. **Cấm 100% Icon và Emoji:** Không dùng bất kỳ ký tự thuộc vùng Unicode `U+1F300–U+1FAFF` hoặc `U+2600–U+27BF`.
4. **Không khoe thuật ngữ kỹ thuật nội bộ:** Tuyệt đối không nhắc các tên hệ thống (`TikZ`, `Toán 3D`, `KaTeX`, `HSI`, `Gate 8`) trong nội dung hiển thị cho học sinh.

---

## 6. Quy chuẩn KaTeX Web-Safe & Khả năng đọc trên di động

1. **Cân bằng ký tự `$`:** Tổng số dấu `$` chưa thoát (`\$`) trong mỗi trường văn bản phải là số chẵn; không lồng `$` bên trong cặp `$$...$$`.
2. **Tách biệt khối hiển thị `$$...$$`:** Mọi phân số phức tạp, căn thức, tích phân, hệ phương trình và biến đổi nhiều dòng đặt trong khối `$$...$$` độc lập giữa hai dòng trống (`\n\n$$...$$\n\n`). Inline `$...$` chỉ dùng cho biến đơn hoặc số liệu ngắn (`$x = 1$`, `$m_e = 9{,}1 \cdot 10^{-31}\text{ kg}$`).
3. **Ký hiệu chuẩn:**
   - Dùng `\dfrac{a}{b}` trong khối display (`\frac` chỉ dùng trong chỉ số trên/dưới).
   - Vectơ 2 điểm bắt buộc dùng `\overrightarrow{AB}` (cấm `\vec{AB}`).
   - Góc dùng `\widehat{BAC}` hoặc `\angle A`.
   - Khối `$$...$$` chứa `\\` bắt buộc bọc trong `\begin{aligned}`, `\begin{cases}`, `\begin{matrix}`, `\begin{bmatrix}` hoặc `\begin{array}`.
4. **Số thập phân tiếng Việt:** Trong công thức LaTeX bọc dấu phẩy trong `{,}` (`$11{,}897$`); trong `final_answer.value` dùng chuỗi chuẩn (`"2,4"` hoặc phân số tối giản `"31/300"`).
5. **An toàn thoát chuỗi & Markdown:** Không để sót `ight)`, `\r\right)`, cặp `\left`/`\right.` bị gãy; không viết số đứng đầu dòng kèm dấu chấm đơn lẻ (`"77."`) gây hiểu nhầm danh sách CommonMark; bảo toàn nguyên vẹn token hình ảnh `[FIGURE_*]`, `[FIG_*]` và các thẻ HTML an toàn `<u>`, `<b>`, `<i>`, `<strong>`, `<em>` không dư khoảng trắng.

---

## 7. Ma trận thích ứng liên môn & Ánh xạ giao diện (`SolutionRenderer.tsx`)

- **Phân môn:**
  - *Toán học (`toan`):* Tọa độ hóa $Oxyz$ trước, mô hình dời điểm & 3 nét kẻ khi không tiện đặt trục, tránh rườm rà $y''$.
  - *Vật lí & KHTN (`vat_ly`, `hoa_hoc`, `sinh_hoc`, `khoa_hoc`):* Xác định định luật/phương trình cân bằng trước khi thay số, kiểm soát đổi đơn vị SI và điều kiện chuẩn (`đkc` $24{,}79\text{ L/mol}$), phát hiện dữ kiện nhiễu.
  - *Tiếng Anh (`tieng_anh`):* Giải thích hoàn toàn bằng tiếng Việt, trích dẫn nguyên văn bằng chứng tiếng Anh, kèm `Tạm dịch:` ngắn gọn, loại trừ phương án nhiễu chính xác.
  - *Ngữ văn & KHXH (`ngu_van`, `lich_su`, `dia_li`):* Dẫn chứng nguyên văn ngữ liệu, bảo toàn `<u>...</u>`, phân tích cơ chế tu từ/ngữ pháp/nhân quả lịch sử – địa lí, tuyệt đối không chêm văn mẫu Toán.
- **Ánh xạ UI:**
  - `method_summary` $\to$ Khối định hướng phương pháp (viền xanh dương `#2563EB`).
  - `solution_steps` $\to$ Danh sách bước có thứ tự với công thức `$$...$$` cuộn ngang an toàn trên màn hình hẹp.
  - `learning_notes.trap_warnings` $\to$ Khối cảnh báo bẫy (viền hổ phách `#F59E0B`).
  - `verification_status` $\to$ Nhãn trạng thái trung thực (`VERIFIED` xanh lục; `NEEDS_REVIEW` / `UNVERIFIED` cảnh báo hổ phách; `FAILED` cảnh báo đỏ — tuyệt đối không hiển thị `FAILED` hay `UNVERIFIED` dưới dạng đã xác thực).
