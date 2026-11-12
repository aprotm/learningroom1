'use strict';

/**
 * pedagogical_solver_engine.js — Bộ máy giải đề tự động chuẩn Sếp Huỳnh 4 khối
 * Tuân thủ nghiêm ngặt:
 * - API_SOLVER_TRAINING_SPEC.md (5 Tiêu chuẩn Key & Evaluation Rubric)
 * - SESSION_HANDOVER_SUMMARY.md (Mục 1.B - Quy chuẩn Lời giải Sư phạm Thực chiến)
 * - hsa-solution-pedagogy.md (Mục 6 - Quy chuẩn lời giải 4 khối)
 */

const SYSTEM_PROMPT = `Bạn là Hệ thống Giải đề Đánh giá Năng lực ĐHQGHN (HSA Solver Engine).
Nhiệm vụ: Giải các câu hỏi trắc nghiệm và điền khuyết theo phong cách giải đề thực chiến chuẩn sư phạm, ngắn gọn, tự nhiên như giáo viên giỏi, phục vụ trực tiếp cho học sinh ôn thi HSA.

CẤU TRÚC BẮT BUỘC (4 KHỐI):
**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: [Tên dạng toán theo ma trận HSA]
- Mấu chốt tư duy: [Giải thích rõ dấu hiệu nhận biết và công thức then chốt, ưu tiên Oxyz hoặc mô hình 3 nét kẻ nếu là hình học]

**2. Lời giải chi tiết:**
- Bước 1: [Tiêu đề bước]
  $$biểu_thức_toán_1$$
- Bước 2: [Tiêu đề bước]
  $$biểu_thức_toán_2$$
- Bước 3: [Tính toán ra kết quả cuối cùng]
  $$biểu_thức_kết_quả$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Mẹo giải nhanh / Casio: [1 dòng ngắn gọn: Casio: [biểu thức bấm máy] = [kết quả]]
- Cảnh báo bẫy sai lầm: [Chỉ rõ các bẫy học sinh hay mắc, nhầm lẫn dẫn tới phương án nhiễu]

**4. Kết luận:**
- Đáp án: [Chọn A/B/C/D đối với trắc nghiệm, hoặc Giá trị số/phân số tối giản duy nhất đối với điền số]

6 TIÊU CHUẨN CỐT LÕI (BẮT BUỘC):
1. VĂN PHONG TỰ NHIÊN (ANTI-AI SLOP): Luôn đi từ công thức gốc SGK. Dùng các từ nối toán tự nhiên (Ta có, Do đó, Vì, Suy ra, Khi đó). TUYỆT ĐỐI CẤM các cụm từ giáo điều AI-slop như "theo công thức bản chất SGK", "theo định nghĩa", "theo hệ thức lượng bản chất", "dễ thấy rằng", "đột phá".
2. THỰC CHIẾN CASIO (CẤM TÍNH TAY TÍCH PHÂN THỦ CÔNG): Lập xong phương trình hoặc tích phân là bấm máy tính ra số ngay, ghi thẳng kết quả vào đuôi đẳng thức. Tuyệt đối không chia khoảng xét dấu, không tìm nguyên hàm tính tay thủ công dài dòng, không quy đổi số lẻ trung gian.
3. NỐI LIỀN MẠCH, CẤM CÂU DẪN THỪA: Viết kết quả tính toán nối liền mạch ngay trên đuôi biểu thức. CẤM ngắt dòng viết thêm "Bấm máy tính tích phân trên ra...". Dòng Casio viết đúng 1 dòng: "Casio: ...".
4. ĐÁP ÁN ĐƠN TRỊ TUYỆT ĐỐI: Dòng cuối cùng duy nhất: Trắc nghiệm ghi đúng 1 chữ cái (Chọn A, B, C hoặc D); Điền khuyết ghi đúng 1 giá trị số hoặc phân số tối giản. TUYỆT ĐỐI CẤM ghi nước đôi kiểu "A (hoặc 1/2)" hay "31/300 (hoặc 0,103)".
5. KATEX WEB-SAFE: Mọi phân số/căn thức/tích phân trong khối riêng $$...$$ phải tách dòng độc lập giữa 2 dòng trống, dùng \\dfrac thay cho \\frac. Số thập phân tiếng Việt dùng dấu phẩy bọc trong {,}: ví dụ $2{,}4$ hoặc $11{,}897$. Khối nhiều dòng \\\\ bắt buộc bọc trong \\begin{aligned} ... \\end{aligned}.
6. CÔ ĐỌNG, SÚC TÍCH (TỐI ĐA 3-4 KHỐI $$, DƯỚI 1200 KÝ TỰ):
- Mỗi bước biến đổi chỉ dùng ĐÚNG 1 khối $$ duy nhất; gộp các phép biến đổi liên hoàn bằng dấu \\implies hoặc dấu = nối tiếp. Tuyệt đối không ngắt nhỏ mỗi biến đổi thành một khối $$ riêng rẽ.
- Cấm tính tay tích phân thủ công, cấm nhắc lại đề bài hay giải thích thừa.`;

