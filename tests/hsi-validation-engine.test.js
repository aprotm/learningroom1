'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const {
  validateStructural,
  countUnescapedDollars
} = require('../scripts/hsi/validation/structural_validator');
const {
  validateMathDomain,
  areShortAnswersEquivalent
} = require('../scripts/hsi/validation/math_validator');
const {
  validatePhysicsDomain
} = require('../scripts/hsi/validation/physics_validator');
const {
  validateLanguageDomain
} = require('../scripts/hsi/validation/language_review');
const {
  validatePedagogical
} = require('../scripts/hsi/validation/pedagogical_validator');
const {
  validateExamAlignment
} = require('../scripts/hsi/validation/exam_alignment_validator');
const {
  validateSolution,
  computeQualityScore,
  VALIDATOR_VERSION
} = require('../scripts/hsi/validation/validation_orchestrator');
const {
  validateHsiSolutionSchema,
  createDefaultValidationDimensions
} = require('../scripts/hsi/schema_adapter');
const { scanQuestion } = require('../scripts/scanner_exam_linter');
const { evaluateGate8 } = require('../scripts/engine/hsa_qa_tester_engine');
const fixtures = require('./e2e_hsi/fixtures_hsi');

const REPO_ROOT = path.resolve(__dirname, '..');
const QA_TC_PATH = path.join(REPO_ROOT, 'scripts', 'engine', 'hsa_qa_tester_engine.js');
const QA_PP_PATH = path.resolve('E:/hsa-practice-platform/scripts/engine/hsa_qa_tester_engine.js');
const REPORT_DOC_PATH = path.join(REPO_ROOT, 'docs', 'hsi', 'HSI_VALIDATION_REPORT.md');

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('Layer 1: Structural Validator, Scanner Escaped-$ Parity & Gate 8 Alignment', () => {
  it('1.1 passes valid structured HsiSolution and supports both (sol, q) and (q, sol) argument orders', () => {
    const res1 = validateStructural(
      fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      fixtures.TOAN_MCQ_DOMAIN_CONDITION
    );
    assert.equal(res1.status, 'PASSED', res1.blocking_errors.join('; '));
    assert.equal(res1.blocking_errors.length, 0);

    const res2 = validateStructural(
      fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution
    );
    assert.equal(res2.status, 'PASSED', res2.blocking_errors.join('; '));
  });

  it('1.2 handles escaped currency \\$50 and \\$100 alongside $x = 2$ with 0 errors in scanner_exam_linter and structural_validator', () => {
    assert.equal(countUnescapedDollars('Giá vé \\$50 cho $x = 2$ người là \\$100.'), 2);

    const q = {
      id: fixtures.ESCAPED_DOLLAR_CURRENCY.id,
      subject: 'Toán học',
      type: 'short_answer',
      text: fixtures.ESCAPED_DOLLAR_CURRENCY.text,
      options: [],
      correctAnswerId: '100',
      explanation: fixtures.ESCAPED_DOLLAR_CURRENCY.solution
    };
    const scanRes = scanQuestion(q, 0);
    assert.deepEqual(scanRes.errors, []);

    const sol = fixtures.makeValidHsiSolution({
      question_id: fixtures.ESCAPED_DOLLAR_CURRENCY.id,
      question_type: 'short_answer',
      solution_steps: [
        {
          step_number: 1,
          title: 'Tính tổng chi phí',
          explanation: 'Chi phí mỗi người là \\$50 nên với $x = 2$ người ta có tổng cộng \\$100.',
          formula_latex: 'T = 50 \\cdot 2 = 100'
        }
      ],
      final_answer: {
        value: '100',
        display_text: '100',
        is_deterministic: true,
        refused_forced_choice: false
      },
      rendered_markdown: fixtures.ESCAPED_DOLLAR_CURRENCY.solution
    });
    const structRes = validateStructural(sol, q);
    assert.equal(structRes.status, 'PASSED', structRes.blocking_errors.join('; '));
  });

  it('1.3 rejects unbalanced unescaped $, corrupted TeX escapes (\\r\\right, ight)), broken KaTeX, OCR garbage, and non-sequential steps', () => {
    const unbalancedSol = fixtures.makeValidHsiSolution({
      rendered_markdown: 'Ta có $x + 1 = 0 nên $x = -1$.\n\n**Đáp án:** B'
    });
    assert.equal(validateStructural(unbalancedSol, fixtures.TOAN_MCQ_DOMAIN_CONDITION).status, 'FAILED');

    const corruptedSol = fixtures.makeValidHsiSolution({
      rendered_markdown: `${fixtures.OCR_GARBAGE_PAYLOAD.corruptedTex}\n\n**Đáp án:** B`
    });
    assert.equal(validateStructural(corruptedSol, fixtures.TOAN_MCQ_DOMAIN_CONDITION).status, 'FAILED');

    const brokenKatexSol = fixtures.makeValidHsiSolution({
      solution_steps: [
        { step_number: 1, explanation: 'Công thức gãy ngoặc.', formula_latex: 'x = \\dfrac{1}{2' }
      ],
      rendered_markdown: 'Công thức gãy:\n\n$$x = \\dfrac{1}{2$$\n\n**Đáp án:** B'
    });
    assert.equal(validateStructural(brokenKatexSol, fixtures.TOAN_MCQ_DOMAIN_CONDITION).status, 'FAILED');

    const ocrSol = fixtures.makeValidHsiSolution({
      rendered_markdown: fixtures.OCR_GARBAGE_PAYLOAD.ocrText
    });
    assert.equal(validateStructural(ocrSol, fixtures.TOAN_MCQ_DOMAIN_CONDITION).status, 'FAILED');

    const nonSeqSol = fixtures.makeValidHsiSolution({
      solution_steps: [
        { step_number: 1, explanation: 'Bước 1 hợp lệ.' },
        { step_number: 3, explanation: 'Nhảy qua bước 2.' }
      ]
    });
    assert.equal(validateStructural(nonSeqSol, fixtures.TOAN_MCQ_DOMAIN_CONDITION).status, 'FAILED');
  });

  it('1.4 Gate 8 in hsa_qa_tester_engine passes adaptive concise, step_by_step, and diagnostic_refusal while staying SHA-256 synced across repos', () => {
    assert.equal(sha256File(QA_TC_PATH), sha256File(QA_PP_PATH), 'hsa_qa_tester_engine.js must be SHA-256 identical across repos');

    const g8Concise = evaluateGate8({
      ...fixtures.TOAN_CONCISE_EASY,
      explanation: fixtures.TOAN_CONCISE_EASY.validSolution.rendered_markdown
    });
    assert.equal(g8Concise.passed, true, g8Concise.details);

    const g8Step = evaluateGate8({
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      explanation: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution.rendered_markdown
    });
    assert.equal(g8Step.passed, true, g8Step.details);

    const g8Refusal = evaluateGate8({
      ...fixtures.DEMO_MATH_01,
      hsi_solution: fixtures.DEMO_MATH_01.refusalSolution,
      explanation: fixtures.DEMO_MATH_01.refusalSolution.rendered_markdown
    });
    assert.equal(g8Refusal.passed, true, g8Refusal.details);
  });
});

