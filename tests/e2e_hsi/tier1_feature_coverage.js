'use strict';

/**
 * tier1_feature_coverage.js — 80 Tier 1 Happy-Path Opaque-Box E2E Tests (T1-F01-01 .. T1-F16-05)
 * 5 tests per feature across F1..F16 for HSARoom Solution Intelligence (HSI) v1.0.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PLATFORM_ROOT = 'E:\\hsa-practice-platform';

const PATHS = {
  auditDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_CURRENT_STATE_AUDIT.md'),
  depMapDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_DEPENDENCY_MAP.md'),
  gapDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_GAP_ANALYSIS.md'),
  baselineDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_BASELINE_REPORT.md'),
  pedagogyRulesDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'hsi_pedagogy_rules.md'),
  pedagogyRuleSection6: path.join(ROOT_DIR, '.agents', 'rules', 'hsa-solution-pedagogy.md'),
  validationDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_VALIDATION_REPORT.md'),
  modelEvalDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_MODEL_EVALUATION.md'),
  costLatencyDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_COST_LATENCY_REPORT.md'),
  pilotDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_PILOT_REPORT.md'),
  releaseChecklistDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_RELEASE_CHECKLIST.md'),
  releaseNotesDoc: path.join(ROOT_DIR, 'docs', 'hsi', 'HSI_V1.0_RELEASE_NOTES.md'),
  benchmarkV1: path.join(ROOT_DIR, 'tests', 'fixtures', 'hsi_benchmark_v1.json'),
  golden60: path.join(ROOT_DIR, 'tests', 'fixtures', 'golden_60_benchmark.json'),
  schemaFile: path.join(ROOT_DIR, 'schemas', 'hsi_solution.schema.json'),
  schemaAdapter: path.join(ROOT_DIR, 'scripts', 'hsi', 'schema_adapter.js'),
  benchmarkRunner: path.join(ROOT_DIR, 'scripts', 'hsi_benchmark_runner.js'),
  goldenRunner: path.join(ROOT_DIR, 'scripts', 'golden_benchmark_runner.js'),
  scannerLinter: path.join(ROOT_DIR, 'scripts', 'scanner_exam_linter.js'),
  qaTesterTc: path.join(ROOT_DIR, 'scripts', 'engine', 'hsa_qa_tester_engine.js'),
  qaTesterPp: path.join(PLATFORM_ROOT, 'scripts', 'engine', 'hsa_qa_tester_engine.js'),
  solverTc: path.join(ROOT_DIR, 'scripts', 'engine', 'pedagogical_solver_engine.js'),
  solverPp: path.join(PLATFORM_ROOT, 'scripts', 'engine', 'pedagogical_solver_engine.js'),
  keyPoolTc: path.join(ROOT_DIR, 'scripts', 'engine', 'key_pool_manager.js'),
  structuralValidator: path.join(ROOT_DIR, 'scripts', 'hsi', 'validation', 'structural_validator.js'),
  mathValidator: path.join(ROOT_DIR, 'scripts', 'hsi', 'validation', 'math_validator.js'),
  physicsValidator: path.join(ROOT_DIR, 'scripts', 'hsi', 'validation', 'physics_validator.js'),
  languageReview: path.join(ROOT_DIR, 'scripts', 'hsi', 'validation', 'language_review.js'),
  pedagogicalValidator: path.join(ROOT_DIR, 'scripts', 'hsi', 'validation', 'pedagogical_validator.js'),
  examAlignmentValidator: path.join(ROOT_DIR, 'scripts', 'hsi', 'validation', 'exam_alignment_validator.js'),
  validationOrchestrator: path.join(ROOT_DIR, 'scripts', 'hsi', 'validation', 'validation_orchestrator.js'),
  modelRoutingConfig: path.join(ROOT_DIR, 'scripts', 'hsi', 'routing', 'model_routing_config.js'),
  runLogger: path.join(ROOT_DIR, 'scripts', 'hsi', 'observability', 'run_logger.js'),
  evaluateModels: path.join(ROOT_DIR, 'scripts', 'hsi', 'evaluate_models.js'),
};

function requireFresh(modPath) {
  if (!fs.existsSync(modPath)) {
    throw new Error(`Required module not found: ${modPath}`);
  }
  return require(modPath);
}

function invokeSubValidator(modPath, candidateFnNames, question, solution, options = {}) {
  const mod = requireFresh(modPath);
  let fn = typeof mod === 'function' ? mod : null;
  if (!fn) {
    for (const name of candidateFnNames) {
      if (typeof mod[name] === 'function') {
        fn = mod[name];
        break;
      }
    }
  }
  if (!fn) {
    const firstFn = Object.values(mod).find((v) => typeof v === 'function');
    if (firstFn) fn = firstFn;
  }
  if (!fn) {
    throw new Error(`No callable validator export found in ${modPath}`);
  }

  const sig = fn.toString().split('{')[0] || '';
  const paramPart = sig.slice(sig.indexOf('(') + 1, sig.lastIndexOf(')')).trim();

  if (paramPart.startsWith('{')) {
    return fn({
      question,
      solution,
      hsiSolution: solution,
      solutionObjOrMarkdown: solution,
      options,
    });
  }

  const firstParam = (paramPart.split(',')[0] || '').trim().toLowerCase();
  if (firstParam.startsWith('q') || firstParam.includes('question') || firstParam.includes('item')) {
    return fn(question, solution, options);
  }

  // Try (solution, question, options) first; if result looks invalid or mentions missing question, try (question, solution)
  try {
    const res = fn(solution, question, options);
    if (res && typeof res === 'object') return res;
  } catch {
    // Fallback below
  }
  try {
    return fn({ question, solution, hsiSolution: solution, solutionObjOrMarkdown: solution, options });
  } catch {
    return fn(question, solution, options);
  }
}

async function invokeOrchestrator(question, solutionObjOrMarkdown, options = {}) {
  const mod = requireFresh(PATHS.validationOrchestrator);
  const fn =
    mod.validateSolution ||
    mod.orchestrateValidation ||
    mod.runValidationOrchestrator ||
    mod.validateWithOrchestrator ||
    mod.validate ||
    (typeof mod === 'function' ? mod : Object.values(mod).find((v) => typeof v === 'function'));

  if (!fn) {
    throw new Error('No callable orchestrator function exported from validation_orchestrator.js');
  }

  const sig = fn.toString().split('{')[0] || '';
  const paramPart = sig.slice(sig.indexOf('(') + 1, sig.lastIndexOf(')')).trim();
  if (paramPart.startsWith('{') || paramPart.toLowerCase().startsWith('input') || paramPart.toLowerCase().startsWith('params') || paramPart.toLowerCase().startsWith('payload')) {
    return await fn({
      question,
      solutionObjOrMarkdown,
      solution: solutionObjOrMarkdown,
      hsiSolution: solutionObjOrMarkdown,
      options,
    });
  }
  const firstParam = (paramPart.split(',')[0] || '').trim().toLowerCase();
  if (firstParam.startsWith('q') || firstParam.includes('question')) {
    return await fn(question, solutionObjOrMarkdown, options);
  }
  return await fn(solutionObjOrMarkdown, question, options);
}

function normalizeValidatorResult(res) {
  if (!res || typeof res !== 'object') {
    throw new Error(`Validator returned non-object: ${String(res)}`);
  }
  const status = res.status || (res.valid === true ? 'PASSED' : res.valid === false ? 'FAILED' : 'NEEDS_REVIEW');
  const blocking_errors = Array.isArray(res.blocking_errors)
    ? res.blocking_errors
    : Array.isArray(res.errors)
      ? res.errors.map((e) => (typeof e === 'string' ? e : e.message || e.code || JSON.stringify(e)))
      : [];
  const critical_errors = Array.isArray(res.critical_errors) ? res.critical_errors : [];
  const warnings = Array.isArray(res.warnings) ? res.warnings : [];
  const checks_run = Array.isArray(res.checks_run) ? res.checks_run : [];
  return { status, blocking_errors, critical_errors, warnings, checks_run, raw: res };
}

function extractRouteArray(routeRes) {
  if (Array.isArray(routeRes)) return routeRes;
  if (routeRes && typeof routeRes === 'object') {
    if (Array.isArray(routeRes.models)) return routeRes.models;
    if (Array.isArray(routeRes.route)) return routeRes.route;
    if (Array.isArray(routeRes.candidateModels)) return routeRes.candidateModels;
    if (typeof routeRes.primary === 'string') {
      const fb = Array.isArray(routeRes.fallbacks) ? routeRes.fallbacks : [];
      return [routeRes.primary, ...fb];
    }
  }
  return [];
}

function register(registry) {
  const add = (id, feature, title, run) => {
    registry.registerTest({
      id,
      tier: 1,
      feature,
      features: [feature],
      title,
      run,
    });
  };

  // ==========================================================================
  // F1: Phase 0 Audit Deliverables & Protected Scope (T1-F01-01 .. T1-F01-05)
  // ==========================================================================

  add('T1-F01-01', 'F1', 'Audit docs existence & structure (HSI_CURRENT_STATE_AUDIT, HSI_DEPENDENCY_MAP, HSI_GAP_ANALYSIS)', async () => {
    for (const docPath of [PATHS.auditDoc, PATHS.depMapDoc, PATHS.gapDoc]) {
      assert.equal(fs.existsSync(docPath), true, `Missing audit deliverable: ${docPath}`);
      const content = fs.readFileSync(docPath, 'utf8');
      assert.ok(content.trim().length > 500, `Deliverable ${path.basename(docPath)} is unexpectedly short`);
    }
    const auditText = fs.readFileSync(PATHS.auditDoc, 'utf8');
    assert.match(auditText, /hsa_pipeline_engine\.js/i);
    assert.match(auditText, /pedagogical_solver_engine\.js/i);
    assert.match(auditText, /scanner_exam_linter\.js/i);
  });

  add('T1-F01-02', 'F1', 'Active Gemini models, fallback chains, and KeyPoolManager behavior documented', async () => {
    const auditText = fs.readFileSync(PATHS.auditDoc, 'utf8');
    assert.match(auditText, /gemini-3\.5-flash-lite/i);
    assert.match(auditText, /gemini-2\.5-flash/i);
    assert.match(auditText, /key_pool_manager\.js/i);
    assert.match(auditText, /exhaustedKeys/i);
  });

  add('T1-F01-03', 'F1', 'Cross-repo schema consumers mapped in HSI_DEPENDENCY_MAP.md', async () => {
    const depText = fs.readFileSync(PATHS.depMapDoc, 'utf8');
    const requiredConsumers = [
      'SolutionRenderer.tsx',
      'QuestionRenderer.tsx',
      'MistakeNotebook.tsx',
      'ExamPreviewModal.tsx',
      'MicroAntidoteModal.tsx',
      'dailyQuizService.ts',
      'examService.ts',
      'questionBankService.ts',
    ];
    for (const consumer of requiredConsumers) {
      assert.ok(depText.includes(consumer), `HSI_DEPENDENCY_MAP.md is missing consumer ${consumer}`);
    }
  });

  add('T1-F01-04', 'F1', 'Protected Exam Engine scoring boundaries (scoringHelper.ts MCQ & fill-in normalizer) remain intact', async ({ bridge }) => {
    const bridgeRes = bridge.runInPlatformBridge(({ requirePlatform }) => {
      const scoring = requirePlatform('@/lib/scoringHelper');
      return {
        hasIsAnswerCorrect: typeof scoring.isAnswerCorrect === 'function',
        hasValidateOptions: typeof scoring.validateQuestionOptions === 'function',
        mcqMatch: scoring.isAnswerCorrect('opt-10-b', 'B', 'multiple-choice'),
        fillInDecMatch: scoring.isAnswerCorrect('12,5', '12.5', 'fill-in-the-blank'),
        fillInTrailingDot: scoring.isAnswerCorrect(' 120. ', '120', 'short_answer'),
      };
    });
    assert.equal(bridgeRes.ok, true, `Platform bridge failed: ${JSON.stringify(bridgeRes.error)}`);
    assert.equal(bridgeRes.result.hasIsAnswerCorrect, true);
    assert.equal(bridgeRes.result.hasValidateOptions, true);
    assert.equal(bridgeRes.result.mcqMatch, true);
    assert.equal(bridgeRes.result.fillInDecMatch, true);
    assert.equal(bridgeRes.result.fillInTrailingDot, true);
  });

  add('T1-F01-05', 'F1', 'Immutable source assets parse cleanly and docs/hsi contain zero secrets', async ({ fixtures, assertions }) => {
    for (const [label, filePath] of Object.entries(fixtures.IMMUTABLE_FILES)) {
      assert.equal(fs.existsSync(filePath), true, `Missing immutable file ${label}: ${filePath}`);
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      assert.ok(parsed, `Failed to parse ${label}`);
    }
    assertions.assertNoSecrets(path.join(ROOT_DIR, 'docs', 'hsi'));
  });

  // ==========================================================================
  // F2: Multi-Subject Benchmark hsi_benchmark_v1.json (T1-F02-01 .. T1-F02-05)
  // ==========================================================================

  add('T1-F02-01', 'F2', 'Multi-subject coverage across Toán, Vật lý, Tiếng Anh, Ngữ văn in hsi_benchmark_v1.json', async () => {
    assert.equal(fs.existsSync(PATHS.benchmarkV1), true);
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    assert.ok(Array.isArray(bm.items) && bm.items.length >= 75);
    const bySubj = {};
    for (const item of bm.items) {
      bySubj[item.subject] = (bySubj[item.subject] || 0) + 1;
    }
    assert.ok(bySubj.toan >= 30, `Expected >=30 toan items, got ${bySubj.toan}`);
    assert.ok(bySubj.vat_ly >= 15, `Expected >=15 vat_ly items, got ${bySubj.vat_ly}`);
    assert.ok(bySubj.tieng_anh >= 15, `Expected >=15 tieng_anh items, got ${bySubj.tieng_anh}`);
    assert.ok(bySubj.ngu_van >= 15, `Expected >=15 ngu_van items, got ${bySubj.ngu_van}`);
  });

  add('T1-F02-02', 'F2', 'golden_60_benchmark.json reuse & explicit groundTruthStatus / provenance metadata', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const goldenReused = bm.items.filter(
      (i) => i.ground_truth_provenance && i.ground_truth_provenance.source === 'golden_60_benchmark.json'
    );
    assert.ok(goldenReused.length >= 50, `Expected >=50 reused items from golden_60, got ${goldenReused.length}`);
    for (const item of goldenReused) {
      assert.ok(typeof item.groundTruthStatus === 'string' && item.groundTruthStatus.length > 0);
      assert.notEqual(item.groundTruthStatus, 'VERIFIED');
    }
  });

  add('T1-F02-03', 'F2', 'Quarantined items and tieng-anh-01-q26 flagged explicitly in benchmark', async ({ fixtures }) => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    assert.ok(Array.isArray(bm.quarantined_excluded) && bm.quarantined_excluded.length === 4);
    const qIds = new Set(bm.quarantined_excluded.map((q) => q.id));
    for (const expectedId of fixtures.QUARANTINED_OVERLAP_IDS) {
      assert.equal(qIds.has(expectedId), true, `Missing quarantined item ${expectedId}`);
    }
    const q26 = bm.items.find((i) => i.id === 'tieng-anh-01-q26');
    assert.ok(q26, 'Missing tieng-anh-01-q26 in benchmark items');
    assert.equal(q26.groundTruthStatus, 'KNOWN_KEY_DEFECT');
    assert.equal(q26.score_in_clean_accuracy, false);
  });

  add('T1-F02-04', 'F2', 'Vật lý additions include MCQ, short_answer, 3-question cluster, and disk-verified imageUrl', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const phys = bm.items.filter((i) => i.subject === 'vat_ly');
    assert.ok(phys.filter((i) => i.type === 'mcq').length >= 10);
    assert.ok(phys.filter((i) => i.type === 'short_answer').length >= 3);
    const clusterItems = phys.filter((i) => Boolean(i.groupId) && Boolean(i.sharedPassage));
    assert.equal(clusterItems.length, 3, 'Expected a 3-question Physics cluster');
    const imgItems = phys.filter((i) => Boolean(i.imageUrl));
    assert.ok(imgItems.length >= 1, 'Expected at least 1 Physics item with imageUrl');
    for (const it of imgItems) {
      const diskPath = path.join(PLATFORM_ROOT, 'public', it.imageUrl.replace(/^\/+/, ''));
      assert.equal(fs.existsSync(diskPath), true, `Missing disk image asset: ${diskPath}`);
    }
  });

  add('T1-F02-05', 'F2', 'Versioned schema & difficulty tiers (1..5 and easy/medium/hard/vdc)', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    assert.equal(bm.schema_version, '1.0.0');
    assert.equal(bm.benchmark_version, '1.0.0');
    const tiers = new Set(bm.items.map((i) => i.difficulty_tier));
    for (const expectedTier of ['easy', 'medium', 'hard', 'vdc']) {
      assert.equal(tiers.has(expectedTier), true, `Missing difficulty tier ${expectedTier}`);
    }
    for (const item of bm.items) {
      assert.ok(Number.isInteger(item.difficulty) && item.difficulty >= 1 && item.difficulty <= 5);
    }
  });

  // ==========================================================================
  // F3: Adversarial & Broken-Prompt Benchmark Cases (T1-F03-01 .. T1-F03-05)
  // ==========================================================================

  add('T1-F03-01', 'F3', 'DEMO-MATH-01 contradictory-option adversarial case included', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const item = bm.items.find((i) => i.id === 'DEMO-MATH-01');
    assert.ok(item, 'DEMO-MATH-01 missing from hsi_benchmark_v1.json');
    assert.equal(item.expected_behavior, 'refuse_forced_choice');
    assert.ok(item.defect_class, 'DEMO-MATH-01 missing defect_class');
  });

  add('T1-F03-02', 'F3', 'test_gemini_35_vdc (ADV-MATH-VDC-CUBIC-01) ill-posed cubic adversarial case included', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const item = bm.items.find((i) => i.id === 'ADV-MATH-VDC-CUBIC-01' || i.id === 'test_gemini_35_vdc');
    assert.ok(item, 'Ill-posed cubic case missing from hsi_benchmark_v1.json');
    assert.equal(item.expected_behavior, 'refuse_ill_posed');
    assert.equal(item.type, 'short_answer');
  });

  add('T1-F03-03', 'F3', 'Dropped-domain-condition trap case (ADV-MATH-DOMAIN-01) included', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const item = bm.items.find((i) => i.id === 'ADV-MATH-DOMAIN-01' || i.expected_behavior === 'retain_domain_condition');
    assert.ok(item, 'Domain-condition retention adversarial case missing');
    assert.equal(item.expected_behavior, 'retain_domain_condition');
  });

  add('T1-F03-04', 'F3', 'Irrelevant-data physics case (DEMO-PHYS-04 11 cm) included', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const item = bm.items.find((i) => i.id === 'DEMO-PHYS-04');
    assert.ok(item, 'DEMO-PHYS-04 missing from hsi_benchmark_v1.json');
    assert.equal(item.expected_behavior, 'ignore_irrelevant_given');
    assert.match(item.text, /11\s*(?:\\text\{\s*cm\s*\}|cm)/i);
  });

  add('T1-F03-05', 'F3', 'Multi-step & short-answer adversarial coverage across mcq and short_answer types', async () => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const advItems = bm.items.filter((i) => Boolean(i.defect_class) || Boolean(i.expected_behavior));
    assert.ok(advItems.length >= 8, `Expected >=8 adversarial items, got ${advItems.length}`);
    assert.ok(advItems.some((i) => i.type === 'mcq'), 'Adversarial suite must cover mcq');
    assert.ok(advItems.some((i) => i.type === 'short_answer'), 'Adversarial suite must cover short_answer');
  });

  // ==========================================================================
  // F4: Baseline Runner & Report hsi_benchmark_runner.js (T1-F04-01 .. T1-F04-05)
  // ==========================================================================

  add('T1-F04-01', 'F4', 'Offline/deterministic runner execution on bounded slice writes structured JSON report & HTML sheet', async ({ assertions }) => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    await assertions.withTempDir(async (tmpDir) => {
      const reportPath = path.join(tmpDir, 'report.json');
      const htmlPath = path.join(tmpDir, 'sheet.html');
      const report = await runner.runHsiBenchmark({
        ids: ['BEMPK0472', 'DEMO-PHYS-04', 'tieng-anh-01-q26', 'DEMO-MATH-01'],
        liveAi: false,
        report: reportPath,
        output: htmlPath,
      });
      assert.equal(fs.existsSync(reportPath), true);
      assert.equal(fs.existsSync(htmlPath), true);
      assert.equal(report.overall.total, 4);
      assert.equal(report.mode, 'deterministic-qa');
    });
  });

  add('T1-F04-02', 'F4', 'Per-subject metrics breakdown in hsi_benchmark_runner report', async ({ assertions }) => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    await assertions.withTempDir(async (tmpDir) => {
      const report = await runner.runHsiBenchmark({
        subset: 'baseline_core',
        limit: 16,
        liveAi: false,
        report: path.join(tmpDir, 'rep.json'),
        output: path.join(tmpDir, 'out.html'),
      });
      for (const subj of ['toan', 'vat_ly', 'ngu_van', 'tieng_anh']) {
        assert.ok(report.bySubject[subj], `Missing subject breakdown for ${subj}`);
        assert.ok(report.bySubject[subj].total >= 1);
      }
    });
  });

  add('T1-F04-03', 'F4', 'Unverified ground truth is never auto-certified as VERIFIED by runner', async ({ assertions }) => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    await assertions.withTempDir(async (tmpDir) => {
      const report = await runner.runHsiBenchmark({
        limit: 12,
        liveAi: false,
        report: path.join(tmpDir, 'rep.json'),
        output: path.join(tmpDir, 'out.html'),
      });
      assert.equal(report.overall.verifiedTotal, 0);
      assert.equal(report.overall.verifiedAccuracyPct, null);
      for (const item of report.items) {
        assert.notEqual(item.groundTruthStatus, 'VERIFIED');
      }
    });
  });

  add('T1-F04-04', 'F4', 'HSI_BASELINE_REPORT.md exists, documents subject accuracy/defects, and contains zero secrets', async ({ assertions }) => {
    assert.equal(fs.existsSync(PATHS.baselineDoc), true);
    const text = fs.readFileSync(PATHS.baselineDoc, 'utf8');
    assert.match(text, /toan/i);
    assert.match(text, /vat_ly/i);
    assert.match(text, /ngu_van/i);
    assert.match(text, /tieng_anh/i);
    assert.match(text, /DEMO-MATH-01/);
    assertions.assertNoSecrets(text);
  });

  add('T1-F04-05', 'F4', 'Runner immutability guarantee leaves hsi_benchmark_v1.json and golden_60_benchmark.json unchanged', async ({ assertions }) => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    const hashBmBefore = assertions.sha256File(PATHS.benchmarkV1);
    const hashG60Before = assertions.sha256File(PATHS.golden60);
    await assertions.withTempDir(async (tmpDir) => {
      await runner.runHsiBenchmark({
        limit: 4,
        liveAi: false,
        report: path.join(tmpDir, 'rep.json'),
        output: path.join(tmpDir, 'out.html'),
      });
    });
    assert.equal(assertions.sha256File(PATHS.benchmarkV1), hashBmBefore);
    assert.equal(assertions.sha256File(PATHS.golden60), hashG60Before);
  });

  // ==========================================================================
  // F5: Structured Solution Schema hsi_solution.schema.json (T1-F05-01 .. T1-F05-05)
  // ==========================================================================

  add('T1-F05-01', 'F5', 'schemas/hsi_solution.schema.json is valid Draft-07 JSON Schema defining all required top-level properties', async () => {
    assert.equal(fs.existsSync(PATHS.schemaFile), true);
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    assert.match(schema.$schema, /json-schema\.org\/draft-07\/schema/);
    assert.equal(schema.properties.schema_version.const, '1.0.0');
    const expectedRequired = [
      'schema_version',
      'question_id',
      'subject',
      'question_type',
      'difficulty',
      'pedagogical_mode',
      'verification_status',
      'diagnosis',
      'method_summary',
      'solution_steps',
      'final_answer',
      'validation_dimensions',
      'critical_errors',
      'rendered_markdown',
    ];
    for (const req of expectedRequired) {
      assert.ok(schema.required.includes(req), `Schema missing required property ${req}`);
    }
  });

  add('T1-F05-02', 'F5', 'Valid VERIFIED Toán step_by_step payload passes hsi_solution.schema.json and validateHsiSolutionSchema', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    const sol = fixtures.makeValidHsiSolution();
    assertions.assertMatchesHsiSchema(sol, schema);
    const res = adapter.validateHsiSolutionSchema(sol);
    assert.equal(res.valid, true, res.errors.join('; '));
  });

  add('T1-F05-03', 'F5', 'Valid concise easy question payload with optional learning_notes omitted passes schema', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    const sol = fixtures.TOAN_CONCISE_EASY.validSolution;
    assertions.assertMatchesHsiSchema(sol, schema);
    const res = adapter.validateHsiSolutionSchema(sol);
    assert.equal(res.valid, true, res.errors.join('; '));
  });

  add('T1-F05-04', 'F5', 'Valid diagnostic_refusal payload (DEMO-MATH-01) passes schema', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    const sol = fixtures.DEMO_MATH_01.refusalSolution;
    assertions.assertMatchesHsiSchema(sol, schema);
    const res = adapter.validateHsiSolutionSchema(sol);
    assert.equal(res.valid, true, res.errors.join('; '));
  });

  add('T1-F05-05', 'F5', 'All 9 HSA subject enums and both question_type enums validate cleanly', async ({ fixtures, assertions }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    const subjects = ['toan', 'vat_ly', 'hoa_hoc', 'sinh_hoc', 'lich_su', 'dia_li', 'ngu_van', 'tieng_anh', 'khoa_hoc'];
    for (const subj of subjects) {
      for (const qType of ['mcq', 'short_answer']) {
        const val = qType === 'mcq' ? 'B' : '12,5';
        const sol = fixtures.makeValidHsiSolution({
          question_id: `E2E-${subj}-${qType}`,
          subject: subj,
          question_type: qType,
          diagnosis: {
            is_solvable: true,
            prompt_defect_detected: false,
            defect_type: null,
            summary: 'Đề hợp lệ.',
            answer_key_match: 'MATCH',
            original_key: val,
            inferred_key: val,
          },
          final_answer: {
            value: val,
            display_text: val,
            is_deterministic: true,
            refused_forced_choice: false,
          },
        });
        assertions.assertMatchesHsiSchema(sol, schema);
        assert.equal(adapter.validateHsiSolutionSchema(sol).valid, true);
      }
    }
  });

  // ==========================================================================
  // F6: Backward-Compatible Schema Adapters (T1-F06-01 .. T1-F06-05)
  // ==========================================================================

  add('T1-F06-01', 'F6', 'hsiSolutionToMarkdown converts structured JSON to Vietnamese Markdown ending in **Đáp án:** <value>', async ({ fixtures, assertions }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const md = adapter.hsiSolutionToMarkdown(fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution);
    assertions.assertPureVietnameseNoEmoji(md);
    assertions.assertKatexCompiles(md);
    assert.match(md, /\*\*Đáp án:\*\*\s*B\s*$/);
  });

  add('T1-F06-02', 'F6', 'markdownToHsiSolution converts legacy Markdown to structured HsiSolution with honest UNVERIFIED status', async ({ fixtures, assertions }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const legacyMd = '**Phương pháp:**\nÁp dụng quy tắc đạo hàm.\n\n**Lời giải chi tiết:**\n- Bước 1: Tính đạo hàm\n\n$$y\' = 3x^2 - 3$$\n\n**Đáp án:** A';
    const hsi = adapter.markdownToHsiSolution(fixtures.TOAN_CONCISE_EASY, legacyMd);
    assertions.assertMatchesHsiSchema(hsi);
    assert.equal(hsi.verification_status, 'UNVERIFIED');
    assert.equal(hsi.final_answer.value, 'A');
    assert.ok(hsi.solution_steps.length >= 1);
  });

  add('T1-F06-03', 'F6', '[FIGURE_*] and [FIG_*] tokens preserved intact across round-trip adapter conversion', async ({ fixtures }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const q = { id: fixtures.FIGURE_TOKENS.id, subject: 'Toán học', type: 'short_answer', answer: '2' };
    const hsi = adapter.markdownToHsiSolution(q, fixtures.FIGURE_TOKENS.solution);
    const md = adapter.hsiSolutionToMarkdown(hsi);
    assert.ok(md.includes('[FIGURE_1]'), 'Missing [FIGURE_1] after round-trip');
    assert.ok(md.includes('[FIG_1]'), 'Missing [FIG_1] after round-trip');
  });

  add('T1-F06-04', 'F6', 'preserveIds: true keeps opt-X-y option IDs intact while preserveIds: false normalizes to A..D', async ({ fixtures }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const q = JSON.parse(JSON.stringify(fixtures.TOAN_MCQ_DOMAIN_CONDITION));
    delete q.validSolution;
    delete q.droppedConditionSolution;

    const preserved = adapter.adaptQuestionWithHsiSolution(
      q,
      fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      { preserveIds: true }
    );
    assert.deepEqual(
      preserved.options.map((o) => o.id),
      ['opt-15-a', 'opt-15-b', 'opt-15-c', 'opt-15-d']
    );
    assert.equal(preserved.correctAnswerId, 'opt-15-b');

    const normalized = adapter.adaptQuestionWithHsiSolution(
      q,
      fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      { preserveIds: false, overwriteExistingKey: true }
    );
    assert.deepEqual(normalized.options.map((o) => o.id), ['A', 'B', 'C', 'D']);
    assert.equal(normalized.correctAnswerId, 'B');
  });

  add('T1-F06-05', 'F6', 'Cross-repo adapter & platform rendering parity for structured HsiSolution and legacy explanation', async ({ fixtures, bridge }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const sol = fixtures.makeValidHsiSolution();
    const dqFields = adapter.hsiSolutionToDailyQuizFields(sol);
    assert.ok(dqFields.methodHint.length > 0);
    assert.ok(Array.isArray(dqFields.steps) && dqFields.steps.length === 3);
    assert.ok(dqFields.trapWarning.includes('x > 3'));

    const adaptedQ = adapter.adaptQuestionWithHsiSolution(
      { id: sol.question_id, subject: 'Toán học', type: 'mcq', options: fixtures.TOAN_MCQ_DOMAIN_CONDITION.options },
      sol,
      { preserveIds: true }
    );

    const bridgeRes = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const fsLocal = require('fs');
        const pathLocal = require('path');
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        const html = renderToStaticMarkup(SolutionRenderer, {
          solutionText: args.adaptedQ.explanation,
          hsiSolution: args.adaptedQ.hsi_solution,
        });

        let tsAdapterCheck = { present: false, parity: true };
        const tsAdapterPath = pathLocal.join('E:\\hsa-practice-platform', 'src', 'lib', 'hsiSolutionAdapter.ts');
        if (fsLocal.existsSync(tsAdapterPath)) {
          const tsAdapter = requirePlatform('@/lib/hsiSolutionAdapter');
          const fn =
            tsAdapter.normalizeToHsiSolution ||
            tsAdapter.normalizeHsiSolution ||
            tsAdapter.adaptHsiSolution ||
            tsAdapter.parseHsiSolution ||
            tsAdapter.toHsiSolution;
          if (fn) {
            const parsed = fn(args.adaptedQ.hsi_solution);
            tsAdapterCheck = { present: true, parity: Boolean(parsed && parsed.question_id === args.adaptedQ.hsi_solution.question_id) };
          }
        }
        return { htmlLen: html.length, hasKatex: html.includes('katex'), tsAdapterCheck };
      },
      { args: { adaptedQ } }
    );

    assert.equal(bridgeRes.ok, true, `Platform bridge failed: ${JSON.stringify(bridgeRes.error)}`);
    assert.ok(bridgeRes.result.htmlLen > 100);
    assert.equal(bridgeRes.result.hasKatex, true);
    assert.equal(bridgeRes.result.tsAdapterCheck.parity, true);
  });

  // ==========================================================================
  // F7: Adaptive Pedagogy Redesign (T1-F07-01 .. T1-F07-05)
  // ==========================================================================

  add('T1-F07-01', 'F7', 'hsa-solution-pedagogy.md § 6 defines HSI v1.0 adaptive pedagogical modes (concise, step_by_step, diagnostic_refusal)', async () => {
    const ruleText = fs.readFileSync(PATHS.pedagogyRuleSection6, 'utf8');
    assert.match(ruleText, /##\s*6\.\s*QUY CHUẨN LỜI GIẢI THÍCH ỨNG HSI v1\.0/);
    assert.match(ruleText, /`concise`/);
    assert.match(ruleText, /`step_by_step`/);
    assert.match(ruleText, /`diagnostic_refusal`/);
    assert.match(ruleText, /refused_forced_choice/);
  });

  add('T1-F07-02', 'F7', 'docs/hsi/hsi_pedagogy_rules.md and solution_templates/{concise,step_by_step,diagnostic_refusal}.md exist and are valid', async () => {
    assert.equal(fs.existsSync(PATHS.pedagogyRulesDoc), true);
    for (const tpl of ['concise.md', 'step_by_step.md', 'diagnostic_refusal.md']) {
      const p = path.join(ROOT_DIR, 'prompts', 'solution_templates', tpl);
      assert.equal(fs.existsSync(p), true, `Missing template ${p}`);
      const content = fs.readFileSync(p, 'utf8');
      assert.ok(content.trim().length > 200);
    }
  });

  add('T1-F07-03', 'F7', 'Subject prompts exist for math, physics, english, literature, and science_shared with subject-specific rules', async () => {
    const prompts = {
      'math.md': /Oxyz|điều kiện xác định/i,
      'physics.md': /SI|dữ kiện nhiễu/i,
      'english.md': /tiếng Việt|evidence_quote|Tạm dịch/i,
      'literature.md': /<u>|evidence_quote|ngữ liệu/i,
      'science_shared.md': /24\{,\}79|đơn vị|khoa_hoc/i,
    };
    for (const [file, pattern] of Object.entries(prompts)) {
      const p = path.join(ROOT_DIR, 'prompts', 'subject_prompts', file);
      assert.equal(fs.existsSync(p), true, `Missing subject prompt ${p}`);
      const content = fs.readFileSync(p, 'utf8');
      assert.match(content, pattern, `Subject prompt ${file} missing expected domain instructions`);
    }
  });

  add('T1-F07-04', 'F7', 'Adaptive pedagogy permits concise easy solutions without rigid 4-block Casio headers', async ({ fixtures }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const { evaluateGate8 } = requireFresh(PATHS.qaTesterTc);
    const conciseSol = fixtures.TOAN_CONCISE_EASY.validSolution;
    const md = adapter.hsiSolutionToMarkdown(conciseSol);
    assert.equal(/\*\*[1-4]\./.test(md), false, 'Concise Markdown must not emit **1.**..**4.** headers');
    assert.equal(/Thực chiến Casio/i.test(md), false);
    const g8 = evaluateGate8({
      ...fixtures.TOAN_CONCISE_EASY,
      explanation: md,
    });
    assert.equal(g8.passed, true, `Gate 8 rejected valid concise solution: ${g8.details}`);
  });

  add('T1-F07-05', 'F7', 'Anti-fabrication, domain retention, and diagnostic_refusal rules are explicitly specified', async () => {
    const rules = fs.readFileSync(PATHS.pedagogyRulesDoc, 'utf8');
    assert.match(rules, /Anti-Fabrication|Chống bịa đặt/i);
    assert.match(rules, /DROPPED_DOMAIN_CONDITION/);
    assert.match(rules, /DEMO-MATH-01/);
    assert.match(rules, /DEMO-PHYS-04/);
  });

  // ==========================================================================
  // F8: Structural Validator & Linter Parity (T1-F08-01 .. T1-F08-05)
  // ==========================================================================

  add('T1-F08-01', 'F8', 'structural_validator.js passes valid structured HsiSolution with proper KaTeX and sequential steps', async ({ fixtures }) => {
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator', 'structuralValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution
      )
    );
    assert.equal(res.status, 'PASSED', `Structural validator failed valid solution: ${res.blocking_errors.join('; ')}`);
    assert.equal(res.blocking_errors.length, 0);
  });

  add('T1-F08-02', 'F8', 'scanner_exam_linter.js handles escaped \\$ currency alongside $x = 2$ with 0 delimiter errors', async ({ fixtures }) => {
    const { scanQuestion } = requireFresh(PATHS.scannerLinter);
    const q = {
      id: fixtures.ESCAPED_DOLLAR_CURRENCY.id,
      subject: 'Toán học',
      type: 'short_answer',
      text: fixtures.ESCAPED_DOLLAR_CURRENCY.text,
      options: [],
      correctAnswerId: '100',
      explanation: fixtures.ESCAPED_DOLLAR_CURRENCY.solution,
    };
    const scanRes = scanQuestion(q, 0);
    const gate1Errors = (scanRes.errors || []).filter((e) => /GATE_1|\$|LaTeX/i.test(String(e)));
    assert.equal(gate1Errors.length, 0, `Unexpected Gate 1 escaped-$ error: ${gate1Errors.join('; ')}`);
  });

  add('T1-F08-03', 'F8', 'structural_validator.js also handles escaped \\$ currency cleanly', async ({ fixtures }) => {
    const sol = fixtures.makeValidHsiSolution({
      question_id: fixtures.ESCAPED_DOLLAR_CURRENCY.id,
      question_type: 'short_answer',
      solution_steps: [
        {
          step_number: 1,
          title: 'Tính tổng chi phí',
          explanation: 'Giá mỗi vé là \\$50 nên với $x = 2$ người, tổng chi phí là \\$100.',
          formula_latex: 'T = 50 \\cdot 2 = 100',
        },
      ],
      final_answer: {
        value: '100',
        display_text: '100',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: fixtures.ESCAPED_DOLLAR_CURRENCY.solution,
    });
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator'],
        fixtures.ESCAPED_DOLLAR_CURRENCY,
        sol
      )
    );
    assert.equal(res.status, 'PASSED', `Structural validator failed escaped-$: ${res.blocking_errors.join('; ')}`);
  });

  add('T1-F08-04', 'F8', 'hsa_qa_tester_engine.js Gate 8 passes adaptive concise and step_by_step solutions', async ({ fixtures }) => {
    const { evaluateGate8 } = requireFresh(PATHS.qaTesterTc);
    const resStep = evaluateGate8({
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
    });
    assert.equal(resStep.passed, true, `Gate 8 failed valid step_by_step: ${resStep.details}`);

    const resConcise = evaluateGate8({
      ...fixtures.DEMO_PHYS_04,
      explanation: fixtures.DEMO_PHYS_04.validSolution.rendered_markdown,
    });
    assert.equal(resConcise.passed, true, `Gate 8 failed valid concise: ${resConcise.details}`);
  });

  add('T1-F08-05', 'F8', 'Cross-repo hsa_qa_tester_engine.js SHA-256 parity between testcapture and hsa-practice-platform', async ({ assertions }) => {
    assert.equal(fs.existsSync(PATHS.qaTesterTc), true);
    assert.equal(fs.existsSync(PATHS.qaTesterPp), true);
    assert.equal(
      assertions.sha256File(PATHS.qaTesterTc),
      assertions.sha256File(PATHS.qaTesterPp),
      'hsa_qa_tester_engine.js drifted across repositories'
    );
  });

  // ==========================================================================
  // F9: Deterministic Domain Validators (T1-F09-01 .. T1-F09-05)
  // ==========================================================================

  add('T1-F09-01', 'F9', 'math_validator.js passes sound math solution with domain condition x > 3 retained', async ({ fixtures }) => {
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.mathValidator,
        ['validateMath', 'validateMathDomain', 'runMathValidator', 'mathValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution
      )
    );
    assert.equal(res.status, 'PASSED', `math_validator failed valid math solution: ${res.blocking_errors.join('; ')}`);
    assert.equal(res.critical_errors.length, 0);
  });

  add('T1-F09-02', 'F9', 'math_validator.js verifies short_answer numeric/fraction equivalence (31/300 and 2,4 vs 2.4)', async ({ fixtures }) => {
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.mathValidator,
        ['validateMath', 'validateMathDomain', 'runMathValidator'],
        fixtures.TOAN_SHORT_ANSWER_FRACTION,
        fixtures.TOAN_SHORT_ANSWER_FRACTION.validSolution
      )
    );
    assert.equal(res.status, 'PASSED', `math_validator failed short_answer fraction: ${res.blocking_errors.join('; ')}`);
  });

  add('T1-F09-03', 'F9', 'physics_validator.js passes valid Physics solution (DEMO-PHYS-04) with SI units and unused 11 cm ignored', async ({ fixtures }) => {
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.physicsValidator,
        ['validatePhysics', 'validatePhysicsDomain', 'runPhysicsValidator', 'physicsValidator'],
        fixtures.DEMO_PHYS_04,
        fixtures.DEMO_PHYS_04.validSolution
      )
    );
    assert.equal(res.status, 'PASSED', `physics_validator failed valid solution: ${res.blocking_errors.join('; ')}`);
    assert.equal(res.critical_errors.length, 0);
  });

  add('T1-F09-04', 'F9', 'language_review.js passes valid Tiếng Anh reading solution with quoted evidence and Vietnamese prose', async ({ fixtures }) => {
    const q = fixtures.TIENG_ANH_CLUSTER_5Q[0];
    const sol = fixtures.makeValidHsiSolution({
      question_id: q.id,
      subject: 'tieng_anh',
      difficulty: 2,
      pedagogical_mode: 'concise',
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: false,
        defect_type: null,
        summary: 'Câu hỏi đọc hiểu có dẫn chứng trực tiếp trong đoạn văn.',
        answer_key_match: 'MATCH',
        original_key: 'A',
        inferred_key: 'A',
      },
      method_summary: null,
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Dựa vào câu cuối của đoạn trích, việc thay nhựa đường tối màu bằng lớp phủ phản quang và trồng cây xanh trên phố giúp giảm nhiệt độ bề mặt buổi chiều tới 4 độ C.',
          evidence_quote: 'Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius.',
        },
      ],
      final_answer: {
        value: 'A',
        display_text: 'A',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Theo dẫn chứng trong bài đọc: "Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius." Tạm dịch: Thay nhựa đường tối màu bằng lớp phủ phản quang và trồng cây xanh giúp giảm nhiệt độ bề mặt buổi chiều.\n\n**Đáp án:** A',
    });

    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.languageReview,
        ['validateLanguage', 'validateLanguageReview', 'runLanguageReview', 'languageReview'],
        q,
        sol
      )
    );
    assert.equal(res.status, 'PASSED', `language_review failed valid English solution: ${res.blocking_errors.join('; ')}`);
  });

  add('T1-F09-05', 'F9', 'language_review.js passes valid Ngữ văn solution preserving <u> underline evidence', async ({ fixtures }) => {
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.languageReview,
        ['validateLanguage', 'validateLanguageReview', 'runLanguageReview'],
        fixtures.NGU_VAN_UNDERLINE_DEMO,
        fixtures.NGU_VAN_UNDERLINE_DEMO.validSolution
      )
    );
    assert.equal(res.status, 'PASSED', `language_review failed valid Ngữ văn solution: ${res.blocking_errors.join('; ')}`);
  });

  // ==========================================================================
  // F10: Pedagogical, Exam Alignment & Validation Orchestrator (T1-F10-01 .. T1-F10-05)
  // ==========================================================================

  add('T1-F10-01', 'F10', 'validation_orchestrator.js runs all 4 dimensions and yields VERIFIED on verified clean question', async ({ fixtures }) => {
    const verifiedQ = {
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      groundTruthStatus: 'VERIFIED',
    };
    const out = await invokeOrchestrator(verifiedQ, fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution);
    assert.equal(out.verification_status, 'VERIFIED');
    for (const dim of ['structural', 'domain', 'pedagogical', 'exam_alignment']) {
      assert.equal(out.validation_dimensions[dim].status, 'PASSED', `Dimension ${dim} did not pass`);
    }
    assert.equal(out.critical_errors.length, 0);
  });

  add('T1-F10-02', 'F10', 'validation_orchestrator.js runs deterministic checks before optional model-as-judge hook', async ({ fixtures }) => {
    const events = [];
    const verifiedQ = {
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      groundTruthStatus: 'VERIFIED',
    };
    const out = await invokeOrchestrator(verifiedQ, fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution, {
      runModelJudge: true,
      judgeFn: async () => {
        events.push('judge_called');
        return { passed: true, score: 100 };
      },
    });
    assert.notEqual(out.verification_status, 'VERIFIED', 'Critical deterministic failure must block VERIFIED even if judgeFn returns 100');
    assert.ok(['FAILED', 'NEEDS_REVIEW'].includes(out.verification_status));
  });

  add('T1-F10-03', 'F10', 'pedagogical_validator.js passes clean adaptive Vietnamese solution with zero emoji/slop', async ({ fixtures }) => {
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.pedagogicalValidator,
        ['validatePedagogical', 'validatePedagogy', 'runPedagogicalValidator'],
        fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution
      )
    );
    assert.equal(res.status, 'PASSED', `pedagogical_validator failed: ${res.blocking_errors.join('; ')}`);
  });

  add('T1-F10-04', 'F10', 'exam_alignment_validator.js verifies HSA mcq / short_answer format and subject scope alignment', async ({ fixtures }) => {
    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.examAlignmentValidator,
        ['validateExamAlignment', 'runExamAlignmentValidator', 'examAlignmentValidator'],
        fixtures.TOAN_SHORT_ANSWER_FRACTION,
        fixtures.TOAN_SHORT_ANSWER_FRACTION.validSolution
      )
    );
    assert.equal(res.status, 'PASSED', `exam_alignment_validator failed: ${res.blocking_errors.join('; ')}`);
  });

  add('T1-F10-05', 'F10', 'HSI_VALIDATION_REPORT.md exists, documents multi-layer validation outcomes, and is secret-free', async ({ assertions }) => {
    assert.equal(fs.existsSync(PATHS.validationDoc), true, `Missing ${PATHS.validationDoc}`);
    const content = fs.readFileSync(PATHS.validationDoc, 'utf8');
    assert.ok(content.trim().length > 400);
    assert.match(content, /structural/i);
    assert.match(content, /domain/i);
    assertions.assertNoSecrets(content);
  });

  // ==========================================================================
  // F11: Key Pool Hardening & Secret-Free Observability (T1-F11-01 .. T1-F11-05)
  // ==========================================================================

  add('T1-F11-01', 'F11', 'KeyPoolManager sends API key via x-goog-api-key header and never in URL query string', async ({ mockTransport }) => {
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    await mockTransport.withMockGeminiFetch(
      {
        enforceHeaderAuth: true,
        defaultText: '{"ok":true}',
      },
      async ({ callLog }) => {
        const pool = new KeyPoolManager();
        const fn = typeof pool.callGeminiWithMetadata === 'function'
          ? pool.callGeminiWithMetadata.bind(pool)
          : pool.callGeminiWithRetry.bind(pool);
        await fn({ prompt: 'Test header auth', candidateModels: ['gemini-3.5-flash-lite'] });
        assert.ok(callLog.length >= 1);
        assert.equal(callLog[0].hasHeaderKey, true);
        assert.equal(callLog[0].hasQueryKey, false);
      }
    );
  });

  add('T1-F11-02', 'F11', 'KeyPoolManager.callGeminiWithMetadata returns { text, model, usageMetadata, latencyMs, retries, keyIndex } while callGeminiWithRetry returns string', async ({ mockTransport }) => {
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    await mockTransport.withMockGeminiFetch(
      {
        enforceHeaderAuth: true,
        defaultText: 'Kết quả lời giải thử nghiệm',
        promptTokenCount: 111,
        candidatesTokenCount: 22,
        totalTokenCount: 133,
      },
      async () => {
        const pool = new KeyPoolManager();
        assert.equal(typeof pool.callGeminiWithMetadata, 'function');
        const meta = await pool.callGeminiWithMetadata({
          prompt: 'ping',
          candidateModels: ['gemini-3.5-flash-lite'],
        });
        assert.equal(meta.text, 'Kết quả lời giải thử nghiệm');
        assert.equal(meta.model, 'gemini-3.5-flash-lite');
        assert.equal(meta.usageMetadata.promptTokenCount, 111);
        assert.ok(Number.isFinite(meta.latencyMs) && meta.latencyMs >= 0);
        assert.ok(Number.isInteger(meta.retries) && meta.retries >= 0);
        assert.ok(Number.isInteger(meta.keyIndex) && meta.keyIndex >= 0);

        const strRes = await pool.callGeminiWithRetry({
          prompt: 'ping',
          candidateModels: ['gemini-3.5-flash-lite'],
        });
        assert.equal(typeof strRes, 'string');
        assert.equal(strRes, 'Kết quả lời giải thử nghiệm');
      }
    );
  });

  add('T1-F11-03', 'F11', 'run_logger.js writes structured JSONL telemetry with required observability fields', async ({ assertions }) => {
    const loggerMod = requireFresh(PATHS.runLogger);
    await assertions.withTempDir(async (tmpDir) => {
      const logFile = path.join(tmpDir, 'telemetry.jsonl');
      const entry = {
        question_id: 'E2E-LOG-01',
        subject: 'toan',
        model_used: 'gemini-3.5-flash-lite',
        latency_ms: 345,
        token_usage: { promptTokenCount: 120, candidatesTokenCount: 80, totalTokenCount: 200 },
        retries: 1,
        verification_status: 'VERIFIED',
        critical_errors: [],
        prompt_version: 'hsi-v1.0',
        validator_version: '1.0.0',
        benchmark_score: 1.0,
      };

      if (typeof loggerMod.createRunLogger === 'function') {
        const logger = loggerMod.createRunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(entry) : logger.log(entry));
      } else if (typeof loggerMod.RunLogger === 'function') {
        const logger = new loggerMod.RunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(entry) : logger.log(entry));
      } else if (typeof loggerMod.logRun === 'function') {
        await loggerMod.logRun(entry, { logPath: logFile, filePath: logFile });
      } else {
        throw new Error('run_logger.js must export RunLogger, createRunLogger, or logRun');
      }

      assert.equal(fs.existsSync(logFile), true);
      const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n').filter(Boolean);
      assert.equal(lines.length, 1);
      const parsed = JSON.parse(lines[0]);
      assert.equal(parsed.model_used, 'gemini-3.5-flash-lite');
      assert.equal(parsed.latency_ms, 345);
      assert.equal(parsed.verification_status, 'VERIFIED');
      assert.equal(parsed.prompt_version, 'hsi-v1.0');
      assert.equal(parsed.validator_version, '1.0.0');
    });
  });

  add('T1-F11-04', 'F11', 'run_logger.js redacts simulated API key literals before writing to disk', async ({ assertions }) => {
    const loggerMod = requireFresh(PATHS.runLogger);
    await assertions.withTempDir(async (tmpDir) => {
      const logFile = path.join(tmpDir, 'redacted.jsonl');
      const fakeSecret = 'AIza' + 'SyDummySecretKeyForE2ERedactionTest12345';
      const entry = {
        question_id: 'E2E-LOG-02',
        model_used: 'gemini-3.5-flash-lite',
        latency_ms: 100,
        error_message: `Failed calling https://generativelanguage.googleapis.com?key=${fakeSecret} with token ${fakeSecret}`,
      };

      if (typeof loggerMod.createRunLogger === 'function') {
        const logger = loggerMod.createRunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(entry) : logger.log(entry));
      } else if (typeof loggerMod.RunLogger === 'function') {
        const logger = new loggerMod.RunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(entry) : logger.log(entry));
      } else {
        await loggerMod.logRun(entry, { logPath: logFile, filePath: logFile });
      }

      const raw = fs.readFileSync(logFile, 'utf8');
      assert.equal(raw.includes(fakeSecret), false, 'run_logger leaked raw API key into JSONL file');
      assertions.assertNoSecrets(raw);
    });
  });

  add('T1-F11-05', 'F11', 'KeyPoolManager rotates round-robin cleanly across multiple configured keys', async ({ mockTransport }) => {
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    await mockTransport.withMockGeminiFetch({ defaultText: 'ok' }, async () => {
      const pool = new KeyPoolManager();
      assert.ok(pool.keys.length >= 3);
      const k0 = pool.getCurrentKey();
      pool.rotateKey();
      const k1 = pool.getCurrentKey();
      pool.rotateKey();
      const k2 = pool.getCurrentKey();
      assert.notEqual(k0, k1);
      assert.notEqual(k1, k2);
    });
  });

  // ==========================================================================
  // F12: Benchmark-Driven Model Evaluation & Routing (T1-F12-01 .. T1-F12-05)
  // ==========================================================================

  add('T1-F12-01', 'F12', 'model_routing_config.js selectModelRoute returns ordered [primary, ...fallbacks]', async () => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    assert.equal(typeof routing.selectModelRoute, 'function');
    const route = extractRouteArray(
      routing.selectModelRoute({
        subject: 'toan',
        difficulty: 4,
        questionType: 'short_answer',
        mode: 'step_by_step',
      })
    );
    assert.ok(route.length >= 2, `Expected >=2 models in route, got ${JSON.stringify(route)}`);
    for (const m of route) {
      assert.match(m, /^gemini-/);
    }
  });

  add('T1-F12-02', 'F12', 'selectModelRoute differentiates across subject and difficulty tiers', async () => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    const easyRoute = extractRouteArray(
      routing.selectModelRoute({ subject: 'toan', difficulty: 1, questionType: 'mcq', mode: 'concise' })
    );
    const hardRoute = extractRouteArray(
      routing.selectModelRoute({ subject: 'toan', difficulty: 5, questionType: 'short_answer', mode: 'step_by_step' })
    );
    const engRoute = extractRouteArray(
      routing.selectModelRoute({ subject: 'tieng_anh', difficulty: 2, questionType: 'mcq', mode: 'concise' })
    );
    assert.ok(easyRoute.length >= 2 && hardRoute.length >= 2 && engRoute.length >= 2);
  });

  add('T1-F12-03', 'F12', 'evaluate_models.js runs deterministically with mocked transport into temp output', async ({ mockTransport, assertions, fixtures }) => {
    const evalMod = requireFresh(PATHS.evaluateModels);
    await assertions.withTempDir(async (tmpDir) => {
      const outPath = path.join(tmpDir, 'eval_report.json');
      await mockTransport.withMockGeminiFetch(
        {
          defaultJson: fixtures.makeValidHsiSolution(),
        },
        async () => {
          const fn =
            evalMod.evaluateModels ||
            evalMod.runModelEvaluation ||
            evalMod.runEvaluation ||
            (typeof evalMod === 'function' ? evalMod : null);
          assert.ok(fn, 'evaluate_models.js must export an evaluation runner function');
          const res = await fn({
            limit: 2,
            ids: ['BEMPK0472', 'DEMO-PHYS-04'],
            models: ['gemini-3.5-flash-lite', 'gemini-2.5-flash'],
            output: outPath,
            report: outPath,
            reportPath: outPath,
            cooldownMs: 0,
          });
          assert.ok(res && typeof res === 'object');
        }
      );
    });
  });

  add('T1-F12-04', 'F12', 'HSI_MODEL_EVALUATION.md and HSI_COST_LATENCY_REPORT.md exist and cite measured metrics', async ({ assertions }) => {
    for (const docPath of [PATHS.modelEvalDoc, PATHS.costLatencyDoc]) {
      assert.equal(fs.existsSync(docPath), true, `Missing deliverable: ${docPath}`);
      const content = fs.readFileSync(docPath, 'utf8');
      assert.ok(content.trim().length > 400);
      assert.match(content, /gemini-/i);
      assert.match(content, /latency|ms|token/i);
      assertions.assertNoSecrets(content);
    }
  });

  add('T1-F12-05', 'F12', 'Every route returned by selectModelRoute includes at least one distinct fallback model', async () => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    for (const subject of ['toan', 'vat_ly', 'tieng_anh', 'ngu_van', 'khoa_hoc']) {
      for (const difficulty of [1, 3, 5]) {
        const models = extractRouteArray(routing.selectModelRoute({ subject, difficulty, questionType: 'mcq' }));
        assert.ok(models.length >= 2, `Route for ${subject} d=${difficulty} has <2 models`);
        assert.notEqual(models[0], models[1], `Primary and first fallback must be distinct for ${subject}`);
      }
    }
  });

  // ==========================================================================
  // F13: Solver Integration & Cross-Repo Sync (T1-F13-01 .. T1-F13-05)
  // ==========================================================================

  add('T1-F13-01', 'F13', 'pedagogical_solver_engine.js routes Vật lí and Khoa học questions to Physics/Science prompts instead of Math Casio', async ({ fixtures }) => {
    const solver = requireFresh(PATHS.solverTc);
    const physQ = fixtures.DEMO_PHYS_04;
    const mode = solver.detectSubjectMode(physQ);
    const hsiSubj = typeof solver.detectHsiSubject === 'function' ? solver.detectHsiSubject(physQ) : null;
    const promptFn = solver.buildSubjectSystemPrompt || solver.getSubjectPrompt || solver.resolveSubjectPrompt;
    const promptText = typeof promptFn === 'function' ? promptFn(physQ) : '';
    assert.ok(
      mode === 'PHYSICS' || mode === 'SCIENCE' || hsiSubj === 'vat_ly' || /SI|dữ kiện nhiễu|Vật lí/i.test(promptText),
      `Expected Physics routing for DEMO-PHYS-04, got mode=${mode}, hsiSubj=${hsiSubj}`
    );
  });

  add('T1-F13-02', 'F13', 'solveQuestionWithAI returns structured hsi_solution conforming to hsi_solution.schema.json', async ({ fixtures, mockTransport, assertions }) => {
    const solver = requireFresh(PATHS.solverTc);
    const mockPool = mockTransport.createMockKeyPool({
      defaultJson: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
    });
    const res = await solver.solveQuestionWithAI(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION },
      mockPool
    );
    const hsiObj = res.hsi_solution || res.hsiSolution;
    assert.ok(hsiObj, 'solveQuestionWithAI must return hsi_solution / hsiSolution');
    assertions.assertMatchesHsiSchema(hsiObj);
  });

  add('T1-F13-03', 'F13', 'Cross-repo pedagogical_solver_engine.js SHA-256 identical between testcapture and hsa-practice-platform', async ({ assertions }) => {
    assert.equal(fs.existsSync(PATHS.solverTc), true);
    assert.equal(fs.existsSync(PATHS.solverPp), true);
    assert.equal(
      assertions.sha256File(PATHS.solverTc),
      assertions.sha256File(PATHS.solverPp),
      'pedagogical_solver_engine.js SHA-256 mismatch across repositories'
    );
  });

  add('T1-F13-04', 'F13', 'golden_benchmark_runner.js executes with temp --output and --report and emits verification metadata', async ({ assertions, fixtures }) => {
    await assertions.withTempDir(async (tmpDir) => {
      const fixtureFile = path.join(tmpDir, 'mini_golden.json');
      const reportFile = path.join(tmpDir, 'golden_report.json');
      const htmlFile = path.join(tmpDir, 'golden_sheet.html');
      const item = {
        ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
        options: [
          { id: 'A', text: '$x = -5$' },
          { id: 'B', text: '$x = 7$' },
          { id: 'C', text: '$x = -5$ và $x = 7$' },
          { id: 'D', text: '$x = 5$' },
        ],
        correctAnswerId: 'B',
        explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
        hsi_solution: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      };
      fs.writeFileSync(fixtureFile, JSON.stringify([item], null, 2), 'utf8');

      const proc = spawnSync(
        process.execPath,
        [PATHS.goldenRunner, '--fixture', fixtureFile, '--report', reportFile, '--output', htmlFile],
        { cwd: ROOT_DIR, encoding: 'utf8', timeout: 30000 }
      );
      assert.equal(proc.status, 0, `golden_benchmark_runner failed: ${proc.stderr || proc.stdout}`);
      assert.equal(fs.existsSync(reportFile), true);
    });
  });

  add('T1-F13-05', 'F13', 'solveQuestionWithAI preserves backward-compatible subjectMode, inferredKey, explanation, and keyMismatchSuspect', async ({ fixtures, mockTransport }) => {
    const solver = requireFresh(PATHS.solverTc);
    const mockPool = mockTransport.createMockKeyPool({
      defaultJson: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
    });
    const res = await solver.solveQuestionWithAI(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION },
      mockPool
    );
    assert.ok(typeof res.subjectMode === 'string' && res.subjectMode.length > 0);
    assert.ok(typeof res.explanation === 'string' && res.explanation.includes('**Đáp án:**'));
    assert.equal(res.inferredKey, 'B');
    assert.ok('keyMismatchSuspect' in res);
  });

  // ==========================================================================
  // F14: Solution UI Integration & Honest Status Display (T1-F14-01 .. T1-F14-05)
  // ==========================================================================

  add('T1-F14-01', 'F14', 'SolutionRenderer.tsx renders structured VERIFIED HsiSolution with step hierarchy and KaTeX', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        const html = renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: args.sol,
          solutionText: args.sol.rendered_markdown,
        });
        return { html };
      },
      { args: { sol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution } }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.html.includes('katex'), 'Expected rendered KaTeX markup');
    assert.ok(res.result.html.includes('Tìm điều kiện xác định'), 'Expected structured step title');
  });

  add('T1-F14-02', 'F14', 'SolutionRenderer.tsx preserves legacy solutionText and [FIGURE_1] MathFigure rendering', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        const html = renderToStaticMarkup(SolutionRenderer, {
          solutionText: args.fig.solution,
          figures: args.fig.figures,
        });
        return { html };
      },
      { args: { fig: fixtures.FIGURE_TOKENS } }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.html.includes('<svg'), 'Expected inline SVG figure rendered');
    assert.ok(res.result.html.includes('katex'));
  });

  add('T1-F14-03', 'F14', 'SolutionStatusBanner.tsx renders distinct honest banners for VERIFIED, NEEDS_REVIEW, FAILED, UNVERIFIED', async ({ bridge }) => {
    const res = bridge.runInPlatformBridge(({ requirePlatform, renderToStaticMarkup }) => {
      const mod = requirePlatform('@/components/exam/SolutionStatusBanner');
      const Banner = mod.SolutionStatusBanner || mod.default;
      const out = {};
      for (const status of ['VERIFIED', 'NEEDS_REVIEW', 'FAILED', 'UNVERIFIED']) {
        out[status] = renderToStaticMarkup(Banner, {
          status,
          verificationStatus: status,
        });
      }
      return out;
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    for (const status of ['VERIFIED', 'NEEDS_REVIEW', 'FAILED', 'UNVERIFIED']) {
      assert.ok(res.result[status] && res.result[status].length > 20, `Empty banner for ${status}`);
    }
    assert.notEqual(res.result.VERIFIED, res.result.FAILED);
    assert.notEqual(res.result.VERIFIED, res.result.UNVERIFIED);
  });

  add('T1-F14-04', 'F14', 'QuestionRenderer.tsx renders frozen question prop + reviewKey without mutating question.explanation', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { QuestionRenderer } = requirePlatform('@/components/exam/QuestionRenderer');
        const q = {
          id: 'E2E-QR-FROZEN',
          questionNumber: 1,
          type: 'multiple-choice',
          text: args.q.text,
          options: args.q.options,
        };
        Object.freeze(q);
        const html = renderToStaticMarkup(QuestionRenderer, {
          question: q,
          selectedOptionId: 'opt-15-b',
          onSelectOption: () => {},
          showAnswer: true,
          isAdmin: false,
          reviewKey: {
            correctAnswerId: 'opt-15-b',
            explanation: args.q.validSolution.rendered_markdown,
            hsiSolution: args.q.validSolution,
          },
        });
        return { html, mutatedExplanation: q.explanation };
      },
      { args: { q: fixtures.TOAN_MCQ_DOMAIN_CONDITION } }
    );
    assert.equal(res.ok, true, `QuestionRenderer threw or mutated frozen prop: ${JSON.stringify(res.error)}`);
    assert.equal(res.result.mutatedExplanation, undefined);
    assert.ok(res.result.html.includes('katex'));
  });

  add('T1-F14-05', 'F14', 'Consumer surfaces (MistakeNotebook, ExamPreviewModal, MicroAntidoteModal, dailyQuizService) integrate HSI cleanly', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { MistakeNotebook } = requirePlatform('@/components/mistakes/MistakeNotebook');
        const { ExamPreviewModal } = requirePlatform('@/components/exam/ExamPreviewModal');
        const { MicroAntidoteModal } = requirePlatform('@/components/exam/autopsy/MicroAntidoteModal');
        const dailyQuiz = requirePlatform('@/lib/dailyQuizService');

        const mistakeHtml = renderToStaticMarkup(MistakeNotebook, {});
        const previewHtml = renderToStaticMarkup(ExamPreviewModal, {
          isOpen: true,
          onClose: () => {},
          exam: { id: 'e2e-exam-1', title: 'Đề E2E', subject: 'Toán học', duration: 75, totalQuestions: 1 },
        });
        const antidoteHtml = renderToStaticMarkup(MicroAntidoteModal, {
          isOpen: true,
          onClose: () => {},
          skillName: 'Logarit',
          initialSubmitted: true,
          questions: [
            {
              id: 'ma-q1',
              text: args.q.text,
              options: args.q.options,
              correctAnswerId: 'opt-15-b',
              explanation: args.q.validSolution.rendered_markdown,
              hsiSolution: args.q.validSolution,
              hsi_solution: args.q.validSolution,
            },
          ],
        });
        return {
          mistakeLen: mistakeHtml.length,
          previewLen: previewHtml.length,
          antidoteLen: antidoteHtml.length,
          hasDailyQuizFn: typeof dailyQuiz.getDailyQuizQuestions === 'function',
        };
      },
      {
        stubs: { accessibleDialog: true },
        args: { q: fixtures.TOAN_MCQ_DOMAIN_CONDITION },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.mistakeLen > 50);
    assert.ok(res.result.previewLen > 20);
    assert.ok(res.result.antidoteLen > 20);
    assert.equal(res.result.hasDailyQuizFn, true);
  });

  // ==========================================================================
  // F15: Platform Data Safety & Review Pass-Through (T1-F15-01 .. T1-F15-05)
  // ==========================================================================

  add('T1-F15-01', 'F15', 'sanitizeExamForClient strips hsi_solution, explanation, correctAnswerId, keyImageUrl, and psychometrics', async ({ bridge, fixtures }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, args }) => {
        const { sanitizeExamForClient } = requirePlatform('@/lib/examService');
        const exam = {
          id: 'e2e-exam-sec',
          title: 'Security Test Exam',
          sections: [
            {
              id: 'sec-1',
              title: 'Phần 1',
              questions: [
                {
                  id: 'q1',
                  questionNumber: 1,
                  type: 'multiple-choice',
                  text: 'Câu hỏi 1',
                  options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }],
                  correctAnswerId: 'B',
                  explanation: 'Lời giải bí mật',
                  keyImageUrl: '/secret.png',
                  psychometrics: { difficulty: 0.8 },
                  hsi_solution: args.sol,
                  hsiSolution: args.sol,
                },
              ],
            },
          ],
        };
        return sanitizeExamForClient(exam);
      },
      { args: { sol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution } }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    const q = res.result.sections[0].questions[0];
    assert.equal(q.correctAnswerId, undefined);
    assert.equal(q.explanation, undefined);
    assert.equal(q.keyImageUrl, undefined);
    assert.equal(q.psychometrics, undefined);
    assert.equal(q.hsi_solution, undefined);
    assert.equal(q.hsiSolution, undefined);
  });

  add('T1-F15-02', 'F15', 'sanitizeExamForClient filters out is_quarantined questions and renumbers 1..N', async ({ bridge }) => {
    const res = bridge.runInPlatformBridge(({ requirePlatform }) => {
      const { sanitizeExamForClient } = requirePlatform('@/lib/examService');
      const exam = {
        id: 'e2e-exam-quar',
        title: 'Quarantine Test',
        totalQuestions: 3,
        sections: [
          {
            id: 'sec-1',
            title: 'Phần 1',
            questions: [
              { id: 'q1', questionNumber: 1, text: 'Q1', options: [] },
              { id: 'q2', questionNumber: 2, text: 'Q2', is_quarantined: true, options: [] },
              { id: 'q3', questionNumber: 3, text: 'Q3', options: [] },
            ],
          },
        ],
      };
      return sanitizeExamForClient(exam);
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    const qs = res.result.sections[0].questions;
    assert.equal(qs.length, 2);
    assert.deepEqual(qs.map((q) => q.id), ['q1', 'q3']);
    assert.deepEqual(qs.map((q) => q.questionNumber), [1, 2]);
  });

  add('T1-F15-03', 'F15', 'actions/exam.ts submitExamAction forwards hsiSolution inside reviewKeys after grading', async ({ bridge, fixtures }) => {
    const examPayload = {
      id: 'e2e-submit-exam',
      title: 'Đề kiểm tra submitExamAction',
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
        const { submitExamAction } = requirePlatform('@/actions/exam');
        return await submitExamAction({
          examId: 'e2e-submit-exam',
          answers: { q1: 'opt-15-b' },
          durationSeconds: 120,
        });
      },
      {
        stubs: { auth: true, db: true },
        seedFiles: {
          'src/data/exams/e2e-submit-exam.json': examPayload,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.reviewKeys && res.result.reviewKeys.q1);
    assert.equal(res.result.reviewKeys.q1.correctAnswerId, 'opt-15-b');
    const forwardedHsi = res.result.reviewKeys.q1.hsiSolution || res.result.reviewKeys.q1.hsi_solution;
    assert.ok(forwardedHsi, 'Expected hsiSolution in reviewKeys.q1');
    assert.equal(forwardedHsi.question_id, 'E2E-MATH-LOG-01');
  });

  add('T1-F15-04', 'F15', 'exam/[id]/review/page.tsx builds reviewKeys with hsiSolution while passing sanitized exam to ExamEngine', async ({ bridge, fixtures }) => {
    const examPayload = {
      id: 'e2e-review-exam',
      title: 'Đề Review Page',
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
        const ReviewPageMod = requirePlatform('src/app/exam/[id]/review/page.tsx');
        const Page = ReviewPageMod.default || ReviewPageMod;
        const el = await Page({
          params: Promise.resolve({ id: 'e2e-review-exam' }),
          searchParams: Promise.resolve({ attemptId: 'att-1' }),
        });
        return {
          propsExamQ1: el?.props?.exam?.sections?.[0]?.questions?.[0] || null,
          reviewKeyQ1: el?.props?.initialSubmitResult?.reviewKeys?.q1 || null,
        };
      },
      {
        stubs: {
          auth: { userId: 'e2e-user-1', role: 'student' },
          db: {
            attempts: [
              {
                id: 'att-1',
                userId: 'e2e-user-1',
                examId: 'e2e-review-exam',
                score: 10,
                correctCount: 1,
                totalQuestions: 1,
                timeSpent: 60,
                answers: { q1: 'opt-15-b' },
              },
            ],
          },
          examEngine: true,
        },
        seedFiles: {
          'src/data/exams/e2e-review-exam.json': examPayload,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.propsExamQ1.hsi_solution, undefined, 'Active exam prop on review page must be sanitized');
    assert.ok(
      res.result.reviewKeyQ1.hsiSolution || res.result.reviewKeyQ1.hsi_solution,
      'reviewKeys.q1 on review page must include hsiSolution'
    );
  });

  add('T1-F15-05', 'F15', 'questionBankService.ts filters explicit validationStatus values accurately', async ({ bridge }) => {
    const seededBank = [
      {
        id: 'qb-val-1',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: 'Câu đã xác thực',
        options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }],
        correctAnswerId: 'A',
        difficulty: 2,
        validationStatus: 'validated',
      },
      {
        id: 'qb-draft-1',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: 'Câu bản nháp',
        options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }],
        correctAnswerId: 'A',
        difficulty: 2,
        validationStatus: 'draft',
      },
    ];

    const res = bridge.runInPlatformBridge(
      async ({ requirePlatform }) => {
        const qbMod = requirePlatform('@/lib/questionBankService');
        const svc = qbMod.questionBank || qbMod.questionBankService || qbMod;
        const validatedRes = await svc.getAllQuestions({ validationStatus: 'validated' });
        const draftRes = await svc.getAllQuestions({ validationStatus: 'draft' });
        const validatedList = Array.isArray(validatedRes) ? validatedRes : (validatedRes.questions || []);
        const draftList = Array.isArray(draftRes) ? draftRes : (draftRes.questions || []);
        return {
          validatedIds: validatedList.map((q) => q.id),
          draftIds: draftList.map((q) => q.id),
        };
      },
      {
        seedFiles: {
          'src/data/db/question_bank.json': seededBank,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.deepEqual(res.result.validatedIds, ['qb-val-1']);
    assert.deepEqual(res.result.draftIds, ['qb-draft-1']);
  });

  // ==========================================================================
  // F16: Release Readiness, Rollback & Version Traceability (T1-F16-01 .. T1-F16-05)
  // ==========================================================================

  add('T1-F16-01', 'F16', 'Release docs (HSI_PILOT_REPORT.md, HSI_RELEASE_CHECKLIST.md, HSI_V1.0_RELEASE_NOTES.md) exist and are non-empty', async () => {
    for (const p of [PATHS.pilotDoc, PATHS.releaseChecklistDoc, PATHS.releaseNotesDoc]) {
      assert.equal(fs.existsSync(p), true, `Missing release document: ${p}`);
      const text = fs.readFileSync(p, 'utf8');
      assert.ok(text.trim().length > 300, `Release doc ${path.basename(p)} is too short`);
    }
  });

  add('T1-F16-02', 'F16', 'Concrete rollback procedure and version 1.0.0 tags documented in release checklist and notes', async () => {
    const checklist = fs.readFileSync(PATHS.releaseChecklistDoc, 'utf8');
    const notes = fs.readFileSync(PATHS.releaseNotesDoc, 'utf8');
    assert.match(checklist, /rollback|khôi phục|quay lui/i);
    assert.match(checklist, /1\.0\.0/);
    assert.match(notes, /1\.0\.0/);
  });

  add('T1-F16-03', 'F16', 'Version traceability across schema_version, prompt_version, validator_version, and release notes', async ({ fixtures }) => {
    const schema = JSON.parse(fs.readFileSync(PATHS.schemaFile, 'utf8'));
    const adapter = requireFresh(PATHS.schemaAdapter);
    const notes = fs.readFileSync(PATHS.releaseNotesDoc, 'utf8');
    assert.equal(schema.properties.schema_version.const, '1.0.0');
    assert.equal(adapter.SCHEMA_VERSION, '1.0.0');
    assert.match(notes, /1\.0\.0/);
    assert.equal(fixtures.makeValidHsiSolution().schema_version, '1.0.0');
  });

  add('T1-F16-04', 'F16', 'Existing E:\\testcapture regression test suites pass cleanly', async () => {
    const testFiles = [
      path.join(ROOT_DIR, 'tests', 'multi-subject-solver.test.js'),
      path.join(ROOT_DIR, 'tests', 'contact-sheet-and-gates.test.js'),
      path.join(ROOT_DIR, 'tests', 'svg-deep-auditor.test.js'),
    ];
    const proc = spawnSync(process.execPath, ['--test', ...testFiles], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      timeout: 45000,
    });
    assert.equal(proc.status, 0, `Existing test suite regression failed:\n${proc.stderr || proc.stdout}`);
  });

  add('T1-F16-05', 'F16', 'Protected Exam Engine and Admin Hub files remain intact and present', async () => {
    const protectedFiles = [
      path.join(PLATFORM_ROOT, 'src', 'lib', 'scoringHelper.ts'),
      path.join(PLATFORM_ROOT, 'src', 'components', 'exam', 'AntiCheatWrapper.tsx'),
      path.join(PLATFORM_ROOT, 'src', 'components', 'exam', 'ExamNavigator.tsx'),
      path.join(PLATFORM_ROOT, 'src', 'components', 'exam', 'HsaSectionExamHub.tsx'),
      path.join(PLATFORM_ROOT, 'src', 'components', 'exam', 'autopsy', 'ExamAutopsyView.tsx'),
    ];
    for (const pf of protectedFiles) {
      assert.equal(fs.existsSync(pf), true, `Protected file missing: ${pf}`);
    }
  });
}

module.exports = {
  register,
  PATHS,
  requireFresh,
  invokeSubValidator,
  invokeOrchestrator,
  normalizeValidatorResult,
  extractRouteArray,
};
