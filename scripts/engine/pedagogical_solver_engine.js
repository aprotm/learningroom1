/**
 * pedagogical_solver_engine.js — Bộ máy giải đề tự động chuẩn Sếp Huỳnh 4 khối
 * Tuân thủ: API_SOLVER_TRAINING_SPEC.md & hsa-solution-pedagogy.md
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
- Mẹo giải nhanh / Casio: [1 dòng hướng dẫn bấm máy Casio fx-580VNX hoặc công thức tính nhanh 30s]
- Cảnh báo bẫy sai lầm: [Chỉ rõ các bẫy học sinh hay mắc, nhầm lẫn dẫn tới phương án nhiễu]

**4. Kết luận:**
- Đáp án: [Chọn A/B/C/D kèm nội dung, hoặc Con số thuần túy/phân số tối giản đối với câu điền số]

QUY TẮC BẤT BIẾN:
1. VĂN PHONG TỰ NHIÊN (ANTI-AI SLOP): Dùng từ nối toán thông thường (Ta có, Do đó, Vì, Suy ra). CẤM các từ giáo điều rườm rà như "theo công thức bản chất SGK", "theo định nghĩa".
2. KHÔNG TÁCH DÒNG BẤM MÁY THỪA: Viết kết quả tính toán hoặc tích phân nối liền mạch ngay trên biểu thức. Cấm viết thêm câu dẫn "Bấm máy tính tích phân trên: S = 1/2".
3. CẤM TOÀN BỘ ICON & EMOJI: Tuyệt đối không dùng icon cảm xúc trong lời giải.
4. THUẦN VIỆT 100%: Cấm chêm tiếng Anh (Telescoping -> Triệt tiêu sai phân, Normalizing -> Chuẩn hóa số liệu, Trick -> Mẹo).
5. KATEX CHUẨN: Mọi phân số, căn thức, tích phân đặt trong khối $$...$$ giữa 2 dòng trống, dùng \\dfrac. Khối nhiều dòng bọc \\begin{aligned} ... \\end{aligned}.
6. ĐÁP ÁN ĐƠN TRỊ: Dòng cuối cùng phải kết luận rõ đáp án đơn trị, cấm ghi nước đôi.`;

function buildFewShotUserPrompt(question) {
  let prompt = `HÃY GIẢI CÂU HỎI SAU THEO ĐÚNG CẤU TRÚC 4 KHỐI:\n\n`;
  prompt += `Đề bài: ${question.text}\n`;

  if (question.options && question.options.length > 0) {
    prompt += `Các phương án lựa chọn:\n`;
    question.options.forEach(opt => {
      prompt += `${opt.id || opt.label}. ${opt.text}\n`;
    });
  } else {
    prompt += `(Dạng câu hỏi: Điền đáp án ngắn - Thí sinh tự nhập số nguyên hoặc phân số)\n`;
  }

  if (question.figures && question.figures.length > 0) {
    prompt += `\n(Ghi chú: Câu hỏi có hình vẽ đồ thị / hình học đính kèm, hãy giải thích dựa trên dữ kiện hình học)\n`;
  }

  return prompt;
}

// Hậu xử lý lời giải sinh ra từ AI để đảm bảo chuẩn KaTeX Web-Safe
function postProcessExplanation(rawText) {
  if (!rawText) return '';
  let text = rawText.trim();

  // Bỏ bọc ```markdown hoặc ```
  text = text.replace(/^```(?:markdown)?\s*/i, '').replace(/\s*```$/i, '').trim();

  // Sửa lỗi TeX escape lỡ phát sinh
  text = text.replace(/(?:\\r|\r)\\?right/g, '\\right');
  text = text.replace(/(?<!r)ight([)\]}|.])/g, '\\right$1');

  // Khử lồng $ trong $$
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_m, inner) => '$$' + inner.replace(/(?<!\\)\$/g, '') + '$$');

  // Đảm bảo khối $$ có \\ thì được bọc \begin{aligned}
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (m, inner) => {
    if (inner.includes('\\\\') && !inner.includes('\\begin{')) {
      return `$$\\begin{aligned}\n${inner.trim()}\n\\end{aligned}$$`;
    }
    return m;
  });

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

async function solveQuestionWithAI(question, keyPoolManager) {
  const userPrompt = buildFewShotUserPrompt(question);

  const rawSolution = await keyPoolManager.callGeminiWithRetry({
    prompt: userPrompt,
    systemInstruction: SYSTEM_PROMPT,
    candidateModels: ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-2.5-pro']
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
  buildFewShotUserPrompt,
  postProcessExplanation,
  extractAnswerKey,
  solveQuestionWithAI
};
