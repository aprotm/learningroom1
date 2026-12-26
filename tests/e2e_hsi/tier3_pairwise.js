'use strict';

/**
 * tier3_pairwise.js — 20 Tier 3 Cross-Feature Pairwise Combinatorial Interaction E2E Tests (T3-PW-01 .. T3-PW-20)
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

function register(registry) {
  const add = (id, features, title, run) => {
    registry.registerTest({
      id,
      tier: 3,
      feature: features[0],
      features,
      title,
      run,
    });
  };

  add('T3-PW-01', ['F13', 'F10', 'F6', 'F14'], 'Solver -> Validation Orchestrator -> Schema Adapter -> UI Status Banner (VERIFIED Happy Path)', async ({ fixtures, mockTransport, bridge }) => {
    const solver = requireFresh(PATHS.solverTc);
    const adapter = requireFresh(PATHS.schemaAdapter);
    const mockPool = mockTransport.createMockKeyPool({
      defaultJson: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
    });
    const solveRes = await solver.solveQuestionWithAI(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'VERIFIED' },
      mockPool
    );
    const rawHsi = solveRes.hsi_solution || solveRes.hsiSolution || fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution;
    const valOut = await invokeOrchestrator(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'VERIFIED' },
      rawHsi
    );
    assert.equal(valOut.verification_status, 'VERIFIED');

    const adaptedQ = adapter.adaptQuestionWithHsiSolution(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION },
      { ...rawHsi, verification_status: valOut.verification_status, validation_dimensions: valOut.validation_dimensions }
    );

    const uiRes = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        return renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: args.q.hsi_solution,
          solutionText: args.q.explanation,
        });
      },
      { args: { q: adaptedQ } }
    );
    assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
    assert.ok(uiRes.result.includes('katex'));
  });

  add('T3-PW-02', ['F13', 'F10', 'F6', 'F14'], 'Solver -> Validation -> Adapter -> UI Status Banner (FAILED Gating on DROPPED_DOMAIN_CONDITION)', async ({ fixtures, bridge }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const droppedSol = fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution;
    const valOut = await invokeOrchestrator(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'VERIFIED' },
      droppedSol
    );
    assert.equal(valOut.verification_status, 'FAILED');
    assert.ok(valOut.critical_errors.length >= 1);

    const adaptedQ = adapter.adaptQuestionWithHsiSolution(
      { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION },
      {
        ...droppedSol,
        verification_status: 'FAILED',
        validation_dimensions: valOut.validation_dimensions,
        critical_errors: valOut.critical_errors,
      }
    );

    const uiRes = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        return renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: args.q.hsi_solution,
          solutionText: args.q.explanation,
        });
      },
      { args: { q: adaptedQ } }
    );
    assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
    assert.equal(/Đã kiểm chứng|Đã xác thực|data-verification-status="VERIFIED"/i.test(uiRes.result), false);
  });

  add('T3-PW-03', ['F4', 'F10', 'F11'], 'Benchmark Runner -> Validation Orchestrator -> Run Logger JSONL Telemetry', async ({ assertions }) => {
    const runner = requireFresh(PATHS.benchmarkRunner);
    const loggerMod = requireFresh(PATHS.runLogger);
    await assertions.withTempDir(async (tmpDir) => {
      const repFile = path.join(tmpDir, 'pw3_report.json');
      const htmlFile = path.join(tmpDir, 'pw3_sheet.html');
      const logFile = path.join(tmpDir, 'pw3_runs.jsonl');
      const report = await runner.runHsiBenchmark({
        ids: ['BEMPK0472', 'DEMO-PHYS-04'],
        liveAi: false,
        report: repFile,
        output: htmlFile,
      });

      const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
      for (const rec of report.items) {
        const rawQ = bm.items.find((i) => i.id === rec.id);
        const valOut = await invokeOrchestrator(rawQ, rawQ.explanation || '');
        const logEntry = {
          question_id: rec.id,
          model_used: 'deterministic-qa',
          latency_ms: rec.latencyMs,
          token_usage: { promptTokenCount: 0, candidatesTokenCount: 0, totalTokenCount: 0 },
          retries: 0,
          verification_status: valOut.verification_status,
          critical_errors: valOut.critical_errors,
          prompt_version: 'hsi-v1.0',
          validator_version: valOut.validator_version || '1.0.0',
          benchmark_score: rec.referenceKeyMatch ? 1 : 0,
        };
        if (typeof loggerMod.createRunLogger === 'function') {
          const logger = loggerMod.createRunLogger({ logPath: logFile, filePath: logFile });
          await (logger.logRun ? logger.logRun(logEntry) : logger.log(logEntry));
        } else if (typeof loggerMod.RunLogger === 'function') {
          const logger = new loggerMod.RunLogger({ logPath: logFile, filePath: logFile });
          await (logger.logRun ? logger.logRun(logEntry) : logger.log(logEntry));
        } else {
          await loggerMod.logRun(logEntry, { logPath: logFile, filePath: logFile });
        }
      }

      const rawLog = fs.readFileSync(logFile, 'utf8');
      assertions.assertNoSecrets(rawLog);
      const lines = rawLog.trim().split('\n').filter(Boolean);
      assert.equal(lines.length, 2);
    });
  });

  add('T3-PW-04', ['F9', 'F10', 'F14'], 'Physics Irrelevant Given (11 cm) Misuse -> physics_validator -> Orchestrator FAILED -> UI Suppression', async ({ fixtures, bridge }) => {
    const faultyPhysSol = fixtures.makeValidHsiSolution({
      question_id: 'DEMO-PHYS-04',
      subject: 'vat_ly',
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Dùng khoảng cách $d = 11\\text{ cm}$ nhân trực tiếp vào công thức gia tốc.',
          formula_latex: 'a = \\dfrac{|e| E \\cdot 11}{m_e} = 3{,}87 \\cdot 10^{16}\\text{ m/s}^2',
        },
      ],
      final_answer: {
        value: 'B',
        display_text: 'B',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Ta có $a = \\dfrac{|e| E \\cdot 11}{m_e}$.\n\n**Đáp án:** B',
    });

    const valOut = await invokeOrchestrator(fixtures.DEMO_PHYS_04, faultyPhysSol);
    assert.equal(valOut.verification_status, 'FAILED');

    const uiRes = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        return renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: { ...args.sol, verification_status: 'FAILED', critical_errors: args.errs },
          solutionText: args.sol.rendered_markdown,
        });
      },
      { args: { sol: faultyPhysSol, errs: valOut.critical_errors } }
    );
    assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
    assert.equal(/Đã kiểm chứng|Đã xác thực|data-verification-status="VERIFIED"/i.test(uiRes.result), false);
  });

  add('T3-PW-05', ['F15', 'F14'], 'sanitizeExamForClient -> submitExamAction reviewKeys -> QuestionRenderer & SolutionRenderer without prop mutation', async ({ fixtures, bridge }) => {
    const examPayload = {
      id: 'e2e-pw5-exam',
      title: 'PW5 Lifecycle',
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
      async ({ requirePlatform, renderToStaticMarkup }) => {
        const { getExamById, sanitizeExamForClient } = requirePlatform('@/lib/examService');
        const { submitExamAction } = requirePlatform('@/actions/exam');
        const { QuestionRenderer } = requirePlatform('@/components/exam/QuestionRenderer');

        const raw = await getExamById('e2e-pw5-exam');
        const sanitized = sanitizeExamForClient(raw);
        const qSanitized = sanitized.sections[0].questions[0];
        Object.freeze(qSanitized);

        const submitted = await submitExamAction({
          examId: 'e2e-pw5-exam',
          answers: { q1: 'opt-15-b' },
          durationSeconds: 100,
        });
        const revKey = submitted.reviewKeys.q1;

        const html = renderToStaticMarkup(QuestionRenderer, {
          question: qSanitized,
          selectedOptionId: 'opt-15-b',
          onSelectOption: () => {},
          showAnswer: true,
          isAdmin: false,
          reviewKey: revKey,
        });

        return {
          sanitizedNoHsi: qSanitized.hsi_solution === undefined,
          revKeyHasHsi: Boolean(revKey.hsiSolution || revKey.hsi_solution),
          htmlHasKatex: html.includes('katex'),
          mutatedQ: qSanitized.explanation !== undefined,
        };
      },
      {
        stubs: { auth: true, db: true },
        seedFiles: { 'src/data/exams/e2e-pw5-exam.json': examPayload },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.sanitizedNoHsi, true);
    assert.equal(res.result.revKeyHasHsi, true);
    assert.equal(res.result.htmlHasKatex, true);
    assert.equal(res.result.mutatedQ, false);
  });

  add('T3-PW-06', ['F11', 'F12', 'F13'], 'KeyPoolManager HTTP 429 Key Rotation + model_routing_config Fallback + solveQuestionWithAI', async ({ fixtures, mockTransport }) => {
    const routing = requireFresh(PATHS.modelRoutingConfig);
    const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
    const solver = requireFresh(PATHS.solverTc);

    const route = extractRouteArray(routing.selectModelRoute({ subject: 'toan', difficulty: 3 }));
    await mockTransport.withMockGeminiFetch(
      {
        enforceHeaderAuth: true,
        rateLimitKeyIndices: [0],
        failModels: { [route[0]]: 503 },
        defaultJson: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      },
      async ({ callLog }) => {
        const pool = new KeyPoolManager();
        const res = await solver.solveQuestionWithAI({ ...fixtures.TOAN_MCQ_DOMAIN_CONDITION }, pool);
        assert.ok(res && res.explanation);
        assert.ok(callLog.some((c) => c.status === 429 && c.keyIndex === 0));
        assert.ok(callLog.some((c) => c.status === 200 && c.keyIndex === 1));
        assert.ok(callLog.every((c) => c.hasHeaderKey && !c.hasQueryKey));
      }
    );
  });

  add('T3-PW-07', ['F5', 'F6', 'F8'], 'Schema + Adapter + Structural Validator & Scanner Linter (\\$ Escaped Dollar Parity)', async ({ fixtures, assertions }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const { scanQuestion } = requireFresh(PATHS.scannerLinter);
    const hsi = adapter.markdownToHsiSolution(
      { id: fixtures.ESCAPED_DOLLAR_CURRENCY.id, subject: 'Toán học', type: 'short_answer', answer: '100' },
      fixtures.ESCAPED_DOLLAR_CURRENCY.solution
    );
    assertions.assertMatchesHsiSchema(hsi);
    const md = adapter.hsiSolutionToMarkdown(hsi);

    const scanRes = scanQuestion(
      {
        id: fixtures.ESCAPED_DOLLAR_CURRENCY.id,
        subject: 'Toán học',
        type: 'short_answer',
        text: fixtures.ESCAPED_DOLLAR_CURRENCY.text,
        options: [],
        correctAnswerId: '100',
        explanation: md,
      },
      0
    );
    assert.equal(scanRes.errors.length, 0, `scanner_exam_linter failed on escaped $: ${scanRes.errors.join('; ')}`);

    const structRes = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.structuralValidator,
        ['validateStructural', 'validateStructure', 'runStructuralValidator'],
        fixtures.ESCAPED_DOLLAR_CURRENCY,
        hsi
      )
    );
    assert.equal(structRes.status, 'PASSED');
  });

  add('T3-PW-08', ['F2', 'F3', 'F9'], 'Benchmark Adversarial (DEMO-MATH-01 from hsi_benchmark_v1.json) + math_validator catches forced option', async ({ fixtures }) => {
    const bm = JSON.parse(fs.readFileSync(PATHS.benchmarkV1, 'utf8'));
    const demoMath = bm.items.find((i) => i.id === 'DEMO-MATH-01');
    assert.ok(demoMath);

    const forcedSol = fixtures.makeValidHsiSolution({
      question_id: 'DEMO-MATH-01',
      final_answer: {
        value: 'A',
        display_text: 'A',
        is_deterministic: true,
        refused_forced_choice: false,
      },
      rendered_markdown: 'Nghiệm đúng là $x = \\pm \\dfrac{\\pi}{3} + k2\\pi$, không khớp đáp án nào nhưng chọn A.\n\n**Đáp án:** A',
    });

    const res = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.mathValidator,
        ['validateMath', 'validateMathDomain', 'runMathValidator'],
        demoMath,
        forcedSol
      )
    );
    assert.notEqual(res.status, 'PASSED');
  });

  add('T3-PW-09', ['F3', 'F7', 'F10'], 'Ill-Posed Cubic (test_gemini_35_vdc) + diagnostic_refusal Template + Validation Orchestrator', async ({ fixtures }) => {
    const refusalCubic = fixtures.makeValidHsiSolution({
      question_id: 'test_gemini_35_vdc',
      subject: 'toan',
      question_type: 'short_answer',
      difficulty: 5,
      pedagogical_mode: 'diagnostic_refusal',
      verification_status: 'NEEDS_REVIEW',
      diagnosis: {
        is_solvable: false,
        prompt_defect_detected: true,
        defect_type: 'ILL_POSED_CONTRADICTORY_PROMPT',
        summary: 'Hệ phương trình xác định hàm bậc ba thiếu dữ kiện để định duy nhất các hệ số a, b, c, d.',
        answer_key_match: 'NO_VALID_OPTION',
        original_key: null,
        inferred_key: null,
      },
      method_summary: 'Kiểm tra số ẩn và số phương trình độc lập của hàm bậc ba.',
      solution_steps: [
        {
          step_number: 1,
          title: 'Thiết lập điều kiện cắt và tiếp xúc',
          explanation: 'Đồ thị cắt $y = -4$ tại $x = -1, x = 2$ và tiếp xúc $y = 4$ tại $x_0 < 0$ chỉ cho 3 ràng buộc trên 4 hệ số $(a, b, c, d)$ và ẩn $x_0$.',
          formula_latex: 'f(x) + 4 = a(x + 1)(x - 2)(x - m)',
        },
      ],
      final_answer: {
        value: null,
        display_text: 'Đề bài thiếu dữ kiện xác định duy nhất hàm số bậc ba.',
        is_deterministic: false,
        refused_forced_choice: true,
      },
      rendered_markdown: '**Chẩn đoán đề bài:** Thiếu dữ kiện xác định duy nhất hàm bậc ba.\n\n$$f(x) + 4 = a(x + 1)(x - 2)(x - m)$$\n\n**Chẩn đoán:** Từ chối bịa nghiệm số.',
    });

    const out = await invokeOrchestrator(fixtures.TEST_GEMINI_35_VDC, refusalCubic);
    assert.notEqual(out.verification_status, 'VERIFIED');
    assert.ok(['NEEDS_REVIEW', 'FAILED', 'UNVERIFIED'].includes(out.verification_status));
  });

  add('T3-PW-10', ['F6', 'F13', 'F15'], 'opt-X-y Preservation through sanitizeLegacySubjectData, schema_adapter, and platform scoringHelper.ts', async ({ fixtures, bridge }) => {
    const { sanitizeLegacySubjectData } = requireFresh(PATHS.solverTc);
    const adapter = requireFresh(PATHS.schemaAdapter);
    const cleaned = sanitizeLegacySubjectData(JSON.parse(JSON.stringify(fixtures.TIENG_ANH_01_Q26)), { preserveIds: true });
    const hsi = adapter.markdownToHsiSolution(cleaned, '**Lời giải chi tiết:**\nSo sánh nhất đồng nghĩa với không có núi nào cao hơn.\n\n**Đáp án:** D');
    const adapted = adapter.adaptQuestionWithHsiSolution(cleaned, hsi, { preserveIds: true });

    const scoreRes = bridge.runInPlatformBridge(
      ({ requirePlatform, args }) => {
        const { isAnswerCorrect } = requirePlatform('@/lib/scoringHelper');
        return {
          optionIds: args.q.options.map((o) => o.id),
          matchesOriginalC: isAnswerCorrect('opt-26-c', args.q.correctAnswerId, 'multiple-choice'),
          matchesLetterC: isAnswerCorrect('C', args.q.correctAnswerId, 'multiple-choice'),
        };
      },
      { args: { q: adapted } }
    );
    assert.equal(scoreRes.ok, true, JSON.stringify(scoreRes.error));
    assert.deepEqual(scoreRes.result.optionIds, ['opt-26-a', 'opt-26-b', 'opt-26-c', 'opt-26-d']);
    assert.equal(scoreRes.result.matchesOriginalC, true);
    assert.equal(scoreRes.result.matchesLetterC, true);
  });

  add('T3-PW-11', ['F7', 'F8', 'F9'], 'English Reading Evidence + language_review + hsa_qa_tester_engine Gate 8 pass without 4-block Casio headers', async ({ fixtures }) => {
    const { evaluateGate8 } = requireFresh(PATHS.qaTesterTc);
    const q = fixtures.TIENG_ANH_CLUSTER_5Q[0];
    const sol = fixtures.makeValidHsiSolution({
      question_id: q.id,
      subject: 'tieng_anh',
      difficulty: 2,
      pedagogical_mode: 'concise',
      method_summary: null,
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Đoạn văn nêu rõ việc dùng lớp phủ phản quang và trồng cây xanh trên phố giúp hạ nhiệt độ bề mặt buổi chiều tới 4 độ C.',
          evidence_quote: 'Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius.',
        },
      ],
      final_answer: { value: 'A', display_text: 'A', is_deterministic: true, refused_forced_choice: false },
      rendered_markdown: 'Theo bài đọc: "Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius." Tạm dịch: Thay nhựa đường tối màu bằng lớp phủ phản quang và trồng cây xanh làm giảm nhiệt độ buổi chiều.\n\n**Đáp án:** A',
    });

    const langRes = normalizeValidatorResult(
      invokeSubValidator(PATHS.languageReview, ['validateLanguage', 'validateLanguageReview'], q, sol)
    );
    assert.equal(langRes.status, 'PASSED');

    const g8 = evaluateGate8({ ...q, explanation: sol.rendered_markdown });
    assert.equal(g8.passed, true, `Gate 8 rejected valid English concise solution: ${g8.details}`);
  });

  add('T3-PW-12', ['F7', 'F9', 'F14'], 'Ngữ văn <u> Underline + language_review + QuestionRenderer & SolutionRenderer unescaped <u> tag', async ({ fixtures, bridge }) => {
    const langRes = normalizeValidatorResult(
      invokeSubValidator(
        PATHS.languageReview,
        ['validateLanguage', 'validateLanguageReview'],
        fixtures.NGU_VAN_UNDERLINE_DEMO,
        fixtures.NGU_VAN_UNDERLINE_DEMO.validSolution
      )
    );
    assert.equal(langRes.status, 'PASSED');

    const uiRes = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        return renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: args.q.validSolution,
          solutionText: args.q.validSolution.rendered_markdown,
        });
      },
      { args: { q: fixtures.NGU_VAN_UNDERLINE_DEMO } }
    );
    assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
    assert.ok(uiRes.result.includes('<u>tự phát</u>'), 'Expected unescaped <u>tự phát</u> tag in rendered HTML');
    assert.equal(uiRes.result.includes('&lt;u&gt;'), false);
  });

  add('T3-PW-13', ['F10', 'F14', 'F15'], 'Unverified Ground Truth + questionBankService (no auto-validated default) + UI honest UNVERIFIED banner', async ({ fixtures, bridge }) => {
    const unverifiedSol = fixtures.makeValidHsiSolution({
      verification_status: 'UNVERIFIED',
      validation_dimensions: fixtures.makeValidationDimensions('NOT_CHECKED'),
    });

    const res = bridge.runInPlatformBridge(
      async ({ requirePlatform, renderToStaticMarkup, args }) => {
        const qbMod = requirePlatform('@/lib/questionBankService');
        const svc = qbMod.questionBank || qbMod.questionBankService || qbMod;
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');

        const validatedRes = await svc.getAllQuestions({ validationStatus: 'validated' });
        const validatedList = Array.isArray(validatedRes) ? validatedRes : (validatedRes.questions || []);
        const html = renderToStaticMarkup(SolutionRenderer, {
          hsiSolution: args.sol,
          solutionText: args.sol.rendered_markdown,
        });
        return {
          validatedCount: validatedList.length,
          html,
        };
      },
      {
        args: { sol: unverifiedSol },
        seedFiles: {
          'src/data/db/question_bank.json': [
            {
              id: 'qb-unver-pw13',
              sectionId: 'quantitative',
              subject: 'Toán học',
              type: 'multiple-choice',
              text: 'Unverified question',
              options: [{ id: 'A', text: '1' }],
              correctAnswerId: 'A',
              hsi_solution: unverifiedSol,
            },
          ],
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.validatedCount, 0);
    assert.equal(/Đã kiểm chứng|Đã xác thực|data-verification-status="VERIFIED"/i.test(res.result.html), false);
  });

  add('T3-PW-14', ['F8', 'F13', 'F16'], 'SVG [FIGURE_1] + auditSvgDeep + pedagogical_solver_engine cross-repo sync + SolutionRenderer MathFigure', async ({ fixtures, assertions, bridge }) => {
    const { auditSvgDeep } = requireFresh(path.join(ROOT_DIR, 'scripts', 'engine', 'svg_deep_auditor.js'));
    assert.equal(assertions.sha256File(PATHS.solverTc), assertions.sha256File(PATHS.solverPp));

    const svgAudit = auditSvgDeep(fixtures.FIGURE_TOKENS.figures[0].svg, { text: fixtures.FIGURE_TOKENS.text });
    assert.ok(svgAudit && typeof svgAudit === 'object');

    const uiRes = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
        return renderToStaticMarkup(SolutionRenderer, {
          solutionText: args.fig.solution,
          figures: args.fig.figures,
        });
      },
      { args: { fig: fixtures.FIGURE_TOKENS } }
    );
    assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
    assert.ok(uiRes.result.includes('<svg'));
  });

  add('T3-PW-15', ['F10', 'F11', 'F12'], 'Model-as-Judge Hook + Deterministic HALLUCINATED_GIVENS Block + Run Logger Telemetry', async ({ fixtures, assertions }) => {
    const loggerMod = requireFresh(PATHS.runLogger);
    const hallucinatedSol = fixtures.makeValidHsiSolution({
      critical_errors: [
        {
          code: 'HALLUCINATED_GIVENS',
          dimension: 'domain',
          message: 'Bịa đặt dữ kiện không có trong đề.',
        },
      ],
    });

    const valOut = await invokeOrchestrator(fixtures.TOAN_MCQ_DOMAIN_CONDITION, hallucinatedSol, {
      runModelJudge: true,
      judgeFn: async () => ({ passed: true, score: 99 }),
    });
    assert.notEqual(valOut.verification_status, 'VERIFIED');

    await assertions.withTempDir(async (tmpDir) => {
      const logFile = path.join(tmpDir, 'pw15.jsonl');
      const rec = {
        question_id: fixtures.TOAN_MCQ_DOMAIN_CONDITION.id,
        model_used: 'gemini-3.5-flash-lite',
        latency_ms: 210,
        token_usage: { promptTokenCount: 100, candidatesTokenCount: 50, totalTokenCount: 150 },
        retries: 0,
        verification_status: valOut.verification_status,
        critical_errors: valOut.critical_errors,
        prompt_version: 'hsi-v1.0',
        validator_version: valOut.validator_version || '1.0.0',
      };
      if (typeof loggerMod.createRunLogger === 'function') {
        const logger = loggerMod.createRunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(rec) : logger.log(rec));
      } else if (typeof loggerMod.RunLogger === 'function') {
        const logger = new loggerMod.RunLogger({ logPath: logFile, filePath: logFile });
        await (logger.logRun ? logger.logRun(rec) : logger.log(rec));
      } else {
        await loggerMod.logRun(rec, { logPath: logFile, filePath: logFile });
      }
      const line = JSON.parse(fs.readFileSync(logFile, 'utf8').trim());
      assert.notEqual(line.verification_status, 'VERIFIED');
      assert.ok(Array.isArray(line.critical_errors) && line.critical_errors.length >= 1);
    });
  });

  add('T3-PW-16', ['F1', 'F4', 'F16'], 'Baseline Runner + Golden Runner into temp paths preserve SHA-256 checksums of all immutable assets', async ({ fixtures, assertions }) => {
    const snapBefore = fixtures.snapshotImmutableChecksums();
    const runner = requireFresh(PATHS.benchmarkRunner);
    await assertions.withTempDir(async (tmpDir) => {
      await runner.runHsiBenchmark({
        limit: 2,
        liveAi: false,
        report: path.join(tmpDir, 'hsi_rep.json'),
        output: path.join(tmpDir, 'hsi_out.html'),
      });
    });
    const snapAfter = fixtures.snapshotImmutableChecksums();
    assertions.assertImmutableChecksums(snapBefore, snapAfter);
  });

  add('T3-PW-17', ['F5', 'F6', 'F14'], 'Schema -> hsiSolutionAdapter -> MistakeNotebook & MicroAntidoteModal rendering', async ({ fixtures, bridge }) => {
    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup, args }) => {
        const adapterMod = requirePlatform('@/lib/hsiSolutionAdapter');
        const { MicroAntidoteModal } = requirePlatform('@/components/exam/autopsy/MicroAntidoteModal');
        const adaptFn =
          adapterMod.normalizeToHsiSolution ||
          adapterMod.normalizeHsiSolution ||
          adapterMod.adaptHsiSolution ||
          adapterMod.parseHsiSolution ||
          adapterMod.toHsiSolution;
        const adapted = adaptFn ? adaptFn(args.sol) : args.sol;

        const html = renderToStaticMarkup(MicroAntidoteModal, {
          isOpen: true,
          onClose: () => {},
          skillName: 'Phương trình logarit',
          initialSubmitted: true,
          questions: [
            {
              id: 'ma-pw17',
              text: args.qText,
              options: [
                { id: 'A', text: '$x = -5$' },
                { id: 'B', text: '$x = 7$' },
              ],
              correctAnswerId: 'B',
              explanation: args.sol.rendered_markdown,
              hsiSolution: adapted,
              hsi_solution: adapted,
            },
          ],
        });
        return { hasAdapted: Boolean(adapted), htmlLen: html.length };
      },
      {
        stubs: { accessibleDialog: true },
        args: {
          qText: fixtures.TOAN_MCQ_DOMAIN_CONDITION.text,
          sol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.equal(res.result.hasAdapted, true);
    assert.ok(res.result.htmlLen > 50);
  });

  add('T3-PW-18', ['F6', 'F14'], 'schema_adapter -> dailyQuizService & ExamPreviewModal SSR preview without KaTeX parse errors', async ({ fixtures, bridge }) => {
    const adapter = requireFresh(PATHS.schemaAdapter);
    const adaptedQ = adapter.adaptQuestionWithHsiSolution(
      {
        id: 'dq-bank-1',
        sectionId: 'quantitative',
        subject: 'Toán học',
        type: 'multiple-choice',
        text: fixtures.TOAN_MCQ_DOMAIN_CONDITION.text,
        options: fixtures.TOAN_MCQ_DOMAIN_CONDITION.options,
        correctAnswerId: 'opt-15-b',
        difficulty: 3,
        validationStatus: 'validated',
      },
      fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution
    );

    const res = bridge.runInPlatformBridge(
      ({ requirePlatform, renderToStaticMarkup }) => {
        const dailyQuiz = requirePlatform('@/lib/dailyQuizService');
        const { ExamPreviewModal } = requirePlatform('@/components/exam/ExamPreviewModal');
        const quizList = dailyQuiz.getDailyQuizQuestions('2026-11-19');
        const quizArr = Array.isArray(quizList) ? quizList : Object.values(quizList || {});
        const previewHtml = renderToStaticMarkup(ExamPreviewModal, {
          isOpen: true,
          onClose: () => {},
          exam: { id: 'e2e-prev', title: 'Preview', subject: 'Toán học', duration: 75, totalQuestions: 1 },
        });
        return {
          quizCount: quizArr.length,
          firstQuiz: (quizList && quizList.math) || quizArr[0] || null,
          previewLen: previewHtml.length,
        };
      },
      {
        stubs: { accessibleDialog: true },
        seedFiles: {
          'src/data/db/question_bank.json': [adaptedQ],
        },
      }
    );
    assert.equal(res.ok, true, JSON.stringify(res.error));
    assert.ok(res.result.quizCount >= 1);
    assert.ok(res.result.firstQuiz.steps.length >= 1);
    assert.ok(res.result.previewLen > 20);
  });

  add('T3-PW-19', ['F2', 'F9', 'F10'], 'Vật lý imageUrl Question + physics_validator + exam_alignment_validator', async ({ fixtures }) => {
    const physImgSol = fixtures.makeValidHsiSolution({
      question_id: fixtures.VAT_LY_IMAGE_URL.id,
      subject: 'vat_ly',
      difficulty: 2,
      pedagogical_mode: 'concise',
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: false,
        defect_type: null,
        summary: 'Đồ thị dao động điều hòa hợp lệ.',
        answer_key_match: 'MATCH',
        original_key: 'B',
        inferred_key: 'B',
      },
      method_summary: null,
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Quan sát đồ thị dao động điều hòa trên hình vẽ, khoảng thời gian vật thực hiện một dao động toàn phần là $T = 0{,}8\\text{ s}$.',
          formula_latex: 'T = 0{,}8\\text{ s}',
        },
      ],
      final_answer: { value: 'B', display_text: 'B ($0{,}8\\text{ s}$)', is_deterministic: true, refused_forced_choice: false },
      rendered_markdown: 'Từ đồ thị trên hình vẽ, chu kì dao động của vật là:\n\n$$T = 0{,}8\\text{ s}$$\n\n**Đáp án:** B',
    });

    const physRes = normalizeValidatorResult(
      invokeSubValidator(PATHS.physicsValidator, ['validatePhysics', 'validatePhysicsDomain'], fixtures.VAT_LY_IMAGE_URL, physImgSol)
    );
    assert.equal(physRes.status, 'PASSED');

    const alignRes = normalizeValidatorResult(
      invokeSubValidator(PATHS.examAlignmentValidator, ['validateExamAlignment'], fixtures.VAT_LY_IMAGE_URL, physImgSol)
    );
    assert.equal(alignRes.status, 'PASSED');
  });

  add('T3-PW-20', ['F1', 'F11', 'F15'], 'Secret-Free Full Stack Guard across run_logger, sanitizeExamForClient, and HSI_MODEL_EVALUATION.md', async ({ fixtures, assertions, bridge }) => {
    if (fs.existsSync(PATHS.modelEvalDoc)) {
      assertions.assertNoSecrets(fs.readFileSync(PATHS.modelEvalDoc, 'utf8'));
    }

    const sanRes = bridge.runInPlatformBridge(
      ({ requirePlatform, args }) => {
        const { sanitizeExamForClient } = requirePlatform('@/lib/examService');
        return JSON.stringify(
          sanitizeExamForClient({
            id: 'sec-full',
            title: 'Sec',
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
                    explanation: 'Hidden',
                    hsi_solution: args.sol,
                  },
                ],
              },
            ],
          })
        );
      },
      { args: { sol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution } }
    );
    assert.equal(sanRes.ok, true, JSON.stringify(sanRes.error));
    assertions.assertNoSecrets(sanRes.result);
    assert.equal(sanRes.result.includes('hsi_solution'), false);
  });
}

module.exports = { register };
