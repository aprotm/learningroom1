'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const {
  runInPlatformBridge,
  runPlatformTscCheck,
} = require('./e2e_hsi/platform_ts_bridge');
const {
  snapshotImmutableChecksums,
  makeValidHsiSolution,
  TOAN_MCQ_DOMAIN_CONDITION,
  TOAN_SHORT_ANSWER_FRACTION,
  TOAN_CONCISE_EASY,
  DEMO_PHYS_04,
  TIENG_ANH_01_Q26,
  NGU_VAN_UNDERLINE_DEMO,
  DEMO_MATH_01,
  ESCAPED_DOLLAR_CURRENCY,
  FIGURE_TOKENS,
} = require('./e2e_hsi/fixtures_hsi');
const {
  assertImmutableChecksums,
  assertMatchesHsiSchema,
  assertPureVietnameseNoEmoji,
  assertNoSecrets,
} = require('./e2e_hsi/assertions_helpers');

const SCHEMA_JSON = JSON.parse(
  fs.readFileSync('E:\\testcapture\\schemas\\hsi_solution.schema.json', 'utf8')
);

/**
 * Helper 1: renderSolutionUI — Executes SSR rendering of SolutionStatusBanner,
 * SolutionRenderer, and QuestionRenderer inside the isolated platform TS bridge.
 */
function renderSolutionUI(payload) {
  return runInPlatformBridge(
    async ({ React, requirePlatform, renderToStaticMarkup, args }) => {
      const { SolutionStatusBanner } = requirePlatform(
        '@/components/exam/SolutionStatusBanner'
      );
      const { SolutionRenderer } = requirePlatform(
        '@/components/exam/SolutionRenderer'
      );
      const { QuestionRenderer } = requirePlatform(
        '@/components/exam/QuestionRenderer'
      );

      const out = {};

      if (args.bannerProps) {
        out.bannerHtml = renderToStaticMarkup(SolutionStatusBanner, args.bannerProps);
      }

      if (args.rendererProps) {
        out.rendererHtml = renderToStaticMarkup(SolutionRenderer, args.rendererProps);
      }

      if (args.questionProps) {
        const qClone = structuredClone(args.questionProps.question);
        if (args.freezeQuestion) {
          const deepFreeze = (o) => {
            if (o && typeof o === 'object' && !Object.isFrozen(o)) {
              Object.freeze(o);
              Object.values(o).forEach(deepFreeze);
            }
            return o;
          };
          deepFreeze(qClone);
        }
        out.questionHtml = renderToStaticMarkup(QuestionRenderer, {
          ...args.questionProps,
          question: qClone,
          onAnswerSelect: () => {},
        });
        out.questionAfterRender = {
          hasOwnExplanation: Object.prototype.hasOwnProperty.call(qClone, 'explanation'),
          explanation: qClone.explanation,
        };
      }

      return out;
    },
    {
      args: payload,
      stubs: { accessibleDialog: true },
    }
  );
}

/**
 * Helper 2: runReviewPassThrough — Exercises sanitizeExamForClient, submitExamAction,
 * ExamReviewPage reviewKeys pass-through, and questionBankService validationStatus defaults.
 */
