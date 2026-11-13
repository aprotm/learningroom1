'use strict';

const { scanQuestion } = require('../scanner_exam_linter');

/**
 * pedagogical_solver_engine.js — Bộ máy giải đề tự động chuẩn Sếp Huỳnh
 * Tuân thủ nghiêm ngặt:
 * - API_SOLVER_TRAINING_SPEC.md (5 Tiêu chuẩn Cốt lõi & Chuẩn Grader Thực chiến)
 * - Triệt tiêu 100% AI-slop, bỏ chia 4 khối hành chính cồng kềnh, đi thẳng vào biến đổi toán học
 * - Dòng kết luận đơn trị tuyệt đối: **Đáp án:** [A-D] hoặc **Đáp án:** [Số/Phân số]
 */

const SYSTEM_PROMPT = `Bạn là Hệ thống Giải đề Đánh giá Năng lực ĐHQGHN (HSA Solver Engine).
Nhiệm vụ: Giải các câu hỏi trắc nghiệm và điền khuyết theo phong cách giải đề thực chiến, ngắn gọn, tự nhiên như giáo viên toán dạy luyện thi HSA.

QUY TẮC BẮT BUỘC:
1. VĂN PHONG TỰ NHIÊN, ĐI THẲNG VÀO TOÁN: Dùng từ nối toán thông thường (Ta có, Do đó, Vì, Suy ra). Cấm dùng các cụm từ AI-slop như "theo công thức bản chất SGK", "theo định nghĩa". TUYỆT ĐỐI KHÔNG chia các tiêu đề hành chính 1 2 3 4 hay phân mảnh Bước 1, Bước 2, Bước 3 vụn vặt. Lời giải ngắn gọn từ 5–10 dòng.
2. TUYỆT ĐỐI BÃI BỎ TIÊU ĐỀ KHỐI 3: Không xuất hiện tiêu đề "3. Thực chiến Casio & Cảnh báo bẫy thi" trên 100% các câu hỏi.
3. KỶ LUẬT CASIO:
   - CHỈ DÙNG CASIO KHI THỰC SỰ CÓ CÚ PHÁP TÍNH TOÁN: (ví dụ: Casio: SHIFT SOLVE phương trình ra x = 11,897 hoặc Casio: CALC x = 10^6).
   - Khi tính tích phân hay phép tính đại số: Viết thẳng kết quả vào đuôi đẳng thức (ví dụ: $$S = \\int_{-1}^2 |x^3 - 2x^2 - x + 2|\\mathrm{d}x = \\dfrac{37}{12}$$). Tuyệt đối không gắn mác "Casio:" cho các phép chia hay phép tính số học đơn giản.
   - Nếu bài toán là suy luận hình học, đọc đồ thị, định tính, lý thuyết: TUYỆT ĐỐI KHÔNG XUẤT HIỆN TỪ CASIO NÀO.
   - CẤM MỌI CÂU "CASIO TỰ THÚ" ("dạng bài này không sử dụng Casio...", "không áp dụng Casio trực tiếp...").
4. PHẢN XẠ TRẮC NGHIỆM THỰC CHIẾN (CẤM TỰ LUẬN DÀI DÒNG): Nhận diện nhanh qua dáng đồ thị và nghiệm (ví dụ: hàm bậc ba $a > 0$ thì nghiệm nhỏ của $y'=0$ là điểm cực đại, nghiệm lớn là cực tiểu). Tuyệt đối không tính đạo hàm cấp hai $y''$ hoặc vẽ bảng biến thiên rườm rà khi bài toán đã rõ tính chất.
5. ĐÁP ÁN ĐƠN TRỊ CHO GRADER: Dòng cuối cùng luôn là một dòng độc lập: **Đáp án:** [Giá trị].
   - Trắc nghiệm ghi đúng 1 chữ cái: **Đáp án:** A (không có từ "Chọn", không có dấu gạch đầu dòng, không kẹp trong tiêu đề Kết luận).
   - Điền khuyết ghi đúng 1 phân số tối giản hoặc số nguyên/thập phân: **Đáp án:** 1513 hoặc **Đáp án:** 31/300. Cấm ghi dạng nước đôi kiểu "A (hoặc 1/2)".
6. KATEX: Phân số/căn thức/tích phân đặt trong khối $$...$$ giữa 2 dòng trống, dùng \\dfrac, số thập phân tiếng Việt dùng {,}.
7. ĐỘ DÀI: TỐI ĐA 3-5 KHỐI $$ độc lập. Ngắn gọn, súc tích, không kéo dài lê thê.`;

