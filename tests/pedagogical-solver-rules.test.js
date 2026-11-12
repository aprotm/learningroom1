'use strict';

const test = require('node:test');
const assert = require('node:assert');

const {
  SYSTEM_PROMPT,
  FEW_SHOT_EXEMPLARS,
  buildFewShotUserPrompt,
  postProcessExplanation,
  extractAnswerKey,
  validatePedagogicalSolution
} = require('../scripts/engine/pedagogical_solver_engine');

test('Pedagogical Solver Engine: 5 Core Standards & Auto-Healing Suite', async (t) => {

  await t.test('Standard 1: Anti-AI Slop sanitization and detection', () => {
    const slopExplanation = `**1. Phương pháp & Mấu chốt tư duy:**
Theo công thức bản chất SGK, ta khảo sát hàm số.
Dễ thấy rằng theo định nghĩa cực trị, hàm số có điểm uốn.

**2. Lời giải chi tiết:**
- Bước 1: Theo hệ thức lượng bản chất, ta có:
  $$h = \\dfrac{a \\cdot b}{\\sqrt{a^2 + b^2}}$$
- Bước 2: Đây là một bước đột phá trong biến đổi.

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm máy tính 1 dòng.
- Cảnh báo bẫy: Nhầm dấu.

**4. Kết luận:**
- Đáp án: Chọn A.`;

    // Validation must catch slop
    const report = validatePedagogicalSolution(slopExplanation, { type: 'mcq' });
    assert.strictEqual(report.valid, false, 'Must flag AI slop');
    assert.ok(report.violations.some(v => v.includes('AI-slop') || v.includes('bản chất SGK')), 'Must identify AI slop violations');

    // Post-processing must heal / strip slop
    const healed = postProcessExplanation(slopExplanation);
    assert.ok(!healed.includes('Theo công thức bản chất SGK'), 'Must remove "bản chất SGK"');
    assert.ok(!healed.includes('theo định nghĩa'), 'Must remove "theo định nghĩa"');
    assert.ok(!healed.includes('theo hệ thức lượng bản chất'), 'Must remove "hệ thức lượng bản chất"');
    assert.ok(!healed.includes('đột phá'), 'Must remove "đột phá"');
  });

  await t.test('Standard 2 & 3: Calculator continuity & elimination of redundant newline callouts', () => {
    const redundantCallout = `**1. Phương pháp & Mấu chốt tư duy:**
Tính tích phân diện tích hình phẳng.

**2. Lời giải chi tiết:**
- Bước 1: Ta có biểu thức diện tích:
  $$S = \\int_0^2 |x^3 - 3x^2 + 2x| \\mathrm{d}x$$
Bấm máy tính tích phân trên ra kết quả:
  $$S = \\dfrac{1}{2}$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm máy tính tích phân trên máy tính cầm tay Casio fx-580VNX ra S = 1/2.
- Cảnh báo bẫy: Quên dấu trị tuyệt đối.

**4. Kết luận:**
- Đáp án: Chọn B.`;

    const healed = postProcessExplanation(redundantCallout);
    assert.ok(!healed.includes('Bấm máy tính tích phân trên ra kết quả:'), 'Must eliminate redundant newline calculator sentence');
  });

  await t.test('Standard 4: Deterministic single answer & rejection of ambiguous double answers', () => {
    const ambiguousMcq = `**4. Kết luận:**\n- Đáp án: A (hoặc 1/2)`;
    const repMcq = validatePedagogicalSolution(ambiguousMcq, { type: 'mcq' });
    assert.strictEqual(repMcq.valid, false, 'Must reject ambiguous double MCQ answer');

    const ambiguousNum = `**4. Kết luận:**\n- Đáp án: 31/300 (hoặc 0,103)`;
    const repNum = validatePedagogicalSolution(ambiguousNum, { type: 'short_answer' });
    assert.strictEqual(repNum.valid, false, 'Must reject ambiguous double numeric answer');

    // Clean single values must be accepted
    const cleanMcq = `**1. Phương pháp & Mấu chốt tư duy:**\nNhận diện.\n\n**2. Lời giải chi tiết:**\n$$x = 1$$\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nCasio: 1 dòng.\n\n**4. Kết luận:**\n- Đáp án: Chọn B.`;
    const cleanRep = validatePedagogicalSolution(cleanMcq, { type: 'mcq' });
    assert.strictEqual(cleanRep.valid, true, 'Clean deterministic MCQ must pass');
    assert.strictEqual(extractAnswerKey(cleanMcq, 'mcq'), 'B');
  });

  await t.test('Standard 5: KaTeX Web-Safe (dfrac conversion and Vietnamese decimal commas)', () => {
    const rawKaTeX = `**1. Phương pháp & Mấu chốt tư duy:**
Khảo sát số học.

**2. Lời giải chi tiết:**
- Bước 1: Phân số trong khối riêng chưa dùng dfrac:
  $$\\frac{1}{2} + \\frac{3}{4} = \\frac{5}{4}$$
- Bước 2: Số thập phân tiếng Việt chưa bọc ngoặc nhọn:
  Khoảng cách là $h = 2,4\\text{ m}$ và thể tích là $V = 11,897\\text{ cm}^3$.

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: $F(1) = 2 + (-1) = 1$.

**4. Kết luận:**
- Đáp án: 2,4`;

    const healed = postProcessExplanation(rawKaTeX);
    assert.ok(!healed.includes('\\frac{1}{2}'), 'Must convert display \\frac to \\dfrac');
    assert.ok(healed.includes('\\dfrac{1}{2}'), 'Must have \\dfrac{1}{2}');
    assert.ok(healed.includes('2{,}4'), 'Must wrap decimal comma in {,}');
    assert.ok(healed.includes('11{,}897'), 'Must wrap decimal comma in {,}');
  });

  await t.test('Macro-Structure: Strips administrative headings and normalizes clean answer', () => {
    const legacy3Block = `**Phương pháp:**
Biện luận nghiệm.

**Lời giải chi tiết:**
- Bước 1: Đặt ẩn phụ.
  $$t = x^2$$

**Kết luận:**
- Đáp án: Chọn C.`;

    const healed = postProcessExplanation(legacy3Block);
    assert.ok(!healed.includes('**1. Phương pháp'), 'Must remove block 1 heading');
    assert.ok(!healed.includes('**2. Lời giải'), 'Must remove block 2 heading');
    assert.ok(!healed.includes('**3. Thực chiến'), 'Must not contain block 3 heading');
    assert.ok(!healed.includes('**4. Kết luận'), 'Must not contain block 4 heading');
    assert.ok(healed.includes('**Đáp án:** C'), 'Must normalize answer to clean **Đáp án:** C');
  });

  await t.test('Few-shot integration: Prompt builder includes master exemplars from spec', () => {
    const sampleQ = {
      text: 'Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và $d = 4$. Tìm $u_{10}$.',
      type: 'short_answer'
    };
    const prompt = buildFewShotUserPrompt(sampleQ);
    assert.ok(prompt.includes('BÀI MẪU THAM KHẢO'), 'Prompt must include few-shot exemplars section');
    assert.ok(prompt.includes('Cấp số cộng'), 'Prompt must include cấp số cộng exemplar');
    assert.ok(prompt.includes('Nguyên hàm liên tiếp'), 'Prompt must include nguyên hàm exemplar');
    assert.ok(prompt.includes('Đề bài: Cho cấp số cộng $(u_n)$'), 'Prompt must include target question');
  });

});
