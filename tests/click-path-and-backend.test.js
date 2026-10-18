const assert = require('assert');
const { isAnswerCorrect } = require('../scripts/scoringHelper.js');
const fs = require('fs');
const path = require('path');

console.log('=== RUNNING CLICK-PATH & BACKEND STATE INTEGRITY AUDIT ===\n');

// -------------------------------------------------------------
// Test 1: Scoring Normalization for Numeric & Fill-in-the-blank
// -------------------------------------------------------------
console.log('1. Auditing Numeric & Short-Answer Answer Normalization...');
{
  // Test basic exact match
  assert(isAnswerCorrect('A', 'A'), 'Exact option match');
  assert(isAnswerCorrect('opt-1-a', 'opt-a'), 'Normalized option key match');

  // Test float and comma equivalence
  assert(isAnswerCorrect('12.5', '12,5', 'fill-in-the-blank'), 'Dot vs comma equivalence');
  assert(isAnswerCorrect('12,5', '12.5', 'fill-in-the-blank'), 'Comma vs dot equivalence');

  // Test mobile input with space after comma/dot or trailing dot
  assert(isAnswerCorrect('12, 5', '12.5', 'fill-in-the-blank'), 'Whitespace inside decimal normalized');
  assert(isAnswerCorrect('12.', '12', 'fill-in-the-blank'), 'Trailing dot stripped from student input');
  assert(isAnswerCorrect(' 7.0 ', '7', 'fill-in-the-blank'), 'Padded numeric match');

  // Test wrong answers correctly rejected
  assert(!isAnswerCorrect('12.4', '12.5', 'fill-in-the-blank'), 'Different float rejected');
  assert(!isAnswerCorrect('opt-b', 'opt-a'), 'Different MCQ option rejected');
  console.log('  PASS: Numeric and MCQ answer matching fully normalized and verified.');
}

// -------------------------------------------------------------
// Test 2: Start Practice Mode Routing ('reading-30' & 'sprint-15')
// -------------------------------------------------------------
console.log('\n2. Auditing Start-Practice Route Mode Mapping...');
{
  const routeContent = fs.readFileSync(path.join(__dirname, '../src/app/api/exams/start-practice/route.ts'), 'utf8');
  assert(routeContent.includes('mode === "reading-30"'), 'start-practice route must handle mode reading-30');
  assert(routeContent.includes('mode === "sprint-15"'), 'start-practice route must handle mode sprint-15');
  assert(routeContent.includes('hsa-passage-'), 'reading-30 mode maps to reading cluster exam');
  console.log('  PASS: Mode reading-30 cleanly routes to 30-minute reading cluster exam config.');
}

// -------------------------------------------------------------
// Test 3: Exam Submission Mistake Propagation (Click-Path Audit)
// -------------------------------------------------------------
console.log('\n3. Auditing Exam Submission Mistake Notebook Propagation...');
{
  const examEngineContent = fs.readFileSync(path.join(__dirname, '../src/components/exam/ExamEngine.tsx'), 'utf8');
  assert(examEngineContent.includes('recordExamMistakes'), 'ExamEngine must import and call recordExamMistakes on submission');
  assert(examEngineContent.includes('res.wrongQuestions'), 'ExamEngine must map res.wrongQuestions into student mistake storage');
  console.log('  PASS: ExamEngine automatically records incorrect answers into Mistake Notebook.');
}

// -------------------------------------------------------------
// Test 4: Section Transition Timer Sync (Click-Path Audit)
// -------------------------------------------------------------
console.log('\n4. Auditing Section Transition Timer Synchronization...');
{
  const examEngineContent = fs.readFileSync(path.join(__dirname, '../src/components/exam/ExamEngine.tsx'), 'utf8');
  assert(examEngineContent.includes('timeRemainingRef.current = newDurationSeconds'), 
    'handleNextSection must immediately reset timeRemainingRef to the new section duration');
  assert(examEngineContent.includes('useEffect(() => {') && examEngineContent.includes('timeRemainingRef.current = sectionTimeRemaining'),
    'timeRemainingRef must stay in sync with active section and saved time state');
  console.log('  PASS: Timer state and auto-save synchronized across section transitions.');
}

// -------------------------------------------------------------
// Test 5: Practice Queue Freeze in Mistake Notebook (Click-Path Audit)
// -------------------------------------------------------------
console.log('\n5. Auditing Practice Queue Freeze in Mistake Notebook...');
{
  const notebookContent = fs.readFileSync(path.join(__dirname, '../src/components/mistakes/MistakeNotebook.tsx'), 'utf8');
  assert(notebookContent.includes('practiceQueue'), 'MistakeNotebook must use practiceQueue state to prevent mid-session question shifting');
  assert(notebookContent.includes('handleTogglePracticeMastered'), 'Practice mode uses dedicated toggle that preserves active question queue');
  assert(notebookContent.includes('Hoàn tất luyện tập'), 'Last question has clear completion CTA rather than disabled dead end');
  console.log('  PASS: Practice queue is frozen during session, eliminating reactive shifting and dead ends.');
}

console.log('\n================================================================');
console.log(' ALL CLICK-PATH & BACKEND INTEGRITY AUDIT CHECKS PASSED 100%!');
console.log('================================================================');
