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
const os = require('os');
const { spawnSync } = require('child_process');
const {
  parseCliArgs,
  computeTextHash,
  validateAndApplyCachedSolution,
  tryApplyCachedFigure,
  processExamFile,
  processBookSubject,
  normalizeQuestionsSchema
} = require('../scripts/hsa_pipeline_engine');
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

  await t.test('10. Cache preservation across Pha 2 & Pha 3 and textHash collision guard', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-cache-test-'));
    const cacheFile = path.join(tmpDir, 'cache.json');
    const examFile = path.join(tmpDir, 'exam.json');
    const previewFile = path.join(tmpDir, 'preview.html');

    const validSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><line x1="0" y1="0" x2="50" y2="50" stroke="#000000"/></svg>';
    const validSolution = '**1. Phương pháp & Mấu chốt tư duy:**\nGiải phương trình bậc nhất cơ bản.\n\n**2. Lời giải chi tiết:**\n$$x = 2$$\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nThử trực tiếp đáp án.\n\n**4. Kết luận:**\n- Đáp án: Chọn A.';

    fs.writeFileSync(examFile, JSON.stringify([{
      id: 'SHARED_Q1',
      text: 'Cho hình vẽ bên, tìm nghiệm phương trình $x - 2 = 0$.',
      type: 'mcq',
      options: [
        { id: 'A', text: '$2$' },
        { id: 'B', text: '$3$' },
        { id: 'C', text: '$4$' },
        { id: 'D', text: '$5$' }
      ],
      correctAnswerId: 'A'
    }], null, 2), 'utf8');

    const mockKeyPool = {
      keys: ['MOCK_KEY_01234567890123456789'],
      exhaustedKeys: new Set(),
      hasKeys: () => true,
      callGeminiWithRetry: async ({ prompt }) => {
        if (prompt.includes('<svg>')) return validSvg;
        return validSolution;
      }
    };

    const ok = await processExamFile(examFile, {
      mode: 'all',
      dryRun: false,
      preview: true,
      previewOut: previewFile,
      cacheFile
    }, mockKeyPool);
    assert.strictEqual(ok, true, 'Mocked Pha 2 + Pha 3 run must pass');

    const savedCache = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    assert.ok(savedCache.SHARED_Q1, 'Cache must contain SHARED_Q1');
    assert.ok(Array.isArray(savedCache.SHARED_Q1.figures) && savedCache.SHARED_Q1.figures.length === 1, 'Pha 3 must preserve figures saved in Pha 2');
    assert.ok(savedCache.SHARED_Q1.explanation, 'Cache must contain explanation');
    assert.strictEqual(savedCache.SHARED_Q1.textHash, computeTextHash('Cho hình vẽ bên, tìm nghiệm phương trình $x - 2 = 0$.'));

    // textHash collision guard: different text with same ID must miss both figure & solution caches
    const otherQ = { id: 'SHARED_Q1', text: 'Nội dung hoàn toàn khác với câu trước.', type: 'short_answer' };
    const figRes = tryApplyCachedFigure(otherQ, savedCache, 'SHARED_Q1');
    assert.strictEqual(figRes.hit, false, 'Figure cache must reject mismatched textHash');
    const solRes = validateAndApplyCachedSolution(otherQ, savedCache, 'SHARED_Q1');
    assert.strictEqual(solRes.ok, false, 'Solution cache must reject mismatched textHash');
    assert.ok(savedCache.SHARED_Q1.explanation, 'Mismatched textHash must not wipe original cached explanation');

    // validateAndApplyCachedSolution invalidation clears only explanation/inferredKey/textHash and preserves figures
    const brokenCache = {
      Q_INV: {
        figures: [{ key: 'FIG_1', type: 'svg', svg_code: validSvg }],
        figuresHash: computeTextHash('Đề bài câu Q_INV'),
        textHash: computeTextHash('Đề bài câu Q_INV'),
        explanation: 'Lỗi lẻ dấu $x = 1',
        inferredKey: 'A'
      }
    };
    const invRes = validateAndApplyCachedSolution({ id: 'Q_INV', text: 'Đề bài câu Q_INV', type: 'mcq' }, brokenCache, 'Q_INV');
    assert.strictEqual(invRes.ok, false);
    assert.strictEqual(brokenCache.Q_INV.explanation, undefined);
    assert.strictEqual(brokenCache.Q_INV.inferredKey, undefined);
    assert.strictEqual(brokenCache.Q_INV.textHash, undefined);
    assert.ok(Array.isArray(brokenCache.Q_INV.figures) && brokenCache.Q_INV.figures.length === 1, 'Figures must be preserved on solution invalidation');

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  await t.test('11. Strict --dry-run zero-mutation & unsolved 0-key failure', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-dryrun-test-'));
    const cacheFile = path.join(tmpDir, 'cache.json');
    const examFile = path.join(tmpDir, 'exam_dry.json');
    const previewFile = path.join(tmpDir, 'preview_dry.html');

    const initialExam = JSON.stringify([{
      id: 'DRY_Q1',
      text: 'Tìm giá trị $x$ thỏa mãn $x + 5 = 10$.',
      type: 'short_answer',
      correctAnswerId: '5'
    }], null, 2);
    fs.writeFileSync(examFile, initialExam, 'utf8');

    const validSolution = '**1. Phương pháp & Mấu chốt tư duy:**\nChuyển vế giải phương trình.\n\n**2. Lời giải chi tiết:**\n$$x = 10 - 5 = 5$$\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nThử lại $5 + 5 = 10$.\n\n**4. Kết luận:**\n- Đáp án: 5';
    const mockKeyPool = {
      keys: ['MOCK_KEY_01234567890123456789'],
      exhaustedKeys: new Set(),
      hasKeys: () => true,
      callGeminiWithRetry: async () => validSolution
    };

    const dryOk = await processExamFile(examFile, {
      mode: 'solve',
      dryRun: true,
      preview: true,
      previewOut: previewFile,
      cacheFile
    }, mockKeyPool);
    assert.strictEqual(dryOk, true, 'Dry-run must evaluate in-memory solved questions');
    assert.strictEqual(fs.readFileSync(examFile, 'utf8'), initialExam, 'Dry-run must not mutate source file');
    assert.strictEqual(fs.existsSync(`${examFile}.bak`), false, 'Dry-run must not create .bak');
    assert.strictEqual(fs.existsSync(cacheFile), false, 'Dry-run must not write cache file');
    assert.ok(fs.existsSync(previewFile) && fs.readFileSync(previewFile, 'utf8').includes('Chuyển vế giải phương trình'), 'Dry-run preview must reflect live in-memory solution');

    // Book dry-run zero-mutation + 0-key unsolved returns false
    const bookDir = path.join(tmpDir, 'BOOK_DRY');
    const needsDir = path.join(bookDir, 'Questions', 'Needs_Solution', 'Toan');
    const readyDir = path.join(bookDir, 'Questions', 'Ready', 'Toan');
    fs.mkdirSync(needsDir, { recursive: true });
    const qBookPath = path.join(needsDir, 'BD_01.json');
    const qBookOrig = JSON.stringify({ id: 'BD_01', text: 'Câu hỏi sách cần giải.', type: 'short_answer', correctAnswerId: '7' });
    fs.writeFileSync(qBookPath, qBookOrig, 'utf8');

    const dryBookOk = await processBookSubject(bookDir, 'Toan', {
      mode: 'solve',
      dryRun: true,
      preview: false,
      cacheFile
    }, mockKeyPool);
    assert.strictEqual(dryBookOk, true);
    assert.strictEqual(fs.readFileSync(qBookPath, 'utf8'), qBookOrig, 'Book dry-run must not mutate Needs_Solution');
    assert.strictEqual(fs.existsSync(readyDir), false, 'Book dry-run must not create Ready outputs');
    assert.strictEqual(fs.existsSync(cacheFile), false, 'Book dry-run must not write cache file');

    // 0 API keys + unsolved question in --mode solve must return false
    const emptyKeyPool = { keys: [], exhaustedKeys: new Set(), hasKeys: () => false };
    const noKeyExamOk = await processExamFile(examFile, {
      mode: 'solve',
      dryRun: true,
      preview: false,
      cacheFile
    }, emptyKeyPool);
    assert.strictEqual(noKeyExamOk, false, 'processExamFile --mode solve with 0 keys & unsolved questions must return false');

    const noKeyBookOk = await processBookSubject(bookDir, 'Toan', {
      mode: 'solve',
      dryRun: true,
      preview: false,
      cacheFile
    }, emptyKeyPool);
    assert.strictEqual(noKeyBookOk, false, 'processBookSubject --mode solve with 0 keys & unsolved questions must return false');

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  await t.test('12. sections exam parsing & preservation in scanExamFile and processExamFile', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-sections-test-'));
    const sectionedFile = path.join(tmpDir, 'sectioned_exam.json');
    const cacheFile = path.join(tmpDir, 'cache.json');

    const examData = {
      id: 'sec-exam-01',
      title: 'Đề thi cấu trúc sections',
      sections: [
        {
          id: 'sec-1',
          title: 'Phần 1',
          questions: [
            {
              id: 'SEC_Q1',
              text: 'Tính $1 + 1$ với vectơ $\\vec{AB}$.',
              type: 'mcq',
              options: [
                { id: 'A', text: '1' },
                { id: 'B', text: '2' },
                { id: 'C', text: '3' },
                { id: 'D', text: '4' }
              ],
              correctAnswerId: 'B',
              explanation: '**1. Phương pháp & Mấu chốt tư duy:**\nCộng trực tiếp.\n\n**2. Lời giải chi tiết:**\n$$1 + 1 = 2$$\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nNhẩm.\n\n**4. Kết luận:**\n- Đáp án: Chọn B.'
            }
          ]
        }
      ]
    };
    fs.writeFileSync(sectionedFile, JSON.stringify(examData, null, 2), 'utf8');

    assert.strictEqual(scanExamFile(sectionedFile), true, 'scanExamFile must parse sections[].questions cleanly');

    const ok = await processExamFile(sectionedFile, {
      mode: 'all',
      dryRun: false,
      preview: false,
      cacheFile
    }, { keys: [], exhaustedKeys: new Set(), hasKeys: () => false });
    assert.strictEqual(ok, true, 'processExamFile must succeed on sectioned exam');

    const updated = JSON.parse(fs.readFileSync(sectionedFile, 'utf8'));
    assert.ok(Array.isArray(updated.sections), 'Writing back must preserve sections structure');
    assert.strictEqual(updated.questions, undefined, 'Must not flatten sections into top-level questions');
    assert.ok(updated.sections[0].questions[0].text.includes('\\overrightarrow{AB}'), 'Phase 0 normalization edits must persist inside sections');

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  await t.test('13. CLI argument validation (parseCliArgs & subprocess exit codes)', () => {
    const okArgs = parseCliArgs(['--file', 'a.json', '--mode', 'scan', '--preview', '--limit', '5']);
    assert.strictEqual(okArgs.errors.length, 0);
    assert.strictEqual(okArgs.file, 'a.json');
    assert.strictEqual(okArgs.mode, 'scan');
    assert.strictEqual(okArgs.explicitPreview, true);
    assert.strictEqual(okArgs.limit, 5);

    assert.ok(parseCliArgs(['--file']).errors.length > 0, 'Missing --file value must error');
    assert.ok(parseCliArgs(['--book']).errors.length > 0, 'Missing --book value must error');
    assert.ok(parseCliArgs(['--subject']).errors.length > 0, 'Missing --subject value must error');
    assert.ok(parseCliArgs(['--mode', 'invalid']).errors.length > 0, 'Invalid --mode must error');
    assert.ok(parseCliArgs(['--limit', 'abc']).errors.length > 0, 'NaN --limit must error');
    assert.ok(parseCliArgs(['--limit', '-5']).errors.length > 0, 'Negative --limit must error');
    assert.ok(parseCliArgs(['--unknown-flag']).errors.length > 0, 'Unknown flag must error');

    const engineScript = path.resolve(__dirname, '../scripts/hsa_pipeline_engine.js');
    const helpRun = spawnSync(process.execPath, [engineScript, '--help'], { encoding: 'utf8' });
    assert.strictEqual(helpRun.status, 0, '--help must exit 0');
    assert.ok(helpRun.stdout.includes('--books-status'));

    const statusRun = spawnSync(process.execPath, [engineScript, '--books-status'], { encoding: 'utf8' });
    assert.strictEqual(statusRun.status, 0, '--books-status must exit 0');

    const badLimitRun = spawnSync(process.execPath, [engineScript, '--limit', 'abc'], { encoding: 'utf8' });
    assert.strictEqual(badLimitRun.status, 1, 'Invalid --limit must exit 1');

    const badModeRun = spawnSync(process.execPath, [engineScript, '--mode', 'bogus'], { encoding: 'utf8' });
    assert.strictEqual(badModeRun.status, 1, 'Invalid --mode must exit 1');

    const missingFileValRun = spawnSync(process.execPath, [engineScript, '--file'], { encoding: 'utf8' });
    assert.strictEqual(missingFileValRun.status, 1, 'Missing --file value must exit 1');
  });

  await t.test('14. --mode scan with explicit --preview generates preview without mutating source', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-scan-prev-'));
    const examFile = path.join(tmpDir, 'scan_exam.json');
    const previewFile = path.join(tmpDir, 'scan_preview.html');
    const payload = JSON.stringify([{
      id: 'SP_Q1',
      text: 'Tính $2 + 2$.',
      type: 'short_answer',
      correctAnswerId: '4'
    }], null, 2);
    fs.writeFileSync(examFile, payload, 'utf8');

    const ok = await processExamFile(examFile, {
      mode: 'scan',
      dryRun: false,
      preview: true,
      explicitPreview: true,
      previewOut: previewFile
    }, { keys: [], exhaustedKeys: new Set(), hasKeys: () => false });
    assert.strictEqual(ok, true);
    assert.strictEqual(fs.readFileSync(examFile, 'utf8'), payload, '--mode scan must not modify exam file');
    assert.ok(fs.existsSync(previewFile), '--mode scan with explicitPreview must write preview HTML');
    const html = fs.readFileSync(previewFile, 'utf8');
    assert.ok(html.includes('SP_Q1'));

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

});