function runReviewPassThrough(payload) {
  return runInPlatformBridge(
    async ({ requirePlatform, renderToStaticMarkup, args }) => {
      const examService = requirePlatform('@/lib/examService');
      const examActions = requirePlatform('@/actions/exam');
      const reviewPageMod = requirePlatform('@/app/exam/[id]/review/page');
      const { questionBank } = requirePlatform('@/lib/questionBankService');
      const { QuestionRenderer } = requirePlatform(
        '@/components/exam/QuestionRenderer'
      );

      // 1. Seed exam into memory cache via saveExam or globalCache
      const seededExam = structuredClone(args.exam);
      globalThis.__examDetailCache = globalThis.__examDetailCache || new Map();
      globalThis.__examDetailCache.set(seededExam.id, seededExam);
      globalThis.__examDetailCache.set(seededExam.id.toLowerCase(), seededExam);

      // 2. Test sanitizeExamForClient
      const sanitizedExam = examService.sanitizeExamForClient(seededExam);

      // 3. Test submitExamAction
      const submitRes = await examActions.submitExamAction({
        examId: seededExam.id,
        answers: args.answers || {},
        durationSeconds: 180,
      });

      // 4. Test ExamReviewPage & buildExamReviewKeys
      const pageElement = await reviewPageMod.default({
        params: Promise.resolve({ id: seededExam.id }),
        searchParams: Promise.resolve({ attemptId: submitRes.attemptId }),
      });
      const reviewPageProps = pageElement && pageElement.props ? pageElement.props : {};
      const pageHtml = renderToStaticMarkup(pageElement);

      // 5. Render sanitized question hydrated with reviewKey in QuestionRenderer
      const reviewQuestionHtmls = {};
      for (const sec of sanitizedExam.sections) {
        for (const q of sec.questions) {
          const rk = submitRes.reviewKeys[q.id];
          reviewQuestionHtmls[q.id] = renderToStaticMarkup(QuestionRenderer, {
            question: q,
            selectedAnswerId: (args.answers || {})[q.id],
            onAnswerSelect: () => {},
            showResult: true,
            reviewKey: rk,
          });
        }
      }

      // 6. Test questionBankService addQuestions & getAllQuestions validationStatus behavior
      let bankResult = null;
      if (Array.isArray(args.bankQuestionsToTest)) {
        const added = await questionBank.addQuestions(args.bankQuestionsToTest);
        const fetched = [];
        for (const id of added.ids) {
          const item = await questionBank.getQuestionById(id);
          fetched.push({
            id: item.id,
            validationStatus: item.validationStatus,
          });
        }
        const validatedFilter = await questionBank.getAllQuestions({
          validationStatus: 'validated',
          limit: 5000,
        });
        const unverifiedFilter = await questionBank.getAllQuestions({
          validationStatus: 'unverified',
          limit: 5000,
        });
        const flaggedFilter = await questionBank.getAllQuestions({
          validationStatus: 'flagged',
          limit: 5000,
        });
        const needsReviewFilter = await questionBank.getAllQuestions({
          validationStatus: 'needs_review',
          limit: 5000,
        });

        bankResult = {
          addedIds: added.ids,
          fetched,
          validatedMatchedIds: added.ids.filter((id) =>
            validatedFilter.questions.some((q) => q.id === id)
          ),
          unverifiedMatchedIds: added.ids.filter((id) =>
            unverifiedFilter.questions.some((q) => q.id === id)
          ),
          flaggedMatchedIds: added.ids.filter((id) =>
            flaggedFilter.questions.some((q) => q.id === id)
          ),
          needsReviewMatchedIds: added.ids.filter((id) =>
            needsReviewFilter.questions.some((q) => q.id === id)
          ),
        };
      }

      return {
        sanitizedExam,
        submitRes,
        reviewPageClientExam: reviewPageProps.exam,
        reviewPageKeys: reviewPageProps.initialSubmitResult?.reviewKeys,
        pageHtml,
        reviewQuestionHtmls,
        bankResult,
      };
    },
    {
      args: payload,
      stubs: {
        auth: { userId: 'test-student-1', role: 'student', email: 'student@hsaroom.vn' },
        db: { attempts: [] },
        examEngine: true,
        accessibleDialog: true,
      },
    }
  );
}

/**
 * Helper 3: runConsumerAdapters — Exercises hsiSolutionAdapter.ts, dailyQuizService.ts,
 * MistakeNotebook.tsx, ExamPreviewModal.tsx, and MicroAntidoteModal.tsx inside the TS bridge.
 */
