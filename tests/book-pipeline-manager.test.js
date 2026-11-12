const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');

const {
  discoverBooks,
  collectBookQuestions,
  formatBookSummary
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
});
