const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');
const fs = require('fs');

const { PassThrough } = require('stream');
const {
  discoverBooks,
  collectBookQuestions,
  formatBookSummary,
  syncBookOutputs,
  syncSingleBookQuestion,
  runInteractiveBookCli
} = require('../scripts/engine/book_pipeline_manager');

describe('Book Pipeline Manager Spec & Discovery Tests', () => {
  const realExtractorDir = 'E:/testcapture/QII_PDF_EXTRACTOR/Output';
  const hasRealExtractor = fs.existsSync(realExtractorDir);
  let baseExtractorDir = realExtractorDir;
  let mockExtractorDir = null;

  if (!hasRealExtractor) {
    mockExtractorDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-ci-extractor-'));
    const mockNeedsDir = path.join(mockExtractorDir, 'EMP', 'Questions', 'Needs_Solution', 'Tu_Duy_Dinh_Luong');
    const mockReadyDir = path.join(mockExtractorDir, 'EMP', 'Questions', 'Ready', 'Tu_Duy_Dinh_Luong');
    fs.mkdirSync(mockNeedsDir, { recursive: true });
    fs.mkdirSync(mockReadyDir, { recursive: true });
    fs.writeFileSync(
      path.join(mockExtractorDir, 'books_registry.json'),
      JSON.stringify({ books: { EMP: { book_id: 'EMP', source_file: 'Mock EMP CI Fixture' } } }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(mockNeedsDir, 'BEMPK0001.json'),
      JSON.stringify({ id: 'BEMPK0001', question: 'Mock question $x=1$', solution: '' }),
      'utf8'
    );
    baseExtractorDir = mockExtractorDir;
  }

  it('1. discoverBooks detects books and subjects in QII_PDF_EXTRACTOR', () => {
    const books = discoverBooks(baseExtractorDir);
    assert.ok(Array.isArray(books), 'Must return an array of books');
    assert.ok(books.length >= 1, 'Must find at least 1 book');

    const emp = books.find(b => b.id === 'EMP');
    assert.ok(emp, 'Must find EMP book');
    assert.ok(emp.subjects.some(s => s.name === 'Tu_Duy_Dinh_Luong'), 'EMP must have Tu_Duy_Dinh_Luong');

    const dl = emp.subjects.find(s => s.name === 'Tu_Duy_Dinh_Luong');
    if (hasRealExtractor) {
      assert.ok(dl.totalCount > 700, `Tu_Duy_Dinh_Luong should have > 700 questions, got ${dl.totalCount}`);
    } else {
      assert.ok(dl.totalCount >= 1, `Mock fixture should have >= 1 question, got ${dl.totalCount}`);
    }
    assert.strictEqual(typeof dl.unsolvedCount, 'number');
    assert.strictEqual(typeof dl.readyCount, 'number');
    assert.strictEqual(typeof dl.gateBlockedCount, 'number');
  });

  it('2. collectBookQuestions respects limit and filters questions needing solution', () => {
    const empDir = path.join(baseExtractorDir, 'EMP');
    const { questions, summary } = collectBookQuestions(empDir, 'Tu_Duy_Dinh_Luong', {
      limit: 5,
      filterUnsolvedOnly: true
    });

    assert.ok(questions.length <= 5, 'Should respect limit of 5');
    assert.ok(summary.totalFound > 0, 'Should find questions in folder');
    assert.ok(summary.selectedCount === questions.length, 'Selected count must match questions length');
  });

  it('3. formatBookSummary outputs human-readable stats without errors', () => {
    const books = discoverBooks(baseExtractorDir);
    const text = formatBookSummary(books);
    assert.ok(text.includes('EMP'), 'Formatted text should mention EMP');
    assert.ok(text.includes('Tu_Duy_Dinh_Luong'), 'Formatted text should mention Tu_Duy_Dinh_Luong');
    if (mockExtractorDir) {
      fs.rmSync(mockExtractorDir, { recursive: true, force: true });
      mockExtractorDir = null;
    }
  });

  it('4. syncSingleBookQuestion updates in-place and copies to Ready incrementally', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-book-test-'));
    const needsDir = path.join(tmpDir, 'Questions', 'Needs_Solution', 'Toan');
    const readyDir = path.join(tmpDir, 'Questions', 'Ready', 'Toan');
    fs.mkdirSync(needsDir, { recursive: true });

    const qFile = path.join(needsDir, 'Q_TEST_01.json');
    fs.writeFileSync(qFile, JSON.stringify({ id: 'Q_TEST_01', question: 'Test question' }), 'utf8');

    const questionObj = {
      id: 'Q_TEST_01',
      _filePath: qFile,
      type: 'mcq',
      options: [
        { id: 'A', text: '1' },
        { id: 'B', text: '2' },
        { id: 'C', text: '3' },
        { id: 'D', text: '4' }
      ],
      solution: '**1. Phương pháp & Mấu chốt tư duy:**\nTính trực tiếp.\n\n**2. Lời giải chi tiết:**\nGiá trị cần tìm bằng $2$.\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKiểm tra lại.\n\n**4. Kết luận:**\n- Đáp án: Chọn B.',
      correctAnswerId: 'B',
      figures: [{
        key: 'FIG_1',
        type: 'svg',
        svg_code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><circle cx="50" cy="50" r="10" stroke="#000000" fill="none"/></svg>'
      }]
    };

    const res = syncSingleBookQuestion(tmpDir, 'Toan', questionObj);
    assert.strictEqual(res, true);

    // Kiểm tra in-place trong Needs_Solution
    const needsUpdated = JSON.parse(fs.readFileSync(qFile, 'utf8'));
    assert.strictEqual(needsUpdated.answer, 'B');
    assert.strictEqual(needsUpdated.figures.length, 1);
    assert.strictEqual(needsUpdated._pipeline_meta.gatePassed, true);

    // Kiểm tra đã sao chép sang Ready/Toan
    const readyFile = path.join(readyDir, 'Q_TEST_01.json');
    assert.strictEqual(fs.existsSync(readyFile), true);
    const readyContent = JSON.parse(fs.readFileSync(readyFile, 'utf8'));
    assert.strictEqual(readyContent.id, 'Q_TEST_01');
    assert.strictEqual(readyContent.solution, questionObj.solution);

    // Dọn dẹp thư mục tạm
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('5. syncSingleBookQuestion blocks Gate-failing questions from Ready and marks _pipeline_meta', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-book-gate-'));
    const needsDir = path.join(tmpDir, 'Questions', 'Needs_Solution', 'Toan');
    const readyDir = path.join(tmpDir, 'Questions', 'Ready', 'Toan');
    fs.mkdirSync(needsDir, { recursive: true });

    const qFile = path.join(needsDir, 'Q_BAD_SVG.json');
    fs.writeFileSync(qFile, JSON.stringify({ id: 'Q_BAD_SVG', question: 'Test bad SVG', type: 'mcq', options: [{id:'A',text:'1'},{id:'B',text:'2'},{id:'C',text:'3'},{id:'D',text:'4'}] }), 'utf8');

    const badQuestion = {
      id: 'Q_BAD_SVG',
      _filePath: qFile,
      type: 'mcq',
      options: [{id:'A',text:'1'},{id:'B',text:'2'},{id:'C',text:'3'},{id:'D',text:'4'}],
      solution: 'Lời giải đủ dài hơn 50 ký tự để kiểm tra Gate 7 màu sắc SVG.\n\n**Đáp án:** A',
      correctAnswerId: 'A',
      figures: [{ key: 'FIG_1', type: 'svg', svg_code: '<svg viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><circle stroke="#ff0000" /></svg>' }]
    };

    const res = syncSingleBookQuestion(tmpDir, 'Toan', badQuestion);
    assert.strictEqual(res, true);

    const needsUpdated = JSON.parse(fs.readFileSync(qFile, 'utf8'));
    assert.strictEqual(needsUpdated._pipeline_meta.processedByTool, true);
    assert.strictEqual(needsUpdated._pipeline_meta.gatePassed, false);
    assert.ok(needsUpdated._pipeline_meta.gateErrors.length > 0);

    const readyFile = path.join(readyDir, 'Q_BAD_SVG.json');
    assert.strictEqual(fs.existsSync(readyFile), false, 'Câu lỗi Gate không được lọt vào Ready');

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('6. syncSingleBookQuestion rejects Gate 8 defects and <text> without paint-order', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-book-g8-'));
    const needsDir = path.join(tmpDir, 'Questions', 'Needs_Solution', 'Toan');
    const readyDir = path.join(tmpDir, 'Questions', 'Ready', 'Toan');
    fs.mkdirSync(needsDir, { recursive: true });

    // 6a. Gate 8 failure: incomplete 4-block structure + banned slop word
    const qG8File = path.join(needsDir, 'Q_BAD_G8.json');
    const qG8 = {
      id: 'Q_BAD_G8',
      _filePath: qG8File,
      text: 'Tìm giá trị của $x$ biết $x + 1 = 2$.',
      type: 'short_answer',
      correctAnswerId: '1',
      solution: '**1. Phương pháp & Mấu chốt tư duy:**\nDùng telescoping để giải bài toán này thật nhanh chóng và chính xác.\n\n**4. Kết luận:**\n- Đáp án: 1'
    };
    fs.writeFileSync(qG8File, JSON.stringify(qG8), 'utf8');
    syncSingleBookQuestion(tmpDir, 'Toan', qG8);

    const savedG8 = JSON.parse(fs.readFileSync(qG8File, 'utf8'));
    assert.strictEqual(savedG8._pipeline_meta.gatePassed, false, 'Gate 8 failure must block Ready promotion');
    assert.ok(savedG8._pipeline_meta.gateErrors.some(e => e.includes('GATE_8')), 'Must record GATE_8 error');
    assert.strictEqual(fs.existsSync(path.join(readyDir, 'Q_BAD_G8.json')), false);

    // 6b. SVG <text> missing paint-order="stroke fill"
    const qTextSvgFile = path.join(needsDir, 'Q_BAD_TEXT_SVG.json');
    const qTextSvg = {
      id: 'Q_BAD_TEXT_SVG',
      _filePath: qTextSvgFile,
      text: 'Cho điểm $A$ trên đồ thị.',
      type: 'short_answer',
      correctAnswerId: '5',
      solution: 'Từ đồ thị ta đọc trực tiếp được hoành độ giao điểm thỏa mãn yêu cầu đề bài là $5$.\n\n**Đáp án:** 5',
      figures: [{
        key: 'FIG_1',
        type: 'svg',
        svg_code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><text x="10" y="20">A</text></svg>'
      }]
    };
    fs.writeFileSync(qTextSvgFile, JSON.stringify(qTextSvg), 'utf8');
    syncSingleBookQuestion(tmpDir, 'Toan', qTextSvg);

    const savedTextSvg = JSON.parse(fs.readFileSync(qTextSvgFile, 'utf8'));
    assert.strictEqual(savedTextSvg._pipeline_meta.gatePassed, false, 'Missing paint-order must fail Gate 7 parity check');
    assert.ok(savedTextSvg._pipeline_meta.gateErrors.some(e => e.includes('paint-order')), 'Must mention missing paint-order');
    assert.strictEqual(fs.existsSync(path.join(readyDir, 'Q_BAD_TEXT_SVG.json')), false);

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('7. syncBookOutputs with skipGateCheck preserves Needs_Solution without false failures & discoverBooks counts ready/blocked', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-book-sync-'));
    const bookDir = path.join(tmpDir, 'BOOK_A');
    const needsDir = path.join(bookDir, 'Questions', 'Needs_Solution', 'Toan');
    const readyDir = path.join(bookDir, 'Questions', 'Ready', 'Toan');
    fs.mkdirSync(needsDir, { recursive: true });
    fs.mkdirSync(readyDir, { recursive: true });

    const q1File = path.join(needsDir, 'Q1.json');
    const q1 = {
      id: 'Q1',
      _filePath: q1File,
      text: 'Cho hình vẽ.',
      type: 'short_answer',
      solution: '',
      figures: [{
        key: 'FIG_1',
        type: 'svg',
        svg_code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="max-width: 100px; height: auto;"><line x1="0" y1="0" x2="50" y2="50" stroke="#000000"/></svg>'
      }]
    };
    fs.writeFileSync(q1File, JSON.stringify(q1), 'utf8');
    // Existing Ready file should NOT be deleted in --mode render (skipGateCheck: true)
    fs.writeFileSync(path.join(readyDir, 'Q1.json'), JSON.stringify({ id: 'Q1', solution: 'old' }), 'utf8');

    const syncRes = syncBookOutputs(bookDir, 'Toan', [q1], { skipGateCheck: true });
    assert.strictEqual(syncRes.inPlaceCount, 1);
    assert.strictEqual(syncRes.gateBlockedCount, 0, 'skipGateCheck must not report gateBlockedCount');
    assert.strictEqual(fs.existsSync(path.join(readyDir, 'Q1.json')), true, 'skipGateCheck must preserve existing Ready file');
    const savedQ1 = JSON.parse(fs.readFileSync(q1File, 'utf8'));
    assert.strictEqual(savedQ1._pipeline_meta, undefined, 'skipGateCheck must not stamp premature _pipeline_meta');

    // Add a short 40-char solution (below 50-char threshold) and check collectBookQuestions & discoverBooks
    const q2File = path.join(needsDir, 'Q2.json');
    fs.writeFileSync(q2File, JSON.stringify({
      id: 'Q2',
      text: 'Câu 2',
      solution: 'Lời giải ngắn 40 ký tự chưa đạt chuẩn.',
      _pipeline_meta: { gatePassed: false }
    }), 'utf8');

    const collected = collectBookQuestions(bookDir, 'Toan', { filterUnsolvedOnly: true });
    assert.strictEqual(collected.summary.unsolvedFound, 2, 'Both unsolved and <50-char/gateFailed must be counted');

    const books = discoverBooks(tmpDir);
    assert.strictEqual(books.length, 1);
    const subj = books[0].subjects[0];
    assert.strictEqual(subj.totalCount, 2);
    assert.strictEqual(subj.unsolvedCount, 2);
    assert.strictEqual(subj.gateBlockedCount, 1);
    assert.strictEqual(subj.readyCount, 1);

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('8. runInteractiveBookCli re-prompts invalid inputs, strips customPath quotes, displays 0 unsolved, and closes rl', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-cli-int-'));
    const bookDir = path.join(tmpDir, 'BOOK_X');
    const needsDir = path.join(bookDir, 'Questions', 'Needs_Solution', 'Toan');
    fs.mkdirSync(needsDir, { recursive: true });
    fs.writeFileSync(path.join(needsDir, 'Q1.json'), JSON.stringify({
      id: 'Q1',
      text: 'Đã giải',
      solution: 'Lời giải đầy đủ dài hơn năm mươi ký tự để test đếm số câu đã giải xong.'
    }), 'utf8');

    const input = new PassThrough();
    const output = new PassThrough();
    let capturedOut = '';
    const origLog = console.log;
    console.log = (...args) => { capturedOut += args.join(' ') + '\n'; };

    // Sequence:
    // 1. invalid book 'abc' -> re-prompts
    // 2. custom path option '2' -> quoted path `"${bookDir}"`
    // 3. invalid subject '99' -> re-prompts -> '1'
    // 4. invalid mode 'Z' -> re-prompts -> 'B'
    // 5. invalid limit 'abc' -> re-prompts -> '-3' -> re-prompts -> '5'
    const answers = ['abc', '2', `"${bookDir}"`, '99', '1', 'Z', 'B', 'abc', '-3', '5'];
    for (const a of answers) {
      input.write(`${a}\n`);
    }
    input.end();

    let session;
    try {
      session = await runInteractiveBookCli({ extractorDir: tmpDir, input, output });
    } finally {
      console.log = origLog;
    }
    assert.ok(session, 'Must resolve valid interactive session');
    assert.strictEqual(session.book.id, 'BOOK_X');
    assert.strictEqual(session.subject, 'Toan');
    assert.strictEqual(session.mode, 'all');
    assert.strictEqual(session.limit, 5);
    assert.ok(capturedOut.includes('Chưa giải: 0 câu'), '0 unsolved must display 0, not ?');

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
