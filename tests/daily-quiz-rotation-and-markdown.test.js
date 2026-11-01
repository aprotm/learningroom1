import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import katex from "katex";

// Import modules under test
import {
  HSA_SCIENCE_SUBJECTS,
  getCalendarDayNumber,
  getScheduledScienceSubject,
  getScienceSubjectWithFallback,
  getDailyScienceQuestion,
  getDailyQuizQuestions,
  mapBankQuestionToSampleItem,
  BUILTIN_SCIENCE_FALLBACKS,
} from "../src/lib/dailyQuizService.ts";

import {
  normalizeMarkdownQuotes,
  preprocessLatex,
} from "../scripts/latexHelper.js";

test("HSA Daily Quiz Architecture, Science Rotation & Markdown Normalization Suite", async (t) => {
  const rootDir = fs.existsSync(path.resolve(process.cwd(), "src")) ? process.cwd() : path.resolve("E:/hsa-practice-platform");
  const homePagePath = path.resolve(rootDir, "src/components/home/CleanTechHomePage.tsx");

  // -------------------------------------------------------------
  // Test 1: Daily Quiz Tab Architecture & Subject Representation
  // -------------------------------------------------------------
  await t.test("1. Homepage Daily Quiz tabs display exactly: Toán, Ngữ văn, Khoa học, Tiếng Anh", () => {
    assert.ok(fs.existsSync(homePagePath), "CleanTechHomePage.tsx must exist");
    const content = fs.readFileSync(homePagePath, "utf-8");

    // Exact required tabs in SUBJECT_TABS
    assert.ok(content.includes('label: "Toán"'), 'Tabs must include "Toán"');
    assert.ok(content.includes('label: "Ngữ văn"'), 'Tabs must include "Ngữ văn"');
    assert.ok(content.includes('label: "Khoa học"'), 'Tabs must include "Khoa học"');
    assert.ok(content.includes('label: "Tiếng Anh"'), 'Tabs must include "Tiếng Anh"');

    // Static "Vật Lí" tab replaced with "Khoa học"
    assert.ok(!content.includes('{ id: "phys", label: "Vật Lí" }'), 'Static "Vật Lí" tab must be replaced');
    assert.ok(content.includes('{ id: "science", label: "Khoa học" }'), 'Must have "Khoa học" tab');

    // Shows rotated Science subject in question meta when active
    assert.ok(
      content.includes("currentQ.scienceSubject") || content.includes("Môn hôm nay:") || content.includes("Môn:"),
      "Card must display rotated Science subject information"
    );
  });

  // -------------------------------------------------------------
  // Test 2: Deterministic Calendar Date-to-Subject Rotation
  // -------------------------------------------------------------
  await t.test("2. Deterministic calendar date-to-subject rotation across 5 HSA Science subjects", () => {
    assert.strictEqual(HSA_SCIENCE_SUBJECTS.length, 5, "Must have exactly 5 HSA Science subjects");
    assert.deepStrictEqual(
      [...HSA_SCIENCE_SUBJECTS],
      ["Vật lí", "Hóa học", "Sinh học", "Lịch sử", "Địa lí"],
      "Subjects must match the official 5 HSA Science subjects"
    );

    // Consistency on the same calendar date
    const date1 = new Date(2026, 10, 1); // 2026-11-01
    const subjA = getScheduledScienceSubject(date1);
    const subjB = getScheduledScienceSubject(date1);
    const subjC = getScheduledScienceSubject("2026-11-01");
    assert.strictEqual(subjA, subjB, "Same Date object must yield the exact same subject");
    assert.strictEqual(subjA, subjC, "Date string YYYY-MM-DD must yield the exact same subject as Date object");

    // 5 consecutive days must cycle through all 5 subjects in exact circular order
    const day0 = new Date(2026, 10, 1);
    const day1 = new Date(2026, 10, 2);
    const day2 = new Date(2026, 10, 3);
    const day3 = new Date(2026, 10, 4);
    const day4 = new Date(2026, 10, 5);
    const day5 = new Date(2026, 10, 6); // completes full cycle back to day0 subject

    const s0 = getScheduledScienceSubject(day0);
    const s1 = getScheduledScienceSubject(day1);
    const s2 = getScheduledScienceSubject(day2);
    const s3 = getScheduledScienceSubject(day3);
    const s4 = getScheduledScienceSubject(day4);
    const s5 = getScheduledScienceSubject(day5);

    const distinctFive = new Set([s0, s1, s2, s3, s4]);
    assert.strictEqual(distinctFive.size, 5, "5 consecutive days must cover all 5 distinct Science subjects");
    assert.strictEqual(s5, s0, "Day 5 must cycle back to Day 0 subject");

    // Check circular index transition
    const idx0 = HSA_SCIENCE_SUBJECTS.indexOf(s0);
    assert.strictEqual(s1, HSA_SCIENCE_SUBJECTS[(idx0 + 1) % 5], "Day 1 must be next in cycle");
    assert.strictEqual(s2, HSA_SCIENCE_SUBJECTS[(idx0 + 2) % 5], "Day 2 must be +2 in cycle");
    assert.strictEqual(s3, HSA_SCIENCE_SUBJECTS[(idx0 + 3) % 5], "Day 3 must be +3 in cycle");
    assert.strictEqual(s4, HSA_SCIENCE_SUBJECTS[(idx0 + 4) % 5], "Day 4 must be +4 in cycle");
  });

  // -------------------------------------------------------------
  // Test 3: Safe Fallback When Subject Has 0 Questions
  // -------------------------------------------------------------
  await t.test("3. Safe fallback logic when a Science subject contains 0 questions in the bank", () => {
    const fixedDate = new Date(2026, 10, 1);
    const scheduled = getScheduledScienceSubject(fixedDate);
    const schedIdx = HSA_SCIENCE_SUBJECTS.indexOf(scheduled);
    const nextSubj = HSA_SCIENCE_SUBJECTS[(schedIdx + 1) % 5];
    const secondNextSubj = HSA_SCIENCE_SUBJECTS[(schedIdx + 2) % 5];

    // Case 3a: Scheduled subject has 0 questions, next subject has questions
    const mockBankWithNextOnly = [
      { id: "mock-1", subject: nextSubj, text: "Câu hỏi môn " + nextSubj },
    ];
    const resA = getScienceSubjectWithFallback(fixedDate, mockBankWithNextOnly);
    assert.strictEqual(resA.scheduledSubject, scheduled, "Scheduled subject must be tracked");
    assert.strictEqual(resA.subject, nextSubj, "Must automatically fallback to the next available subject in the cycle");
    assert.strictEqual(resA.fallbackOccurred, true, "Fallback flag must be true");
    assert.strictEqual(resA.attempts, 1, "Should take 1 step to find next subject");

    // Case 3b: Scheduled AND next subject both have 0 questions, second-next has questions
    const mockBankWithSecondNext = [
      { id: "mock-2", subject: secondNextSubj, text: "Câu hỏi môn " + secondNextSubj },
    ];
    const resB = getScienceSubjectWithFallback(fixedDate, mockBankWithSecondNext);
    assert.strictEqual(resB.subject, secondNextSubj, "Must skip 0-question subjects and land on second-next");
    assert.strictEqual(resB.fallbackOccurred, true);
    assert.strictEqual(resB.attempts, 2);

    // Case 3c: Entire bank has 0 questions across all subjects
    const emptyBank = [];
    const resC = getScienceSubjectWithFallback(fixedDate, emptyBank);
    assert.ok(resC.subject, "Must return a valid subject without crashing");

    // getDailyScienceQuestion with empty bank must return safe builtin fallback card
    const fallbackQuestion = getDailyScienceQuestion(fixedDate, []);
    assert.ok(fallbackQuestion, "Must return a question card");
    assert.ok(fallbackQuestion.stem && fallbackQuestion.stem.length > 0, "Question card must not be empty");
    assert.ok(fallbackQuestion.options && fallbackQuestion.options.length === 4, "Must have 4 options");
    assert.ok(fallbackQuestion.correctAnswer, "Must have a correct answer");
    assert.strictEqual(fallbackQuestion.subjectTab, "science", "Tab must be science");
  });

  // -------------------------------------------------------------
  // Test 4: Daily Questions Determinism Across All 4 Tabs
  // -------------------------------------------------------------
  await t.test("4. Daily questions for all 4 tabs remain deterministic and consistent for a calendar date", () => {
    const testDate = "2026-11-01";
    const daily1 = getDailyQuizQuestions(testDate);
    const daily2 = getDailyQuizQuestions(testDate);

    // Must have all 4 tabs
    assert.ok(daily1.math, "Must have Math question");
    assert.ok(daily1.lit, "Must have Lit question");
    assert.ok(daily1.science, "Must have Science question");
    assert.ok(daily1.eng, "Must have English question");

    // Deterministic consistency
    assert.strictEqual(daily1.math.id, daily2.math.id, "Math question must be identical on the same date");
    assert.strictEqual(daily1.lit.id, daily2.lit.id, "Lit question must be identical on the same date");
    assert.strictEqual(daily1.science.id, daily2.science.id, "Science question must be identical on the same date");
    assert.strictEqual(daily1.eng.id, daily2.eng.id, "English question must be identical on the same date");

    // Science subject must be one of the 5 official subjects
    assert.ok(
      HSA_SCIENCE_SUBJECTS.includes(daily1.science.scienceSubject),
      `Science question must be from 5 subjects, got: ${daily1.science.scienceSubject}`
    );
  });

  // -------------------------------------------------------------
  // Test 5: Markdown Quotation Normalization (**"..."**, *"..."*, curly quotes)
  // -------------------------------------------------------------
  await t.test("5. Preprocessing normalizes **\"...\"** and *\"...\"* to <strong> and <em> tags", () => {
    // 5a. Double quotes wrapped in double asterisks
    const inputBoldQuotes = 'Xác định nghĩa của từ **"phát triển"** trong câu.';
    const outBold = normalizeMarkdownQuotes(inputBoldQuotes);
    assert.ok(!outBold.includes('**"'), "Must remove leading ** before quote");
    assert.ok(!outBold.includes('"**'), "Must remove trailing ** after quote");
    assert.ok(outBold.includes('<strong>"phát triển"</strong>'), 'Must convert to <strong>"phát triển"</strong>');

    // 5b. Double quotes wrapped in single asterisks (italic)
    const inputItalicQuotes = '*"Although renewable energy has seen exponential growth, fossil fuels still dominate."*';
    const outItalic = normalizeMarkdownQuotes(inputItalicQuotes);
    assert.ok(!outItalic.startsWith('*"'), "Must remove leading * before quote");
    assert.ok(!outItalic.endsWith('"*'), "Must remove trailing * after quote");
    assert.ok(
      outItalic.includes('<em>"Although renewable energy has seen exponential growth, fossil fuels still dominate."</em>'),
      "Must wrap italic quote in <em> tags"
    );

    // 5c. Curly quote variants: “...” and ‘...’
    const inputCurlyBold = 'Văn bản **“Nam quốc sơn hà”** là bản tuyên ngôn độc lập.';
    const outCurlyBold = normalizeMarkdownQuotes(inputCurlyBold);
    assert.ok(outCurlyBold.includes('<strong>“Nam quốc sơn hà”</strong>'), "Must support curly double quotes in bold");

    const inputCurlyItalic = 'Đọc đoạn trích: *“Thuyết tương đối của Einstein”* và trả lời câu hỏi.';
    const outCurlyItalic = normalizeMarkdownQuotes(inputCurlyItalic);
    assert.ok(outCurlyItalic.includes('<em>“Thuyết tương đối của Einstein”</em>'), "Must support curly double quotes in italic");

    // 5d. Single curly quotes: ‘...’
    const inputSingleCurly = "Khái niệm *‘quán tính’* trong cơ học cổ điển.";
    const outSingleCurly = normalizeMarkdownQuotes(inputSingleCurly);
    assert.ok(outSingleCurly.includes("<em>‘quán tính’</em>"), "Must support single curly quotes");

    // 5e. Multiple occurrences in one string
    const inputMultiple = 'So sánh **"tài trợ"**, *"giúp đỡ"* và **“doanh thu”**.';
    const outMultiple = normalizeMarkdownQuotes(inputMultiple);
    assert.ok(outMultiple.includes('<strong>"tài trợ"</strong>'), "First match converted to strong");
    assert.ok(outMultiple.includes('<em>"giúp đỡ"</em>'), "Second match converted to em");
    assert.ok(outMultiple.includes('<strong>“doanh thu”</strong>'), "Third match converted to strong");
    assert.ok(!outMultiple.includes("**"), "Must not leave raw double asterisks");

    // 5f. Full pipeline verification via preprocessLatex
    const piped = preprocessLatex('Tìm lỗi sai trong câu: **"Galileo Galile là nhà vật lí"**.');
    assert.ok(piped.includes('<strong>"Galileo Galile là nhà vật lí"</strong>'), "preprocessLatex must include quote normalization");
  });

  // -------------------------------------------------------------
  // Test 6: Zero Regression on LaTeX Math Delimiters & Formulas
  // -------------------------------------------------------------
  await t.test("6. Normalization does NOT break inline $...$ or display $$...$$ math formulas", () => {
    // Math containing asterisk (multiplication) must not be corrupted
    const inputMathAsterisk = 'Cho $x * y = z$ và $$a * b + c * d = 0$$, xác định **"nghiệm"** của hệ.';
    const outMath = normalizeMarkdownQuotes(inputMathAsterisk);

    // Prose converted
    assert.ok(outMath.includes('<strong>"nghiệm"</strong>'), 'Prose **"nghiệm"** converted');

    // Math untouched
    assert.ok(outMath.includes('$x * y = z$'), 'Inline math with * must be completely preserved');
    assert.ok(outMath.includes('$$a * b + c * d = 0$$'), 'Display math with * must be completely preserved');

    // PreprocessLatex end-to-end check with KaTeX rendering
    const testMathFull = 'Tính tích phân $\\int_0^1 (x * 2)\\,dx$ và cho biết kết quả **"chính xác"**.';
    const processed = preprocessLatex(testMathFull);
    assert.ok(processed.includes('<strong>"chính xác"</strong>'), "Bold quote normalized");

    // Verify KaTeX renders the math segment without throwing
    const mathMatch = processed.match(/\$([^$]+)\$/);
    assert.ok(mathMatch, "Math delimiter must remain intact");
    const rendered = katex.renderToString(mathMatch[1], { throwOnError: true });
    assert.ok(rendered.includes("katex-html"), "KaTeX must successfully render the math formula without syntax errors");
  });

  // -------------------------------------------------------------
  // Test 7: Adversarial Edge Cases & Component Fallback Integrity
  // -------------------------------------------------------------
  await t.test("7. Adversarial edge cases: punctuation inside asterisks, triple asterisks, escaped quotes & CleanTech fallback", () => {
    // 7a. Trailing comma/period inside asterisks
    const inComma = 'Đoạn trích *"Mùa xuân nho nhỏ",* sáng tác năm 1980.';
    const outComma = normalizeMarkdownQuotes(inComma);
    assert.ok(!outComma.includes('*"'), "Must remove leading *");
    assert.ok(!outComma.includes(',*'), "Must not leave trailing ,*");
    assert.ok(outComma.includes('<em>"Mùa xuân nho nhỏ",</em>'), "Trailing comma must be cleanly wrapped inside <em>");

    const inPeriod = 'Chủ tịch Hồ Chí Minh khẳng định: **"Không có gì quý hơn độc lập tự do".**';
    const outPeriod = normalizeMarkdownQuotes(inPeriod);
    assert.ok(outPeriod.includes('<strong>"Không có gì quý hơn độc lập tự do".</strong>'), "Trailing period must be wrapped inside <strong>");

    // 7b. Triple asterisks (bold + italic)
    const inTriple = 'Từ ***"đặc biệt"*** trong câu văn';
    const outTriple = normalizeMarkdownQuotes(inTriple);
    assert.ok(outTriple.includes('<strong><em>"đặc biệt"</em></strong>'), "Triple asterisks must convert to <strong><em>");

    // 7c. Escaped quotes
    const inEscaped = 'Từ **\\"phát triển\\"** trong câu';
    const outEscaped = normalizeMarkdownQuotes(inEscaped);
    assert.ok(outEscaped.includes('<strong>\\"phát triển\\"</strong>'), "Escaped quotes must be normalized");

    // 7d. Standalone CleanTechHomePage questions fallback integrity
    const pageSource = fs.readFileSync(homePagePath, "utf-8");
    // Ensure English tab fallback does NOT point to SAMPLE_QUESTIONS[3] (which is Physics)
    assert.ok(!pageSource.includes("eng: SAMPLE_QUESTIONS[3]"), "English fallback must not point to Physics (SAMPLE_QUESTIONS[3])");
    assert.ok(!pageSource.includes("science: BUILTIN_SCIENCE_FALLBACKS[scheduledSci] || SAMPLE_QUESTIONS[2]"), "Science fallback must not point to Lit (SAMPLE_QUESTIONS[2])");
  });

  // -------------------------------------------------------------
  // Test 8: HTML <u> (Underline) Tag Preservation & Zero Math Corruption
  // -------------------------------------------------------------
  await t.test("8. HTML <u> (Underline) tags in English & Vietnamese questions are preserved without being mangled by math operators", () => {
    // English question test case (from user bug report)
    const englishStem = "Pointing at someone is usually considered rude but it is <u > acceptable</u> when teachers want to attract their students' attention in class.";
    const processedEng = preprocessLatex(englishStem);

    // Whitespace inside <u > should be healed to <u>
    assert.ok(processedEng.includes("<u>"), "Messy '<u >' must be normalized to '<u>'");
    assert.ok(processedEng.includes("</u>"), "'</u>' must remain intact");
    assert.ok(!processedEng.includes("<$u >"), "'<u>' must NOT be converted into '<$u >'");
    assert.ok(!processedEng.includes("$u >"), "Must not treat '<u >' as mathematical inequality");
    assert.ok(!processedEng.includes("when$"), "Must not bleed math delimiter into adjacent words like 'when'");

    // Vietnamese error-identification test case (from user bug report with multiple <u> tags)
    const vnStem = "Xác định một từ/cụm từ <u>SAI</u> về ngữ nghĩa/ logic.\nTối ngày 8 tháng 5, Lễ hội Hoa Phượng Đỏ - Hải Phòng 2026 chính thức <u>tổ chức</u> <u>với chủ đề</u> “Hải Phòng – Hội tụ và Tỏa sáng” <u>diễn ra</u> <u>tại quảng trường</u> Trung tâm Chính trị - Hành chính thành phố.";
    const processedVn = preprocessLatex(vnStem);

    // All 5 <u> tags preserved
    const uCount = (processedVn.match(/<u>/g) || []).length;
    assert.strictEqual(uCount, 5, "All 5 <u> tags must be preserved");

    // Zero math injection into words: 'về', 'tổ chức', 'với', 'diễn ra', 'tại', 'Trung tâm'
    assert.ok(!processedVn.includes("$u >"), "Must not contain math inequality '$u >'");
    assert.ok(!processedVn.includes("v$"), "'về' must not be split into 'v$'");
    assert.ok(!processedVn.includes("t$"), "'tổ chức' must not be split into 't$'");
    assert.ok(!processedVn.includes("di$"), "'diễn ra' must not be split into 'di$'");
    assert.ok(!processedVn.includes("Trung$"), "'Trung tâm' must not be split into 'Trung$'");
    assert.ok(processedVn.includes("<u>SAI</u>"), "<u>SAI</u> must be intact");
    assert.ok(processedVn.includes("<u>tổ chức</u>"), "<u>tổ chức</u> must be intact");
    assert.ok(processedVn.includes("<u>với chủ đề</u>"), "<u>với chủ đề</u> must be intact");
    assert.ok(processedVn.includes("<u>diễn ra</u>"), "<u>diễn ra</u> must be intact");
    assert.ok(processedVn.includes("<u>tại quảng trường</u>"), "<u>tại quảng trường</u> must be intact");
  });
});
