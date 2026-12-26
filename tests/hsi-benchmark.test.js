'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const {
  QuotaExhaustedError,
  redactSecrets,
  parseCliArgs,
  createSafeKeyPoolAdapter,
  normalizeQuestionInMemory,
  compareBenchmarkAnswers,
  runHsiBenchmark
} = require('../scripts/hsi_benchmark_runner');

const ROOT_DIR = path.resolve(__dirname, '..');
const BENCHMARK_PATH = path.join(ROOT_DIR, 'tests', 'fixtures', 'hsi_benchmark_v1.json');
const GOLDEN_60_PATH = path.join(ROOT_DIR, 'tests', 'fixtures', 'golden_60_benchmark.json');
const PLATFORM_PUBLIC_DIR = path.resolve(ROOT_DIR, '..', 'hsa-practice-platform', 'public');

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('Protected source fixture golden_60_benchmark.json remains immutable (60 items, exact SHA-256)', () => {
  assert.equal(fs.existsSync(GOLDEN_60_PATH), true);
  const data = JSON.parse(fs.readFileSync(GOLDEN_60_PATH, 'utf8'));
  assert.equal(Array.isArray(data), true);
  assert.equal(data.length, 60);
  assert.equal(
    sha256File(GOLDEN_60_PATH),
    '8c5e38532b787221cd513e80c321fde01d07aa07eaaf16d6e49598465ba7c6da'
  );
});

