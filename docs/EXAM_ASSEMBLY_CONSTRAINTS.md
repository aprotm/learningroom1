# QUY CHUẨN RÀNG BUỘC KỸ THUẬT: SOẠN ĐỀ, TRÍCH ĐỀ & GHÉP ĐỀ THI HSA

> **Căn cứ:**
> - Khung ma trận đề thi ĐGNL HSA chính thức do ĐHQGHN công bố.
> - Quy chuẩn Sư phạm Thực chiến Đề thi HSA (`hsa-solution-pedagogy.md`).
> - Tiêu chuẩn Kỹ thuật Nền tảng HSA Practice Platform (`hsa-exam-structure.md`).
>
> **Phạm vi bắt buộc:** 
> Áp dụng cho toàn bộ luồng: Trích xuất OCR từ tài liệu gốc, Nhập dữ liệu AI Studio, Soạn thảo LaTeX Studio, Sinh đề ngẫu nhiên (Generate Exam), và Ghép đề tự động (Exam AutoFill).

---

## 1. NGUYÊN TẮC CỐT LÕI (CORE PRINCIPLES)

1. **Nguyên tắc "Cửa chặn không lỗi" (Zero-Defect Ingestion Gate):**
   Không một câu hỏi nào chứa lỗi cú pháp KaTeX, thiếu đáp án, sai số lượng phương án, hoặc trùng lặp hình vẽ được phép lọt qua quá trình nạp hoặc đưa vào đề thi của học sinh.
2. **Nguyên tắc "Tách biệt Dữ liệu & Render" (Data-Renderer Separation):**
   Render Engine chỉ làm nhiệm vụ hiển thị; tầng Soạn đề và Trích đề phải chuẩn hóa dữ liệu sạch ngay từ nguồn trước khi lưu trữ vào cơ sở dữ liệu hoặc file JSON.
3. **Nguyên tắc "Bảo toàn Ma trận Khảo thí" (Strict Matrix Compliance):**
   Mọi đề thi sinh ra phải tuân thủ chính xác 100% tỉ lệ hình thức câu hỏi (35 MCQ + 15 điền số đối với Phần 1), cấu trúc chùm đọc hiểu (Phần 2), và khóa thời gian độc lập từng phần.

---

## 2. RÀNG BUỘC CHO BÊN TRÍCH ĐỀ & SOẠN ĐỀ (QUESTION INGESTION & AUTHORING)

Mỗi câu hỏi khi trích xuất hoặc soạn thảo bắt buộc phải vượt qua bộ kiểm tra `validateQuestionConstraints(q)`:

### 2.1. Cú pháp Toán học & KaTeX
| Mã lỗi | Ràng buộc kỹ thuật | Mức độ | Cơ chế xử lý |
| :--- | :--- | :--- | :--- |
| `UNBALANCED_LATEX_DELIMITERS` | Số lượng dấu `$` trên mỗi dòng/trường bắt buộc phải là số **CHẴN**. Cấm tuyệt đối kết thúc đáp án bằng dấu chấm mà không đóng `$`. | **Blocking** | Tự động đóng dấu `$` trước dấu chấm hoặc từ chối lưu. |
| `BARE_LATEX_COMMANDS` | Các lệnh toán học đặc trưng (`\frac`, `\dfrac`, `\sqrt`, `\pm`, `\log`, `\ln`, `\sin`, `\cos`, `\in`, `\mathbb{Z}`) bắt buộc phải nằm bên trong cặp dấu `$..$` hoặc `$$..$$`. | **Blocking** | Tự động bọc `$..$` hoặc gắn cờ lỗi. |
| `UNCLOSED_LATEX_ENVIRONMENT` | Các môi trường TeX nhiều dòng (`\begin{cases}`, `\begin{aligned}`, `\begin{array}`) bắt buộc phải có `\end{...}` đối ứng. | **Blocking** | Từ chối nạp đề. |
| `FORBIDDEN_VEC_MACRO` | Vectơ 2 điểm bắt buộc dùng `\overrightarrow{AB}`, không dùng `\vec{AB}` để tránh đè nét chữ hoa. | **Warning** | Tự động chuyển đổi sang `\overrightarrow{}`. |

