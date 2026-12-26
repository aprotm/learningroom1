const test = require('node:test');
const assert = require('node:assert/strict');
const {
  SYSTEM_PROMPT,
  FEW_SHOT_EXEMPLARS,
  SYSTEM_PROMPT_QUALITATIVE,
  SYSTEM_PROMPT_ENGLISH,
  FEW_SHOT_QUALITATIVE,
  FEW_SHOT_ENGLISH,
  detectSubjectMode,
  normalizeOptionLetter,
  sanitizeLegacySubjectData,
  checkAnswerKeyDiscrepancy,
  buildFewShotUserPrompt,
  postProcessExplanation,
  extractAnswerKey,
  validatePedagogicalSolution,
  solveQuestionWithAI
} = require('../scripts/engine/pedagogical_solver_engine');

test('Backwards compatibility: Math SYSTEM_PROMPT and 6 FEW_SHOT_EXEMPLARS remain intact', () => {
  assert.equal(Array.isArray(FEW_SHOT_EXEMPLARS), true);
  assert.equal(FEW_SHOT_EXEMPLARS.length, 6);
  assert.match(SYSTEM_PROMPT, /VĂN PHONG TỰ NHIÊN/i);
  assert.match(SYSTEM_PROMPT, /\*\*Đáp án:\*\*/);

  assert.equal(typeof SYSTEM_PROMPT_QUALITATIVE, 'string');
  assert.equal(typeof SYSTEM_PROMPT_ENGLISH, 'string');
  assert.equal(Array.isArray(FEW_SHOT_QUALITATIVE) && FEW_SHOT_QUALITATIVE.length >= 2, true);
  assert.equal(Array.isArray(FEW_SHOT_ENGLISH) && FEW_SHOT_ENGLISH.length >= 2, true);
});

test('detectSubjectMode classifies QUANTITATIVE, QUALITATIVE, and ENGLISH accurately (including English Đọc hiểu overlap)', () => {
  // Qualitative variants
  assert.equal(detectSubjectMode({ id: 'dinh-tinh-01-q1', sectionId: 'van-hoc' }), 'QUALITATIVE');
  assert.equal(detectSubjectMode({ id: 'BDTK0001', subject: 'Tu_Duy_Dinh_Tinh', category: 'De_Tong_Hop' }), 'QUALITATIVE');
  assert.equal(detectSubjectMode({ subject: 'Ngữ văn', topic: 'Đọc hiểu' }), 'QUALITATIVE');
  assert.equal(detectSubjectMode({ subject: 'Tiếng Việt', topic: 'Chính tả' }), 'QUALITATIVE');
  assert.equal(detectSubjectMode({ subject: 'Văn học' }), 'QUALITATIVE');
  assert.equal(detectSubjectMode({ category: 'qualitative' }), 'QUALITATIVE');

  // English variants (MUST beat QUALITATIVE even when topic === 'Đọc hiểu')
  assert.equal(detectSubjectMode({ id: 'tieng-anh-01-q31', subject: 'Tiếng Anh', topic: 'Đọc hiểu' }), 'ENGLISH');
  assert.equal(detectSubjectMode({ sectionId: 'tieng-anh' }), 'ENGLISH');
  assert.equal(detectSubjectMode({ subject: 'Tieng_Anh', category: 'english' }), 'ENGLISH');
  assert.equal(detectSubjectMode({ text: 'Mark the letter A, B, C, or D on your answer sheet to indicate the correct answer.' }), 'ENGLISH');
  assert.equal(detectSubjectMode({ text: 'Read the following passage and mark the letter A, B, C, or D.' }), 'ENGLISH');
  assert.equal(detectSubjectMode({ text: 'Dialogue arrangement: Choose the best order.' }), 'ENGLISH');
  assert.equal(detectSubjectMode({ text: 'Choose A, B, C or D to indicate the sentence closest in meaning.' }), 'ENGLISH');

  // Quantitative default
  assert.equal(detectSubjectMode({ id: 'toan-01-q1', subject: 'Toán học' }), 'QUANTITATIVE');
  assert.equal(detectSubjectMode({ type: 'short_answer', text: 'Tính tích phân từ 0 đến 1 của x^2 dx.' }), 'QUANTITATIVE');
  assert.equal(detectSubjectMode({}), 'QUANTITATIVE');
});

