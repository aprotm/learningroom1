const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

let fixedCount = 0;

data.forEach(q => {
  if ((q.type === 'mcq' || q.type === 'multiple-choice') && q.options && q.options.length === 4) {
    const letters = ['A', 'B', 'C', 'D'];
    const currentCid = String(q.correctAnswerId).trim();

    // Check if options have opt-* ids
    if (q.options[0].id && q.options[0].id.startsWith('opt-')) {
      let matchedLetter = null;

      q.options.forEach((opt, idx) => {
        const letter = letters[idx];
        if (opt.id === currentCid) {
          matchedLetter = letter;
        }
        opt.id = letter;
        opt.label = letter;
      });

      if (matchedLetter) {
        q.correctAnswerId = matchedLetter;
        fixedCount++;
        console.log(`Normalized question ${q.id}: correctAnswerId -> ${matchedLetter}`);
      }
    }
  }
});

fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
console.log(`Successfully normalized ${fixedCount} questions in SOLVED_TARGET_QUESTIONS.json`);
