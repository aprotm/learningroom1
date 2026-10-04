/**
 * Test Suite: HSA Exam Autopsy™ (Cognitive Behavioral Autopsy & Blindspot Radar)
 * Kiểm thử toàn diện engine giải phẫu tử huyệt hành vi làm bài thi HSA ĐHQGHN.
 */
const assert = require("assert");

// Benchmark time standard per subject (seconds)
const BENCHMARK_TIME_PER_SUBJECT = {
  "toán học": 90,
  "toán": 90,
  "định lượng": 90,
  "văn học": 72,
  "tiếng việt": 72,
  "định tính": 72,
  "vật lý": 72,
  "hóa học": 72,
  "sinh học": 72,
  "lịch sử": 60,
  "địa lý": 60,
  "tiếng anh": 60,
  default: 75,
};

function getBenchmarkTime(subject) {
  if (!subject) return BENCHMARK_TIME_PER_SUBJECT.default;
  const s = subject.toLowerCase().trim();
  for (const key of Object.keys(BENCHMARK_TIME_PER_SUBJECT)) {
    if (s.includes(key)) return BENCHMARK_TIME_PER_SUBJECT[key];
  }
  return BENCHMARK_TIME_PER_SUBJECT.default;
}

/**
 * Autopsy Diagnostic Core implementation under test
 */
function analyzeAutopsyReport(params) {
  const {
    examId,
    attemptId = "attempt-001",
    allQuestions,
    answers,
    reviewKeys = {},
    telemetry = {},
    totalTimeSeconds = 0,
  } = params;

  const findings = [];
  const trapDistribution = {};

  let totalSwitches = 0;
  let switchedCorrectToWrongCount = 0;
  let timeSinkCount = 0;
  let rushCount = 0;
  let timeWastedSeconds = 0;

  let totalLoggedTime = 0;
  let loggedQuestionCount = 0;

  allQuestions.forEach((q, idx) => {
    const qNum = idx + 1;
    const userAns = answers[q.id];
    const correctAns = reviewKeys[q.id]?.correctAnswerId || q.correctAnswerId;
    const explanation = reviewKeys[q.id]?.explanation || q.explanation || "";
    const qTelemetry = telemetry[q.id] || {
      questionId: q.id,
      timeSpentSeconds: 0,
      answerChanges: userAns ? [userAns] : [],
      revisitCount: 1,
    };

    const timeSpent = qTelemetry.timeSpentSeconds || 0;
    if (timeSpent > 0) {
      totalLoggedTime += timeSpent;
      loggedQuestionCount++;
    }

    const changes = qTelemetry.answerChanges || [];
    if (changes.length > 1) {
      totalSwitches += changes.length - 1;
    }

    const isAnswered = Boolean(userAns && userAns.trim() !== "");
    const isCorrect = isAnswered && userAns === correctAns;

    // Hesitation check: Was original answer correct and final answer wrong?
    let isHesitationVictim = false;
    if (!isCorrect && changes.length >= 2) {
      if (changes[0] === correctAns && userAns !== correctAns) {
        switchedCorrectToWrongCount++;
        isHesitationVictim = true;
      }
    }

    const benchmark = getBenchmarkTime(q.subject);

    if (!isCorrect) {
      let archetype = "FOUNDATIONAL_GAP";
      let severity = "warning";
      let title = "Hổng kiến thức nền tảng";
      let diagnosis = "Chưa nắm vững phương pháp hoặc công thức cốt lõi của dạng bài này.";
      let trapExplanation = "";

      const trapKeywords = [
        "bẫy",
        "dễ nhầm",
        "quên điều kiện",
        "chú ý",
        "lưu ý",
        "ngoại lai",
        "không thuộc",
        "ngược dấu",
        "đơn vị",
      ];
      const hasTrapKeyword = trapKeywords.some((k) =>
        explanation.toLowerCase().includes(k)
      );
      const hasNegativePrompt = /không|ngoại trừ|sai/i.test(q.text);

      // 1. Trap Distractor
      if (hasTrapKeyword || hasNegativePrompt) {
        archetype = "TRAP_DISTRACTOR";
        severity = "critical";
        title = hasNegativePrompt
          ? "Sập bẫy phủ định (Từ khóa 'KHÔNG' / 'NGOẠI TRỪ')"
          : "Sập bẫy phương án nhiễu ĐHQGHN";
        diagnosis = hasNegativePrompt
          ? "Bạn đã vội vàng chọn đáp án đúng theo thói quen trong khi câu hỏi yêu cầu tìm phát biểu SAI hoặc KHÔNG ĐÚNG."
          : "Phương án bạn chọn là bẫy gài kinh điển (quên điều kiện xác định, đảo dấu hoặc sai lệch đơn vị quy đổi).";
        trapExplanation = explanation.slice(0, 160);
        trapDistribution["Bẫy đề thi"] = (trapDistribution["Bẫy đề thi"] || 0) + 1;
      }
      // 2. Doubt / Hesitation
      else if (isHesitationVictim) {
        archetype = "DOUBT_HESITATION";
        severity = "critical";
        title = "Tự hủy trực giác đúng (Đổi Đúng → Sai)";
        diagnosis = `Ban đầu bạn đã chọn đáp án đúng (${correctAns}), nhưng sau đó dao động thiếu tự tin và tự sửa thành (${userAns}).`;
        trapDistribution["Dao động tâm lý"] = (trapDistribution["Dao động tâm lý"] || 0) + 1;
      }
      // 3. Time Asymmetry
      else if (timeSpent > benchmark * 2) {
        archetype = "TIME_ASYMMETRY";
        severity = "warning";
        timeSinkCount++;
        timeWastedSeconds += timeSpent - benchmark;
        title = `Nghẽn nhịp nghiêm trọng (${Math.round(timeSpent)}s / chuẩn ${benchmark}s)`;
        diagnosis = `Bạn đã sa lầy quá lâu (${Math.round(timeSpent)}s) vào câu hỏi này mà vẫn không ra kết quả.`;
        trapDistribution["Nghẽn thời gian"] = (trapDistribution["Nghẽn thời gian"] || 0) + 1;
      } else if (timeSpent > 0 && timeSpent < 15 && idx >= allQuestions.length - 8) {
        archetype = "TIME_ASYMMETRY";
        severity = "advisory";
        rushCount++;
        title = "Đánh bừa do hết giờ (Panic Rush)";
        diagnosis = `Làm câu hỏi chỉ trong ${timeSpent}s ở cuối bài thi chứng tỏ bạn bị thiếu thời gian và buộc phải chọn đáp án may rủi.`;
        trapDistribution["Đánh bừa cuối giờ"] = (trapDistribution["Đánh bừa cuối giờ"] || 0) + 1;
      } else {
        trapDistribution["Kiến thức nền"] = (trapDistribution["Kiến thức nền"] || 0) + 1;
      }

      findings.push({
        questionId: q.id,
        questionNumber: qNum,
        subject: q.subject || "Toán học",
        text: q.text,
        archetype,
        severity,
        title,
        diagnosis,
        evidence: {
          timeSpent,
          benchmarkTime: benchmark,
          selectedAnswer: userAns || "Chưa chọn",
          correctAnswer: correctAns,
          trapExplanation,
          answerTrail: changes,
        },
        antidoteSkillId: "QUANT_FUNC_MONOTONICITY",
        antidoteAvailable: true,
      });
    }
  });

  const averageTimePerQuestion =
    loggedQuestionCount > 0
      ? Math.round(totalLoggedTime / loggedQuestionCount)
      : 0;

  return {
    examId,
    attemptId,
    totalQuestions: allQuestions.length,
    totalTimeSeconds,
    pacingSummary: {
      averageTimePerQuestion,
      timeSinkCount,
      rushCount,
      timeWastedSeconds,
    },
    hesitationSummary: {
      switchedCorrectToWrongCount,
      totalSwitches,
    },
    findings,
    trapDistribution,
  };
}

