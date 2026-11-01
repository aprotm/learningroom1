const fs = require('fs');
const exam = JSON.parse(fs.readFileSync('E:/testcapture/hsa_math_6965_prod.json', 'utf8'));

console.log('Exam title:', exam.title);
const questions = exam.sections ? exam.sections[0].questions : exam.questions;
console.log('Total questions:', questions.length);

const defects = [];
questions.forEach((q, idx) => {
  const qNum = q.questionNumber || (idx + 1);
  const issues = [];
  const stem = q.text || '';
  
  // check for bare rac{
  if (/(?<![fF\\])rac\{/.test(stem)) issues.push('stem has bare rac{');
  if (q.options) {
    q.options.forEach((opt, oIdx) => {
      const optText = opt.text || '';
      if (/(?<![fF\\])rac\{/.test(optText)) issues.push('opt ' + oIdx + ' has bare rac{');
    });
  }
  
  // check for \night or \nightarrow
  if (/\\night\b/.test(stem)) issues.push('stem has \\night');
  if (/\\nightarrow\b/.test(stem)) issues.push('stem has \\nightarrow');
  
  // check for \( or \)
  if (/\\\(|\\\)/.test(stem)) issues.push('stem has \\( or \\)');
  if (q.options) {
    q.options.forEach((opt, oIdx) => {
      const optText = opt.text || '';
      if (/\\\(|\\\)/.test(optText)) issues.push('opt ' + oIdx + ' has \\( or \\)');
    });
  }

  // check for missing images if stem mentions 'hình vẽ' or 'hình bên'
  if (/hình (?:vẽ|bên|dưới)/i.test(stem) && !q.imageUrl && !/!\[/.test(stem)) {
    issues.push('mentions figure/image but imageUrl is missing');
  }

  // check for bare \frac outside math delimiters
  const withoutMath = stem.replace(/\$\$[\s\S]*?\$\$/g, '').replace(/\$[^\$]+?\$/g, '');
  if (/\\(?:frac|dfrac)\{/.test(withoutMath)) {
    issues.push('stem has bare \\frac outside math delimiters');
  }

  // check options for bare \frac outside math delimiters
  if (q.options) {
    q.options.forEach((opt, oIdx) => {
      const optText = opt.text || '';
      const optWithoutMath = optText.replace(/\$\$[\s\S]*?\$\$/g, '').replace(/\$[^\$]+?\$/g, '');
      if (/\\(?:frac|dfrac)\{/.test(optWithoutMath)) {
        issues.push('opt ' + oIdx + ' has bare \\frac outside math delimiters');
      }
    });
  }

  if (issues.length > 0) {
    defects.push({ qNum, id: q.id, issues, stem: stem.slice(0, 120) });
  }
});

console.log('Found defects in ' + defects.length + ' questions:');
console.log(JSON.stringify(defects, null, 2));
