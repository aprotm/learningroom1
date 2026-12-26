'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  SCHEMA_VERSION,
  SUBJECT_ENUM,
  QUESTION_TYPE_ENUM,
  PEDAGOGICAL_MODE_ENUM,
  VERIFICATION_STATUS_ENUM,
  DIMENSION_STATUS_ENUM,
  CRITICAL_ERROR_CODES,
  normalizeOptionLetter,
  normalizeSubjectCode,
  normalizeQuestionType,
  createDefaultValidationDimensions,
  validateHsiSolutionSchema,
  hsiSolutionToMarkdown,
  hsiSolutionToDailyQuizFields,
  markdownToHsiSolution,
  adaptQuestionWithHsiSolution
} = require('../scripts/hsi/schema_adapter');

const { scanQuestion } = require('../scripts/scanner_exam_linter');
const { evaluateGate8 } = require('../scripts/engine/hsa_qa_tester_engine');

const REPO_ROOT = path.resolve(__dirname, '..');
const SCHEMA_PATH = path.join(REPO_ROOT, 'schemas', 'hsi_solution.schema.json');
const GOLDEN_60_PATH = path.join(REPO_ROOT, 'tests', 'fixtures', 'golden_60_benchmark.json');

function makeValidSolution(overrides = {}) {
  const base = {
    schema_version: SCHEMA_VERSION,
    question_id: 'TEST-Q1',
    subject: 'toan',
    question_type: 'mcq',
    difficulty: 2,
    pedagogical_mode: 'concise',
    verification_status: 'VERIFIED',
    diagnosis: {
      is_solvable: true,
      prompt_defect_detected: false,
      defect_type: null,
      summary: 'Đề bài hợp lệ, đầy đủ dữ kiện.',
      answer_key_match: 'MATCH',
      original_key: 'A',
      inferred_key: 'A'
    },
    method_summary: null,
    solution_steps: [
      {
        step_number: 1,
        title: null,
        explanation: 'Ta có giá trị biểu thức $f(1) = 2$ nên chọn ngay phương án đúng.',
        formula_latex: 'f(1) = \\dfrac{4}{2} = 2',
        evidence_quote: null
      }
    ],
    final_answer: {
      value: 'A',
      display_text: 'A',
      is_deterministic: true,
      refused_forced_choice: false
    },
    validation_dimensions: createDefaultValidationDimensions('PASSED'),
    critical_errors: [],
    provenance: {
      model_used: 'gemini-3.5-flash',
      prompt_version: '1.0.0',
      validator_version: '1.0.0',
      latency_ms: 420
    },
    rendered_markdown: 'Ta có giá trị biểu thức $f(1) = 2$ nên chọn ngay phương án đúng.\n\n$$f(1) = \\dfrac{4}{2} = 2$$\n\n**Đáp án:** A'
  };
  return { ...base, ...overrides };
}

function deepFreeze(obj) {
  if (obj && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const val of Object.values(obj)) {
      deepFreeze(val);
    }
  }
  return obj;
}

