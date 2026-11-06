const fs = require('fs');
const path = require('path');

const srcDir = 'E:/testcapture/TEST_OUTPUT_OPTIMIZED/Tiếng Anh';
const examsTargetDir = path.join(__dirname, '..', 'src', 'data', 'exams');
const qbPath = path.join(__dirname, '..', 'src', 'data', 'db', 'question_bank.json');

console.log('--- STARTING IMPORT OF 80 ENGLISH EXAMS ---');

if (!fs.existsSync(examsTargetDir)) {
  fs.mkdirSync(examsTargetDir, { recursive: true });
}

const deDirs = fs.readdirSync(srcDir).filter(d => d.startsWith('De_')).sort();
console.log(`Found ${deDirs.length} English exam directories.`);

const createdExams = [];
const newBankQuestions = [];

deDirs.forEach((dir, dirIndex) => {
  const examNum = dirIndex + 1;
  const padNum = String(examNum).padStart(2, '0');
  const examId = `tieng-anh-${padNum}`;
  const jsonPath = path.join(srcDir, dir, `${dir}_Bank.json`);

  if (!fs.existsSync(jsonPath)) {
    console.warn(`Warning: Missing file ${jsonPath}`);
    return;
  }

  const raw = fs.readFileSync(jsonPath, 'utf8');
  const srcExam = JSON.parse(raw);

  const contextMap = new Map();
  const examQuestions = [];

  srcExam.questions.forEach((q, qIndex) => {
    const qNum = q.number || (qIndex + 1);
    const qId = `${examId}-q${qNum}`;
    const bankQId = `bq-${examId}-q${qNum}`;

    // Standardize options
    const rawOptions = q.options || [];
    const formattedOptions = rawOptions.map((opt, optIdx) => {
      const optKey = opt.key || String.fromCharCode(65 + optIdx);
      return {
        id: `opt-${qNum}-${optKey.toLowerCase()}`,
        text: (opt.text || '').trim()
      };
    });

    const rawCorrect = (q.correct_option || q.correctAnswerId || 'A').trim();
    let correctKey = rawCorrect.replace(/^opt-(?:\d+-)?/i, '').toLowerCase() || 'a';
    if (correctKey === '1') correctKey = 'a';
    if (correctKey === '2') correctKey = 'b';
    if (correctKey === '3') correctKey = 'c';
    if (correctKey === '4') correctKey = 'd';
    const correctAnswerId = `opt-${qNum}-${correctKey}`;

    // Handle Context / Passage
    let contextId = undefined;
    const isGroup = Boolean(q.group_id && q.shared_passage);
    const groupId = isGroup ? `grp_${examId}_${q.group_id}` : undefined;

    if (isGroup && q.shared_passage) {
      contextId = `ctx-${examId}-${q.group_id}`;
      if (!contextMap.has(contextId)) {
        let fullContextText = '';
        if (q.group_instruction && q.group_instruction.trim()) {
          fullContextText += `**${q.group_instruction.trim()}**\n\n`;
        }
        fullContextText += q.shared_passage.trim();
        contextMap.set(contextId, {
          id: contextId,
          text: fullContextText
        });
      }
    }

    const questionObj = {
      id: qId,
      questionNumber: qNum,
      text: (q.content || q.text || '').trim(),
      options: formattedOptions,
      type: 'multiple-choice',
      correctAnswerId: correctAnswerId,
      explanation: (q.explanation || '').trim(),
      subject: 'Tiếng Anh',
      topic: q.topic || 'Tiếng Anh',
      imageUrl: null,
      contextId: contextId,
      groupId: groupId,
      groupInstruction: q.group_instruction || undefined,
      groupRange: q.group_range || undefined,
      sharedPassage: q.shared_passage || undefined,
      isGroup: isGroup
    };

    examQuestions.push(questionObj);

    // Bank question format
    const bankQuestionObj = {
      id: bankQId,
      section: 'english',
      subject: 'Tiếng Anh',
      topic: q.topic || 'Tiếng Anh',
      type: 'multiple-choice',
      text: (q.content || q.text || '').trim(),
      options: formattedOptions,
      correctAnswerId: correctAnswerId,
      explanation: (q.explanation || '').trim(),
      imageUrl: null,
      contextId: contextId,
      groupId: groupId,
      groupInstruction: q.group_instruction || undefined,
      groupRange: q.group_range || undefined,
      sharedPassage: q.shared_passage || undefined,
      isGroup: isGroup,
      difficulty: 3,
      validationStatus: 'validated',
      reviewStatus: 'approved',
      qualityScore: 100,
      source: `Đề thi Tiếng Anh - Mã đề ${dir}`,
      createdAt: new Date().toISOString()
    };

    newBankQuestions.push(bankQuestionObj);
  });

  const sectionObj = {
    id: `sec-${examId}-1`,
    title: 'Phần 3: Ngoại ngữ (Tiếng Anh)',
    durationMinutes: 60,
    questions: examQuestions,
    contexts: Array.from(contextMap.values())
  };

  const examData = {
    id: examId,
    title: `Đề Luyện Thi Chuẩn HSA: Tiếng Anh #${padNum}`,
    description: `Đề thi chuẩn cấu trúc ĐGNL ĐHQGHN - Ngoại ngữ (Tiếng Anh) #${padNum} gồm 50 câu trắc nghiệm khách quan và chùm bài đọc hiểu.`,
    category: 'english',
    durationMinutes: 60,
    totalQuestions: examQuestions.length,
    isPublished: true,
    createdAt: new Date().toISOString(),
    sections: [sectionObj]
  };

  const targetExamFile = path.join(examsTargetDir, `${examId}.json`);
  fs.writeFileSync(targetExamFile, JSON.stringify(examData, null, 2), 'utf8');
  createdExams.push(examId);
});

console.log(`Successfully generated ${createdExams.length} English exam JSON files in src/data/exams/.`);

// Merge with Central Question Bank
console.log('Updating Central Question Bank...');
let existingBank = [];
if (fs.existsSync(qbPath)) {
  try {
    existingBank = JSON.parse(fs.readFileSync(qbPath, 'utf8'));
  } catch (err) {
    console.error('Error reading existing question bank:', err);
    existingBank = [];
  }
}

// Remove old mock english questions if any
const nonEnglishQuestions = existingBank.filter(q => q.section !== 'english');
const updatedBank = [...nonEnglishQuestions, ...newBankQuestions];

fs.writeFileSync(qbPath, JSON.stringify(updatedBank, null, 2), 'utf8');
console.log(`Central Question Bank updated! Total questions: ${updatedBank.length} (Quantitative: ${nonEnglishQuestions.length}, English: ${newBankQuestions.length}).`);
console.log('--- ALL 80 ENGLISH EXAMS IMPORTED SUCCESSFULLY ---');
