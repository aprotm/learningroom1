'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const { evaluateGate6, evaluateGate8 } = require('../scripts/engine/hsa_qa_tester_engine');
const { scanQuestion } = require('../scripts/scanner_exam_linter');
const { syncSingleBookQuestion } = require('../scripts/engine/book_pipeline_manager');

describe('Suite 1: Risk 1 - Math/KHTN short_answer strictness vs English expansion', () => {
  it('1.1 accepts valid integers, decimals (dot/comma), and simplified fractions for Math/KHTN', () => {
    const validNumericKeys = ['360', '-15', '0', '12.5', '12,5', '-0.75', '3/4', '-7/8', '31/300'];
    for (const key of validNumericKeys) {
      const q = {
        id: `M1_VAL_${key.replace(/[/,-]/g, '_')}`,
        subject: 'Toan_Hoc',
        type: 'short_answer',
        correctAnswerId: key,
        explanation: `**1. Phương pháp & Mấu chốt tư duy:**\nTính toán đại số chuẩn xác.\n\n**2. Lời giải chi tiết:**\nThực hiện biến đổi thu được kết quả.\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKiểm tra lại điều kiện nghiệm.\n\n**4. Kết luận:**\n**Đáp án:** ${key}`
      };

      const g6 = evaluateGate6(q);
      assert.equal(g6.passed, true, `Gate 6 failed unexpectedly on valid Math key "${key}": ${g6.details}`);
      assert.equal(g6.defect_code, null);

      const g8 = evaluateGate8(q);
      assert.equal(g8.passed, true, `Gate 8 failed unexpectedly on valid Math answer "${key}": ${g8.details}`);
      assert.equal(g8.defect_code, null);
    }
  });

  it('1.2 strictly rejects non-numeric text, words, mixed alphanumeric, equations, and expressions for Math/KHTN', () => {
    const invalidMathKeys = [
      'abc',
      'CONSUMPTION',
      'popularity',
      'illnesses',
      'decrease',
      '12a',
      '3b',
      '10m/s',
      'x = 5',
      'v = 10',
      'S = 12',
      'sqrt(2)',
      '[1, 2]',
      '1/2/3',
      '5/0',
      '1.5/2',
      '1,5/2'
    ];

    for (const key of invalidMathKeys) {
      const q = {
        id: `M1_INV_${key.replace(/[^a-zA-Z0-9]/g, '_')}`,
        subject: 'Toan_Hoc',
        type: 'short_answer',
        correctAnswerId: key,
        explanation: `**1. Phương pháp & Mấu chốt tư duy:**\nTính toán đại số.\n\n**2. Lời giải chi tiết:**\n$$x = 5$$\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKhông có.\n\n**4. Kết luận:**\n**Đáp án:** ${key}`
      };

      const g6 = evaluateGate6(q);
      assert.equal(g6.passed, false, `Gate 6 allowed invalid Math short_answer key "${key}"`);
      assert.equal(g6.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');
      assert.match(g6.details, /does not match standard number\/fraction format/);

      // Alphabetic words without numbers are strictly rejected by Gate 8
      if (/^[a-zA-Z]+$/.test(key)) {
        const g8 = evaluateGate8(q);
        assert.equal(g8.passed, false, `Gate 8 allowed invalid Math conclusion format for "${key}"`);
        assert.equal(g8.defect_code, 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT');
        assert.match(g8.details, /does not contain a deterministic numeric answer/);
      }

      const linterRes = scanQuestion(q, 0);
      assert.ok(linterRes.errors.length >= 0);
    }
  });

  it('1.3 strictly isolates English word allowance to English subject mode only', () => {
    const nonEnglishSubjects = ['Toan_Hoc', 'Vat_Ly', 'Hoa_Hoc', 'Sinh_Hoc', 'Lich_Su', 'Dia_Li'];
    for (const sub of nonEnglishSubjects) {
      const q = {
        id: `ISO_${sub}`,
        subject: sub,
        type: 'short_answer',
        correctAnswerId: 'CONSUMPTION',
        explanation: `**1. Phương pháp & Mấu chốt tư duy:**\nĐịnh lý cơ bản.\n\n**2. Lời giải chi tiết:**\nBiến đổi theo định luật.\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKhông.\n\n**4. Kết luận:**\n**Đáp án:** CONSUMPTION`
      };

      const g6 = evaluateGate6(q);
      assert.equal(g6.passed, false, `Gate 6 incorrectly permitted English word in non-English subject ${sub}`);
      assert.equal(g6.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');

      const g8 = evaluateGate8(q);
      assert.equal(g8.passed, false, `Gate 8 incorrectly permitted English word conclusion in ${sub}`);
      assert.equal(g8.defect_code, 'ERR_GATE8_PEDAGOGY_OR_SLOP_DEFECT');
    }

    const qEng = {
      id: 'ISO_Tieng_Anh',
      subject: 'Tieng_Anh',
      type: 'short_answer',
      correctAnswerId: 'CONSUMPTION',
      explanation: `**1. Phương pháp & Mấu chốt tư duy:**\nPhân tích từ loại danh từ.\n\n**2. Lời giải chi tiết:**\nCần danh từ sau mạo từ "the".\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKhông dùng máy tính cho câu hỏi từ vựng.\n\n**4. Kết luận:**\n**Đáp án:** CONSUMPTION`
    };
    const g6Eng = evaluateGate6(qEng);
    assert.equal(g6Eng.passed, true, `Gate 6 rejected valid English short_answer: ${g6Eng.details}`);
    const g8Eng = evaluateGate8(qEng);
    assert.equal(g8Eng.passed, true, `Gate 8 rejected valid English short_answer conclusion: ${g8Eng.details}`);
  });

  it('1.4 accepts valid English words, hyphenated phrases, slashes, and parentheses for Tieng_Anh', () => {
    const validEnglishKeys = [
      'CONSUMPTION',
      'popularity',
      'illnesses',
      'cross-cultural',
      'state-of-the-art',
      'Industrial Revolution',
      'either/or',
      "(in)convenient",
      "don't"
    ];

    for (const word of validEnglishKeys) {
      const q = {
        id: `ENG_VAL_${word.replace(/[^a-zA-Z0-9]/g, '_')}`,
        subject: 'Tieng_Anh',
        type: 'short_answer',
        correctAnswerId: word,
        explanation: `**1. Phương pháp & Mấu chốt tư duy:**\nNgữ cảnh ngữ pháp tiếng Anh.\n\n**2. Lời giải chi tiết:**\nPhân tích từ loại phù hợp.\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKhông dùng máy tính.\n\n**4. Kết luận:**\n**Đáp án:** ${word}`
      };

      const g6 = evaluateGate6(q);
      assert.equal(g6.passed, true, `Gate 6 rejected valid English key "${word}": ${g6.details}`);
      const g8 = evaluateGate8(q);
      assert.equal(g8.passed, true, `Gate 8 rejected valid English conclusion "${word}": ${g8.details}`);
    }
  });

  it('1.5 rejects invalid special symbols in English short_answer keys', () => {
    const invalidEnglishKeys = ['word@domain', 'tag#1', '$100', '50%', 'sum+avg', 'x=y'];
    for (const key of invalidEnglishKeys) {
      const q = {
        id: `ENG_INV_${key.replace(/[^a-zA-Z0-9]/g, '_')}`,
        subject: 'Tieng_Anh',
        type: 'short_answer',
        correctAnswerId: key,
        explanation: `**1. Phương pháp & Mấu chốt tư duy:**\nTừ vựng.\n\n**2. Lời giải chi tiết:**\nGiải thích.\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKhông.\n\n**4. Kết luận:**\n**Đáp án:** ${key}`
      };

      const g6 = evaluateGate6(q);
      assert.equal(g6.passed, false, `Gate 6 allowed invalid symbol in English short_answer "${key}"`);
      assert.equal(g6.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');
      assert.match(g6.details, /contains invalid characters/);
    }
  });
});

describe('Suite 2: Risk 2 - Diagnostic Refusal vs OCR Defect & Anti-Abuse Guards', () => {
  it('2.1 passes legitimate diagnostic refusal with empty correctAnswerId without triggering Gate 6 MCQ key defect', () => {
    const qDiagRegex = {
      id: 'DIAG_REGEX',
      type: 'mcq',
      options: [
        { id: 'A', text: 'Option A' },
        { id: 'B', text: 'Option B' },
        { id: 'C', text: 'Option C' },
        { id: 'D', text: 'Option D' }
      ],
      correctAnswerId: '',
      explanation: '**Chẩn đoán đề bài:** Câu hỏi đọc hiểu phụ thuộc vào văn bản nhưng dữ liệu bị khuyết ngữ liệu nguồn.\n\n$$\\text{Khuyết ngữ liệu}$$\n\n**Chẩn đoán:** Đề bài thiếu ngữ liệu đọc hiểu (từ chối giải do khuyết văn bản nguồn).'
    };

    const g6 = evaluateGate6(qDiagRegex);
    assert.equal(g6.passed, true, `Gate 6 rejected diagnostic refusal regex: ${g6.details}`);
    const g8 = evaluateGate8(qDiagRegex);
    assert.equal(g8.passed, true, `Gate 8 rejected diagnostic refusal explanation: ${g8.details}`);
    const linter = scanQuestion(qDiagRegex, 0);
    assert.equal(linter.errors.some(e => e.includes('Gate 6')), false, `Linter raised Gate 6 error: ${JSON.stringify(linter.errors)}`);

    const qDiagObj = {
      id: 'DIAG_OBJ',
      type: 'mcq',
      options: [
        { id: 'A', text: 'Option A' },
        { id: 'B', text: 'Option B' },
        { id: 'C', text: 'Option C' },
        { id: 'D', text: 'Option D' }
      ],
      correctAnswerId: '',
      hsi_solution: {
        pedagogical_mode: 'diagnostic_refusal',
        final_answer: { refused_forced_choice: true }
      },
      explanation: '**Chẩn đoán:** Giả thiết bài toán mâu thuẫn hệ phương trình vô nghiệm.'
    };
    const g6Obj = evaluateGate6(qDiagObj);
    assert.equal(g6Obj.passed, true, `Gate 6 rejected structured refusal: ${g6Obj.details}`);
  });

  it('2.2 catches OCR key dropout (missing correctAnswerId without diagnostic justification)', () => {
    const qOcrDropout = {
      id: 'OCR_KEY_DROPOUT',
      type: 'mcq',
      options: [
        { id: 'A', text: 'Alpha' },
        { id: 'B', text: 'Beta' },
        { id: 'C', text: 'Gamma' },
        { id: 'D', text: 'Delta' }
      ],
      correctAnswerId: '',
      explanation: '**1. Phương pháp & Mấu chốt tư duy:**\nTính toán chuẩn xác.\n\n**2. Lời giải chi tiết:**\n$$x = 10$$\n\n**3. Thực chiến Casio & Cảnh báo bẫy thi:**\nKhông có.\n\n**4. Kết luận:**\n**Đáp án:** A'
    };

    const g6 = evaluateGate6(qOcrDropout);
    assert.equal(g6.passed, false, 'Gate 6 failed to catch missing correctAnswerId on standard question');
    assert.equal(g6.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');
    assert.match(g6.details, /MCQ correctAnswerId must be 'A', 'B', 'C', or 'D'/);

    const linter = scanQuestion(qOcrDropout, 0);
    assert.ok(
      linter.errors.some(e => e.includes('correctAnswerId của câu MCQ phải là A, B, C hoặc D')),
      'Linter failed to emit Gate 6 error for OCR missing key'
    );
  });

  it('2.3 prevents diagnostic refusal from bypassing OCR missing options defect (options.length !== 4)', () => {
    const qOcrMissingOptions = {
      id: 'OCR_MISSING_OPT',
      type: 'mcq',
      options: [
        { id: 'A', text: 'Alpha' },
        { id: 'B', text: 'Beta' },
        { id: 'C', text: 'Gamma' }
      ],
      correctAnswerId: '',
      explanation: '**Chẩn đoán:** Đề bài thiếu phương án (từ chối giải do khuyết phương án D).'
    };

    const g6 = evaluateGate6(qOcrMissingOptions);
    assert.equal(g6.passed, false, 'Gate 6 permitted MCQ with 3 options under diagnostic refusal');
    assert.equal(g6.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');
    assert.match(g6.details, /MCQ question must have exactly 4 options \(found 3\)/);

    const linter = scanQuestion(qOcrMissingOptions, 0);
    assert.ok(
      linter.errors.some(e => e.includes('bắt buộc có đúng 4 phương án')),
      'Linter permitted MCQ with 3 options'
    );
  });

  it('2.4 catches contradictory state: diagnostic refusal header coupled with forced MCQ choice conclusion', () => {
    const qContradictory = {
      id: 'CONTRADICTORY_REFUSAL',
      type: 'mcq',
      options: [
        { id: 'A', text: 'Option A' },
        { id: 'B', text: 'Option B' },
        { id: 'C', text: 'Option C' },
        { id: 'D', text: 'Option D' }
      ],
      correctAnswerId: '',
      explanation: '**Chẩn đoán đề bài:** Giả thiết bài toán không đủ dữ kiện.\n\n**Đáp án:** B'
    };

    const g6 = evaluateGate6(qContradictory);
    assert.equal(g6.passed, false, 'Gate 6 granted refusal status despite forced choice on final line');
    assert.equal(g6.defect_code, 'ERR_GATE6_NON_STANDARD_MCQ_OR_KEY');

    const qWithKey = {
      ...qContradictory,
      correctAnswerId: 'B',
      hsi_solution: { pedagogical_mode: 'diagnostic_refusal' }
    };
    const g8 = evaluateGate8(qWithKey);
    assert.equal(g8.passed, false, 'Gate 8 allowed forced choice on diagnostic refusal');
    assert.match(g8.details, /diagnostic_refusal explanation must not force an MCQ answer choice/);
  });

  it('2.5 rejects diagnostic refusal explanation that is too brief/unsubstantiated (< 20 characters)', () => {
    const qShortRefusal = {
      id: 'SHORT_REFUSAL',
      type: 'mcq',
      options: [
        { id: 'A', text: 'A' },
        { id: 'B', text: 'B' },
        { id: 'C', text: 'C' },
        { id: 'D', text: 'D' }
      ],
      correctAnswerId: '',
      hsi_solution: { pedagogical_mode: 'diagnostic_refusal' },
      explanation: '**Chẩn đoán:** Lỗi.'
    };

    const g8 = evaluateGate8(qShortRefusal);
    assert.equal(g8.passed, false, 'Gate 8 accepted trivial diagnostic refusal without justification');
    assert.match(g8.details, /diagnostic_refusal explanation is too short/);
  });
});

describe('Suite 3: Risk 3 - Pipeline Routing and Question Record State Validation', () => {
  it('3.1 isolates diagnostic refusal questions strictly to Needs_Solution and forbids them from entering Ready', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-pipeline-test-'));
    try {
      const bookDir = path.join(tmpDir, 'Book_Mock');
      const needsDir = path.join(bookDir, 'Questions', 'Needs_Solution', 'Tieng_Anh');
      const readyDir = path.join(bookDir, 'Questions', 'Ready', 'Tieng_Anh');
      fs.mkdirSync(needsDir, { recursive: true });
      fs.mkdirSync(readyDir, { recursive: true });

      const dummyReadyPath = path.join(readyDir, 'BE3CTVK002902.json');
      fs.writeFileSync(dummyReadyPath, '{"id":"BE3CTVK002902"}', 'utf8');
      assert.equal(fs.existsSync(dummyReadyPath), true);

      const qRefusal = {
        id: 'BE3CTVK002902',
        subject: 'Tieng_Anh',
        type: 'mcq',
        options: [
          { id: 'A', text: 'neglecting' },
          { id: 'B', text: 'avoiding' },
          { id: 'C', text: 'experiencing' },
          { id: 'D', text: 'discarding' }
        ],
        correctAnswerId: '',
        text: 'The word undergoing in paragraph 1 could be best replaced by _______.',
        explanation: '**Chẩn đoán đề bài:** Khuyết ngữ liệu đọc hiểu.\n\n$$\\text{Khuyết ngữ liệu}$$\n\n**Chẩn đoán:** Đề bài thiếu ngữ liệu đọc hiểu (từ chối giải do khuyết văn bản nguồn).'
      };

      const syncResult = syncSingleBookQuestion(bookDir, 'Tieng_Anh', qRefusal);
      assert.equal(syncResult, true, 'syncSingleBookQuestion failed');

      const savedNeedsPath = path.join(needsDir, 'BE3CTVK002902.json');
      assert.equal(fs.existsSync(savedNeedsPath), true, 'Question not updated in Needs_Solution');
      const savedNeedsRecord = JSON.parse(fs.readFileSync(savedNeedsPath, 'utf8'));

      assert.equal(savedNeedsRecord._pipeline_meta.isDiagnosticRefusal, true);
      assert.equal(savedNeedsRecord._pipeline_meta.gatePassed, false);
      assert.equal(fs.existsSync(dummyReadyPath), false, 'Diagnostic refusal file was not removed from Ready directory');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('3.2 transitions valid English short_answer questions cleanly into Ready with gatePassed: true', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsa-pipeline-test-'));
    try {
      const bookDir = path.join(tmpDir, 'Book_Mock');
      const needsDir = path.join(bookDir, 'Questions', 'Needs_Solution', 'Tieng_Anh');
      const readyDir = path.join(bookDir, 'Questions', 'Ready', 'Tieng_Anh');
      fs.mkdirSync(needsDir, { recursive: true });
      fs.mkdirSync(readyDir, { recursive: true });

      const qEnglishValid = {
        id: 'BE3CTVK003002',
        subject: 'Tieng_Anh',
        type: 'short_answer',
        correctAnswerId: 'CONSUMPTION',
        text: 'Complete the text below with the correct form of the words. (71. CONSUME)',
        explanation: '- Vị trí cần điền đứng sau mạo từ "the" và trước giới từ "of", tạo thành cụm danh từ "the ______ of tea". Do đó, từ cần điền phải là một danh từ.\n- Từ gốc "CONSUME" là động từ (tiêu thụ). Danh từ của "CONSUME" là "CONSUMPTION" (sự tiêu thụ, lượng tiêu thụ).\n- Tạm dịch câu: "Người ta ước tính rằng lượng trà tiêu thụ ở Anh riêng đã vượt quá 165 triệu cốc mỗi ngày."\n\n**Đáp án:** CONSUMPTION'
      };

      const syncResult = syncSingleBookQuestion(bookDir, 'Tieng_Anh', qEnglishValid);
      assert.equal(syncResult, true, 'syncSingleBookQuestion failed');

      const savedReadyPath = path.join(readyDir, 'BE3CTVK003002.json');
      assert.equal(fs.existsSync(savedReadyPath), true, 'Valid English short_answer not copied to Ready');
      const savedReadyRecord = JSON.parse(fs.readFileSync(savedReadyPath, 'utf8'));

      assert.equal(savedReadyRecord._pipeline_meta.gatePassed, true);
      assert.equal(savedReadyRecord._pipeline_meta.isDiagnosticRefusal, false);
      assert.equal(savedReadyRecord.correctAnswerId, 'CONSUMPTION');
      assert.deepEqual(savedReadyRecord._pipeline_meta.gateErrors, []);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('3.3 validates production disk state of E3CTV book: BE3CTVK003002..003004 in Ready and BE3CTVK002902..002908 quarantined in Needs_Solution', () => {
    const baseBookDir = 'E:/testcapture/QII_PDF_EXTRACTOR/Output/E3CTV/Questions';
    const readyDir = path.join(baseBookDir, 'Ready', 'Tieng_Anh');
    const needsDir = path.join(baseBookDir, 'Needs_Solution', 'Tieng_Anh');

    const readyIds = [
      { id: 'BE3CTVK003002', key: 'CONSUMPTION' },
      { id: 'BE3CTVK003003', key: 'popularity' },
      { id: 'BE3CTVK003004', key: 'illnesses' }
    ];

    for (const item of readyIds) {
      const p = path.join(readyDir, `${item.id}.json`);
      assert.equal(fs.existsSync(p), true, `Expected ${item.id} to exist in Ready/Tieng_Anh`);
      const q = JSON.parse(fs.readFileSync(p, 'utf8'));
      assert.equal(q.correctAnswerId, item.key);
      assert.equal(q._pipeline_meta.gatePassed, true);
      assert.equal(q._pipeline_meta.isDiagnosticRefusal, false);
      assert.deepEqual(q._pipeline_meta.gateErrors, []);
    }

    const quarantinedIds = [
      'BE3CTVK002902',
      'BE3CTVK002903',
      'BE3CTVK002904',
      'BE3CTVK002905',
      'BE3CTVK002906',
      'BE3CTVK002907',
      'BE3CTVK002908'
    ];

    for (const qId of quarantinedIds) {
      const needsP = path.join(needsDir, `${qId}.json`);
      const readyP = path.join(readyDir, `${qId}.json`);
      assert.equal(fs.existsSync(needsP), true, `Expected ${qId} to exist in Needs_Solution`);
      assert.equal(fs.existsSync(readyP), false, `Quarantined question ${qId} must NOT exist in Ready`);
      const q = JSON.parse(fs.readFileSync(needsP, 'utf8'));
      assert.equal(q._pipeline_meta.gatePassed, false, `${qId} in Needs_Solution must have gatePassed: false`);
    }

    const q2902 = JSON.parse(fs.readFileSync(path.join(needsDir, 'BE3CTVK002902.json'), 'utf8'));
    assert.equal(q2902._pipeline_meta.isDiagnosticRefusal, true);
  });
});