function runConsumerAdapters(payload) {
  return runInPlatformBridge(
    async ({ requirePlatform, renderToStaticMarkup, args }) => {
      const adapter = requirePlatform('@/lib/hsiSolutionAdapter');
      const dailyQuiz = requirePlatform('@/lib/dailyQuizService');
      const { MistakeNotebook } = requirePlatform(
        '@/components/mistakes/MistakeNotebook'
      );
      const { ExamPreviewModal } = requirePlatform(
        '@/components/exam/ExamPreviewModal'
      );
      const { MicroAntidoteModal } = requirePlatform(
        '@/components/exam/autopsy/MicroAntidoteModal'
      );

      const out = {};

      if (args.testAdapter) {
        const {
          validSol,
          failedSol,
          refusalSol,
          legacyQuestion,
          legacyMarkdown,
          optQuestion,
        } = args.testAdapter;

        const normFromObj = adapter.normalizeToHsiSolution(validSol);
        const normFromJson = adapter.normalizeToHsiSolution(JSON.stringify(validSol));
        const normFromMd = adapter.normalizeToHsiSolution(
          legacyMarkdown,
          legacyQuestion
        );
        const mdFromHsi = adapter.hsiSolutionToMarkdown(validSol);
        const hsiFromMdSig1 = adapter.markdownToHsiSolution(
          legacyMarkdown,
          legacyQuestion
        );
        const hsiFromMdSig2 = adapter.markdownToHsiSolution(
          legacyQuestion,
          legacyMarkdown
        );

        const frozenQ = Object.freeze({
          ...optQuestion,
          options: Object.freeze(optQuestion.options.map((o) => Object.freeze({ ...o }))),
        });
        const adaptedPreserved = adapter.adaptQuestionWithHsiSolution(
          frozenQ,
          validSol
        );
        const adaptedNormalized = adapter.adaptQuestionWithHsiSolution(
          frozenQ,
          validSol,
          { preserveIds: false }
        );
        const adaptedRefusal = adapter.adaptQuestionWithHsiSolution(
          { id: 'DEMO-MATH-01', text: 'Test', options: [{ id: 'A', text: 'A' }] },
          refusalSol,
          { validate: false }
        );

        out.adapterResults = {
          normFromObj,
          normFromJson,
          normFromMd,
          mdFromHsi,
          hsiFromMdSig1,
          hsiFromMdSig2,
          adaptedPreserved,
          adaptedNormalized,
          adaptedRefusal,
          verifiedCheckValid: adapter.isSolutionDisplayableAsVerified(normFromObj),
          verifiedCheckFailed: adapter.isSolutionDisplayableAsVerified(
            adapter.normalizeToHsiSolution(failedSol)
          ),
          verifiedCheckRefusal: adapter.isSolutionDisplayableAsVerified(
            adapter.normalizeToHsiSolution(refusalSol)
          ),
          verifiedCheckLegacy: adapter.isSolutionDisplayableAsVerified(normFromMd),
        };
      }

      if (args.testDailyQuiz) {
        const {
          structuredQuestion,
          conciseQuestion,
          legacy4BlockQuestion,
          refusalQuestion,
        } = args.testDailyQuiz;

        out.dailyQuizResults = {
          structuredMethod: dailyQuiz.extractMethodSummary(structuredQuestion),
          structuredConclusion: dailyQuiz.extractFinalConclusion(structuredQuestion),
          structuredSample: dailyQuiz.mapBankQuestionToSampleItem(
            structuredQuestion,
            'math'
          ),
          conciseMethod: dailyQuiz.extractMethodSummary(conciseQuestion.explanation),
          conciseConclusion: dailyQuiz.extractFinalConclusion(
            conciseQuestion.explanation,
            'mcq'
          ),
          conciseSample: dailyQuiz.mapBankQuestionToSampleItem(
            conciseQuestion,
            'math'
          ),
          legacyMethod: dailyQuiz.extractMethodSummary(
            legacy4BlockQuestion.explanation
          ),
          legacyConclusion: dailyQuiz.extractFinalConclusion(
            legacy4BlockQuestion.explanation,
            'short_answer'
          ),
          refusalConclusion: dailyQuiz.extractFinalConclusion(refusalQuestion),
        };
      }

      if (args.testConsumerModals) {
        const { mistakeItems, previewExam, antidoteQuestions } =
          args.testConsumerModals;

        out.consumerHtmls = {
          mistakeHtml: renderToStaticMarkup(MistakeNotebook, {
            initialMistakes: mistakeItems,
            defaultExpanded: true,
          }),
          previewHtml: renderToStaticMarkup(ExamPreviewModal, {
            exam: previewExam,
            isOpen: true,
            onClose: () => {},
            defaultRevealAll: true,
          }),
          antidoteHtml: renderToStaticMarkup(MicroAntidoteModal, {
            isOpen: true,
            onClose: () => {},
            questions: antidoteQuestions,
            initialSubmitted: true,
          }),
        };
      }

      return out;
    },
    {
      args: payload,
      stubs: { accessibleDialog: true },
    }
  );
}

// ============================================================================
// TEST SUITE: Milestone M5 (Phase 5 Solution UI Integration & Platform Safety)
// ============================================================================

describe('M5 Suite 1: TypeScript Compiler & Immutable Baseline Verification', () => {
  it('1.1 compiles E:\\hsa-practice-platform with tsc --noEmit (0 errors) and preserves immutable files', () => {
    const beforeHashes = snapshotImmutableChecksums();
    const tscRes = runPlatformTscCheck();
    assert.equal(
      tscRes.ok,
      true,
      `TypeScript check failed:\nstdout=${tscRes.stdout}\nstderr=${tscRes.stderr}`
    );
    assertImmutableChecksums(beforeHashes);
  });
});