// Bộ 6 bài mẫu Few-Shot chuẩn mực trích xuất trực tiếp từ API_SOLVER_TRAINING_SPEC.md
const FEW_SHOT_EXEMPLARS = [
  {
    topic: 'Cấp số cộng',
    question: 'Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Biết tổng $n$ số hạng đầu $S_n = 253$. Tìm $n$.',
    type: 'short_answer',
    solution: `Số hạng thứ $n$ của cấp số cộng:
$$u_n = u_1 + (n - 1)d = 3 + 4(n - 1) = 4n - 1$$

Tổng $n$ số hạng đầu:
$$S_n = \\dfrac{n(u_1 + u_n)}{2} = \\dfrac{n(3 + 4n - 1)}{2} = n(2n + 1)$$

Theo đề bài $S_n = 253$, ta có phương trình:
$$n(2n + 1) = 253 \\iff 2n^2 + n - 253 = 0 \\iff n = 11 \\quad (\\text{do } n \\in \\mathbb{N}^*)$$

**Đáp án:** 11`
  },
  {
    topic: 'Hình học không gian – Khoảng cách',
    question: 'Cho hình chóp $S.ABC$ có đáy $ABC$ vuông tại $B$, $AB = 3$, $BC = 4$. Cạnh bên $SA \\perp (ABC)$ và $SA = 4$. Tính khoảng cách từ $A$ đến mặt phẳng $(SBC)$.',
    type: 'short_answer',
    solution: `Ta có $SA \\perp (ABC)$ và $AB \\perp BC \\implies BC \\perp (SAB)$.  
Kẻ $AH \\perp SB$ tại $H \\implies AH \\perp (SBC)$, do đó khoảng cách cần tìm là $d(A, (SBC)) = AH$.

Trong tam giác vuông $SAB$ với đường cao $AH$:
$$\\dfrac{1}{AH^2} = \\dfrac{1}{SA^2} + \\dfrac{1}{AB^2} = \\dfrac{1}{4^2} + \\dfrac{1}{3^2} = \\dfrac{25}{144} \\implies AH = \\dfrac{12}{5} = 2{,}4$$

**Đáp án:** 2,4`
  },
  {
    topic: 'Cực trị & Nghiệm bội đạo hàm',
    question: 'Cho hàm số $y=f(x)$ có đạo hàm $f\'(x)=(x-1)(x^2-2)(x^4-4)$. Hàm số $y=f(x)$ có bao nhiêu điểm cực trị?',
    type: 'short_answer',
    solution: `Ta có:
$$x^4 - 4 = (x^2 - 2)(x^2 + 2)$$

Do đó:
$$f'(x) = (x - 1)(x^2 - 2)^2(x^2 + 2)$$

Vì $x^2 + 2 > 0$ với mọi $x$ và $(x^2 - 2)^2 \\ge 0$ (nghiệm bội chẵn $x = \\pm\\sqrt{2}$ không làm đổi dấu đạo hàm), nên $f'(x)$ chỉ đổi dấu khi đi qua nghiệm đơn $x = 1$.  
Vậy hàm số có đúng $1$ điểm cực trị.

**Đáp án:** 1`
  },
  {
    topic: 'Nguyên hàm liên tiếp',
    question: 'Cho hàm số $y = f(x)$ có đạo hàm là $f\'(x) = 12x^2 + 2, \\forall x \\in \\mathbb{R}$ và $f(1) = 3$. Biết $F(x)$ là nguyên hàm của $f(x)$ thỏa mãn $F(0) = 2$, khi đó $F(1)$ bằng:',
    type: 'mcq',
    solution: `Ta có:
$$f(x) = \\int f'(x)\\mathrm{d}x = \\int (12x^2 + 2)\\mathrm{d}x = 4x^3 + 2x + C_1$$
Do $f(1) = 3 \\implies 4(1)^3 + 2(1) + C_1 = 3 \\implies C_1 = -3$.  
Suy ra $f(x) = 4x^3 + 2x - 3$.

Khi đó:
$$F(x) = \\int (4x^3 + 2x - 3)\\mathrm{d}x = x^4 + x^2 - 3x + C_2$$
Do $F(0) = 2 \\implies C_2 = 2$.  
Suy ra $F(1) = 1^4 + 1^2 - 3(1) + 2 = 1$.

Casio: $F(1) = F(0) + \\int_0^1 (4x^3 + 2x - 3)\\mathrm{d}x = 2 + (-1) = 1$.

**Đáp án:** B`
  },
  {
    topic: 'Ứng dụng tích phân tính diện tích hình phẳng',
    question: 'Gọi $S$ là diện tích hình phẳng giới hạn bởi đồ thị $(C)$ của hàm số $y = x^3 - 3x^2 + 2$ và đường thẳng đi qua hai điểm cực trị của đồ thị $(C)$. Giá trị của $S$ bằng:',
    type: 'mcq',
    solution: `Ta có $y' = 3x^2 - 6x = 0 \\iff x = 0$ hoặc $x = 2$.  
Tọa độ hai điểm cực trị là $A(0; 2)$ và $B(2; -2)$.  
Phương trình đường thẳng qua hai điểm cực trị là $y = -2x + 2$.

Phương trình hoành độ giao điểm:
$$x^3 - 3x^2 + 2 = -2x + 2 \\iff x(x - 1)(x - 2) = 0$$

Diện tích hình phẳng cần tìm:
$$S = \\int_0^2 |(x^3 - 3x^2 + 2) - (-2x + 2)|\\mathrm{d}x = \\int_0^2 |x^3 - 3x^2 + 2x|\\mathrm{d}x = \\dfrac{1}{2}$$

**Đáp án:** A`
  },
  {
    topic: 'Xác suất & Đếm nghiệm nguyên Logarit',
    question: 'Hai số $a,b$ phân biệt được chọn ngẫu nhiên từ tập hợp $\{2; 2^2; 2^3; ...; 2^{25}\}$. Tính xác suất để $\\log_a b$ là một số nguyên?',
    type: 'short_answer',
    solution: `Số phần tử không gian mẫu khi chọn 2 số phân biệt có thứ tự:
$$n(\\Omega) = A_{25}^2 = 600$$

Đặt $a = 2^x, b = 2^y$ với $x, y \\in \\{1; 2; \\dots; 25\\}$ và $x \\neq y$.  
Để $\\log_a b = \\dfrac{y}{x}$ là số nguyên thì $y$ phải là bội của $x$ và $y > x$ (tức $y = kx$ với $k \\ge 2$).

Đếm các cặp $(x, y)$ thỏa mãn $y = kx \\le 25$:
- $x = 1 \\implies 24$ giá trị của $y$
- $x = 2 \\implies 11$ giá trị
- $x = 3 \\implies 7$ giá trị
- $x = 4 \\implies 5$ giá trị
- $x = 5 \\implies 4$ giá trị
- $x = 6 \\implies 3$ giá trị
- $x \\in \\{7; 8\\} \\implies 4$ giá trị
- $x \\in \\{9; 10; 11; 12\\} \\implies 4$ giá trị

Số kết quả thuận lợi:
$$n(A) = 24 + 11 + 7 + 5 + 4 + 3 + 4 + 4 = 62$$

Xác suất cần tìm:
$$P(A) = \\dfrac{62}{600} = \\dfrac{31}{300}$$

**Đáp án:** 31/300`
  }
];

