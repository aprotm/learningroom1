const fs = require('fs');
const path = require('path');

// 1. OCR Bank Cache
const ocrDir = 'E:/testcapture/Trich_Xuat_De_Thi_AI';
const ocrCache = new Map();

function getOcrBank(subj, num) {
  const cacheKey = `${subj}___${num}`;
  if (ocrCache.has(cacheKey)) return ocrCache.get(cacheKey);
  const p = path.join(ocrDir, subj, 'De_' + num, `De_${num}_Bank.json`);
  if (fs.existsSync(p)) {
    try {
      const data = JSON.parse(fs.readFileSync(p, 'utf8'));
      ocrCache.set(cacheKey, data);
      return data;
    } catch (e) {
      return null;
    }
  }
  return null;
}

function cleanForMatch(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[\$\.,\s\\\{\}\(\)_]/g, '')
    .replace(/dfrac/g, 'frac')
    .replace(/text/g, '');
}

// Manual overrides for specific ambiguous questions verified by expert review
const MANUAL_OVERRIDES = {
  'dinh-luong-03-q19': 'opt-19-d', // 1 giá trị
  'dinh-luong-03-q31': 'opt-31-d', // 5/6
  'dinh-luong-04-q20': 'opt-20-d', // 3
  'dinh-luong-08-q25': 'opt-25-d', // 6
  'dinh-luong-10-q10': 'opt-10-b', // 1
  'bq-md-De_0001-401303': 'opt-C', // cùng cấp độ
};