describe('M5 Suite 2: hsiSolutionAdapter.ts Parity & Schema Invariants', () => {
  it('2.1 normalizes structured HsiSolution, JSON string, and legacy Markdown with schema parity', () => {
    const res = runConsumerAdapters({
      testAdapter: {
        validSol: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
        failedSol: TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
        refusalSol: DEMO_MATH_01.refusalSolution,
        legacyQuestion: TIENG_ANH_01_Q26,
        legacyMarkdown:
          '**Phương pháp:**\nSo sánh nhất tương đương phủ định so sánh hơn.\n\n**Lời giải chi tiết:**\nFansipan cao nhất nên không núi nào cao hơn.\n\n**Đáp án:** D',
        optQuestion: {
          id: 'E2E-MATH-LOG-01',
          type: 'multiple-choice',
          subject: 'Toán học',
          text: TOAN_MCQ_DOMAIN_CONDITION.text,
          options: TOAN_MCQ_DOMAIN_CONDITION.options,
          correctAnswerId: 'opt-mlog-b',
        },
      },
    });

    assert.equal(res.ok, true, JSON.stringify(res.error));
    const r = res.result.adapterResults;

    assertMatchesHsiSchema(r.normFromObj, SCHEMA_JSON);
    assertMatchesHsiSchema(r.normFromJson, SCHEMA_JSON);
    assertMatchesHsiSchema(r.normFromMd, SCHEMA_JSON);
    assertMatchesHsiSchema(r.hsiFromMdSig1, SCHEMA_JSON);
    assertMatchesHsiSchema(r.hsiFromMdSig2, SCHEMA_JSON);

    // Honest status invariant: legacy markdown never auto-certifies as VERIFIED
    assert.equal(r.normFromMd.verification_status, 'UNVERIFIED');
    assert.equal(r.hsiFromMdSig1.verification_status, 'UNVERIFIED');
    assert.equal(r.hsiFromMdSig2.verification_status, 'UNVERIFIED');
    assert.equal(r.hsiFromMdSig1.diagnosis.answer_key_match, 'MISMATCH');
    assert.equal(r.hsiFromMdSig1.diagnosis.original_key, 'C');
    assert.equal(r.hsiFromMdSig1.diagnosis.inferred_key, 'D');

    // isSolutionDisplayableAsVerified checks
    assert.equal(r.verifiedCheckValid, true);
    assert.equal(r.verifiedCheckFailed, false);
    assert.equal(r.verifiedCheckRefusal, false);
    assert.equal(r.verifiedCheckLegacy, false);

    // preserveIds: true (default) vs preserveIds: false
    assert.equal(
      r.adaptedPreserved.options[1].id,
      TOAN_MCQ_DOMAIN_CONDITION.options[1].id
    );
    assert.equal(r.adaptedPreserved.correctAnswerId, 'opt-mlog-b');
    assert.equal(r.adaptedNormalized.options[1].id, 'B');
    assert.equal(r.adaptedNormalized.correctAnswerId, 'B');

    // Refusal never invents correctAnswerId
    assert.equal(r.adaptedRefusal.correctAnswerId, undefined);
  });
});

describe('M5 Suite 3: SolutionStatusBanner.tsx Honest Verification States', () => {
  it('3.1 renders distinct accessible banners for VERIFIED, NEEDS_REVIEW, FAILED, UNVERIFIED, and diagnostic_refusal', () => {
    const verifiedRes = renderSolutionUI({
      bannerProps: {
        hsiSolution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      },
    });
    assert.equal(verifiedRes.ok, true, JSON.stringify(verifiedRes.error));
    assert.match(verifiedRes.result.bannerHtml, /data-verification-status="VERIFIED"/);
    assert.match(verifiedRes.result.bannerHtml, /Đã kiểm định HSI v1\.0/);
    assertPureVietnameseNoEmoji(verifiedRes.result.bannerHtml.replace(/<[^>]+>/g, ' '));

    const needsReviewRes = renderSolutionUI({
      bannerProps: {
        status: 'NEEDS_REVIEW',
        diagnosis: {
          is_solvable: true,
          prompt_defect_detected: true,
          defect_type: 'ANSWER_KEY_MISMATCH',
          summary: 'Lệch khóa đáp án giữa C và D.',
        },
      },
    });
    assert.equal(needsReviewRes.ok, true);
    assert.match(
      needsReviewRes.result.bannerHtml,
      /data-verification-status="NEEDS_REVIEW"/
    );
    assert.match(needsReviewRes.result.bannerHtml, /Lệch khóa đáp án giữa C và D/);
    assert.doesNotMatch(needsReviewRes.result.bannerHtml, /emerald|green/i);

    const failedRes = renderSolutionUI({
      bannerProps: {
        hsiSolution: TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
      },
    });
    assert.equal(failedRes.ok, true);
    assert.match(failedRes.result.bannerHtml, /data-verification-status="FAILED"/);
    assert.match(failedRes.result.bannerHtml, /role="alert"/);
    assert.match(failedRes.result.bannerHtml, /DROPPED_DOMAIN_CONDITION/);
    assert.doesNotMatch(failedRes.result.bannerHtml, /emerald|green/i);

    const refusalRes = renderSolutionUI({
      bannerProps: {
        status: 'VERIFIED', // Intentionally passing VERIFIED to test strict override
        hsiSolution: DEMO_MATH_01.refusalSolution,
      },
    });
    assert.equal(refusalRes.ok, true);
    assert.doesNotMatch(
      refusalRes.result.bannerHtml,
      /data-verification-status="VERIFIED"/
    );
    assert.match(
      refusalRes.result.bannerHtml,
      /data-refused-forced-choice="true"/
    );
    assert.match(refusalRes.result.bannerHtml, /Từ chối chọn đáp án gượng ép/);
    assert.doesNotMatch(refusalRes.result.bannerHtml, /emerald|green/i);

    const unverifiedRes = renderSolutionUI({
      bannerProps: {
        status: 'UNVERIFIED',
      },
    });
    assert.equal(unverifiedRes.ok, true);
    assert.match(
      unverifiedRes.result.bannerHtml,
      /data-verification-status="UNVERIFIED"/
    );
    assert.match(unverifiedRes.result.bannerHtml, /Chưa kiểm định tự động/);
    assert.doesNotMatch(unverifiedRes.result.bannerHtml, /emerald|green/i);
  });
});