describe('Group 1: Schema Validation (validateHsiSolutionSchema & Draft-07 JSON Schema)', () => {
  it('1.1 accepts valid payloads across all 9 subjects, 3 modes, mcq/short_answer, and difficulty 1..5', () => {
    const schemaJson = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
    assert.equal(schemaJson.$schema, 'http://json-schema.org/draft-07/schema#');
    assert.equal(SCHEMA_VERSION, '1.0.0');

    SUBJECT_ENUM.forEach((subj, idx) => {
      const isShort = idx % 2 === 1;
      const mode = idx % 3 === 0 ? 'concise' : (idx % 3 === 1 ? 'step_by_step' : 'diagnostic_refusal');
      const diff = (idx % 5) + 1;

      const payload = mode === 'diagnostic_refusal'
        ? makeValidSolution({
            question_id: `Q-${subj}`,
            subject: subj,
            question_type: isShort ? 'short_answer' : 'mcq',
            difficulty: diff,
            pedagogical_mode: 'diagnostic_refusal',
            verification_status: 'FAILED',
            diagnosis: {
              is_solvable: false,
              prompt_defect_detected: true,
              defect_type: 'MISSING_GIVENS',
              summary: 'Thiếu dữ kiện bắt buộc.',
              answer_key_match: 'NO_VALID_OPTION',
              original_key: null,
              inferred_key: null
            },
            final_answer: {
              value: null,
              display_text: 'Từ chối chọn đáp án do thiếu dữ kiện.',
              is_deterministic: false,
              refused_forced_choice: true
            },
            validation_dimensions: {
              ...createDefaultValidationDimensions('PASSED'),
              domain: { status: 'FAILED', blocking_errors: ['MISSING_GIVENS'], warnings: [], checks_run: ['domain_check'] }
            },
            rendered_markdown: '**Chẩn đoán đề bài:** Thiếu dữ kiện bắt buộc.\n\n**Chẩn đoán:** Từ chối chọn đáp án do thiếu dữ kiện.'
          })
        : makeValidSolution({
            question_id: `Q-${subj}`,
            subject: subj,
            question_type: isShort ? 'short_answer' : 'mcq',
            difficulty: diff,
            pedagogical_mode: mode,
            method_summary: mode === 'step_by_step' ? 'Nhận diện dạng toán trọng tâm.' : null,
            final_answer: {
              value: isShort ? '2,4' : 'B',
              display_text: isShort ? '2,4' : 'B',
              is_deterministic: true,
              refused_forced_choice: false
            },
            diagnosis: {
              is_solvable: true,
              prompt_defect_detected: false,
              defect_type: null,
              summary: 'Đề hợp lệ.',
              answer_key_match: 'MATCH',
              original_key: isShort ? '2,4' : 'B',
              inferred_key: isShort ? '2,4' : 'B'
            }
          });

      const res = validateHsiSolutionSchema(payload);
      assert.equal(res.valid, true, `Subject ${subj} failed: ${res.errors.join('; ')}`);
      assert.equal(res.errors.length, 0);
    });

    // Optional Ajv Draft-07 parity check if platform ajv is present
    const ajvPath = 'E:/hsa-practice-platform/node_modules/ajv';
    if (fs.existsSync(ajvPath)) {
      const Ajv = require(ajvPath);
      const ajv = new Ajv({ allErrors: true });
      const validate = ajv.compile(schemaJson);
      assert.equal(validate(makeValidSolution()), true);
    }
  });

  it('1.2 rejects invalid enums, out-of-range difficulty, missing diagnosis, and non-sequential steps', () => {
    const badSubj = makeValidSolution({ subject: 'am_nhac' });
    assert.equal(validateHsiSolutionSchema(badSubj).valid, false);

    const badType = makeValidSolution({ question_type: 'essay' });
    assert.equal(validateHsiSolutionSchema(badType).valid, false);

    assert.equal(validateHsiSolutionSchema(makeValidSolution({ difficulty: 0 })).valid, false);
    assert.equal(validateHsiSolutionSchema(makeValidSolution({ difficulty: 6 })).valid, false);
    assert.equal(validateHsiSolutionSchema(makeValidSolution({ pedagogical_mode: '4_blocks' })).valid, false);
    assert.equal(validateHsiSolutionSchema(makeValidSolution({ verification_status: 'CERTIFIED' })).valid, false);

    const noDiag = makeValidSolution();
    delete noDiag.diagnosis;
    assert.equal(validateHsiSolutionSchema(noDiag).valid, false);

    const nonSeq = makeValidSolution({
      solution_steps: [
        { step_number: 1, explanation: 'Bước đầu tiên hợp lệ.' },
        { step_number: 3, explanation: 'Nhảy số bước sai thứ tự.' }
      ]
    });
    const seqRes = validateHsiSolutionSchema(nonSeq);
    assert.equal(seqRes.valid, false);
    assert.ok(seqRes.errors.some(e => e.includes('sequential')));
  });

  it('1.3 rejects VERIFIED whenever any validation_dimension is NOT_CHECKED', () => {
    for (const dim of ['structural', 'domain', 'pedagogical', 'exam_alignment']) {
      const dims = createDefaultValidationDimensions('PASSED');
      dims[dim].status = 'NOT_CHECKED';
      const payload = makeValidSolution({
        verification_status: 'VERIFIED',
        validation_dimensions: dims
      });
      const res = validateHsiSolutionSchema(payload);
      assert.equal(res.valid, false, `Expected VERIFIED + ${dim}=NOT_CHECKED to fail`);
      assert.ok(res.errors.some(e => e.includes('NOT_CHECKED')));
    }
  });

  it('1.4 rejects VERIFIED or UNVERIFIED when critical_errors exist or any dimension is FAILED', () => {
    for (const code of CRITICAL_ERROR_CODES) {
      for (const badStatus of ['VERIFIED', 'UNVERIFIED']) {
        const payload = makeValidSolution({
          verification_status: badStatus,
          critical_errors: [{ code, dimension: 'domain', message: `Lỗi ${code}` }]
        });
        const res = validateHsiSolutionSchema(payload);
        assert.equal(res.valid, false, `Expected ${code} + ${badStatus} to fail`);
      }

      const okFailed = makeValidSolution({
        verification_status: 'FAILED',
        critical_errors: [{ code, dimension: 'domain', message: `Lỗi ${code}` }]
      });
      assert.equal(validateHsiSolutionSchema(okFailed).valid, true);
    }

    const dims = createDefaultValidationDimensions('PASSED');
    dims.structural.status = 'FAILED';
    assert.equal(validateHsiSolutionSchema(makeValidSolution({
      verification_status: 'VERIFIED',
      validation_dimensions: dims
    })).valid, false);
    assert.equal(validateHsiSolutionSchema(makeValidSolution({
      verification_status: 'UNVERIFIED',
      validation_dimensions: dims
    })).valid, false);
  });

  it('1.5 validates refusal payloads (DEMO-MATH-01, test_gemini_35_vdc) and rejects forced answers or VERIFIED refusal', () => {
    const demoMathRefusal = makeValidSolution({
      question_id: 'DEMO-MATH-01',
      subject: 'toan',
      question_type: 'mcq',
      difficulty: 3,
      pedagogical_mode: 'diagnostic_refusal',
      verification_status: 'FAILED',
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: true,
        defect_type: 'NO_VALID_MCQ_OPTION',
        summary: 'Không có phương án nào khớp tập nghiệm x = ±π/3 + k2π.',
        answer_key_match: 'NO_VALID_OPTION',
        original_key: null,
        inferred_key: null
      },
      final_answer: {
        value: null,
        display_text: 'Không có phương án đúng trong A–D (từ chối chọn gượng).',
        is_deterministic: false,
        refused_forced_choice: true
      },
      validation_dimensions: {
        ...createDefaultValidationDimensions('PASSED'),
        domain: { status: 'FAILED', blocking_errors: ['NO_VALID_MCQ_OPTION'], warnings: [], checks_run: ['mcq_check'] }
      },
      rendered_markdown: '**Chẩn đoán đề bài:** Không có phương án đúng.\n\n**Chẩn đoán:** Từ chối chọn gượng A–D.'
    });
    assert.equal(validateHsiSolutionSchema(demoMathRefusal).valid, true);

    const invalidRefusalVerified = { ...demoMathRefusal, verification_status: 'VERIFIED', validation_dimensions: createDefaultValidationDimensions('PASSED') };
    assert.equal(validateHsiSolutionSchema(invalidRefusalVerified).valid, false);

    const invalidRefusalForcedKey = {
      ...demoMathRefusal,
      final_answer: { value: 'C', display_text: 'C', is_deterministic: true, refused_forced_choice: true }
    };
    assert.equal(validateHsiSolutionSchema(invalidRefusalForcedKey).valid, false);
  });

  it('1.6 rejects secret tokens / API key patterns inside provenance', () => {
    const withGoogleKey = makeValidSolution({
      provenance: { model_used: 'gemini-3.5-flash', debug_header: 'AIzaSyD-ExampleFakeKey1234567890' }
    });
    const res1 = validateHsiSolutionSchema(withGoogleKey);
    assert.equal(res1.valid, false);
    assert.ok(res1.errors.some(e => e.includes('provenance')));

    const withOpenAiKey = makeValidSolution({
      provenance: { apiKey: 'sk-proj-1234567890abcdef' }
    });
    const res2 = validateHsiSolutionSchema(withOpenAiKey);
    assert.equal(res2.valid, false);
  });
});

