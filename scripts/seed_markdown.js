const fs = require('fs');
const path = require('path');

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
let bank = [];
if (fs.existsSync(DB_FILE)) {
  bank = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}
const existingIds = new Set(bank.map(q => q.id));

const mdFiles = [
  { p: 'E:/testcapture/Trich_Xuat_De_Thi_AI/Tư duy định tính/De_0001/De_0001_Bank.md', name: 'De_0001_DinhTinh', sec: 'qualitative', sub: 'Ngữ văn' },
  { p: 'E:/testcapture/Trich_Xuat_De_Thi_AI/Tiếng Anh/De_0001/De_0001_Bank.md', name: 'De_0001_TiengAnh', sec: 'english', sub: 'Tiếng Anh' }
];

let added = 0;
for (const item of mdFiles) {
  if (fs.existsSync(item.p)) {
    const content = fs.readFileSync(item.p, 'utf-8');
    const blocks = parseExamMarkdown(content);
    console.log(`Parsed ${blocks.length} blocks from ${item.name}`);

    for (const block of blocks) {
      if (block.type === 'group') {
        const totalSub = block.questions.length;
        block.questions.forEach((subQ, idx) => {
          const qId = `bq-md-${item.name}-${subQ.id || ('gq-' + (idx + 1))}`;
          if (!existingIds.has(qId)) {
            bank.push({
              id: qId,
              section: item.sec,
              subject: item.sub,
              type: subQ.options.length > 0 ? 'multiple-choice' : 'fill-in-the-blank',
              text: subQ.content,
              options: subQ.options.map((o, oIdx) => ({
                id: `opt-${o.key || String.fromCharCode(65 + oIdx)}`,
                text: o.text
              })),
              correctAnswerId: subQ.correct_option ? (subQ.correct_option.startsWith('opt-') ? subQ.correct_option : `opt-${subQ.correct_option}`) : '',
              explanation: subQ.explanation,
              groupId: block.group_id,
              groupInstruction: block.group_instruction,
              groupRange: block.group_range,
              groupOrder: idx + 1,
              groupTotal: totalSub,
              isGroup: true,
              sharedPassage: block.shared_passage,
              source: item.name,
              createdAt: new Date().toISOString()
            });
            existingIds.add(qId);
            added++;
          }
        });
      } else {
        const single = block.data;
        const qId = `bq-md-${item.name}-${single.id || ('sq-' + single.number)}`;
        if (!existingIds.has(qId)) {
          bank.push({
            id: qId,
            section: item.sec,
            subject: item.sub,
            type: single.options.length > 0 ? 'multiple-choice' : 'fill-in-the-blank',
            text: single.content,
            options: single.options.map((o, oIdx) => ({
              id: `opt-${o.key || String.fromCharCode(65 + oIdx)}`,
              text: o.text
            })),
            correctAnswerId: single.correct_option ? (single.correct_option.startsWith('opt-') ? single.correct_option : `opt-${single.correct_option}`) : '',
            explanation: single.explanation,
            isGroup: false,
            source: item.name,
            createdAt: new Date().toISOString()
          });
          existingIds.add(qId);
          added++;
        }
      }
    }
  }
}

fs.writeFileSync(DB_FILE, JSON.stringify(bank, null, 2), 'utf-8');
console.log(`Successfully seeded ${added} questions (including atomic groups) into Question Bank! Total in Bank: ${bank.length}`);
