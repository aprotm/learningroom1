const test = require("node:test");
const assert = require("node:assert");
const {
  validateQuestionConstraints,
  autoRemediateQuestion,
  validateExamAssemblyConstraints,
} = require("../scripts/examConstraintValidator.js");

test("HSA Exam Authoring, Extraction & Assembly Constraints Suite", async (t) => {

  // -------------------------------------------------------------
  // PART 1: Ràng buộc khi Soạn đề & Trích đề (Question Constraints)
  // -------------------------------------------------------------

  await t.test("1. Blocks question with unclosed single dollar delimiters", () => {
    const brokenQ = {
      id: "q-test-unclosed",
      text: "Nghiệm của phương trình là $x = \\frac{1}{2}.", // missing closing $
      options: [
        { id: "A", text: "$x = 1$" },
        { id: "B", text: "$x = 2$" },
        { id: "C", text: "$x = 3$" },
        { id: "D", text: "$x = 4$" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
    };
    const res = validateQuestionConstraints(brokenQ);
    assert.strictEqual(res.valid, false, "Must fail validation due to unclosed $");
    assert.ok(res.violations.some((v) => v.code === "UNBALANCED_LATEX_DELIMITERS"));
    assert.strictEqual(res.canBeAssembled, false, "Defective question must not be assembled into exam");
  });

  await t.test("2. Blocks question with bare LaTeX commands outside delimiters", () => {
    const bareQ = {
      id: "q-test-bare",
      text: "Cho hàm số có đạo hàm \\frac{2x}{x^2+1} trên khoảng.",
      options: [
        { id: "A", text: "$1$" },
        { id: "B", text: "$2$" },
        { id: "C", text: "$3$" },
        { id: "D", text: "$4$" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
    };
    const res = validateQuestionConstraints(bareQ);
    assert.strictEqual(res.valid, false);
    assert.ok(res.violations.some((v) => v.code === "BARE_LATEX_COMMANDS"));
  });

  await t.test("3. Blocks question with malformed HTML tag whitespace (<u >, </u >)", () => {
    const malformedHtmlQ = {
      id: "q-test-html",
      text: "Point at someone is <u > acceptable</u> in class.",
      options: [
        { id: "A", text: "Yes" },
        { id: "B", text: "No" },
        { id: "C", text: "Maybe" },
        { id: "D", text: "Never" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
    };
    const res = validateQuestionConstraints(malformedHtmlQ);
    assert.strictEqual(res.valid, false);
    assert.ok(res.violations.some((v) => v.code === "MALFORMED_HTML_TAGS"));
  });

  await t.test("4. Blocks MCQ question with fewer than 4 options or duplicate options", () => {
    const threeOptsQ = {
      id: "q-test-3opts",
      text: "Giá trị của biểu thức $P$ là:",
      options: [
        { id: "A", text: "$1$" },
        { id: "B", text: "$2$" },
        { id: "C", text: "$3$" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
    };
    const res = validateQuestionConstraints(threeOptsQ);
    assert.strictEqual(res.valid, false);
    assert.ok(res.violations.some((v) => v.code === "MCQ_OPTIONS_COUNT_INVALID"));

    const dupOptsQ = {
      id: "q-test-dupopts",
      text: "Giá trị của biểu thức $P$ là:",
      options: [
        { id: "A", text: "$1$" },
        { id: "B", text: "$1$" }, // Duplicate!
        { id: "C", text: "$3$" },
        { id: "D", text: "$4$" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
    };
    const resDup = validateQuestionConstraints(dupOptsQ);
    assert.strictEqual(resDup.valid, false);
    assert.ok(resDup.violations.some((v) => v.code === "DUPLICATE_OPTIONS"));
  });

  await t.test("5. Blocks MCQ question where correctAnswerId mismatches all options", () => {
    const mismatchQ = {
      id: "q-test-mismatch",
      text: "Phương trình có nghiệm là:",
      options: [
        { id: "opt-1", text: "$x = 1$" },
        { id: "opt-2", text: "$x = 2$" },
        { id: "opt-3", text: "$x = 3$" },
        { id: "opt-4", text: "$x = 4$" },
      ],
      correctAnswerId: "opt-99", // Invalid!
      type: "multiple-choice",
    };
    const res = validateQuestionConstraints(mismatchQ);
    assert.strictEqual(res.valid, false);
    assert.ok(res.violations.some((v) => v.code === "CORRECT_ANSWER_MISMATCH"));
  });

  await t.test("6. Blocks quarantined question from being assembled", () => {
    const quarantinedQ = {
      id: "q-quarantined",
      text: "Hàm số đạt cực trị tại:",
      options: [
        { id: "A", text: "$x = 1$" },
        { id: "B", text: "$x = 2$" },
        { id: "C", text: "$x = 3$" },
        { id: "D", text: "$x = 4$" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
      is_quarantined: true,
      quarantine_reason: "Lỗi đồ thị",
    };
    const res = validateQuestionConstraints(quarantinedQ);
    assert.strictEqual(res.valid, false);
    assert.strictEqual(res.canBeAssembled, false);
    assert.ok(res.violations.some((v) => v.code === "QUARANTINED_QUESTION"));
  });

  await t.test("7. Flags duplicate image declaration (both markdown embedding & imageUrl)", () => {
    const dupImgQ = {
      id: "q-dup-img",
      text: "Cho hình chóp như hình vẽ: ![alt](/Images/fig_123.png)",
      imageUrl: "/Images/fig_123.png",
      options: [
        { id: "A", text: "$1$" },
        { id: "B", text: "$2$" },
        { id: "C", text: "$3$" },
        { id: "D", text: "$4$" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
    };
    const res = validateQuestionConstraints(dupImgQ);
    assert.ok(res.violations.some((v) => v.code === "DUPLICATE_IMAGE_DECLARATION"));
  });

  await t.test("8. autoRemediateQuestion self-heals unclosed delimiters, HTML tags and image paths", () => {
    const messyQ = {
      id: "q-messy",
      text: "Nghiệm của phương trình $x = \\pm \\frac{\\pi}{3}$ là: ![alt](Images/fig_01.png) và <u >chú ý</u>",
      imageUrl: "Images/fig_01.png",
      options: [
        { id: "A", text: "$x = \\frac{1}{2}." },
        { id: "B", text: "$x = 1$" },
        { id: "C", text: "$x = 2$" },
        { id: "D", text: "$x = 3$" },
      ],
      correctAnswerId: "A",
      type: "multiple-choice",
    };

    const healed = autoRemediateQuestion(messyQ);
    assert.ok(healed.text.includes("/Images/fig_01.png"), "Markdown image must have leading /");
    assert.ok(healed.text.includes("<u>chú ý</u>"), "HTML tag <u > must be normalized to <u>");
    assert.strictEqual(healed.imageUrl, "/Images/fig_01.png", "imageUrl must have leading /");
    assert.ok(healed.options[0].text.endsWith("$"), "Option A unclosed $ must be closed");
  });

  // -------------------------------------------------------------
  // PART 2: Ràng buộc khi Ghép đề (Exam Assembly Constraints)
  // -------------------------------------------------------------

  await t.test("9. Blocks exam with incorrect Section 1 ratio (requires exactly 35 MCQ + 15 Fill-in)", () => {
    // 50 MCQ and 0 Fill-in is a violation of HSA Part 1
    const sec1Questions = [];
    for (let i = 1; i <= 50; i++) {
      sec1Questions.push({
        id: `q-s1-${i}`,
        questionNumber: i,
        text: `Câu hỏi số ${i}: $x = ${i}$`,
        type: "multiple-choice",
        options: [
          { id: "A", text: "$1$" },
          { id: "B", text: "$2$" },
          { id: "C", text: "$3$" },
          { id: "D", text: "$4$" },
        ],
        correctAnswerId: "A",
      });
    }

    const badExam = {
      id: "hsa-bad-ratio",
      title: "Đề thi thử HSA",
      category: "full",
      durationMinutes: 195,
      sections: [
        {
          id: "sec-1",
          title: "Phần 1: Tư duy định lượng",
          durationMinutes: 75,
          questions: sec1Questions, // 50 MCQ, 0 Fill-in!
        },
      ],
    };

    const res = validateExamAssemblyConstraints(badExam);
    assert.strictEqual(res.valid, false);
    assert.ok(res.violations.some((v) => v.code === "QUANTITATIVE_RATIO_MISMATCH"));
  });

  await t.test("10. Blocks exam with duplicate questions or invalid section timer", () => {
    const sec1Questions = [];
    // 35 MCQ
    for (let i = 1; i <= 35; i++) {
      sec1Questions.push({
        id: `q-s1-mcq-${i}`,
        questionNumber: i,
        text: `Câu hỏi trắc nghiệm số ${i}: $f(${i}) = 0$`,
        type: "multiple-choice",
        options: [
          { id: "A", text: "$1$" },
          { id: "B", text: "$2$" },
          { id: "C", text: "$3$" },
          { id: "D", text: "$4$" },
        ],
        correctAnswerId: "A",
      });
    }
    // 14 distinct Fill-in + 1 duplicate ID!
    for (let i = 36; i <= 49; i++) {
      sec1Questions.push({
        id: `q-s1-fib-${i}`,
        questionNumber: i,
        text: `Câu hỏi điền số ${i}: $T = ${i}$`,
        type: "fill-in-the-blank",
        correctAnswerId: String(i),
      });
    }
    // Duplicate ID
    sec1Questions.push({
      id: "q-s1-fib-36", // Duplicate!
      questionNumber: 50,
      text: "Câu hỏi điền số 50: $T = 50$",
      type: "fill-in-the-blank",
      correctAnswerId: "50",
    });

    const dupExam = {
      id: "hsa-dup-exam",
      title: "Đề thi thử HSA",
      category: "quantitative",
      durationMinutes: 75,
      sections: [
        {
          id: "sec-1",
          title: "Phần 1: Tư duy định lượng",
          durationMinutes: 60, // Wrong timer! Must be 75 mins!
          questions: sec1Questions,
        },
      ],
    };

    const res = validateExamAssemblyConstraints(dupExam);
    assert.strictEqual(res.valid, false);
    assert.ok(res.violations.some((v) => v.code === "DUPLICATE_QUESTION_ID_IN_EXAM"));
    assert.ok(res.violations.some((v) => v.code === "SECTION_1_TIMER_INVALID"));
  });

  await t.test("11. Approves fully compliant Section 1 with exact 35 MCQ + 15 Fill-in, 75 mins", () => {
    const sec1Questions = [];
    for (let i = 1; i <= 35; i++) {
      sec1Questions.push({
        id: `q-valid-mcq-${i}`,
        questionNumber: i,
        text: `Câu hỏi trắc nghiệm số ${i}: $f(${i}) = 0$`,
        type: "multiple-choice",
        options: [
          { id: "A", text: `$${i}$` },
          { id: "B", text: `$${i + 1}$` },
          { id: "C", text: `$${i + 2}$` },
          { id: "D", text: `$${i + 3}$` },
        ],
        correctAnswerId: "A",
      });
    }
    for (let i = 36; i <= 50; i++) {
      sec1Questions.push({
        id: `q-valid-fib-${i}`,
        questionNumber: i,
        text: `Câu hỏi điền số ${i}: Tính giá trị $T = ${i}$`,
        type: "fill-in-the-blank",
        correctAnswerId: String(i),
      });
    }

    const compliantExam = {
      id: "dinh-luong-compliant",
      title: "Đề thi Chuẩn Định Lượng 50 câu",
      category: "quantitative",
      durationMinutes: 75,
      sections: [
        {
          id: "sec-1",
          title: "Phần 1: Tư duy định lượng",
          durationMinutes: 75,
          questions: sec1Questions,
        },
      ],
    };

    const res = validateExamAssemblyConstraints(compliantExam);
    assert.strictEqual(res.valid, true, "Compliant Section 1 exam must pass with zero blocking errors");
    assert.strictEqual(res.blockingErrors.length, 0);
  });
});