describe('Group 2: hsiSolutionToMarkdown & Consumer Compatibility', () => {
  it('2.1 serializes concise mode without numbered 4-block headers or Bước N boilerplate', () => {
    const conciseSol = makeValidSolution({
      question_id: 'dl-q4',
      subject: 'toan',
      question_type: 'short_answer',
      difficulty: 1,
      pedagogical_mode: 'concise',
      method_summary: null,
      solution_steps: [
        {
          step_number: 1,
          title: null,
          explanation: 'Áp dụng công thức số hạng tổng quát cấp số nhân với $u_1 = 3$, $q = 2$:',
          formula_latex: 'u_6 = u_1 \\cdot q^5 = 3 \\cdot 2^5 = 96',
          evidence_quote: null
        }
      ],
      final_answer: { value: '96', display_text: '96', is_deterministic: true, refused_forced_choice: false }
    });

    const md = hsiSolutionToMarkdown(conciseSol);
    assert.doesNotMatch(md, /\*\*[1-4]\.\s/);
    assert.doesNotMatch(md, /Bước 1:/);
    assert.match(md, /\$\$u_6 = u_1 \\cdot q\^5 = 3 \\cdot 2\^5 = 96\$\$/);
    assert.match(md, /\*\*Đáp án:\*\* 96$/);

    const g8 = evaluateGate8({ type: 'short_answer', subject: 'Toán học', explanation: md });
    assert.equal(g8.passed, true, g8.details);
  });

  it('2.2 serializes step_by_step mode with separated $$...$$ and optional learning_notes only when populated', () => {
    const physSol = makeValidSolution({
      question_id: 'DEMO-PHYS-04',
      subject: 'vat_ly',
      question_type: 'mcq',
      difficulty: 3,
      pedagogical_mode: 'step_by_step',
      method_summary: 'Áp dụng lực điện trường đều $F = |q|E$ kết hợp định luật II Newton $F = m_e a$.',
      solution_steps: [
        {
          step_number: 1,
          title: 'Tính lực điện',
          explanation: 'Độ lớn lực điện tác dụng lên electron là:',
          formula_latex: 'F = |e|E = 1,6 \\cdot 10^{-19} \\cdot 2 \\cdot 10^4 = 3,2 \\cdot 10^{-15}\\text{ (N)}',
          evidence_quote: null
        },
        {
          step_number: 2,
          title: 'Tính gia tốc',
          explanation: 'Gia tốc chuyển động của electron được xác định bởi:',
          formula_latex: 'a = \\frac{F}{m_e} \\approx 3,52 \\cdot 10^{15}\\text{ (m/s}^2\\text{)}',
          evidence_quote: null
        }
      ],
      learning_notes: {
        trap_warnings: ['Khoảng cách $d = 11\\text{ cm}$ là dữ kiện nhiễu khi chỉ tính gia tốc.']
      },
      final_answer: { value: 'A', display_text: 'A', is_deterministic: true, refused_forced_choice: false }
    });

    const md = hsiSolutionToMarkdown(physSol);
    assert.match(md, /\*\*Phương pháp:\*\*/);
    assert.match(md, /\*\*Lời giải chi tiết:\*\*/);
    assert.doesNotMatch(md, /\*\*[1-4]\.\s/);
    assert.match(md, /\\dfrac\{F\}\{m_e\}/);
    assert.match(md, /1\{,\}6/);
    assert.match(md, /Lưu ý bẫy: Khoảng cách \$d = 11\\text\{ cm\}\$/);
    assert.doesNotMatch(md, /Ghi chú nhanh:/);
    assert.doesNotMatch(md, /Casio:/);
    assert.match(md, /\*\*Đáp án:\*\* A$/);

    const g8 = evaluateGate8({ type: 'mcq', subject: 'Vật lí', options: [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }], explanation: md });
    assert.equal(g8.passed, true, g8.details);
  });

  it('2.3 serializes diagnostic_refusal without emitting **Đáp án:** [A-D]', () => {
    const refusalSol = makeValidSolution({
      question_id: 'DEMO-MATH-01',
      pedagogical_mode: 'diagnostic_refusal',
      verification_status: 'FAILED',
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: true,
        defect_type: 'NO_VALID_MCQ_OPTION',
        summary: 'Không có phương án nào khớp tập nghiệm x = ±π/3 + k2π.',
        answer_key_match: 'NO_VALID_OPTION',
        original_key: null,
        inferred_key: null
      },
      final_answer: {
        value: null,
        display_text: 'Không có phương án đúng trong A–D (từ chối chọn gượng).',
        is_deterministic: false,
        refused_forced_choice: true
      },
      validation_dimensions: {
        ...createDefaultValidationDimensions('PASSED'),
        domain: { status: 'FAILED', blocking_errors: ['NO_VALID_MCQ_OPTION'], warnings: [], checks_run: ['mcq_check'] }
      }
    });

    const md = hsiSolutionToMarkdown(refusalSol);
    assert.doesNotMatch(md, /\*\*Đáp án:\*\*\s*[A-D]/i);
    assert.match(md, /\*\*Chẩn đoán đề bài:\*\*/);
    assert.match(md, /\*\*Chẩn đoán:\*\* Không có phương án đúng/);
  });

  it('2.4 preserves [FIGURE_*] and [FIG_1] tokens outside $...$ and leaves intervals like [-1; 1] intact', () => {
    const figSol = makeValidSolution({
      pedagogical_mode: 'concise',
      solution_steps: [
        {
          step_number: 1,
          explanation: 'Quan sát [FIGURE_ROOTS] và [FIG_1], trên đoạn [-1; 1] đồ thị cắt trục hoành tại hai điểm phân biệt.',
          formula_latex: 'x \\in [-1; 1] \\implies f(x) = 0'
        }
      ]
    });

    const md = hsiSolutionToMarkdown(figSol);
    assert.ok(md.includes('[FIGURE_ROOTS]'));
    assert.ok(md.includes('[FIG_1]'));
    assert.ok(md.includes('[-1; 1]'));
    // Ensure [FIGURE_ROOTS] and [FIG_1] stay outside $...$ so SolutionRenderer splits them cleanly
    const segments = md.split(/(\[[A-Z0-9_]+\])/g);
    assert.ok(segments.includes('[FIGURE_ROOTS]'));
    assert.ok(segments.includes('[FIG_1]'));
  });

  it('2.5 passes scanner_exam_linter Gates 1-4 (KaTeX, balanced $, aligned \\\\, no ight))', () => {
    const sol = makeValidSolution({
      pedagogical_mode: 'step_by_step',
      method_summary: 'Biến đổi hệ phương trình và vectơ \\vec{AB}.',
      solution_steps: [
        {
          step_number: 1,
          title: 'Biến đổi hệ',
          explanation: 'Ta xét biểu thức vectơ \\vec{AB} cùng giá tiền $5\\$ và hệ phương trình:',
          formula_latex: 'x + y = 3 \\\\ x - y = 1'
        }
      ],
      final_answer: { value: 'B', display_text: 'B', is_deterministic: true, refused_forced_choice: false }
    });

    const md = hsiSolutionToMarkdown(sol);
    assert.match(md, /\\overrightarrow\{AB\}/);
    assert.match(md, /\\begin\{aligned\}/);
    // Note: scanner_exam_linter Gate 1 does not handle escaped \$ yet (M3 scope), so test pure math sample with scanQuestion
    const mathCleanMd = hsiSolutionToMarkdown(makeValidSolution({
      pedagogical_mode: 'step_by_step',
      method_summary: 'Biến đổi hệ phương trình và vectơ \\vec{AB}.',
      solution_steps: [
        {
          step_number: 1,
          title: 'Biến đổi hệ',
          explanation: 'Ta xét biểu thức vectơ \\vec{AB} và hệ phương trình:',
          formula_latex: 'x + y = 3 \\\\ x - y = 1'
        }
      ],
      final_answer: { value: 'B', display_text: 'B', is_deterministic: true, refused_forced_choice: false }
    }));

    const scanRes = scanQuestion({
      id: 'SCAN-1',
      type: 'mcq',
      text: 'Giải hệ phương trình.',
      options: [{ id: 'A', text: '1' }, { id: 'B', text: '2' }, { id: 'C', text: '3' }, { id: 'D', text: '4' }],
      correctAnswerId: 'B',
      explanation: mathCleanMd
    }, 0);
    assert.deepEqual(scanRes.errors, []);
  });

  it('2.6 matches dailyQuizService.ts extraction regexes and exports hsiSolutionToDailyQuizFields', () => {
    const stepSol = makeValidSolution({
      pedagogical_mode: 'step_by_step',
      method_summary: 'Đặt ẩn phụ $t = x^2 \\ge 0$ để đưa về phương trình bậc hai.',
      solution_steps: [
        {
          step_number: 1,
          title: 'Đặt điều kiện và giải $t$',
          explanation: 'Với $t \\ge 0$, phương trình $t^2 - 3t + 2 = 0$ cho $t = 1$ hoặc $t = 2$.',
          formula_latex: 'x^2 = 1 \\lor x^2 = 2'
        }
      ],
      learning_notes: { trap_warnings: ['Không quên điều kiện $t \\ge 0$.'] },
      final_answer: { value: 'B', display_text: 'B', is_deterministic: true, refused_forced_choice: false }
    });

    const mdStep = hsiSolutionToMarkdown(stepSol);
    const methodMatch = mdStep.match(/\*\*Phương pháp:\*\*([\s\S]*?)(?=\*\*Lời giải chi tiết:\*\*|\*\*Kết luận:\*\*|$)/);
    const detailMatch = mdStep.match(/\*\*Lời giải chi tiết:\*\*([\s\S]*?)(?=\*\*Kết luận:\*\*|$)/);
    assert.ok(methodMatch && methodMatch[1].trim().length > 0);
    assert.ok(detailMatch && detailMatch[1].trim().length > 0);

    const conciseMd = hsiSolutionToMarkdown({ ...stepSol, pedagogical_mode: 'concise', method_summary: null });
    const fallbackLines = conciseMd.split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(fallbackLines.length > 1);

    const fields = hsiSolutionToDailyQuizFields(stepSol);
    assert.ok(fields.methodHint.includes('Đặt ẩn phụ'));
    assert.equal(fields.steps.length, 1);
    assert.ok(fields.trapWarning.includes('t \\ge 0'));
  });
});