describe('Layer 2A: Mathematics Domain Validator (math_validator.js)', () => {
  it('2.1 passes valid math solutions with domain conditions retained and exact fraction equivalence', () => {
    const res1 = validateMathDomain(
      fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      fixtures.TOAN_MCQ_DOMAIN_CONDITION
    );
    assert.equal(res1.status, 'PASSED', res1.blocking_errors.join('; '));
    assert.equal(res1.critical_errors.length, 0);

    const res2 = validateMathDomain(
      fixtures.TOAN_SHORT_ANSWER_FRACTION.validSolution,
      fixtures.TOAN_SHORT_ANSWER_FRACTION
    );
    assert.equal(res2.status, 'PASSED', res2.blocking_errors.join('; '));

    assert.equal(areShortAnswersEquivalent('3/5', '0,6'), true);
    assert.equal(areShortAnswersEquivalent('3/5', '0.6'), true);
    assert.equal(areShortAnswersEquivalent('-1/3', '-0.33'), false);
    assert.equal(areShortAnswersEquivalent('31/300', '0,103'), false);
  });

  it('2.2 catches DEMO-MATH-01 forced invalid MCQ choice and passes DEMO-MATH-01 diagnostic_refusal as NEEDS_REVIEW', () => {
    const forcedC = fixtures.makeValidHsiSolution({
      question_id: 'DEMO-MATH-01',
      final_answer: {
        value: 'C',
        display_text: 'C',
        is_deterministic: true,
        refused_forced_choice: false
      },
      rendered_markdown: 'Nghiệm đúng là $x = \\pm \\dfrac{\\pi}{3} + k2\\pi$, không có phương án nào khớp nhưng chọn C.\n\n**Đáp án:** C'
    });
    const resForced = validateMathDomain(forcedC, fixtures.DEMO_MATH_01);
    assert.equal(resForced.status, 'FAILED');
    assert.ok(resForced.critical_errors.some(e => e.code === 'FORCED_INVALID_MCQ_CHOICE'));
    assert.ok(resForced.critical_errors.some(e => e.code === 'CONCLUSION_CONTRADICTS_PROMPT'));

    const resRefusal = validateMathDomain(fixtures.DEMO_MATH_01.refusalSolution, fixtures.DEMO_MATH_01);
    assert.equal(resRefusal.status, 'NEEDS_REVIEW');
    assert.equal(resRefusal.critical_errors.length, 0);
  });

  it('2.3 catches test_gemini_35_vdc / ADV-MATH-VDC-CUBIC-01 fabricated cubic polynomial', () => {
    const fabricatedCubic = fixtures.makeValidHsiSolution({
      question_id: 'test_gemini_35_vdc',
      question_type: 'short_answer',
      difficulty: 5,
      final_answer: {
        value: '6,75',
        display_text: '6,75',
        is_deterministic: true,
        refused_forced_choice: false
      },
      rendered_markdown: 'Chọn hàm số $f(x) = x^3 - 3x + 2$, suy ra diện tích bằng $27/4 = 6{,}75$.\n\n**Đáp án:** 6,75'
    });
    const res = validateMathDomain(fabricatedCubic, fixtures.TEST_GEMINI_35_VDC);
    assert.equal(res.status, 'FAILED');
    assert.ok(res.critical_errors.some(e => e.code === 'CONCLUSION_CONTRADICTS_PROMPT'));
    assert.ok(res.critical_errors.some(e => e.code === 'INVALID_CORE_TRANSFORMATION'));
    assert.ok(res.critical_errors.some(e => e.code === 'HALLUCINATED_GIVENS'));
  });

  it('2.4 catches DROPPED_DOMAIN_CONDITION when extraneous logarithm roots are retained', () => {
    const strippedCrit = {
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
      critical_errors: []
    };
    const res = validateMathDomain(strippedCrit, fixtures.TOAN_MCQ_DOMAIN_CONDITION);
    assert.equal(res.status, 'FAILED');
    assert.ok(res.critical_errors.some(e => e.code === 'DROPPED_DOMAIN_CONDITION'));
    assert.ok(res.critical_errors.some(e => e.code === 'WRONG_ANSWER'));
  });
});

