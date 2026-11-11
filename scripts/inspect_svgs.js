const fs = require('fs');
const path = require('path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json'), 'utf8'));

data.forEach((q, idx) => {
  if (q.figures && q.figures.length > 0) {
    console.log(`=== ${idx + 1}. [${q.id}] ===`);
    q.figures.forEach((fig, fIdx) => {
      console.log(`Figure ${fIdx + 1} (${fig.key}): ${fig.caption || 'No caption'}`);
      console.log(fig.svg_code);
      console.log('--- TikZ: ---');
      console.log(fig.latex_code || 'No TikZ');
      console.log('\n');
    });
  }
});