function buildFewShotUserPrompt(question) {
  let prompt = `### BÀI MẪU THAM KHẢO (CHUẨN TINH GỌN THỰC CHIẾN):\n\n`;

  FEW_SHOT_EXEMPLARS.forEach((ex, idx) => {
    prompt += `--- BÀI MẪU ${idx + 1} (${ex.topic}) ---\n`;
    prompt += `Đề bài: ${ex.question}\n`;
    prompt += `Lời giải:\n${ex.solution}\n\n`;
  });

  prompt += `==============================================\n`;
  prompt += `BÂY GIỜ HÃY GIẢI BÀI TOÁN SAU ĐÂY:\n\n`;
  prompt += `Đề bài: ${question.text || ''}\n`;

  if (question.type === 'mcq' && question.options && question.options.length > 0) {
    prompt += `Các phương án lựa chọn:\n`;
    question.options.forEach(opt => {
      prompt += `${opt.id}. ${opt.text}\n`;
    });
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

  // 1b. Khử lặp lại đề bài hoặc tiêu đề Lời giải ở đầu
  text = text.replace(/^(?:(?:Đề bài|Câu hỏi):[^\n]*\n+)?(?:Lời giải:?\s*\n+)?/i, '').trim();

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

  // 9. Bãi bỏ hoàn toàn các tiêu đề khối hành chính (1 2 3 4) và chuẩn hóa lời giải tự nhiên
  text = text.replace(/\*\*[1234]\.\s*[^\n]*\*\*\s*\n?/gi, '');
  text = text.replace(/\*\*(?:Phương pháp|Lời giải chi tiết|Thực chiến[^\n]*|Kết luận):\*\*\s*\n?/gi, '');
  text = text.replace(/^[-\*]\s*Dạng toán:[^\n]*\n+/gmi, '');

  // Bỏ đoạn "Mấu chốt: ..." thừa thãi trước Bước 1 nếu có
  if (/[-*]\s*Bước 1:/i.test(text)) {
    text = text.replace(/^[\s\S]*?(?=[-*]\s*Bước 1:)/i, '');
  }
  text = text.replace(/^[-\*]\s*Mấu chốt(?: tư duy)?:\s*/gmi, '');
  text = text.replace(/^[-\*]\s*Bước\s*\d+\s*:\s*/gmi, '');

  // Lọc bỏ dòng Casio nhảm nhí / tự thú / phép tính cấp 1 và boilerplate rác
  const rawLines = text.split('\n');
  const cleanLines = [];
  for (const rawLine of rawLines) {
    const l = rawLine.trim();
    if (/^Casio:/i.test(l)) {
      const hasRealCasio = /SHIFT SOLVE|CALC/i.test(l) && !/0\.09|\(80|tỉ số|trực tiếp/i.test(l);
      if (!hasRealCasio || /\\?int|tích phân/i.test(l)) {
        continue;
      }
    }
    if (/Nhẩm nghiệm hoặc áp dụng công thức|Cẩn trọng điều kiện xác định|Tránh nhầm lẫn|Đọc kĩ đề bài|không sử dụng Casio|Không áp dụng Casio/i.test(l)) {
      continue;
    }
    cleanLines.push(rawLine);
  }
  text = cleanLines.join('\n');

  // 9b. Chuẩn hóa kí hiệu vectơ và góc theo quy chuẩn HSA: \vec{AB} -> \overrightarrow{AB}, \hat{ABC} -> \widehat{ABC}
  text = text.replace(/\\(?:vec|overline)\{([A-Za-z][A-Za-z0-9']*)\}/g, (m, sym) => {
    return sym.length >= 2 ? `\\overrightarrow{${sym}}` : `\\overrightarrow{${sym}}`;
  });
  text = text.replace(/\\hat\{([A-Za-z]{2,})\}/g, '\\widehat{$1}');

  // 10. Tiêu chuẩn 4: Chuẩn hóa dòng đáp án cuối cùng thành dòng đơn trị sạch sẽ cho Grader: **Đáp án:** <val>
  // Chuyển "- Đáp án: Chọn A." hoặc "**4. Kết luận:**\n- Đáp án: Chọn A" -> "**Đáp án:** A"
  // Chỉ rút gọn thành 1 chữ cái [A-D] khi dòng kết luận thực sự là phương án trắc nghiệm (không cắt cụt dạng "a) 12/125; b) 64/125" hoặc "b và c")
  text = text.replace(/(?:\*\*4\.\s*Kết luận:\*\*\s*\n+)?(?:^|\n)[-*]\s*Đáp án:\s*(?:Chọn\s*)?([A-D])(?:\s*\(đúng\))?\s*\.?\s*$/gim, (_, ch) => `\n\n**Đáp án:** ${ch.toUpperCase()}`);
  text = text.replace(/(?:\*\*4\.\s*Kết luận:\*\*\s*\n+)?(?:^|\n)\*\*Đáp án:\*\*\s*(?:Chọn\s*)?([A-D])(?:\s*\(đúng\))?\s*\.?\s*$/gim, (_, ch) => `\n\n**Đáp án:** ${ch.toUpperCase()}`);
  
  // Chuyển đáp án điền số legacy -> "**Đáp án:** <số>"
  text = text.replace(/(?:\*\*4\.\s*Kết luận:\*\*\s*\n+)?(?:^|\n)[-*]\s*Đáp án:\s*Điền phân số(?: tối giản)?\s*\$?\\dfrac\{(\d+)\}\{(\d+)\}\$?[^\n]*/gi, '\n\n**Đáp án:** $1/$2');
  text = text.replace(/(?:\*\*4\.\s*Kết luận:\*\*\s*\n+)?(?:^|\n)[-*]\s*Đáp án:\s*Điền số\s*([−-]?\d+(?:[,\.]\d+)?)[^\n]*/gi, '\n\n**Đáp án:** $1');
  text = text.replace(/(?:\*\*4\.\s*Kết luận:\*\*\s*\n+)?(?:^|\n)[-*]\s*Đáp án:\s*([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)\s*(?:\([^)]*\))?[^\n]*/gi, '\n\n**Đáp án:** $1');
  text = text.replace(/(?:\*\*4\.\s*Kết luận:\*\*\s*\n+)?(?:^|\n)[-*]\s*Đáp số:\s*(?:Chọn\s*)?([A-D])(?:\s*\(đúng\))?\s*\.?\s*$/gim, (_, ch) => `\n\n**Đáp án:** ${ch.toUpperCase()}`);
  text = text.replace(/(?:\*\*4\.\s*Kết luận:\*\*\s*\n+)?(?:^|\n)[-*]\s*Đáp số:\s*([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)[^\n]*/gi, '\n\n**Đáp án:** $1');

  // Khử đáp án nước đôi
  text = text.replace(/(\*\*Đáp án:\*\*\s*[A-D])\s*\([^)]*hoặc[^)]*\)/gi, '$1');
  text = text.replace(/(\*\*Đáp án:\*\*\s*[−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)\s*\([^)]*hoặc[^)]*\)/gi, '$1');

  // 11. Thu gọn khoảng trắng thừa: các câu văn liền nhau cách nhau 1 dòng (\n), giữ nguyên khối $$...$$ nhiều dòng và tách dòng trống (\n\n) quanh khối $$...$$ và trước dòng **Đáp án:**
  const mathPlaceholders = [];
  let tempText = text.replace(/\$\$[\s\S]*?\$\$/g, (m) => {
    const tok = `__DISPLAY_MATH_${mathPlaceholders.length}__`;
    mathPlaceholders.push(m.trim());
    return `\n${tok}\n`;
  });
  const compactLines = tempText.split('\n').map(l => l.trim()).filter(Boolean).map(ln => {
    if (/^__DISPLAY_MATH_\d+__$/.test(ln)) return `\n${ln}\n`;
    if (/^\*\*Đáp án:\*\*/i.test(ln)) return `\n${ln}`;
    return ln;
  });
  text = compactLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  text = text.replace(/__DISPLAY_MATH_(\d+)__/g, (_m, idx) => mathPlaceholders[Number(idx)]);

  return text;
}

// Trích xuất đáp án đơn trị từ phần kết luận của lời giải
function extractAnswerKey(explanationText, questionType = 'mcq') {
  if (!explanationText) return null;

  const lines = explanationText.split('\n').map(l => l.trim()).filter(Boolean);
  let ansLine = '';
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i];
    if (/(?:đáp\s*[áa]n|đáp\s*số)/i.test(l)) {
      ansLine = l;
      break;
    }
  }

  if (!ansLine) return null;

  const clean = ansLine.replace(/\*/g, '').trim();
  const isMcq = (questionType || '').toLowerCase() === 'mcq' ||
                (questionType || '').toLowerCase() === 'multiple-choice';

  if (isMcq) {
    const match = clean.match(/(?:đáp\s*[áa]n|đáp\s*số|chọn)\s*[:：]?\s*(?:chọn\s*)?([A-D])\b/i);
    if (match) return match[1].toUpperCase();
    const fallback = clean.match(/\b([A-D])\b/i);
    return fallback ? fallback[1].toUpperCase() : null;
  } else {
    const afterColon = clean.replace(/^.*?(?:đáp\s*[áa]n|đáp\s*số)\s*[:：]?\s*/i, '').trim();
    // Nếu có nhiều ý a) ... b) ... thì giữ nguyên chuỗi kết quả đầy đủ để tránh cụt đáp án
    if (/\ba\)\s*[\d−-]/i.test(afterColon) && /\bb\)\s*/i.test(afterColon)) {
      return afterColon;
    }
    // Điền số: Lấy số nguyên, số thập phân hoặc phân số tối giản (chuẩn hóa dấu chấm thành phẩy theo chuẩn HSA)
    const numMatch = afterColon.match(/([−-]?\d+(?:[,\.]\d+)?(?:\/\d+)?)/);
    if (numMatch) {
      return numMatch[1].replace('−', '-').replace('.', ',');
    }
    // Dự phòng cho câu đúng/sai hoặc chọn nhiều mệnh đề (Đúng, Sai, b và c...)
    if (afterColon && !/^(?:n\/a|\?|\.\.\.|[a-d])$/i.test(afterColon)) {
      return afterColon.replace(/\.$/, '').trim();
    }
    return null;
  }
}