function generateAntidoteDrill(skillId) {
  return [
    {
      id: `antidote-${skillId}-1`,
      text: "Cho hàm số $y = \\log_3(x^2 - 4x + 3)$. Tập xác định $D$ của hàm số là:",
      options: [
        { id: "a", text: "$D = (-\\infty; 1) \\cup (3; +\\infty)$" },
        { id: "b", text: "$D = [1; 3]$" },
        { id: "c", text: "$D = (1; 3)$" },
        { id: "d", text: "$D = (-\\infty; 1] \\cup [3; +\\infty)$" },
      ],
      correctAnswerId: "a",
      explanation: "Điều kiện xác định của $\\log_a(u)$ là $u > 0$.",
      trapWarning: "Bẫy kinh điển: Lấy cả dấu bằng tại 1 và 3.",
      skillId,
    },
    {
      id: `antidote-${skillId}-2`,
      text: "Hàm số $y = \\dfrac{2x + 1}{x - 1}$ đồng biến trên khoảng nào dưới đây?",
      options: [
        { id: "a", text: "$(-\\infty; 1)$ và $(1; +\\infty)$" },
        { id: "b", text: "$\\mathbb{R} \\setminus \\{1\\}$" },
        { id: "c", text: "$(-\\infty; 1) \\cup (1; +\\infty)$" },
        { id: "d", text: "Nghịch biến trên các khoảng xác định" },
      ],
      correctAnswerId: "d",
      explanation: "Ta có $y' = \\dfrac{-3}{(x-1)^2} < 0$. Do đó hàm số luôn nghịch biến!",
      trapWarning: "Bẫy đọc sót đề: Đề hỏi đồng biến nhưng đạo hàm âm.",
      skillId,
    },
    {
      id: `antidote-${skillId}-3`,
      text: "Phương trình $\\sqrt{x - 2} = x - 4$ có bao nhiêu nghiệm thực?",
      options: [
        { id: "a", text: "1 nghiệm duy nhất" },
        { id: "b", text: "2 nghiệm phân biệt" },
        { id: "c", text: "Vô nghiệm" },
        { id: "d", text: "3 nghiệm" },
      ],
      correctAnswerId: "a",
      explanation: "Điều kiện $x \\ge 4$. Bình phương nhận $x = 6$, loại $x = 3$.",
      trapWarning: "Bẫy nghiệm ngoại lai: Quên điều kiện $x \\ge 4$.",
      skillId,
    },
  ];
}