function resolveQuestionKey(q, filename) {
  if (MANUAL_OVERRIDES[q.id]) {
    return { targetId: MANUAL_OVERRIDES[q.id], reason: 'MANUAL_OVERRIDE' };
  }

  // 0. Direct match between raw correctAnswerId value and option text
  // e.g. ans is "6" and option text is "6"
  const rawAns = (q.correctAnswerId || '').trim();
  if (rawAns && !rawAns.startsWith('opt-') && q.options && q.options.length > 0) {
    const cleanRaw = cleanForMatch(rawAns);
    const directOpt = q.options.find(o => cleanForMatch(o.text) === cleanRaw);
    if (directOpt) return { targetId: directOpt.id, reason: 'RAW_ANS_TEXT_MATCH' };
  }

  // 1. Try OCR Bank lookup from q.id OR filename
  let subj = null;
  let num = null;
  let qNum = null;

  const mq = (q.id || '').match(/^(dinh-luong|dinh-tinh|khoa-hoc)-(\d+)-(?:q)?(\d+)/);
  if (mq) {
    subj = mq[1] === 'dinh-luong' ? 'Tư duy định lượng' : (mq[1] === 'dinh-tinh' ? 'Tư duy định tính' : 'Khoa học');
    num = String(parseInt(mq[2], 10)).padStart(4, '0');
    qNum = parseInt(mq[3], 10);
  } else {
    const mf = (filename || '').match(/^(dinh-luong|dinh-tinh|khoa-hoc)-(\d+)/);
    if (mf) {
      subj = mf[1] === 'dinh-luong' ? 'Tư duy định lượng' : (mf[1] === 'dinh-tinh' ? 'Tư duy định tính' : 'Khoa học');
      num = String(parseInt(mf[2], 10)).padStart(4, '0');
      qNum = parseInt((q.id.match(/\d+$/) || [])[0], 10);
    } else if ((filename || '').startsWith('hsa-full-en-')) {
      subj = 'Tiếng Anh';
      const enNum = filename.replace('hsa-full-en-', '').replace('.json', '');
      num = enNum.padStart(4, '0');
      qNum = parseInt((q.id.match(/\d+$/) || [])[0], 10);
    }
  }

  if (subj && num && qNum) {
    const ocrData = getOcrBank(subj, num);
    if (ocrData) {
      const ocrQuestions = ocrData.questions || (Array.isArray(ocrData) ? ocrData : []);
      const ocrQ = ocrQuestions.find(item => item.number === qNum || item.questionNumber === qNum || item.id === q.id || item.raw_number === qNum);
      if (ocrQ) {
        const rawCorrect = (ocrQ.correct_option || ocrQ.correctAnswerId || '').trim();
        // Check if rawCorrect is A, B, C, D
        const letterMatch = rawCorrect.match(/^[ABCD]$/i);
        if (letterMatch) {
          const targetLetter = letterMatch[0].toLowerCase();
          const foundOpt = q.options.find(o => o.id.toLowerCase().endsWith('-' + targetLetter) || o.id.toLowerCase() === 'opt-' + targetLetter || o.id.toLowerCase() === targetLetter);
          if (foundOpt) return { targetId: foundOpt.id, reason: 'OCR_LETTER_MATCH' };
        }
        // Match option text
        const cleanRaw = cleanForMatch(rawCorrect);
        const optMatch = q.options.find(o => cleanForMatch(o.text) === cleanRaw);
        if (optMatch) return { targetId: optMatch.id, reason: 'OCR_TEXT_MATCH' };

        // Substring match
        const optSub = q.options.find(o => cleanRaw.includes(cleanForMatch(o.text)) || cleanForMatch(o.text).includes(cleanRaw));
        if (optSub) return { targetId: optSub.id, reason: 'OCR_SUB_MATCH' };

        // Match via ocrQ.options if available
        if (ocrQ.options && Array.isArray(ocrQ.options)) {
          const ocrOptMatch = ocrQ.options.find(oo => cleanForMatch(oo.text) === cleanRaw);
          if (ocrOptMatch && ocrOptMatch.key) {
            const letter = ocrOptMatch.key.toLowerCase();
            const foundOpt = q.options.find(o => o.id.toLowerCase().endsWith('-' + letter) || o.id.toLowerCase() === 'opt-' + letter || o.id.toLowerCase() === letter);
            if (foundOpt) return { targetId: foundOpt.id, reason: 'OCR_OPT_KEY_MATCH' };
          }
        }
      }
    }
  }

  // 2. Value in correctAnswerId (e.g. opt-11-3 -> value 3)
  const valMatch = (q.correctAnswerId || '').match(/^opt-\d+-(.+)$/);
  if (valMatch) {
    const val = valMatch[1].trim();
    if (val.length === 1 && !'abcd.'.includes(val.toLowerCase())) {
      const cleanVal = cleanForMatch(val);
      const optVal = q.options.find(o => cleanForMatch(o.text) === cleanVal);
      if (optVal) return { targetId: optVal.id, reason: 'VALUE_ID_MATCH' };
    }
  }

  // 3. Explanation text analysis
  const expl = q.explanation || '';

  // Look for "Chọn đáp án A", "Chọn A", "Đáp án: A"
  const explLetterMatch = expl.match(/(?:Chọn|Đáp án(?:\s*đúng)?(?:\s*là)?|Do đó chọn|Vậy chọn)\s*:?\s*([ABCD])\b/i);
  if (explLetterMatch) {
    const letter = explLetterMatch[1].toLowerCase();
    const foundOpt = q.options.find(o => o.id.toLowerCase().endsWith('-' + letter) || o.id.toLowerCase() === 'opt-' + letter || o.id.toLowerCase() === letter);
    if (foundOpt) return { targetId: foundOpt.id, reason: 'EXPL_LETTER_MATCH' };
  }

  // Look for ending option text match
  const explEnd = expl.slice(-300);
  const explEndClean = cleanForMatch(explEnd);
  let bestOpt = null;
  let bestLen = 0;
  q.options.forEach(o => {
    const cOpt = cleanForMatch(o.text);
    if (cOpt.length >= 2 && explEndClean.includes(cOpt) && cOpt.length > bestLen) {
      bestOpt = o;
      bestLen = cOpt.length;
    }
  });
  if (bestOpt) return { targetId: bestOpt.id, reason: 'EXPL_TEXT_CONTAINED' };

  return null;
}

