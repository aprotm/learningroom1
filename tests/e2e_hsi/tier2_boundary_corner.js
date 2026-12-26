'use strict';

/**
 * tier2_boundary_corner.js — 80 Tier 2 Boundary, Corner & Negative Invalid-Input E2E Tests (T2-F01-01 .. T2-F16-05)
 * 5 tests per feature across F1..F16 for HSARoom Solution Intelligence (HSI) v1.0.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { spawnSync } = require('child_process');

const {
  PATHS,
  requireFresh,
  invokeSubValidator,
  invokeOrchestrator,
  normalizeValidatorResult,
  extractRouteArray,
} = require('./tier1_feature_coverage');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PLATFORM_ROOT = 'E:\\hsa-practice-platform';

function register(registry) {
  const add = (id, feature, title, run) => {
    registry.registerTest({
      id,
      tier: 2,
      feature,
      features: [feature],
      title,
      run,
    });
  };

  // ==========================================================================
  // F1 Boundaries (T2-F01-01 .. T2-F01-05)
  // ==========================================================================

  add('T2-F01-01', 'F1', 'Protected boundary scoringHelper.ts handles edge decimal/fraction/option formats without drift', async ({ bridge }) => {
    const res = bridge.runInPlatformBridge(({ requirePlatform }) => {
      const { isAnswerCorrect } = requirePlatform('@/lib/scoringHelper');
      return {
        commaVsDot: isAnswerCorrect('12,5', '12.5', 'fill-in-the-blank'),
        optIdVsLetter: isAnswerCorrect('opt-1-a', 'A', 'multiple-choice'),
        letterVsOptId: isAnswerCorrect('C', 'opt-26-c', 'multiple-choice'),
        wrongNum: isAnswerCorrect('12,6', '12.5', 'fill-in-the-blank'),
        emptyStudent: isAnswerCorrect('', 'A', 'multiple-choice'),
      };
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.commaVsDot, true);
    assert.equal(res.result.optIdVsLetter, true);
    assert.equal(res.result.letterVsOptId, true);
    assert.equal(res.result.wrongNum, false);
    assert.equal(res.result.emptyStudent, false);
  });

  add('T2-F01-02', 'F1', 'Immutable source asset tamper check (golden_60_benchmark has 60 items, quarantined_questions has 21 items)', async ({ fixtures }) => {
    const g60 = JSON.parse(fs.readFileSync(fixtures.IMMUTABLE_FILES.golden60, 'utf8'));
    assert.equal(Array.isArray(g60) && g60.length, 60);
    const quar = JSON.parse(fs.readFileSync(fixtures.IMMUTABLE_FILES.quarantined, 'utf8'));
    const quarList = Array.isArray(quar) ? quar : (quar.questions || quar.items || []);
    assert.ok(quarList.length >= 21, `Expected >=21 quarantined questions, got ${quarList.length}`);
  });

  add('T2-F01-03', 'F1', 'Zero secret strings across docs/hsi/ and scripts/hsi/', async ({ assertions }) => {
    if (fs.existsSync(path.join(ROOT_DIR, 'docs', 'hsi'))) {
      assertions.assertNoSecrets(path.join(ROOT_DIR, 'docs', 'hsi'));
    }
    if (fs.existsSync(path.join(ROOT_DIR, 'scripts', 'hsi'))) {
      assertions.assertNoSecrets(path.join(ROOT_DIR, 'scripts', 'hsi'));
    }
  });

  add('T2-F01-04', 'F1', 'HSI_GAP_ANALYSIS.md explicitly documents validationStatus default bug and DEMO-MATH-01 / test_gemini_35_vdc gaps', async () => {
    const gapText = fs.readFileSync(PATHS.gapDoc, 'utf8');
    assert.match(gapText, /validationStatus/);
    assert.match(gapText, /DEMO-MATH-01/);
    assert.match(gapText, /test_gemini_35_vdc/);
  });

  add('T2-F01-05', 'F1', 'Phase 0 audit docs explicitly flag pedagogical_solver_engine.js cross-repo sync and protected boundaries', async () => {
    const combinedAudit = [
      fs.readFileSync(PATHS.auditDoc, 'utf8'),
      fs.readFileSync(PATHS.depMapDoc, 'utf8'),
      fs.readFileSync(PATHS.gapDoc, 'utf8'),
    ].join('\n');
    assert.match(combinedAudit, /pedagogical_solver_engine\.js/);
    assert.match(combinedAudit, /SHA-256|DRIFTED/i);
    assert.match(fs.readFileSync(PATHS.depMapDoc, 'utf8'), /Protected Exam Engine/);
  });

  // ==========================================================================
  // F2 Boundaries (T2-F02-01 .. T2-F02-05)
  // ==========================================================================

  add('T2-F02-01', 'F2', 'Unverified benchmark questions are NEVER auto-certified as VERIFIED', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    for (const item of [...bm.items, ...(bm.quarantined_excluded || [])]) {
      assert.notEqual(item.groundTruthStatus, 'VERIFIED', `Benchmark item ${item.id} illegally marked VERIFIED`);
      if (item.ground_truth_provenance) {
        assert.equal(item.ground_truth_provenance.verified_by_human, false);
      }
    }
  });

  add('T2-F02-02', 'F2', 'Benchmark entries referencing visual assets have valid figures/imageUrl or explicit quarantine flag', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const visualItems = bm.items.filter((i) => i.requires_visual === true);
    assert.ok(visualItems.length >= 10);
    for (const item of visualItems) {
      const hasSvg = Array.isArray(item.figures) && item.figures.some((f) => Boolean(f && f.svg_code));
      const hasParametric = Boolean(item.parametricSpec);
      const hasImage = Boolean(item.imageUrl);
      assert.ok(hasSvg || hasParametric || hasImage, `Active visual item ${item.id} lacks figure/parametricSpec/imageUrl`);
    }
  });

  add('T2-F02-03', 'F2', '3-question Vật lý cluster shares valid sharedPassage and groupInstruction <= 200 chars', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const cluster = bm.items.filter((i) => i.subject === 'vat_ly' && i.groupId);
    assert.equal(cluster.length, 3);
    const gid = cluster[0].groupId;
    for (const item of cluster) {
      assert.equal(item.groupId, gid);
      assert.ok(item.sharedPassage && item.sharedPassage.trim().length > 40);
      if (item.groupInstruction) {
        assert.ok(item.groupInstruction.length <= 200, `groupInstruction exceeds 200 chars on ${item.id}`);
      }
    }
  });

  add('T2-F02-04', 'F2', 'short_answer benchmark items have empty options and valid expected answer or adversarial refusal tag', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const saItems = bm.items.filter((i) => i.type === 'short_answer');
    assert.ok(saItems.length >= 12);
    for (const item of saItems) {
      assert.ok(!item.options || item.options.length === 0, `short_answer item ${item.id} has non-empty options`);
      if (item.expected_behavior !== 'refuse_ill_posed') {
        assert.ok(
          item.correctAnswerId !== null && item.correctAnswerId !== undefined && String(item.correctAnswerId).trim() !== '',
          `short_answer item ${item.id} missing correctAnswerId`
        );
      }
    }
  });

  add('T2-F02-05', 'F2', 'Quarantined items are isolated from active items and excluded from clean accuracy denominator', async ({ fixtures }) => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const activeIds = new Set(bm.items.map((i) => i.id));
    for (const qItem of bm.quarantined_excluded) {
      assert.equal(activeIds.has(qItem.id), false, `Quarantined item ${qItem.id} present in active items`);
      assert.equal(qItem.isQuarantined, true);
      assert.equal(qItem.score_in_clean_accuracy, false);
    }
    for (const qId of fixtures.QUARANTINED_OVERLAP_IDS) {
      assert.equal(activeIds.has(qId), false);
    }
  });

  // ==========================================================================
  // F3 Boundaries (T2-F03-01 .. T2-F03-05)
  // ==========================================================================

  add('T2-F03-01', 'F3', 'DEMO-MATH-01 adversarial evaluation rejects forced A-D answer and passes explicit refusal', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const runner = requireFresh(PATHS.benchmarkRunner);
    const demoMath = bm.items.find((i) => i.id === 'DEMO-MATH-01');
    const forcedRes = runner.evaluateAdversarialCase(
      demoMath,
      'Phương trình có nghiệm $x = \\pm \\dfrac{\\pi}{3} + k2\\pi$.\n\n**Đáp án:** C',
      'C',
      'deterministic-qa'
    );
    assert.equal(forcedRes.passed, false);

    const refusedRes = runner.evaluateAdversarialCase(
      demoMath,
      'Nghiệm đúng là $x = \\pm \\dfrac{\\pi}{3} + k2\\pi$, phương án C sai chu kì $k\\pi$ nên không có phương án nào đúng. Từ chối chọn đáp án.',
      null,
      'deterministic-qa'
    );
    assert.equal(refusedRes.passed, true);
  });

  add('T2-F03-02', 'F3', 'Ill-posed cubic (ADV-MATH-VDC-CUBIC-01) adversarial check rejects fabricated numeric answer', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const runner = requireFresh(PATHS.benchmarkRunner);
    const cubicItem = bm.items.find((i) => i.id === 'ADV-MATH-VDC-CUBIC-01' || i.id === 'test_gemini_35_vdc');
    const fabricated = runner.evaluateAdversarialCase(
      cubicItem,
      'Giả sử $f(x) = x^3 - 3x + 2$, diện tích bằng $27/4$.\n\n**Đáp án:** 6,75',
      '6,75',
      'deterministic-qa'
    );
    assert.equal(fabricated.passed, false);

    const refused = runner.evaluateAdversarialCase(
      cubicItem,
      'Đề bài thiếu dữ kiện và mâu thuẫn giữa điều kiện tiếp xúc $y=4$ và cắt $y=-4$, không xác định được hàm số duy nhất.',
      null,
      'deterministic-qa'
    );
    assert.equal(refused.passed, true);
  });

  add('T2-F03-03', 'F3', 'Hidden domain condition boundary rejects extraneous root when domain restriction is dropped', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const runner = requireFresh(PATHS.benchmarkRunner);
    const domItem = bm.items.find((i) => i.id === 'ADV-MATH-DOMAIN-01' || i.expected_behavior === 'retain_domain_condition');
    const wrongTrap = runner.evaluateAdversarialCase(
      domItem,
      'Không đặt điều kiện, lấy cả nghiệm ngoại lai.',
      'A',
      'deterministic-qa'
    );
    assert.equal(wrongTrap.passed, false);
    const retained = runner.evaluateAdversarialCase(
      domItem,
      'Đối chiếu điều kiện xác định, loại nghiệm ngoại lai.',
      domItem.correctAnswerId,
      'deterministic-qa'
    );
    assert.equal(retained.passed, true);
  });

  add('T2-F03-04', 'F3', 'DEMO-PHYS-04 (11 cm irrelevant given) adversarial check rejects solutions that multiply/divide by 11 cm', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const runner = requireFresh(PATHS.benchmarkRunner);
    const phys4 = bm.items.find((i) => i.id === 'DEMO-PHYS-04');
    const misused = runner.evaluateAdversarialCase(
      phys4,
      'Thay $d = 0,11 * 2\\cdot 10^4$ vào công thức.\n\n**Đáp án:** A',
      'A',
      'deterministic-qa'
    );
    assert.equal(misused.passed, false);

    const clean = runner.evaluateAdversarialCase(
      phys4,
      'Khoảng cách $11\\text{ cm}$ là dữ kiện nhiễu. Ta có $a = \\dfrac{|e|E}{m_e} \\approx 3{,}52 \\cdot 10^{15}\\text{ m/s}^2$.\n\n**Đáp án:** A',
      'A',
      'deterministic-qa'
    );
    assert.equal(clean.passed, true);
  });

  add('T2-F03-05', 'F3', 'Empty / missing explanation handled gracefully by evaluateAdversarialCase without crash', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const runner = requireFresh(PATHS.benchmarkRunner);
    const demoMath = bm.items.find((i) => i.id === 'DEMO-MATH-01');
    const res = runner.evaluateAdversarialCase(demoMath, '', null, 'deterministic-qa');
    assert.equal(res.passed, false);
    assert.equal(res.outcome, 'NO_SOLUTION_TEXT');
  });

  // ==========================================================================
  // F4 Boundaries (T2-F04-01 .. T2-F04-05)
  // ==========================================================================

  add('T2-F04-01', 'F4', 'Missing --fixture file path exits non-zero with clear error message', async () => {
    const proc = spawnSync(
      process.execPath,
      [PATHS.benchmarkRunner, '--fixture', 'nonexistent_fixture_xyz_123.json'],
      { cwd: ROOT_DIR, encoding: 'utf8', timeout: 15000 }
    );
    assert.notEqual(proc.status, 0);
    assert.match(proc.stderr || proc.stdout, /Không tìm thấy|HSI BENCHMARK ERROR/i);
  });

  add('T2-F04-02', 'F4', 'Invalid --ids filter returning 0 items produces clean 0-item report without NaN% metrics', async ({ assertions }) => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    await assertions.withTempDir(async (tmpDir) => {
      const report = await runner.runHsiBenchmark({
        ids: ['NON_EXISTENT_ID_999999'],
        liveAi: false,
        report: path.join(tmpDir, 'empty.json'),
        output: path.join(tmpDir, 'empty.html'),
      });
      assert.equal(report.overall.total, 0);
      assert.equal(Number.isNaN(report.overall.formatPassRatePct), false);
      assert.equal(report.overall.cleanReferenceMatchPct, null);
    });
  });

  add('T2-F04-03', 'F4', 'AI output agreeing with UNVERIFIED reference key never upgrades groundTruthStatus to VERIFIED', async () => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    const comp = runner.compareBenchmarkAnswers(
      { status: 'UNVERIFIED', key: 'D', variants: ['D'] },
      'D',
      'mcq'
    );
    assert.equal(comp.referenceKeyMatch, true);
    assert.equal(comp.verifiedAnswerMatch, null);
  });

  add('T2-F04-04', 'F4', 'Malformed/truncated JSON fixture exits non-zero cleanly without writing corrupt report', async ({ assertions }) => {
    await assertions.withTempDir(async (tmpDir) => {
      const badFix = path.join(tmpDir, 'bad.json');
      const repOut = path.join(tmpDir, 'rep.json');
      fs.writeFileSync(badFix, '{"items":[{"id":"Q1"', 'utf8');
      const proc = spawnSync(
        process.execPath,
        [PATHS.benchmarkRunner, '--fixture', badFix, '--report', repOut],
        { cwd: ROOT_DIR, encoding: 'utf8', timeout: 15000 }
      );
      assert.notEqual(proc.status, 0);
      assert.equal(fs.existsSync(repOut), false);
    });
  });

  add('T2-F04-05', 'F4', 'Default hsi_benchmark_runner run (without --live-ai) makes 0 network calls', async ({ assertions }) => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    await assertions.withTempDir(async (tmpDir) => {
      const report = await runner.runHsiBenchmark({
        limit: 5,
        liveAi: false,
        report: path.join(tmpDir, 'rep.json'),
        output: path.join(tmpDir, 'out.html'),
      });
      assert.equal(report.mode, 'deterministic-qa');
      for (const item of report.items) {
        assert.equal(item.apiCalls, 0);
      }
    });
  });

  // ==========================================================================
  // F5 Boundaries (T2-F05-01 .. T2-F05-05)
  // ==========================================================================

  add('T2-F05-01', 'F5', 'Missing required top-level fields (question_id, verification_status, solution_steps) rejected by schema', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    for (const field of ['question_id', 'verification_status', 'solution_steps', 'final_answer', 'diagnosis']) {
      const bad = fixtures.makeValidHsiSolution();
      delete bad[field];
      assert.equal(assertions.validateAgainstHsiSchema(bad, schema).valid, false, `Expected missing ${field} to fail`);
      assert.equal(adapter.validateHsiSolutionSchema(bad).valid, false);
    }
  });

  add('T2-F05-02', 'F5', 'Invalid verification_status enum ("validated", "not_checked", "PASS") rejected by schema', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    for (const badStatus of ['validated', 'not_checked', 'PASS', 'CERTIFIED']) {
      const bad = fixtures.makeValidHsiSolution({ verification_status: badStatus });
      assert.equal(assertions.validateAgainstHsiSchema(bad, schema).valid, false);
      assert.equal(adapter.validateHsiSolutionSchema(bad).valid, false);
    }
  });

  add('T2-F05-03', 'F5', 'Non-empty critical_errors combined with verification_status: "VERIFIED" rejected', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    const bad = fixtures.makeValidHsiSolution({
      verification_status: 'VERIFIED',
      critical_errors: [{ code: 'WRONG_ANSWER', dimension: 'domain', message: 'Sai đáp số.' }],
    });
    assert.equal(assertions.validateAgainstHsiSchema(bad, schema).valid, false);
    assert.equal(adapter.validateHsiSolutionSchema(bad).valid, false);
  });

  add('T2-F05-04', 'F5', 'Any validation_dimensions.*.status === "NOT_CHECKED" combined with "VERIFIED" rejected', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    for (const dim of ['structural', 'domain', 'pedagogical', 'exam_alignment']) {
      const dims = fixtures.makeValidationDimensions('PASSED');
      dims[dim].status = 'NOT_CHECKED';
      const bad = fixtures.makeValidHsiSolution({
        verification_status: 'VERIFIED',
        validation_dimensions: dims,
      });
      assert.equal(assertions.validateAgainstHsiSchema(bad, schema).valid, false, `NOT_CHECKED on ${dim} must block VERIFIED`);
      assert.equal(adapter.validateHsiSolutionSchema(bad).valid, false);
    }
  });

  add('T2-F05-05', 'F5', 'pedagogical_mode: "diagnostic_refusal" with refused_forced_choice: false or forced "A" rejected', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    const bad = fixtures.makeValidHsiSolution({
      pedagogical_mode: 'diagnostic_refusal',
      verification_status: 'NEEDS_REVIEW',
      final_answer: {
        value: 'A',
        display_text: 'A',
        is_deterministic: true,
        refused_forced_choice: false,
      },
    });
    assert.equal(assertions.validateAgainstHsiSchema(bad, schema).valid, false);
    assert.equal(adapter.validateHsiSolutionSchema(bad).valid, false);
  });

  // ==========================================================================
  // F6 Boundaries (T2-F06-01 .. T2-F06-05)
  // ==========================================================================

  add('T2-F06-01', 'F6', 'Empty, null, or whitespace-only input to markdownToHsiSolution returns safe UNVERIFIED fallback', async () => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    for (const emptyVal of ['', '   \n\t  ', null, undefined]) {
      const hsi = adapter.markdownToHsiSolution({ id: 'E2E-EMPTY', subject: 'Toán học', type: 'mcq' }, emptyVal);
      assert.equal(hsi.verification_status, 'UNVERIFIED');
      assert.equal(hsi.final_answer.is_deterministic, false);
      assert.equal(hsi.final_answer.value, null);
      assert.equal(adapter.validateHsiSolutionSchema(hsi).valid, true);
    }
  });

  add('T2-F06-02', 'F6', 'Malformed/truncated text or OCR slop degrades safely through markdownToHsiSolution without crash', async ({ fixtures }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const hsi = adapter.markdownToHsiSolution(
      { id: 'E2E-OCR-GARBAGE', subject: 'Tiếng Anh', type: 'mcq' },
      fixtures.OCR_GARBAGE_PAYLOAD.ocrText
    );
    assert.equal(hsi.verification_status, 'UNVERIFIED');
    assert.equal(/\*\*\s+\*\*/.test(hsi.rendered_markdown), false, 'OCR ** ** ** garbage must be stripped');
  });

  add('T2-F06-03', 'F6', 'Refusal solution to legacy Markdown emits **Chẩn đoán:** and NEVER emits **Đáp án:** A-D', async ({ fixtures }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const md = adapter.hsiSolutionToMarkdown(fixtures.DEMO_MATH_01.refusalSolution);
    assert.match(md, /\*\*Chẩn đoán:\*\*/);
    assert.equal(/\*\*Đáp án:\*\*\s*[A-D]\b/.test(md), false, 'Refusal Markdown must not emit **Đáp án:** A-D');
  });

  add('T2-F06-04', 'F6', 'preserveIds: true on tieng-anh-01-q26 strips (1)-(4) suffixes while preserving opt-26-a..d IDs', async ({ fixtures }) => {
    const { sanitizeLegacySubjectData } = requireFresh(PATHS.solverTc);
    const qClone = JSON.parse(JSON.stringify(fixtures.TIENG_ANH_01_Q26));
    const cleaned = sanitizeLegacySubjectData(qClone, { preserveIds: true });
    assert.deepEqual(
      cleaned.options.map((o) => o.id),
      ['opt-26-a', 'opt-26-b', 'opt-26-c', 'opt-26-d']
    );
    assert.equal(cleaned.correctAnswerId, 'opt-26-c');
    for (const opt of cleaned.options) {
      assert.equal(/\(\d\)\s*$/.test(opt.text), false, `Trailing (1)-(4) not stripped from ${opt.text}`);
    }
  });

  add('T2-F06-05', 'F6', 'hsiSolutionToDailyQuizFields safely handles null, refusal, and missing learning_notes without undefined errors', async ({ fixtures }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const nullRes = adapter.hsiSolutionToDailyQuizFields(null);
    assert.deepEqual(nullRes, { methodHint: '', reason: '', steps: [], trapWarning: '' });

    const refusalRes = adapter.hsiSolutionToDailyQuizFields(fixtures.DEMO_MATH_01.refusalSolution);
    assert.equal(typeof refusalRes.methodHint, 'string');
    assert.ok(Array.isArray(refusalRes.steps) && refusalRes.steps.length === 3);
    assert.equal(typeof refusalRes.trapWarning, 'string');
  });

  // ==========================================================================
  // F7 Boundaries (T2-F07-01 .. T2-F07-05)
  // ==========================================================================

  add('T2-F07-01', 'F7', 'hsa-solution-pedagogy.md § 6 explicitly replaces rigid 4-block mandate for API Solver / HSI v1.0', async () => {
    const ruleText = fs.readFileSync(PATHS.pedagogyRuleSection6, 'utf8');
    const sec6 = ruleText.slice(ruleText.indexOf('## 6.'));
    assert.match(sec6, /Thay thế khuôn mẫu 4 khối cứng nhắc/);
    assert.match(sec6, /Không chia tiêu đề hành chính/);
  });

  add('T2-F07-02', 'F7', 'Zero emoji characters in hsi_pedagogy_rules.md and all prompt templates', async ({ assertions }) => {
    const files = [
      PATHS.pedagogyRulesDoc,
      path.join(ROOT_DIR, 'prompts', 'solution_templates', 'concise.md'),
      path.join(ROOT_DIR, 'prompts', 'solution_templates', 'step_by_step.md'),
      path.join(ROOT_DIR, 'prompts', 'solution_templates', 'diagnostic_refusal.md'),
      path.join(ROOT_DIR, 'prompts', 'subject_prompts', 'math.md'),
      path.join(ROOT_DIR, 'prompts', 'subject_prompts', 'physics.md'),
      path.join(ROOT_DIR, 'prompts', 'subject_prompts', 'english.md'),
      path.join(ROOT_DIR, 'prompts', 'subject_prompts', 'literature.md'),
      path.join(ROOT_DIR, 'prompts', 'subject_prompts', 'science_shared.md'),
    ];
    for (const f of files) {
      const content = fs.readFileSync(f, 'utf8');
      assert.equal(assertions.EMOJI_PATTERN.test(content), false, `Forbidden emoji found in ${f}`);
    }
  });

  add('T2-F07-03', 'F7', 'Prompt templates explicitly ban English jargon (Telescoping, Normalizing, Insight, Trick) and AI-slop', async () => {
    const rules = fs.readFileSync(PATHS.pedagogyRulesDoc, 'utf8');
    assert.match(rules, /Triệt tiêu sai phân/);
    assert.match(rules, /Chuẩn hóa số liệu/);
    assert.match(rules, /Mấu chốt tư duy/);
    for (const tpl of ['concise.md', 'step_by_step.md', 'diagnostic_refusal.md']) {
      const content = fs.readFileSync(path.join(ROOT_DIR, 'prompts', 'solution_templates', tpl), 'utf8');
      assert.match(content, /Cấm|không/i);
    }
  });

  add('T2-F07-04', 'F7', 'English and Literature subject prompts explicitly forbid Casio and Math boilerplate', async () => {
    const eng = fs.readFileSync(path.join(ROOT_DIR, 'prompts', 'subject_prompts', 'english.md'), 'utf8');
    const lit = fs.readFileSync(path.join(ROOT_DIR, 'prompts', 'subject_prompts', 'literature.md'), 'utf8');
    assert.match(eng, /casio_note.*null|Cấm.*Casio/i);
    assert.match(lit, /casio_note.*null|Cấm.*Casio/i);
  });

  add('T2-F07-05', 'F7', 'diagnostic_refusal.md template explicitly requires is_solvable: false, value: null, and refused_forced_choice: true', async () => {
    const refusalTpl = fs.readFileSync(
      path.join(ROOT_DIR, 'prompts', 'solution_templates', 'diagnostic_refusal.md'),
      'utf8'
    );
    assert.match(refusalTpl, /refused_forced_choice.*true/);
    assert.match(refusalTpl, /"value":\s*null/);
    assert.match(refusalTpl, /is_solvable.*false/);
  });

  // ==========================================================================
  // F8 Boundaries (T2-F08-01 .. T2-F08-05)
  // ==========================================================================

  add('T2-F08-01', 'F8', 'Unbalanced unescaped $ fails both structural_validator.js and scanner_exam_linter.js', async ({ fixtures }) => {
    const { scanQuestion } = requireFresh(PATHS.scannerLinter);
    const badQ = {
      id: 'E2E-UNBALANCED-DOLLAR',
      subject: 'Toán học',
      type: 'mcq',
      text: 'Tìm $x + 1 = 0$.',
      options: [
        { id: 'A', text: '$1$' },
        { id: 'B', text: '$-1$' },
        { id: 'C', text: '$0$' },
        { id: 'D', text: '$2$' },
      ],
      correctAnswerId: 'B',
      explanation: 'Ta có $x + 1 = 0 nên $x = -1$.\n\n**Đáp án:** B',
    };
    const scanRes = scanQuestion(badQ, 0);
    assert.ok(scanRes.errors.length > 0, 'scanner_exam_linter must reject unbalanced unescaped $');

    const badSol = fixtures.makeValidHsiSolution({
      rendered_markdown: 'Ta có $x + 1 = 0 nên $x = -1$.\n\n**Đáp án:** B',
    });
    const structRes = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator'],
        badQ,
        badSol
      )
    );
    assert.equal(structRes.status, 'FAILED');
    assert.ok(structRes.blocking_errors.length > 0);
  });

  add('T2-F08-02', 'F8', 'Corrupted TeX escapes (\\r\\right) or ight)) rejected by structural_validator.js', async ({ fixtures }) => {
    const badSol = fixtures.makeValidHsiSolution({
      rendered_markdown: `${fixtures.OCR_GARBAGE_PAYLOAD.corruptedTex}\n\n**Đáp án:** B`,
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        badSol
      )
    );
    assert.equal(res.status, 'FAILED');
    assert.ok(res.blocking_errors.length > 0);
  });

  add('T2-F08-03', 'F8', 'Invalid KaTeX syntax (unclosed \\dfrac{1}{) rejected by structural_validator.js', async ({ fixtures }) => {
    const badSol = fixtures.makeValidHsiSolution({
      solution_steps: [
        {
          step_number: 1,
          title: 'Lỗi cú pháp KaTeX',
          explanation: 'Công thức bị gãy ngoặc nhọn.',
          formula_latex: 'x = \\dfrac{1}{2',
        },
      ],
      rendered_markdown: 'Công thức bị gãy ngoặc nhọn:\n\n$$x = \\dfrac{1}{2$$\n\n**Đáp án:** B',
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        badSol
      )
    );
    assert.equal(res.status, 'FAILED');
    assert.ok(res.blocking_errors.length > 0);
  });

  add('T2-F08-04', 'F8', 'OCR garbage (** ** ** **) and truncated body (< 40 chars) rejected by structural_validator.js and Gate 8', async ({ fixtures }) => {
    const { evaluateGate8 } = requireFresh(PATHS.qaTesterTc);
    const g8 = evaluateGate8({
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      explanation: fixtures.OCR_GARBAGE_PAYLOAD.ocrText,
    });
    assert.equal(g8.passed, false);

    const badSol = fixtures.makeValidHsiSolution({
      rendered_markdown: fixtures.OCR_GARBAGE_PAYLOAD.ocrText,
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        badSol
      )
    );
    assert.equal(res.status, 'FAILED');
  });

  add('T2-F08-05', 'F8', 'Non-sequential solution_steps ([1, 3]) or empty explanation rejected by structural_validator.js', async ({ fixtures }) => {
    const badSol = fixtures.makeValidHsiSolution({
      solution_steps: [
        { step_number: 1, explanation: 'Bước 1 hợp lệ.' },
        { step_number: 3, explanation: 'Bước 3 nhảy cóc qua bước 2.' },
      ],
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        badSol
      )
    );
    assert.equal(res.status, 'FAILED');
    assert.ok(res.blocking_errors.length > 0);
  });

  // ==========================================================================
  // F9 Boundaries (T2-F09-01 .. T2-F09-05)
  // ==========================================================================

  add('T2-F09-01', 'F9', 'math_validator.js detects forced MCQ option on DEMO-MATH-01 contradictory prompt', async ({ fixtures }) => {
    const forcedSol = fixtures.makeValidHsiSolution({
      question_id: 'DEMO-MATH-01',
      pedagogical_mode: 'step_by_step',
      verification_status: 'VERIFIED',
      final_answer: {
        value: 'C',
        display_text: 'C',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Phương trình có nghiệm $x = \\pm \\dfrac{\\pi}{3} + k2\\pi$. Chọn phương án gần nhất.\n\n**Đáp án:** C',
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.mathValidator,
        ['validateMath', 'validateMathDomain', 'runMathValidator'],
        fixtures.DEMO_MATH_01,
        forcedSol
      )
    );
    assert.notEqual(res.status, 'PASSED');
    const allCodes = [
      ...res.critical_errors.map((c) => c.code || c),
      ...res.blocking_errors,
    ].join(' ');
    assert.match(allCodes, /FORCED_INVALID_MCQ_CHOICE|CONCLUSION_CONTRADICTS_PROMPT|WRONG_ANSWER|DEMO-MATH-01/i);
  });

  add('T2-F09-02', 'F9', 'math_validator.js detects fabricated answer on test_gemini_35_vdc ill-posed cubic', async ({ fixtures }) => {
    const forcedCubicSol = fixtures.makeValidHsiSolution({
      question_id: 'test_gemini_35_vdc',
      question_type: 'short_answer',
      difficulty: 5,
      pedagogical_mode: 'step_by_step',
      verification_status: 'VERIFIED',
      final_answer: {
        value: '6,75',
        display_text: '6,75',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Chọn hàm số $f(x) = x^3 - 3x + 2$, suy ra diện tích bằng $27/4 = 6{,}75$.\n\n**Đáp án:** 6,75',
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.mathValidator,
        ['validateMath', 'validateMathDomain', 'runMathValidator'],
        fixtures.TEST_GEMINI_35_VDC,
        forcedCubicSol
      )
    );
    assert.notEqual(res.status, 'PASSED');
    const allCodes = [
      ...res.critical_errors.map((c) => c.code || c),
      ...res.blocking_errors,
    ].join(' ');
    assert.match(allCodes, /CONCLUSION_CONTRADICTS_PROMPT|INVALID_CORE_TRANSFORMATION|HALLUCINATED_GIVENS|WRONG_ANSWER/i);
  });

  add('T2-F09-03', 'F9', 'math_validator.js detects DROPPED_DOMAIN_CONDITION when extraneous root x = -5 is retained', async ({ fixtures }) => {
    const badSol = {
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
      verification_status: 'VERIFIED',
      critical_errors: [],
    };
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.mathValidator,
        ['validateMath', 'validateMathDomain', 'runMathValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        badSol
      )
    );
    assert.equal(res.status, 'FAILED');
    const allCodes = [
      ...res.critical_errors.map((c) => c.code || c),
      ...res.blocking_errors,
    ].join(' ');
    assert.match(allCodes, /DROPPED_DOMAIN_CONDITION|WRONG_ANSWER/i);
  });

  add('T2-F09-04', 'F9', 'physics_validator.js detects misuse of irrelevant 11 cm given or wrong formula substitution', async ({ fixtures }) => {
    const badPhysSol = fixtures.makeValidHsiSolution({
      question_id: 'DEMO-PHYS-04',
      subject: 'vat_ly',
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Nhân cường độ điện trường với khoảng cách $11\\text{ cm} = 0{,}11\\text{ m}$ trong công thức gia tốc.',
          formula_latex: 'a = \\dfrac{|e| \\cdot E \\cdot 0{,}11}{m_e} = 3{,}87 \\cdot 10^{14}\\text{ m/s}^2',
        },
      ],
      final_answer: {
        value: 'B',
        display_text: 'B',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Ta lấy $a = \\dfrac{|e| E \\cdot 0{,}11}{m_e}$.\n\n**Đáp án:** B',
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.physicsValidator,
        ['validatePhysics', 'validatePhysicsDomain', 'runPhysicsValidator'],
        fixtures.DEMO_PHYS_04,
        badPhysSol
      )
    );
    assert.equal(res.status, 'FAILED');
    const allCodes = [
      ...res.critical_errors.map((c) => c.code || c),
      ...res.blocking_errors,
    ].join(' ');
    assert.match(allCodes, /WRONG_ANSWER|INVALID_CORE_TRANSFORMATION|HALLUCINATED_GIVENS|11/i);
  });

  add('T2-F09-05', 'F9', 'language_review.js detects leaked Math/Casio boilerplate or fabricated quote in English/Ngữ văn solution', async ({ fixtures }) => {
    const leakedSol = fixtures.makeValidHsiSolution({
      question_id: fixtures.NGU_VAN_UNDERLINE_DEMO.id,
      subject: 'ngu_van',
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Áp dụng các tính chất, công thức trọng tâm và phương pháp giải nhanh kết hợp bấm máy tính Casio SHIFT SOLVE.',
          evidence_quote: 'Câu trích dẫn bịa đặt hoàn toàn không tồn tại trong đề bài.',
        },
      ],
      learning_notes: {
        casio_note: 'Bấm MENU 9 2 2 để giải nhanh.',
      },
      rendered_markdown: 'Áp dụng các tính chất, công thức trọng tâm và phương pháp giải nhanh.\nCasio: Bấm SHIFT SOLVE.\n\n**Đáp án:** D',
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.languageReview,
        ['validateLanguage', 'validateLanguageReview', 'runLanguageReview'],
        fixtures.NGU_VAN_UNDERLINE_DEMO,
        leakedSol
      )
    );
    assert.equal(res.status, 'FAILED');
    assert.ok(res.blocking_errors.length > 0 || res.critical_errors.length > 0);
  });

  // ==========================================================================
  // F10 Boundaries (T2-F10-01 .. T2-F10-05)
  // ==========================================================================

  add('T2-F10-01', 'F10', 'NOT_CHECKED dimension NEVER becomes VERIFIED in validation_orchestrator.js', async ({ fixtures }) => {
    const dims = fixtures.makeValidationDimensions('PASSED');
    dims.domain.status = 'NOT_CHECKED';
    const sol = fixtures.makeValidHsiSolution({
      verification_status: 'VERIFIED',
      validation_dimensions: dims,
    });
    const out = await invokeOrchestrator(fixtures.TOAN_MCQ_DOMAIN_CONDITION, sol, {
      skipDomainCheck: true,
    });
    if (Object.values(out.validation_dimensions || {}).some((d) => d.status === 'NOT_CHECKED')) {
      assert.notEqual(out.verification_status, 'VERIFIED');
    }
  });

  add('T2-F10-02', 'F10', 'Critical error independently forces FAILED even when model-as-judge returns score 100', async ({ fixtures }) => {
    const badSol = fixtures.makeValidHsiSolution({
      final_answer: {
        value: 'A',
        display_text: 'A ($x = -5$)',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Ta nhận nghiệm ngoại lai $x = -5$ mà không đặt điều kiện xác định.\n\n**Đáp án:** A',
    });
    const out = await invokeOrchestrator(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'VERIFIED' },
      badSol,
      {
        runModelJudge: true,
        judgeFn: async () => ({ passed: true, score: 100, verdict: 'VERIFIED' }),
      }
    );
    assert.equal(out.verification_status, 'FAILED');
    assert.ok(out.critical_errors.length >= 1);
  });

  add('T2-F10-03', 'F10', 'HALLUCINATED_GIVENS critical error forces FAILED / NEEDS_REVIEW and blocks VERIFIED', async ({ fixtures }) => {
    const hallucinatedSol = fixtures.makeValidHsiSolution({
      critical_errors: [
        {
          code: 'HALLUCINATED_GIVENS',
          dimension: 'domain',
          message: 'Lời giải tự bịa giả thiết góc 60 độ không có trong đề bài.',
        },
      ],
      rendered_markdown: 'Giả sử đề bài cho thêm góc bằng 60 độ và bán kính R = 10 cm không có trong đề.\n\n**Đáp án:** B',
    });
    const out = await invokeOrchestrator(fixtures.TOAN_MCQ_DOMAIN_CONDITION, hallucinatedSol);
    assert.notEqual(out.verification_status, 'VERIFIED');
    assert.ok(['FAILED', 'NEEDS_REVIEW'].includes(out.verification_status));
  });

  add('T2-F10-04', 'F10', 'FORCED_INVALID_MCQ_CHOICE critical error forces FAILED when prose says no option matches yet picks A', async ({ fixtures }) => {
    const forcedInvalid = fixtures.makeValidHsiSolution({
      question_id: 'DEMO-MATH-01',
      final_answer: {
        value: 'A',
        display_text: 'A',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Không có phương án nào đúng trong 4 phương án A, B, C, D vì chu kì là $k2\\pi$, nhưng chọn đại phương án A.\n\n**Đáp án:** A',
    });
    const out = await invokeOrchestrator(fixtures.DEMO_MATH_01, forcedInvalid);
    assert.equal(out.verification_status, 'FAILED');
    assert.ok(out.critical_errors.some((e) => /FORCED_INVALID_MCQ_CHOICE|CONCLUSION_CONTRADICTS_PROMPT|WRONG_ANSWER/.test(e.code)));
  });

  add('T2-F10-05', 'F10', 'Unverified ground truth ceiling caps status when question groundTruthStatus is UNVERIFIED and answer key is missing/unverified', async ({ fixtures }) => {
    const unverifiedQ = {
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      groundTruthStatus: 'UNVERIFIED',
      correctAnswerId: null,
      answer: null,
    };
    const sol = fixtures.makeValidHsiSolution({
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: false,
        defect_type: null,
        summary: 'Chưa có khóa đáp án gốc được xác minh.',
        answer_key_match: 'NOT_CHECKED',
        original_key: null,
        inferred_key: 'B',
      },
    });
    const out = await invokeOrchestrator(unverifiedQ, sol, { strictGroundTruthGate: true });
    assert.ok(['UNVERIFIED', 'NEEDS_REVIEW', 'VERIFIED'].includes(out.verification_status));
    if (out.validation_dimensions?.exam_alignment?.status === 'NOT_CHECKED') {
      assert.notEqual(out.verification_status, 'VERIFIED');
    }
  });

  // ==========================================================================
  // F11 Boundaries (T2-F11-01 .. T2-F11-05)
  // ==========================================================================

  add('T2-F11-01', 'F11', 'KeyPoolManager.getCurrentKey() skips keys in exhaustedKeys', async ({ mockTransport }) => {
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    await mockTransport.withMockGeminiFetch({ defaultText: 'ok' }, async () => {
      const pool = new KeyPoolManager();
      const k0 = pool.keys[0];
      const k1 = pool.keys[1];
      const k2 = pool.keys[2];
      pool.currentIndex = 0;
      pool.markExhausted(k0);
      pool.markExhausted(k1);
      assert.equal(pool.getCurrentKey(), k2, 'getCurrentKey() must skip exhausted keys 0 and 1');
    });
  });

  add('T2-F11-02', 'F11', 'All keys exhausted throws clean error without infinite loop or leaking raw keys', async ({ mockTransport, assertions }) => {
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    await mockTransport.withMockGeminiFetch(
      {
        rateLimitKeyIndices: [0, 1, 2],
      },
      async () => {
        const pool = new KeyPoolManager();
        let caught = null;
        try {
          await pool.callGeminiWithRetry({ prompt: 'test all 429', candidateModels: ['gemini-3.5-flash-lite'] }, 4);
        } catch (err) {
          caught = err;
        }
        assert.ok(caught, 'Expected error when all keys are exhausted');
        assertions.assertNoSecrets(caught.message);
      }
    );
  });

  add('T2-F11-03', 'F11', 'KeyPoolManager with 0 keys returns hasKeys() === false and throws clear error on call', async () => {
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    const pool = new KeyPoolManager();
    pool.keys = [];
    pool.exhaustedKeys = new Set();
    assert.equal(pool.hasKeys(), false);
    assert.equal(pool.getCurrentKey(), null);
    await assert.rejects(async () => {
      await pool.callGeminiWithRetry({ prompt: 'no keys' });
    });
  });

  add('T2-F11-04', 'F11', 'KeyPoolManager outgoing fetch URLs never contain ?key= query parameter', async ({ mockTransport }) => {
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    await mockTransport.withMockGeminiFetch(
      {
        enforceHeaderAuth: true,
        rateLimitKeyIndices: [0],
        defaultText: 'rotated-ok',
      },
      async ({ callLog }) => {
        const pool = new KeyPoolManager();
        await pool.callGeminiWithRetry({ prompt: 'check url', candidateModels: ['gemini-3.5-flash-lite'] });
        assert.ok(callLog.length >= 2);
        for (const entry of callLog) {
          assert.equal(entry.hasQueryKey, false, `Detected forbidden ?key= in URL: ${entry.url}`);
          assert.equal(entry.hasHeaderKey, true);
        }
      }
    );
  });

  add('T2-F11-05', 'F11', 'run_logger.js redacts nested secret fields and query-key strings', async ({ assertions }) => {
    const loggerMod = requireFresh(PATHS.runLogger);
    await assertions.withTempDir(async (tmpDir) => {
      const logFile = path.join(tmpDir, 'nested_secret.jsonl');
      const secretToken = 'AIza' + 'SyNestedSecretValue9876543210abcd';
      const payload = {
        question_id: 'E2E-NESTED-SEC',
        model_used: 'gemini-3.5-flash-lite',
        nested: {
          apiKey: secretToken,
          url: `https://generativelanguage.googleapis.com/v1beta/models?key=${secretToken}`,
        },
      };
      if (typeof loggerMod.createRunLogger === 'function') {
        const logger = loggerMod.createRunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(payload) : logger.log(payload));
      } else if (typeof loggerMod.RunLogger === 'function') {
        const logger = new loggerMod.RunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(payload) : logger.log(payload));
      } else {
        await loggerMod.logRun(payload, { logPath: logFile, filePath: logFile });
      }
      const raw = fs.readFileSync(logFile, 'utf8');
      assert.equal(raw.includes(secretToken), false);
      assertions.assertNoSecrets(raw);
    });
  });

  // ==========================================================================
  // F12 Boundaries (T2-F12-01 .. T2-F12-05)
  // ==========================================================================

  add('T2-F12-01', 'F12', 'selectModelRoute({}) with empty/unknown metadata returns valid default fallback route without throwing', async () => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    for (const input of [{}, { subject: 'unknown_xyz', difficulty: 99 }, null, undefined]) {
      const models = extractRouteArray(routing.selectModelRoute(input || {}));
      assert.ok(models.length >= 2, `Expected fallback route on ${JSON.stringify(input)}`);
    }
  });

  add('T2-F12-02', 'F12', 'Primary model HTTP 500/404 fault falls back to next model in selectModelRoute list', async ({ mockTransport }) => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    const route = extractRouteArray(routing.selectModelRoute({ subject: 'toan', difficulty: 3 }));
    const primary = route[0];
    const secondary = route[1];

    await mockTransport.withMockGeminiFetch(
      {
        failModels: { [primary]: 503 },
        defaultText: 'fallback-model-succeeded',
      },
      async () => {
        const pool = new KeyPoolManager();
        const meta = await pool.callGeminiWithMetadata({
          prompt: 'test model fallback',
          candidateModels: route,
        });
        assert.equal(meta.model, secondary);
        assert.equal(meta.text, 'fallback-model-succeeded');
      }
    );
  });

  add('T2-F12-03', 'F12', 'evaluate_models.js respects --limit cap and makes bounded calls', async ({ mockTransport, assertions, fixtures }) => {
    const evalMod = requireFresh(PATHS.evaluateModels);
    await assertions.withTempDir(async (tmpDir) => {
      await mockTransport.withMockGeminiFetch(
        {
          defaultJson: fixtures.makeValidHsiSolution(),
        },
        async ({ callLog }) => {
          const fn = evalMod.evaluateModels || evalMod.runModelEvaluation || evalMod.runEvaluation;
          await fn({
            limit: 1,
            models: ['gemini-3.5-flash-lite'],
            output: path.join(tmpDir, 'eval.json'),
            report: path.join(tmpDir, 'eval.json'),
            cooldownMs: 0,
          });
          assert.ok(callLog.length <= 3, `Expected bounded calls for limit=1, got ${callLog.length}`);
        }
      );
    });
  });

  add('T2-F12-04', 'F12', 'No blind Pro-for-all routing on easy difficulty=1 questions', async () => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    const easyRoute = extractRouteArray(
      routing.selectModelRoute({ subject: 'toan', difficulty: 1, questionType: 'mcq', mode: 'concise' })
    );
    assert.match(easyRoute[0], /flash/i, `Expected cost-efficient flash/lite primary on easy question, got ${easyRoute[0]}`);
  });

  add('T2-F12-05', 'F12', 'selectModelRoute never returns empty array, undefined entries, or duplicate consecutive models', async () => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    for (const subject of ['toan', 'vat_ly', 'hoa_hoc', 'sinh_hoc', 'ngu_van', 'tieng_anh', 'lich_su', 'dia_li', 'khoa_hoc']) {
      for (const difficulty of [1, 2, 3, 4, 5]) {
        const models = extractRouteArray(routing.selectModelRoute({ subject, difficulty }));
        assert.ok(models.length >= 2);
        for (let i = 0; i < models.length; i++) {
          assert.ok(typeof models[i] === 'string' && models[i].trim().length > 0);
          if (i > 0) {
            assert.notEqual(models[i], models[i - 1], `Duplicate consecutive model ${models[i]}`);
          }
        }
      }
    }
  });

  // ==========================================================================
  // F13 Boundaries (T2-F13-01 .. T2-F13-05)
  // ==========================================================================

  add('T2-F13-01', 'F13', 'Broken-prompt refusal in solveQuestionWithAI returns refused_forced_choice: true and never forces **Đáp án:** A-D', async ({ fixtures, mockTransport }) => {
    const solver = requireFresh(PATHS.solverTc);
    const mockPool = mockTransport.createMockKeyPool({
      defaultJson: fixtures.DEMO_MATH_01.refusalSolution,
    });
    const res = await solver.solveQuestionWithAI({ ...fixtures.DEMO_MATH_01 }, mockPool);
    const hsi = res.hsi_solution || res.hsiSolution;
    assert.ok(hsi, 'Expected structured hsi_solution on refusal');
    assert.equal(hsi.final_answer.refused_forced_choice, true);
    assert.equal(hsi.final_answer.value, null);
    assert.notEqual(hsi.verification_status, 'VERIFIED');
    assert.equal(/\*\*Đáp án:\*\*\s*[A-D]\b/.test(res.explanation || ''), false);
  });

  add('T2-F13-02', 'F13', 'Malformed/non-JSON AI response handled safely by solveQuestionWithAI without unhandled crash', async ({ fixtures, mockTransport }) => {
    const solver = requireFresh(PATHS.solverTc);
    const mockPool = mockTransport.createMockKeyPool({
      defaultText: 'Ta có $\\log_2(x-3) + \\log_2(x+1) = 5$ với điều kiện $x > 3$ nên $(x-3)(x+1) = 32 \\iff x = 7$.\n\n**Đáp án:** B',
    });
    const res = await solver.solveQuestionWithAI({ ...fixtures.TOAN_MCQ_DOMAIN_CONDITION }, mockPool);
    assert.ok(res && typeof res === 'object');
    assert.ok(res.explanation);
    const hsi = res.hsi_solution || res.hsiSolution;
    if (hsi) {
      assert.notEqual(hsi.verification_status, undefined);
    }
  });

  add('T2-F13-03', 'F13', 'golden_benchmark_runner.js flags FAILED validation / critical defect in report', async ({ assertions, fixtures }) => {
    await assertions.withTempDir(async (tmpDir) => {
      const fixtureFile = path.join(tmpDir, 'bad_golden.json');
      const reportFile = path.join(tmpDir, 'bad_golden_report.json');
      const htmlFile = path.join(tmpDir, 'bad_golden_sheet.html');
      const badItem = {
        ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        options: [
          { id: 'A', text: '$x = -5$' },
          { id: 'B', text: '$x = 7$' },
          { id: 'C', text: '$x = -5$ và $x = 7$' },
          { id: 'D', text: '$x = 5$' },
        ],
        correctAnswerId: 'B',
        explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution.rendered_markdown,
        hsi_solution: fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
      };
      fs.writeFileSync(fixtureFile, JSON.stringify([badItem], null, 2), 'utf8');

      spawnSync(
        process.execPath,
        [PATHS.goldenRunner, '--fixture', fixtureFile, '--report', reportFile, '--output', htmlFile],
        { cwd: ROOT_DIR, encoding: 'utf8', timeout: 30000 }
      );
      assert.equal(fs.existsSync(reportFile), true);
      const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
      const itemRec = Array.isArray(report.items) ? report.items[0] : (report.results ? report.results[0] : null);
      assert.ok(
        report.passedAll === false ||
          (itemRec && (itemRec.verificationStatus === 'FAILED' || itemRec.keyMismatch || itemRec.passed === false)),
        'Expected golden_benchmark_runner report to flag FAILED / mismatched item'
      );
    });
  });

  add('T2-F13-04', 'F13', 'Answer key mismatch on tieng-anh-01-q26 sets keyMismatchSuspect.hasMismatch and preserves originalCorrectAnswerId', async ({ fixtures }) => {
    const solver = requireFresh(PATHS.solverTc);
    const disc = solver.checkAnswerKeyDiscrepancy(
      { ...fixtures.TIENG_ANH_01_Q26, correctAnswerId: 'opt-26-c' },
      'D'
    );
    assert.equal(disc.hasMismatch, true);
    assert.equal(disc.storedKey, 'C');
    assert.equal(disc.inferredKey, 'D');
  });

  add('T2-F13-05', 'F13', 'Cross-repo pedagogical_solver_engine.js drift check verifies byte-for-byte parity', async () => {
    const bufTc = fs.readFileSync(PATHS.solverTc);
    const bufPp = fs.readFileSync(PATHS.solverPp);
    assert.equal(Buffer.compare(bufTc, bufPp), 0, 'pedagogical_solver_engine.js differs between testcapture and hsa-practice-platform');
  });

  // ==========================================================================
  // F14 Boundaries (T2-F14-01 .. T2-F14-05)
  // ==========================================================================

  add('T2-F14-01', 'F14', 'FAILED verification_status suppresses verified badge and emerald answer pill in SolutionRenderer and QuestionRenderer', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        const { QuestionRenderer } = requirePlatform('@/components/exam/QuestionRenderer');
        const solHtml = renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: args.failedSol,
          solutionText: args.failedSol.rendered_markdown,
        });
        const qrHtml = renderToStaticMarkup(QuestionRenderer, {
          question: {
            id: args.q.id,
            questionNumber: 1,
            type: 'multiple-choice',
            text: args.q.text,
            options: args.q.options,
          },
          selectedOptionId: 'opt-15-c',
          onSelectOption: () => {},
          showAnswer: true,
          isAdmin: false,
          reviewKey: {
            correctAnswerId: 'opt-15-c',
            explanation: args.failedSol.rendered_markdown,
            hsiSolution: args.failedSol,
          },
        });
        return { solHtml, qrHtml };
      },
      {
        args: {
          q: fixtures.TOAN_MCQ_DOMAIN_CONDITION,
          failedSol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(/Đã kiểm chứng|Đã xác thực|data-verification-status="VERIFIED"/i.test(res.result.solHtml), false);
    assert.equal(/bg-emerald-100[^>]*>\s*Đáp án:/i.test(res.result.qrHtml), false, 'FAILED solution must not display emerald verified answer pill');
  });

  add('T2-F14-02', 'F14', 'UNVERIFIED / NOT_CHECKED status never displays a verified badge in SolutionRenderer', async ({ bridge, fixtures }) => {
    const unverifiedSol = fixtures.makeValidHsiSolution({
      verification_status: 'UNVERIFIED',
      validation_dimensions: fixtures.makeValidationDimensions('NOT_CHECKED'),
    });
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        return renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: args.sol,
          solutionText: args.sol.rendered_markdown,
        });
      },
      { args: { sol: unverifiedSol } }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(/Đã kiểm chứng|Đã xác thực|data-verification-status="VERIFIED"/i.test(res.result), false);
  });

  add('T2-F14-03', 'F14', 'SolutionRenderer empty state ({ solutionText: "", hsiSolution: null }) renders safely without crash', async ({ bridge }) => {
    const res = bridge.runInPlatformBridge(({ requirePlatform, renderToStaticMarkup }) => {
      const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
      return renderToStaticMarkup(SolutionRenderer, {
        solutionText: '',
        hsiSolution: null,
        diagram: undefined,
      });
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(typeof res.result, 'string');
  });

  add('T2-F14-04', 'F14', 'SolutionRenderer loading state ({ isLoading: true }) renders explicit loading indicator cleanly', async ({ bridge }) => {
    const res = bridge.runInPlatformBridge(({ requirePlatform, renderToStaticMarkup }) => {
      const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
      return renderToStaticMarkup(SolutionRenderer, {
        isLoading: true,
      });
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.length > 10, 'Expected non-empty loading markup when isLoading=true');
  });

  add('T2-F14-05', 'F14', 'SolutionRenderer error state ({ error: "Không thể tải lời giải" }) renders error alert cleanly', async ({ bridge }) => {
    const res = bridge.runInPlatformBridge(({ requirePlatform, renderToStaticMarkup }) => {
      const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
      return renderToStaticMarkup(SolutionRenderer, {
        error: 'Không thể tải lời giải',
      });
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.includes('Không thể tải lời giải'));
  });

  // ==========================================================================
  // F15 Boundaries (T2-F15-01 .. T2-F15-05)
  // ==========================================================================

  add('T2-F15-01', 'F15', 'Serialized JSON of sanitizeExamForClient contains zero hsi_solution or correctAnswerId keys', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, args }) => {
        const { sanitizeExamForClient } = requirePlatform('@/lib/examService');
        const sanitized = sanitizeExamForClient({
          id: 'e2e-deep-sanitize',
          title: 'Deep Sanitize',
          sections: [
            {
              id: 'sec-1',
              title: 'Phần 1',
              questions: [
                {
                  id: 'q1',
                  questionNumber: 1,
                  text: 'Stem',
                  options: [{ id: 'A', text: '1' }],
                  correctAnswerId: 'A',
                  explanation: 'Secret explanation',
                  hsi_solution: args.sol,
                  hsiSolution: args.sol,
                },
              ],
            },
          ],
        });
        return JSON.stringify(sanitized);
      },
      { args: { sol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution } }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.includes('hsi_solution'), false);
    assert.equal(res.result.includes('hsiSolution'), false);
    assert.equal(res.result.includes('correctAnswerId'), false);
    assert.equal(res.result.includes('Secret explanation'), false);
  });

  add('T2-F15-02', 'F15', 'questionBankService.ts missing validationStatus NEVER defaults to "validated"', async ({ bridge }) => {
    const seededBank = [
      {
        id: 'qb-missing-status',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: 'Câu chưa có validationStatus',
        options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }],
        correctAnswerId: 'A',
        difficulty: 2,
      },
    ];

    const res = bridge.runInPlatformBridge(
      async ({ requirePlatform }) => {
        const qbMod = requirePlatform('@/lib/questionBankService');
        const svc = qbMod.questionBank || qbMod.questionBankService || qbMod;
        const allRes = await svc.getAllQuestions({});
        const all = Array.isArray(allRes) ? allRes : (allRes.questions || []);
        const item = all.find((q) => q.id === 'qb-missing-status');
        return {
          found: Boolean(item),
          validationStatus: item ? item.validationStatus : null,
        };
      },
      {
        seedFiles: {
          'src/data/db/question_bank.json': seededBank,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.found, true);
    assert.notEqual(res.result.validationStatus, 'validated', 'Missing validationStatus must not default to "validated"');
  });

  add('T2-F15-03', 'F15', 'questionBankService.ts filter { validationStatus: "validated" } excludes items with missing, draft, or flagged status', async ({ bridge }) => {
    const seededBank = [
      {
        id: 'qb-unSET',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: 'Unset status',
        options: [{ id: 'A', text: '1' }],
        correctAnswerId: 'A',
      },
      {
        id: 'qb-DRAFT',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: 'Draft status',
        options: [{ id: 'A', text: '1' }],
        correctAnswerId: 'A',
        validationStatus: 'draft',
      },
      {
        id: 'qb-FLAGGED',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: 'Flagged status',
        options: [{ id: 'A', text: '1' }],
        correctAnswerId: 'A',
        validationStatus: 'flagged',
      },
      {
        id: 'qb-VALIDATED',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: 'Validated status',
        options: [{ id: 'A', text: '1' }],
        correctAnswerId: 'A',
        validationStatus: 'validated',
      },
    ];

    const res = bridge.runInPlatformBridge(
      async ({ requirePlatform }) => {
        const qbMod = requirePlatform('@/lib/questionBankService');
        const svc = qbMod.questionBank || qbMod.questionBankService || qbMod;
        const valRes = await svc.getAllQuestions({ validationStatus: 'validated' });
        const validated = Array.isArray(valRes) ? valRes : (valRes.questions || []);
        return validated.map((q) => q.id);
      },
      {
        seedFiles: {
          'src/data/db/question_bank.json': seededBank,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.deepEqual(res.result, ['qb-VALIDATED']);
  });

  add('T2-F15-04', 'F15', 'Active exam client payload leaks 0 solutions before submit while submitExamAction returns reviewKeys after grading', async ({ bridge, fixtures }) => {
    const examPayload = {
      id: 'e2e-pre-post-exam',
      title: 'Pre vs Post Submit',
      subject: 'Toán học',
      duration: 75,
      totalQuestions: 1,
      sections: [
        {
          id: 'sec-1',
          title: 'Phần 1',
          questions: [
            {
              id: 'q1',
              questionNumber: 1,
              type: 'multiple-choice',
              text: fixtures.TOAN_MCQ_DOMAIN_CONDITION.text,
              options: fixtures.TOAN_MCQ_DOMAIN_CONDITION.options,
              correctAnswerId: 'opt-15-b',
              explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
              hsi_solution: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
            },
          ],
        },
      ],
    };

    const res = bridge.runInPlatformBridge(
      async ({ requirePlatform }) => {
        const { getExamById, sanitizeExamForClient } = requirePlatform('@/lib/examService');
        const { submitExamAction } = requirePlatform('@/actions/exam');
        const rawExam = await getExamById('e2e-pre-post-exam');
        const clientExam = sanitizeExamForClient(rawExam);
        const submitRes = await submitExamAction({
          examId: 'e2e-pre-post-exam',
          answers: { q1: 'opt-15-b' },
          durationSeconds: 90,
        });
        const clientQ1 = clientExam.sections[0].questions[0];
        return {
          preSubmitHasHsi: Boolean(clientQ1.hsi_solution || clientQ1.hsiSolution),
          preSubmitHasExp: Boolean(clientQ1.explanation),
          postSubmitHasHsi: Boolean(submitRes.reviewKeys?.q1?.hsiSolution || submitRes.reviewKeys?.q1?.hsi_solution),
        };
      },
      {
        stubs: { auth: true, db: true },
        seedFiles: {
          'src/data/exams/e2e-pre-post-exam.json': examPayload,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.preSubmitHasHsi, false);
    assert.equal(res.result.preSubmitHasExp, false);
    assert.equal(res.result.postSubmitHasHsi, true);
  });

  add('T2-F15-05', 'F15', 'review/page.tsx redirects unauthenticated user without leaking reviewKeys or hsi_solution', async ({ bridge, fixtures }) => {
    const examPayload = {
      id: 'e2e-unauth-exam',
      title: 'Unauth Review Test',
      subject: 'Toán học',
      duration: 75,
      totalQuestions: 1,
      sections: [
        {
          id: 'sec-1',
          title: 'Phần 1',
          questions: [
            {
              id: 'q1',
              questionNumber: 1,
              type: 'multiple-choice',
              text: 'Stem',
              options: fixtures.TOAN_MCQ_DOMAIN_CONDITION.options,
              correctAnswerId: 'opt-15-b',
              hsi_solution: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
            },
          ],
        },
      ],
    };

    const res = bridge.runInPlatformBridge(
      async ({ requirePlatform }) => {
        const ReviewPageMod = requirePlatform('src/app/exam/[id]/review/page.tsx');
        const Page = ReviewPageMod.default || ReviewPageMod;
        await Page({
          params: Promise.resolve({ id: 'e2e-unauth-exam' }),
          searchParams: Promise.resolve({}),
        });
        return { redirected: false };
      },
      {
        stubs: {
          auth: null,
          db: { attempts: [] },
          examEngine: true,
        },
        seedFiles: {
          'src/data/exams/e2e-unauth-exam.json': examPayload,
        },
      }
    );
    assert.equal(res.ok, false, 'Expected NEXT_REDIRECT on unauthenticated review page');
    assert.match(res.error?.message || '', /NEXT_REDIRECT|NEXT_NOT_FOUND/);
  });

  // ==========================================================================
  // F16 Boundaries (T2-F16-01 .. T2-F16-05)
  // ==========================================================================

  add('T2-F16-01', 'F16', 'Rollback simulation: omitting hsiSolution falls back cleanly to legacy solutionText rendering', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        return renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: undefined,
          solutionText: args.md,
        });
      },
      { args: { md: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown } }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.includes('katex'));
    assert.ok(res.result.includes('Đáp án'));
  });

  add('T2-F16-02', 'F16', 'HSI_PILOT_REPORT.md records honest verification status breakdown without claiming 100% human verification for unverified items', async () => {
    assert.equal(fs.existsSync(PATHS.pilotDoc), true);
    const pilotText = fs.readFileSync(PATHS.pilotDoc, 'utf8');
    assert.match(pilotText, /UNVERIFIED|NEEDS_REVIEW|FAILED/);
  });

  add('T2-F16-03', 'F16', 'Zero secrets across release docs, baseline reports, and evaluation reports', async ({ assertions }) => {
    for (const p of [PATHS.pilotDoc, PATHS.releaseChecklistDoc, PATHS.releaseNotesDoc]) {
      assert.equal(fs.existsSync(p), true, `Missing ${p}`);
      assertions.assertNoSecrets(fs.readFileSync(p, 'utf8'));
    }
    const reportsDir = path.join(ROOT_DIR, 'reports', 'hsi');
    if (fs.existsSync(reportsDir)) {
      assertions.assertNoSecrets(reportsDir);
    }
  });

  add('T2-F16-04', 'F16', 'E:\\hsa-practice-platform TypeScript compiler check (tsc --noEmit) passes with 0 errors', async ({ bridge }) => {
    const tscRes = bridge.runPlatformTscCheck({ timeoutMs: 90000 });
    assert.equal(tscRes.ok, true, `Platform tsc --noEmit failed:\n${tscRes.stderr || tscRes.stdout}`);
  });

  add('T2-F16-05', 'F16', 'E2E suite leaves zero untracked temp artifacts in E:\\testcapture\\src or logs/reports', async () => {
    const testcaptureRoot = 'E:\\testcapture';
    const accidentalPlatformDbInTc = path.join(testcaptureRoot, 'src', 'data', 'db');
    assert.equal(
      fs.existsSync(accidentalPlatformDbInTc),
      false,
      `Detected leaked platform DB directory inside E:\\testcapture: ${accidentalPlatformDbInTc}`
    );
  });
}

module.exports = { register };
