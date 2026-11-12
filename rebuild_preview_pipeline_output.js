const fs = require('fs');
const path = require('path');
const { exportContactSheetFile } = require('./scripts/engine/contact_sheet_generator');

const questionsPath = path.join(__dirname, 'docs/SOLVED_TARGET_QUESTIONS.json');
const outputPath = path.join(__dirname, 'public/preview_pipeline_output.html');

const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));
console.log(`Loading ${questions.length} questions from ${questionsPath}...`);

exportContactSheetFile(questions, outputPath, {
  title: 'HSA PIPELINE PREVIEW — SOLVED_TARGET_QUESTIONS.json'
});

console.log(`[SUCCESS] Re-generated: ${outputPath}`);
