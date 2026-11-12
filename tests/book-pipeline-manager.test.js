const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');

const {
  discoverBooks,
  collectBookQuestions,
  formatBookSummary,
  syncSingleBookQuestion
} = require('../scripts/engine/book_pipeline_manager');

describe('Book Pipeline Manager Spec & Discovery Tests', () => {
  const baseExtractorDir = 'E:/testcapture/QII_PDF_EXTRACTOR/Output';

  it('1. discoverBooks detects books and subjects in QII_PDF_EXTRACTOR', () => {
    const books = discoverBooks(baseExtractorDir);
    assert.ok(Array.isArray(books), 'Must return an array of books');
    assert.ok(books.length >= 1, 'Must find at least 1 book');

    const emp = books.find(b => b.id === 'EMP');
    assert.ok(emp, 'Must find EMP book');
    assert.ok(emp.subjects.some(s => s.name === 'Tu_Duy_Dinh_Luong'), 'EMP must have Tu_Duy_Dinh_Luong');

    const dl = emp.subjects.find(s => s.name === 'Tu_Duy_Dinh_Luong');
    assert.ok(dl.totalCount > 700, `Tu_Duy_Dinh_Luong should have > 700 questions, got ${dl.totalCount}`);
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
  });

  it('4. syncSingleBookQuestion updates in-place and copies to Ready incrementally', () => {
    const tmpDir = path.join(__dirname, 'tmp_book_test_' + Date.now());
    const needsDir = path.join(tmpDir, 'Questions', 'Needs_Solution', 'Toan');
    const readyDir = path.join(tmpDir, 'Questions', 'Ready', 'Toan');
    fs.mkdirSync(needsDir, { recursive: true });

    const qFile = path.join(needsDir, 'Q_TEST_01.json');
    fs.writeFileSync(qFile, JSON.stringify({ id: 'Q_TEST_01', question: 'Test question' }), 'utf8');

    const questionObj = {
      id: 'Q_TEST_01',
      _filePath: qFile,
      solution: 'Lời giải chi tiết chuẩn thực chiến HSA dài hơn 30 ký tự để đạt chuẩn',
      correctAnswerId: 'B',
      figures: [{ key: 'FIG_1', type: 'svg', svg_code: '<svg>test</svg>' }]
    };

    const res = syncSingleBookQuestion(tmpDir, 'Toan', questionObj);
    assert.strictEqual(res, true);

    // Kiểm tra in-place trong Needs_Solution
    const needsUpdated = JSON.parse(fs.readFileSync(qFile, 'utf8'));
    assert.strictEqual(needsUpdated.answer, 'B');
    assert.strictEqual(needsUpdated.figures.length, 1);

    // Kiểm tra đã sao chép sang Ready/Toan
    const readyFile = path.join(readyDir, 'Q_TEST_01.json');
    assert.strictEqual(fs.existsSync(readyFile), true);
    const readyContent = JSON.parse(fs.readFileSync(readyFile, 'utf8'));
    assert.strictEqual(readyContent.id, 'Q_TEST_01');
    assert.strictEqual(readyContent.solution, questionObj.solution);

    // Dọn dẹp thư mục tạm
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
