const assert = require("assert");

// Helper: Calculate Psychometrics and Difficulty Tier according to CTT
function calculatePsychometrics(correctCount, incorrectCount, skippedCount, avgTimeSeconds) {
  const total = correctCount + incorrectCount + skippedCount;
  const difficultyIndex = total > 0 ? Number((correctCount / total).toFixed(4)) : 0;

  let difficultyTier = "VERY_HARD";
  let tierLabel = "Rất khó / Phân loại cao";
  if (difficultyIndex >= 0.75) {
    difficultyTier = "EASY";
    tierLabel = "Dễ (Nhận biết)";
  } else if (difficultyIndex >= 0.50) {
    difficultyTier = "MEDIUM";
    tierLabel = "Trung bình (Thông hiểu)";
  } else if (difficultyIndex >= 0.25) {
    difficultyTier = "HARD";
    tierLabel = "Khó (Vận dụng)";
  }

  return {
    totalAttempts: total,
    correctCount,
    incorrectCount,
    skippedCount,
    difficultyIndex,
    difficultyTier,
    tierLabel,
    avgTimeSeconds,
  };
}

// Helper: Sanitize exam for client (Level 2 Security Defense)
function sanitizeExamForClient(exam) {
  return {
    ...exam,
    sections: exam.sections.map((section) => ({
      ...section,
      questions: section.questions.map((q) => {
        const { correctAnswerId, explanation, keyImageUrl, ...safeQuestion } = q;
        delete safeQuestion.psychometrics;
        return safeQuestion;
      }),
    })),
  };
}

// Helper: Sanitize question for client in API
function sanitizeQuestionForClient(q, isAdmin) {
  if (isAdmin) return q;
  const { correctAnswerId, explanation, keyImageUrl, ...safeQ } = q;
  delete safeQ.psychometrics;
  return safeQ;
}

console.log("=== RUNNING QUESTION PSYCHOMETRICS & ITEM ANALYSIS TESTS ===");

// Test 1: Classical Test Theory Difficulty Formula & Tiers
console.log("Test 1: Classical Test Theory (CTT) P-value calculation...");
const easyItem = calculatePsychometrics(80, 15, 5);
assert.strictEqual(easyItem.totalAttempts, 100);
assert.strictEqual(easyItem.difficultyIndex, 0.80);
assert.strictEqual(easyItem.difficultyTier, "EASY");
assert.strictEqual(easyItem.tierLabel, "Dễ (Nhận biết)");

const mediumItem = calculatePsychometrics(60, 30, 10);
assert.strictEqual(mediumItem.totalAttempts, 100);
assert.strictEqual(mediumItem.difficultyIndex, 0.60);
assert.strictEqual(mediumItem.difficultyTier, "MEDIUM");
assert.strictEqual(mediumItem.tierLabel, "Trung bình (Thông hiểu)");

const hardItem = calculatePsychometrics(35, 45, 20);
assert.strictEqual(hardItem.totalAttempts, 100);
assert.strictEqual(hardItem.difficultyIndex, 0.35);
assert.strictEqual(hardItem.difficultyTier, "HARD");
assert.strictEqual(hardItem.tierLabel, "Khó (Vận dụng)");

const veryHardItem = calculatePsychometrics(12, 68, 20);
assert.strictEqual(veryHardItem.totalAttempts, 100);
assert.strictEqual(veryHardItem.difficultyIndex, 0.12);
assert.strictEqual(veryHardItem.difficultyTier, "VERY_HARD");
console.log(" PASS: P-value and 4-tier CTT difficulty thresholds classified accurately.");

// Test 2: Real-time incremental accumulation
console.log("Test 2: Real-time incremental item accumulation...");
let liveStats = {
  questionId: "q-math-101",
  totalAttempts: 0,
  correctCount: 0,
  incorrectCount: 0,
  skippedCount: 0,
  difficultyIndex: 0,
};

function recordAnswer(stats, isCorrect, isSkipped) {
  stats.totalAttempts += 1;
  if (isSkipped) {
    stats.skippedCount += 1;
  } else if (isCorrect) {
    stats.correctCount += 1;
  } else {
    stats.incorrectCount += 1;
  }
  stats.difficultyIndex = Number((stats.correctCount / stats.totalAttempts).toFixed(4));
  return stats;
}

// 5 students take the question: 3 correct, 1 wrong, 1 skipped
recordAnswer(liveStats, true, false);
recordAnswer(liveStats, true, false);
recordAnswer(liveStats, false, false);
recordAnswer(liveStats, true, false);
recordAnswer(liveStats, false, true);