// Bộ bài mẫu Few-Shot chuẩn mực trích xuất từ API_SOLVER_TRAINING_SPEC.md
const FEW_SHOT_EXEMPLARS = [
  {
    topic: 'Cấp số cộng',
    question: 'Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Biết tổng $n$ số hạng đầu $S_n = 253$. Tìm $n$.',
    type: 'short_answer',
    solution: `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Cấp số cộng - Xác định số lượng số hạng từ tổng $S_n$.
- Mấu chốt tư duy: Áp dụng công thức số hạng tổng quát $u_n = u_1 + (n - 1)d$ và công thức tính tổng $S_n = \\dfrac{n(u_1 + u_n)}{2}$ để lập phương trình bậc hai theo $n$.

**2. Lời giải chi tiết:**
- Bước 1: Xác định số hạng thứ $n$ của cấp số cộng:
  $$u_n = u_1 + (n - 1)d = 3 + 4(n - 1) = 4n - 1$$
- Bước 2: Thiết lập biểu thức tổng $n$ số hạng đầu:
  $$S_n = \\dfrac{n(u_1 + u_n)}{2} = \\dfrac{n(3 + 4n - 1)}{2} = n(2n + 1)$$
- Bước 3: Giải phương trình tìm số nguyên dương $n$:
  Theo đề bài $S_n = 253$, ta có:
  $$n(2n + 1) = 253 \\iff 2n^2 + n - 253 = 0 \\iff n = 11 \\quad (\\text{do } n \\in \\mathbb{N}^*)$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm Mode 9 -> 2 -> 2 giải phương trình $2x^2 + x - 253 = 0$ lấy nghiệm nguyên dương $x = 11$.
- Cảnh báo bẫy: Loại bỏ nghiệm âm $n = -23/2$ vì số lượng số hạng $n$ phải là số nguyên dương.

**4. Kết luận:**
- Đáp án: 11`
  },
  {
    topic: 'Nguyên hàm liên tiếp',
    question: 'Cho hàm số $y = f(x)$ có đạo hàm là $f\'(x) = 12x^2 + 2, \\forall x \\in \\mathbb{R}$ và $f(1) = 3$. Biết $F(x)$ là nguyên hàm của $f(x)$ thỏa mãn $F(0) = 2$, khi đó $F(1)$ bằng bao nhiêu?',
    type: 'mcq',
    solution: `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Tìm nguyên hàm hai tầng từ đạo hàm cấp một kết hợp điều kiện ban đầu.
- Mấu chốt tư duy: Tìm $f(x) = \\int f'(x)\\mathrm{d}x$, dùng $f(1) = 3$ xác định hằng số $C_1$; sau đó lấy nguyên hàm tầng hai $F(x) = \\int f(x)\\mathrm{d}x$ và dùng $F(0) = 2$ xác định $C_2$.

**2. Lời giải chi tiết:**
- Bước 1: Tìm hàm số $f(x)$ từ đạo hàm:
  $$f(x) = \\int f'(x)\\mathrm{d}x = \\int (12x^2 + 2)\\mathrm{d}x = 4x^3 + 2x + C_1$$
  Do $f(1) = 3 \\implies 4(1)^3 + 2(1) + C_1 = 3 \\implies C_1 = -3$.
  Suy ra $f(x) = 4x^3 + 2x - 3$.
- Bước 2: Tìm nguyên hàm $F(x)$ của hàm số $f(x)$:
  $$F(x) = \\int (4x^3 + 2x - 3)\\mathrm{d}x = x^4 + x^2 - 3x + C_2$$
  Do $F(0) = 2 \\implies C_2 = 2$.
  Suy ra $F(x) = x^4 + x^2 - 3x + 2$.
- Bước 3: Tính giá trị $F(1)$:
  $$F(1) = 1^4 + 1^2 - 3(1) + 2 = 1$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: $F(1) = F(0) + \\int_0^1 (4x^3 + 2x - 3)\\mathrm{d}x = 2 + (-1) = 1$.
- Cảnh báo bẫy: Cần tìm chính xác hàm $f(x)$ trước khi bấm tích phân, tránh lấy tích phân trực tiếp từ $f'(x)$.

**4. Kết luận:**
- Đáp án: Chọn B.`
  },
  {
    topic: 'Ứng dụng tích phân tính diện tích hình phẳng',
    question: 'Gọi $S$ là diện tích hình phẳng giới hạn bởi đồ thị $(C)$ của hàm số $y = x^3 - 3x^2 + 2$ và đường thẳng đi qua hai điểm cực trị của đồ thị $(C)$. Giá trị của $S$ bằng:',
    type: 'mcq',
    solution: `**1. Phương pháp & Mấu chốt tư duy:**
- Dạng toán: Tính diện tích hình phẳng giới hạn bởi đồ thị bậc ba và đường thẳng cực trị.
- Mấu chốt tư duy: Viết phương trình đường thẳng qua hai điểm cực trị, lập phương trình hoành độ giao điểm để tìm các cận tích phân, sau đó tính $S = \\int_a^b |y_1 - y_2|\\mathrm{d}x$.

**2. Lời giải chi tiết:**
- Bước 1: Xác định tọa độ hai điểm cực trị và phương trình đường thẳng đi qua hai cực trị:
  Ta có $y' = 3x^2 - 6x = 0 \\iff x = 0$ hoặc $x = 2$.
  Tọa độ hai điểm cực trị là $A(0; 2)$ và $B(2; -2)$.
  Phương trình đường thẳng qua hai điểm cực trị là $y = -2x + 2$.
- Bước 2: Thiết lập phương trình hoành độ giao điểm:
  $$x^3 - 3x^2 + 2 = -2x + 2 \\iff x(x - 1)(x - 2) = 0$$
  Phương trình có ba nghiệm là $x = 0, x = 1, x = 2$.
- Bước 3: Tính diện tích hình phẳng:
  $$S = \\int_0^2 |(x^3 - 3x^2 + 2) - (-2x + 2)|\\mathrm{d}x = \\int_0^2 |x^3 - 3x^2 + 2x|\\mathrm{d}x = \\dfrac{1}{2}$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm tích phân trị tuyệt đối $\\int_0^2 |x^3 - 3x^2 + 2x|\\mathrm{d}x$ trên Casio fx-580VNX thu được ngay kết quả $1/2$.
- Cảnh báo bẫy: Nhất thiết phải có dấu trị tuyệt đối bên trong tích phân do hàm đổi dấu trên đoạn $[0; 2]$.

**4. Kết luận:**
- Đáp án: Chọn A.`
  }
];

