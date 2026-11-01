const fs = require('fs');
const katex = require('E:/hsa-practice-platform/node_modules/katex');
const { preprocessLatex } = require('E:/hsa-practice-platform/src/lib/latexHelper.ts');
const exam = JSON.parse(fs.readFileSync('E:/testcapture/hsa_math_6965_prod.json', 'utf8'));

const questions = exam.sections ? exam.sections[0].questions : exam.questions;

function testKatexString(rawStr, context) {
  if (!rawStr) return [];
  const processed = preprocessLatex(rawStr);
  const mathRegex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g;
  const errors = [];
  let match;
  while ((match = mathRegex.exec(processed)) !== null) {
    const mathBlock = match[1];
    const isDisplay = mathBlock.startsWith('$$');
    const expr = isDisplay ? mathBlock.slice(2, -2).trim() : mathBlock.slice(1, -1).trim();
    try {
      katex.renderToString(expr, { displayMode: isDisplay, throwOnError: true });
    } catch (e) {
      errors.push({
        context,
        expr,
        original: rawStr,
        processed,
        error: e.message
      });
    }
  }
  return errors;
}

// Also load questions from question_bank for explanations since exam dump might not have all explanations
const bank = JSON.parse(fs.readFileSync('E:/hsa-practice-platform/src/data/db/question_bank.json', 'utf8'));
const bankMap = new Map(bank.map(q => [q.id, q]));

const allErrors = [];
questions.forEach((q, idx) => {
  const qNum = q.questionNumber || (idx + 1);
  const stemErrors = testKatexString(q.text, 'Q' + qNum + ' Stem (' + q.id + ')');
  allErrors.push(...stemErrors);

  if (q.options) {
    q.options.forEach((opt, oIdx) => {
      const optErrors = testKatexString(opt.text, 'Q' + qNum + ' Opt ' + oIdx + ' (' + q.id + ')');
      allErrors.push(...optErrors);
    });
  }

  const bankQ = bankMap.get(q.id);
  const expl = q.explanation || (bankQ ? bankQ.explanation : null);
  if (expl) {
    const explErrors = testKatexString(expl, 'Q' + qNum + ' Expl (' + q.id + ')');
    allErrors.push(...explErrors);
  }
});

console.log('Total KaTeX rendering errors across 50 questions (Stems + Options + Explanations):', allErrors.length);
if (allErrors.length > 0) {
  console.log(JSON.stringify(allErrors, null, 2));
}