test('hsi_benchmark_v1.json schema, subject coverage, quarantine isolation, clusters, disk images, and non-auto-certification', () => {
  assert.equal(fs.existsSync(BENCHMARK_PATH), true);
  const benchmark = JSON.parse(fs.readFileSync(BENCHMARK_PATH, 'utf8'));

  assert.equal(benchmark.schema_version, '1.0.0');
  assert.equal(benchmark.benchmark_version, '1.0.0');
  assert.equal(Array.isArray(benchmark.items), true);
  assert.equal(Array.isArray(benchmark.quarantined_excluded), true);
  assert.equal(benchmark.items.length, 82);
  assert.equal(benchmark.quarantined_excluded.length, 4);

  // Quarantine isolation: 0 overlap between active items and quarantined_excluded
  const activeIds = new Set(benchmark.items.map(i => i.id));
  const quarantinedIds = new Set(benchmark.quarantined_excluded.map(i => i.id));
  for (const expectedQId of ['dinh-luong-02-q15', 'dinh-luong-01-q44', 'dinh-luong-02-q32', 'dinh-luong-07-q42']) {
    assert.equal(quarantinedIds.has(expectedQId), true, `Missing quarantined item ${expectedQId}`);
    assert.equal(activeIds.has(expectedQId), false, `Quarantined item ${expectedQId} leaked into active items`);
    const qRec = benchmark.quarantined_excluded.find(i => i.id === expectedQId);
    assert.equal(qRec.isQuarantined, true);
    assert.equal(qRec.groundTruthStatus, 'QUARANTINED');
    assert.equal(qRec.score_in_clean_accuracy, false);
  }

  // All 4 subjects + expected counts
  const subjectCounts = {};
  const tierCounts = {};
  const allowedStatuses = new Set([
    'LEGACY_BANK_UNAUDITED',
    'UNVERIFIED',
    'NEEDS_REVIEW',
    'KNOWN_KEY_DEFECT',
    'ADVERSARIAL_DEFECT',
    'QUARANTINED'
  ]);

  for (const item of [...benchmark.items, ...benchmark.quarantined_excluded]) {
    assert.equal(allowedStatuses.has(item.groundTruthStatus), true, `Invalid or VERIFIED status on ${item.id}: ${item.groundTruthStatus}`);
    assert.notEqual(item.groundTruthStatus, 'VERIFIED', `Auto-certified item ${item.id} as VERIFIED`);
    assert.ok(item.ground_truth_provenance && typeof item.ground_truth_provenance === 'object', `Missing provenance on ${item.id}`);
    assert.equal(item.ground_truth_provenance.verified_by_human, false);
    assert.ok(item.difficulty >= 1 && item.difficulty <= 5, `Invalid difficulty on ${item.id}`);
    assert.ok(['easy', 'medium', 'hard', 'vdc'].includes(item.difficulty_tier), `Invalid tier on ${item.id}`);
  }

  for (const item of benchmark.items) {
    subjectCounts[item.subject] = (subjectCounts[item.subject] || 0) + 1;
    tierCounts[item.difficulty_tier] = (tierCounts[item.difficulty_tier] || 0) + 1;
  }
  assert.deepEqual(subjectCounts, { toan: 34, ngu_van: 15, tieng_anh: 15, vat_ly: 18 });
  assert.ok(tierCounts.easy >= 15 && tierCounts.medium >= 25 && tierCounts.hard >= 15 && tierCounts.vdc >= 5);

  // Vật lí coverage: MCQ, short_answer, 3q cluster, imageUrl verified on disk
  const vatLy = benchmark.items.filter(i => i.subject === 'vat_ly');
  assert.ok(vatLy.filter(i => i.type === 'mcq').length >= 10);
  assert.ok(vatLy.filter(i => i.type === 'short_answer').length >= 4);

  const kundtCluster = vatLy.filter(i => i.groupId === 'grp_grp_De_0011_q15_q17');
  assert.equal(kundtCluster.length, 3);
  for (const cItem of kundtCluster) {
    assert.ok(cItem.sharedPassage && cItem.sharedPassage.includes('Kundt'), `Missing normalized sharedPassage on ${cItem.id}`);
    assert.equal(cItem.groundTruthStatus, 'NEEDS_REVIEW');
  }
  assert.equal(kundtCluster.find(i => i.id === 'sci_392099').correctAnswerId, 'B');
  assert.equal(kundtCluster.find(i => i.id === 'sci_1005857').correctAnswerId, 'A');
  assert.equal(kundtCluster.find(i => i.id === 'sci_1005858').correctAnswerId, 'C');

  // Other two 5-question passage clusters
  assert.equal(benchmark.items.filter(i => i.subject === 'ngu_van' && i.groupId && i.sharedPassage).length, 5);
  assert.equal(benchmark.items.filter(i => i.subject === 'tieng_anh' && i.groupId && i.sharedPassage).length, 5);

  // Disk-verified imageUrl items (3 Vật lí visual_source='imageUrl' + 4 Toán with imageUrl backup)
  const imgItems = benchmark.items.filter(i => i.imageUrl);
  assert.equal(imgItems.length, 7);
  assert.equal(vatLy.filter(i => i.visual_source === 'imageUrl').length, 3);
  for (const imgItem of imgItems) {
    assert.equal(imgItem.image_asset_verified_on_disk, true);
    if (fs.existsSync(PLATFORM_PUBLIC_DIR)) {
      const diskPath = path.join(PLATFORM_PUBLIC_DIR, imgItem.imageUrl.replace(/^\/+/, ''));
      assert.equal(fs.existsSync(diskPath), true, `Image missing on disk: ${diskPath}`);
    }
  }

  // Known wrong-key defect and adversarial items
  const q26 = benchmark.items.find(i => i.id === 'tieng-anh-01-q26');
  assert.equal(q26.groundTruthStatus, 'KNOWN_KEY_DEFECT');
  assert.equal(q26.score_in_clean_accuracy, false);
  assert.equal(q26.disputed_true_key, 'D');

  for (const advId of ['DEMO-MATH-01', 'ADV-MATH-VDC-CUBIC-01', 'ADV-MATH-DOMAIN-01', 'DEMO-PHYS-04', 'khoa-hoc-01-q1']) {
    const found = benchmark.items.find(i => i.id === advId);
    assert.ok(found, `Missing adversarial item ${advId}`);
    assert.ok(found.defect_class, `Missing defect_class on ${advId}`);
    assert.ok(found.expected_behavior, `Missing expected_behavior on ${advId}`);
  }

  // baselineSample stratified subset (16 items covering all 4 subjects + adversarial)
  const baselineSample = benchmark.items.filter(i => i.baselineSample === true);
  assert.equal(baselineSample.length, 16);
  const sampleSubjects = new Set(baselineSample.map(i => i.subject));
  assert.deepEqual([...sampleSubjects].sort(), ['ngu_van', 'tieng_anh', 'toan', 'vat_ly']);
});

