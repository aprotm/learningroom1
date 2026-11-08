const fs = require('fs');
const path = require('path');
const katex = require('katex');

const examsDir = path.join(__dirname, '..', 'src', 'data', 'exams');

// Build map of all remediated questions from dinh-luong, dinh-tinh, tieng-anh, khoa-hoc
const questionMap = new Map();
const sourceFiles = [
  ...Array.from({ length: 125 }, (_, i) => 'dinh-luong-' + String(i + 1).padStart(2, '0') + '.json'),
  ...Array.from({ length: 69 }, (_, i) => 'dinh-tinh-' + String(i + 1).padStart(2, '0') + '.json'),
  ...Array.from({ length: 80 }, (_, i) => 'tieng-anh-' + String(i + 1).padStart(2, '0') + '.json'),
  'khoa-hoc-01.json',
  'khoa-hoc-02.json',
];

for (const sf of sourceFiles) {
  const p = path.join(examsDir, sf);
  if (!fs.existsSync(p)) continue;
  try {
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    const qs = d.sections ? d.sections.flatMap(s => s.questions || []) : (d.questions || []);
    for (const q of qs) {
      if (q.id) questionMap.set(q.id, q);
    }
  } catch (e) {}
}

console.log('Loaded pristine questions map size:', questionMap.size);

const fullFiles = [
  'hsa-full-01.json',
  'hsa-full-soc-6650.json',
  'hsa-full-en-2434.json',
  'hsa-full-en-3473.json',
  'hsa-full-en-4833.json',
  'hsa-full-en-5655.json',
  'hsa-full-en-5940.json',
  'hsa-full-en-7290.json',
  'hsa-full-en-8691.json',
  'hsa-full-en-9040.json',
];

function extractMath(text) {
  if (!text || typeof text !== 'string') return [];
  const matches = [];
  const blockRegex = /\$\$([\s\S]*?)\$\$/g;
  let m;
  while ((m = blockRegex.exec(text)) !== null) {
    matches.push({ type: 'display', math: m[1] });
  }
  const cleanText = text.replace(blockRegex, ' ');
  const inlineRegex = /\$([^\$]+?)\$/g;
  while ((m = inlineRegex.exec(cleanText)) !== null) {
    matches.push({ type: 'inline', math: m[1] });
  }
  return matches;
}

function checkKatex(math, isDisplay) {
  try {
    katex.renderToString(math, {
      displayMode: isDisplay,
      throwOnError: true,
      strict: false,
    });
    return null;
  } catch (err) {
    return err.message;
  }
}

for (const ff of fullFiles) {
  const p = path.join(examsDir, ff);
  const exam = JSON.parse(fs.readFileSync(p, 'utf8'));
  let replacedCount = 0;
  for (const s of exam.sections || []) {
    if (!s.questions) continue;
    s.questions = s.questions.map(q => {
      if (questionMap.has(q.id)) {
        replacedCount++;
        return JSON.parse(JSON.stringify(questionMap.get(q.id)));
      }
      return q;
    });
  }

  let errors = 0;
  for (const s of exam.sections || []) {
    for (const q of s.questions || []) {
      const texts = [
        q.content || '',
        q.explanation || '',
        ...(q.options ? q.options.map(o => (typeof o === 'string' ? o : o.text || '')) : []),
      ];
      for (const t of texts) {
        for (const m of extractMath(t)) {
          if (checkKatex(m.math, m.type === 'display')) errors++;
        }
      }
    }
  }
  console.log(ff, 'replaced:', replacedCount, 'errors after sync:', errors);
}