function cleanPedagogyExplanation(q) {
  if (q.id === 'dinh-luong-01-q20') {
    q.explanation = "Điều kiện: $xy \\neq 0$.\n\n" +
      "**Ta có:** $x - \\frac{1}{x} = y - \\frac{1}{y} \\Leftrightarrow x - y - \\frac{1}{x} + \\frac{1}{y} = 0 \\Leftrightarrow x - y + \\frac{x - y}{xy} = 0 \\Leftrightarrow (x - y)\\left(1 + \\frac{1}{xy}\\right) = 0$\n\n" +
      "TH 1. $x = y$ thế vào $2y = x^3 + 1$ ta được:\n" +
      "$$x^3 - 2x + 1 = 0 \\Leftrightarrow \\left[\\begin{array}{l} x = 1 \\\\ x = \\dfrac{-1 \\pm \\sqrt{5}}{2} \\text{ (thỏa mãn)} \\end{array}\\right.$$\n\n" +
      "TH 2. $1 + \\frac{1}{xy} = 0 \\Leftrightarrow y = -\\frac{1}{x}$ thế vào $2y = x^3 + 1$ ta được:\n" +
      "$$x^4 + x + 2 = 0 \\Leftrightarrow \\left(x^2 - \\frac{1}{2}\\right)^2 + \\left(x + \\frac{1}{2}\\right)^2 + \\frac{3}{2} = 0 \\text{ (vô nghiệm)}$$\n\n" +
      "Vậy tập nghiệm của hệ phương trình là $S = \\left\\{(1; 1); \\left(\\frac{-1 + \\sqrt{5}}{2}; \\frac{-1 + \\sqrt{5}}{2}\\right); \\left(\\frac{-1 - \\sqrt{5}}{2}; \\frac{-1 - \\sqrt{5}}{2}\\right)\\right\\}$.\n" +
      "Trong đó chỉ có $1$ nghiệm nguyên là $(1; 1)$.\n\n" +
      "**Kết luận:** Hệ có 1 nghiệm nguyên. Chọn đáp án B.";
  } else if (q.id === 'dinh-luong-01-q19' && (q.explanation || '').endsWith('\\left')) {
    q.explanation = q.explanation.replace(/\\Leftrightarrow \\left$/, '') + 
      "$$\\Leftrightarrow \\left[\\begin{array}{l} n = 77 \\text{ (thỏa mãn)} \\\\ n = -78 \\text{ (loại vì } n > 0) \\end{array}\\right.$$\n" +
      "Vậy số hàng cây được trồng là 77.\n\n" +
      "**Kết luận:** Chọn đáp án A.";
  }
}

// 1. Remediate all 23 Exam JSON files
const examsDir = 'src/data/exams';
const examFiles = fs.readdirSync(examsDir).filter(f => f.endsWith('.json'));

let totalExamModified = 0;
let totalExamQuestionsFixed = 0;

examFiles.forEach(file => {
  const filePath = path.join(examsDir, file);
  const exam = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let fileChanged = false;

  const questions = (exam.sections || []).flatMap(s => s.questions || []);
  questions.forEach(q => {
    cleanPedagogyExplanation(q);

    const isMcq = q.options && q.options.length > 0;
    const ans = (q.correctAnswerId || '').trim();
    if (isMcq) {
      const match = q.options.some(o => 
        o.id === ans || 
        o.id.toLowerCase() === ans.toLowerCase() ||
        o.id.replace(/^opt-(?:\d+-)?/, '').toUpperCase() === ans.replace(/^opt-(?:\d+-)?/, '').toUpperCase()
      );
      if (!match) {
        const res = resolveQuestionKey(q, file);
        if (res) {
          q.correctAnswerId = res.targetId;
          fileChanged = true;
          totalExamQuestionsFixed++;
        }
      }
    }
  });

  if (fileChanged) {
    fs.writeFileSync(filePath, JSON.stringify(exam, null, 2), 'utf8');
    totalExamModified++;
    console.log(`[Exam Fixed] ${file}`);
  }
});

console.log(`\nExam Remediation Complete: Fixed ${totalExamQuestionsFixed} questions across ${totalExamModified} exam files.`);

// 2. Remediate question_bank.json
const qbPath = 'src/data/db/question_bank.json';
let qbFixed = 0;
if (fs.existsSync(qbPath)) {
  const qb = JSON.parse(fs.readFileSync(qbPath, 'utf8'));
  qb.forEach(q => {
    cleanPedagogyExplanation(q);

    const isMcq = q.options && q.options.length > 0;
    const ans = (q.correctAnswerId || '').trim();
    if (isMcq) {
      const match = q.options.some(o => 
        o.id === ans || 
        o.id.toLowerCase() === ans.toLowerCase() ||
        o.id.replace(/^opt-(?:\d+-)?/, '').toUpperCase() === ans.replace(/^opt-(?:\d+-)?/, '').toUpperCase()
      );
      if (!match) {
        const res = resolveQuestionKey(q, 'question_bank.json');
        if (res) {
          q.correctAnswerId = res.targetId;
          qbFixed++;
        }
      }
    }
  });
  fs.writeFileSync(qbPath, JSON.stringify(qb, null, 2), 'utf8');
  console.log(`Question Bank Remediation Complete: Fixed ${qbFixed} questions in question_bank.json.`);
}
