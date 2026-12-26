'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const { KeyPoolManager, redactSecrets } = require('../scripts/engine/key_pool_manager');
const {
  RunLogger,
  createRunLogger,
  logSolutionRun,
  readRunLogs
} = require('../scripts/hsi/observability/run_logger');
const {
  ROUTING_CONFIG_VERSION,
  MODEL_ROUTING_TABLE,
  MODEL_PRICING_USD_PER_1M,
  selectModelRoute,
  estimateCallCostUsd,
  getModelCapabilities
} = require('../scripts/hsi/routing/model_routing_config');
const { evaluateModels } = require('../scripts/hsi/evaluate_models');
const {
  detectSubjectMode,
  detectDetailedSubject,
  buildSubjectSystemPrompt,
  sanitizeLegacySubjectData,
  checkAnswerKeyDiscrepancy,
  solveQuestionWithAI
} = require('../scripts/engine/pedagogical_solver_engine');
const { validateHsiSolutionSchema } = require('../scripts/hsi/schema_adapter');

const ROOT_DIR = path.resolve(__dirname, '..');
const SOLVER_TC = path.join(ROOT_DIR, 'scripts', 'engine', 'pedagogical_solver_engine.js');
const SOLVER_PP = 'E:\\hsa-practice-platform\\scripts\\engine\\pedagogical_solver_engine.js';

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('F11: KeyPoolManager skips exhaustedKeys, uses x-goog-api-key header, returns metadata, and redacts secrets', async () => {
  const pool = new KeyPoolManager({
    keys: [
      'mock-e2e-dummy-key-0000000001',
      'mock-e2e-dummy-key-0000000002',
      'mock-e2e-dummy-key-0000000003'
    ]
  });

  assert.equal(pool.hasKeys(), true);
  assert.equal(pool.getAvailableKeyCount(), 3);
  assert.equal(pool.getCurrentKey(), 'mock-e2e-dummy-key-0000000001');

  pool.markExhausted('mock-e2e-dummy-key-0000000001');
  assert.equal(pool.getAvailableKeyCount(), 2);
  assert.equal(pool.getCurrentKey(), 'mock-e2e-dummy-key-0000000002');

  pool.markExhausted('mock-e2e-dummy-key-0000000002');
  assert.equal(pool.getCurrentKey(), 'mock-e2e-dummy-key-0000000003');

  pool.resetExhaustedKeys();
  assert.equal(pool.getAvailableKeyCount(), 3);

  // Secret redaction check
  const fakeKey = 'AIza' + 'SyUnitTestSecretValue1234567890';
  const scrubbed = redactSecrets(`Failed calling https://example.com?key=${fakeKey} with token ${fakeKey}`);
  assert.equal(scrubbed.includes(fakeKey), false);

  // Header auth & metadata check via mocked fetch
  const prevFetch = globalThis.fetch;
  const capturedCalls = [];
  globalThis.fetch = async (url, init = {}) => {
    capturedCalls.push({ url: String(url), headers: init.headers || {} });
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: 'Ta có $x = 7$.\n\n**Đáp án:** B' }] }
            }
          ],
          usageMetadata: {
            promptTokenCount: 150,
            candidatesTokenCount: 45,
            thoughtsTokenCount: 20,
            totalTokenCount: 215
          }
        };
      }
    };
  };

  try {
    const meta = await pool.callGeminiWithMetadata({
      prompt: 'Test prompt',
      candidateModels: ['gemini-3.5-flash-lite']
    });
    assert.equal(capturedCalls.length, 1);
    assert.equal(capturedCalls[0].url.includes('?key='), false);
    assert.equal(capturedCalls[0].headers['x-goog-api-key'], 'mock-e2e-dummy-key-0000000003');
    assert.equal(meta.model, 'gemini-3.5-flash-lite');
    assert.equal(meta.usageMetadata.promptTokenCount, 150);
    assert.equal(meta.usageMetadata.totalTokenCount, 215);
    assert.equal(typeof meta.latencyMs, 'number');
  } finally {
    globalThis.fetch = prevFetch;
  }
});