test('parseCliArgs defaults strictly inside reports/hsi/ and supports all HSI runner flags', () => {
  const defaults = parseCliArgs([]);
  assert.ok(defaults.report.endsWith(path.join('reports', 'hsi', 'baseline_report.json')));
  assert.ok(defaults.output.endsWith(path.join('reports', 'hsi', 'baseline_contact_sheet.html')));
  assert.equal(defaults.liveAi, false);
  assert.equal(defaults.includeQuarantined, false);

  const custom = parseCliArgs([
    '--subset', 'baseline_core,vat_ly',
    '--ids', 'DEMO-MATH-01,ADV-MATH-VDC-CUBIC-01',
    '--limit', '5',
    '--include-quarantined',
    '--live-ai'
  ]);
  assert.deepEqual(custom.subset, ['baseline_core', 'vat_ly']);
  assert.deepEqual(custom.ids, ['DEMO-MATH-01', 'ADV-MATH-VDC-CUBIC-01']);
  assert.equal(custom.limit, 5);
  assert.equal(custom.includeQuarantined, true);
  assert.equal(custom.liveAi, true);
});

test('compareBenchmarkAnswers handles MCQ, numeric/fraction equivalence, and blocks unverified VERIFIED match', () => {
  assert.deepEqual(
    compareBenchmarkAnswers({ status: 'UNVERIFIED', key: 'B' }, 'opt-2-b', 'mcq'),
    { referenceKeyMatch: true, keyMismatch: false, verifiedAnswerMatch: null }
  );
  assert.deepEqual(
    compareBenchmarkAnswers({ status: 'UNVERIFIED', key: '3/5', variants: ['3/5', '0.6', '0,6'] }, '0,6', 'short_answer'),
    { referenceKeyMatch: true, keyMismatch: false, verifiedAnswerMatch: null }
  );
  assert.deepEqual(
    compareBenchmarkAnswers({ status: 'UNVERIFIED', key: '-1/3', variants: ['-1/3'] }, '-0.33', 'short_answer'),
    { referenceKeyMatch: false, keyMismatch: true, verifiedAnswerMatch: null }
  );
  assert.deepEqual(
    compareBenchmarkAnswers({ status: 'VERIFIED', key: '375', variants: ['375'] }, '375', 'short_answer'),
    { referenceKeyMatch: true, keyMismatch: false, verifiedAnswerMatch: true }
  );
});

test('createSafeKeyPoolAdapter skips exhaustedKeys, throws ALL_KEYS_EXHAUSTED, and redactSecrets scrubs tokens', async () => {
  const fakePool = {
    keys: ['AIzaSyFakeKeyOne1234567890', 'AIzaSyFakeKeyTwo0987654321'],
    currentIndex: 0,
    exhaustedKeys: new Set(['AIzaSyFakeKeyOne1234567890']),
    hasKeys() { return this.keys.length > 0; },
    getCurrentKey() { return this.keys[this.currentIndex]; },
    rotateKey() { this.currentIndex = (this.currentIndex + 1) % this.keys.length; },
    async callGeminiWithRetry() { return 'ok'; }
  };

  const tracker1 = { apiCalls: 0, callLatenciesMs: [] };
  const adapted = createSafeKeyPoolAdapter(fakePool, tracker1);
  assert.equal(adapted.getCurrentKey(), 'AIzaSyFakeKeyTwo0987654321');
  await adapted.callGeminiWithRetry({ prompt: 'test1' });
  const tracker2 = { apiCalls: 0, callLatenciesMs: [] };
  createSafeKeyPoolAdapter(fakePool, tracker2);
  await adapted.callGeminiWithRetry({ prompt: 'test2' });
  assert.equal(tracker1.apiCalls, 1);
  assert.equal(tracker1.callLatenciesMs.length, 1);
  assert.equal(tracker2.apiCalls, 1);
  assert.equal(tracker2.callLatenciesMs.length, 1);

  adapted.exhaustedKeys.add('AIzaSyFakeKeyTwo0987654321');
  assert.equal(adapted.getCurrentKey(), null);

  await assert.rejects(
    () => adapted.callGeminiWithRetry({ prompt: 'test' }),
    (err) => err instanceof QuotaExhaustedError && err.code === 'ALL_KEYS_EXHAUSTED'
  );

  const scrubbed = redactSecrets(
    'Failed on https://example.test/v1?key=AIzaSySecretTokenValue12345 with key AIzaSyFakeKeyOne1234567890',
    fakePool.keys
  );
  assert.equal(scrubbed.includes('AIza'), false);
  assert.equal(scrubbed.includes('SecretTokenValue'), false);
  assert.equal(scrubbed.includes('FakeKeyOne'), false);
});

