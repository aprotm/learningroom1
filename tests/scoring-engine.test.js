const assert = require('assert');

// 1. Test answer normalization logic
function isAnswerCorrect(userAns, correctAns, type) {
  if (!userAns || !correctAns) return false;
  const u = userAns.trim();
  const c = correctAns.trim();
  if (u === "" || c === "") return false;

  if (u.toLowerCase() === c.toLowerCase()) return true;

  const cleanKey = (s) => s.replace(/^opt-(?:\d+-)?/i, "").toUpperCase();
  if (cleanKey(u) === cleanKey(c)) return true;

  if (type === "fill-in-the-blank" || (!u.startsWith("opt-") && !c.startsWith("opt-"))) {
    const numU = parseFloat(u.replace(",", "."));
    const numC = parseFloat(c.replace(",", "."));
    if (!isNaN(numU) && !isNaN(numC) && Math.abs(numU - numC) < 1e-6) {
      return true;
    }
  }

  return false;
}

// 2. Test sanitization logic
function sanitizeExamForClient(exam) {
  return {
    ...exam,
    sections: exam.sections.map((section) => ({
      ...section,
      questions: section.questions.map((q) => {
        const { correctAnswerId, explanation, keyImageUrl, ...safeQuestion } = q;
        return safeQuestion;
      }),
    })),
  };
}

console.log("=== RUNNING PHASE 1 MVP SCORING & SECURITY TESTS ===");

// Test 1: Multiple choice matching
console.log("Test 1: Multiple choice option matching...");
assert.strictEqual(isAnswerCorrect("opt-A", "opt-A", "multiple-choice"), true);
assert.strictEqual(isAnswerCorrect("opt-1-a", "A", "multiple-choice"), true);
assert.strictEqual(isAnswerCorrect("A", "opt-A", "multiple-choice"), true);
assert.strictEqual(isAnswerCorrect("opt-B", "opt-C", "multiple-choice"), false);
console.log(" PASS: Multiple choice matches correctly.");

// Test 2: Fill-in-the-blank numeric normalization
console.log("Test 2: Fill-in-the-blank numeric normalization...");
assert.strictEqual(isAnswerCorrect("120", "120", "fill-in-the-blank"), true);
assert.strictEqual(isAnswerCorrect(" 120 ", "120", "fill-in-the-blank"), true);
assert.strictEqual(isAnswerCorrect("12.5", "12,5", "fill-in-the-blank"), true);
assert.strictEqual(isAnswerCorrect("12,50", "12.5", "fill-in-the-blank"), true);
assert.strictEqual(isAnswerCorrect("120.0", "120", "fill-in-the-blank"), true);
assert.strictEqual(isAnswerCorrect("120.1", "120", "fill-in-the-blank"), false);
console.log(" PASS: Fill-in-the-blank normalizes floats, decimals, and commas.");

// Test 3: Zero-leakage Sanitization
console.log("Test 3: Exam Sanitization (Zero Client-Side Answer Leak)...");
const rawExam = {
  id: "test-exam-1",
  title: "Đề thi thử HSA",
  sections: [
    {
      id: "sec-1",
      title: "Phần 1: Tư duy định lượng",
      durationMinutes: 75,
      questions: [
        {
          id: "q-1",
          questionNumber: 1,
          text: "Phương trình bậc hai...",
          options: [{ id: "opt-A", text: "x=1" }],
          correctAnswerId: "opt-A",
          explanation: "Lời giải chi tiết bí mật...",
          keyImageUrl: "https://secret.png",
        },
      ],
    },
  ],
};

const safeExam = sanitizeExamForClient(rawExam);
assert.strictEqual(safeExam.sections[0].questions[0].id, "q-1");
assert.strictEqual(safeExam.sections[0].questions[0].text, "Phương trình bậc hai...");
assert.strictEqual(safeExam.sections[0].questions[0].correctAnswerId, undefined);
assert.strictEqual(safeExam.sections[0].questions[0].explanation, undefined);
assert.strictEqual(safeExam.sections[0].questions[0].keyImageUrl, undefined);
console.log(" PASS: All answer keys, explanations, and secret keys stripped 100%.");

console.log("\n ALL PHASE 1 TESTS PASSED SUCCESSFULLY!");
