const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const { KeyPoolManager } = require('../scripts/engine/key_pool_manager');
const { generateVariationTableSvg, wrapSvg, makeHaloText, SVG_PRESETS } = require('../scripts/engine/svg_render_engine');
const { postProcessExplanation, extractAnswerKey } = require('../scripts/engine/pedagogical_solver_engine');
const { generateContactSheetHtml } = require('../scripts/engine/contact_sheet_generator');
const { scanQuestion } = require('../scripts/scanner_exam_linter');

test('HSA Pipeline Engine Integration Suite', async (t) => {

  await t.test('1. KeyPoolManager initializes and supports key rotation', () => {
    const manager = new KeyPoolManager();
    assert.ok(Array.isArray(manager.keys), 'Keys must be an array');
    const initialIndex = manager.currentIndex;
    manager.rotateKey();
    if (manager.keys.length > 1) {
      assert.notStrictEqual(manager.currentIndex, initialIndex, 'Must advance index on rotation');
    }
  });

  await t.test('2. svg_render_engine generates valid monochrome SVG without height="auto"', () => {
    const sampleTable = generateVariationTableSvg();
    assert.ok(sampleTable.includes('<svg xmlns="http://www.w3.org/2000/svg"'), 'Must contain valid svg tag');
    assert.ok(sampleTable.includes('viewBox="0 0 560 180"'), 'Must use standard variation table viewBox');
    assert.ok(!sampleTable.includes('height="auto"'), 'Must NOT have forbidden height="auto" attribute');
    assert.ok(sampleTable.includes('style="max-width: 540px; height: auto;'), 'Must use responsive CSS style');
    assert.ok(sampleTable.includes('paint-order="stroke fill"'), 'Must contain halo protection');
  });

  await t.test('3. pedagogical_solver_engine normalizes KaTeX and extracts deterministic answers', () => {
    const rawExplanation = `**1. Phương pháp:**
Đặt ẩn phụ.

**2. Lời giải chi tiết:**
- Bước 1:
  $$f(x) = 0 \\\\ g(x) = 1$$
- Bước 2: Ta có:
  $$I\\left(-\\dfrac{1}{2}ight)$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm máy tính 1 dòng.

**4. Kết luận:**
- Đáp án: Chọn B.`;

    const processed = postProcessExplanation(rawExplanation);
    assert.ok(!/(^|[^a-zA-Z\\])ight[)\]}|.]/.test(processed), 'Must eliminate malformed ight)');
    assert.ok(processed.includes('\\right)'), 'Must convert to \\right)');
    assert.ok(processed.includes('\\begin{aligned}'), 'Must wrap multi-line $$ in \\begin{aligned}');

    const mcqKey = extractAnswerKey(processed, 'mcq');
    assert.strictEqual(mcqKey, 'B', 'Must extract single-letter MCQ key');

    const fillInExplanation = `**4. Kết luận:**\n- Đáp số: 360.`;
    const numKey = extractAnswerKey(fillInExplanation, 'short_answer');
    assert.strictEqual(numKey, '360', 'Must extract numeric key');
  });

  await t.test('4. contact_sheet_generator produces valid HTML contact sheet with KaTeX', () => {
    const sampleQuestions = [
      {
        id: 'test-q1',
        text: 'Tìm nghiệm của $x + 1 = 0$',
        type: 'mcq',
        options: [
          { id: 'A', text: '$-1$' },
          { id: 'B', text: '$1$' },
          { id: 'C', text: '$0$' },
          { id: 'D', text: '$2$' }
        ],
        correctAnswerId: 'A',
        explanation: '**1. Phương pháp:** Giải phương trình bậc nhất.\n\n**2. Lời giải chi tiết:**\n$$x = -1$$\n\n**3. Thực chiến Casio:** Nhẩm trực tiếp.\n\n**4. Kết luận:**\n- Đáp án: Chọn A.'
      }
    ];

    const html = generateContactSheetHtml(sampleQuestions, { title: 'Test Sheet' });
    assert.ok(html.includes('Test Sheet'), 'HTML must include title');
    assert.ok(html.includes('katex.min.css'), 'HTML must link KaTeX CSS');
    assert.ok(html.includes('PASS 8 CỔNG'), 'Valid question must pass 8 gates');
  });

  await t.test('5. scanner_exam_linter passes valid question and flags violations', () => {
    const validQ = {
      id: 'valid-q',
      text: 'Cho hàm số $y = f(x)$.',
      type: 'mcq',
      options: [
        { id: 'A', text: '$1$' },
        { id: 'B', text: '$2$' },
        { id: 'C', text: '$3$' },
        { id: 'D', text: '$4$' }
      ],
      correctAnswerId: 'A',
      explanation: '$$x = 1$$'
    };

    const validRes = scanQuestion(validQ, 0);
    assert.strictEqual(validRes.errors.length, 0, 'Valid question must have 0 errors');

    const invalidQ = {
      id: 'invalid-q',
      text: 'Lỗi lẻ dấu đô la $x = 1',
      type: 'mcq',
      options: [{ id: 'A', text: '1' }],
      correctAnswerId: 'Z'
    };

    const invalidRes = scanQuestion(invalidQ, 1);
    assert.ok(invalidRes.errors.length >= 2, 'Invalid question must be flagged by gates');
  });

});
