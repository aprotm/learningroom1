const fs = require('fs');
const path = require('path');

function resolveCorrectAnswerId(rawAnswer, options) {
  if (!rawAnswer) return '';
  const trimmed = rawAnswer.trim();
  if (!options || options.length === 0) return trimmed;

  // 1. Direct match with option.id (e.g. "opt-C")
  const directMatch = options.find(
    (o) => o.id.toLowerCase() === trimmed.toLowerCase() || o.id.toLowerCase() === `opt-${trimmed.toLowerCase()}`
  );
  if (directMatch) return directMatch.id;

  // 2. Match letter keys A, B, C, D
  const keyOnlyMatch = trimmed.match(/^[(\[]?([A-D])[)\].:]?$/i);
  if (keyOnlyMatch) {
    const key = keyOnlyMatch[1].toUpperCase();
    const opt = options.find((o) => o.id.toUpperCase() === `OPT-${key}`);
    if (opt) return opt.id;
  }

  // 3. Match prefix like "C. Unspoilt"
  const prefixMatch = trimmed.match(/^[(\[]?([A-D])[)\].:\s-]+/i);
  if (prefixMatch) {
    const pKey = prefixMatch[1].toUpperCase();
    const pOpt = options.find((o) => o.id.toUpperCase() === `OPT-${pKey}`);
    if (pOpt) return pOpt.id;
  }

  // 4. Match option text
  const cleanStr = (s) =>
    (s || '')
      .toLowerCase()
      .replace(/\(\d+\)/g, '')
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”]/g, '')
      .trim();

  const normRaw = cleanStr(trimmed);
  if (normRaw.length > 0) {
    const textMatch = options.find((o) => {
      const normOpt = cleanStr(o.text);
      return normOpt === normRaw || normOpt.includes(normRaw) || normRaw.includes(normOpt);
    });
    if (textMatch) return textMatch.id;
  }

  return trimmed.startsWith('opt-') ? trimmed : `opt-${trimmed}`;
}

function parseSingleQuestionBlock(text, headingPrefix = '###') {
  const regex = new RegExp(`^${headingPrefix}\\s+Câu\\s+(\\d+)(?:\\s+\\[ID:\\s*([^\\]]+)\\])?`, 'm');
  const headerMatch = text.match(regex);
  if (!headerMatch) return null;

  const number = parseInt(headerMatch[1], 10);
  const id = headerMatch[2] || '';
  const contentAfterHeader = text.replace(regex, '').trim();

  let content = contentAfterHeader;
  let explanation = '';
  let correctOption = '';

  const explSplit = content.split(/\*Lời giải chi tiết:\*\s*\n?/);
  if (explSplit.length > 1) {
    content = explSplit[0];
    explanation = explSplit[1].trim();
  }

  const ansMatch = content.match(/\*\*Đáp án đúng:\*\*\s*`([^`]+)`/);
  if (ansMatch) {
    correctOption = ansMatch[1].trim();
    content = content.replace(ansMatch[0], '').trim();
  }

  const options = [];
  const optionRegex = /-\s+\*\*([A-D])\.\*\*\s+(.*)/g;
  let optMatch;
  while ((optMatch = optionRegex.exec(content)) !== null) {
    options.push({
      key: optMatch[1],
      text: optMatch[2].trim()
    });
  }

  const cleanContent = content.replace(/-\s+\*\*([A-D])\.\*\*\s+.*(\n|$)/g, '').trim();

  return {
    id,
    number,
    content: cleanContent,
    options,
    correct_option: correctOption,
    explanation
  };
}

function parseExamMarkdown(mdContent) {
  const blocks = [];
  const normalized = mdContent.replace(/\r\n/g, '\n');
  const rawSections = normalized.split(/\n\s*---\s*\n/);

  for (const section of rawSections) {
    let trimmed = section.trim();
    if (!trimmed) continue;
    trimmed = trimmed.replace(/^#\s+[^\n]+\n+/, '').trim();
    if (!trimmed) continue;

    const groupMatch = trimmed.match(/:::question-group(?:\s+\[(.*?)\])?\s*\n([\s\S]*?)(?:\n\s*:::|$)/);
    if (groupMatch) {
      const metaStr = groupMatch[1] || '';
      const groupBody = groupMatch[2];
      const idMatch = metaStr.match(/id=([^\s\]]+)/);
      const rangeMatch = metaStr.match(/range=([^\s\]]+)/);

      const passageLines = [];
      const nonPassageLines = [];
      const lines = groupBody.split('\n');
      let inPassage = false;
      let instruction = '';

      for (const line of lines) {
        if (line.trim().startsWith('>')) {
          inPassage = true;
          passageLines.push(line.replace(/^\s*>\s?/, ''));
        } else if (!inPassage && line.trim().startsWith('**') && line.trim().endsWith('**')) {
          instruction = line.trim().replace(/^\*\*|\*\*$/g, '');
        } else {
          nonPassageLines.push(line);
        }
      }

      const passage = passageLines.join('\n').trim();
      const questionsText = nonPassageLines.join('\n');
      const rawSubQuestions = questionsText.split(/(?=####\s+Câu\s+\d+)/);
      const subQuestions = [];

      for (const rawSub of rawSubQuestions) {
        if (!rawSub.trim()) continue;
        const qObj = parseSingleQuestionBlock(rawSub, '####');
        if (qObj) subQuestions.push(qObj);
      }

      blocks.push({
        type: 'group',
        group_id: idMatch ? idMatch[1] : `grp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        group_range: rangeMatch ? rangeMatch[1] : '',
        group_instruction: instruction,
        shared_passage: passage,
        questions: subQuestions
      });
    } else if (trimmed.includes('### Câu')) {
      const qObj = parseSingleQuestionBlock(trimmed, '###');
      if (qObj) {
        blocks.push({
          type: 'single',
          data: qObj
        });
      }
    }
  }
  return blocks;
}

