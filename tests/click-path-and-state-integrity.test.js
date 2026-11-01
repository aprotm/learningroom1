const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { isAnswerCorrect } = require("../scripts/scoringHelper.js");

test("Click-Path & State Integrity Verification Suite (R2)", async (t) => {
  const homePath = path.resolve(__dirname, "../src/components/home/CleanTechHomePage.tsx");
  const calcPath = path.resolve(__dirname, "../src/components/home/TargetScoreCalculator.tsx");
  const dailyServicePath = path.resolve(__dirname, "../src/lib/dailyQuizService.ts");

  const homeContent = fs.readFileSync(homePath, "utf8");
  const calcContent = fs.readFileSync(calcPath, "utf8");
  const dailyServiceContent = fs.readFileSync(dailyServicePath, "utf8");

  await t.test("Fix 1: MCQ Surrender state renders status banner and 'Làm lại câu này' button (no UI deadlock)", () => {
    // Must NOT wrap the status banner & reset button in !isSurrendered
    assert.ok(
      !homeContent.includes("{!isSurrendered && (\n                  <div\n                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs"),
      "Must not exclude status banner when isSurrendered is true"
    );
    // Must render specific surrender guidance banner with reset button
    assert.ok(homeContent.includes("isSurrendered"), "Must check isSurrendered in banner");
    assert.ok(
      homeContent.includes("Bạn đã xem hướng dẫn giải. Hãy đọc kỹ mấu chốt tư duy rồi bấm làm lại"),
      "Must provide pedagogical instructions when student surrenders"
    );
    assert.ok(homeContent.includes("Làm lại câu này"), "Must provide 'Làm lại câu này' reset button");
  });

  await t.test("Fix 2: Numeric input comma/dot normalization via isAnswerCorrect", () => {
    // Unit tests on isAnswerCorrect
    assert.equal(isAnswerCorrect("2,5", "2.5", "fill-in-the-blank"), true, "Comma vs dot 2,5 matches 2.5");
    assert.equal(isAnswerCorrect("2.5", "2,5", "fill-in-the-blank"), true, "Dot vs comma 2.5 matches 2,5");
    assert.equal(isAnswerCorrect(" 2,5 ", "2.5", "fill-in-the-blank"), true, "Padded comma decimal matches");
    assert.equal(isAnswerCorrect("2, 5", "2.5", "fill-in-the-blank"), true, "Whitespace inside decimal matches");
    assert.equal(isAnswerCorrect("-6", "-6", "fill-in-the-blank"), true, "Negative integer matches");

    // CleanTechHomePage wiring
    assert.ok(homeContent.includes('import { isAnswerCorrect } from "@/lib/scoringHelper";'), "Must import isAnswerCorrect");
    assert.ok(
      homeContent.includes('isAnswerCorrect(fillValue, currentQ.correctAnswer, "fill-in-the-blank")'),
      "handleFillSubmit and isCorrect must use isAnswerCorrect for fill-in"
    );
  });

  await t.test("Fix 3: Streak storage & event bus persistence", () => {
    assert.ok(homeContent.includes("STREAK_STORAGE_KEY"), "Must import and use STREAK_STORAGE_KEY");
    assert.ok(homeContent.includes("StudentStreakData"), "Must import StudentStreakData type");
    assert.ok(homeContent.includes('window.addEventListener("hsa_streak_updated"'), "Must listen to hsa_streak_updated");
    assert.ok(homeContent.includes('window.dispatchEvent(new Event("hsa_streak_updated"))'), "Must dispatch hsa_streak_updated");
    assert.ok(homeContent.includes("checkInDates.includes(todayStr)"), "Must check initial check-in status on mount");
  });

  await t.test("Fix 4: Catalog Badge Count vs Filter Alignment", () => {
    // In activeFilter === "full", must exclude single-subject exams > 60 mins just like counts.full
    assert.ok(
      homeContent.includes('activeFilter === "full"') &&
      homeContent.includes('!isQuant && !isQual && !isEng && !isSci'),
      "activeFilter === 'full' must check !isQuant && !isQual && !isEng && !isSci"
    );
  });

  await t.test("Fix 5: Catalog Empty Search State", () => {
    assert.ok(homeContent.includes("displayedExams.length === 0"), "Must handle displayedExams.length === 0");
    assert.ok(homeContent.includes("Không tìm thấy đề thi phù hợp"), "Must display empty state heading");
    assert.ok(homeContent.includes("Xóa bộ lọc tìm kiếm"), "Must offer button to clear search and filters");
  });

  await t.test("Fix 6: Target Score Calculator scale markers, threshold 110, and input backspacing", () => {
    // Markers alignment
    assert.ok(calcContent.includes("left-[50%]"), "Mốc 75 must be at 50%");
    assert.ok(calcContent.includes("left-[60%]"), "Mốc 90 must be at 60%");
    assert.ok(calcContent.includes("left-[73.3%]"), "Mốc 110 must be at 73.3%");

    // Threshold 110
    assert.ok(calcContent.includes("score < 110"), "Top tier threshold must be 110");
    assert.ok(!calcContent.includes("score < 105"), "Old 105 threshold must be removed");

    // Backspace input handling
    assert.ok(calcContent.includes("handleInputChange"), "Must have handleInputChange for clean editing");
    assert.ok(calcContent.includes('setQuantScore("")') || calcContent.includes('rawValue === ""'), "Must handle empty string on backspace");
  });

  await t.test("Fix 7: Daily Quiz Math Tab MCQ Invariant", () => {
    assert.ok(
      dailyServiceContent.includes('q.type !== "fill-in"') &&
      dailyServiceContent.includes('q.type !== "fill-in-the-blank"'),
      "mathPool must filter out fill-in questions"
    );
  });
});