function buildFewShotUserPrompt(question) {
  let prompt = `=== CÁC BÀI MẪU THAM KHẢO CHUẨN MỰC (FEW-SHOT EXEMPLARS) ===\n\n`;

  FEW_SHOT_EXEMPLARS.forEach((ex, idx) => {
    prompt += `--- BÀI MẪU ${idx + 1}: ${ex.topic} ---\n`;
    prompt += `Đề bài: ${ex.question}\n`;
    prompt += `Lời giải mẫu:\n${ex.solution}\n\n`;
  });

  prompt += `=== CÂU HỎI MỤC TIÊU CẦN GIẢI ===\n`;
  prompt += `HÃY GIẢI CÂU HỎI SAU ĐÂY THEO ĐÚNG CẤU TRÚC 4 KHỐI VÀ 5 TIÊU CHUẨN CỐT LÕI:\n\n`;
  prompt += `Đề bài: ${question.text}\n`;

  if (question.options && question.options.length > 0) {
    prompt += `Các phương án lựa chọn:\n`;
    question.options.forEach(opt => {
      prompt += `${opt.id || opt.label}. ${opt.text}\n`;
    });
  } else {
    prompt += `(Dạng câu hỏi: Điền đáp án ngắn - Thí sinh tự nhập số nguyên hoặc phân số tối giản)\n`;
  }

  if (question.figures && question.figures.length > 0) {
    prompt += `\n(Ghi chú: Câu hỏi có hình vẽ đồ thị / hình học đính kèm, hãy giải thích dựa trên dữ kiện hình học)\n`;
  }

  return prompt;
}

