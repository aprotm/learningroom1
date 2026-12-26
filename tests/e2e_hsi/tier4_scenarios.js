'use strict';

/**
 * tier4_scenarios.js — 10 Tier 4 Real-World HSA Application Scenarios (T4-SC-01 .. T4-SC-10)
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { spawnSync } = require('child_process');

const {
  PATHS,
  requireFresh,
  invokeOrchestrator,
  extractRouteArray,
} = require('./tier1_feature_coverage');

const ROOT_DIR = path.resolve(__dirname, '..', '..');

function register(registry) {
  const add = (id, features, title, run) => {
    registry.registerTest({
      id,
      tier: 4,
      feature: features[0],
      features,
      title,
      run,
    });
  };

  add(
    'T4-SC-01',
    ['F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F12', 'F13', 'F14'],
    'Toán học Part 1 Mixed Batch (MCQ with Domain Condition + Short Answer Fraction 31/300 -> Routing -> Solver -> Validation -> Adapter -> UI)',
    async ({ fixtures, mockTransport, assertions, bridge }) => {
      const routing = requireFresh(PATHS.modelRoutingConfig);
      const solver = requireFresh(PATHS.solverTc);
      const adapter = requireFresh(PATHS.schemaAdapter);

      const mcqRoute = extractRouteArray(routing.selectModelRoute({ subject: 'toan', difficulty: 3, questionType: 'mcq' }));
      const saRoute = extractRouteArray(routing.selectModelRoute({ subject: 'toan', difficulty: 4, questionType: 'short_answer' }));
      assert.ok(mcqRoute.length >= 2 && saRoute.length >= 2);

      const mockPool = mockTransport.createMockKeyPool({
        rules: [
          {
            promptIncludes: 'Một hộp chứa 25 thẻ',
            response: { jsonPayload: fixtures.TOAN_SHORT_ANSWER_FRACTION.validSolution },
          },
          {
            promptIncludes: 'E2E-MATH-SA-31-300',
            response: { jsonPayload: fixtures.TOAN_SHORT_ANSWER_FRACTION.validSolution },
          },
        ],
        defaultJson: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      });

      const mcqSolved = await solver.solveQuestionWithAI(
        { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'VERIFIED' },
        mockPool
      );
      const saSolved = await solver.solveQuestionWithAI(
        { ...fixtures.TOAN_SHORT_ANSWER_FRACTION, groundTruthStatus: 'VERIFIED' },
        mockPool
      );

      const mcqHsi = mcqSolved.hsi_solution || mcqSolved.hsiSolution;
      const saHsi = saSolved.hsi_solution || saSolved.hsiSolution;
      assertions.assertMatchesHsiSchema(mcqHsi);
      assertions.assertMatchesHsiSchema(saHsi);

      const mcqVal = await invokeOrchestrator(
        { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'VERIFIED' },
        mcqHsi
      );
      const saVal = await invokeOrchestrator(
        { ...fixtures.TOAN_SHORT_ANSWER_FRACTION, groundTruthStatus: 'VERIFIED' },
        saHsi
      );
      assert.equal(mcqVal.verification_status, 'VERIFIED');
      assert.equal(saVal.verification_status, 'VERIFIED');

      const mcqMd = adapter.hsiSolutionToMarkdown(mcqHsi);
      const saMd = adapter.hsiSolutionToMarkdown(saHsi);
      assertions.assertKatexCompiles(mcqMd);
      assertions.assertKatexCompiles(saMd);
      assertions.assertPureVietnameseNoEmoji(mcqMd);
      assertions.assertPureVietnameseNoEmoji(saMd);

      const uiRes = bridge.runInPlatformBridge(
        ({ requirePlatform, renderToStaticMarkup, args }) => {
          const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
          return {
            mcqHtml: renderToStaticMarkup(SolutionRenderer, { hsiSolution: args.mcqHsi, solutionText: args.mcqMd }),
            saHtml: renderToStaticMarkup(SolutionRenderer, { hsiSolution: args.saHsi, solutionText: args.saMd }),
          };
        },
        { args: { mcqHsi, saHsi, mcqMd, saMd } }
      );
      assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
      assert.ok(uiRes.result.mcqHtml.includes('katex'));
      assert.ok(uiRes.result.saHtml.includes('katex'));
    }
  );

  add(
    'T4-SC-02',
    ['F2', 'F3', 'F7', 'F9', 'F10', 'F13', 'F14'],
    'Vật lý Part 3 B1 (Irrelevant Given 11 cm Ignored -> VERIFIED vs Faulty 0.11 m Multiplication -> FAILED + UI Suppression)',
    async ({ fixtures, mockTransport, bridge }) => {
      const solver = requireFresh(PATHS.solverTc);
      const cleanPool = mockTransport.createMockKeyPool({
        defaultJson: fixtures.DEMO_PHYS_04.validSolution,
      });
      const cleanSolved = await solver.solveQuestionWithAI(
        { ...fixtures.DEMO_PHYS_04, groundTruthStatus: 'VERIFIED' },
        cleanPool
      );
      const cleanHsi = cleanSolved.hsi_solution || cleanSolved.hsiSolution;
      const cleanVal = await invokeOrchestrator(
        { ...fixtures.DEMO_PHYS_04, groundTruthStatus: 'VERIFIED' },
        cleanHsi
      );
      assert.equal(cleanVal.verification_status, 'VERIFIED');

      const faultyHsi = fixtures.makeValidHsiSolution({
        question_id: 'DEMO-PHYS-04',
        subject: 'vat_ly',
        solution_steps: [
          {
            step_number: 1,
            explanation: 'Nhân với khoảng cách $0{,}11\\text{ m}$ trong công thức tính gia tốc.',
            formula_latex: 'a = \\dfrac{|e| E \\cdot 0{,}11}{m_e} = 3{,}87 \\cdot 10^{14}\\text{ m/s}^2',
          },
        ],
        final_answer: { value: 'B', display_text: 'B', is_deterministic: true, refused_forced_choice: false },
        rendered_markdown: 'Ta có $a = \\dfrac{|e| E \\cdot 0{,}11}{m_e}$.\n\n**Đáp án:** B',
      });
      const faultyVal = await invokeOrchestrator(fixtures.DEMO_PHYS_04, faultyHsi);
      assert.equal(faultyVal.verification_status, 'FAILED');

      const uiRes = bridge.runInPlatformBridge(
        ({ requirePlatform, renderToStaticMarkup, args }) => {
          const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
          return {
            cleanHtml: renderToStaticMarkup(SolutionRenderer, { hsiSolution: args.cleanHsi }),
            faultyHtml: renderToStaticMarkup(SolutionRenderer, {
              hsiSolution: { ...args.faultyHsi, verification_status: 'FAILED', critical_errors: args.faultyErrs },
            }),
          };
        },
        { args: { cleanHsi, faultyHsi, faultyErrs: faultyVal.critical_errors } }
      );
      assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
      assert.equal(/Đã kiểm chứng|Đã xác thực|data-verification-status="VERIFIED"/i.test(uiRes.result.faultyHtml), false);
    }
  );

  add(
    'T4-SC-03',
    ['F2', 'F6', 'F7', 'F9', 'F10', 'F13', 'F14'],
    'Tiếng Anh Part 3 B2 (5-Question Reading Cluster + opt-X-y Preservation + tieng-anh-01-q26 Key Mismatch Triage)',
    async ({ fixtures, bridge }) => {
      const solver = requireFresh(PATHS.solverTc);
      const adapter = requireFresh(PATHS.schemaAdapter);

      for (const q of fixtures.TIENG_ANH_CLUSTER_5Q) {
        const cleaned = solver.sanitizeLegacySubjectData(JSON.parse(JSON.stringify(q)), { preserveIds: true });
        assert.ok(cleaned.options[0].id.startsWith('opt-'));
        const sol = fixtures.makeValidHsiSolution({
          question_id: q.id,
          subject: 'tieng_anh',
          difficulty: 2,
          pedagogical_mode: 'concise',
          method_summary: null,
          solution_steps: [
            {
              step_number: 1,
              explanation: 'Dựa vào câu văn trong bài đọc, lớp phủ phản quang và cây xanh giúp giảm nhiệt độ buổi chiều tới 4 độ C.',
              evidence_quote: 'Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius.',
            },
          ],
          final_answer: { value: 'A', display_text: 'A', is_deterministic: true, refused_forced_choice: false },
          rendered_markdown: 'Theo bài đọc: "Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius." Tạm dịch: Thay nhựa đường tối màu bằng lớp phủ phản quang và trồng cây xanh làm giảm nhiệt độ buổi chiều.\n\n**Đáp án:** A',
        });
        const adapted = adapter.adaptQuestionWithHsiSolution(cleaned, sol, { preserveIds: true });
        assert.equal(adapted.correctAnswerId, q.correctAnswerId);
      }

      const q26Cleaned = solver.sanitizeLegacySubjectData(JSON.parse(JSON.stringify(fixtures.TIENG_ANH_01_Q26)), { preserveIds: true });
      const q26Hsi = adapter.markdownToHsiSolution(
        q26Cleaned,
        'Câu gốc dùng so sánh nhất "the highest mountain" đồng nghĩa với việc không có ngọn núi nào ở bán đảo Đông Dương cao hơn Fansipan ("No mountains in the Indochinese Peninsula are higher than Fansipan").\n\n**Đáp án:** D'
      );
      assert.equal(q26Hsi.diagnosis.answer_key_match, 'MISMATCH');
      assert.equal(q26Hsi.diagnosis.original_key, 'C');
      assert.equal(q26Hsi.diagnosis.inferred_key, 'D');

      const uiRes = bridge.runInPlatformBridge(
        ({ requirePlatform, renderToStaticMarkup, args }) => {
          const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
          return renderToStaticMarkup(SolutionRenderer, { hsiSolution: args.q26Hsi, solutionText: args.q26Hsi.rendered_markdown });
        },
        { args: { q26Hsi } }
      );
      assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
      assert.ok(uiRes.result.includes('Fansipan'));
    }
  );

  add(
    'T4-SC-04',
    ['F2', 'F6', 'F7', 'F8', 'F9', 'F10', 'F13', 'F14'],
    'Ngữ văn Part 2 Qualitative (5-Question Passage Cluster + <u>tự phát</u> Error ID + Gate 8 + UI)',
    async ({ fixtures, bridge }) => {
      const { scanQuestion } = requireFresh(PATHS.scannerLinter);
      const { evaluateGate8 } = requireFresh(PATHS.qaTesterTc);

      for (const q of fixtures.NGU_VAN_CLUSTER_5Q) {
        assert.ok(q.groupInstruction.length <= 200);
        const solText = 'Hình ảnh "lời hẹn ước bền bỉ với thiên nhiên" sử dụng biện pháp tu từ so sánh (qua từ "như") kết hợp nhân hóa để thể hiện sự gắn bó hài hòa giữa người dân chài và dòng sông.\n\n**Đáp án:** A';
        const scanRes = scanQuestion({ ...q, explanation: solText }, 0);
        assert.equal(scanRes.errors.length, 0);
        const g8 = evaluateGate8({ ...q, explanation: solText });
        assert.equal(g8.passed, true);
      }

      const litVal = await invokeOrchestrator(
        { ...fixtures.NGU_VAN_UNDERLINE_DEMO, groundTruthStatus: 'VERIFIED' },
        fixtures.NGU_VAN_UNDERLINE_DEMO.validSolution
      );
      assert.equal(litVal.verification_status, 'VERIFIED');

      const uiRes = bridge.runInPlatformBridge(
        ({ requirePlatform, renderToStaticMarkup, args }) => {
          const { QuestionRenderer } = requirePlatform('@/components/exam/QuestionRenderer');
          return renderToStaticMarkup(QuestionRenderer, {
            question: {
              id: args.q.id,
              questionNumber: 1,
              type: 'multiple-choice',
              text: args.q.text,
              options: args.q.options,
            },
            selectedOptionId: 'opt-lit-d',
            onSelectOption: () => {},
            showAnswer: true,
            isAdmin: false,
            reviewKey: {
              correctAnswerId: 'opt-lit-d',
              explanation: args.q.validSolution.rendered_markdown,
              hsiSolution: args.q.validSolution,
            },
          });
        },
        { args: { q: fixtures.NGU_VAN_UNDERLINE_DEMO } }
      );
      assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
      assert.ok(uiRes.result.includes('<u>tự phát</u>'));
    }
  );

  add(
    'T4-SC-05',
    ['F2', 'F7', 'F9', 'F10', 'F12', 'F13', 'F14'],
    'Khoa học B1 3-Question Cluster (2 MCQ + 1 Short Answer R-L-C Circuit) End-to-End Pipeline',
    async ({ fixtures, assertions, bridge }) => {
      const cluster = fixtures.SCIENCE_B1_CLUSTER_3Q;
      assert.equal(cluster.length, 3);
      assert.equal(cluster.filter((q) => q.type === 'short_answer').length, 1);

      const solutions = [
        fixtures.makeValidHsiSolution({
          question_id: cluster[0].id,
          subject: 'vat_ly',
          question_type: 'mcq',
          difficulty: 2,
          pedagogical_mode: 'concise',
          method_summary: null,
          solution_steps: [
            {
              step_number: 1,
              explanation: 'Áp dụng công thức tính tổng trở mạch R-L-C mắc nối tiếp.',
              formula_latex: 'Z = \\sqrt{R^2 + (Z_L - Z_C)^2} = \\sqrt{30^2 + (80 - 40)^2} = 50\\text{ }\\Omega',
            },
          ],
          final_answer: { value: 'A', display_text: 'A ($50\\text{ }\\Omega$)', is_deterministic: true, refused_forced_choice: false },
          rendered_markdown: 'Tổng trở của đoạn mạch R-L-C nối tiếp là:\n\n$$Z = \\sqrt{R^2 + (Z_L - Z_C)^2} = \\sqrt{30^2 + (80 - 40)^2} = 50\\text{ }\\Omega$$\n\n**Đáp án:** A',
        }),
        fixtures.makeValidHsiSolution({
          question_id: cluster[1].id,
          subject: 'vat_ly',
          question_type: 'short_answer',
          difficulty: 3,
          pedagogical_mode: 'step_by_step',
          method_summary: 'Áp dụng định luật Ohm cho toàn mạch xoay chiều dựa trên tổng trở Z vừa tìm được.',
          solution_steps: [
            {
              step_number: 1,
              title: 'Tính tổng trở của mạch',
              explanation: 'Từ số liệu ngữ cảnh: $R = 30\\text{ }\\Omega, Z_L = 80\\text{ }\\Omega, Z_C = 40\\text{ }\\Omega$.',
              formula_latex: 'Z = \\sqrt{30^2 + 40^2} = 50\\text{ }\\Omega',
            },
            {
              step_number: 2,
              title: 'Tính cường độ dòng điện hiệu dụng',
              explanation: 'Lấy điện áp hiệu dụng $U = 120\\text{ V}$ chia cho tổng trở $Z = 50\\text{ }\\Omega$.',
              formula_latex: 'I = \\dfrac{U}{Z} = \\dfrac{120}{50} = 2{,}4\\text{ A}',
            },
          ],
          final_answer: { value: '2,4', display_text: '2,4', is_deterministic: true, refused_forced_choice: false },
          rendered_markdown: 'Áp dụng định luật Ohm cho đoạn mạch xoay chiều:\n\n$$I = \\dfrac{U}{Z} = \\dfrac{120}{50} = 2{,}4\\text{ A}$$\n\n**Đáp án:** 2,4',
        }),
        fixtures.makeValidHsiSolution({
          question_id: cluster[2].id,
          subject: 'vat_ly',
          question_type: 'mcq',
          difficulty: 2,
          pedagogical_mode: 'concise',
          method_summary: null,
          solution_steps: [
            {
              step_number: 1,
              explanation: 'Hệ số công suất của đoạn mạch bằng tỉ số giữa điện trở thuần và tổng trở.',
              formula_latex: '\\cos\\varphi = \\dfrac{R}{Z} = \\dfrac{30}{50} = 0{,}6',
            },
          ],
          final_answer: { value: 'A', display_text: 'A ($0{,}6$)', is_deterministic: true, refused_forced_choice: false },
          rendered_markdown: 'Hệ số công suất của đoạn mạch là:\n\n$$\\cos\\varphi = \\dfrac{R}{Z} = \\dfrac{30}{50} = 0{,}6$$\n\n**Đáp án:** A',
        }),
      ];

      for (let i = 0; i < 3; i++) {
        assertions.assertMatchesHsiSchema(solutions[i]);
        const val = await invokeOrchestrator({ ...cluster[i], groundTruthStatus: 'VERIFIED' }, solutions[i]);
        assert.equal(val.verification_status, 'VERIFIED');
      }

      const uiRes = bridge.runInPlatformBridge(
        ({ requirePlatform, renderToStaticMarkup, args }) => {
          const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
          return args.solutions.map((s) => renderToStaticMarkup(SolutionRenderer, { hsiSolution: s, solutionText: s.rendered_markdown }));
        },
        { args: { solutions } }
      );
      assert.equal(uiRes.ok, true, JSON.stringify(uiRes.error));
      assert.equal(uiRes.result.length, 3);
      for (const html of uiRes.result) {
        assert.ok(html.includes('katex'));
      }
    }
  );

  add(
    'T4-SC-06',
    ['F5', 'F6', 'F14', 'F15'],
    'Full Student Exam Lifecycle Pass-Through (sanitizeExamForClient -> submitExamAction -> review/page.tsx -> QuestionRenderer & SolutionStatusBanner)',
    async ({ fixtures, bridge }) => {
      const examPayload = {
        id: 'e2e-lifecycle-exam',
        title: 'Đề Thi Lifecycle HSA',
        subject: 'Toán học',
        duration: 75,
        totalQuestions: 2,
        sections: [
          {
            id: 'sec-1',
            title: 'Phần 1',
            questions: [
              {
                id: 'q-verified',
                questionNumber: 1,
                type: 'multiple-choice',
                text: fixtures.TOAN_MCQ_DOMAIN_CONDITION.text,
                options: fixtures.TOAN_MCQ_DOMAIN_CONDITION.options,
                correctAnswerId: 'opt-15-b',
                explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
                hsi_solution: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
              },
              {
                id: 'q-failed',
                questionNumber: 2,
                type: 'multiple-choice',
                text: fixtures.TOAN_MCQ_DOMAIN_CONDITION.text,
                options: fixtures.TOAN_MCQ_DOMAIN_CONDITION.options,
                correctAnswerId: 'opt-15-b',
                explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution.rendered_markdown,
                hsi_solution: fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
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

          const rawExam = await getExamById('e2e-lifecycle-exam');
          const clientExam = sanitizeExamForClient(rawExam);
          const clientSerialized = JSON.stringify(clientExam);

          const submitted = await submitExamAction({
            examId: 'e2e-lifecycle-exam',
            answers: { 'q-verified': 'opt-15-b', 'q-failed': 'opt-15-a' },
            durationSeconds: 300,
          });

          const q1 = clientExam.sections[0].questions[0];
          const q2 = clientExam.sections[0].questions[1];
          Object.freeze(q1);
          Object.freeze(q2);

          const html1 = renderToStaticMarkup(QuestionRenderer, {
            question: q1,
            selectedOptionId: 'opt-15-b',
            onSelectOption: () => {},
            showAnswer: true,
            isAdmin: false,
            reviewKey: submitted.reviewKeys['q-verified'],
          });

          const html2 = renderToStaticMarkup(QuestionRenderer, {
            question: q2,
            selectedOptionId: 'opt-15-a',
            onSelectOption: () => {},
            showAnswer: true,
            isAdmin: false,
            reviewKey: submitted.reviewKeys['q-failed'],
          });

          return {
            clientLeakedHsi: clientSerialized.includes('hsi_solution') || clientSerialized.includes('hsiSolution'),
            clientLeakedAnswer: clientSerialized.includes('correctAnswerId'),
            html1,
            html2,
          };
        },
        {
          stubs: { auth: true, db: true },
          seedFiles: { 'src/data/exams/e2e-lifecycle-exam.json': examPayload },
        }
      );

      assert.equal(res.ok, true, JSON.stringify(res.error));
      assert.equal(res.result.clientLeakedHsi, false);
      assert.equal(res.result.clientLeakedAnswer, false);
      assert.ok(res.result.html1.includes('katex'));
      assert.equal(/bg-emerald-100[^>]*>\s*Đáp án:/i.test(res.result.html2), false);
    }
  );

  add(
    'T4-SC-07',
    ['F6', 'F14', 'F15'],
    'Platform Multi-Consumer Consistency (MistakeNotebook, ExamPreviewModal, MicroAntidoteModal, DailyQuizService, QuestionBank)',
    async ({ fixtures, bridge }) => {
      const bankQuestions = [
        {
          id: 'mc-verified',
          sectionId: 'quantitative',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: fixtures.TOAN_MCQ_DOMAIN_CONDITION.text,
          options: fixtures.TOAN_MCQ_DOMAIN_CONDITION.options,
          correctAnswerId: 'opt-15-b',
          difficulty: 3,
          validationStatus: 'validated',
          explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
          hsi_solution: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
        },
        {
          id: 'mc-unverified-missing-status',
          sectionId: 'quantitative',
          subject: 'Toán học',
          type: 'multiple-choice',
          text: fixtures.TOAN_CONCISE_EASY.text,
          options: fixtures.TOAN_CONCISE_EASY.options,
          correctAnswerId: 'opt-e1-a',
          difficulty: 1,
          explanation: fixtures.TOAN_CONCISE_EASY.validSolution.rendered_markdown,
        },
      ];

      const res = bridge.runInPlatformBridge(
        async ({ requirePlatform, renderToStaticMarkup, args }) => {
          const qbMod = requirePlatform('@/lib/questionBankService');
          const svc = qbMod.questionBank || qbMod.questionBankService || qbMod;
          const dailyQuiz = requirePlatform('@/lib/dailyQuizService');
          const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
          const { MistakeNotebook } = requirePlatform('@/components/mistakes/MistakeNotebook');
          const { ExamPreviewModal } = requirePlatform('@/components/exam/ExamPreviewModal');
          const { MicroAntidoteModal } = requirePlatform('@/components/exam/autopsy/MicroAntidoteModal');

          const validatedRes = await svc.getAllQuestions({ validationStatus: 'validated' });
          const validatedOnly = Array.isArray(validatedRes) ? validatedRes : (validatedRes.questions || []);
          const quizQuestions = dailyQuiz.getDailyQuizQuestions('2026-11-19');
          const quizArr = Array.isArray(quizQuestions) ? quizQuestions : Object.values(quizQuestions || {});

          const verifiedHtml = renderToStaticMarkup(SolutionRenderer, { hsiSolution: args.verifiedSol });
          const failedHtml = renderToStaticMarkup(SolutionRenderer, { hsiSolution: args.failedSol });
          const mistakeHtml = renderToStaticMarkup(MistakeNotebook, {});
          const previewHtml = renderToStaticMarkup(ExamPreviewModal, {
            isOpen: true,
            onClose: () => {},
            exam: { id: 'mc-exam', title: 'MC', subject: 'Toán học', duration: 75, totalQuestions: 1 },
          });
          const antidoteHtml = renderToStaticMarkup(MicroAntidoteModal, {
            isOpen: true,
            onClose: () => {},
            skillName: 'Logarit',
            initialSubmitted: true,
            questions: [
              {
                id: 'ma-sc07',
                text: args.qText,
                options: [
                  { id: 'A', text: '$x = -5$' },
                  { id: 'B', text: '$x = 7$' },
                ],
                correctAnswerId: 'B',
                explanation: args.failedSol.rendered_markdown,
                hsiSolution: args.failedSol,
                hsi_solution: args.failedSol,
              },
            ],
          });

          return {
            validatedIds: validatedOnly.map((q) => q.id),
            quizCount: quizArr.length,
            verifiedHasKatex: verifiedHtml.includes('katex'),
            failedHasVerifiedBadge: /Đã kiểm chứng|Đã xác thực|data-verification-status="VERIFIED"/i.test(failedHtml),
            mistakeOk: mistakeHtml.length > 50,
            previewOk: previewHtml.length > 20,
            antidoteOk: antidoteHtml.length > 20,
          };
        },
        {
          stubs: { accessibleDialog: true },
          args: {
            qText: fixtures.TOAN_MCQ_DOMAIN_CONDITION.text,
            verifiedSol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
            failedSol: fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
          },
          seedFiles: {
            'src/data/db/question_bank.json': bankQuestions,
          },
        }
      );

      assert.equal(res.ok, true, JSON.stringify(res.error));
      assert.deepEqual(res.result.validatedIds, ['mc-verified']);
      assert.ok(res.result.quizCount >= 1);
      assert.equal(res.result.verifiedHasKatex, true);
      assert.equal(res.result.failedHasVerifiedBadge, false);
      assert.equal(res.result.mistakeOk, true);
      assert.equal(res.result.previewOk, true);
      assert.equal(res.result.antidoteOk, true);
    }
  );

  add(
    'T4-SC-08',
    ['F3', 'F4', 'F10', 'F11', 'F12', 'F13'],
    'Adversarial Broken-Prompt Triage (DEMO-MATH-01, test_gemini_35_vdc, HTTP 429 Rotation, Orchestrator, Secret-Free RunLogger)',
    async ({ fixtures, mockTransport, assertions }) => {
      const routing = requireFresh(PATHS.modelRoutingConfig);
      const { KeyPoolManager } = requireFresh(PATHS.keyPoolTc);
      const solver = requireFresh(PATHS.solverTc);
      const loggerMod = requireFresh(PATHS.runLogger);

      const route = extractRouteArray(routing.selectModelRoute({ subject: 'toan', difficulty: 4 }));
      assert.ok(route.length >= 2);

      await assertions.withTempDir(async (tmpDir) => {
        const logFile = path.join(tmpDir, 'triage.jsonl');

        await mockTransport.withMockGeminiFetch(
          {
            enforceHeaderAuth: true,
            rateLimitKeyIndices: [0],
            defaultJson: fixtures.DEMO_MATH_01.refusalSolution,
          },
          async ({ callLog }) => {
            const pool = new KeyPoolManager();
            const solved = await solver.solveQuestionWithAI({ ...fixtures.DEMO_MATH_01 }, pool);
            const hsi = solved.hsi_solution || solved.hsiSolution;
            assert.equal(hsi.final_answer.refused_forced_choice, true);
            assert.equal(hsi.final_answer.value, null);

            const valOut = await invokeOrchestrator(fixtures.DEMO_MATH_01, hsi);
            assert.notEqual(valOut.verification_status, 'VERIFIED');

            const logEntry = {
              question_id: 'DEMO-MATH-01',
              model_used: route[0],
              latency_ms: 150,
              token_usage: { promptTokenCount: 150, candidatesTokenCount: 100, totalTokenCount: 250 },
              retries: 1,
              verification_status: valOut.verification_status,
              critical_errors: valOut.critical_errors,
              prompt_version: 'hsi-v1.0',
              validator_version: valOut.validator_version || '1.0.0',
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

            assert.ok(callLog.some((c) => c.status === 429 && c.keyIndex === 0));
            assert.ok(callLog.some((c) => c.status === 200 && c.keyIndex === 1));
          }
        );

        const rawLog = fs.readFileSync(logFile, 'utf8');
        assertions.assertNoSecrets(rawLog);
      });
    }
  );

  add(
    'T4-SC-09',
    ['F2', 'F4', 'F8', 'F13', 'F16'],
    'HSA 150-Question Exam Matrix (Part 1: 35 MCQ + 15 SA; Part 2: 25 single + 5x5 cluster; Part 3 B1: 50 science) & Golden Benchmark Gate',
    async ({ fixtures, assertions }) => {
      const { scanQuestion } = requireFresh(PATHS.scannerLinter);
      const { evaluateQuestion } = requireFresh(PATHS.qaTesterTc);

      const exam150 = [];
      // Part 1: 35 MCQ + 15 short_answer = 50 questions
      for (let i = 1; i <= 35; i++) {
        exam150.push({
          id: `HSA150-P1-MCQ-${i}`,
          section: 'PHẦN 1',
          subject: 'Toán học',
          type: 'mcq',
          text: `Câu ${i}: Tìm nghiệm của phương trình $\\log_2(x - 3) + \\log_2(x + 1) = 5$.`,
          options: [
            { id: 'A', text: '$x = -5$' },
            { id: 'B', text: '$x = 7$' },
            { id: 'C', text: '$x = -5$ và $x = 7$' },
            { id: 'D', text: '$x = 5$' },
          ],
          correctAnswerId: 'B',
          explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown,
        });
      }
      for (let i = 36; i <= 50; i++) {
        exam150.push({
          id: `HSA150-P1-SA-${i}`,
          section: 'PHẦN 1',
          subject: 'Toán học',
          type: 'short_answer',
          text: `Câu ${i}: ${fixtures.TOAN_SHORT_ANSWER_FRACTION.text}`,
          options: [],
          correctAnswerId: '31/300',
          explanation: fixtures.TOAN_SHORT_ANSWER_FRACTION.validSolution.rendered_markdown,
        });
      }

      // Part 2: 25 single + 5 clusters x 5 = 50 questions (100% MCQ)
      for (let i = 51; i <= 75; i++) {
        exam150.push({
          id: `HSA150-P2-S-${i}`,
          section: 'PHẦN 2',
          subject: 'Ngữ văn',
          type: 'mcq',
          text: fixtures.NGU_VAN_UNDERLINE_DEMO.text,
          options: [
            { id: 'A', text: 'máy móc' },
            { id: 'B', text: 'bản chất' },
            { id: 'C', text: 'linh hoạt' },
            { id: 'D', text: 'tự phát' },
          ],
          correctAnswerId: 'D',
          explanation: fixtures.NGU_VAN_UNDERLINE_DEMO.validSolution.rendered_markdown,
        });
      }
      for (let c = 1; c <= 5; c++) {
        for (let qIdx = 1; qIdx <= 5; qIdx++) {
          const qNum = 75 + (c - 1) * 5 + qIdx;
          exam150.push({
            id: `HSA150-P2-C${c}-Q${qIdx}`,
            section: 'PHẦN 2',
            subject: 'Ngữ văn',
            type: 'mcq',
            isGroup: true,
            groupId: `P2-CLUSTER-${c}`,
            groupInstruction: 'Đọc đoạn trích sau và trả lời 5 câu hỏi.',
            sharedPassage: fixtures.NGU_VAN_CLUSTER_5Q[0].sharedPassage,
            text: `Câu ${qNum}: Biện pháp tu từ nổi bật trong câu văn trên là gì?`,
            options: [
              { id: 'A', text: 'Nhân hóa và so sánh' },
              { id: 'B', text: 'Nói quá' },
              { id: 'C', text: 'Điệp ngữ' },
              { id: 'D', text: 'Chơi chữ' },
            ],
            correctAnswerId: 'A',
            explanation: 'Hình ảnh "lời hẹn ước bền bỉ với thiên nhiên" sử dụng biện pháp so sánh và nhân hóa đặc sắc.\n\n**Đáp án:** A',
          });
        }
      }

      // Part 3 B1: 50 questions across 3 science subjects (Vật lí 17, Hóa học 17, Sinh học 16), including 3q cluster & short_answer
      const sciSubjects = [
        { name: 'Vật lí', count: 17 },
        { name: 'Hóa học', count: 17 },
        { name: 'Sinh học', count: 16 },
      ];
      let p3Num = 101;
      for (const s of sciSubjects) {
        for (let k = 1; k <= s.count; k++) {
          const isSa = k === s.count;
          exam150.push({
            id: `HSA150-P3-${s.name}-${k}`,
            section: 'PHẦN 3',
            subject: s.name,
            type: isSa ? 'short_answer' : 'mcq',
            text: isSa
              ? `Câu ${p3Num}: Tính cường độ dòng điện hiệu dụng chạy qua mạch khi $U = 120\\text{ V}, Z = 50\\text{ }\\Omega$ (đơn vị A).`
              : `Câu ${p3Num}: ${fixtures.DEMO_PHYS_04.text}`,
            options: isSa
              ? []
              : [
                  { id: 'A', text: '$3{,}52 \\cdot 10^{15}\\text{ m/s}^2$' },
                  { id: 'B', text: '$3{,}52 \\cdot 10^{10}\\text{ m/s}^2$' },
                  { id: 'C', text: '$3{,}25 \\cdot 10^{15}\\text{ m/s}^2$' },
                  { id: 'D', text: '$3{,}25 \\cdot 10^{10}\\text{ m/s}^2$' },
                ],
            correctAnswerId: isSa ? '2,4' : 'A',
            explanation: isSa
              ? 'Áp dụng định luật Ohm cho đoạn mạch xoay chiều:\n\n$$I = \\dfrac{U}{Z} = \\dfrac{120}{50} = 2{,}4\\text{ A}$$\n\n**Đáp án:** 2,4'
              : fixtures.DEMO_PHYS_04.validSolution.rendered_markdown,
          });
          p3Num += 1;
        }
      }

      assert.equal(exam150.length, 150);
      assert.equal(exam150.filter((q) => q.section === 'PHẦN 1' && q.type === 'mcq').length, 35);
      assert.equal(exam150.filter((q) => q.section === 'PHẦN 1' && q.type === 'short_answer').length, 15);
      assert.equal(exam150.filter((q) => q.section === 'PHẦN 2' && q.type === 'mcq').length, 50);
      assert.equal(exam150.filter((q) => q.section === 'PHẦN 3').length, 50);

      for (let i = 0; i < exam150.length; i++) {
        const scan = scanQuestion(exam150[i], i);
        assert.equal(scan.errors.length, 0, `150-Q matrix scan error at index ${i}: ${scan.errors.join('; ')}`);
        const qa = evaluateQuestion(exam150[i], i);
        assert.equal(qa.status, 'PASS', `150-Q matrix QA error at index ${i}`);
      }

      await assertions.withTempDir(async (tmpDir) => {
        const repFile = path.join(tmpDir, 'g60_rep.json');
        const htmlFile = path.join(tmpDir, 'g60_sheet.html');
        const miniFile = path.join(tmpDir, 'mini150.json');
        fs.writeFileSync(miniFile, JSON.stringify(exam150.slice(0, 6), null, 2), 'utf8');
        const proc = spawnSync(
          process.execPath,
          [PATHS.goldenRunner, '--fixture', miniFile, '--report', repFile, '--output', htmlFile],
          { cwd: ROOT_DIR, encoding: 'utf8', timeout: 30000 }
        );
        assert.equal(proc.status, 0, proc.stderr || proc.stdout);
      });
    }
  );

  add(
    'T4-SC-10',
    ['F1', 'F4', 'F11', 'F13', 'F16'],
    'Release Readiness, Cross-Repo SHA-256 Sync, Rollback Simulation & Immutable Checksum Verification',
    async ({ fixtures, assertions, bridge }) => {
      const snapBefore = fixtures.snapshotImmutableChecksums();

      assert.equal(assertions.sha256File(PATHS.solverTc), assertions.sha256File(PATHS.solverPp));
      assert.equal(assertions.sha256File(PATHS.qaTesterTc), assertions.sha256File(PATHS.qaTesterPp));

      for (const doc of [
        PATHS.auditDoc,
        PATHS.depMapDoc,
        PATHS.gapDoc,
        PATHS.baselineDoc,
        PATHS.pedagogyRulesDoc,
        PATHS.validationDoc,
        PATHS.modelEvalDoc,
        PATHS.costLatencyDoc,
        PATHS.pilotDoc,
        PATHS.releaseChecklistDoc,
        PATHS.releaseNotesDoc,
      ]) {
        assert.equal(fs.existsSync(doc), true, `Missing required HSI documentation deliverable: ${doc}`);
        assertions.assertNoSecrets(fs.readFileSync(doc, 'utf8'));
      }

      const rollbackRes = bridge.runInPlatformBridge(
        ({ requirePlatform, renderToStaticMarkup, args }) => {
          const { SolutionRenderer } = requirePlatform('@/components/exam/SolutionRenderer');
          return renderToStaticMarkup(SolutionRenderer, {
            hsiSolution: null,
            solutionText: args.legacyMd,
          });
        },
        { args: { legacyMd: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown } }
      );
      assert.equal(rollbackRes.ok, true, JSON.stringify(rollbackRes.error));
      assert.ok(rollbackRes.result.includes('katex'));

      const snapAfter = fixtures.snapshotImmutableChecksums();
      assertions.assertImmutableChecksums(snapBefore, snapAfter);
    }
  );
}

module.exports = { register };