const DB_FILE = path.join(process.cwd(), 'src', 'data', 'db', 'question_bank.json');
const allBankQuestions = [];
const seenIds = new Set();

const baseDir = 'E:/testcapture/Trich_Xuat_De_Thi_AI';

function findMdFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(findMdFiles(fullPath));
    } else if (file.endsWith('.md') && !file.includes('HUONG_DAN')) {
      results.push(fullPath);
    }
  }
  return results;
}

const mdFiles = findMdFiles(baseDir);
console.log(`Found ${mdFiles.length} markdown exam files to import.`);

for (const filePath of mdFiles) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const relative = path.relative(baseDir, filePath).replace(/\\/g, '/');
    let section = 'quantitative';
    let subject = 'Toán học';

    if (relative.includes('Tiếng Anh') || relative.includes('Tieng Anh')) {
      section = 'english';
      subject = 'Tiếng Anh';
    } else if (relative.includes('định tính') || relative.includes('dinh tinh')) {
      section = 'qualitative';
      subject = 'Ngữ văn';
    } else if (relative.includes('khoa học') || relative.includes('khoa hoc')) {
      section = 'science';
      subject = 'Khoa học';
    }

    const examName = path.basename(path.dirname(filePath));
    const blocks = parseExamMarkdown(content);

    for (const block of blocks) {
      if (block.type === 'group') {
        const totalSub = block.questions.length;
        block.questions.forEach((subQ, idx) => {
          const qId = `bq-md-${examName}-${subQ.id || ('gq-' + (idx + 1))}`;
          if (!seenIds.has(qId)) {
            seenIds.add(qId);
            const opts = subQ.options.map((o, oIdx) => ({
              id: `opt-${o.key || String.fromCharCode(65 + oIdx)}`,
              text: o.text
            }));
            const resolvedCorrect = resolveCorrectAnswerId(subQ.correct_option, opts);

            allBankQuestions.push({
              id: qId,
              section,
              subject,
              type: subQ.options.length > 0 ? 'multiple-choice' : 'fill-in-the-blank',
              text: subQ.content,
              options: opts,
              correctAnswerId: resolvedCorrect,
              explanation: subQ.explanation,
              groupId: block.group_id,
              groupInstruction: block.group_instruction,
              groupRange: block.group_range,
              groupOrder: idx + 1,
              groupTotal: totalSub,
              isGroup: true,
              sharedPassage: block.shared_passage,
              source: `Đề thi: ${examName}`,
              createdAt: new Date().toISOString()
            });
          }
        });
      } else {
        const single = block.data;
        const qId = `bq-md-${examName}-${single.id || ('sq-' + single.number)}`;
        if (!seenIds.has(qId)) {
          seenIds.add(qId);
          const opts = single.options.map((o, oIdx) => ({
            id: `opt-${o.key || String.fromCharCode(65 + oIdx)}`,
            text: o.text
          }));
          const resolvedCorrect = resolveCorrectAnswerId(single.correct_option, opts);

          allBankQuestions.push({
            id: qId,
            section,
            subject,
            type: single.options.length > 0 ? 'multiple-choice' : 'fill-in-the-blank',
            text: single.content,
            options: opts,
            correctAnswerId: resolvedCorrect,
            explanation: single.explanation,
            isGroup: false,
            source: `Đề thi: ${examName}`,
            createdAt: new Date().toISOString()
          });
        }
      }
    }
  } catch (err) {
    console.error(`Error processing ${filePath}:`, err);
  }
}

