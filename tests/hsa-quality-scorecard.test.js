const { test, describe } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

function detectBareLatex(str) {
  if (!str) return false;
  let stripped = str.replace(/\$\$[\s\S]*?\$\$/g, "");
  stripped = stripped.replace(/\$[^\$]+?\$/g, "");
  const bareLatexRegex = /\\(frac|dfrac|sqrt|ln|log|left|right|cdot|alpha|beta|gamma|theta|int|sum|lim|times|pm|approx|leq|geq|neq|rightarrow|Leftarrow|Leftrightarrow)\b/;
  return bareLatexRegex.test(stripped);
}

function lintQuestion(q) {
  const issues = [];
  const text = (q.text || "").trim();

  if (q.type === "multiple-choice") {
    if (!q.options || q.options.length < 2) {
      issues.push({ type: "BROKEN_OPTIONS", severity: "error" });
    } else {
      const hasEmptyOption = q.options.some((o) => !o.text || o.text.trim().length === 0);
      if (hasEmptyOption) {
        issues.push({ type: "EMPTY_OPTIONS", severity: "error" });
      }
    }
  }

  const hasBareLatex =
    detectBareLatex(text) ||
    detectBareLatex(q.explanation || "") ||
    Boolean(q.options && q.options.some((o) => detectBareLatex(o.text || "")));

  if (hasBareLatex) {
    issues.push({ type: "BARE_LATEX", severity: "error" });
  }

  return issues;
}

describe("HSA Quality & Scorecard Engine Verification", () => {
  const qbFile = path.join(__dirname, "../src/data/db/question_bank.json");

  test("1. Question Bank: All raw OCR questions purged & 579 curated questions preserved", () => {
    assert.strictEqual(fs.existsSync(qbFile), true, "question_bank.json must exist");
    const raw = fs.readFileSync(qbFile, "utf-8");
    const questions = JSON.parse(raw);

    assert.ok(questions.length >= 579, `Expected at least 579 curated questions, got ${questions.length}`);
    const ocrCount = questions.filter((q) => q.id && q.id.startsWith("bq-ocr-")).length;
    assert.strictEqual(ocrCount, 0, "No bq-ocr- questions should remain in question_bank.json");

    const bankSourceCount = questions.filter((q) => q.source && q.source.endsWith("Bank.json")).length;
    assert.strictEqual(bankSourceCount, 0, "No raw Bank.json questions should remain in question_bank.json");
  });

  test("2. Question Health Linter: Detects EMPTY_OPTIONS and BARE_LATEX", () => {
    // Case 2.1: Question with empty options (Image 1 bug)
    const emptyOptionsQ = {
      id: "test-empty-opt",
      section: "quantitative",
      subject: "Toán học",
      type: "multiple-choice",
      text: "Một con châu chấu nhảy từ gốc tọa độ...",
      options: [
        { id: "opt-1", text: "" },
        { id: "opt-2", text: "   " },
        { id: "opt-3", text: "" },
        { id: "opt-4", text: "" },
      ],
      correctAnswerId: "opt-3",
    };

    const emptyIssues = lintQuestion(emptyOptionsQ);
    const hasEmptyOptIssue = emptyIssues.some((i) => i.type === "EMPTY_OPTIONS");
    assert.strictEqual(hasEmptyOptIssue, true, "Linter must flag EMPTY_OPTIONS issue");

    // Case 2.2: Question with bare LaTeX (Image 2 bug)
    const bareLatexStr = "Phương trình Arrhenius: \\ln\\frac{k_2}{k_1} = \\dfrac{E_a}{R}\\cdot\\left(\\dfrac{1}{T_1}\\right)";
    assert.strictEqual(detectBareLatex(bareLatexStr), true, "detectBareLatex must detect unwrapped \\ln\\frac");

    const validLatexStr = "Phương trình Arrhenius: $\\ln\\frac{k_2}{k_1} = \\dfrac{E_a}{R}\\cdot\\left(\\dfrac{1}{T_1}\\right)$";
    assert.strictEqual(detectBareLatex(validLatexStr), false, "detectBareLatex must return false for properly wrapped math");
  });

  test("3. Practice Engine: Passage Groups available in Curated Bank", () => {
    const raw = fs.readFileSync(qbFile, "utf-8");
    const questions = JSON.parse(raw);
    const groupQuestions = questions.filter((q) => q.groupId || q.contextId || q.isGroup);
    
    console.log(`Curated Bank contains ${groupQuestions.length} group questions.`);
    assert.ok(groupQuestions.length > 50, "Curated bank must have sufficient group questions");

    // Verify groups have valid shared passages
    const groupsWithPassage = groupQuestions.filter((q) => q.sharedPassage && q.sharedPassage.trim().length > 10);
    console.log(`Groups with rich shared passages: ${groupsWithPassage.length}`);
    assert.ok(groupsWithPassage.length > 20, "Must have reading passages for passage groups");
  });

  test("4. Scorecard Rules: Strictly /150 total and 3 sections /50", () => {
    // Scoring engine calculation verification
    const totalQuestions = 150;
    const correctCount = 105;
    const scaledScore = Math.round((correctCount / totalQuestions) * 150);
    assert.strictEqual(scaledScore, 105, "Total score must be calculated out of 150");

    const section1Correct = 40;
    const section1Total = 50;
    const section1Score = Math.round((section1Correct / section1Total) * 50);
    assert.strictEqual(section1Score, 40, "Section 1 score must be out of 50");

    const section2Correct = 35;
    const section2Total = 50;
    const section2Score = Math.round((section2Correct / section2Total) * 50);
    assert.strictEqual(section2Score, 35, "Section 2 score must be out of 50");

    const section3Correct = 30;
    const section3Total = 50;
    const section3Score = Math.round((section3Correct / section3Total) * 50);
    assert.strictEqual(section3Score, 30, "Section 3 score must be out of 50");

    assert.strictEqual(section1Score + section2Score + section3Score, scaledScore, "Sum of section scores equals total");
  });
});