assert.strictEqual(liveStats.totalAttempts, 5);
assert.strictEqual(liveStats.correctCount, 3);
assert.strictEqual(liveStats.incorrectCount, 1);
assert.strictEqual(liveStats.skippedCount, 1);
assert.strictEqual(liveStats.difficultyIndex, 0.6);
console.log(" PASS: Real-time accumulation updates total, correct, incorrect, and skipped counts.");

// Test 3: Batch Aggregate Simulation
console.log("Test 3: Batch Aggregate Simulation from Exam Attempts...");
const mockExam = {
  id: "dinh-luong-test",
  sections: [
    {
      id: "sec-1",
      questions: [
        { id: "q1", correctAnswerId: "opt-A", type: "multiple-choice" },
        { id: "q2", correctAnswerId: "15", type: "fill-in-the-blank" },
      ],
    },
  ],
};

const mockAttempts = [
  { answers: { q1: "opt-A", q2: "15" } },    // Student 1: Both correct
  { answers: { q1: "opt-B", q2: "15" } },    // Student 2: q1 wrong, q2 correct
  { answers: { q1: "opt-A", q2: "" } },      // Student 3: q1 correct, q2 skipped
  { answers: { q1: "", q2: "20" } },         // Student 4: q1 skipped, q2 wrong
];

const aggregated = {};
for (const att of mockAttempts) {
  for (const q of mockExam.sections[0].questions) {
    if (!aggregated[q.id]) {
      aggregated[q.id] = { total: 0, correct: 0, incorrect: 0, skipped: 0 };
    }
    const userAns = att.answers[q.id];
    const isSkipped = !userAns || userAns.trim() === "";
    const isCorrect = !isSkipped && userAns.toLowerCase() === q.correctAnswerId.toLowerCase();

    aggregated[q.id].total++;
    if (isSkipped) aggregated[q.id].skipped++;
    else if (isCorrect) aggregated[q.id].correct++;
    else aggregated[q.id].incorrect++;
  }
}

assert.strictEqual(aggregated.q1.total, 4);
assert.strictEqual(aggregated.q1.correct, 2);
assert.strictEqual(aggregated.q1.incorrect, 1);
assert.strictEqual(aggregated.q1.skipped, 1);

assert.strictEqual(aggregated.q2.total, 4);
assert.strictEqual(aggregated.q2.correct, 2);
assert.strictEqual(aggregated.q2.incorrect, 1);
assert.strictEqual(aggregated.q2.skipped, 1);
console.log(" PASS: Batch aggregate correctly processes all attempt answers and empty responses.");

// Test 4: Academic Security & Sanitization (Zero Psychometrics Leakage to Students)
console.log("Test 4: Psychometrics data privacy boundary (Zero Client Leak)...");
const rawExamWithPsychometrics = {
  id: "exam-confidential",
  title: "Đề thi HSA Master",
  sections: [
    {
      id: "sec-1",
      questions: [
        {
          id: "q-99",
          text: "Tính tích phân sau...",
          correctAnswerId: "opt-C",
          explanation: "Lời giải bí mật...",
          keyImageUrl: "https://key.png",
          psychometrics: {
            totalAttempts: 1500,
            correctCount: 450,
            incorrectCount: 900,
            skippedCount: 150,
            difficultyIndex: 0.30,
            lastCalculatedAt: "2026-10-05T00:00:00Z",
          },
        },
      ],
    },
  ],
};

const safeExamForStudent = sanitizeExamForClient(rawExamWithPsychometrics);
assert.strictEqual(safeExamForStudent.sections[0].questions[0].psychometrics, undefined);
assert.strictEqual(safeExamForStudent.sections[0].questions[0].correctAnswerId, undefined);
assert.strictEqual(safeExamForStudent.sections[0].questions[0].explanation, undefined);

// In question bank API: Admin gets psychometrics, student gets clean question
const adminView = sanitizeQuestionForClient(rawExamWithPsychometrics.sections[0].questions[0], true);
assert.notStrictEqual(adminView.psychometrics, undefined);
assert.strictEqual(adminView.psychometrics.totalAttempts, 1500);

const studentView = sanitizeQuestionForClient(rawExamWithPsychometrics.sections[0].questions[0], false);
assert.strictEqual(studentView.psychometrics, undefined);
assert.strictEqual(studentView.correctAnswerId, undefined);
console.log(" PASS: Academic security defense strictly hides psychometrics & keys from students.");

console.log("\n ALL QUESTION PSYCHOMETRICS TESTS PASSED SUCCESSFULLY!\n");
