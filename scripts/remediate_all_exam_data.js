const fs = require('fs');
const path = require('path');
const { healUnclosedDelimiters } = require('./latexHelper.js');

let totalHealedOptions = 0;
let totalNormalizedImages = 0;
let totalHealedExplanations = 0;
let totalModifiedFiles = 0;

function remediateQuestion(q) {
  let changed = false;

  // 1. Remediate Options
  if (Array.isArray(q.options)) {
    for (const opt of q.options) {
      if (typeof opt.text === 'string' && opt.text.trim()) {
        const original = opt.text;
        const healed = healUnclosedDelimiters(original);
        if (healed !== original) {
          opt.text = healed;
          changed = true;
          totalHealedOptions++;
        }
      }
    }
  }

  // 2. Remediate Image URLs in Stem and Question
  if (typeof q.text === 'string' && q.text) {
    const originalText = q.text;
    let newText = originalText;

    // Normalize markdown image path to /Images/...
    newText = newText.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, '![$1](/Images/$2)');

    // Normalize whitespace in formatting tags
    newText = newText.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, '<$1$2>');

    if (newText !== originalText) {
      q.text = newText;
      changed = true;
      totalNormalizedImages++;
    }
  }

  if (typeof q.imageUrl === 'string' && q.imageUrl.startsWith('Images/')) {
    q.imageUrl = '/' + q.imageUrl;
    changed = true;
  }

  // 3. Remediate Explanation
  if (typeof q.explanation === 'string' && q.explanation.trim()) {
    const originalExpl = q.explanation;
    let healedExpl = healUnclosedDelimiters(originalExpl);
    healedExpl = healedExpl.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, '![$1](/Images/$2)');
    if (healedExpl !== originalExpl) {
      q.explanation = healedExpl;
      changed = true;
      totalHealedExplanations++;
    }
  }

  return changed;
}

function processFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(raw);
    let fileChanged = false;

    if (Array.isArray(data)) {
      // e.g. question_bank.json is an array of questions
      for (const item of data) {
        if (remediateQuestion(item)) {
          fileChanged = true;
        }
      }
    } else if (data && typeof data === 'object') {
      // e.g. exam JSON files
      const questions = data.questions || (data.sections ? data.sections.flatMap(s => s.questions) : []);
      for (const q of questions) {
        if (remediateQuestion(q)) {
          fileChanged = true;
        }
      }
    }

    if (fileChanged) {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      totalModifiedFiles++;
      console.log(`Remediated: ${path.relative(process.cwd(), filePath)}`);
    }
  } catch (err) {
    console.error(`Error processing ${filePath}:`, err.message);
  }
}

// Process all files in src/data/exams
const examsDir = path.resolve('src/data/exams');
if (fs.existsSync(examsDir)) {
  const files = fs.readdirSync(examsDir).filter(f => f.endsWith('.json'));
  for (const f of files) {
    processFile(path.join(examsDir, f));
  }
}

// Process src/data/db/question_bank.json
const qbPath = path.resolve('src/data/db/question_bank.json');
if (fs.existsSync(qbPath)) {
  processFile(qbPath);
}

console.log('\n=== REMEDIATION SUMMARY ===');
console.log(`Total Files Modified: ${totalModifiedFiles}`);
console.log(`Total Options Healed: ${totalHealedOptions}`);
console.log(`Total Image Paths / Stems Normalized: ${totalNormalizedImages}`);
console.log(`Total Explanations Healed: ${totalHealedExplanations}`);