// 2. Also import Math OCR JSON files
const mathFiles = [
  { p: 'E:/testcapture/Trich_Xuat_De_Thi_AI/Tư duy định lượng/De_0001/De_0001_Bank.json', name: 'De_0001' },
  { p: 'E:/testcapture/Trich_Xuat_De_Thi_AI/Tư duy định lượng/De_0002/De_0002_Bank.json', name: 'De_0002' },
  { p: 'E:/testcapture/Trich_Xuat_De_Thi_AI/Tư duy định lượng/De_0003/De_0003_Bank.json', name: 'De_0003' },
  { p: 'E:/testcapture/Trich_Xuat_De_Thi_AI/_DRAFT_TEST/Tư duy định lượng/De_0006/De_0006_Bank.json', name: 'De_0006' }
];

for (const item of mathFiles) {
  if (fs.existsSync(item.p)) {
    const list = JSON.parse(fs.readFileSync(item.p, 'utf-8'));
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      const qId = `bq-math-${item.name}-${q.id || (i + 1)}`;
      if (!seenIds.has(qId)) {
        seenIds.add(qId);
        const isFillIn = !q.options || !Array.isArray(q.options) || q.options.length === 0;
        let opts = isFillIn ? undefined : q.options.map((o, oIdx) => ({
          id: `opt-${o.key || String.fromCharCode(65 + oIdx)}`,
          text: o.text || o.content || ''
        }));
        let rawCorrect = q.correct_option || q.correctAnswerId || '';
        let resolvedCorrect = resolveCorrectAnswerId(rawCorrect, opts);

        let content = q.content || q.text || '';
        if (content.includes('Images/')) {
          content = content.replace(/\]\(Images\//g, `](/exams/${item.name}/Images/`);
        }
        let explanation = q.explanation || '';
        if (explanation.includes('Images/')) {
          explanation = explanation.replace(/\]\(Images\//g, `](/exams/${item.name}/Images/`);
        }

        allBankQuestions.push({
          id: qId,
          section: 'quantitative',
          subject: 'Toán học',
          type: isFillIn ? 'fill-in-the-blank' : 'multiple-choice',
          text: content,
          options: opts,
          correctAnswerId: resolvedCorrect,
          explanation,
          source: `Đề thi: ${item.name}`,
          createdAt: new Date().toISOString()
        });
      }
    }
  }
}

fs.writeFileSync(DB_FILE, JSON.stringify(allBankQuestions, null, 2), 'utf-8');
console.log(`\n🎉 REBUILD COMPLETE! Total questions in bank: ${allBankQuestions.length}`);
console.log(`Questions with resolved answer: ${allBankQuestions.filter(q => q.correctAnswerId).length}`);