console.log("=== RUNNING HSA EXAM AUTOPSY™ TEST SUITE ===");

// -------------------------------------------------------------
// Test 1: Benchmark Time Mapping
// -------------------------------------------------------------
console.log("\n1. Testing Benchmark Time per Subject...");
{
  assert.strictEqual(getBenchmarkTime("Toán học"), 90);
  assert.strictEqual(getBenchmarkTime("Tư duy định lượng"), 90);
  assert.strictEqual(getBenchmarkTime("Tư duy định tính (Ngữ văn)"), 72);
  assert.strictEqual(getBenchmarkTime("Tiếng Anh"), 60);
  assert.strictEqual(getBenchmarkTime("Vật lý"), 72);
  assert.strictEqual(getBenchmarkTime(undefined), 75);
  console.log(" PASS: Benchmark times strictly adhere to HSA ĐHQGHN structure.");
}

// -------------------------------------------------------------
// Test 2: Trap Distractor Detection (TRAP_DISTRACTOR)
// -------------------------------------------------------------
console.log("\n2. Testing Trap Distractor Detection...");
{
  const mockQuestions = [
    {
      id: "q-trap-1",
      subject: "Toán học",
      text: "Tìm tập xác định của $y = \\sqrt{x-1}$.",
      correctAnswerId: "a",
      explanation: "Học sinh dễ nhầm lẫn và quên điều kiện xác định $x \\ge 1$.",
    },
    {
      id: "q-trap-2",
      subject: "Vật lý",
      text: "Phát biểu nào sau đây là KHÔNG đúng khi nói về sóng điện từ?",
      correctAnswerId: "b",
      explanation: "Sóng điện từ là sóng ngang, không phải sóng dọc.",
    },
  ];

  const report = analyzeAutopsyReport({
    examId: "exam-01",
    allQuestions: mockQuestions,
    answers: { "q-trap-1": "d", "q-trap-2": "a" },
    telemetry: {
      "q-trap-1": { questionId: "q-trap-1", timeSpentSeconds: 40, answerChanges: ["d"] },
      "q-trap-2": { questionId: "q-trap-2", timeSpentSeconds: 30, answerChanges: ["a"] },
    },
  });

  assert.strictEqual(report.findings.length, 2);
  assert.strictEqual(report.findings[0].archetype, "TRAP_DISTRACTOR");
  assert.strictEqual(report.findings[0].severity, "critical");
  assert.strictEqual(report.findings[1].archetype, "TRAP_DISTRACTOR");
  assert(report.findings[1].title.includes("KHÔNG"));
  assert.strictEqual(report.trapDistribution["Bẫy đề thi"], 2);
  console.log(" PASS: Trap Distractor detection correctly identifies trap keywords and negative prompts.");
}

// -------------------------------------------------------------
// Test 3: Hesitation / Doubt Detection (DOUBT_HESITATION)
// -------------------------------------------------------------
console.log("\n3. Testing Hesitation / Doubt Detection...");
{
  const mockQuestions = [
    {
      id: "q-hesitate",
      subject: "Toán học",
      text: "Phương trình $\\log_2(x) = 3$ có nghiệm là:",
      correctAnswerId: "c",
      explanation: "Nghiệm $x = 2^3 = 8$.",
    },
  ];

  // User initially chose "c" (correct), then doubted themselves and switched to "a" (wrong)
  const report = analyzeAutopsyReport({
    examId: "exam-01",
    allQuestions: mockQuestions,
    answers: { "q-hesitate": "a" },
    telemetry: {
      "q-hesitate": {
        questionId: "q-hesitate",
        timeSpentSeconds: 95,
        answerChanges: ["c", "b", "a"],
      },
    },
  });

  assert.strictEqual(report.findings.length, 1);
  const finding = report.findings[0];
  assert.strictEqual(finding.archetype, "DOUBT_HESITATION");
  assert.strictEqual(finding.severity, "critical");
  assert.strictEqual(finding.evidence.answerTrail.length, 3);
  assert.strictEqual(report.hesitationSummary.switchedCorrectToWrongCount, 1);
  assert.strictEqual(report.hesitationSummary.totalSwitches, 2);
  console.log(" PASS: Hesitation analysis accurately catches students switching from correct to wrong answers.");
}

