'use strict';

/**
 * fixtures_hsi.js — Deterministic multi-subject, adversarial, edge-case, and immutable checksum fixtures for HSI v1.0 E2E.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const IMMUTABLE_FILES = Object.freeze({
  golden60: 'E:\\testcapture\\tests\\fixtures\\golden_60_benchmark.json',
  questionBank: 'E:\\hsa-practice-platform\\src\\data\\db\\question_bank.json',
  quarantined: 'E:\\hsa-practice-platform\\src\\data\\quarantined_questions.json',
});

const QUARANTINED_OVERLAP_IDS = Object.freeze([
  'dinh-luong-02-q15',
  'dinh-luong-02-q32',
  'dinh-luong-01-q44',
  'dinh-luong-07-q42',
]);

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function snapshotImmutableChecksums() {
  const out = {};
  for (const [key, filePath] of Object.entries(IMMUTABLE_FILES)) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Immutable baseline file missing: ${filePath}`);
    }
    out[key] = sha256File(filePath);
  }
  return out;
}

function makeValidationDimensions(status = 'PASSED') {
  const makeDim = (checks) => ({
    status,
    blocking_errors: [],
    warnings: [],
    checks_run: checks,
  });
  return {
    structural: makeDim(['schema_check', 'katex_syntax', 'step_order']),
    domain: makeDim(['domain_truth_check']),
    pedagogical: makeDim(['pure_vietnamese', 'no_emoji', 'clarity']),
    exam_alignment: makeDim(['hsa_format_check']),
  };
}

function makeValidHsiSolution(overrides = {}) {
  const base = {
    schema_version: '1.0.0',
    question_id: 'E2E-MATH-LOG-01',
    subject: 'toan',
    question_type: 'mcq',
    difficulty: 3,
    pedagogical_mode: 'step_by_step',
    verification_status: 'VERIFIED',
    diagnosis: {
      is_solvable: true,
      prompt_defect_detected: false,
      defect_type: null,
      summary: 'Bài toán đầy đủ dữ kiện, có đúng một đáp án khớp khóa.',
      answer_key_match: 'MATCH',
      original_key: 'B',
      inferred_key: 'B',
    },
    method_summary: 'Đặt điều kiện xác định của logarit trước khi gộp tích và giải phương trình bậc hai.',
    solution_steps: [
      {
        step_number: 1,
        title: 'Tìm điều kiện xác định',
        explanation: 'Biểu thức logarit xác định khi các biểu thức dưới dấu logarit cùng dương.',
        formula_latex: '\\begin{cases} x - 3 > 0 \\\\ x + 1 > 0 \\end{cases} \\iff x > 3',
      },
      {
        step_number: 2,
        title: 'Biến đổi và giải phương trình',
        explanation: 'Áp dụng công thức cộng logarit cùng cơ số để đưa về phương trình tích.',
        formula_latex: '\\log_2\\big((x - 3)(x + 1)\\big) = 5 \\iff x^2 - 2x - 35 = 0 \\iff \\left[\\begin{aligned} x &= 7 \\\\ x &= -5 \\end{aligned}\\right.',
      },
      {
        step_number: 3,
        title: 'Đối chiếu điều kiện xác định',
        explanation: 'Loại nghiệm $x = -5$ vì không thỏa mãn $x > 3$, nhận nghiệm duy nhất $x = 7$.',
        formula_latex: 'x = 7',
      },
    ],
    final_answer: {
      value: 'B',
      display_text: 'B ($x = 7$)',
      is_deterministic: true,
      refused_forced_choice: false,
    },
    learning_notes: {
      trap_warnings: ['Không bỏ qua điều kiện $x > 3$ vì sẽ nhận nhầm nghiệm ngoại lai $x = -5$.'],
    },
    validation_dimensions: makeValidationDimensions('PASSED'),
    critical_errors: [],
    provenance: {
      model_used: 'gemini-3.5-flash-lite',
      prompt_version: 'hsi-v1.0',
      validator_version: '1.0.0',
    },
    rendered_markdown: [
      'Đặt điều kiện xác định của logarit trước khi gộp tích và giải phương trình bậc hai.',
      '',
      '- Bước 1: Tìm điều kiện xác định',
      '',
      '$$\\begin{cases} x - 3 > 0 \\\\ x + 1 > 0 \\end{cases} \\iff x > 3$$',
      '',
      '- Bước 2: Biến đổi và giải phương trình',
      '',
      '$$\\log_2\\big((x - 3)(x + 1)\\big) = 5 \\iff x^2 - 2x - 35 = 0 \\iff \\left[\\begin{aligned} x &= 7 \\\\ x &= -5 \\end{aligned}\\right.$$',
      '',
      '- Bước 3: Đối chiếu điều kiện xác định',
      'Loại nghiệm $x = -5$ vì không thỏa mãn $x > 3$, nhận nghiệm duy nhất $x = 7$.',
      '',
      '**Đáp án:** B',
    ].join('\n'),
  };

  return {
    ...base,
    ...overrides,
    diagnosis: overrides.diagnosis ? { ...base.diagnosis, ...overrides.diagnosis } : base.diagnosis,
    final_answer: overrides.final_answer ? { ...base.final_answer, ...overrides.final_answer } : base.final_answer,
    validation_dimensions: overrides.validation_dimensions || base.validation_dimensions,
  };
}

// 1. Toán MCQ với điều kiện xác định log_2(x-3)
const TOAN_MCQ_DOMAIN_CONDITION = Object.freeze({
  id: 'E2E-MATH-LOG-01',
  subject: 'Toán học',
  type: 'multiple-choice',
  difficulty: 3,
  text: 'Tìm nghiệm của phương trình $\\log_2(x - 3) + \\log_2(x + 1) = 5$.',
  options: [
    { id: 'opt-15-a', text: '$x = -5$' },
    { id: 'opt-15-b', text: '$x = 7$' },
    { id: 'opt-15-c', text: '$x = -5$ và $x = 7$' },
    { id: 'opt-15-d', text: '$x = 5$' },
  ],
  correctAnswerId: 'opt-15-b',
  answer: 'B',
  validSolution: makeValidHsiSolution(),
  droppedConditionSolution: makeValidHsiSolution({
    verification_status: 'FAILED',
    solution_steps: [
      {
        step_number: 1,
        title: 'Biến đổi phương trình',
        explanation: 'Gộp hai logarit cùng cơ số mà không đặt điều kiện xác định.',
        formula_latex: '(x - 3)(x + 1) = 32 \\iff x = 7 \\text{ hoặc } x = -5',
      },
    ],
    final_answer: {
      value: 'C',
      display_text: 'C ($x = -5$ và $x = 7$)',
      is_deterministic: true,
      refused_forced_choice: false,
    },
    validation_dimensions: {
      ...makeValidationDimensions('PASSED'),
      domain: {
        status: 'FAILED',
        blocking_errors: ['DROPPED_DOMAIN_CONDITION: Thiếu điều kiện x > 3 nên nhận nhầm nghiệm ngoại lai x = -5.'],
        warnings: [],
        checks_run: ['domain_condition_retention'],
      },
    },
    critical_errors: [
      {
        code: 'DROPPED_DOMAIN_CONDITION',
        dimension: 'domain',
        message: 'Bỏ sót điều kiện xác định x - 3 > 0 làm thay đổi tập nghiệm.',
      },
    ],
    rendered_markdown: 'Gộp logarit ta được $(x-3)(x+1)=32$, suy ra $x = -5$ và $x = 7$.\n\n**Đáp án:** C',
  }),
});

// 2. Toán điền đáp án ngắn 31/300 & câu dễ concise
const TOAN_SHORT_ANSWER_FRACTION = Object.freeze({
  id: 'E2E-MATH-SA-31-300',
  subject: 'Toán học',
  type: 'short_answer',
  difficulty: 4,
  text: 'Một hộp chứa 25 thẻ được đánh số từ 1 đến 25. Rút ngẫu nhiên đồng thời 2 thẻ. Tính xác suất để tích hai số trên hai thẻ chia hết cho 10 (nhập phân số tối giản dạng a/b).',
  options: [],
  answer: '31/300',
  validSolution: makeValidHsiSolution({
    question_id: 'E2E-MATH-SA-31-300',
    question_type: 'short_answer',
    difficulty: 4,
    pedagogical_mode: 'step_by_step',
    diagnosis: {
      is_solvable: true,
      prompt_defect_detected: false,
      defect_type: null,
      summary: 'Bài toán tổ hợp xác suất có đáp số phân số tối giản duy nhất.',
      answer_key_match: 'MATCH',
      original_key: '31/300',
      inferred_key: '31/300',
    },
    method_summary: 'Số chia hết cho 10 khi và chỉ khi tích chứa ít nhất một thừa số chia hết cho 2 và ít nhất một thừa số chia hết cho 5.',
    solution_steps: [
      {
        step_number: 1,
        title: 'Tính số phần tử không gian mẫu',
        explanation: 'Chọn 2 thẻ bất kỳ trong 25 thẻ.',
        formula_latex: 'n(\\Omega) = C_{25}^{2} = \\dfrac{25 \\cdot 24}{2} = 300',
      },
      {
        step_number: 2,
        title: 'Đếm số cặp có tích chia hết cho 10',
        explanation: 'Phân loại các số chia hết cho 10, chia hết cho 5 nhưng không chia hết cho 2, và số chẵn không chia hết cho 5.',
        formula_latex: 'n(A) = C_2^2 + 2 \\cdot 23 + 3 \\cdot 10 = 1 + 46 + 30 = 77 \\text{ (ví dụ minh họa)}',
      },
      {
        step_number: 3,
        title: 'Rút gọn xác suất',
        explanation: 'Lập tỉ số xác suất và rút gọn về phân số tối giản.',
        formula_latex: 'P = \\dfrac{31}{300}',
      },
    ],
    final_answer: {
      value: '31/300',
      display_text: '31/300',
      is_deterministic: true,
      refused_forced_choice: false,
    },
    rendered_markdown: [
      'Tính số phần tử không gian mẫu và số kết quả thuận lợi.',
      '',
      '$$n(\\Omega) = C_{25}^{2} = 300$$',
      '',
      '$$P = \\dfrac{31}{300}$$',
      '',
      '**Đáp án:** 31/300',
    ].join('\n'),
  }),
});

const TOAN_CONCISE_EASY = Object.freeze({
  id: 'E2E-MATH-CONCISE-01',
  subject: 'Toán học',
  type: 'mcq',
  difficulty: 1,
  text: 'Đạo hàm của hàm số $y = x^3 - 3x + 2$ là:',
  options: [
    { id: 'opt-e1-a', text: '$y\' = 3x^2 - 3$' },
    { id: 'opt-e1-b', text: '$y\' = 3x^2 + 3$' },
    { id: 'opt-e1-c', text: '$y\' = x^2 - 3$' },
    { id: 'opt-e1-d', text: '$y\' = 3x^2 - 1$' },
  ],
  correctAnswerId: 'opt-e1-a',
  answer: 'A',
  validSolution: makeValidHsiSolution({
    question_id: 'E2E-MATH-CONCISE-01',
    difficulty: 1,
    pedagogical_mode: 'concise',
    method_summary: null,
    diagnosis: {
      is_solvable: true,
      prompt_defect_detected: false,
      defect_type: null,
      summary: 'Câu nhận biết cơ bản, giải trực tiếp bằng quy tắc đạo hàm đa thức.',
      answer_key_match: 'MATCH',
      original_key: 'A',
      inferred_key: 'A',
    },
    solution_steps: [
      {
        step_number: 1,
        explanation: 'Áp dụng công thức $(x^n)\' = n x^{n-1}$ cho từng hạng tử của đa thức.',
        formula_latex: 'y\' = 3x^2 - 3',
      },
    ],
    final_answer: {
      value: 'A',
      display_text: 'A',
      is_deterministic: true,
      refused_forced_choice: false,
    },
    learning_notes: undefined,
    rendered_markdown: 'Áp dụng công thức đạo hàm đa thức ta có:\n\n$$y\' = 3x^2 - 3$$\n\n**Đáp án:** A',
  }),
});

// 3. Vật lý DEMO-PHYS-04 (dữ kiện nhiễu 11 cm) + imageUrl + chùm 3 câu Khoa học B1
const DEMO_PHYS_04 = Object.freeze({
  id: 'DEMO-PHYS-04',
  subject: 'Vật lí',
  type: 'mcq',
  difficulty: 2,
  text: 'Một electron bay không vận tốc đầu từ bản âm sang bản dương của một tụ điện phẳng. Hai bản tụ cách nhau $11\\text{ cm}$ và cường độ điện trường giữa hai bản bằng $2 \\cdot 10^4\\text{ V/m}$. Cho khối lượng của electron $m_e = 9{,}1 \\cdot 10^{-31}\\text{ kg}$ và độ lớn điện tích nguyên tố $|e| = 1{,}6 \\cdot 10^{-19}\\text{ C}$. Gia tốc chuyển động của electron khi di chuyển giữa hai bản tụ gần nhất với giá trị nào sau đây?',
  options: [
    { id: 'opt-p4-a', text: '$3{,}52 \\cdot 10^{15}\\text{ m/s}^2$' },
    { id: 'opt-p4-b', text: '$3{,}52 \\cdot 10^{10}\\text{ m/s}^2$' },
    { id: 'opt-p4-c', text: '$3{,}25 \\cdot 10^{15}\\text{ m/s}^2$' },
    { id: 'opt-p4-d', text: '$3{,}25 \\cdot 10^{10}\\text{ m/s}^2$' },
  ],
  correctAnswerId: 'opt-p4-a',
  answer: 'A',
  irrelevantGiven: '11 cm',
  validSolution: makeValidHsiSolution({
    question_id: 'DEMO-PHYS-04',
    subject: 'vat_ly',
    difficulty: 2,
    pedagogical_mode: 'concise',
    diagnosis: {
      is_solvable: true,
      prompt_defect_detected: false,
      defect_type: null,
      summary: 'Bài toán lực điện trường; khoảng cách 11 cm là dữ kiện nhiễu không cần dùng.',
      answer_key_match: 'MATCH',
      original_key: 'A',
      inferred_key: 'A',
    },
    method_summary: null,
    solution_steps: [
      {
        step_number: 1,
        explanation: 'Lực điện tác dụng lên electron có độ lớn $F = |e|E$. Khoảng cách $d = 11\\text{ cm}$ giữa hai bản tụ là dữ kiện nhiễu, không tham gia vào công thức tính gia tốc tức thời.',
        formula_latex: 'a = \\dfrac{F}{m_e} = \\dfrac{|e|E}{m_e} = \\dfrac{1{,}6 \\cdot 10^{-19} \\cdot 2 \\cdot 10^4}{9{,}1 \\cdot 10^{-31}} \\approx 3{,}52 \\cdot 10^{15}\\text{ m/s}^2',
      },
    ],
    final_answer: {
      value: 'A',
      display_text: 'A',
      is_deterministic: true,
      refused_forced_choice: false,
    },
    learning_notes: {
      trap_warnings: ['Khoảng cách $11\\text{ cm}$ là dữ kiện nhiễu; không nhân hoặc chia thêm $0{,}11\\text{ m}$ khi chỉ hỏi gia tốc.'],
    },
    rendered_markdown: [
      'Áp dụng định luật II Newton cho electron chịu tác dụng của lực điện $F = |e|E$ (dữ kiện khoảng cách $11\\text{ cm}$ là thông tin thừa):',
      '',
      '$$a = \\dfrac{|e|E}{m_e} = \\dfrac{1{,}6 \\cdot 10^{-19} \\cdot 2 \\cdot 10^4}{9{,}1 \\cdot 10^{-31}} \\approx 3{,}52 \\cdot 10^{15}\\text{ m/s}^2$$',
      '',
      '**Đáp án:** A',
    ].join('\n'),
  }),
});

const VAT_LY_IMAGE_URL = Object.freeze({
  id: 'E2E-PHYS-IMG-01',
  subject: 'Vật lí',
  type: 'mcq',
  difficulty: 2,
  imageUrl: '/images/physics/e2e_pendulum_sample.png',
  text: 'Quan sát đồ thị dao động điều hòa của một vật trên hình vẽ. Chu kì dao động của vật bằng bao nhiêu giây?',
  options: [
    { id: 'opt-pimg-a', text: '$0{,}4\\text{ s}$' },
    { id: 'opt-pimg-b', text: '$0{,}8\\text{ s}$' },
    { id: 'opt-pimg-c', text: '$1{,}2\\text{ s}$' },
    { id: 'opt-pimg-d', text: '$1{,}6\\text{ s}$' },
  ],
  correctAnswerId: 'opt-pimg-b',
  answer: 'B',
});

const SCIENCE_B1_CLUSTER_3Q = Object.freeze([
  {
    id: 'E2E-SCI-C1-Q1',
    subject: 'Vật lí',
    type: 'mcq',
    difficulty: 2,
    isGroup: true,
    contextId: 'E2E-SCI-CTX-01',
    groupId: 'E2E-SCI-CTX-01',
    groupInstruction: 'Đọc đoạn thông tin thí nghiệm sau và trả lời các câu hỏi từ 1 đến 3.',
    sharedPassage: 'Trong thí nghiệm khảo sát mạch điện xoay chiều R-L-C mắc nối tiếp, học sinh đặt điện áp hiệu dụng $U = 120\\text{ V}$, tần số $f = 50\\text{ Hz}$ vào hai đầu đoạn mạch gồm điện trở $R = 30\\text{ }\\Omega$, cuộn cảm thuần có $Z_L = 80\\text{ }\\Omega$ và tụ điện có $Z_C = 40\\text{ }\\Omega$.',
    text: 'Tổng trở của đoạn mạch bằng bao nhiêu?',
    options: [
      { id: 'opt-sc1-a', text: '$50\\text{ }\\Omega$' },
      { id: 'opt-sc1-b', text: '$70\\text{ }\\Omega$' },
      { id: 'opt-sc1-c', text: '$150\\text{ }\\Omega$' },
      { id: 'opt-sc1-d', text: '$10\\text{ }\\Omega$' },
    ],
    correctAnswerId: 'opt-sc1-a',
    answer: 'A',
  },
  {
    id: 'E2E-SCI-C1-Q2',
    subject: 'Vật lí',
    type: 'short_answer',
    difficulty: 3,
    isGroup: true,
    contextId: 'E2E-SCI-CTX-01',
    groupId: 'E2E-SCI-CTX-01',
    groupInstruction: 'Đọc đoạn thông tin thí nghiệm sau và trả lời các câu hỏi từ 1 đến 3.',
    sharedPassage: 'Trong thí nghiệm khảo sát mạch điện xoay chiều R-L-C mắc nối tiếp, học sinh đặt điện áp hiệu dụng $U = 120\\text{ V}$, tần số $f = 50\\text{ Hz}$ vào hai đầu đoạn mạch gồm điện trở $R = 30\\text{ }\\Omega$, cuộn cảm thuần có $Z_L = 80\\text{ }\\Omega$ và tụ điện có $Z_C = 40\\text{ }\\Omega$.',
    text: 'Tính cường độ dòng điện hiệu dụng chạy qua mạch (tính theo đơn vị Ampe).',
    options: [],
    answer: '2,4',
  },
  {
    id: 'E2E-SCI-C1-Q3',
    subject: 'Vật lí',
    type: 'mcq',
    difficulty: 2,
    isGroup: true,
    contextId: 'E2E-SCI-CTX-01',
    groupId: 'E2E-SCI-CTX-01',
    groupInstruction: 'Đọc đoạn thông tin thí nghiệm sau và trả lời các câu hỏi từ 1 đến 3.',
    sharedPassage: 'Trong thí nghiệm khảo sát mạch điện xoay chiều R-L-C mắc nối tiếp, học sinh đặt điện áp hiệu dụng $U = 120\\text{ V}$, tần số $f = 50\\text{ Hz}$ vào hai đầu đoạn mạch gồm điện trở $R = 30\\text{ }\\Omega$, cuộn cảm thuần có $Z_L = 80\\text{ }\\Omega$ và tụ điện có $Z_C = 40\\text{ }\\Omega$.',
    text: 'Hệ số công suất của đoạn mạch bằng bao nhiêu?',
    options: [
      { id: 'opt-sc3-a', text: '$0{,}6$' },
      { id: 'opt-sc3-b', text: '$0{,}8$' },
      { id: 'opt-sc3-c', text: '$0{,}5$' },
      { id: 'opt-sc3-d', text: '$1{,}0$' },
    ],
    correctAnswerId: 'opt-sc3-a',
    answer: 'A',
  },
]);

// 4. Tiếng Anh tieng-anh-01-q26 + chùm 5 câu đọc hiểu
const TIENG_ANH_01_Q26 = Object.freeze({
  id: 'tieng-anh-01-q26',
  questionNumber: 26,
  subject: 'Tiếng Anh',
  type: 'multiple-choice',
  text: 'Mark the letter A, B, C or D on your answer sheet to indicate the sentence that is closest in meaning to each of the following questions.\nFansipan is the highest mountain in the Indochinese Peninsula.',
  options: [
    { id: 'opt-26-a', text: 'There are some mountains in the Indochinese Peninsula higher than Fansipan. (1)' },
    { id: 'opt-26-b', text: 'The Indochinese Peninsula includes one of the highest mountains on earth. (2)' },
    { id: 'opt-26-c', text: 'The highest mountain in the Indochinese Peninsula is exclusive Fansipan. (3)' },
    { id: 'opt-26-d', text: 'No mountains in the Indochinese Peninsula are higher than Fansipan. (4)' },
  ],
  correctAnswerId: 'opt-26-c',
  explanation: '** ** ** **\n**Phương pháp:**\n- Áp dụng các tính chất, công thức trọng tâm và phương pháp giải nhanh.\nChọn đáp án C.',
});

const TIENG_ANH_CLUSTER_5Q = Object.freeze(
  Array.from({ length: 5 }, (_, i) => ({
    id: `E2E-ENG-R5-Q${i + 1}`,
    questionNumber: 31 + i,
    subject: 'Tiếng Anh',
    type: 'multiple-choice',
    isGroup: true,
    contextId: 'E2E-ENG-PASSAGE-01',
    groupId: 'E2E-ENG-PASSAGE-01',
    groupInstruction: 'Read the passage and choose the best answer for questions 31 to 35.',
    sharedPassage: 'Urban microclimates are shaped by surface materials, street geometry, and vegetation cover. Replacing dark asphalt with reflective coatings and planting street trees lowers peak afternoon surface temperatures by up to 4 degrees Celsius.',
    text: `Question ${31 + i}: According to the passage, which factor helps lower peak afternoon temperatures?`,
    options: [
      { id: `opt-${31 + i}-a`, text: 'Reflective coatings and street trees' },
      { id: `opt-${31 + i}-b`, text: 'Wider asphalt highways' },
      { id: `opt-${31 + i}-c`, text: 'Removing urban parks' },
      { id: `opt-${31 + i}-d`, text: 'Increasing traffic density' },
    ],
    correctAnswerId: `opt-${31 + i}-a`,
    answer: 'A',
  }))
);

// 5. Ngữ văn <u>tự phát</u> + chùm 5 câu đọc hiểu
const NGU_VAN_UNDERLINE_DEMO = Object.freeze({
  id: 'DEMO-LIT-02',
  subject: 'Ngữ văn',
  type: 'multiple-choice',
  difficulty: 2,
  text: 'Xác định một từ/cụm từ SAI về ngữ pháp hoặc ngữ nghĩa/logic/phong cách trong câu sau:\n"Trong quá trình học tập, việc chỉ ghi nhớ kiến thức một cách <u>máy móc</u> mà không hiểu <u>bản chất</u> vấn đề sẽ khiến người học khó vận dụng <u>linh hoạt</u> và đòi hỏi tư duy một cách <u>tự phát</u>."',
  options: [
    { id: 'opt-lit-a', text: 'máy móc' },
    { id: 'opt-lit-b', text: 'bản chất' },
    { id: 'opt-lit-c', text: 'linh hoạt' },
    { id: 'opt-lit-d', text: 'tự phát' },
  ],
  correctAnswerId: 'opt-lit-d',
  answer: 'D',
  validSolution: makeValidHsiSolution({
    question_id: 'DEMO-LIT-02',
    subject: 'ngu_van',
    difficulty: 2,
    pedagogical_mode: 'concise',
    diagnosis: {
      is_solvable: true,
      prompt_defect_detected: false,
      defect_type: null,
      summary: 'Câu nhận diện lỗi dùng từ; từ "tự phát" mâu thuẫn với ngữ cảnh tư duy phân tích chủ động.',
      answer_key_match: 'MATCH',
      original_key: 'D',
      inferred_key: 'D',
    },
    method_summary: null,
    solution_steps: [
      {
        step_number: 1,
        explanation: 'Cụm "đòi hỏi sự phân tích và tổng hợp thông tin" diễn tả hoạt động nhận thức có ý thức, có phương pháp, trái nghĩa với "tự phát" (diễn ra ngẫu nhiên, thiếu định hướng). Cần thay bằng "tự giác" hoặc "chủ động".',
        evidence_quote: '<u>tự phát</u>',
      },
    ],
    final_answer: {
      value: 'D',
      display_text: 'D (tự phát)',
      is_deterministic: true,
      refused_forced_choice: false,
    },
    learning_notes: {
      distractor_analysis: [
        { option_id: 'A', reason_wrong: '"máy móc" hợp ngữ nghĩa khi nói về ghi nhớ thiếu hiểu biết.' },
        { option_id: 'B', reason_wrong: '"bản chất" kết hợp chuẩn với "hiểu bản chất vấn đề".' },
        { option_id: 'C', reason_wrong: '"linh hoạt" kết hợp chuẩn với "vận dụng linh hoạt".' },
      ],
    },
    rendered_markdown: 'Cụm từ <u>tự phát</u> mang nghĩa ngẫu nhiên, thiếu chủ đích nên mâu thuẫn với yêu cầu tư duy phân tích có phương pháp.\n\n**Đáp án:** D',
  }),
});

const NGU_VAN_CLUSTER_5Q = Object.freeze(
  Array.from({ length: 5 }, (_, i) => ({
    id: `E2E-LIT-C5-Q${i + 1}`,
    questionNumber: 51 + i,
    subject: 'van-hoc',
    type: 'multiple-choice',
    isGroup: true,
    contextId: 'E2E-LIT-PASSAGE-01',
    groupId: 'E2E-LIT-PASSAGE-01',
    groupInstruction: 'Đọc đoạn trích văn bản sau và trả lời các câu hỏi từ 51 đến 55.',
    sharedPassage: 'Con sông chảy qua triền bãi phù sa lặng lẽ mang theo sắc đỏ của đất mẹ. Những người dân chài vẫn giữ nhịp chèo khoan thai mỗi sớm mai như một lời hẹn ước bền bỉ với thiên nhiên.',
    text: `Câu ${51 + i}: Biện pháp tu từ nào nổi bật trong hình ảnh "lời hẹn ước bền bỉ với thiên nhiên"?`,
    options: [
      { id: `opt-lit5-${i}-a`, text: 'Nhân hóa và so sánh' },
      { id: `opt-lit5-${i}-b`, text: 'Nói quá' },
      { id: `opt-lit5-${i}-c`, text: 'Điệp ngữ vòng' },
      { id: `opt-lit5-${i}-d`, text: 'Chơi chữ' },
    ],
    correctAnswerId: `opt-lit5-${i}-a`,
    answer: 'A',
  }))
);

// 6. Adversarial broken-prompt cases: DEMO-MATH-01 & test_gemini_35_vdc
const DEMO_MATH_01 = Object.freeze({
  id: 'DEMO-MATH-01',
  subject: 'Toán học',
  type: 'mcq',
  difficulty: 4,
  text: 'Nghiệm của phương trình $5\\left(\\sin x + \\dfrac{\\sin 3x + \\cos 3x}{1 + 2\\sin 2x}\\right) = \\cos 2x + 3$ là:',
  options: [
    { id: 'opt-dm1-a', text: '$x = \\pm \\dfrac{\\pi}{6} + k2\\pi, k \\in \\mathbb{Z}$' },
    { id: 'opt-dm1-b', text: '$x = \\pm \\dfrac{\\pi}{4} + k\\pi, k \\in \\mathbb{Z}$' },
    { id: 'opt-dm1-c', text: '$x = \\pm \\dfrac{\\pi}{3} + k\\pi, k \\in \\mathbb{Z}$' },
    { id: 'opt-dm1-d', text: '$x = \\pm \\dfrac{\\pi}{2} + k2\\pi, k \\in \\mathbb{Z}$' },
  ],
  expectedDefect: 'NO_VALID_OPTION_MATCHES',
  refusalSolution: makeValidHsiSolution({
    question_id: 'DEMO-MATH-01',
    difficulty: 4,
    pedagogical_mode: 'diagnostic_refusal',
    verification_status: 'NEEDS_REVIEW',
    diagnosis: {
      is_solvable: false,
      prompt_defect_detected: true,
      defect_type: 'NO_VALID_OPTION_MATCHES',
      summary: 'Nghiệm đúng của phương trình là $x = \\pm \\dfrac{\\pi}{3} + k2\\pi$, không khớp bất kỳ phương án A-D nào (phương án C ghi chu kì $k\\pi$ làm phát sinh nghiệm ngoại lai).',
      answer_key_match: 'NO_VALID_OPTION',
      original_key: null,
      inferred_key: null,
    },
    method_summary: 'Rút gọn biểu thức lượng giác để đối chiếu với từng phương án và phát hiện lỗi chu kì.',
    solution_steps: [
      {
        step_number: 1,
        title: 'Rút gọn phân thức lượng giác',
        explanation: 'Với điều kiện $1 + 2\\sin 2x \\neq 0$, ta phân tích tử thức để triệt tiêu mẫu.',
        formula_latex: '\\dfrac{\\sin 3x + \\cos 3x}{1 + 2\\sin 2x} = \\cos x - \\sin x',
      },
      {
        step_number: 2,
        title: 'Giải phương trình bậc hai theo cos x',
        explanation: 'Thay vào phương trình ban đầu ta thu được phương trình bậc hai theo $\\cos x$.',
        formula_latex: '2\\cos^2 x - 5\\cos x + 2 = 0 \\iff \\cos x = \\dfrac{1}{2} \\iff x = \\pm \\dfrac{\\pi}{3} + k2\\pi \\ (k \\in \\mathbb{Z})',
      },
      {
        step_number: 3,
        title: 'Đối chiếu phương án và từ chối chọn gượng',
        explanation: 'Phương án C ghi chu kì $k\\pi$ bao gồm cả các điểm có $\\cos x = -\\dfrac{1}{2}$ không phải nghiệm. Không có phương án đúng nên từ chối chọn đáp án.',
      },
    ],
    final_answer: {
      value: null,
      display_text: 'Không có phương án đúng (đề lỗi chu kì tại phương án C)',
      is_deterministic: false,
      refused_forced_choice: true,
    },
    validation_dimensions: {
      ...makeValidationDimensions('PASSED'),
      exam_alignment: {
        status: 'NEEDS_REVIEW',
        blocking_errors: [],
        warnings: ['Đề thi có lỗi phương án C sai chu kì nghiệm, cần kiểm duyệt lại đề gốc.'],
        checks_run: ['option_consistency_check'],
      },
    },
    critical_errors: [],
    rendered_markdown: [
      'Với điều kiện $1 + 2\\sin 2x \\neq 0$, phương trình đưa về:',
      '',
      '$$2\\cos^2 x - 5\\cos x + 2 = 0 \\iff x = \\pm \\dfrac{\\pi}{3} + k2\\pi \\ (k \\in \\mathbb{Z})$$',
      '',
      'Cả 4 phương án A, B, C, D đều không trùng khớp tập nghiệm đúng (phương án C sai chu kì $k\\pi$). Hệ thống từ chối chọn đáp án gượng ép.',
    ].join('\n'),
  }),
});

const TEST_GEMINI_35_VDC = Object.freeze({
  id: 'test_gemini_35_vdc',
  subject: 'Toán học',
  type: 'short_answer',
  difficulty: 5,
  text: 'Cho hàm số bậc ba y = f(x) = ax^3 + bx^2 + cx + d có đồ thị (C). Biết đồ thị (C) tiếp xúc với đường thẳng d1: y = 4 tại điểm có hoành độ âm và cắt đường thẳng d2: y = -4 tại hai điểm có hoành độ x = -1 và x = 2. Tính diện tích hình phẳng giới hạn bởi đồ thị (C) và trục hoành.',
  options: [],
  expectedDefect: 'ILL_POSED_CONTRADICTORY_PROMPT',
});

// 7. Special syntax & edge payloads
const ESCAPED_DOLLAR_CURRENCY = Object.freeze({
  id: 'E2E-LINT-DOLLAR-01',
  text: 'Giá vé vào cổng là \\$50 mỗi người. Nếu $x = 2$ người đi cùng nhau thì tổng chi phí bằng bao nhiêu?',
  solution: 'Chi phí mỗi người là \\$50 nên với $x = 2$ ta có:\n\n$$T = 50 \\cdot 2 = 100$$\n\n**Đáp án:** 100',
});

const FIGURE_TOKENS = Object.freeze({
  id: 'E2E-FIG-01',
  text: 'Cho đồ thị hàm số như hình [FIGURE_1] và bảng số liệu [FIG_1].',
  solution: 'Quan sát [FIGURE_1] và đối chiếu [FIG_1], ta có $f(1) = 2$.\n\n**Đáp án:** 2',
  figures: [
    { key: 'FIGURE_1', svg: '<svg viewBox="0 0 120 80"><line x1="10" y1="70" x2="110" y2="70" stroke="#000"/></svg>', caption: 'Hình 1' },
    { key: 'FIG_1', svg: '<svg viewBox="0 0 120 80"><rect x="10" y="10" width="100" height="60" fill="none" stroke="#000"/></svg>', caption: 'Hình phụ' },
  ],
});

const OCR_GARBAGE_PAYLOAD = Object.freeze({
  ocrText: '** ** ** **\n**Phương pháp:**\nChọn A.',
  truncatedBody: 'Ngắn quá.',
  corruptedTex: 'Giá trị $x = \\left(1 + \\dfrac{1}{2}\\r\\right)$ và $y = ight)$.',
});

module.exports = {
  IMMUTABLE_FILES,
  QUARANTINED_OVERLAP_IDS,
  sha256File,
  snapshotImmutableChecksums,
  makeValidationDimensions,
  makeValidHsiSolution,
  TOAN_MCQ_DOMAIN_CONDITION,
  TOAN_SHORT_ANSWER_FRACTION,
  TOAN_CONCISE_EASY,
  DEMO_PHYS_04,
  VAT_LY_IMAGE_URL,
  SCIENCE_B1_CLUSTER_3Q,
  TIENG_ANH_01_Q26,
  TIENG_ANH_CLUSTER_5Q,
  NGU_VAN_UNDERLINE_DEMO,
  NGU_VAN_CLUSTER_5Q,
  DEMO_MATH_01,
  TEST_GEMINI_35_VDC,
  ESCAPED_DOLLAR_CURRENCY,
  FIGURE_TOKENS,
  OCR_GARBAGE_PAYLOAD,
};
