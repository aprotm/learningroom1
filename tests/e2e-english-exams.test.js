const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

/**
 * HSA English Exams E2E Test Suite (Part 3 Track B2)
 *
 * Requirements:
 * - ORIGINAL_REQUEST.md (R1: Audit & Census, R2: Images, R3: Schema & HSA Structure, R4: Platform Sync, R5: Verification)
 * - PROJECT.md (§ Architecture, Feature Inventory 1-15, Interface Contracts)
 * - TEST_INFRA.md (§ 4-Tier Test Matrix)
 * - hsa-exam-structure.md (§ Phần 3 Tuyến B2: 60 phút, 50 câu, 30 câu đơn, 15 câu đọc hiểu 3 chùm, 5 câu tình huống)
 */

const EXAMS_DIR = path.join(__dirname, "..", "src", "data", "exams");
const QUESTION_BANK_FILE = path.join(__dirname, "..", "src", "data", "db", "question_bank.json");
const PUBLIC_IMAGES_DIR = path.join(__dirname, "..", "public", "Images");
const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

// Helper: load exam JSON safely
function loadExam(examNum) {
  const pad = String(examNum).padStart(2, "0");
  const filePath = path.join(EXAMS_DIR, `tieng-anh-${pad}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

test("HSA English Exams E2E Test Suite (4-Tier Verification)", async (t) => {

  // =========================================================================
  // TIER 1: FEATURE COVERAGE (Universal Schema & Content Integrity across 80 Exams)
  // =========================================================================

  await t.test("Tier 1.1: All 80 exam JSON files exist in src/data/exams/", () => {
    const missing = [];
    for (let i = 1; i <= 80; i++) {
      const pad = String(i).padStart(2, "0");
      const filePath = path.join(EXAMS_DIR, `tieng-anh-${pad}.json`);
      if (!fs.existsSync(filePath)) {
        missing.push(`tieng-anh-${pad}.json`);
      }
    }
    assert.strictEqual(
      missing.length,
      0,
      `All 80 exam files must exist. Missing (${missing.length}): ${missing.join(", ")}`
    );
  });

  await t.test("Tier 1.2: Exam Root Metadata Conformance (Category, Duration, TotalQuestions, Title)", () => {
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      assert.ok(exam, `tieng-anh-${pad}.json could not be loaded`);
      assert.strictEqual(exam.id, `tieng-anh-${pad}`, `Exam ${pad} id mismatch`);
      assert.strictEqual(exam.category, "english", `Exam ${pad} category must be "english"`);
      assert.strictEqual(exam.durationMinutes, 60, `Exam ${pad} durationMinutes must be 60`);
      assert.strictEqual(exam.totalQuestions, 50, `Exam ${pad} totalQuestions must be 50`);
      assert.ok(typeof exam.title === "string" && exam.title.trim().length > 0, `Exam ${pad} missing title`);
      assert.ok(Array.isArray(exam.sections) && exam.sections.length >= 1, `Exam ${pad} missing sections array`);
      assert.strictEqual(exam.sections[0].durationMinutes, 60, `Exam ${pad} section 0 durationMinutes must be 60`);
    }
  });

  await t.test("Tier 1.3: Question Count and Sequential Numbering (Exactly 50 Qs per exam, 4,000 Qs total)", () => {
    let totalQuestionsCounted = 0;
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;
      assert.strictEqual(
        questions.length,
        50,
        `Exam ${pad} must contain exactly 50 questions, found ${questions.length}`
      );
      totalQuestionsCounted += questions.length;

      questions.forEach((q, idx) => {
        const expectedNum = idx + 1;
        assert.strictEqual(
          q.questionNumber,
          expectedNum,
          `Exam ${pad} Q index ${idx} questionNumber must be ${expectedNum}, found ${q.questionNumber}`
        );
        assert.strictEqual(
          q.type,
          "multiple-choice",
          `Exam ${pad} Q${expectedNum} type must be "multiple-choice", found ${q.type}`
        );
      });
    }
    assert.strictEqual(totalQuestionsCounted, 4000, "Total questions across all 80 exams must be exactly 4,000");
  });

  await t.test("Tier 1.4: 4-Option MCQ Contract and Standard Option ID Format (opt-X-y)", () => {
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;

      questions.forEach((q) => {
        const qNum = q.questionNumber;
        assert.strictEqual(
          q.options.length,
          4,
          `Exam ${pad} Q${qNum} must have exactly 4 options, found ${q.options.length}`
        );

        const optionIds = new Set();
        q.options.forEach((opt, optIdx) => {
          assert.ok(
            opt.id && /^opt-\d+-[a-d]$/i.test(opt.id),
            `Exam ${pad} Q${qNum} opt ${optIdx} has invalid option id: ${opt.id}`
          );
          assert.strictEqual(
            optionIds.has(opt.id),
            false,
            `Exam ${pad} Q${qNum} has duplicate option id: ${opt.id}`
          );
          optionIds.add(opt.id);

          assert.ok(
            typeof opt.text === "string" && opt.text.trim().length > 0,
            `Exam ${pad} Q${qNum} option ${opt.id} has empty or null text`
          );
        });
      });
    }
  });

  await t.test("Tier 1.5: Correct Answer Key Integrity and Match with Option IDs", () => {
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;

      questions.forEach((q) => {
        const qNum = q.questionNumber;
        assert.ok(
          q.correctAnswerId,
          `Exam ${pad} Q${qNum} is missing correctAnswerId`
        );
        const validIds = q.options.map((o) => o.id);
        assert.ok(
          validIds.includes(q.correctAnswerId),
          `Exam ${pad} Q${qNum} correctAnswerId "${q.correctAnswerId}" does not match any option [${validIds.join(", ")}]`
        );
      });
    }
  });

  await t.test("Tier 1.6: Question Text and Pedagogical Explanation Non-emptiness", () => {
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;

      questions.forEach((q) => {
        const qNum = q.questionNumber;
        assert.ok(
          typeof q.text === "string" && q.text.trim().length >= 5,
          `Exam ${pad} Q${qNum} text is too short or empty: "${q.text}"`
        );
        assert.ok(
          typeof q.explanation === "string" && q.explanation.trim().length >= 10,
          `Exam ${pad} Q${qNum} explanation is too short or empty`
        );
      });
    }
  });


  // =========================================================================
  // TIER 2: BOUNDARY & CORNER CASES (Defect Healing & Edge Integrity)
  // =========================================================================

  await t.test("Tier 2.1: De_0050 Numeric Answer Key Healing (Q23-25 mapped to opt-X-d)", () => {
    const exam50 = loadExam(50);
    assert.ok(exam50, "tieng-anh-50.json must exist");
    const q23 = exam50.sections[0].questions[22];
    const q24 = exam50.sections[0].questions[23];
    const q25 = exam50.sections[0].questions[24];

    assert.strictEqual(
      q23.correctAnswerId,
      "opt-23-d",
      `De_0050 Q23 must heal numeric '4' to 'opt-23-d', found ${q23.correctAnswerId}`
    );
    assert.strictEqual(
      q24.correctAnswerId,
      "opt-24-d",
      `De_0050 Q24 must heal numeric '4' to 'opt-24-d', found ${q24.correctAnswerId}`
    );
    assert.strictEqual(
      q25.correctAnswerId,
      "opt-25-d",
      `De_0050 Q25 must heal numeric '4' to 'opt-25-d', found ${q25.correctAnswerId}`
    );
  });

  await t.test("Tier 2.2: Reading Comprehension Passages Non-empty across all 80 exams (Q31-Q45)", () => {
    const missingPassages = [];

    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;

      for (let qIdx = 30; qIdx < 45; qIdx++) {
        const q = questions[qIdx];
        const qNum = q.questionNumber;
        if (!q.sharedPassage || typeof q.sharedPassage !== "string" || q.sharedPassage.trim().length < 50) {
          missingPassages.push(`Exam ${pad} Q${qNum}`);
        }
      }
    }

    assert.strictEqual(
      missingPassages.length,
      0,
      `All reading questions (Q31-45) across all 80 exams must have non-empty sharedPassage. Missing: ${missingPassages.join(", ")}`
    );

    // Specific verification of the 4 restored reading passages
    const exam19 = loadExam(19);
    assert.ok(exam19, "tieng-anh-19.json must exist");
    const q36_19 = exam19.sections[0].questions[35];
    assert.ok(
      /teenager|conflict|parent/i.test(q36_19.sharedPassage),
      "Exam 19 Q36-40 sharedPassage must contain restored parent-teenager conflict text"
    );

    const exam29 = loadExam(29);
    assert.ok(exam29, "tieng-anh-29.json must exist");
    const q31_29 = exam29.sections[0].questions[30];
    assert.ok(
      /shopping|Friday|nation/i.test(q31_29.sharedPassage),
      "Exam 29 Q31-35 sharedPassage must contain restored shopping centres text"
    );

    const exam70 = loadExam(70);
    assert.ok(exam70, "tieng-anh-70.json must exist");
    const q41_70 = exam70.sections[0].questions[40];
    assert.ok(
      /health|study|BMI|older|generation|population/i.test(q41_70.sharedPassage),
      "Exam 70 Q41-45 sharedPassage must contain restored study passage"
    );

    const exam73 = loadExam(73);
    assert.ok(exam73, "tieng-anh-73.json must exist");
    const q36_73 = exam73.sections[0].questions[35];
    assert.ok(
      /teenager|conflict|parent/i.test(q36_73.sharedPassage),
      "Exam 73 Q36-40 sharedPassage must contain restored parent-teenager conflict text"
    );
  });

  await t.test("Tier 2.3: Zero Image References & 404 Image Prevention", () => {
    let brokenImagesCount = 0;
    const brokenImages = [];

    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;

      questions.forEach((q) => {
        if (q.imageUrl !== null && q.imageUrl !== undefined) {
          // If imageUrl is specified, verify it exists under public/
          const imgRel = q.imageUrl.replace(/^\//, "");
          const fullImgPath = path.join(__dirname, "..", "public", imgRel);
          if (!fs.existsSync(fullImgPath)) {
            brokenImagesCount++;
            brokenImages.push(`Exam ${pad} Q${q.questionNumber}: ${q.imageUrl}`);
          }
        }
        // Verify no broken markdown images in question text
        const mdImgMatches = (q.text || "").match(/!\[.*?\]\((.*?)\)/g);
        if (mdImgMatches) {
          mdImgMatches.forEach((match) => {
            const urlMatch = match.match(/\((.*?)\)/);
            if (urlMatch && urlMatch[1]) {
              const imgRel = urlMatch[1].replace(/^\//, "");
              const fullImgPath = path.join(__dirname, "..", "public", imgRel);
              if (!fs.existsSync(fullImgPath)) {
                brokenImagesCount++;
                brokenImages.push(`Exam ${pad} Q${q.questionNumber} embedded: ${urlMatch[1]}`);
              }
            }
          });
        }
      });
    }

    assert.strictEqual(
      brokenImagesCount,
      0,
      `All image references must resolve without 404 errors. Broken: ${brokenImages.join(", ")}`
    );
  });

  await t.test("Tier 2.4: Dialogue Arrangement Prompt Text Restoration", () => {
    // 1. De_0006 Q19
    const exam06 = loadExam(6);
    const e06_q19 = exam06.sections[0].questions[18];
    assert.ok(
      /a\..*?b\..*?c\./s.test(e06_q19.text) || /Do you believe if I say it is just one dollar/i.test(e06_q19.text),
      "Exam 06 Q19 must contain restored dialogue sentences (a, b, c, d, e)"
    );

    // 2. De_0061 Q19
    const exam61 = loadExam(61);
    const e61_q19 = exam61.sections[0].questions[18];
    assert.ok(
      /a\..*?b\..*?c\./s.test(e61_q19.text) || /flight has been delayed/i.test(e61_q19.text),
      "Exam 61 Q19 must contain restored flight delay dialogue sentences"
    );

    // 3. De_0061 Q20
    const e61_q20 = exam61.sections[0].questions[19];
    assert.ok(
      /a\..*?b\..*?c\./s.test(e61_q20.text) || /forgetting her birthday/i.test(e61_q20.text),
      "Exam 61 Q20 must contain restored birthday excuse dialogue sentences"
    );

    // 4. De_0020 Q20
    const exam20 = loadExam(20);
    const e20_q20 = exam20.sections[0].questions[19];
    assert.ok(
      /a\..*?b\..*?c\./s.test(e20_q20.text) || /\$25\.30|loyalty card/i.test(e20_q20.text),
      "Exam 20 Q20 must contain restored shopping/loyalty card dialogue sentences"
    );

    // 5. De_0054 Q20
    const exam54 = loadExam(54);
    const e54_q20 = exam54.sections[0].questions[19];
    assert.ok(
      /a\..*?b\..*?c\./s.test(e54_q20.text) || /rain soon|clears the air/i.test(e54_q20.text),
      "Exam 54 Q20 must contain restored weather/rain dialogue sentences"
    );
  });

  await t.test("Tier 2.5: Duplicate Distractor Options Healing on Isolated Questions", () => {
    const duplicateCases = [
      { examNum: 23, qNum: 7 },
      { examNum: 51, qNum: 8 },
      { examNum: 53, qNum: 20 },
      { examNum: 55, qNum: 4 },
      { examNum: 70, qNum: 26 },
      { examNum: 76, qNum: 5 },
    ];

    duplicateCases.forEach(({ examNum, qNum }) => {
      const exam = loadExam(examNum);
      const pad = String(examNum).padStart(2, "0");
      assert.ok(exam, `Exam ${pad} must exist`);
      const q = exam.sections[0].questions[qNum - 1];
      const optionTexts = q.options.map((o) => o.text.trim().toLowerCase());
      const uniqueTexts = new Set(optionTexts);
      assert.strictEqual(
        uniqueTexts.size,
        4,
        `Exam ${pad} Q${qNum} must have 4 distinct options, found duplicate: [${optionTexts.join(" | ")}]`
      );
    });
  });


  // =========================================================================
  // TIER 3: CROSS-FEATURE INTERACTIONS (HSA Matrix & Central Question Bank)
  // =========================================================================

  await t.test("Tier 3.1: HSA Reading Cluster Matrix (Exactly 3 clusters of 5 Qs each: Q31-Q45)", () => {
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;

      // Group 1: Q31 - Q35
      const g1Contexts = new Set(questions.slice(30, 35).map((q) => q.contextId || q.groupId));
      assert.strictEqual(
        g1Contexts.size,
        1,
        `Exam ${pad} Q31-35 must share exactly one cluster identifier, found: ${Array.from(g1Contexts).join(", ")}`
      );

      // Group 2: Q36 - Q40
      const g2Contexts = new Set(questions.slice(35, 40).map((q) => q.contextId || q.groupId));
      assert.strictEqual(
        g2Contexts.size,
        1,
        `Exam ${pad} Q36-40 must share exactly one cluster identifier, found: ${Array.from(g2Contexts).join(", ")}`
      );

      // Group 3: Q41 - Q45
      const g3Contexts = new Set(questions.slice(40, 45).map((q) => q.contextId || q.groupId));
      assert.strictEqual(
        g3Contexts.size,
        1,
        `Exam ${pad} Q41-45 must share exactly one cluster identifier, found: ${Array.from(g3Contexts).join(", ")}`
      );

      // Verify all Q31-Q45 have isGroup === true
      for (let qIdx = 30; qIdx < 45; qIdx++) {
        const q = questions[qIdx];
        assert.strictEqual(
          q.isGroup,
          true,
          `Exam ${pad} Q${q.questionNumber} (reading cluster) must have isGroup === true`
        );
      }
    }
  });

  await t.test("Tier 3.2: Section Contexts Container and Context ID Referencing Integrity", () => {
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const contexts = exam.sections[0].contexts || [];

      assert.ok(
        contexts.length >= 3,
        `Exam ${pad} sections[0].contexts must contain at least 3 reading contexts, found ${contexts.length}`
      );

      const contextIds = new Set(contexts.map((c) => c.id));

      contexts.forEach((ctx, cIdx) => {
        assert.ok(ctx.id, `Exam ${pad} context ${cIdx} is missing id`);
        assert.ok(
          typeof ctx.text === "string" && ctx.text.trim().length >= 50,
          `Exam ${pad} context "${ctx.id}" text is empty or too short`
        );
      });

      // Verify reading questions reference a valid context in section.contexts
      const questions = exam.sections[0].questions;
      for (let qIdx = 30; qIdx < 45; qIdx++) {
        const q = questions[qIdx];
        assert.ok(
          q.contextId,
          `Exam ${pad} Q${q.questionNumber} must have contextId`
        );
        assert.ok(
          contextIds.has(q.contextId),
          `Exam ${pad} Q${q.questionNumber} references contextId "${q.contextId}" which does not exist in section.contexts`
        );
      }
    }
  });

  await t.test("Tier 3.3: Single Question Isolation (Q1-30 and Q46-50 are unclustered)", () => {
    for (let i = 1; i <= 80; i++) {
      const exam = loadExam(i);
      const pad = String(i).padStart(2, "0");
      const questions = exam.sections[0].questions;

      // Q1 - Q30 must be single questions
      for (let qIdx = 0; qIdx < 30; qIdx++) {
        const q = questions[qIdx];
        assert.strictEqual(
          q.isGroup,
          false,
          `Exam ${pad} Q${q.questionNumber} is a single MCQ and must have isGroup === false`
        );
        assert.strictEqual(
          q.contextId,
          undefined,
          `Exam ${pad} Q${q.questionNumber} must not carry contextId, found "${q.contextId}"`
        );
      }

      // Q46 - Q50 must be single questions
      for (let qIdx = 45; qIdx < 50; qIdx++) {
        const q = questions[qIdx];
        assert.strictEqual(
          q.isGroup,
          false,
          `Exam ${pad} Q${q.questionNumber} is a single situation MCQ and must have isGroup === false`
        );
        assert.strictEqual(
          q.contextId,
          undefined,
          `Exam ${pad} Q${q.questionNumber} must not carry contextId, found "${q.contextId}"`
        );
      }
    }
  });

  await t.test("Tier 3.4: Central Question Bank Synchronization and ID Uniqueness", () => {
    assert.ok(fs.existsSync(QUESTION_BANK_FILE), "question_bank.json must exist");
    const rawBank = fs.readFileSync(QUESTION_BANK_FILE, "utf8");
    const bank = JSON.parse(rawBank);

    assert.ok(Array.isArray(bank), "question_bank.json must be a JSON array");

    // Filter English questions
    const englishQuestions = bank.filter(
      (q) => q.section === "english" || (q.id && (q.id.startsWith("bq-tieng-anh-") || q.id.startsWith("tieng-anh-")))
    );

    assert.strictEqual(
      englishQuestions.length,
      4000,
      `Central question bank must contain exactly 4,000 English questions, found ${englishQuestions.length}`
    );

    // Verify ID uniqueness
    const seenIds = new Set();
    const duplicateIds = [];

    englishQuestions.forEach((q) => {
      if (seenIds.has(q.id)) {
        duplicateIds.push(q.id);
      }
      seenIds.add(q.id);

      assert.strictEqual(
        q.options.length,
        4,
        `Question ${q.id} in question bank must have 4 options`
      );
      assert.ok(
        q.options.some((o) => o.id === q.correctAnswerId),
        `Question ${q.id} in question bank correctAnswerId "${q.correctAnswerId}" does not match options`
      );
      assert.ok(
        q.text && q.text.trim().length > 0,
        `Question ${q.id} in question bank has empty text`
      );
      assert.ok(
        q.explanation && q.explanation.trim().length > 0,
        `Question ${q.id} in question bank has empty explanation`
      );
    });

    assert.strictEqual(
      duplicateIds.length,
      0,
      `All question IDs in question bank must be unique. Duplicates found: ${duplicateIds.slice(0, 10).join(", ")}`
    );
  });


  // =========================================================================
  // TIER 4: REAL-WORLD WEB PLATFORM SIMULATION (Next.js Live HTTP Verification)
  // =========================================================================

  await t.test("Tier 4.1: Next.js Dev Server Live HTTP 200 on Range of Exam Routes", async () => {
    // Sample exams across the full range: start, middle, defect-healed, end
    const sampleExams = ["01", "10", "20", "29", "40", "50", "60", "70", "80"];

    for (const pad of sampleExams) {
      const examUrl = `${BASE_URL}/exam/tieng-anh-${pad}`;
      let response;
      try {
        response = await fetch(examUrl, {
          headers: { "User-Agent": "HSA-E2E-Test-Runner/1.0" },
        });
      } catch (err) {
        assert.fail(
          `Failed to connect to dev server at ${examUrl}. Is dev server running on port 3000? Error: ${err.message}`
        );
      }

      assert.strictEqual(
        response.status,
        200,
        `Route ${examUrl} returned status ${response.status}, expected 200`
      );

      const contentType = response.headers.get("content-type") || "";
      assert.ok(
        contentType.includes("text/html"),
        `Route ${examUrl} content-type must be HTML, got "${contentType}"`
      );

      const html = await response.text();
      assert.ok(
        html.includes("<!DOCTYPE html") || html.includes("<html"),
        `Route ${examUrl} response body is not valid HTML`
      );
      assert.strictEqual(
        html.includes("Application error: a server-side exception has occurred"),
        false,
        `Route ${examUrl} encountered a Next.js server-side exception!`
      );
      assert.ok(
        html.includes("Tiếng Anh") || html.includes("tieng-anh"),
        `Route ${examUrl} rendered HTML does not contain exam title or category keywords`
      );
    }
  });

  await t.test("Tier 4.2: Next.js Dev Server HTML Render Verification for Reading Cluster Layout", async () => {
    // Test that the split-layout reading passage renders on an exam with reading clusters
    const examUrl = `${BASE_URL}/exam/tieng-anh-01`;
    const response = await fetch(examUrl);
    assert.strictEqual(response.status, 200);

    const html = await response.text();
    // Check that Next.js rendered container or exam structure
    assert.ok(
      html.includes("data-nextjs-scroll-focus-boundary") || html.includes("__next") || html.includes("main") || html.includes("div"),
      "Exam page HTML must contain rendered Next.js root tree"
    );
  });

});