test('normalizeOptionLetter converts legacy option IDs cleanly and leaves numeric answers null', () => {
  assert.equal(normalizeOptionLetter('opt-26-c'), 'C');
  assert.equal(normalizeOptionLetter('opt-1-a'), 'A');
  assert.equal(normalizeOptionLetter('opt_12_d'), 'D');
  assert.equal(normalizeOptionLetter('B'), 'B');
  assert.equal(normalizeOptionLetter('a.'), 'A');
  assert.equal(normalizeOptionLetter('1513'), null);
  assert.equal(normalizeOptionLetter(''), null);
  assert.equal(normalizeOptionLetter(null), null);
});

test('buildFewShotUserPrompt injects sharedPassage metadata, normalizes option letters, and routes subject prompts', () => {
  const englishReadingQ = {
    id: 'tieng-anh-01-q31',
    type: 'multiple-choice',
    subject: 'Tiếng Anh',
    topic: 'Đọc hiểu',
    groupRange: '31-35',
    groupInstruction: 'Read the passage carefully and choose the best answer.',
    passageTitle: 'Urban Heat Islands',
    sharedPassage: 'Urban green spaces cool cities noticeably during heatwaves by providing shade.',
    text: 'According to the passage, how do urban green spaces cool cities?',
    options: [
      { id: 'opt-31-a', text: 'By providing shade' },
      { id: 'opt-31-b', text: 'By increasing traffic' },
      { id: 'opt-31-c', text: 'By building skyscrapers' },
      { id: 'opt-31-d', text: 'By heating rivers' }
    ]
  };

  const promptEn = buildFewShotUserPrompt(englishReadingQ);
  assert.match(promptEn, /\[NGỮ LIỆU ĐỌC HIỂU \/ ĐOẠN TRÍCH CHUNG\]/);
  assert.match(promptEn, /Phạm vi câu hỏi: 31-35/);
  assert.match(promptEn, /Yêu cầu chung: Read the passage carefully/);
  assert.match(promptEn, /Tiêu đề: Urban Heat Islands/);
  assert.match(promptEn, /Urban green spaces cool cities noticeably/);
  assert.match(promptEn, /A\. By providing shade/);
  assert.match(promptEn, /B\. By increasing traffic/);
  assert.match(promptEn, /TIẾNG ANH - THỰC CHIẾN CÔ ĐỌNG/);

  const qualPrompt = buildFewShotUserPrompt({
    id: 'BDTK0005',
    subject: 'Tu_Duy_Dinh_Tinh',
    type: 'trắc nghiệm',
    passage: 'Mùa thu năm ấy lá vàng rơi đầy sân trường cũ.',
    question: 'Hình ảnh nào mở đầu đoạn trích?',
    options: [
      { label: 'A', text: 'Lá vàng rơi đầy sân trường cũ' },
      { label: 'B', text: 'Cơn mưa rào mùa hạ' }
    ]
  });
  assert.match(qualPrompt, /TƯ DUY ĐỊNH TÍNH - THỰC CHIẾN CÔ ĐỌNG/);
  assert.match(qualPrompt, /\[NGỮ LIỆU ĐỌC HIỂU \/ ĐOẠN TRÍCH CHUNG\]/);
  assert.match(qualPrompt, /Mùa thu năm ấy lá vàng rơi đầy sân trường cũ/);
  assert.match(qualPrompt, /A\. Lá vàng rơi đầy sân trường cũ/);
});

