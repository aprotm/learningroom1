'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { scanQuestion } = require('../scripts/scanner_exam_linter');
const { evaluateQuestion } = require('../scripts/engine/hsa_qa_tester_engine');
const { generateContactSheetHtml, stripFigureTokens } = require('../scripts/engine/contact_sheet_generator');
const { plotMathCurve } = require('../scripts/engine/svg_render_engine');

const okSvg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><path d="${d}" fill="none" stroke="#000000"/></svg>`;
const baseQ = (extra) => ({
  id: 't1', text: 'Äá» $x$', type: 'mcq',
  options: ['A', 'B', 'C', 'D'].map(id => ({ id, text: `$${id}$` })),
  correctAnswerId: 'A', explanation: '', ...extra,
});

test('Gate 7 (linter) bÃ¡o lá»—i path há»ng "L L L"', () => {
  const q = baseQ({ figures: [{ svg_code: okSvg('M 1,2 L L L L Z') }] });
  const r = scanQuestion(q, 0);
  assert.ok(r.errors.some(e => /Gate 7/.test(e) && /path/i.test(e)), JSON.stringify(r.errors));
});

test('Gate 7 (linter) cáº£nh bÃ¡o tá»a Ä‘á»™ vÆ°á»£t viewBox', () => {
  const q = baseQ({ figures: [{ svg_code: okSvg('M 1,2 L 50,150 L 60,-20') }] });
  const r = scanQuestion(q, 0);
  assert.strictEqual(r.errors.length, 0, JSON.stringify(r.errors));
  assert.ok(r.warnings.some(w => /viewBox/i.test(w)), JSON.stringify(r.warnings));
});

test('Gate 6 (linter) suy ra type khi thiáº¿u: MCQ thiáº¿u phÆ°Æ¡ng Ã¡n pháº£i lá»—i', () => {
  const q = baseQ({ type: undefined, options: [{ id: 'A', text: '$1$' }, { id: 'B', text: '$2$' }] });
  const r = scanQuestion(q, 0);
  assert.ok(r.errors.some(e => /Gate 6/.test(e)), JSON.stringify(r.errors));
});

test('Gate 7 (QA engine) báº¯t path há»ng', () => {
  const q = baseQ({ figures: [{ svg_code: okSvg('M 1,2 L L L L Z') }] });
  const rep = evaluateQuestion(q, 0);
  const g7 = rep.assertions.find(a => a.gate === 'GATE_7');
  assert.strictEqual(g7.passed, false);
});

test('stripFigureTokens bá» [FIG_n]', () => {
  assert.strictEqual(stripFigureTokens('Cho hÃ¬nh váº½\n[FIG_1]\nTÃ­nh $x$').includes('[FIG_'), false);
});

test('Contact sheet khÃ´ng lá»™ [FIG_1] vÃ  khÃ´ng gáº¯n PASS khi cÃ³ lá»—i', () => {
  const bad = baseQ({ text: 'Xem hÃ¬nh [FIG_1]', figures: [{ svg_code: okSvg('M 1,2 L L L Z') }] });
  const html = generateContactSheetHtml([bad]);
  assert.strictEqual(/\[FIG_\d+\]/.test(html.replace(/<svg[\s\S]*?<\/svg>/g, '')), false);
  assert.ok(!html.includes('PASS 8 Cá»”NG'), 'cÃ¢u lá»—i khÃ´ng Ä‘Æ°á»£c gáº¯n PASS');
});

test('plotMathCurve káº¹p y trong khung khi cÃ³ clamp', () => {
  const d = plotMathCurve(x => x * x * x, -5, 5, 50, (x, y) => [x * 10 + 50, 100 - y], { minY: 5, maxY: 95 });
  const ys = [...d.matchAll(/,(-?[\d.]+)/g)].map(m => Number(m[1]));
  assert.ok(ys.every(y => y >= 5 && y <= 95), ys.join(','));
});

test('Contact sheet escapes <text> in gate errors, warnings, and non-math text', () => {
  const validExp = [
    '**1. Phương pháp & Mấu chốt tư duy:**',
    '- Dạng toán: Hình học.',
    '**2. Lời giải chi tiết:**',
    '$$x = 1$$',
    '**3. Thực chiến Casio & Cảnh báo bẫy thi:**',
    '- Nhẩm nhanh.',
    '**4. Kết luận:**',
    '- Đáp án: Chọn A.'
  ].join('\n');

  const qWithTextTagDefect = baseQ({
    id: 'esc-1',
    text: 'Kiểm tra thẻ <text> và <script>alert(1)</script> với $x < 5$.',
    explanation: validExp,
    figures: [{
      svg_code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><text x="10" y="20" fill="#000000">A</text></svg>'
    }]
  });

  const html = generateContactSheetHtml([qWithTextTagDefect]);
  // Raw <script>alert(1)</script> must never appear
  assert.strictEqual(html.includes('<script>alert(1)</script>'), false);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  // Gate 7 error message mentioning <text> must be escaped as &lt;text&gt;
  assert.ok(html.includes('&lt;text&gt;'), 'Gate 7 error mentioning <text> must be HTML-escaped');
  // Non-math <text> in stem must be escaped (strip the intentional <svg>...</svg> first)
  const htmlWithoutSvgs = html.replace(/<svg[\s\S]*?<\/svg>/g, '');
  assert.strictEqual(/<text\b/i.test(htmlWithoutSvgs), false, 'Raw <text> tag must not be injected outside <svg>');
});

test('Contact sheet preserves relative imageUrl and renders sharedPassage above stem', () => {
  const validExp = [
    '**1. Phương pháp & Mấu chốt tư duy:**',
    '- Đọc hiểu.',
    '**2. Lời giải chi tiết:**',
    '- Ý chính nằm ở đoạn 1.',
    '**3. Kỹ thuật loại trừ & Cảnh báo bẫy phương án nhiễu:**',
    '- Loại B, C, D.',
    '**4. Kết luận:**',
    '- Đáp án: Chọn A.'
  ].join('\n');

  const qPassage = baseQ({
    id: 'pas-1',
    isGroup: true,
    passageTitle: 'Ngữ liệu đọc hiểu mẫu',
    groupInstruction: 'Đọc đoạn trích và trả lời câu hỏi.',
    sharedPassage: 'Đây là đoạn ngữ liệu chung đủ dài hơn một trăm ký tự để đáp ứng đầy đủ quy chuẩn Gate 5 về độ dài tối thiểu của đoạn văn bản dùng chung trong cụm câu hỏi HSA.',
    text: 'Câu hỏi dựa trên ngữ liệu.',
    imageUrl: 'assets/img/sample.png',
    explanation: validExp
  });

  const html = generateContactSheetHtml([qPassage]);
  assert.ok(html.includes('src="assets/img/sample.png"'), 'Relative imageUrl must remain relative');
  assert.strictEqual(html.includes('src="/assets/img/sample.png"'), false, 'Must NOT prepend / to relative imageUrl');
  assert.ok(html.includes('data-passage-block="true"'));
  assert.ok(html.includes('Ngữ liệu đọc hiểu mẫu'));
  const passagePos = html.indexOf('Đây là đoạn ngữ liệu chung');
  const stemPos = html.indexOf('Câu hỏi dựa trên ngữ liệu.');
  assert.ok(passagePos !== -1 && stemPos !== -1 && passagePos < stemPos, 'sharedPassage must render above question stem');
});

test('Contact sheet renders 4-section dashboard: Overview Strip, Gate 1-8 Matrix, Action Queue, Filter Bar & Warnings', () => {
  const validExp = [
    '**1. Phương pháp & Mấu chốt tư duy:**',
    '- Dạng toán: Đại số.',
    '**2. Lời giải chi tiết:**',
    '$$x = 1$$',
    '**3. Thực chiến Casio & Cảnh báo bẫy thi:**',
    '- Thay số.',
    '**4. Kết luận:**',
    '- Đáp án: Chọn A.'
  ].join('\n');

  const passQ = baseQ({ id: 'Q_PASS', explanation: validExp });
  const warnQ = baseQ({
    id: 'Q_WARN',
    explanation: validExp,
    figures: [{ svg_code: okSvg('M 1,2 L 50,150 L 60,-20') }]
  });
  const failQ = baseQ({
    id: 'Q_FAIL',
    explanation: 'Thiếu cấu trúc 4 khối'
  });

  const html = generateContactSheetHtml([passQ, warnQ, failQ], {
    title: 'Dashboard Verification',
    generatedAt: '2026-11-14T00:00:00.000Z',
    targetName: 'SOLVED_TARGET_QUESTIONS.json',
    mode: 'scan',
    dryRun: true,
    durationMs: 1250
  });

  // Section 1: Overview Strip & Run Context (33.3% -> red threshold, 1 pass, 1 warn, 1 fail)
  assert.ok(html.includes('Pass Rate %'));
  assert.ok(html.includes('33.3%'));
  assert.ok(html.includes('text-rose-600'));
  assert.ok(html.includes('Tổng số câu'));
  assert.ok(html.includes('Pass 100%'));
  assert.ok(html.includes('Cảnh báo'));
  assert.ok(html.includes('Lỗi vi phạm'));
  assert.ok(html.includes('2026-11-14T00:00:00.000Z'));
  assert.ok(html.includes('SOLVED_TARGET_QUESTIONS.json'));
  assert.ok(html.includes('Mode: scan'));
  assert.ok(html.includes('DRY-RUN'));
  assert.ok(html.includes('1.25s'));

  // Threshold color checks: 100% green & 90-99% amber
  const tenPass = Array.from({ length: 10 }, (_, i) => baseQ({ id: `P${i}`, explanation: validExp }));
  const html100 = generateContactSheetHtml(tenPass);
  assert.ok(html100.includes('100.0%') && html100.includes('bg-emerald-50 border-emerald-200'));
  const ninePassOneFail = [...tenPass.slice(0, 9), failQ];
  const html90 = generateContactSheetHtml(ninePassOneFail);
  assert.ok(html90.includes('90.0%') && html90.includes('text-amber-600'));

  // Section 2: Gate 1-8 Matrix
  for (let g = 1; g <= 8; g++) {
    assert.ok(html.includes(`Gate ${g}`), `Must include Gate ${g} in matrix`);
  }
  assert.ok(html.includes('data-gate-pick="8"'));

  // Section 3: Action Queue
  assert.ok(html.includes('href="#card-Q_FAIL"'));
  assert.ok(html.includes('href="#card-Q_WARN"'));
  assert.strictEqual(html.includes('href="#card-Q_PASS"'), false, 'Passing card must not appear in Action Queue');
  assert.ok(html.includes('data-copy-id="Q_FAIL"'));

  // Section 4: Filter & Search Bar + Visible Warnings + PASS 8 CỔNG intact
  assert.ok(html.includes('data-filter-status="all"'));
  assert.ok(html.includes('data-filter-status="error"'));
  assert.ok(html.includes('data-filter-status="warn"'));
  assert.ok(html.includes('data-filter-status="pass"'));
  assert.ok(html.includes('id="filter-gate"'));
  assert.ok(html.includes('id="filter-search"'));
  assert.ok(html.includes('Thu gọn câu Pass'));
  assert.ok(html.includes('PASS 8 CỔNG'));
  assert.ok(html.includes('Cảnh báo kiểm định (Warnings):'));
  assert.ok(html.includes('vượt viewBox') || html.includes('nằm ngoài viewBox'));
});

test('hsa_qa_tester_engine --summary writes logs/qa_report_latest.json and prints ASCII summary', () => {
  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const { spawnSync } = require('child_process');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-qa-summary-'));
  const fixturePath = path.join(tmpDir, 'sample_qa.json');
  const validExp = [
    '**1. Phương pháp & Mấu chốt tư duy:**',
    '- Dạng toán: Đại số.',
    '**2. Lời giải chi tiết:**',
    '$$x = 1$$',
    '**3. Thực chiến Casio & Cảnh báo bẫy thi:**',
    '- Nhẩm.',
    '**4. Kết luận:**',
    '- Đáp án: Chọn A.'
  ].join('\n');

  fs.writeFileSync(fixturePath, JSON.stringify([
    baseQ({ id: 'SUM_PASS_1', explanation: validExp }),
    baseQ({ id: 'SUM_FAIL_1', explanation: 'Chưa đủ 4 khối' })
  ], null, 2), 'utf8');

  const enginePath = path.resolve(__dirname, '../scripts/engine/hsa_qa_tester_engine.js');
  const expectedLogPath = path.resolve(__dirname, '../logs/qa_report_latest.json');

  try {
    const res = spawnSync(process.execPath, [enginePath, fixturePath, '--summary'], { encoding: 'utf8' });
    assert.strictEqual(res.status, 1, 'Expected exit code 1 when a question fails QA');
    assert.ok(res.stdout.includes('HSA QA TESTER ENGINE - SUMMARY REPORT'));
    assert.ok(res.stdout.includes('2 total | 1 pass (50.0%) | 1 fail'));
    assert.ok(res.stdout.includes('Gate 8 (Pedagogy 4-Block & Slop)  : 1'));
    assert.ok(res.stdout.includes('SUM_FAIL_1 -> ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT'));
    assert.ok(res.stdout.includes('qa_report_latest.json'));

    assert.ok(fs.existsSync(expectedLogPath), 'logs/qa_report_latest.json must be created');
    const saved = JSON.parse(fs.readFileSync(expectedLogPath, 'utf8'));
    assert.strictEqual(saved.summary.total_questions, 2);
    assert.strictEqual(saved.summary.questions_passed, 1);
    assert.strictEqual(saved.summary.questions_failed, 1);

    // Without --summary, stdout remains pure JSON
    const resJson = spawnSync(process.execPath, [enginePath, fixturePath], { encoding: 'utf8' });
    assert.strictEqual(resJson.status, 1);
    const parsedStdout = JSON.parse(resJson.stdout);
    assert.strictEqual(parsedStdout.summary.total_questions, 2);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('contact_sheet_generator preserves safe <u> tags and separates rubric callout block', () => {
  const qQual = baseQ({
    id: 'Q_RUBRIC_U',
    subject: 'Tiếng Việt',
    text: 'Xác định một từ/cụm từ SAI về ngữ pháp/ hoặc ngữ nghĩa/ logic/ phong cách.\nTô Hoài sẽ là người bạn <u>đồng hành</u> cùng <script>alert(1)</script> tuổi thơ.',
    explanation: '**1. Phương pháp:**\n- Đọc kỹ.\n**2. Lời giải:**\n- Kiểm tra.\n**3. Loại trừ:**\n- Bẫy.\n**4. Kết luận:**\n- Đáp án: Chọn A.'
  });
  const qEng = baseQ({
    id: 'Q_RUBRIC_EN',
    subject: 'Tiếng Anh',
    text: 'Mark the letter A, B, C or D on your answer sheet to indicate the sentence that is closest in meaning to each of the following questions.\nFansipan is the highest mountain in the Indochinese Peninsula.',
    explanation: '**1. Phương pháp:**\n- So sánh nhất.\n**2. Lời giải:**\n- Paraphrase.\n**3. Dấu hiệu nhận biết:**\n- Superlative.\n**4. Kết luận:**\n- Đáp án: Chọn D.'
  });

  const html = generateContactSheetHtml([qQual, qEng]);
  assert.ok(html.includes('<u>đồng hành</u>'), 'Expected literal <u> tag preserved in contact sheet');
  assert.strictEqual(html.includes('&lt;u&gt;đồng hành&lt;/u&gt;'), false, '<u> must not be HTML-escaped');
  assert.strictEqual(html.includes('<script>alert(1)</script>'), false, 'Unsafe <script> tag must still be escaped');
  assert.ok(html.includes('border-l-2 border-slate-300 rounded-r-lg text-[12.5px] italic text-slate-600'), 'Expected separated rubric callout container');
  assert.ok(html.includes('Mark the letter A, B, C or D on your answer sheet'), 'Expected separated English rubric text');
});