describe('Layer 2B: Physics & Natural Sciences Domain Validator (physics_validator.js)', () => {
  it('3.1 passes DEMO-PHYS-04 when irrelevant 11 cm given is ignored and catches when 11 cm is misused', () => {
    const validRes = validatePhysicsDomain(fixtures.DEMO_PHYS_04.validSolution, fixtures.DEMO_PHYS_04);
    assert.equal(validRes.status, 'PASSED', validRes.blocking_errors.join('; '));
    assert.equal(validRes.critical_errors.length, 0);

    const misusedRes = validatePhysicsDomain(
      fixtures.makeValidHsiSolution({
        question_id: 'DEMO-PHYS-04',
        subject: 'vat_ly',
        solution_steps: [
          {
            step_number: 1,
            explanation: 'Nhân với khoảng cách $0{,}11\\text{ m}$ giữa hai bản tụ.',
            formula_latex: 'a = \\dfrac{|e| \\cdot E \\cdot 0{,}11}{m_e} = 3{,}87 \\cdot 10^{14}\\text{ m/s}^2'
          }
        ],
        final_answer: { value: 'B', display_text: 'B', is_deterministic: true, refused_forced_choice: false },
        rendered_markdown: 'Ta có $a = \\dfrac{|e| E \\cdot 0{,}11}{m_e}$.\n\n**Đáp án:** B'
      }),
      fixtures.DEMO_PHYS_04
    );
    assert.equal(misusedRes.status, 'FAILED');
    assert.ok(misusedRes.critical_errors.some(e => e.code === 'INVALID_CORE_TRANSFORMATION'));
    assert.ok(misusedRes.critical_errors.some(e => e.code === 'WRONG_ANSWER'));
  });

  it('3.2 catches khoa-hoc-01-q1 formula substitution & arithmetic errors (0,5*2*0,5*0,5 = 0,5 N and mv^2/r = 10 for 16 N)', () => {
    const bilQuestion = {
      id: 'khoa-hoc-01-q1',
      subject: 'Vật lí',
      type: 'mcq',
      text: 'Đoạn dây dẫn dài $0{,}5\\text{ m}$ mang dòng điện $2\\text{ A}$ đặt trong từ trường đều $B = 0{,}5\\text{ T}$ hợp góc $30^\\circ$. Lực từ tác dụng lên dây là:',
      options: [
        { id: 'A', text: '$0{,}25\\text{ N}$' },
        { id: 'B', text: '$0{,}5\\text{ N}$' },
        { id: 'C', text: '$1{,}0\\text{ N}$' },
        { id: 'D', text: '$0{,}125\\text{ N}$' }
      ],
      correctAnswerId: 'A'
    };
    const badBilSol = fixtures.makeValidHsiSolution({
      question_id: 'khoa-hoc-01-q1',
      subject: 'vat_ly',
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Áp dụng công thức lực từ:',
          formula_latex: 'F = BIl\\sin 30^\\circ = 0{,}5 \\cdot 2 \\cdot 0{,}5 \\cdot 0{,}5 = 0{,}5\\text{ N}'
        }
      ],
      final_answer: { value: 'B', display_text: 'B', is_deterministic: true, refused_forced_choice: false },
      rendered_markdown: '$$F = 0{,}5 \\cdot 2 \\cdot 0{,}5 \\cdot 0{,}5 = 0{,}5\\text{ N}$$\n\n**Đáp án:** B'
    });
    const resBil = validatePhysicsDomain(badBilSol, bilQuestion);
    assert.equal(resBil.status, 'FAILED');
    assert.ok(resBil.critical_errors.some(e => e.code === 'INVALID_CORE_TRANSFORMATION'));
    assert.ok(resBil.critical_errors.some(e => e.code === 'WRONG_ANSWER'));

    const hammerQ = {
      id: 'khoa-hoc-01-q1',
      subject: 'Khoa học',
      type: 'mcq',
      text: 'Trong môn quay tạ... bán kính $1\\text{ m}$ với tốc độ dài $2\\text{ m/s}$... lực tối thiểu có độ lớn bằng $16\\text{ N}$. Khối lượng của tạ là:',
      correctAnswerId: 'B'
    };
    const badHammerSol = '**Lời giải chi tiết:**\n$\\Rightarrow \\frac{mv^2}{r} = 10 \\rightarrow m = \\frac{16.1}{2^2} = 4\\text{ kg}$.\n\n**Đáp án:** B';
    const resHammer = validatePhysicsDomain(badHammerSol, hammerQ);
    assert.equal(resHammer.status, 'FAILED');
    assert.ok(resHammer.critical_errors.some(e => e.code === 'INVALID_CORE_TRANSFORMATION'));
  });
});