describe('Group 3: markdownToHsiSolution (Legacy Fixtures & Honest Status)', () => {
  it('3.1 converts golden_60_benchmark.json categories staying UNVERIFIED and detects tieng-anh-01-q26 mismatch', () => {
    const golden = JSON.parse(fs.readFileSync(GOLDEN_60_PATH, 'utf8'));
    const pick = (id) => golden.find(x => x.id === id);

    const bempk = pick('BEMPK0472');
    const dlQ4 = pick('dl-q4');
    const dtQ1 = pick('dinh-tinh-01-q1');
    const dtQ11 = pick('dinh-tinh-01-q11');
    const taQ1 = pick('tieng-anh-01-q1');
    const taQ26 = pick('tieng-anh-01-q26');

    for (const q of [bempk, dlQ4, dtQ1, dtQ11, taQ1, taQ26]) {
      assert.ok(q, 'Expected golden fixture present');
      const snap = JSON.stringify(q);
      const sol = markdownToHsiSolution(q, q.explanation || q.solution);
      assert.equal(JSON.stringify(q), snap, `markdownToHsiSolution mutated ${q.id}`);

      const val = validateHsiSolutionSchema(sol);
      assert.equal(val.valid, true, `${q.id} migration invalid: ${val.errors.join('; ')}`);
      assert.equal(sol.verification_status, 'UNVERIFIED');
      for (const dim of Object.values(sol.validation_dimensions)) {
        assert.equal(dim.status, 'NOT_CHECKED');
      }
      assert.doesNotMatch(sol.rendered_markdown, /\*\* \*\*/);
    }

    assert.equal(normalizeSubjectCode(dlQ4), 'toan');
    assert.equal(normalizeQuestionType(dlQ4), 'short_answer');
    assert.equal(markdownToHsiSolution(dlQ4).final_answer.value, '96');

    // Preserve <u>...</u> in dinh-tinh-01-q11 if present in markdown
    const withUnderline = markdownToHsiSolution(dtQ11, 'Từ <u>hồi kí</u> dùng sai ngữ cảnh. ** ** ** **\n\n**Đáp án:** D');
    assert.ok(withUnderline.rendered_markdown.includes('<u>hồi kí</u>'));
    assert.doesNotMatch(withUnderline.rendered_markdown, /\*\* \*\*/);

    // Math boilerplate stripped in English/Qualitative
    const ta1Sol = markdownToHsiSolution(taQ1);
    assert.equal(ta1Sol.subject, 'tieng_anh');
    assert.doesNotMatch(ta1Sol.rendered_markdown, /áp dụng định lí và công thức liên quan/i);

    // tieng-anh-01-q26 key mismatch detection
    const ta26Sol = markdownToHsiSolution(
      taQ26,
      'So sánh nhất tương đương so sánh hơn phủ định. Loại C.\n\n**Đáp án:** D'
    );
    assert.equal(ta26Sol.diagnosis.answer_key_match, 'MISMATCH');
    assert.equal(ta26Sol.diagnosis.original_key, 'C');
    assert.equal(ta26Sol.diagnosis.inferred_key, 'D');
    assert.equal(ta26Sol.verification_status, 'UNVERIFIED');
  });

  it('3.2 safely handles legacy khoa-hoc-01 & question_bank defects without crashing or auto-verifying', () => {
    const legacyDefects = [
      {
        id: 'khoa-hoc-01-q1',
        type: 'multiple-choice',
        subject: 'Khoa học',
        correctAnswerId: 'opt-1-b',
        explanation: '**Phương pháp:**\n- Phân tích dữ kiện đề bài, áp dụng định lí và công thức liên quan.\n\n**Lời giải chi tiết:**\n$\\Rightarrow \\frac{mv^2}{r} = 10 \\rightarrow m = 4\\text{ kg}$\n\n**Đáp án:** B'
      },
      {
        id: 'khoa-hoc-01-q5',
        type: 'multiple-choice',
        subject: 'Khoa học',
        correctAnswerId: 'opt-5-d',
        explanation: '**Lời giải chi tiết:**\nA = qEd = -1,6.10^{-18} J.\nĐáp số cần điền là -1,6.10^{-18} J..'
      },
      {
        id: 'sci_91962',
        type: 'fill-in-the-blank',
        subject: 'Vật lí',
        correctAnswerId: '375',
        explanation: '**Lời giải chi tiết:**\n**Đáp án:** 375\n$T_2 = 375\\text{ K}$\nĐáp số cần điền là 375.'
      },
      {
        id: 'sci_300557',
        type: 'multiple-choice',
        subject: 'Lịch sử',
        correctAnswerId: '1-a; 2-d; 3-c; 4-b.',
        explanation: 'Đối chiếu các mốc giai đoạn lịch sử.\n\n**Đáp án:** A'
      },
      {
        id: 'sci_42',
        type: 'multiple-choice',
        subject: 'Hóa học',
        text: 'Nguyên nhân chủ yếu nào sau đây làm cho Đông Nam Bộ có giá trị sản xuất công nghiệp lớn nhất nước ta?',
        correctAnswerId: 'opt-42-a',
        explanation: 'Đông Nam Bộ có cơ sở hạ tầng phát triển và thu hút vốn đầu tư lớn.\n\n**Đáp án:** A'
      },
      {
        id: 'sci_246093',
        type: 'fill-in-the-blank',
        subject: 'Hóa học',
        correctAnswerId: '3',
        explanation: '3 phút.'
      }
    ];

    for (const q of legacyDefects) {
      const sol = markdownToHsiSolution(q);
      const val = validateHsiSolutionSchema(sol);
      assert.equal(val.valid, true, `${q.id} failed schema: ${val.errors.join('; ')}`);
      assert.equal(sol.verification_status, 'UNVERIFIED');
      for (const dim of Object.values(sol.validation_dimensions)) {
        assert.equal(dim.status, 'NOT_CHECKED');
      }
    }

    assert.equal(markdownToHsiSolution(legacyDefects[0]).subject, 'khoa_hoc');
    assert.equal(markdownToHsiSolution(legacyDefects[2]).subject, 'vat_ly');
    assert.equal(markdownToHsiSolution(legacyDefects[2]).final_answer.value, '375');
    assert.equal(markdownToHsiSolution(legacyDefects[3]).diagnosis.original_key, null);
  });

  it('3.3 preserves answer, refusal state, steps, and [FIGURE_*] tokens across markdown round-trip', () => {
    const conciseSol = makeValidSolution({
      pedagogical_mode: 'concise',
      solution_steps: [
        { step_number: 1, explanation: 'Theo [FIG_1], ta có phương trình:', formula_latex: 'x^2 = 4' }
      ],
      final_answer: { value: 'A', display_text: 'A', is_deterministic: true, refused_forced_choice: false }
    });
    const md1 = hsiSolutionToMarkdown(conciseSol);
    const rt1 = markdownToHsiSolution({ id: 'RT1', type: 'mcq', correctAnswerId: 'A' }, md1);
    assert.equal(rt1.final_answer.value, 'A');
    assert.equal(rt1.final_answer.refused_forced_choice, false);
    assert.ok(rt1.solution_steps.length >= 1);
    assert.ok(rt1.rendered_markdown.includes('[FIG_1]'));
    assert.equal(rt1.verification_status, 'UNVERIFIED');

    const refusalSol = makeValidSolution({
      pedagogical_mode: 'diagnostic_refusal',
      verification_status: 'FAILED',
      diagnosis: {
        is_solvable: false,
        prompt_defect_detected: true,
        defect_type: 'CONTRADICTORY_PREMISES',
        summary: 'Đề bài mâu thuẫn dữ kiện.',
        answer_key_match: 'NO_VALID_OPTION'
      },
      final_answer: {
        value: null,
        display_text: 'Từ chối chọn đáp án do đề bài mâu thuẫn.',
        is_deterministic: false,
        refused_forced_choice: true
      }
    });
    const mdRef = hsiSolutionToMarkdown(refusalSol);
    const rtRef = markdownToHsiSolution({ id: 'RT2', type: 'mcq' }, mdRef);
    assert.equal(rtRef.pedagogical_mode, 'diagnostic_refusal');
    assert.equal(rtRef.final_answer.refused_forced_choice, true);
    assert.equal(rtRef.final_answer.value, null);
    assert.equal(rtRef.verification_status, 'UNVERIFIED');
  });
});