test('normalizeQuestionInMemory normalizes fill-in-the-blank to short_answer and keeps groundTruth immutable', () => {
  const raw = {
    id: 'sci_91962',
    subject: 'Vật lí',
    type: 'fill-in-the-blank',
    text: 'Test stem',
    correctAnswerId: '375',
    groundTruthStatus: 'UNVERIFIED'
  };
  const { question, groundTruth } = normalizeQuestionInMemory(raw);
  assert.equal(question.type, 'short_answer');
  assert.equal(groundTruth.status, 'UNVERIFIED');
  assert.equal(groundTruth.key, '375');
});

test('hsi_benchmark_runner.js runs deterministically into os.tmpdir() without mutating protected files or leaking secrets', async () => {
  const protectedFiles = [
    path.join(ROOT_DIR, 'tests', 'fixtures', 'golden_60_benchmark.json'),
    path.join(ROOT_DIR, 'scripts', 'engine', 'pedagogical_solver_engine.js'),
    path.join(ROOT_DIR, 'scripts', 'engine', 'key_pool_manager.js'),
    path.join(ROOT_DIR, 'scripts', 'golden_benchmark_runner.js'),
    'E:\\hsa-practice-platform\\src\\data\\db\\question_bank.json',
    'E:\\hsa-practice-platform\\src\\data\\quarantined_questions.json',
    path.join(ROOT_DIR, 'reports', 'golden_benchmark_report.json')
  ].filter(p => fs.existsSync(p));

  const beforeSnapshots = protectedFiles.map(p => ({
    path: p,
    mtimeMs: fs.statSync(p).mtimeMs,
    sha256: sha256File(p)
  }));

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsi-bench-test-'));
  const tmpJson = path.join(tmpDir, 'test_report.json');
  const tmpHtml = path.join(tmpDir, 'test_sheet.html');

  try {
    const cli = spawnSync(
      process.execPath,
      [
        path.join(ROOT_DIR, 'scripts', 'hsi_benchmark_runner.js'),
        '--subset', 'baseline_core',
        '--report', tmpJson,
        '--output', tmpHtml
      ],
      { cwd: ROOT_DIR, encoding: 'utf8' }
    );

    assert.equal(cli.status, 0, `CLI exited ${cli.status}: ${cli.stderr}`);
    assert.equal(fs.existsSync(tmpJson), true);
    assert.equal(fs.existsSync(tmpHtml), true);

    const reportText = fs.readFileSync(tmpJson, 'utf8');
    const htmlText = fs.readFileSync(tmpHtml, 'utf8');
    assert.equal(/AIza[0-9A-Za-z_-]{15,}/.test(cli.stdout + cli.stderr + reportText + htmlText), false);
    assert.equal(/([?&]key=)[^&\s"'=]+/i.test(cli.stdout + cli.stderr + reportText + htmlText), false);

    const report = JSON.parse(reportText);
    assert.equal(report.mode, 'deterministic-qa');
    assert.equal(report.overall.total, 16);
    assert.equal(report.overall.verifiedTotal, 0);
    assert.ok(report.bySubject && report.byGroundTruthStatus);
    assert.equal(report.items.length, 16);
    for (const item of report.items) {
      assert.equal(item.verifiedAnswerMatch, null);
      assert.equal(typeof item.scanPassed, 'boolean');
      assert.equal(typeof item.qaPassed, 'boolean');
      assert.equal(typeof item.gate8Passed, 'boolean');
      assert.equal(typeof item.latencyMs, 'number');
    }

    // Verify protected files remained byte-identical and untouched
    for (const snap of beforeSnapshots) {
      assert.equal(fs.statSync(snap.path).mtimeMs, snap.mtimeMs, `Protected file mtime changed: ${snap.path}`);
      assert.equal(sha256File(snap.path), snap.sha256, `Protected file hash changed: ${snap.path}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