// -------------------------------------------------------------
// Test 4: Time Asymmetry (Time Sink & Panic Rush)
// -------------------------------------------------------------
console.log("\n4. Testing Time Asymmetry Pathology...");
{
  const mockQuestions = [
    {
      id: "q-sink",
      subject: "Toán học", // benchmark 90s
      text: "Tìm giá trị lớn nhất của hàm số...",
      correctAnswerId: "a",
      explanation: "Phương pháp đánh giá bất đẳng thức.",
    },
    ...Array.from({ length: 15 }, (_, i) => ({
      id: `q-mid-${i}`,
      subject: "Toán học",
      text: `Câu hỏi số ${i + 2}`,
      correctAnswerId: "a",
      explanation: "Giải pháp tiêu chuẩn.",
    })),
    {
      id: "q-rush",
      subject: "Toán học",
      text: "Câu hỏi cuối phần thi số 17",
      correctAnswerId: "c",
      explanation: "Giải pháp nhanh.",
    },
  ];

  const report = analyzeAutopsyReport({
    examId: "exam-01",
    allQuestions: mockQuestions,
    answers: {
      "q-sink": "b", // wrong, spent 220s (benchmark 90s)
      "q-rush": "d", // wrong, spent 8s near the end
    },
    telemetry: {
      "q-sink": { questionId: "q-sink", timeSpentSeconds: 220, answerChanges: ["b"] },
      "q-rush": { questionId: "q-rush", timeSpentSeconds: 8, answerChanges: ["d"] },
    },
  });

  const sinkFinding = report.findings.find((f) => f.questionId === "q-sink");
  assert(sinkFinding, "Should find sink question");
  assert.strictEqual(sinkFinding.archetype, "TIME_ASYMMETRY");
  assert.strictEqual(report.pacingSummary.timeSinkCount, 1);
  assert.strictEqual(report.pacingSummary.timeWastedSeconds, 220 - 90);

  const rushFinding = report.findings.find((f) => f.questionId === "q-rush");
  assert(rushFinding, "Should find rushed question");
  assert.strictEqual(rushFinding.archetype, "TIME_ASYMMETRY");
  assert(rushFinding.title.includes("Panic Rush") || rushFinding.title.includes("Đánh bừa"));
  assert.strictEqual(report.pacingSummary.rushCount, 1);
  console.log(" PASS: Time Asymmetry accurately flags both time sinks (>2x benchmark) and end-of-exam panic rushes (<15s).");
}

// -------------------------------------------------------------
// Test 5: Micro-Antidote Drill Generator
// -------------------------------------------------------------
console.log("\n5. Testing Micro-Antidote Drill Generation...");
{
  const drill = generateAntidoteDrill("QUANT_FUNC_MONOTONICITY");
  assert.strictEqual(drill.length, 3, "Drill must contain exactly 3 antidote questions");
  drill.forEach((q, idx) => {
    assert(q.id.startsWith("antidote-"), "Question must have antidote id");
    assert(q.text.length > 10, "Question must have descriptive text");
    assert.strictEqual(q.options.length, 4, "Must have 4 options");
    assert(q.correctAnswerId, "Must have valid correct answer ID");
    assert(q.trapWarning, "Must have explicit trap warning");
  });
  console.log(" PASS: Antidote generator returns 3 anti-trap questions with complete options and trap warnings.");
}

// -------------------------------------------------------------
// Test 6: Default Telemetry Fallback
// -------------------------------------------------------------
console.log("\n6. Testing Default Telemetry Resilience...");
{
  const mockQuestions = [
    {
      id: "q-empty-tel",
      subject: "Ngữ văn",
      text: "Biện pháp tu từ nào được sử dụng?",
      correctAnswerId: "a",
      explanation: "Tác giả sử dụng biện pháp nhân hóa.",
    },
  ];

  const report = analyzeAutopsyReport({
    examId: "exam-fallback",
    allQuestions: mockQuestions,
    answers: { "q-empty-tel": "c" },
    telemetry: {}, // Zero telemetry recorded (e.g. offline or interrupted)
  });

  assert.strictEqual(report.findings.length, 1);
  assert.strictEqual(report.pacingSummary.timeWastedSeconds, 0);
  assert.strictEqual(report.hesitationSummary.totalSwitches, 0);
  console.log(" PASS: System operates reliably when telemetry is empty or disconnected.");
}

console.log("\n=============================================================");
console.log(" ALL 6 HSA EXAM AUTOPSY™ TEST SUITES PASSED (100%)           ");
console.log("=============================================================\n");