### 2.2. Ngôn ngữ & Thẻ Định dạng HTML
| Mã lỗi | Ràng buộc kỹ thuật | Mức độ | Cơ chế xử lý |
| :--- | :--- | :--- | :--- |
| `MALFORMED_HTML_TAGS` | Cấm tuyệt đối khoảng trắng bên trong tên thẻ (ví dụ: `<u >`, `</u >`, `< / u >`). Khoảng trắng làm regex toán học nhận nhầm ký tự `<` thành bất đẳng thức. | **Blocking** | Tự động chuẩn hóa về thẻ chuẩn `<u>`, `</u>`, `<br/>`. |
| `SPLIT_VIETNAMESE_SYLLABLES` | Cấm chữ tiếng Việt bị tách rời nguyên âm/dấu do OCR (ví dụ: `t ổ chức`, `v ề`, `v ới`, `di ễn`, `t ại`, `T rung tâm`). | **Warning** | Tự động ghép liền âm tiết hợp lệ. |
| `OCR_METADATA_LEAK` | Cấm sót lại mã định danh OCR nội bộ như `(id: 246428)`, `[[ ]]`, `__PAGE_BREAK__`. | **Warning** | Tự động xóa khỏi văn bản đề bài. |

### 2.3. Hình ảnh & Asset Đồ họa
| Mã lỗi | Ràng buộc kỹ thuật | Mức độ | Cơ chế xử lý |
| :--- | :--- | :--- | :--- |
| `DUPLICATE_IMAGE_DECLARATION` | Cấm khai báo trùng lặp: Nếu trong đề bài `text` đã chứa mã Markdown `![alt](/Images/...)` thì trường `imageUrl` không được trỏ về cùng một file (tránh lỗi lặp đôi hình vẽ). | **Warning** | Tự động đồng nhất đường dẫn hoặc loại bỏ trường trùng. |
| `RELATIVE_IMAGE_PATH` | Mọi đường dẫn hình ảnh bắt buộc phải có dấu gạch chéo đầu `/Images/...`, không dùng `Images/...`. | **Warning** | Tự động bổ sung dấu `/`. |
| `MISSING_REQUIRED_IMAGE` | Khi đề bài nhắc đến hình vẽ ("như hình vẽ bên", "đồ thị hàm số như hình", "bảng biến thiên như sau"), bắt buộc phải đính kèm asset ảnh hợp lệ. | **Blocking** | Cách ly câu hỏi (`is_quarantined = true`), không cho vào đề. |

### 2.4. Phương án Trắc nghiệm (MCQ)
| Mã lỗi | Ràng buộc kỹ thuật | Mức độ | Cơ chế xử lý |
| :--- | :--- | :--- | :--- |
| `MCQ_OPTIONS_COUNT_INVALID` | Đề thi trắc nghiệm HSA bắt buộc đúng **4 phương án** phân biệt A, B, C, D. Cấm câu chỉ có 2 hoặc 3 phương án. | **Blocking** | Từ chối đưa vào đề thi. |
| `EMPTY_OPTION_CONTENT` | Cấm phương án có nội dung văn bản rỗng hoặc chỉ có khoảng trắng. | **Blocking** | Từ chối nạp đề. |
| `DUPLICATE_OPTIONS` | Các phương án trong cùng một câu hỏi không được trùng lặp nội dung với nhau. | **Blocking** | Từ chối nạp đề. |
| `CORRECT_ANSWER_MISMATCH` | Giá trị `correctAnswerId` bắt buộc phải khớp với 1 trong 4 phương án (khớp `id` hoặc nhãn `A`/`B`/`C`/`D`). | **Blocking** | Gắn cờ lỗi cần duyệt lại đáp án. |