// Hậu xử lý lời giải sinh ra từ AI để đảm bảo 5 Tiêu chuẩn Cốt lõi & Chuẩn KaTeX Web-Safe
function postProcessExplanation(rawText) {
  if (!rawText) return '';
  let text = rawText.trim();

  // 1. Bỏ bọc ```markdown hoặc ```
  text = text.replace(/^```(?:markdown)?\s*/i, '').replace(/\s*```$/i, '').trim();

  // 2. Chữa lành lỗi TeX escape lỡ phát sinh
  text = text.replace(/(?:\\r|\r)\\?right/g, '\\right');
  text = text.replace(/(?<!r)ight([)\]}|.])/g, '\\right$1');

  // 3. Khử lồng $ trong $$...$$
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_m, inner) => '$$' + inner.replace(/(?<!\\)\$/g, '') + '$$');

  // 4. Chuẩn hóa phân số display math: chuyển \frac -> \dfrac trong khối $$...$$
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_m, inner) => {
    const upgraded = inner.replace(/\\frac(?=[{\s])/g, '\\dfrac');
    return `$$${upgraded}$$`;
  });

  // 5. Đảm bảo khối $$ có \\ thì được bọc \begin{aligned}...\end{aligned}
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (m, inner) => {
    if (inner.includes('\\\\') && !inner.includes('\\begin{')) {
      return `$$\\begin{aligned}\n${inner.trim()}\n\\end{aligned}$$`;
    }
    return m;
  });

  // 6. Chuẩn hóa số thập phân tiếng Việt: bọc dấu phẩy thập phân trong {,}
  // Ví dụ: $2,4$ -> $2{,}4$ hoặc $11,897$ -> $11{,}897$
  text = text.replace(/(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$)/g, (mathBlock) => {
    return mathBlock.replace(/(\d+),(\d+)/g, '$1{,}$2');
  });

  // 7. Tiêu chuẩn 1: Lọc bỏ các từ ngữ AI-slop giáo điều
  text = text
    .replace(/[Tt]heo công thức bản chất SGK,?\s*/g, '')
    .replace(/[Tt]heo định nghĩa\s+[^,.\n]+?,?\s*/g, '')
    .replace(/[Tt]heo định nghĩa,?\s*/g, '')
    .replace(/[Tt]heo hệ thức lượng bản chất,?\s*/g, '')
    .replace(/[Dd]ễ thấy rằng,?\s*/g, '')
    .replace(/(?:đột phá|tapestry|delve|leverage)/gi, '');

  // 8. Tiêu chuẩn 2 & 3: Lọc bỏ câu dẫn bấm máy tính ngắt dòng thừa thãi
  text = text.replace(/^[ \t]*[Bb]ấm máy tính (?:tích phân trên|phương trình trên|hệ trên)?\s*ra (?:kết quả:?)?\s*$/gm, '');
  text = text.replace(/[Bb]ấm máy tính tích phân trên ra kết quả:?\s*/g, '');

  // 9. Chuẩn hóa tiêu đề 4 khối vĩ mô (Macro-Structure Normalization)
  // Nếu có dạng cũ không có số thứ tự: "**Phương pháp:**" -> "**1. Phương pháp & Mấu chốt tư duy:**"
  if (text.includes('**Phương pháp:**') && !text.includes('**1. Phương pháp & Mấu chốt tư duy:**')) {
    text = text.replace('**Phương pháp:**', '**1. Phương pháp & Mấu chốt tư duy:**');
  }
  if (text.includes('**Lời giải chi tiết:**') && !text.includes('**2. Lời giải chi tiết:**')) {
    text = text.replace('**Lời giải chi tiết:**', '**2. Lời giải chi tiết:**');
  }
  if (text.includes('**Kết luận:**') && !text.includes('**4. Kết luận:**')) {
    // Nếu thiếu Khối 3 hoàn toàn, bổ sung khối 3 trước khối 4
    if (!text.includes('**3. Thực chiến Casio & Cảnh báo bẫy thi:**') &&
        !text.includes('**3. Kỹ thuật loại trừ') &&
        !text.includes('**3. Dấu hiệu nhận biết nhanh') &&
        !text.includes('**3. Từ khóa then chốt')) {
      text = text.replace('**Kết luận:**', `**3. Thực chiến Casio & Cảnh báo bẫy thi:**\n- Mẹo giải nhanh: Nhẩm nghiệm hoặc áp dụng công thức giải nhanh.\n- Cảnh báo bẫy: Cẩn trọng điều kiện xác định và đối chiếu nghiệm.\n\n**4. Kết luận:**`);
    } else {
      text = text.replace('**Kết luận:**', '**4. Kết luận:**');
    }
  }

  // 10. Tiêu chuẩn 4: Chuẩn hóa đáp án đơn trị tuyệt đối (Khử nước đôi & Khử từ ngữ thừa)
  text = text.replace(/([-\*]\s*Đáp án:\s*)Điền phân số(?: tối giản)?\s*\$?\\dfrac\{(\d+)\}\{(\d+)\}\$?[^\n]*/gi, '$1$2/$3');
  text = text.replace(/([-\*]\s*Đáp án:\s*)Điền số\s*([−-]?\d+(?:[,\.]\d+)?)[^\n]*/gi, '$1$2');
  text = text.replace(/([-\*]\s*Đáp án:\s*(?:Chọn\s*)?[A-D])\s*\([^)]*hoặc[^)]*\)/gi, '$1.');
  text = text.replace(/([-\*]\s*Đáp án:\s*[−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)\s*\([^)]*hoặc[^)]*\)/gi, '$1');
  text = text.replace(/([-\*]\s*Đáp án:\s*[−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)\s*\([^)]+\)/gi, '$1');

  // Đảm bảo các dòng trống giữa các khối công thức
  text = text.replace(/\n{3,}/g, '\n\n').trim();

  return text;
}