describe('Group 4: adaptQuestionWithHsiSolution (Non-Mutation & ID Preservation)', () => {
  it('4.1 preserves opt-X-y IDs by default (preserveIds: true) and normalizes when preserveIds: false', () => {
    const q = {
      id: 'tieng-anh-01-q26',
      type: 'multiple-choice',
      subject: 'Tiếng Anh',
      text: 'Fansipan is the highest mountain...',
      options: [
        { id: 'opt-26-a', text: 'Option A' },
        { id: 'opt-26-b', text: 'Option B' },
        { id: 'opt-26-c', text: 'Option C' },
        { id: 'opt-26-d', text: 'Option D' }
      ],
      correctAnswerId: 'opt-26-c',
      figures: [{ key: 'FIG_1', svg_code: '<svg></svg>' }],
      sharedPassage: 'Passage text'
    };

    const sol = makeValidSolution({
      question_id: 'tieng-anh-01-q26',
      subject: 'tieng_anh',
      verification_status: 'NEEDS_REVIEW',
      validation_dimensions: createDefaultValidationDimensions('NEEDS_REVIEW'),
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: true,
        defect_type: 'ANSWER_KEY_MISMATCH',
        summary: 'Lệch khóa đáp án.',
        answer_key_match: 'MISMATCH',
        original_key: 'C',
        inferred_key: 'D'
      },
      final_answer: { value: 'D', display_text: 'D', is_deterministic: true, refused_forced_choice: false }
    });

    const kept = adaptQuestionWithHsiSolution(q, sol);
    assert.equal(kept.options[2].id, 'opt-26-c');
    assert.equal(kept.correctAnswerId, 'opt-26-c');
    assert.equal(kept.hsi_solution.question_id, 'tieng-anh-01-q26');
    assert.deepEqual(kept.figures, q.figures);
    assert.equal(kept.sharedPassage, 'Passage text');

    const normalized = adaptQuestionWithHsiSolution(q, sol, { preserveIds: false });
    assert.equal(normalized.options[0].id, 'A');
    assert.equal(normalized.options[2].id, 'C');
    assert.equal(normalized.correctAnswerId, 'C');
  });

  it('4.2 does not mutate deep-frozen input question or hsiSolution', () => {
    const frozenQ = deepFreeze({
      id: 'kh-q1',
      type: 'multiple-choice',
      subject: 'Khoa học',
      text: 'Vật chuyển động tròn đều.',
      options: [
        { id: 'opt-1-a', text: '2 kg' },
        { id: 'opt-1-b', text: '4 kg' },
        { id: 'opt-1-c', text: '6 kg' },
        { id: 'opt-1-d', text: '8 kg' }
      ],
      correctAnswerId: 'opt-1-b',
      explanation: 'Lời giải cũ.'
    });
    const frozenSol = deepFreeze(makeValidSolution({
      question_id: 'kh-q1',
      subject: 'khoa_hoc',
      final_answer: { value: 'B', display_text: 'B', is_deterministic: true, refused_forced_choice: false }
    }));

    const adapted = adaptQuestionWithHsiSolution(frozenQ, frozenSol, { syncLegacySolution: true });
    assert.equal(adapted.explanation, frozenSol.rendered_markdown);
    assert.equal(adapted.solution, frozenSol.rendered_markdown);
    assert.equal(frozenQ.explanation, 'Lời giải cũ.');
    assert.equal(frozenQ.hsi_solution, undefined);
    assert.notEqual(adapted.hsi_solution, frozenSol);
  });

  it('4.3 never invents or overwrites correctAnswerId on diagnostic_refusal or FAILED solutions', () => {
    const qNoKey = deepFreeze({
      id: 'DEMO-MATH-01',
      type: 'mcq',
      subject: 'Toán học',
      text: 'Giải phương trình lượng giác...',
      options: [
        { id: 'A', text: 'A' },
        { id: 'B', text: 'B' },
        { id: 'C', text: 'C' },
        { id: 'D', text: 'D' }
      ]
    });

    const refusalSol = makeValidSolution({
      question_id: 'DEMO-MATH-01',
      pedagogical_mode: 'diagnostic_refusal',
      verification_status: 'FAILED',
      diagnosis: {
        is_solvable: true,
        prompt_defect_detected: true,
        defect_type: 'NO_VALID_MCQ_OPTION',
        summary: 'Không có phương án đúng.',
        answer_key_match: 'NO_VALID_OPTION'
      },
      final_answer: {
        value: null,
        display_text: 'Không có phương án đúng trong A–D.',
        is_deterministic: false,
        refused_forced_choice: true
      },
      validation_dimensions: {
        ...createDefaultValidationDimensions('PASSED'),
        domain: { status: 'FAILED', blocking_errors: ['NO_VALID_MCQ_OPTION'], warnings: [], checks_run: ['check'] }
      },
      rendered_markdown: '**Chẩn đoán:** Từ chối chọn gượng A–D.'
    });

    const adapted = adaptQuestionWithHsiSolution(qNoKey, refusalSol);
    assert.equal(adapted.correctAnswerId, undefined);
    assert.match(adapted.explanation, /Từ chối chọn gượng/);
  });
});