### 2.5. Câu hỏi Điền Đáp án Ngắn (Short Answer / Numeric Fill-in)
| Mã lỗi | Ràng buộc kỹ thuật | Mức độ | Cơ chế xử lý |
| :--- | :--- | :--- | :--- |
| `MISSING_SHORT_ANSWER` | Bắt buộc phải có đáp án trong trường `correctAnswerId`. | **Blocking** | Từ chối nạp đề. |
| `INVALID_SHORT_ANSWER_FORMAT` | Đáp án điền khuyết HSA bắt buộc phải là **số nguyên**, **số thập phân** (dấu chấm hoặc phẩy), hoặc **phân số tối giản** (ví dụ: `1014`, `-6`, `0.5`, `3/4`). Cấm nhập câu chữ giải thích rườm rà trong ô đáp án. | **Warning** | Tự động làm sạch hoặc cảnh báo người soạn. |

### 2.6. Chuẩn Sư phạm Lời giải (Solution Pedagogy)
- Lời giải phải phân tách rõ ràng: có phần phương pháp/mấu chốt và các bước biến đổi chi tiết.
- Cấm lặp lại nguyên văn 100% nội dung phương pháp trong các bước biến đổi.
- Cấm chêm từ tiếng Anh không cần thiết (`Telescoping`, `Insight`, `Trick`). Cấm icon / emoji trong phần chính.

---

## 3. RÀNG BUỘC CHO BÊN GHÉP ĐỀ (EXAM ASSEMBLY & GENERATION)

Áp dụng khi hệ thống ghép đề tự động (`examAutoFillService`), sinh đề ngẫu nhiên (`questionBank.generateRandomExam`), hoặc người quản trị tạo đề mới:

### 3.1. Ma trận Đề thi Chuẩn ĐHQGHN
| Phần thi | Thời gian | Tổng số câu | Cấu trúc bắt buộc |
| :--- | :--- | :--- | :--- |
| **Phần 1: Tư duy định lượng** | `75 phút` | `50 câu` | **Đúng 35 câu trắc nghiệm (MCQ)** + **Đúng 15 câu điền số ngắn**. |
| **Phần 2: Tư duy định tính** | `60 phút` | `50 câu` | **25 câu hỏi đơn lẻ** + **5 chùm đọc hiểu** (mỗi chùm đúng 5 câu con = 25 câu). |
| **Phần 3 (Tự chọn): Khoa học** | `60 phút` | `50 câu` | Chọn 3 trong 5 môn (Lí, Hóa, Sinh, Sử, Địa; ~16-17 câu/môn). Mỗi môn tự nhiên có $\ge 1$ câu điền số. |
| **Phần 3 (Tự chọn): Tiếng Anh** | `60 phút` | `50 câu` | 30 câu đơn lẻ + 3 chùm đọc hiểu (5 câu/chùm) + 5 câu tình huống. |

### 3.2. Ràng buộc Chất lượng Tuyển chọn (Zero-Defect Selection Pool)
1. **Loại trừ tuyệt đối câu hỏi cách ly:**
   Chỉ tuyển chọn các câu hỏi có `canBeAssembled === true` (vượt qua tất cả các lỗi cấp độ `blocking`). Tuyệt đối không chọn câu có `is_quarantined === true`.
2. **Không trùng lặp câu hỏi:**
   Trong cùng một đề thi, không được chứa 2 câu hỏi có cùng `id` hoặc cùng mã vân tay nội dung (`fingerprint`).
3. **Tự động chữa lành trước khi xuất bản:**
   Toàn bộ câu hỏi được chọn qua bộ lọc đều phải chạy qua hàm `autoRemediateQuestion(q)` để chuẩn hóa đường dẫn ảnh, delimiter toán học và thẻ HTML trước khi đưa vào cấu trúc đề thi chính thức.