test('sanitizeLegacySubjectData strips OCR stars, empty option lines, fake Math boilerplate, English (1)-(4) suffixes, syncs passage, and preserves opt-X-y IDs when preserveIds=true', () => {
  const dirtyEnglishQ = {
    id: 'tieng-anh-01-q15',
    type: 'multiple-choice',
    subject: 'Tiếng Anh',
    sharedPassage: 'Reading passage about school deadlines.',
    text: 'Mark the letter A, B, C, or D on your answer sheet...',
    options: [
      { id: 'opt-15-a', text: 'You have to hand it in tomorrow (1)' },
      { id: 'opt-15-b', text: 'You can keep it forever (2)' },
      { id: 'opt-15-c', text: 'You must ignore it (3)' },
      { id: 'opt-15-d', text: 'You did it yesterday (4)' }
    ],
    correctAnswerId: 'opt-15-a',
    explanation: `**Phương pháp:**
- Phân tích dữ kiện đề bài, áp dụng định lí và công thức liên quan.
- Áp dụng các tính chất, công thức trọng tâm và phương pháp giải nhanh.

**Lời giải:**
- **Phương án A:** ** ** ** ** Động từ khuyết thiếu "have to" diễn tả sự bắt buộc phải nộp bài vào ngày mai.
- **Phương án B:** ** ** ** **
- **Phương án C:** ** ** ** **
** ** ** ** **

**Kết luận:** **
- Đáp án: Chọn A.`
  };

  const sanitizedKeepIds = sanitizeLegacySubjectData(dirtyEnglishQ, { preserveIds: true });
  assert.equal(sanitizedKeepIds.options[0].id, 'opt-15-a');
  assert.equal(sanitizedKeepIds.options[0].text, 'You have to hand it in tomorrow');
  assert.equal(sanitizedKeepIds.options[1].text, 'You can keep it forever');
  assert.equal(sanitizedKeepIds.options[2].text, 'You must ignore it');
  assert.equal(sanitizedKeepIds.options[3].text, 'You did it yesterday');
  assert.equal(sanitizedKeepIds.correctAnswerId, 'opt-15-a');
  assert.equal(sanitizedKeepIds.passage, 'Reading passage about school deadlines.');

  assert.doesNotMatch(sanitizedKeepIds.explanation, /\*\* \*\*/);
  assert.doesNotMatch(sanitizedKeepIds.explanation, /áp dụng định lí và công thức liên quan/i);
  assert.doesNotMatch(sanitizedKeepIds.explanation, /công thức trọng tâm và phương pháp giải nhanh/i);
  assert.doesNotMatch(sanitizedKeepIds.explanation, /\*\*Phương pháp:\*\*/i);
  assert.doesNotMatch(sanitizedKeepIds.explanation, /\*\*Phương án B:\*\*/);
  assert.match(sanitizedKeepIds.explanation, /\*\*Phương án A:\*\* Động từ khuyết thiếu/);
  assert.doesNotMatch(sanitizedKeepIds.explanation, /\*\*Kết luận:\*\* \*\*/);

  // When preserveIds: false, normalize option IDs & correctAnswerId
  const sanitizedNormIds = sanitizeLegacySubjectData(dirtyEnglishQ, { preserveIds: false });
  assert.equal(sanitizedNormIds.options[0].id, 'A');
  assert.equal(sanitizedNormIds.correctAnswerId, 'A');

  // Reverse passage -> sharedPassage sync for legacy BDTK format
  const bdtkSample = {
    id: 'BDTK0001',
    subject: 'Tu_Duy_Dinh_Tinh',
    passage: 'Đoạn trích thơ văn mẫu.',
    explanation: '**boldA** **boldB** là từ ghép.\n\n**Đáp án:** A'
  };
  const syncedBdtk = sanitizeLegacySubjectData(bdtkSample);
  assert.equal(syncedBdtk.sharedPassage, 'Đoạn trích thơ văn mẫu.');
  // Ensures real adjacent bold markdown tokens are not corrupted
  assert.match(syncedBdtk.explanation, /\*\*boldA\*\* \*\*boldB\*\*/);
});

test('postProcessExplanation strips ** ** ** ** OCR artifacts safely', () => {
  const cleaned = postProcessExplanation(
    '- Từ "chân thành" biểu thị thái độ đúng mực ** ** ** ** và phù hợp ngữ cảnh.\n- **Phương án B:** ** ** ** **\n\n**Đáp án:** A',
    { id: 'dinh-tinh-01-q2', sectionId: 'van-hoc', type: 'multiple-choice' }
  );
  assert.doesNotMatch(cleaned, /\*\* \*\*/);
  assert.doesNotMatch(cleaned, /\*\*Phương án B:\*\*/);
  assert.match(cleaned, /\*\*Đáp án:\*\* A$/);
});