describe('M5 Suite 4: SolutionRenderer.tsx Structured Steps, KaTeX, Figures & States', () => {
  it('4.1 renders loading, error, and empty states gracefully', () => {
    const loadingRes = renderSolutionUI({
      rendererProps: { isLoading: true },
    });
    assert.equal(loadingRes.ok, true);
    assert.match(loadingRes.result.rendererHtml, /data-testid="solution-loading"/);
    assert.match(loadingRes.result.rendererHtml, /aria-busy="true"/);
    assert.match(loadingRes.result.rendererHtml, /Đang tải lời giải chi tiết/);

    const errorRes = renderSolutionUI({
      rendererProps: { error: 'Không thể kết nối máy chủ giải đề.' },
    });
    assert.equal(errorRes.ok, true);
    assert.match(errorRes.result.rendererHtml, /data-testid="solution-error"/);
    assert.match(errorRes.result.rendererHtml, /role="alert"/);
    assert.match(
      errorRes.result.rendererHtml,
      /Không thể kết nối máy chủ giải đề\./
    );

    const emptyRes = renderSolutionUI({
      rendererProps: { solutionText: '   ', hsiSolution: null },
    });
    assert.equal(emptyRes.ok, true);
    assert.match(emptyRes.result.rendererHtml, /data-testid="solution-empty"/);
    assert.match(
      emptyRes.result.rendererHtml,
      /Chưa có lời giải chi tiết cho câu hỏi này\./
    );
  });

  it('4.2 renders step hierarchy (01, 02, 03), mobile KaTeX containers, learning_notes, and verified final answer', () => {
    const res = renderSolutionUI({
      rendererProps: {
        hsiSolution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      },
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    const html = res.result.rendererHtml;

    assert.match(html, /data-verification-status="VERIFIED"/);
    assert.match(html, /data-testid="solution-method-summary"/);
    assert.match(html, /data-step-number="01"/);
    assert.match(html, /data-step-number="02"/);
    assert.match(html, /data-step-number="03"/);
    assert.match(html, /data-testid="solution-formula-block"/);
    assert.match(html, /overflow-x-auto/);
    assert.match(html, /max-w-full/);
    assert.match(html, /class="katex"/);
    assert.match(html, /data-testid="solution-trap-warnings"/);
    assert.doesNotMatch(html, /data-testid="solution-quick-tips"/);
    assert.doesNotMatch(html, /data-testid="solution-casio-note"/);
    assert.match(html, /data-testid="solution-final-answer"/);
    assert.match(html, /data-answer-verified="true"/);
  });

  it('4.3 renders Literature evidence_quote with <u> underline, distractor_analysis, and no Casio leakage', () => {
    const res = renderSolutionUI({
      rendererProps: {
        hsiSolution: NGU_VAN_UNDERLINE_DEMO.validSolution,
      },
    });
    assert.equal(res.ok, true, JSON.stringify(res.error));
    const html = res.result.rendererHtml;

    assert.match(html, /data-testid="solution-evidence-quote"/);
    assert.match(html, /<u>tự phát<\/u>/);
    assert.match(html, /data-testid="solution-distractor-analysis"/);
    assert.doesNotMatch(html, /data-testid="solution-casio-note"/);
    assert.match(html, /data-answer-verified="true"/);
  });

  it('4.4 renders [FIGURE_*] & [FIG_1] tokens as MathFigure SVGs and handles escaped currency \\$50 cleanly', () => {
    const figRes = renderSolutionUI({
      rendererProps: {
        solutionText: FIGURE_TOKENS.solution,
        figures: FIGURE_TOKENS.figures,
      },
    });
    assert.equal(figRes.ok, true, JSON.stringify(figRes.error));
    const figHtml = figRes.result.rendererHtml;

    assert.match(figHtml, /<figure/);
    assert.match(figHtml, /<svg viewBox="0 0 120 80">/);
    assert.match(figHtml, /Hình 1/);
    assert.match(figHtml, /Hình phụ/);
    assert.match(figHtml, /data-verification-status="UNVERIFIED"/);
    assert.doesNotMatch(figHtml, /emerald|green/i);

    const dollarRes = renderSolutionUI({
      rendererProps: {
        solutionText: ESCAPED_DOLLAR_CURRENCY.solution,
      },
    });
    assert.equal(dollarRes.ok, true, JSON.stringify(dollarRes.error));
    const dollarHtml = dollarRes.result.rendererHtml;
    assert.match(dollarHtml, /\$50/);
    assert.match(dollarHtml, /class="katex"/);
    assert.match(dollarHtml, /100/);
  });

  it('4.5 never renders verified badge or emerald answer pill on FAILED or diagnostic_refusal solutions', () => {
    const failedRes = renderSolutionUI({
      rendererProps: {
        hsiSolution: TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
      },
    });
    assert.equal(failedRes.ok, true);
    const failedHtml = failedRes.result.rendererHtml;
    assert.match(failedHtml, /data-verification-status="FAILED"/);
    assert.match(failedHtml, /data-testid="solution-final-answer-warning"/);
    assert.match(failedHtml, /data-answer-verified="false"/);
    assert.doesNotMatch(failedHtml, /emerald|green/i);

    const refusalRes = renderSolutionUI({
      rendererProps: {
        hsiSolution: DEMO_MATH_01.refusalSolution,
      },
    });
    assert.equal(refusalRes.ok, true);
    const refusalHtml = refusalRes.result.rendererHtml;
    assert.match(refusalHtml, /data-testid="solution-final-answer-warning"/);
    assert.match(refusalHtml, /data-answer-verified="false"/);
    assert.match(refusalHtml, /Từ chối chốt đáp án/);
    assert.doesNotMatch(refusalHtml, /emerald|green/i);
  });
});

describe('M5 Suite 5: QuestionRenderer Prop Immutability & Consumer Integration', () => {
  it('5.1 does not mutate frozen question prop in QuestionRenderer and gates header answer badge on verification status', () => {
    // Question has no .explanation property; explanation comes via reviewKey
    const frozenQuestionWithoutExpl = {
      id: 'E2E-MATH-LOG-01',
      questionNumber: 1,
      subject: 'Toán học',
      type: 'multiple-choice',
      text: TOAN_MCQ_DOMAIN_CONDITION.text,
      options: TOAN_MCQ_DOMAIN_CONDITION.options,
    };

    // 1. VERIFIED reviewKey
    const verifiedQRes = renderSolutionUI({
      freezeQuestion: true,
      questionProps: {
        question: frozenQuestionWithoutExpl,
        selectedAnswerId: 'opt-mlog-b',
        showResult: true,
        reviewKey: {
          correctAnswerId: 'opt-mlog-b',
          explanation: TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
          hsiSolution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
          verificationStatus: 'VERIFIED',
        },
      },
    });
    assert.equal(verifiedQRes.ok, true, JSON.stringify(verifiedQRes.error));
    assert.equal(verifiedQRes.result.questionAfterRender.hasOwnExplanation, false);
    assert.equal(verifiedQRes.result.questionAfterRender.explanation, undefined);
    assert.match(
      verifiedQRes.result.questionHtml,
      /data-testid="question-header-answer-badge"[^>]*data-answer-verified="true"/
    );

    // 2. FAILED reviewKey -> header badge must NOT be verified/emerald
    const failedQRes = renderSolutionUI({
      freezeQuestion: true,
      questionProps: {
        question: frozenQuestionWithoutExpl,
        selectedAnswerId: 'opt-mlog-c',
        showResult: true,
        reviewKey: {
          correctAnswerId: 'opt-mlog-c',
          explanation:
            TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution.rendered_markdown,
          hsiSolution: TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
          verificationStatus: 'FAILED',
        },
      },
    });
    assert.equal(failedQRes.ok, true, JSON.stringify(failedQRes.error));
    assert.match(
      failedQRes.result.questionHtml,
      /data-testid="question-header-answer-badge"[^>]*data-answer-verified="false"/
    );
    assert.match(failedQRes.result.questionHtml, /Không đạt kiểm định/);
  });

  it('5.2 forwards hsi_solution across MistakeNotebook, ExamPreviewModal, MicroAntidoteModal, and DailyQuizService', () => {
    const res = runConsumerAdapters({
      testDailyQuiz: {
        structuredQuestion: {
          id: 'E2E-MATH-LOG-01',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: TOAN_MCQ_DOMAIN_CONDITION.text,
          options: TOAN_MCQ_DOMAIN_CONDITION.options,
          correctAnswerId: 'opt-mlog-b',
          hsi_solution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
        },
        conciseQuestion: {
          id: 'E2E-MATH-CONCISE-01',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: TOAN_CONCISE_EASY.text,
          options: TOAN_CONCISE_EASY.options,
          correctAnswerId: 'opt-e1-a',
          explanation: TOAN_CONCISE_EASY.validSolution.rendered_markdown,
        },
        legacy4BlockQuestion: {
          id: 'dl-q4',
          subject: 'Toán học',
          type: 'fill-in-the-blank',
          text: 'Tìm số hạng thứ 6 của cấp số nhân.',
          correctAnswerId: '96',
          explanation:
            '**1. Phương pháp & Mấu chốt:**\n- Mấu chốt tư duy: Áp dụng công thức số hạng tổng quát cấp số nhân.\n\n**2. Lời giải chi tiết:**\n- Bước 1: Tính $u_6 = 3 \\cdot 2^5 = 96$.\n\n**4. Kết luận:**\n- Đáp án: 96',
        },
        refusalQuestion: {
          id: 'DEMO-MATH-01',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: DEMO_MATH_01.text,
          options: DEMO_MATH_01.options,
          hsi_solution: DEMO_MATH_01.refusalSolution,
        },
      },
      testConsumerModals: {
        mistakeItems: [
          {
            questionId: 'E2E-MATH-LOG-01',
            examId: 'exam-e2e-1',
            examTitle: 'Đề thi thử HSA 01',
            subject: 'Toán học',
            section: 'Tư duy định lượng',
            text: TOAN_MCQ_DOMAIN_CONDITION.text,
            options: TOAN_MCQ_DOMAIN_CONDITION.options,
            correctAnswerId: 'opt-mlog-b',
            userAnswerId: 'opt-mlog-c',
            hsi_solution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
            failedCount: 1,
            isMastered: false,
            createdAt: '2026-11-19T00:00:00.000Z',
          },
        ],
        previewExam: {
          id: 'exam-preview-1',
          title: 'Đề Minh Họa HSA',
          category: 'quantitative',
          durationMinutes: 75,
          totalQuestions: 1,
          sectionsCount: 1,
          isPublished: true,
          createdAt: '2026-11-19T00:00:00.000Z',
          sections: [
            {
              id: 'sec-1',
              title: 'Phần 1: Tư duy định lượng',
              durationMinutes: 75,
              questions: [
                {
                  id: 'DEMO-PHYS-04',
                  questionNumber: 1,
                  subject: 'Vật lí',
                  type: 'multiple-choice',
                  text: DEMO_PHYS_04.text,
                  options: DEMO_PHYS_04.options,
                  correctAnswerId: 'opt-p4-a',
                  hsi_solution: DEMO_PHYS_04.validSolution,
                },
              ],
            },
          ],
        },
        antidoteQuestions: [
          {
            id: 'antidote-1',
            skillId: 'math-domain-log',
            text: TOAN_MCQ_DOMAIN_CONDITION.text,
            options: TOAN_MCQ_DOMAIN_CONDITION.options,
            correctAnswerId: 'opt-mlog-b',
            explanation: TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
            hsi_solution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
          },
        ],
      },
    });

    assert.equal(res.ok, true, JSON.stringify(res.error));

    const dq = res.result.dailyQuizResults;
    assert.match(dq.structuredMethod, /Đặt điều kiện xác định của logarit/);
    assert.equal(dq.structuredConclusion, 'B');
    assert.equal(dq.structuredSample.correctAnswer, 'B');
    assert.equal(dq.structuredSample.verificationStatus, 'VERIFIED');

    assert.match(dq.conciseMethod, /Áp dụng công thức đạo hàm đa thức/);
    assert.equal(dq.conciseConclusion, 'A');
    assert.equal(dq.conciseSample.correctAnswer, 'A');

    assert.match(dq.legacyMethod, /Áp dụng công thức số hạng tổng quát/);
    assert.equal(dq.legacyConclusion, '96');

    assert.match(dq.refusalConclusion, /Không có phương án đúng/);

    const modals = res.result.consumerHtmls;
    assert.match(modals.mistakeHtml, /data-testid="solution-renderer"/);
    assert.match(modals.mistakeHtml, /data-verification-status="VERIFIED"/);
    assert.match(modals.previewHtml, /data-testid="solution-renderer"/);
    assert.match(modals.previewHtml, /data-verification-status="VERIFIED"/);
    assert.match(modals.antidoteHtml, /data-testid="solution-renderer"/);
    assert.match(modals.antidoteHtml, /data-verification-status="VERIFIED"/);
  });
});

describe('M5 Suite 6: Platform Data Safety & Post-Exam Review Pass-Through', () => {
  it('6.1 strips hsi_solution in sanitizeExamForClient, passes reviewKeys in review flow, and stops auto-validating unverified bank questions', () => {
    const sampleExam = {
      id: 'hsa-e2e-safety-01',
      title: 'Đề Kiểm Định Bảo Mật HSI v1.0',
      category: 'quantitative',
      durationMinutes: 75,
      sections: [
        {
          id: 'sec-1',
          title: 'Phần 1: Tư duy định lượng',
          durationMinutes: 75,
          questions: [
            {
              id: 'E2E-MATH-LOG-01',
              questionNumber: 1,
              subject: 'Toán học',
              type: 'multiple-choice',
              text: TOAN_MCQ_DOMAIN_CONDITION.text,
              options: TOAN_MCQ_DOMAIN_CONDITION.options,
              correctAnswerId: 'opt-mlog-b',
              explanation: TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
              keyImageUrl: '/images/key1.png',
              hsi_solution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
              hsiSolution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
              verificationStatus: 'VERIFIED',
              psychometrics: { difficultyIndex: 0.6 },
            },
            {
              id: 'DEMO-MATH-01',
              questionNumber: 2,
              subject: 'Toán học',
              type: 'multiple-choice',
              text: DEMO_MATH_01.text,
              options: DEMO_MATH_01.options,
              correctAnswerId: '',
              explanation: DEMO_MATH_01.refusalSolution.rendered_markdown,
              hsi_solution: DEMO_MATH_01.refusalSolution,
              verificationStatus: 'NEEDS_REVIEW',
            },
          ],
        },
      ],
    };

    const res = runReviewPassThrough({
      exam: sampleExam,
      answers: {
        'E2E-MATH-LOG-01': 'opt-mlog-b',
        'DEMO-MATH-01': 'opt-dm1-c',
      },
      bankQuestionsToTest: [
        {
          id: 'bq-e2e-missing-status',
          section: 'quantitative',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: 'Câu hỏi không truyền validationStatus.',
          options: [
            { id: 'A', text: '1' },
            { id: 'B', text: '2' },
            { id: 'C', text: '3' },
            { id: 'D', text: '4' },
          ],
          correctAnswerId: 'A',
        },
        {
          id: 'bq-e2e-verified-hsi',
          section: 'quantitative',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: TOAN_MCQ_DOMAIN_CONDITION.text,
          options: TOAN_MCQ_DOMAIN_CONDITION.options,
          correctAnswerId: 'opt-mlog-b',
          hsi_solution: TOAN_MCQ_DOMAIN_CONDITION.validSolution,
        },
        {
          id: 'bq-e2e-failed-hsi',
          section: 'quantitative',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: TOAN_MCQ_DOMAIN_CONDITION.text,
          options: TOAN_MCQ_DOMAIN_CONDITION.options,
          correctAnswerId: 'opt-mlog-c',
          hsi_solution: TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
        },
        {
          id: 'bq-e2e-needs-review-hsi',
          section: 'quantitative',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: DEMO_MATH_01.text,
          options: DEMO_MATH_01.options,
          correctAnswerId: 'opt-dm1-c',
          hsi_solution: DEMO_MATH_01.refusalSolution,
        },
      ],
    });

    assert.equal(res.ok, true, JSON.stringify(res.error));
    const {
      sanitizedExam,
      submitRes,
      reviewPageClientExam,
      reviewPageKeys,
      reviewQuestionHtmls,
      bankResult,
    } = res.result;

    // 1. sanitizeExamForClient strips all answer/solution fields
    for (const q of sanitizedExam.sections[0].questions) {
      assert.equal(q.correctAnswerId, undefined);
      assert.equal(q.explanation, undefined);
      assert.equal(q.keyImageUrl, undefined);
      assert.equal(q.hsi_solution, undefined);
      assert.equal(q.hsiSolution, undefined);
      assert.equal(q.verificationStatus, undefined);
      assert.equal(q.psychometrics, undefined);
    }

    // 2. ExamReviewPage clientExam is also sanitized, while reviewKeys carries hsiSolution
    for (const q of reviewPageClientExam.sections[0].questions) {
      assert.equal(q.hsi_solution, undefined);
      assert.equal(q.hsiSolution, undefined);
      assert.equal(q.explanation, undefined);
    }
    assert.ok(submitRes.reviewKeys['E2E-MATH-LOG-01'].hsiSolution);
    assert.equal(
      submitRes.reviewKeys['E2E-MATH-LOG-01'].verificationStatus,
      'VERIFIED'
    );
    assert.ok(reviewPageKeys['E2E-MATH-LOG-01'].hsiSolution);
    assert.equal(
      reviewPageKeys['DEMO-MATH-01'].hsiSolution.pedagogical_mode,
      'diagnostic_refusal'
    );

    // 3. Post-exam review rendering via reviewKey works seamlessly
    assert.match(
      reviewQuestionHtmls['E2E-MATH-LOG-01'],
      /data-verification-status="VERIFIED"/
    );
    assert.match(
      reviewQuestionHtmls['DEMO-MATH-01'],
      /data-refused-forced-choice="true"/
    );
    assert.doesNotMatch(
      reviewQuestionHtmls['DEMO-MATH-01'],
      /data-verification-status="VERIFIED"/
    );

    // 4. questionBankService validationStatus defaults to 'unverified' and maps hsi_solution status
    const statusMap = Object.fromEntries(
      bankResult.fetched.map((x) => [x.id, x.validationStatus])
    );
    assert.equal(statusMap['bq-e2e-missing-status'], 'unverified');
    assert.equal(statusMap['bq-e2e-verified-hsi'], 'validated');
    assert.equal(statusMap['bq-e2e-failed-hsi'], 'flagged');
    assert.equal(statusMap['bq-e2e-needs-review-hsi'], 'needs_review');

    assert.deepEqual(bankResult.unverifiedMatchedIds, ['bq-e2e-missing-status']);
    assert.deepEqual(bankResult.validatedMatchedIds, ['bq-e2e-verified-hsi']);
    assert.deepEqual(bankResult.flaggedMatchedIds, ['bq-e2e-failed-hsi']);
    assert.deepEqual(bankResult.needsReviewMatchedIds, ['bq-e2e-needs-review-hsi']);

    // 5. No secret leakage in any output
    assertNoSecrets(JSON.stringify(res.result));
  });
});

module.exports = {
  renderSolutionUI,
  runReviewPassThrough,
  runConsumerAdapters,
};
