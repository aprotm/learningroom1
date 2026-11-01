import fs from 'fs';
import path from 'path';

function cleanMathString(str: string): { cleaned: string; changed: boolean } {
  if (!str || typeof str !== 'string') return { cleaned: str, changed: false };
  let s = str;

  // 1. Fix unescaped control chars / corrupted tokens
  s = s.replace(/\r(?=ight\b)/g, '\\r');
  s = s.replace(/\r(?=rightarrow\b)/g, '\\r');
  s = s.replace(/\r(?=ightleftharpoons\b)/g, '\\r');
  s = s.replace(/\f(?=rac\{)/g, '\\f');
  s = s.replace(/\\nightarrow\b/g, '\\rightarrow');
  s = s.replace(/\\nightleftharpoons\b/g, '\\rightleftharpoons');
  s = s.replace(/\\night([\)\|\.\]\}])/g, '\\right$1');
  s = s.replace(/\\night\b/g, '\\right');
  s = s.replace(/\\neft\b/g, '\\left');
  s = s.replace(/[\x0c]rac\{/g, '\\frac{');
  s = s.replace(/(?<![a-zA-Z\\])rac\{/g, '\\frac{');

  // 2. Fix \( and \) delimiters -> $
  s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$');
  s = s.replace(/\\\[([\s\S]*?)\\\]/g, '\n$$\n$1\n$$\n');

  // 3. Fix bare \frac in options/short strings without math delimiter
  // e.g. "\frac{348}{4^{10}}." -> "$\frac{348}{4^{10}}$."
  if (/^[-+]?\\(?:frac|dfrac)\{/.test(s.trim()) && !s.includes('$')) {
    s = s.replace(/^([-+]?\\(?:frac|dfrac)\{(?:[^{}]*|\{(?:[^{}]*|\{[^{}]*\})*\})*\}\{(?:[^{}]*|\{(?:[^{}]*|\{[^{}]*\})*\})*\})([.,;:!?]?)$/, '$$$1$$$2');
  }

  return { cleaned: s, changed: s !== str };
}

function remediateBank() {
  const bankPath = 'E:/hsa-practice-platform/src/data/db/question_bank.json';
  const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
  let changeCount = 0;

  bank.forEach((q: any) => {
    let qChanged = false;

    // Stem
    if (q.text) {
      const res = cleanMathString(q.text);
      if (res.changed) {
        q.text = res.cleaned;
        qChanged = true;
      }
    }

    // Options
    if (q.options) {
      q.options.forEach((opt: any) => {
        if (opt.text) {
          const res = cleanMathString(opt.text);
          if (res.changed) {
            opt.text = res.cleaned;
            qChanged = true;
          }
        }
      });
    }

    // Explanation
    if (q.explanation) {
      const res = cleanMathString(q.explanation);
      if (res.changed) {
        q.explanation = res.cleaned;
        qChanged = true;
      }
    }

    if (qChanged) changeCount++;
  });

  fs.writeFileSync(bankPath, JSON.stringify(bank, null, 2), 'utf8');
  console.log(`Remediated question_bank.json: updated ${changeCount} questions.`);
}

function remediateExams() {
  const examDir = 'E:/hsa-practice-platform/src/data/exams';
  const files = fs.readdirSync(examDir).filter(f => f.endsWith('.json'));
  let totalFilesChanged = 0;

  files.forEach(f => {
    const filePath = path.join(examDir, f);
    const exam = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    let examChanged = false;

    const sections = exam.sections || (exam.questions ? [{ questions: exam.questions }] : []);

    sections.forEach((sec: any) => {
      if (!sec.questions) return;
      sec.questions.forEach((q: any) => {
        if (q.text) {
          const res = cleanMathString(q.text);
          if (res.changed) {
            q.text = res.cleaned;
            examChanged = true;
          }
        }
        if (q.options) {
          q.options.forEach((opt: any) => {
            if (opt.text) {
              const res = cleanMathString(opt.text);
              if (res.changed) {
                opt.text = res.cleaned;
                examChanged = true;
              }
            }
          });
        }
        if (q.explanation) {
          const res = cleanMathString(q.explanation);
          if (res.changed) {
            q.explanation = res.cleaned;
            examChanged = true;
          }
        }
      });
    });

    if (examChanged) {
      fs.writeFileSync(filePath, JSON.stringify(exam, null, 2), 'utf8');
      totalFilesChanged++;
      console.log(`Remediated exam file: ${f}`);
    }
  });

  console.log(`Remediated exams: updated ${totalFilesChanged} files.`);
}

remediateBank();
remediateExams();
