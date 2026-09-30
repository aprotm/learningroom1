const fs = require('fs');
const ts = require('typescript');
const code = fs.readFileSync('src/lib/latexHelper.ts', 'utf8');
const jsCode = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const m = { exports: {} };
new Function('module', 'exports', 'require', jsCode)(m, m.exports, require);
const { preprocessLatex, normalizeFractions, autoWrapBareLatex } = m.exports;

// Read directly from JSON files to avoid any escaping mistakes
const dl01 = JSON.parse(fs.readFileSync('src/data/exams/dinh-luong-01.json', 'utf8'));
const q1 = dl01.sections[0].questions.find(q => q.id === 'dl-q1');
const q10 = dl01.sections[0].questions.find(q => q.id === 'dl-q10');
const q12 = dl01.sections[0].questions.find(q => q.id === 'dl-q12');
const q14 = dl01.sections[0].questions.find(q => q.id === 'dl-q14');

const hsa01 = JSON.parse(fs.readFileSync('src/data/exams/hsa-full-01.json', 'utf8'));
const q3 = hsa01.sections[0].questions.find(q => q.id === 'full-q3');

const allCases = [
  { name: 'Case 1 (full-q3): Exponent 2^{x^2-x}', q: q3 },
  { name: 'Case 2 (dl-q14): Log3(x^2+1)', q: q14 },
  { name: 'Case 3 (dl-q10): Exponent 3^{2x-1} < 27', q: q10 },
  { name: 'Case 4 (dl-q12): Fraction sqrt', q: q12 },
  { name: 'Case 5 (dl-q1): Sign table array', q: q1 }
];

allCases.forEach(c => {
  console.log('====================================================');
  console.log(c.name);
  console.log('RAW QUESTION TEXT:');
  console.log(JSON.stringify(c.q.text));
  const processed = preprocessLatex(c.q.text);
  console.log('PROCESSED TEXT:');
  console.log(JSON.stringify(processed));
  
  // Also test options if any
  if (c.q.options) {
    c.q.options.forEach((opt, idx) => {
      const pOpt = preprocessLatex(opt.text);
      if (pOpt !== opt.text) {
        console.log(`  Option ${idx} modified: ${JSON.stringify(opt.text)} -> ${JSON.stringify(pOpt)}`);
      }
    });
  }
});