test('validatePedagogicalSolution validates QUALITATIVE & ENGLISH solutions and rejects OCR garbage / Math boilerplate', () => {
  const qualQ = { id: 'dinh-tinh-02-q5', sectionId: 'van-hoc', type: 'multiple-choice' };
  const engQ = { id: 'tieng-anh-03-q12', subject: 'Tiếng Anh', type: 'multiple-choice' };

  // All FEW_SHOT_QUALITATIVE and FEW_SHOT_ENGLISH exemplars must pass Gate 8 cleanly
  for (const ex of FEW_SHOT_QUALITATIVE) {
    const res = validatePedagogicalSolution(ex.solution, qualQ);
    assert.equal(res.valid, true, `Exemplar "${ex.topic}" failed: ${res.violations.join('; ')}`);
    assert.equal(res.warnings.length, 0);
  }
  for (const ex of FEW_SHOT_ENGLISH) {
    const res = validatePedagogicalSolution(ex.solution, engQ);
    assert.equal(res.valid, true, `Exemplar "${ex.topic}" failed: ${res.violations.join('; ')}`);
    assert.equal(res.warnings.length, 0);
  }

  // Alternative valid conclusion "- Đáp án: Chọn B."
  const altValid = validatePedagogicalSolution(
    '- Bằng chứng trong đoạn 2 nêu rõ nguyên nhân là biến đổi khí hậu toàn cầu, không phải do hoạt động núi lửa.\n- Đáp án: Chọn B.',
    qualQ
  );
  assert.equal(altValid.valid, true);

  // Reject OCR ** ** ** **
  const badOcr = validatePedagogicalSolution(
    '- Giải thích chi tiết đủ độ dài tối thiểu bốn mươi ký tự ** ** ** **.\n\n**Đáp án:** C',
    qualQ
  );
  assert.equal(badOcr.valid, false);
  assert.equal(badOcr.violations.some(v => v.includes('OCR')), true);

  // Reject fake Math boilerplate
  const badMathBoiler = validatePedagogicalSolution(
    '- Phân tích dữ kiện đề bài, áp dụng định lí và công thức liên quan để chọn từ phù hợp.\n\n**Đáp án:** A',
    engQ
  );
  assert.equal(badMathBoiler.valid, false);
  assert.equal(badMathBoiler.violations.some(v => v.includes('văn mẫu môn Toán')), true);

  const badSgkBoiler = validatePedagogicalSolution(
    '- Theo công thức bản chất SGK, ta phân tích câu hỏi đọc hiểu trên dựa vào mạch văn bản.\n\n**Đáp án:** D',
    qualQ
  );
  assert.equal(badSgkBoiler.valid, false);

  // Reject AI slop & emoji
  const badEmoji = validatePedagogicalSolution(
    '- Trong bài đọc, câu thứ hai khẳng định rõ lợi ích kinh tế của du lịch xanh 🎯.\n\n**Đáp án:** B',
    engQ
  );
  assert.equal(badEmoji.valid, false);

  // Reject truncated short body (< 40 chars)
  const tooShort = validatePedagogicalSolution('- Chọn luôn đáp án đúng.\n\n**Đáp án:** A', qualQ);
  assert.equal(tooShort.valid, false);

  // Reject missing/ambiguous answer conclusion
  const ambiguousAns = validatePedagogicalSolution(
    '- Phân tích ngữ cảnh cho thấy từ đồng nghĩa phù hợp nhất trong đoạn văn là lựa chọn mang sắc thái tích cực.\n\n**Đáp án:** A hoặc B',
    engQ
  );
  assert.equal(ambiguousAns.valid, false);
});

