import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test('HSA Fast-Scan & Retention Engine Suite', async (t) => {
  
  // 1. Component existence & integration verification
  await t.test('1. Home, ExamStructureMatrix, TargetScoreCalculator, and Fast-Scan components adhere to standards', () => {
    const homePath = path.resolve(__dirname, '../src/components/home/CleanTechHomePage.tsx');
    const calcPath = path.resolve(__dirname, '../src/components/home/TargetScoreCalculator.tsx');
    const structurePath = path.resolve(__dirname, '../src/components/home/ExamStructureMatrix.tsx');
    const fastScanPage = path.resolve(__dirname, '../src/app/fast-scan/page.tsx');
    const fastScanService = path.resolve(__dirname, '../src/lib/fastScanService.ts');

    assert(fs.existsSync(homePath), 'CleanTechHomePage.tsx must exist');
    assert(fs.existsSync(calcPath), 'TargetScoreCalculator.tsx must exist');
    assert(fs.existsSync(structurePath), 'ExamStructureMatrix.tsx must exist');
    assert(fs.existsSync(fastScanPage), 'src/app/fast-scan/page.tsx must exist');
    assert(fs.existsSync(fastScanService), 'src/lib/fastScanService.ts must exist');

    const fastScanContent = fs.readFileSync(fastScanPage, 'utf8');
    assert(fastScanContent.includes('role="timer"'), 'Fast-Scan countdown must expose semantic role="timer"');
    assert(fastScanContent.includes('min-h-[44px]'), 'Fast-Scan actions must satisfy 44px touch target');
    assert(!fastScanContent.includes('shadow-brutal'), 'Fast-Scan must not use legacy shadow-brutal neobrutalism');
    assert(!fastScanContent.includes('94%'), 'Fast-Scan must not display unverified fake 94% stat');
    assert(!fastScanContent.includes('Sơ đồ V'), 'Fast-Scan must not mention Sơ đồ V');
    assert(!fastScanContent.includes('Timer Lock'), 'Fast-Scan must not use English buzzwords');
  });

  // 2. Fast-Scan questions specification & balance
  await t.test('2. FAST_SCAN_QUESTIONS has 10 balanced questions across 3 sections', async () => {
    const { FAST_SCAN_QUESTIONS, evaluateFastScan } = await import('../src/lib/fastScanService.ts');

    assert.strictEqual(FAST_SCAN_QUESTIONS.length, 10, 'Fast-Scan must have exactly 10 questions');

    const quant = FAST_SCAN_QUESTIONS.filter(q => q.section === 'Toán học');
    const qual = FAST_SCAN_QUESTIONS.filter(q => q.section === 'Ngữ văn');
    const part3 = FAST_SCAN_QUESTIONS.filter(q => q.section === 'Khoa học & Tiếng Anh');

    assert.strictEqual(quant.length, 4, 'Must have 4 Quantitative questions');
    assert.strictEqual(qual.length, 3, 'Must have 3 Qualitative questions');
    assert.strictEqual(part3.length, 3, 'Must have 3 Science & English questions');

    // Verify all have gap categories
    FAST_SCAN_QUESTIONS.forEach(q => {
      assert(q.gapCategory && q.gapCategory.length > 5, `Question ${q.id} must define a descriptive gapCategory`);
      assert(q.correctAnswer, `Question ${q.id} must have a correctAnswer`);
    });
  });

  // 3. Fast-Scan scoring & score range projection
  await t.test('3. evaluateFastScan accurately scores, projects HSA range, and identifies gaps', async () => {
    const { FAST_SCAN_QUESTIONS, evaluateFastScan } = await import('../src/lib/fastScanService.ts');

    // Test perfect 10/10
    const perfectAnswers = {};
    FAST_SCAN_QUESTIONS.forEach(q => { perfectAnswers[q.id] = q.correctAnswer; });
    const perfectRes = evaluateFastScan(perfectAnswers, 320);

    assert.strictEqual(perfectRes.score, 10);
    assert.strictEqual(perfectRes.projectedScoreRange[0], 108);
    assert.strictEqual(perfectRes.competencyTier, 'Xuất sắc (Top 1%)');

    // Test zero 0/10
    const zeroRes = evaluateFastScan({}, 600);
    assert.strictEqual(zeroRes.score, 0);
    assert.strictEqual(zeroRes.projectedScoreRange[0], 58);
    assert.strictEqual(zeroRes.identifiedGaps.length, 2, 'Must identify top 2 knowledge gaps');

    // Test realistic 6/10
    const partialAnswers = {};
    FAST_SCAN_QUESTIONS.slice(0, 6).forEach(q => { partialAnswers[q.id] = q.correctAnswer; });
    const partialRes = evaluateFastScan(partialAnswers, 450);

    assert.strictEqual(partialRes.score, 6);
    assert.strictEqual(partialRes.competencyTier, 'Đạt chuẩn cơ sở');
    assert(partialRes.projectedScoreRange[0] >= 75, 'Score 6/10 should project >= 75 points');
  });

  // 4. Spaced Repetition integration in MistakeNotebook
  await t.test('4. MistakeNotebook integrates Spaced Repetition re-drill banner cleanly', () => {
    const mistakeNotebookPath = path.resolve(__dirname, '../src/components/mistakes/MistakeNotebook.tsx');
    const content = fs.readFileSync(mistakeNotebookPath, 'utf8');

    assert(content.includes('ÔN TẬP NGẮT QUÃNG · LỌC BẪY ĐỀ THI'), 'Must render clean Spaced Repetition banner');
    assert(content.includes('Bắt đầu ôn tập ngay'), 'Must render academic re-drill CTA');
    assert(content.includes('handleTogglePracticeMastered'), 'Practice submit must automatically toggle mastery on correct answers');
  });

});
