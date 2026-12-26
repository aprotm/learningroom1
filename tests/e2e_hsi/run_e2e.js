'use strict';

/**
 * run_e2e.js — CLI entrypoint & orchestrator for HSARoom Solution Intelligence (HSI) v1.0 E2E suite.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const registryMod = require('./e2e_registry');
const mockTransport = require('./mock_transport');
const bridge = require('./platform_ts_bridge');
const fixtures = require('./fixtures_hsi');
const assertions = require('./assertions_helpers');

const E2E_DIR = __dirname;

const CORE_INFRA_FILES = [
  'e2e_registry.js',
  'mock_transport.js',
  'platform_ts_bridge.js',
  'fixtures_hsi.js',
  'assertions_helpers.js',
  'run_e2e.js',
];

const TIER_FILES = [
  { tier: 1, file: 'tier1_feature_coverage.js' },
  { tier: 2, file: 'tier2_boundary_corner.js' },
  { tier: 3, file: 'tier3_pairwise.js' },
  { tier: 4, file: 'tier4_scenarios.js' },
];

function printHelp() {
  console.log([
    'HSI v1.0 Opaque-Box E2E Test Runner',
    '',
    'Usage:',
    '  node tests/e2e_hsi/run_e2e.js [options]',
    '',
    'Options:',
    '  --self-check         Verify syntax, registry thresholds, fixtures, mock determinism, checksums, and 0 secrets',
    '  --tier=1|2|3|4       Run only tests in the specified tier (1..4)',
    '  --feature=F1..F16    Run only tests covering the specified feature (F1..F16)',
    '  --live-smoke         Allow bounded live Gemini API smoke tests (strictly capped at <= 2 questions)',
    '  --json               Emit machine-readable JSON summary',
    '  --help, -h           Show this help message',
  ].join('\n'));
}

function parseArgs(argv) {
  const opts = {
    selfCheck: false,
    tier: null,
    feature: null,
    liveSmoke: false,
    json: false,
    help: false,
    unknownFlags: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--self-check') {
      opts.selfCheck = true;
    } else if (arg === '--live-smoke') {
      opts.liveSmoke = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg.startsWith('--tier=')) {
      opts.tier = Number(arg.slice('--tier='.length));
    } else if (arg === '--tier' && i + 1 < argv.length) {
      opts.tier = Number(argv[++i]);
    } else if (arg.startsWith('--feature=')) {
      opts.feature = arg.slice('--feature='.length).trim().toUpperCase();
    } else if (arg === '--feature' && i + 1 < argv.length) {
      opts.feature = argv[++i].trim().toUpperCase();
    } else {
      opts.unknownFlags.push(arg);
    }
  }

  return opts;
}

function loadTierFileIntoRegistry(filePath, registry) {
  const loaded = require(filePath);
  if (typeof loaded === 'function') {
    loaded(registry);
  } else if (loaded && typeof loaded.register === 'function') {
    loaded.register(registry);
  } else if (Array.isArray(loaded)) {
    for (const t of loaded) registry.registerTest(t);
  } else if (loaded && Array.isArray(loaded.tests)) {
    for (const t of loaded.tests) registry.registerTest(t);
  } else {
    throw new Error(`Tier module ${path.basename(filePath)} must export register(registry), a function, an array, or { tests }.`);
  }
}

function checkSyntax(filePath) {
  const res = spawnSync(process.execPath, ['--check', filePath], {
    encoding: 'utf8',
    timeout: 15000,
  });
  return {
    ok: res.status === 0,
    stderr: (res.stderr || '').trim(),
  };
}

async function verifyMockTransportDeterminism() {
  const runOnce = async () => {
    const pool = mockTransport.createMockKeyPool({
      rateLimitKeyIndices: [0],
      latencyMs: 17,
      rules: [
        {
          promptIncludes: 'HSI_DET_TEST',
          response: {
            text: '{"step":"1","answer":"B"}',
            promptTokenCount: 100,
            candidatesTokenCount: 25,
            totalTokenCount: 125,
          },
        },
      ],
    });
    const metaRes = await pool.callGeminiWithMetadata({
      prompt: 'HSI_DET_TEST',
      candidateModels: ['gemini-3.5-flash-lite'],
    });

    const fetchRes = await mockTransport.withMockGeminiFetch(
      {
        enforceHeaderAuth: true,
        defaultText: '{"ok":true,"val":42}',
      },
      async ({ callLog }) => {
        const res = await globalThis.fetch(
          'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': mockTransport.DEFAULT_DUMMY_KEYS[0],
            },
            body: JSON.stringify({ contents: [{ parts: [{ text: 'ping' }] }] }),
          }
        );
        const body = await res.json();
        return {
          status: res.status,
          text: body.candidates[0].content.parts[0].text,
          callLog,
        };
      }
    );

    return { metaRes, fetchRes, poolLog: pool.getCallLog() };
  };

  const run1 = await runOnce();
  const run2 = await runOnce();

  if (JSON.stringify(run1) !== JSON.stringify(run2)) {
    throw new Error('Mock transport determinism check failed: run1 and run2 diverged.');
  }
  if (run1.metaRes.keyIndex !== 1) {
    throw new Error(`Expected 429 rotation to keyIndex 1, got ${run1.metaRes.keyIndex}`);
  }
  if (run1.fetchRes.callLog.length !== 1 || !run1.fetchRes.callLog[0].hasHeaderKey || run1.fetchRes.callLog[0].hasQueryKey) {
    throw new Error('Mock fetch header enforcement check failed.');
  }
  return true;
}

async function runSelfCheck(opts) {
  const report = {
    mode: 'self-check',
    checks: [],
    missingTierFiles: [],
    registryCounts: null,
    passed: false,
  };

  const record = (name, ok, detail) => {
    report.checks.push({ name, ok, detail });
  };

  // 1. Syntax checks across all existing core + tier files
  const allExpectedFiles = [...CORE_INFRA_FILES, ...TIER_FILES.map((t) => t.file)];
  const syntaxFailures = [];
  for (const rel of allExpectedFiles) {
    const full = path.join(E2E_DIR, rel);
    if (!fs.existsSync(full)) {
      if (TIER_FILES.some((t) => t.file === rel)) {
        report.missingTierFiles.push(rel);
      } else {
        syntaxFailures.push(`${rel}: missing core file`);
      }
      continue;
    }
    const syn = checkSyntax(full);
    if (!syn.ok) {
      syntaxFailures.push(`${rel}: ${syn.stderr}`);
    }
  }
  record(
    'syntax_check',
    syntaxFailures.length === 0,
    syntaxFailures.length === 0 ? 'All present JS files passed node --check.' : syntaxFailures.join('; ')
  );

  // 2. Fixture integrity + schema helper sanity
  let fixtureOk = true;
  let fixtureDetail = 'Core multi-subject, adversarial, and edge fixtures valid.';
  try {
    const sample = fixtures.makeValidHsiSolution();
    assertions.assertMatchesHsiSchema(sample, null);
    assertions.assertKatexCompiles(sample.rendered_markdown);
    assertions.assertPureVietnameseNoEmoji(sample.rendered_markdown);
    assertions.assertMatchesHsiSchema(fixtures.DEMO_MATH_01.refusalSolution, null);
    if (!fixtures.TOAN_MCQ_DOMAIN_CONDITION.text.includes('\\log_2')) {
      throw new Error('Missing TOAN_MCQ_DOMAIN_CONDITION fixture.');
    }
    if (!fixtures.DEMO_PHYS_04.text.includes('11\\text{ cm}')) {
      throw new Error('Missing DEMO_PHYS_04 11 cm fixture.');
    }
    if (fixtures.TIENG_ANH_01_Q26.correctAnswerId !== 'opt-26-c') {
      throw new Error('Missing TIENG_ANH_01_Q26 opt-26-c fixture.');
    }
    if (!fixtures.NGU_VAN_UNDERLINE_DEMO.text.includes('<u>tự phát</u>')) {
      throw new Error('Missing NGU_VAN_UNDERLINE_DEMO <u> fixture.');
    }
  } catch (err) {
    fixtureOk = false;
    fixtureDetail = err.message;
  }
  record('fixture_integrity', fixtureOk, fixtureDetail);

  // 3. Immutable checksum snapshot & guard
  let checksumOk = true;
  let checksumDetail = '';
  try {
    const snap1 = fixtures.snapshotImmutableChecksums();
    const snap2 = fixtures.snapshotImmutableChecksums();
    assertions.assertImmutableChecksums(snap1, snap2);
    checksumDetail = `Verified immutable SHA-256 baseline (${Object.keys(snap1).join(', ')}).`;
  } catch (err) {
    checksumOk = false;
    checksumDetail = err.message;
  }
  record('immutable_checksums', checksumOk, checksumDetail);

  // 4. Mock transport determinism across 2 identical runs
  let mockOk = true;
  let mockDetail = '2 identical mocked runs matched with 429 rotation and header-auth enforcement.';
  try {
    await verifyMockTransportDeterminism();
  } catch (err) {
    mockOk = false;
    mockDetail = err.message;
  }
  record('mock_transport_determinism', mockOk, mockDetail);

  // 5. Secret-leak scan across tests/e2e_hsi
  let secretOk = true;
  let secretDetail = '';
  try {
    const scan = assertions.assertNoSecrets(E2E_DIR);
    secretDetail = `Scanned ${scan.scannedFiles} files in tests/e2e_hsi/; 0 secrets found.`;
  } catch (err) {
    secretOk = false;
    secretDetail = err.message;
  }
  record('secret_scan', secretOk, secretDetail);

  // 6. Tier file presence & Registry count validation
  if (report.missingTierFiles.length > 0) {
    record(
      'tier_files_and_registry_counts',
      false,
      `Missing tier files (awaiting e2e_test_writer): ${report.missingTierFiles.join(', ')}`
    );
  } else {
    try {
      const reg = registryMod.createRegistry();
      for (const tf of TIER_FILES) {
        loadTierFileIntoRegistry(path.join(E2E_DIR, tf.file), reg);
      }
      const val = registryMod.validateRegistryCounts(reg);
      report.registryCounts = val.counts;
      record(
        'tier_files_and_registry_counts',
        val.valid,
        val.valid
          ? `Registry valid: total=${val.counts.total} (T1=${val.counts.tier1}, T2=${val.counts.tier2}, T3=${val.counts.tier3}, T4=${val.counts.tier4}).`
          : val.errors.join('; ')
      );
    } catch (err) {
      record('tier_files_and_registry_counts', false, err.message);
    }
  }

  report.passed = report.checks.every((c) => c.ok);

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('=== HSI v1.0 E2E Self-Check ===');
    for (const c of report.checks) {
      console.log(`[${c.ok ? 'PASS' : 'FAIL'}] ${c.name}: ${c.detail}`);
    }
    if (report.missingTierFiles.length > 0) {
      console.log(`Missing tier files: ${report.missingTierFiles.join(', ')}`);
    }
    console.log(`Self-Check Result: ${report.passed ? 'PASS' : 'FAIL'}`);
  }

  process.exitCode = report.passed ? 0 : 1;
}

async function runSuite(opts) {
  if (opts.tier !== null && ![1, 2, 3, 4].includes(opts.tier)) {
    console.error(`Invalid --tier value "${opts.tier}". Expected 1, 2, 3, or 4.`);
    process.exitCode = 1;
    return;
  }
  if (opts.feature !== null && !registryMod.FEATURE_IDS.includes(opts.feature)) {
    console.error(`Invalid --feature value "${opts.feature}". Expected one of ${registryMod.FEATURE_IDS.join(', ')}.`);
    process.exitCode = 1;
    return;
  }

  // Ensure all required tier files exist
  const missingTiers = TIER_FILES.filter((tf) => !fs.existsSync(path.join(E2E_DIR, tf.file)));
  if (missingTiers.length > 0) {
    const msg = `Cannot run E2E suite — missing tier file(s): ${missingTiers.map((m) => m.file).join(', ')}`;
    if (opts.json) {
      console.log(JSON.stringify({ ok: false, error: msg, missingTierFiles: missingTiers.map((m) => m.file) }, null, 2));
    } else {
      console.error(msg);
    }
    process.exitCode = 1;
    return;
  }

  const reg = registryMod.createRegistry();
  for (const tf of TIER_FILES) {
    loadTierFileIntoRegistry(path.join(E2E_DIR, tf.file), reg);
  }

  const countValidation = reg.validate();
  if (!countValidation.valid) {
    const msg = `Registry threshold validation failed:\n - ${countValidation.errors.join('\n - ')}`;
    if (opts.json) {
      console.log(JSON.stringify({ ok: false, error: msg, errors: countValidation.errors, counts: countValidation.counts }, null, 2));
    } else {
      console.error(msg);
    }
    process.exitCode = 1;
    return;
  }

  const selectedTests = reg.listTests({
    tier: opts.tier,
    feature: opts.feature,
  });

  if (selectedTests.length === 0) {
    console.error('No tests matched the specified filter.');
    process.exitCode = 1;
    return;
  }

  if (opts.liveSmoke) {
    mockTransport.assertBoundedLiveSmoke(mockTransport.LIVE_SMOKE_MAX_QUESTIONS);
  }

  const immutableBefore = fixtures.snapshotImmutableChecksums();
  const results = [];
  let liveFetchGuardRestore = null;

  if (!opts.liveSmoke) {
    const prevFetch = globalThis.fetch;
    globalThis.fetch = async function unmockedFetchGuard(url) {
      throw new Error(`[E2E_FETCH_GUARD] Unmocked network call blocked in default mode: ${String(url)}`);
    };
    liveFetchGuardRestore = () => {
      globalThis.fetch = prevFetch;
    };
  }

  const ctx = {
    liveSmoke: opts.liveSmoke,
    liveSmokeMaxQuestions: mockTransport.LIVE_SMOKE_MAX_QUESTIONS,
    mockTransport,
    bridge,
    fixtures,
    assertions,
    registry: reg,
  };

  try {
    for (const t of selectedTests) {
      const startMs = Date.now();
      try {
        await t.run(ctx);
        results.push({
          id: t.id,
          tier: t.tier,
          feature: t.feature,
          features: t.features,
          title: t.title,
          status: 'PASS',
          durationMs: Date.now() - startMs,
          error: null,
        });
      } catch (err) {
        results.push({
          id: t.id,
          tier: t.tier,
          feature: t.feature,
          features: t.features,
          title: t.title,
          status: 'FAIL',
          durationMs: Date.now() - startMs,
          error: err && err.stack ? err.stack : String(err),
        });
      }
    }
  } finally {
    if (liveFetchGuardRestore) liveFetchGuardRestore();
  }

  // Post-run invariants: immutable files & secret-leak scan
  let invariantError = null;
  try {
    assertions.assertImmutableChecksums(immutableBefore);
    assertions.assertNoSecrets(E2E_DIR);
    const combinedLogs = results.map((r) => r.error || '').join('\n');
    assertions.assertNoSecrets(combinedLogs);
  } catch (err) {
    invariantError = err.message;
  }

  const passedCount = results.filter((r) => r.status === 'PASS').length;
  const failedCount = results.filter((r) => r.status === 'FAIL').length;

  const byTier = { 1: { pass: 0, fail: 0 }, 2: { pass: 0, fail: 0 }, 3: { pass: 0, fail: 0 }, 4: { pass: 0, fail: 0 } };
  const byFeature = Object.fromEntries(registryMod.FEATURE_IDS.map((f) => [f, { pass: 0, fail: 0 }]));

  for (const r of results) {
    const bucket = r.status === 'PASS' ? 'pass' : 'fail';
    byTier[r.tier][bucket] += 1;
    for (const f of r.features) {
      if (byFeature[f]) byFeature[f][bucket] += 1;
    }
  }

  const allPassed = failedCount === 0 && passedCount > 0 && !invariantError;

  if (opts.json) {
    console.log(JSON.stringify({
      ok: allPassed,
      total: results.length,
      passed: passedCount,
      failed: failedCount,
      invariantError,
      byTier,
      byFeature,
      failures: results.filter((r) => r.status === 'FAIL'),
    }, null, 2));
  } else {
    console.log('=== HSI v1.0 E2E Execution Summary ===');
    console.log(`Total: ${results.length} | Passed: ${passedCount} | Failed: ${failedCount}`);
    console.log('Per-Tier:');
    for (const tier of [1, 2, 3, 4]) {
      console.log(`  Tier ${tier}: ${byTier[tier].pass} passed, ${byTier[tier].fail} failed`);
    }
    console.log('Per-Feature:');
    for (const f of registryMod.FEATURE_IDS) {
      console.log(`  ${f}: ${byFeature[f].pass} passed, ${byFeature[f].fail} failed`);
    }
    if (failedCount > 0) {
      console.log('\nFailures:');
      for (const r of results.filter((x) => x.status === 'FAIL')) {
        console.log(`- [${r.id}] ${r.title}\n  ${String(r.error).split('\n').slice(0, 4).join('\n  ')}`);
      }
    }
    if (invariantError) {
      console.error(`\n[INVARIANT FAILURE] ${invariantError}`);
    }
  }

  process.exitCode = allPassed ? 0 : 1;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exitCode = 0;
    return;
  }
  if (opts.unknownFlags.length > 0) {
    console.error(`Unknown flag(s): ${opts.unknownFlags.join(', ')}`);
    printHelp();
    process.exitCode = 1;
    return;
  }
  if (opts.selfCheck) {
    await runSelfCheck(opts);
    return;
  }
  await runSuite(opts);
}

main().catch((err) => {
  console.error('Fatal runner error:', err);
  process.exitCode = 1;
});