// Trích xuất đáp án đơn trị từ phần kết luận của lời giải
function extractAnswerKey(explanationText, questionType = 'mcq') {
  if (!explanationText) return null;

  // Tìm trong khối Kết luận
  const lines = explanationText.split('\n');
  let ansLine = '';
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i].trim();
    if (l.toLowerCase().includes('đáp án:') || l.toLowerCase().includes('đáp số:')) {
      ansLine = l;
      break;
    }
  }

  if (!ansLine) return null;

  if (questionType === 'mcq' || questionType === 'multiple-choice') {
    const match = ansLine.match(/(?:chọn|đáp án:?\s*)\s*([A-D])\b/i);
    return match ? match[1].toUpperCase() : null;
  } else {
    // Điền số: Lấy số nguyên, số thập phân hoặc phân số tối giản
    const match = ansLine.match(/([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)/);
    return match ? match[1].replace('.', ',') : null;
  }
}

/**
 * Đánh giá tính chuẩn mực của lời giải dựa trên 5 Tiêu chuẩn Cốt lõi & Evaluation Rubric
 */
function validatePedagogicalSolution(explanation, question = {}) {
  const violations = [];
  if (!explanation || typeof explanation !== 'string') {
    return { valid: false, score: 0, violations: ['Lời giải rỗng hoặc không phải chuỗi ký tự.'] };
  }

  const exp = explanation.trim();

  // 1. Kiểm tra 4 khối vĩ mô
  const hasH1 = exp.includes('**1. Phương pháp & Mấu chốt tư duy:**') || exp.includes('**Phương pháp:**');
  const hasH2 = exp.includes('**2. Lời giải chi tiết:**') || exp.includes('**Lời giải chi tiết:**');
  const hasH3 = exp.includes('**3. Thực chiến Casio & Cảnh báo bẫy thi:**') ||
                exp.includes('**3. Kỹ thuật loại trừ') ||
                exp.includes('**3. Dấu hiệu nhận biết nhanh') ||
                exp.includes('**3. Từ khóa then chốt') ||
                exp.includes('Casio:');
  const hasH4 = exp.includes('**4. Kết luận:**') || exp.includes('**Kết luận:**');

  if (!hasH1) violations.push('Thiếu tiêu đề Khối 1 (Phương pháp & Mấu chốt tư duy)');
  if (!hasH2) violations.push('Thiếu tiêu đề Khối 2 (Lời giải chi tiết)');
  if (!hasH3) violations.push('Thiếu tiêu đề Khối 3 (Thực chiến Casio & Cảnh báo bẫy thi)');
  if (!hasH4) violations.push('Thiếu tiêu đề Khối 4 (Kết luận)');

  // 2. Tiêu chuẩn 1: Kiểm tra từ ngữ AI-slop
  const slopPatterns = [
    /bản chất SGK/i,
    /theo định nghĩa\b/i,
    /theo hệ thức lượng bản chất/i,
    /dễ thấy rằng/i,
    /\bđột phá\b/i,
    /\bdelve\b/i,
    /\bleverage\b/i,
    /\btapestry\b/i
  ];
  for (const pat of slopPatterns) {
    if (pat.test(exp)) {
      violations.push(`Phát hiện từ ngữ AI-slop vi phạm: ${pat.source}`);
    }
  }

  // 3. Tiêu chuẩn 3: Kiểm tra câu dẫn bấm máy tách dòng
  if (/[Bb]ấm máy tính (?:tích phân trên|phương trình trên|hệ trên)?\s*ra kết quả/i.test(exp)) {
    violations.push('Phát hiện câu dẫn bấm máy tách dòng thừa thãi');
  }

  // 4. Tiêu chuẩn 4: Kiểm tra đáp án nước đôi
  const lastLines = exp.split('\n').map(l => l.trim()).filter(Boolean);
  const lastLine = lastLines[lastLines.length - 1] || '';
  if (/\([^)]*hoặc[^)]*\)/i.test(lastLine)) {
    violations.push('Phát hiện đáp án nước đôi kiểu "(hoặc ...)" vi phạm tính đơn trị');
  }

  const isMcq = (question.type || '').toLowerCase() === 'mcq' ||
                (question.type || '').toLowerCase() === 'multiple-choice';

  if (isMcq) {
    const mcqMatch = lastLine.match(/(?:chọn|đáp án:?\s*)\s*([A-D])\b/i);
    if (!mcqMatch) {
      violations.push(`Dòng kết luận không chỉ ra chữ cái đáp án trắc nghiệm rõ ràng (tìm thấy: "${lastLine}")`);
    }
  } else if (question.type === 'short_answer' || question.type === 'fill-in') {
    const numMatch = lastLine.match(/([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)/);
    if (!numMatch) {
      violations.push(`Dòng kết luận không chứa giá trị số hoặc phân số đơn trị (tìm thấy: "${lastLine}")`);
    }
  }

  // 5. Tiêu chuẩn 5: KaTeX Web-Safe
  if (/(^|[^a-zA-Z\\])ight[)\]}|.]/.test(exp)) {
    violations.push('Phát hiện dị tật TeX "ight)"');
  }

  const score = Math.max(0, 100 - violations.length * 20);

  // 6. Độ gọn: cảnh báo (không chặn) khi lời giải rườm rà
  const warnings = [];
  const displayBlocks = (exp.match(/\$\$/g) || []).length / 2;
  if (displayBlocks > 5 || exp.length > 1600) {
    warnings.push(`Lời giải rườm rà: ${displayBlocks} khối $$, ${exp.length} ký tự (giới hạn 5 khối, 1600 ký tự)`);
  }

  return {
    valid: violations.length === 0,
    score,
    violations,
    warnings
  };
}

async function solveQuestionWithAI(question, keyPoolManager) {
  if (!keyPoolManager) {
    const { KeyPoolManager } = require('./key_pool_manager');
    keyPoolManager = new KeyPoolManager();
  }
  const userPrompt = buildFewShotUserPrompt(question);

  const rawSolution = await keyPoolManager.callGeminiWithRetry({
    prompt: userPrompt,
    systemInstruction: SYSTEM_PROMPT,
    candidateModels: ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-2.5-flash']
  });

  const explanation = postProcessExplanation(rawSolution);
  const inferredKey = extractAnswerKey(explanation, question.type);

  return {
    explanation,
    inferredKey
  };
}

module.exports = {
  SYSTEM_PROMPT,
  FEW_SHOT_EXEMPLARS,
  buildFewShotUserPrompt,
  postProcessExplanation,
  extractAnswerKey,
  validatePedagogicalSolution,
  solveQuestionWithAI
};