// Thẩm định chất lượng lời giải theo Tiêu chuẩn API_SOLVER_TRAINING_SPEC.md
function validatePedagogicalSolution(explanationText, question = { type: 'mcq' }) {
  const violations = [];
  const exp = explanationText || '';

  // 1. Kiểm tra rỗng
  if (!exp.trim()) {
    return { valid: false, score: 0, violations: ['Lời giải trống hoàn toàn'], warnings: [] };
  }

  // 2.5. Kiểm tra lời giải bị cắt cụt (truncated) hoặc quá ngắn
  const bodyWithoutAns = exp.replace(/\n*\*\*Đáp án:\*\*[^\n]*$/i, '').trim();
  if (bodyWithoutAns.length < 40) {
    violations.push(`Lời giải quá ngắn hoặc bị cắt cụt (${bodyWithoutAns.length} ký tự)`);
  }
  if (/(?:suy ra|ta có|do đó|tổng\s*\(|đạo hàm của hàm số:?|khoảng cách từ [^\n.!?:]*)$/i.test(bodyWithoutAns)) {
    violations.push('Lời giải bị đứt gãy giữa chừng trước dòng Đáp án');
  }
  const slopPatterns = [
    /theo công thức bản chất SGK/i,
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
    const mcqMatch = lastLine.match(/(?:chọn|đáp án:?\*?\*?\s*)\s*([A-D])\b/i);
    if (!mcqMatch) {
      violations.push(`Dòng kết luận không chỉ ra chữ cái đáp án trắc nghiệm rõ ràng (tìm thấy: "${lastLine}")`);
    }
  } else if (question.type === 'short_answer' || question.type === 'fill-in') {
    const validKey = extractAnswerKey(lastLine, 'short_answer');
    if (!validKey) {
      violations.push(`Dòng kết luận không chứa đáp án hợp lệ cho câu điền đáp án/tự luận (tìm thấy: "${lastLine}"). Lưu ý KHÔNG ghi chữ cái A/B/C/D.`);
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
  if (displayBlocks > 5 || exp.length > 1400) {
    warnings.push(`Lời giải rườm rà: ${displayBlocks} khối $$, ${exp.length} ký tự (giới hạn 5 khối, 1400 ký tự)`);
  }

  return {
    valid: violations.length === 0,
    score,
    violations,
    warnings
  };
}

/**
 * Tự động vá các lỗi cú pháp cơ học (Gate 1 lẻ dấu $, Gate 4 thiếu aligned) ngay tại chỗ không tốn token AI.
 */
function autoRepairExplanation(explanationText) {
  if (!explanationText || typeof explanationText !== 'string') return explanationText || '';
  let text = explanationText;

  // 1. Vá Gate 4: Khối $$...$$ có \\ nhưng thiếu \begin{...}
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (m, inner) => {
    if (inner.includes('\\\\') && !inner.includes('\\begin{')) {
      return `$$\n\\begin{aligned}\n${inner.trim()}\n\\end{aligned}\n$$`;
    }
    return m;
  });

  // 2. Vá Gate 1: Tách khối $$...$$ để kiểm tra và cân bằng dấu $ lẻ trên từng dòng văn bản
  const displayBlocks = [];
  let work = text.replace(/\$\$[\s\S]*?\$\$/g, (m) => {
    const tok = `__DISPLAY_REPAIR_${displayBlocks.length}__`;
    displayBlocks.push(m);
    return tok;
  });

  const fixedLines = work.split('\n').map(line => {
    const countDollars = (s) => (s.match(/\$/g) || []).length;
    if (countDollars(line) % 2 === 0) return line;

    let repaired = line;
    // Trường hợp phổ biến của AI: "(\text{...}$)" hoặc "(\dfrac{...}$)" bị quên $ mở sau dấu "("
    repaired = repaired.replace(/\(\s*(\\(?:text|dfrac|frac|sqrt|overrightarrow|widehat|lim|sum|int)[^$]*?)\$\)/g, (_, inner) => `($${inner}$)`);
    if (countDollars(repaired) % 2 === 0) return repaired;

    // Trường hợp quên $ mở trước biểu thức LaTeX đứng sau dấu ":" hoặc "=" hoặc khoảng trắng và kết thúc bằng $
    repaired = repaired.replace(/(^|[:\s(])(\\(?:text|dfrac|frac|sqrt|overrightarrow|widehat|Delta|alpha|beta|gamma)[^$\n]{2,})\$(?=[.,;)\s]|$)/g, (_, prefix, inner) => `${prefix}$${inner}$`);
    if (countDollars(repaired) % 2 === 0) return repaired;

    // Trường hợp quên $ đóng ở cuối biểu thức LaTeX mở bằng $
    repaired = repaired.replace(/\$([^$\n]*\\[a-zA-Z]+[^$\n]*?)([.,;)]?\s*)$/g, (_, inner, suffix) => `$${inner}$${suffix}`);
    if (countDollars(repaired) % 2 === 0) return repaired;

    // Nếu vẫn lẻ 1 dấu $ (thường là 1 dấu $ thừa đứng cuối/đầu hoặc trước ký tự đơn), gỡ dấu $ dư cuối cùng để tránh sập toàn bài
    const lastIdx = repaired.lastIndexOf('$');
    if (lastIdx !== -1) {
      repaired = repaired.slice(0, lastIdx) + repaired.slice(lastIdx + 1);
    }
    return repaired;
  });

  work = fixedLines.join('\n');
  text = work.replace(/__DISPLAY_REPAIR_(\d+)__/g, (_m, idx) => displayBlocks[Number(idx)]);
  return text;
}

async function solveQuestionWithAI(question, keyPoolManager) {
  if (!keyPoolManager) {
    const { KeyPoolManager } = require('./key_pool_manager');
    keyPoolManager = new KeyPoolManager();
  }
  const basePrompt = buildFewShotUserPrompt(question);

  let lastExplanation = '';
  let lastKey = null;
  let lastErrors = [];

  for (let solveTry = 1; solveTry <= 3; solveTry++) {
    let currentPrompt = basePrompt;
    if (solveTry > 1 && lastErrors.length > 0) {
      currentPrompt += `\n\n[YÊU CẦU VÁ LỖI BẮT BUỘC - LẦN THỬ ${solveTry}]:\nBản giải trước bị lỗi kiểm định sau, hãy viết lại lời giải hoàn chỉnh đã khắc phục triệt để:\n- ${lastErrors.join('\n- ')}\nLưu ý: Đảm bảo mọi công thức toán đều đóng mở cặp $...$ hoặc $$...$$ cân đối và kết thúc bằng đúng 1 dòng "**Đáp án:** <giá trị duy nhất>".`;
    }

    const rawSolution = await keyPoolManager.callGeminiWithRetry({
      prompt: currentPrompt,
      systemInstruction: SYSTEM_PROMPT,
      candidateModels: ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash']
    });

    let explanation = postProcessExplanation(rawSolution);
    explanation = autoRepairExplanation(explanation);
    const inferredKey = extractAnswerKey(explanation, question.type);
    if (inferredKey && !/\*\*Đáp án:\*\*/i.test(explanation)) {
      explanation = `${explanation.trim()}\n\n**Đáp án:** ${inferredKey}`;
    }

    const val = validatePedagogicalSolution(explanation, question);
    const gateCheck = scanQuestion({
      ...question,
      text: question.text || question.question || '',
      explanation,
      solution: explanation,
      correctAnswerId: inferredKey || question.correctAnswerId || ''
    }, 0);

    lastExplanation = explanation;
    lastKey = inferredKey;
    lastErrors = [...new Set([...val.violations, ...gateCheck.errors])];
    if (inferredKey === null) {
      const hint = (question.type === 'short_answer' || question.type === 'fill-in')
        ? 'Đây là câu điền đáp án/tự luận (KHÔNG có phương án A/B/C/D): dòng cuối "**Đáp án:** <kết quả>" phải ghi rõ số, phân số, tên đối tượng (ví dụ MN, EG) hoặc Đúng/Sai.'
        : 'Thiếu dòng kết luận "**Đáp án:** <giá trị đơn trị>" hợp lệ.';
      lastErrors.push(hint);
    }

    if (inferredKey !== null && val.valid && gateCheck.errors.length === 0 && val.warnings.length === 0) {
      return {
        explanation,
        inferredKey
      };
    }

    // Nếu chỉ có warnings (rườm rà) nhưng sạch hoàn toàn mọi Gate lỗi ở lần cuối, vẫn chấp nhận nếu không lỗi Gate
    if (solveTry === 3 && inferredKey !== null && val.valid && gateCheck.errors.length === 0) {
      return {
        explanation,
        inferredKey
      };
    }

    if (lastErrors.length > 0) {
      console.log(`     [Auto-Patch] Thử vá lại câu [${question.id || '?'}] lần ${solveTry}/3 (${lastErrors[0]})`);
    }
    keyPoolManager.rotateKey();
  }

  return {
    explanation: lastExplanation,
    inferredKey: lastKey
  };
}

module.exports = {
  SYSTEM_PROMPT,
  FEW_SHOT_EXEMPLARS,
  buildFewShotUserPrompt,
  postProcessExplanation,
  autoRepairExplanation,
  extractAnswerKey,
  validatePedagogicalSolution,
  solveQuestionWithAI
};