test('F11: RunLogger writes structured JSONL telemetry and scrubs nested secrets', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsi-m4-logger-'));
  const logFile = path.join(tmpDir, 'runs.jsonl');
  const fakeKey = 'AIza' + 'SyRunLoggerTestKey9876543210abcd';

  try {
    const logger = createRunLogger({ logPath: logFile });
    logger.logRun({
      question_id: 'TEST-Q-01',
      subject: 'toan',
      difficulty: 4,
      model_used: 'gemini-2.5-flash',
      latency_ms: 420,
      token_usage: { promptTokenCount: 200, candidatesTokenCount: 90, totalTokenCount: 290 },
      retries: 1,
      verification_status: 'VERIFIED',
      critical_errors: [],
      prompt_version: 'hsi-v1.0',
      validator_version: '1.0.0',
      benchmark_score: 1.0,
      nestedSecret: {
        apiKey: fakeKey,
        endpoint: `https://generativelanguage.googleapis.com/v1beta/models?key=${fakeKey}`
      }
    });

    const raw = fs.readFileSync(logFile, 'utf8');
    assert.equal(raw.includes(fakeKey), false);
    const logs = readRunLogs(logFile);
    assert.equal(logs.length, 1);
    assert.equal(logs[0].question_id, 'TEST-Q-01');
    assert.equal(logs[0].model_used, 'gemini-2.5-flash');
    assert.equal(logs[0].token_usage.total_tokens, 290);
    assert.equal(logs[0].nestedSecret.apiKey, '[REDACTED_SECRET]');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('F12: model_routing_config selects evidence-based routes and estimates cost accurately', () => {
  assert.equal(ROUTING_CONFIG_VERSION, '1.0.0');
  assert.ok(MODEL_ROUTING_TABLE.fast_standard.length >= 2);
  assert.ok(MODEL_PRICING_USD_PER_1M['gemini-3.5-flash-lite']);

  const easyMathRoute = selectModelRoute({ subject: 'toan', difficulty: 1, questionType: 'mcq', mode: 'concise' });
  assert.equal(Array.isArray(easyMathRoute), true);
  assert.equal(easyMathRoute[0], 'gemini-3.5-flash-lite');
  assert.notEqual(easyMathRoute[0], easyMathRoute[1]);

  const vdcMathRoute = selectModelRoute({ subject: 'toan', difficulty: 5, questionType: 'short_answer', mode: 'step_by_step' });
  assert.equal(vdcMathRoute[0], 'gemini-2.5-flash');
  assert.ok(vdcMathRoute.thinkingBudget >= 1024);

  const fallbackEmpty = selectModelRoute({});
  assert.ok(fallbackEmpty.length >= 2);

  const cost = estimateCallCostUsd('gemini-3.5-flash-lite', {
    promptTokenCount: 1000,
    candidatesTokenCount: 500
  });
  assert.ok(cost > 0 && cost < 0.01);

  const cap = getModelCapabilities('gemini-2.5-flash');
  assert.equal(cap.supportsThinkingBudget, true);
});

test('F13: pedagogical_solver_engine routes Physics/Science properly, refuses broken prompts, and matches SHA-256 across repos', async () => {
  assert.equal(detectSubjectMode({ id: 'DEMO-PHYS-04', subject: 'Vật lí' }), 'PHYSICS');
  assert.equal(detectDetailedSubject({ id: 'DEMO-PHYS-04', subject: 'Vật lí' }), 'vat_ly');
  assert.equal(detectSubjectMode({ id: 'hoa-hoc-01', subject: 'Hóa học' }), 'SCIENCE');
  assert.equal(detectDetailedSubject({ id: 'hoa-hoc-01', subject: 'Hóa học' }), 'hoa_hoc');
  assert.match(buildSubjectSystemPrompt({ id: 'DEMO-PHYS-04', subject: 'Vật lí' }), /SI|dữ kiện nhiễu/);

  const qPreserved = sanitizeLegacySubjectData({
    id: 'tieng-anh-01-q26',
    subject: 'Tiếng Anh',
    options: [
      { id: 'opt-26-a', text: 'Option A (1)' },
      { id: 'opt-26-c', text: 'Option C (3)' }
    ],
    correctAnswerId: 'opt-26-c'
  });
  assert.equal(qPreserved.options[0].id, 'opt-26-a');
  assert.equal(qPreserved.options[0].text, 'Option A');
  assert.equal(qPreserved.correctAnswerId, 'opt-26-c');

  const disc = checkAnswerKeyDiscrepancy({ id: 'tieng-anh-01-q26', type: 'mcq', correctAnswerId: 'opt-26-c' }, 'D');
  assert.equal(disc.hasMismatch, true);
  assert.equal(disc.originalKey, 'C');
  assert.equal(disc.storedKey, 'C');
  assert.equal(disc.aiInferredKey, 'D');
  assert.equal(disc.inferredKey, 'D');

  // Refusal path on DEMO-MATH-01 even if mock AI tries to force an option
  const mockPool = {
    async callGeminiWithRetry() {
      return 'Phương trình có nghiệm $x = \\pm\\dfrac{\\pi}{3} + k2\\pi$. Chọn phương án gần nhất.\n\n**Đáp án:** C';
    },
    rotateKey() {}
  };
  const refusalRes = await solveQuestionWithAI(
    {
      id: 'DEMO-MATH-01',
      subject: 'Toán học',
      type: 'mcq',
      text: 'Tìm nghiệm của phương trình $\\dfrac{\\sin 3x + \\cos 3x}{1 + 2\\sin 2x} = \\cos 2x + 3 - 5\\cos x - \\sin x$.',
      options: [
        { id: 'A', text: '$x = \\pm\\dfrac{\\pi}{6} + k2\\pi$' },
        { id: 'B', text: '$x = \\pm\\dfrac{\\pi}{4} + k2\\pi$' },
        { id: 'C', text: '$x = \\pm\\dfrac{\\pi}{3} + k\\pi$' },
        { id: 'D', text: '$x = \\dfrac{\\pi}{3} + k2\\pi$' }
      ]
    },
    mockPool
  );
  assert.ok(refusalRes.hsiSolution);
  assert.equal(refusalRes.hsiSolution.pedagogical_mode, 'diagnostic_refusal');
  assert.equal(refusalRes.hsiSolution.final_answer.refused_forced_choice, true);
  assert.equal(refusalRes.hsiSolution.final_answer.value, null);
  assert.equal(validateHsiSolutionSchema(refusalRes.hsiSolution).valid, true);
  assert.equal(/\*\*Đáp án:\*\*\s*[A-D]\b/.test(refusalRes.explanation), false);

  // Cross-repo SHA-256 parity
  assert.equal(sha256File(SOLVER_TC), sha256File(SOLVER_PP));
});
