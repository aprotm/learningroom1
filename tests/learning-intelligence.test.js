/**
 * Test Suite: Student Data & Learning Intelligence (Phase 6)
 */
const assert = require("assert");

function computeIntelligence(userId, telemetries) {
  const totalQuestions = telemetries.length;
  if (totalQuestions === 0) {
    return {
      userId,
      totalQuestionsAnswered: 0,
      overallAccuracy: 0,
      predictedHsaScore: { min: 45, max: 65, mostLikely: 55 },
      readinessIndex: 0,
      pacingSummary: { pacingHealth: "optimal" },
      skillBreakdown: [],
    };
  }

  const correctCount = telemetries.filter((t) => t.isCorrect).length;
  const overallAccuracy = Math.round((correctCount / totalQuestions) * 100);

  const rushCount = telemetries.filter((t) => t.isGuessing).length;
  const slowCount = telemetries.filter((t) => t.isBoggedDown).length;

  let pacingHealth = "optimal";
  if (rushCount > totalQuestions * 0.3) pacingHealth = "too_fast";
  else if (slowCount > totalQuestions * 0.3) pacingHealth = "too_slow";

  let rawScore = (overallAccuracy / 100) * 150;
  if (pacingHealth === "too_fast") rawScore *= 0.92;
  const mostLikely = Math.max(30, Math.min(150, Math.round(rawScore)));

  const readinessIndex = Math.round((overallAccuracy / 100) * 80 + 20);

  return {
    userId,
    totalQuestionsAnswered: totalQuestions,
    overallAccuracy,
    predictedHsaScore: {
      min: Math.max(20, mostLikely - 8),
      max: Math.min(150, mostLikely + 8),
      mostLikely,
    },
    readinessIndex,
    pacingSummary: {
      rushCount,
      slowCount,
      pacingHealth,
    },
  };
}

console.log("Running Phase 6 Learning Intelligence Test Suite...\n");

// Test 1: Optimal pacing student
const studentA = [
  { questionId: "q1", isCorrect: true, isGuessing: false, isBoggedDown: false },
  { questionId: "q2", isCorrect: true, isGuessing: false, isBoggedDown: false },
  { questionId: "q3", isCorrect: false, isGuessing: false, isBoggedDown: false },
  { questionId: "q4", isCorrect: true, isGuessing: false, isBoggedDown: false },
];
const resA = computeIntelligence("user-a", studentA);
assert.strictEqual(resA.overallAccuracy, 75, "Accuracy should be 75%");
assert.strictEqual(resA.pacingSummary.pacingHealth, "optimal", "Pacing should be optimal");
assert(resA.predictedHsaScore.mostLikely >= 100 && resA.predictedHsaScore.mostLikely <= 120, "Predicted score should be ~113");
console.log(`✓ Test 1 Passed: Optimal student analyzed with predicted score ${resA.predictedHsaScore.mostLikely}/150`);

// Test 2: Rushed guessing student
const studentB = [
  { questionId: "q1", isCorrect: false, isGuessing: true, isBoggedDown: false },
  { questionId: "q2", isCorrect: false, isGuessing: true, isBoggedDown: false },
  { questionId: "q3", isCorrect: true, isGuessing: true, isBoggedDown: false },
  { questionId: "q4", isCorrect: false, isGuessing: true, isBoggedDown: false },
];
const resB = computeIntelligence("user-b", studentB);
assert.strictEqual(resB.pacingSummary.pacingHealth, "too_fast", "Pacing should be flagged as too_fast");
assert(resB.predictedHsaScore.mostLikely < resA.predictedHsaScore.mostLikely, "Rushed guessing should reflect lower predicted score");
console.log(`✓ Test 2 Passed: Rushed guessing successfully flagged as too_fast with score penalty`);

console.log("\nAll Student Data & Learning Intelligence (Phase 6) tests passed successfully!");