4. **Khóa đồng hồ độc lập (Timer Lock):**
   Mỗi phần thi có bộ đếm thời gian riêng biệt. Hết 75 phút Phần 1 tự động khóa, chuyển sang 60 phút Phần 2, sau đó là 60 phút Phần 3.

---

## 4. API BẢO MẬT & KIỂM TRA TỰ ĐỘNG

Module mã nguồn: [src/lib/examConstraintValidator.ts](file:///E:/hsa-practice-platform/src/lib/examConstraintValidator.ts)

### 4.1. Kiểm tra Câu hỏi Đơn lẻ
```typescript
import { validateQuestionConstraints, autoRemediateQuestion } from "@/lib/examConstraintValidator";

const check = validateQuestionConstraints(question);
if (!check.valid) {
  console.error("Lỗi chặn không thể đưa vào đề:", check.blockingErrors);
}

// Tự động chữa lành các lỗi định dạng
const cleanQuestion = autoRemediateQuestion(question);
```

### 4.2. Kiểm tra Cấu trúc Đề thi Toàn phần
```typescript
import { validateExamAssemblyConstraints } from "@/lib/examConstraintValidator";

const examCheck = validateExamAssemblyConstraints(assembledExam);
if (!examCheck.valid) {
  throw new Error(`Đề thi không đạt chuẩn HSA: ${examCheck.blockingErrors.join("; ")}`);
}
```

---

## 5. BẢNG MÃ LỖI QUY CHUẨN (ERROR CODES REFERENCE)

| Mã lỗi (Code) | Loại | Mô tả chi tiết |
| :--- | :--- | :--- |
| `UNBALANCED_LATEX_DELIMITERS` | Blocking | Lẻ dấu `$` (công thức chưa đóng). |
| `BARE_LATEX_COMMANDS` | Blocking | Ký hiệu LaTeX trần nằm ngoài cặp dấu `$`. |
| `UNCLOSED_LATEX_ENVIRONMENT` | Blocking | Môi trường `\begin{...}` không có `\end{...}` tương ứng. |
| `MALFORMED_HTML_TAGS` | Blocking | Thẻ HTML có khoảng trắng bên trong (`<u >`, `</u >`). |
| `DUPLICATE_IMAGE_DECLARATION` | Warning | Vừa nhúng ảnh trong văn bản Markdown vừa gán `imageUrl`. |
| `MISSING_REQUIRED_IMAGE` | Blocking | Đề bài nhắc đến đồ thị/hình vẽ nhưng khuyết asset ảnh. |
| `MCQ_OPTIONS_COUNT_INVALID` | Blocking | Câu trắc nghiệm không có đúng 4 lựa chọn A, B, C, D. |
| `EMPTY_OPTION_CONTENT` | Blocking | Phương án trắc nghiệm bị rỗng nội dung chữ. |
| `DUPLICATE_OPTIONS` | Blocking | Hai hoặc nhiều phương án trắc nghiệm trùng lặp nội dung. |
| `CORRECT_ANSWER_MISMATCH` | Blocking | Đáp án đúng không trùng khớp với phương án nào. |
| `INVALID_SHORT_ANSWER_FORMAT` | Warning | Đáp án điền khuyết không phải số nguyên/thập phân/phân số. |
| `QUARANTINED_QUESTION` | Blocking | Câu hỏi đang trong danh sách cách ly vì lỗi chất lượng. |
| `QUANTITATIVE_RATIO_MISMATCH` | Blocking | Phần 1 không đúng tỉ lệ 35 MCQ + 15 Điền số. |
| `EXAM_QUESTION_COUNT_MISMATCH` | Blocking | Đề toàn phần không đủ 150 câu hoặc đề phần không đủ 50 câu. |
| `DUPLICATE_QUESTION_ID_IN_EXAM` | Blocking | Trùng lặp mã câu hỏi trong cùng một đề thi. |