test('checkAnswerKeyDiscrepancy catches legacy answer mismatch on tieng-anh-01-q26 (Fansipan)', () => {
  const tiengAnh01Q26 = {
    id: 'tieng-anh-01-q26',
    type: 'multiple-choice',
    subject: 'Tiếng Anh',
    text: 'Choose A, B, C or D to indicate the sentence that is closest in meaning to the original sentence: Fansipan is the highest mountain in the Indochinese Peninsula.',
    options: [
      { id: 'opt-26-a', text: 'There are some mountains in the Indochinese Peninsula higher than Fansipan (1)' },
      { id: 'opt-26-b', text: 'The Indochinese Peninsula includes one of the highest mountains in the world (2)' },
      { id: 'opt-26-c', text: 'Fansipan is the exclusive mountain in the Indochinese Peninsula (3)' },
      { id: 'opt-26-d', text: 'No mountains in the Indochinese Peninsula are higher than Fansipan (4)' }
    ],
    correctAnswerId: 'opt-26-c'
  };

  const aiCorrectedExplanation = `- Câu gốc dùng so sánh nhất: "Fansipan is the highest mountain in the Indochinese Peninsula" (Fansipan là ngọn núi cao nhất ở bán đảo Đông Dương).
- Cấu trúc tương đương dạng phủ định: "No mountains in the Indochinese Peninsula are higher than Fansipan" (Không ngọn núi nào ở bán đảo Đông Dương cao hơn Fansipan). Phương án C ("exclusive" = duy nhất) bị sai nghĩa hoàn toàn.

**Đáp án:** D`;

  assert.equal(extractAnswerKey(aiCorrectedExplanation, tiengAnh01Q26.type), 'D');
  const mismatch = checkAnswerKeyDiscrepancy(tiengAnh01Q26, aiCorrectedExplanation);
  assert.equal(mismatch.hasMismatch, true);
  assert.equal(mismatch.originalKey, 'C');
  assert.equal(mismatch.aiInferredKey, 'D');
  assert.equal(typeof mismatch.detectedAt, 'string');

  const matching = checkAnswerKeyDiscrepancy({ ...tiengAnh01Q26, correctAnswerId: 'opt-26-d' }, aiCorrectedExplanation);
  assert.equal(matching.hasMismatch, false);
  assert.equal(matching.originalKey, 'D');
  assert.equal(matching.aiInferredKey, 'D');
});

test('solveQuestionWithAI routes subject prompts dynamically and returns subjectMode + keyMismatchSuspect', async () => {
  let capturedSystemPrompt = '';
  let capturedUserPrompt = '';

  const mockKeyPool = {
    async callGeminiWithRetry({ prompt, systemInstruction }) {
      capturedUserPrompt = prompt;
      capturedSystemPrompt = systemInstruction;
      return `- Cấu trúc so sánh nhất chuyển sang so sánh hơn phủ định: "No mountains ... are higher than Fansipan" đồng nghĩa với "Fansipan is the highest mountain...".
- Tạm dịch: Không ngọn núi nào ở bán đảo Đông Dương cao hơn Fansipan. Loại C vì "exclusive" nghĩa là duy nhất.

**Đáp án:** D`;
    },
    rotateKey() {}
  };

  const q26 = {
    id: 'tieng-anh-01-q26',
    type: 'multiple-choice',
    subject: 'Tiếng Anh',
    text: 'Mark the letter A, B, C, or D: Fansipan is the highest mountain in the Indochinese Peninsula.',
    options: [
      { id: 'opt-26-a', text: 'Option A' },
      { id: 'opt-26-b', text: 'Option B' },
      { id: 'opt-26-c', text: 'Option C' },
      { id: 'opt-26-d', text: 'Option D' }
    ],
    correctAnswerId: 'opt-26-c'
  };

  const res = await solveQuestionWithAI(q26, mockKeyPool);
  assert.equal(capturedSystemPrompt, SYSTEM_PROMPT_ENGLISH);
  assert.match(capturedUserPrompt, /TIẾNG ANH - THỰC CHIẾN CÔ ĐỌNG/);
  assert.equal(res.subjectMode, 'ENGLISH');
  assert.equal(res.inferredKey, 'D');
  assert.equal(res.keyMismatchSuspect.hasMismatch, true);
  assert.equal(res.keyMismatchSuspect.originalKey, 'C');
  assert.equal(res.keyMismatchSuspect.aiInferredKey, 'D');
});