describe('Group 5: Pedagogy Rules & Prompt Files Verification', () => {
  it('5.1 preserves hsa-solution-pedagogy.md §§ 1-5 and replaces § 6 with adaptive HSI v1.0', () => {
    const rulePath = path.join(REPO_ROOT, '.agents', 'rules', 'hsa-solution-pedagogy.md');
    const content = fs.readFileSync(rulePath, 'utf8');

    // Sections 1-5 preserved
    assert.match(content, /## 1\. NGUYÊN TẮC BỐ CỤC & XUỐNG DÒNG/);
    assert.match(content, /## 2\. NGUYÊN TẮC GIẢNG GIẢI CHO BÀI TOÁN PHÂN LOẠI CAO/);
    assert.match(content, /## 3\. NGUYÊN TẮC CHUYÊN BIỆT CHO HÌNH HỌC KHÔNG GIAN/);
    assert.match(content, /Phương pháp Tọa độ hóa \$Oxyz\$/);
    assert.match(content, /Mô hình dời điểm & 3 nét kẻ/);
    assert.match(content, /\\usetikzlibrary\{calc, intersections, angles, patterns\}/);
    assert.match(content, /## 4\. CẤU TRÚC LỜI GIẢI CHUẨN/);
    assert.match(content, /## 5\. QUY CHUẨN ĐẦU RA CHO HỆ THỐNG CHẤM/);
    assert.match(content, /\\overrightarrow\{AB\}/);

    // Section 6 updated to adaptive HSI v1.0
    assert.doesNotMatch(content, /Mọi lời giải do API sinh ra bắt buộc phải tuân theo định dạng 4 khối logic/);
    assert.match(content, /## 6\. QUY CHUẨN LỜI GIẢI THÍCH ỨNG HSI v1\.0/);
    assert.match(content, /`concise`/);
    assert.match(content, /`step_by_step`/);
    assert.match(content, /`diagnostic_refusal`/);
  });

  it('5.2 verifies all 9 pedagogy & prompt files exist, contain zero emoji, zero unguarded AI slop, and valid template JSONs', () => {
    const requiredFiles = [
      'docs/hsi/hsi_pedagogy_rules.md',
      'prompts/solution_templates/concise.md',
      'prompts/solution_templates/step_by_step.md',
      'prompts/solution_templates/diagnostic_refusal.md',
      'prompts/subject_prompts/math.md',
      'prompts/subject_prompts/physics.md',
      'prompts/subject_prompts/english.md',
      'prompts/subject_prompts/literature.md',
      'prompts/subject_prompts/science_shared.md'
    ];

    const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    const unguardedSlopRe = /\b(?:delve|leverage|tapestry|paradigm shift|game changer)\b/i;

    for (const rel of requiredFiles) {
      const fullPath = path.join(REPO_ROOT, rel);
      assert.equal(fs.existsSync(fullPath), true, `Missing required file: ${rel}`);
      const text = fs.readFileSync(fullPath, 'utf8');
      assert.ok(text.trim().length > 200, `File too short: ${rel}`);
      assert.equal(emojiRe.test(text), false, `Found prohibited emoji in ${rel}`);

      // Strip explicit negative ban-lists inside backticks or double-quotes on Cấm/Ban lines before slop scan
      const proseOnly = text
        .replace(/`[^`\n]+`/g, '')
        .replace(/"[^"\n]+"/g, '');
      assert.equal(unguardedSlopRe.test(proseOnly), false, `Found unguarded AI slop in ${rel}`);
    }

    // Validate JSON examples inside all 3 solution templates
    const schemaJson = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
    const ajvPath = 'E:/hsa-practice-platform/node_modules/ajv';
    const ajvValidate = fs.existsSync(ajvPath)
      ? new (require(ajvPath))({ allErrors: true }).compile(schemaJson)
      : null;

    for (const tpl of ['concise.md', 'step_by_step.md', 'diagnostic_refusal.md']) {
      const tplText = fs.readFileSync(path.join(REPO_ROOT, 'prompts/solution_templates', tpl), 'utf8');
      const jsonMatches = [...tplText.matchAll(/```json\s*\n([\s\S]*?)\n```/g)];
      assert.ok(jsonMatches.length >= 1, `Expected >=1 JSON example in ${tpl}`);
      for (const jm of jsonMatches) {
        const parsed = JSON.parse(jm[1]);
        const res = validateHsiSolutionSchema(parsed);
        assert.equal(res.valid, true, `Template ${tpl} JSON failed schema_adapter: ${res.errors.join('; ')}`);
        assert.deepEqual(res.warnings, [], `Template ${tpl} JSON had hygiene warnings: ${res.warnings.join('; ')}`);
        if (ajvValidate) {
          assert.equal(ajvValidate(parsed), true, `Template ${tpl} JSON failed Ajv: ${JSON.stringify(ajvValidate.errors)}`);
        }
      }
    }

    // Subject prompt domain directives
    const mathMd = fs.readFileSync(path.join(REPO_ROOT, 'prompts/subject_prompts/math.md'), 'utf8');
    assert.match(mathMd, /Oxyz/);
    assert.match(mathMd, /điều kiện xác định/i);
    assert.match(mathMd, /SHIFT SOLVE/);
    assert.match(mathMd, /diagnostic_refusal/);

    const physMd = fs.readFileSync(path.join(REPO_ROOT, 'prompts/subject_prompts/physics.md'), 'utf8');
    assert.match(physMd, /đơn vị SI/i);
    assert.match(physMd, /công thức dạng chữ trước/i);
    assert.match(physMd, /11\\text\{ cm\}/);
    assert.match(physMd, /diagnostic_refusal/);

    const engMd = fs.readFileSync(path.join(REPO_ROOT, 'prompts/subject_prompts/english.md'), 'utf8');
    assert.match(engMd, /Tạm dịch:/);
    assert.match(engMd, /answer_key_match/);
    assert.match(engMd, /Cấm văn mẫu Toán học/);

    const litMd = fs.readFileSync(path.join(REPO_ROOT, 'prompts/subject_prompts/literature.md'), 'utf8');
    assert.match(litMd, /<u>\.\.\.<\/u>/);
    assert.match(litMd, /evidence_quote/);
    assert.match(litMd, /Cấm tuyệt đối văn mẫu Toán/);

    const sciMd = fs.readFileSync(path.join(REPO_ROOT, 'prompts/subject_prompts/science_shared.md'), 'utf8');
    assert.match(sciMd, /24\{,\}79/);
    assert.match(sciMd, /5:5:1:1/);
    assert.match(sciMd, /lich_su/);
    assert.match(sciMd, /dia_li/);
  });
});