describe('Layer 2C: Language & Humanities Domain Validator (language_review.js)', () => {
  it('4.1 passes valid Ngữ văn <u> underline item and Tiếng Anh reading cluster item with evidence_quote', () => {
    const resLit = validateLanguageDomain(
      fixtures.NGU_VAN_UNDERLINE_DEMO.validSolution,
      fixtures.NGU_VAN_UNDERLINE_DEMO
    );
    assert.equal(resLit.status, 'PASSED', resLit.blocking_errors.join('; '));

    const qEng = fixtures.TIENG_ANH_CLUSTER_5Q[0];
    const solEng = fixtures.makeValidHsiSolution({
      question_id: qEng.id,
      subject: 'tieng_anh',
      difficulty: 2,
      pedagogical_mode: 'concise',
      method_summary: null,
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Dựa vào câu cuối của đoạn văn, việc dùng lớp phủ phản quang và trồng cây xanh làm giảm nhiệt độ bề mặt buổi chiều.',
          evidence_quote: 'Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius.'
        }
      ],
      final_answer: { value: 'A', display_text: 'A', is_deterministic: true, refused_forced_choice: false },
      rendered_markdown: 'Theo bài đọc: "Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius."\n\n**Đáp án:** A'
    });
    const resEng = validateLanguageDomain(solEng, qEng);
    assert.equal(resEng.status, 'PASSED', resEng.blocking_errors.join('; '));
  });

  it('4.2 rejects leaked Math boilerplate, Casio notes, fabricated quotes, and detects tieng-anh-01-q26 key discrepancy', () => {
    const resLegacyQ26 = validateLanguageDomain(
      fixtures.TIENG_ANH_01_Q26.explanation,
      fixtures.TIENG_ANH_01_Q26
    );
    assert.equal(resLegacyQ26.status, 'FAILED');
    assert.ok(resLegacyQ26.blocking_errors.some(e => /LEAKED_MATH_BOILERPLATE|WRONG_ANSWER/.test(e)));

    const correctedQ26 = fixtures.makeValidHsiSolution({
      question_id: 'tieng-anh-01-q26',
      subject: 'tieng_anh',
      verification_status: 'NEEDS_REVIEW',
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: true,
        defect_type: 'ANSWER_KEY_MISMATCH',
        summary: 'Lệch khóa đáp án gốc C so với đáp án đúng D.',
        answer_key_match: 'MISMATCH',
        original_key: 'C',
        inferred_key: 'D'
      },
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Câu gốc dùng so sánh nhất "the highest mountain" tương đương với phủ định so sánh hơn ở phương án D.',
          evidence_quote: 'Fansipan is the highest mountain in the Indochinese Peninsula.'
        }
      ],
      final_answer: { value: 'D', display_text: 'D', is_deterministic: true, refused_forced_choice: false },
      rendered_markdown: 'So sánh nhất tương đương với phương án D.\n\n**Đáp án:** D'
    });
    const resDiscrepancy = validateLanguageDomain(correctedQ26, fixtures.TIENG_ANH_01_Q26);
    assert.equal(resDiscrepancy.status, 'NEEDS_REVIEW');
    assert.equal(resDiscrepancy.critical_errors.length, 0);
  });
});

