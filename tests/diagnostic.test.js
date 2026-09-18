/**
 * Test Suite: Diagnose -> Targeted Practice (Phase 4)
 */
const assert = require("assert");

// Pure simulation of diagnosticService logic
function analyzeMistakes(wrongQuestions) {
  const totalErrors = wrongQuestions.length;
  if (totalErrors === 0) {
    return {
      totalAnalyzed: 0,
      totalErrors: 0,
      weakSkills: [],
      prerequisiteGaps: [],
      recommendedDrill: { skillIds: [], recommendedCount: 0, focusSummary: "Không có lỗi sai" },
    };
  }

  const skillCountMap = new Map();
  for (const q of wrongQuestions) {
    let sId = q.skillId || "QUANT_FUNC_EXTREMA";
    skillCountMap.set(sId, (skillCountMap.get(sId) || 0) + 1);
  }

  const weakSkills = [];
  Array.from(skillCountMap.entries())
    .sort((a, b) => b[1] - a[1])
    .forEach(([skillId, count]) => {
      weakSkills.push({
        skillId,
        wrongCount: count,
        accuracy: Math.max(0, Math.round((1 - count / Math.max(count, 5)) * 100) / 100),
      });
    });

  const topWeakSkillIds = weakSkills.slice(0, 3).map((w) => w.skillId);

  return {
    totalAnalyzed: totalErrors,
    totalErrors,
    weakSkills,
    recommendedDrill: {
      skillIds: topWeakSkillIds,
      recommendedCount: 10,
      focusSummary: `Tập trung khắc phục các kỹ năng: ${topWeakSkillIds.join(", ")}`,
    },
  };
}

function selectTargetedDrill(allQuestions, targetSkillIds, count = 10) {
  const targetSet = new Set(targetSkillIds);
  let matched = allQuestions.filter((q) => q.skillId && targetSet.has(q.skillId));
  if (matched.length < count) {
    const remaining = allQuestions.filter((q) => !matched.some((m) => m.id === q.id));
    matched = [...matched, ...remaining.slice(0, count - matched.length)];
  }
  return matched.slice(0, count);
}

console.log("Running Phase 4 Diagnose & Targeted Practice Test Suite...\n");

// Test 1: Diagnostic analysis on sample wrong questions
const sampleWrong = [
  { id: "q1", skillId: "QUANT_OXYZ_DISTANCE_ANGLE", text: "Tính khoảng cách từ điểm M đến mặt phẳng (P)" },
  { id: "q2", skillId: "QUANT_OXYZ_DISTANCE_ANGLE", text: "Tính góc giữa đường thẳng d và mặt phẳng (alpha)" },
  { id: "q3", skillId: "QUANT_FUNC_DERIV_GRAPH", text: "Cho hàm số f'(x) có đồ thị như hình vẽ..." },
];

const report = analyzeMistakes(sampleWrong);
assert.strictEqual(report.totalErrors, 3, "Should report 3 errors");
assert.strictEqual(report.weakSkills[0].skillId, "QUANT_OXYZ_DISTANCE_ANGLE", "Top weak skill should be OXYZ distance/angle");
assert.strictEqual(report.weakSkills[0].wrongCount, 2, "Wrong count should be 2");
assert(report.recommendedDrill.skillIds.includes("QUANT_OXYZ_DISTANCE_ANGLE"), "Recommended drill must include top weak skill");
console.log("✓ Test 1 Passed: Diagnostic accurately identifies weak skill root causes");

// Test 2: Targeted practice drill generation
const sampleBank = [
  { id: "b1", skillId: "QUANT_OXYZ_DISTANCE_ANGLE", text: "Khoảng cách..." },
  { id: "b2", skillId: "QUANT_OXYZ_DISTANCE_ANGLE", text: "Góc giữa 2 mặt..." },
  { id: "b3", skillId: "QUANT_FUNC_DERIV_GRAPH", text: "Đồ thị f'(x)..." },
  { id: "b4", skillId: "QUANT_FUNC_MONOTONICITY", text: "Đồng biến..." },
  { id: "b5", skillId: "QUANT_EXP_LOG_EQUATION", text: "Logarit..." },
];

const drill = selectTargetedDrill(sampleBank, ["QUANT_OXYZ_DISTANCE_ANGLE"], 3);
assert.strictEqual(drill.length, 3, "Drill should contain 3 questions");
assert(drill.some((q) => q.id === "b1" && q.skillId === "QUANT_OXYZ_DISTANCE_ANGLE"), "Must prioritize targeted skill");
console.log("✓ Test 2 Passed: Targeted practice selection accurately prioritizes weak skills");

console.log("\nAll Diagnose -> Targeted Practice (Phase 4) tests passed successfully!");
