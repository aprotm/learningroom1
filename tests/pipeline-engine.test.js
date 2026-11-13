const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const { KeyPoolManager } = require('../scripts/engine/key_pool_manager');
const { 
  generateVariationTableSvg, 
  wrapSvg, 
  makeHaloText, 
  plotMathCurve,
  SVG_PRESETS,
  buildSvgPromptForGemini 
} = require('../scripts/engine/svg_render_engine');
const { 
  postProcessExplanation, 
  autoRepairExplanation,
  extractAnswerKey, 
  buildFewShotUserPrompt,
  SYSTEM_PROMPT 
} = require('../scripts/engine/pedagogical_solver_engine');
const { normalizeQuestionsSchema } = require('../scripts/hsa_pipeline_engine');
const { syncSingleBookQuestion } = require('../scripts/engine/book_pipeline_manager');
const { generateContactSheetHtml } = require('../scripts/engine/contact_sheet_generator');
const { scanQuestion, scanExamFile } = require('../scripts/scanner_exam_linter');

test('HSA Pipeline Engine Integration & Pedagogical Test Suite', async (t) => {

  await t.test('1. KeyPoolManager initializes, rotates and tracks exhausted keys', () => {
    const manager = new KeyPoolManager();
    assert.ok(Array.isArray(manager.keys), 'Keys must be an array');
    
    // Simulate multi-key rotation
    manager.keys = ['DUMMY_KEY_1_0123456789012345', 'DUMMY_KEY_2_0123456789012345', 'DUMMY_KEY_3_0123456789012345'];
    manager.currentIndex = 0;

    assert.strictEqual(manager.getCurrentKey(), 'DUMMY_KEY_1_0123456789012345');
    manager.rotateKey();
    assert.strictEqual(manager.getCurrentKey(), 'DUMMY_KEY_2_0123456789012345');
    manager.rotateKey();
    assert.strictEqual(manager.getCurrentKey(), 'DUMMY_KEY_3_0123456789012345');
    manager.rotateKey();
    assert.strictEqual(manager.getCurrentKey(), 'DUMMY_KEY_1_0123456789012345', 'Must wrap around cycle');

    manager.markExhausted('DUMMY_KEY_1_0123456789012345');
    assert.ok(manager.exhaustedKeys.has('DUMMY_KEY_1_0123456789012345'), 'Must mark key exhausted');
  });

  await t.test('2. svg_render_engine presets and wrapper enforce strict monochrome guidelines', () => {
    // Check all 5 presets
    const expectedPresets = ['FUNCTION_PLOT', 'GEOMETRY_3D', 'VARIATION_TAB', 'STATISTICS', 'PHYSICS_CIRCUIT'];
    expectedPresets.forEach(presetName => {
      const preset = SVG_PRESETS[presetName];
      assert.ok(preset, `Preset ${presetName} must exist`);
      assert.ok(preset.viewBox, `Preset ${presetName} must have viewBox`);
      assert.ok(preset.maxWidth, `Preset ${presetName} must have maxWidth`);
      assert.ok(typeof preset.width === 'number' && typeof preset.height === 'number', 'Dimensions must be numbers');
    });

    const sampleTable = generateVariationTableSvg();
    assert.ok(sampleTable.includes('<svg xmlns="http://www.w3.org/2000/svg"'), 'Must contain valid svg tag');
    assert.ok(sampleTable.includes('viewBox="0 0 560 180"'), 'Must use standard variation table viewBox');
    assert.ok(!sampleTable.includes('height="auto"'), 'Must NOT have forbidden height="auto" attribute');
    assert.ok(sampleTable.includes('style="max-width: 540px; height: auto;'), 'Must use responsive CSS style');
    assert.ok(sampleTable.includes('paint-order="stroke fill"'), 'Must contain halo protection');
    assert.ok(sampleTable.includes('stroke="#ffffff" stroke-width="3px"'), 'Halo stroke must be white 3px');
  });

  await t.test('3. plotMathCurve performs analytical sampling without NaN or Infinity', () => {
    // Test cubic polynomial: y = x^3 - 3x
    const fn = (x) => Math.pow(x, 3) - 3 * x;
    const toSvgCoords = (x, y) => [230 + x * 40, 160 - y * 40];
    const pathData = plotMathCurve(fn, -2.2, 2.2, 100, toSvgCoords);

    assert.ok(pathData.startsWith('M '), 'Path must begin with M');
    assert.ok(pathData.includes(' L '), 'Path must chain with L');
    assert.ok(!pathData.includes('NaN'), 'Path must not contain NaN');
    assert.ok(!pathData.includes('Infinity'), 'Path must not contain Infinity');

    // Test function with vertical asymptote: y = 1 / x
    const fnAsymptote = (x) => (Math.abs(x) < 0.05 ? Infinity : 1 / x);
    const pathAsymptote = plotMathCurve(fnAsymptote, -2, 2, 50, toSvgCoords);
    assert.ok(!pathAsymptote.includes('Infinity'), 'Must filter out non-finite points');
  });

  await t.test('4. makeHaloText formats text elements with halo and typography options', () => {
    const textNode = makeHaloText(100, 200, 'M(1; 2)', {
      fontSize: 16,
      fontStyle: 'italic',
      textAnchor: 'start',
      fontWeight: 'bold'
    });
    assert.ok(textNode.includes('x="100" y="200"'));
    assert.ok(textNode.includes('font-size="16"'));
    assert.ok(textNode.includes('font-style="italic"'));
    assert.ok(textNode.includes('text-anchor="start"'));
    assert.ok(textNode.includes('font-weight="bold"'));
    assert.ok(textNode.includes('paint-order="stroke fill"'));
    assert.ok(textNode.includes('M(1; 2)'));
  });

  await t.test('5. pedagogical_solver_engine normalizes KaTeX and fixes syntax defects', () => {
    const rawExplanation = `\`\`\`markdown
**1. Phương pháp & Mấu chốt tư duy:**
Đặt ẩn phụ $t = \\sqrt{x^2 + 1}$.

**2. Lời giải chi tiết:**
- Bước 1: Khảo sát đạo hàm:
  $$f'(x) = 3x^2 - 6x \\\\ g'(x) = 2x - 2$$
- Bước 2: Tọa độ điểm uốn:
  $$I\\left(-\\dfrac{1}{2}ight)$$
- Bước 3: Lồng đô la sai quy chuẩn:
  $$S = \\int_0^1 $f(x)$ dx = \\dfrac{1}{2}$$

**3. Thực chiến Casio & Cảnh báo bẫy thi:**
- Casio: Bấm máy tính 1 dòng d/dx.
- Cảnh báo bẫy: Nhầm lẫn dấu âm.

**4. Kết luận:**
- Đáp án: Chọn B.
\`\`\``;

    const processed = postProcessExplanation(rawExplanation);
    assert.ok(!processed.startsWith('```'), 'Must strip markdown code block fences');
    assert.ok(!processed.endsWith('```'), 'Must strip closing code fence');
    assert.ok(!/(^|[^a-zA-Z\\])ight[)\]}|.]/.test(processed), 'Must eliminate malformed ight)');
    assert.ok(processed.includes('\\right)'), 'Must convert to \\right)');
    assert.ok(processed.includes('\\begin{aligned}'), 'Must wrap multi-line $$ in \\begin{aligned}');
    assert.ok(!processed.includes('$\\int'), 'Must eliminate nested dollars within $$');

    const mcqKey = extractAnswerKey(processed, 'mcq');
    assert.strictEqual(mcqKey, 'B', 'Must extract single-letter MCQ key');
  });

  await t.test('6. extractAnswerKey accurately parses MCQ letters and Numeric entries', () => {
    // MCQ variants
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: Chọn A.', 'mcq'), 'A');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: B', 'mcq'), 'B');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp số: Chọn C (đúng).', 'mcq'), 'C');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: d', 'mcq'), 'D');

    // Short answer variants
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: 360', 'short_answer'), '360');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: -15', 'short_answer'), '-15');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp số: 12,5', 'short_answer'), '12,5');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: 12.5', 'short_answer'), '12,5', 'Dot must normalize to comma');
    assert.strictEqual(extractAnswerKey('**4. Kết luận:**\n- Đáp án: 3/4', 'short_answer'), '3/4');

    // Missing conclusion
    assert.strictEqual(extractAnswerKey('Chỉ có phần phân tích không có kết luận.', 'mcq'), null);
  });

  await t.test('7. contact_sheet_generator produces valid HTML contact sheet with KaTeX', () => {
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
        explanation: '**1. Phương pháp & Mấu chốt tư duy:**\nGiải phương trình bậc nhất.\n\n**2. Lời giải chi tiết:**\n$$x = -1$$\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nNhẩm trực tiếp.\n\n**4. Kết luận:**\n- Đáp án: Chọn A.'
      },
      {
        id: 'test-q2',
        text: 'Hình chóp có đáy là hình vuông cạnh $a$.',
        type: 'short_answer',
        correctAnswerId: '12',
        figures: [
          {
            key: 'FIG_1',
            type: 'svg',
            caption: 'Hình chóp SABCD',
            svg_code: generateVariationTableSvg()
          }
        ],
        explanation: '**1. Phương pháp & Mấu chốt tư duy:**\nTọa độ hóa Oxyz.\n\n**2. Lời giải chi tiết:**\n$$V = 12$$\n\n**3. Thực chiến Casio:** Không có.\n\n**4. Kết luận:**\n- Đáp án: 12.'
      }
    ];

    const html = generateContactSheetHtml(sampleQuestions, { title: 'Test Comprehensive Sheet' });
    assert.ok(html.includes('Test Comprehensive Sheet'), 'HTML must include title');
    assert.ok(html.includes('katex.min.css'), 'HTML must link KaTeX CSS');
    assert.ok(html.includes('PASS 8 CỔNG'), 'Valid question must pass 8 gates');
    assert.ok(html.includes('viewBox="0 0 560 180"'), 'HTML must render figure SVG');
    assert.ok(html.includes('Điền số ngắn'), 'Must render short answer indicator');
  });

  await t.test('8. scanner_exam_linter rigorously verifies 8 Quality Gates', () => {
    // Gate 1: Delimiters
    const badDelim = { id: 'g1', text: 'Lẻ dấu đô la $x = 1', type: 'short_answer', correctAnswerId: '1' };
    const res1 = scanQuestion(badDelim, 0);
    assert.ok(res1.errors.some(e => e.includes('Gate 1')), 'Must fail Gate 1');

    // Gate 2: KaTeX compilation
    const badKatex = { id: 'g2', text: 'Công thức vỡ $\\frac{1}$', type: 'short_answer', correctAnswerId: '1' };
    const res2 = scanQuestion(badKatex, 0);
    assert.ok(res2.errors.some(e => e.includes('Gate 2')), 'Must fail Gate 2');

    // Gate 3: LaTeX syntax escapes
    const badEscape = { id: 'g3', text: 'Biểu thức $I\\r\\right)$', type: 'short_answer', correctAnswerId: '1' };
    const res3 = scanQuestion(badEscape, 0);
    assert.ok(res3.errors.some(e => e.includes('Gate 3')), 'Must fail Gate 3');

    // Gate 4: Multiline \\ outside begin{aligned}
    const badMultiline = { id: 'g4', text: 'Hệ phương trình:', explanation: '$$x = 1 \\\\ y = 2$$', type: 'short_answer', correctAnswerId: '1' };
    const res4 = scanQuestion(badMultiline, 0);
    assert.ok(res4.errors.some(e => e.includes('Gate 4')), 'Must fail Gate 4');

    // Gate 6: MCQ options invalid or non-matching correctAnswerId
    const badMcq = {
      id: 'g6',
      text: 'Chọn câu đúng:',
      type: 'mcq',
      options: [
        { id: '1', text: 'Option 1' },
        { id: '2', text: 'Option 2' }
      ],
      correctAnswerId: 'Z'
    };
    const res6 = scanQuestion(badMcq, 0);
    assert.ok(res6.errors.some(e => e.includes('Gate 6')), 'Must fail Gate 6 for non-standard IDs and missing options');

    // Gate 7: SVG vector validation (height="auto" forbidden attribute)
    const badSvg = {
      id: 'g7',
      text: 'Xem hình:',
      type: 'short_answer',
      correctAnswerId: '1',
      figures: [{
        key: 'F1',
        svg_code: '<svg viewBox="0 0 100 100" height="auto"><circle cx="50" cy="50" r="10" stroke="red"/></svg>'
      }]
    };
    const res7 = scanQuestion(badSvg, 0);
    assert.ok(res7.errors.some(e => e.includes('Gate 7')), 'Must fail Gate 7 for height="auto" and non-monochrome stroke');
  });

  await t.test('9. autoRepairExplanation, multi-part answer preservation, and normalizeQuestionsSchema', () => {
    // 9a. Gate 1 odd $ auto-repair on unbalanced line (like BEMPK0352)
    const brokenExp = 'Xét xác suất biến cố $(\\text{chọn đúng bi}$ hoặc $\\text{sai}$).\nVà dòng thiếu mở: (\\text{mặt cầu})$ là xong.';
    const repaired = autoRepairExplanation(brokenExp);
    const gateRes1 = scanQuestion({
      id: 'repair1',
      text: 'Câu hỏi kiểm tra',
      type: 'short_answer',
      correctAnswerId: '1',
      explanation: repaired
    }, 0);
    assert.strictEqual(gateRes1.errors.filter(e => e.includes('Gate 1')).length, 0, 'autoRepairExplanation must eliminate odd $ Gate 1 error');

    // 9b. Multi-part conclusion preservation (like BEMPK0342 & BEMPK0391)
    const multiPartRaw = '**1. Phương pháp:**\n- Đếm xác suất.\n**2. Lời giải:**\n- Tính ra kết quả.\n**4. Kết luận:**\n- **Đáp án:** a) 12/125; b) 64/125';
    const processedMulti = postProcessExplanation(multiPartRaw);
    assert.ok(processedMulti.includes('a) 12/125; b) 64/125'), 'Must NOT truncate multi-part short_answer to lowercase "a"');
    assert.strictEqual(extractAnswerKey(processedMulti, 'short_answer'), 'a) 12/125; b) 64/125');

    const textMultiRaw = '**4. Kết luận:**\n- **Đáp án:** b và c';
    assert.ok(postProcessExplanation(textMultiRaw).includes('b và c'), 'Must preserve "b và c"');
    assert.strictEqual(extractAnswerKey(textMultiRaw, 'short_answer'), 'b và c');

    // 9c. normalizeQuestionsSchema preserves \\nearrow and converts empty-options mcq to short_answer
    const qs = [
      {
        id: 'norm1',
        text: 'Hàm số mũi tên $\\nearrow$ và biến đã vỡ $\nearrow$',
        type: 'mcq',
        options: [],
        explanation: '**Đáp án:** a) 12/125; b) 64/125',
        correctAnswerId: 'a'
      }
    ];
    normalizeQuestionsSchema(qs);
    assert.strictEqual(qs[0].type, 'short_answer', 'MCQ with 0 options must normalize to short_answer');
    assert.ok(!qs[0].text.includes('\nearrow'), 'Must not leave corrupted newline + earrow');
    assert.ok(qs[0].text.includes('\\nearrow'), 'Must preserve/restore \\nearrow LaTeX command');
    assert.strictEqual(qs[0].correctAnswerId, 'a) 12/125; b) 64/125', 'Must heal truncated 1-letter answer key');

    // 9d. skipGateCheck preserves Needs_Solution without marking _pipeline_meta.gatePassed = false in Phase 2
    const tmpBook = fs.mkdtempSync(path.join(require('os').tmpdir(), 'hsa-skip-gate-'));
    const subDir = path.join(tmpBook, 'Questions', 'Needs_Solution', 'Toan');
    fs.mkdirSync(subDir, { recursive: true });
    const qObj = {
      id: 'TMP001',
      text: 'Cho hình vẽ bên.',
      type: 'short_answer',
      figures: [{ key: 'FIG_1', type: 'svg', svg_code: '<svg viewBox="0 0 100 100"><line x1="0" y1="0" x2="10" y2="10" stroke="#000"/></svg>' }],
      solution: ''
    };
    fs.writeFileSync(path.join(subDir, 'TMP001.json'), JSON.stringify(qObj, null, 2), 'utf8');
    const syncRes = syncSingleBookQuestion(tmpBook, 'Toan', qObj, { skipGateCheck: true });
    assert.strictEqual(syncRes, true);
    assert.strictEqual(fs.existsSync(path.join(tmpBook, 'Questions', 'Ready', 'Toan', 'TMP001.json')), false);
    const saved = JSON.parse(fs.readFileSync(path.join(subDir, 'TMP001.json'), 'utf8'));
    assert.strictEqual(saved._pipeline_meta, undefined, 'Phase 2 skipGateCheck must not write premature Gate 6 failure');
    fs.rmSync(tmpBook, { recursive: true, force: true });
  });

});