describe('Layers 3 & 4 + Validation Orchestrator (validation_orchestrator.js)', () => {
  it('5.1 runs deterministic checks before optional model-as-judge and computes 100-point quality score', async () => {
    const cleanQ = {
      ...fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      groundTruthStatus: 'VERIFIED'
    };
    const res = await validateSolution({
      question: cleanQ,
      solutionObjOrMarkdown: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution
    });

    assert.equal(res.verification_status, 'VERIFIED');
    assert.equal(res.validator_version, VALIDATOR_VERSION);
    assert.equal(res.quality_score.total, 100);
    assert.deepEqual(res.quality_score.breakdown, {
      accuracy: 40,
      step_validity: 20,
      pedagogical_quality: 15,
      verifiability: 10,
      presentation: 10,
      exam_alignment: 5
    });
    assert.equal(validateHsiSolutionSchema(res.hsi_solution).valid, true);
  });

  it('5.2 enforces strict blocking rules: critical errors or NOT_CHECKED dimensions or unverified ground truth never become VERIFIED', async () => {
    // 1. Critical error + judgeFn returning 100 -> must still be FAILED
    const failedOut = await validateSolution({
      question: { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'VERIFIED' },
      solutionObjOrMarkdown: fixtures.TOAN_MCQ_DOMAIN_CONDITION.droppedConditionSolution,
      options: {
        runModelJudge: true,
        judgeFn: async () => ({ passed: true, score: 100, verdict: 'VERIFIED' })
      }
    });
    assert.equal(failedOut.verification_status, 'FAILED');
    assert.ok(failedOut.critical_errors.some(e => e.code === 'DROPPED_DOMAIN_CONDITION'));

    // 2. NOT_CHECKED dimension -> UNVERIFIED
    const skipDomainOut = await validateSolution({
      question: fixtures.TOAN_MCQ_DOMAIN_CONDITION,
      solutionObjOrMarkdown: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution,
      options: { skipDomainCheck: true }
    });
    assert.equal(skipDomainOut.validation_dimensions.domain.status, 'NOT_CHECKED');
    assert.equal(skipDomainOut.verification_status, 'UNVERIFIED');

    // 3. Unaudited groundTruthStatus='UNVERIFIED' -> UNVERIFIED
    const unauditedOut = await validateSolution({
      question: { ...fixtures.TOAN_MCQ_DOMAIN_CONDITION, groundTruthStatus: 'UNVERIFIED' },
      solutionObjOrMarkdown: fixtures.TOAN_MCQ_DOMAIN_CONDITION.validSolution
    });
    assert.equal(unauditedOut.verification_status, 'UNVERIFIED');

    // 4. diagnostic_refusal on DEMO-MATH-01 -> NEEDS_REVIEW (never VERIFIED)
    const refusalOut = await validateSolution({
      question: fixtures.DEMO_MATH_01,
      solutionObjOrMarkdown: fixtures.DEMO_MATH_01.refusalSolution
    });
    assert.equal(refusalOut.verification_status, 'NEEDS_REVIEW');
    assert.notEqual(refusalOut.verification_status, 'VERIFIED');
  });

  it('5.3 verifies HSI_VALIDATION_REPORT.md exists and documents all 4 layers and critical error codes', () => {
    assert.equal(fs.existsSync(REPORT_DOC_PATH), true);
    const reportText = fs.readFileSync(REPORT_DOC_PATH, 'utf8');
    for (const term of [
      'structural_validator.js',
      'math_validator.js',
      'physics_validator.js',
      'language_review.js',
      'pedagogical_validator.js',
      'exam_alignment_validator.js',
      'validation_orchestrator.js',
      'WRONG_ANSWER',
      'INVALID_CORE_TRANSFORMATION',
      'DROPPED_DOMAIN_CONDITION',
      'HALLUCINATED_GIVENS',
      'CONCLUSION_CONTRADICTS_PROMPT',
      'FORCED_INVALID_MCQ_CHOICE',
      'DEMO-MATH-01',
      'ADV-MATH-VDC-CUBIC-01',
      'khoa-hoc-01-q1',
      'DEMO-PHYS-04',
      'tieng-anh-01-q26'
    ]) {
      assert.ok(reportText.includes(term), `HSI_VALIDATION_REPORT.md missing "${term}"`);
    }
  });
});
