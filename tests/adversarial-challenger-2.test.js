const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

// Load scoringHelper from src/lib/scoringHelper.ts
const { isAnswerCorrect } = require("../src/lib/scoringHelper.ts");
const dailyQuizServicePath = path.resolve(__dirname, "../src/lib/dailyQuizService.ts");
const dailyQuizServiceContent = fs.readFileSync(dailyQuizServicePath, "utf8");

test("Challenger 2 Empirical Adversarial Stress Testing & State Invariants", async (suite) => {

  // =========================================================================
  // 1. DASHBOARD EMPTY ATTEMPTS VS MULTI-ATTEMPTS PROGRESSION
  // =========================================================================
  await suite.test("1. Dashboard: Empty Attempts (attempts = []) vs Progression State Invariants", async (t) => {
    
    // Model the exact Section Breakdown computation from ScoreProgressionChart.tsx
    function computeSectionBreakdown(attempts) {
      const quant = { correct: 0, total: 0 };
      const qual = { correct: 0, total: 0 };
      const sci = { correct: 0, total: 0, trackName: "Khoa học / Tiếng Anh" };

      attempts.forEach(att => {
        att.sectionScores?.forEach(sec => {
          const title = (sec.sectionTitle || "").toLowerCase();
          if (title.includes("toán") || title.includes("định lượng")) {
            quant.correct += sec.correctCount;
            quant.total += sec.totalQuestions;
          } else if (title.includes("văn") || title.includes("định tính")) {
            qual.correct += sec.correctCount;
            qual.total += sec.totalQuestions;
          } else if (
            title.includes("khoa học") || 
            title.includes("tiếng anh") || 
            title.includes("english") || 
            title.includes("khtn") || 
            title.includes("khxh") || 
            title.includes("lý") || 
            title.includes("hóa") || 
            title.includes("sinh") || 
            title.includes("sử") || 
            title.includes("địa")
          ) {
            sci.correct += sec.correctCount;
            sci.total += sec.totalQuestions;
            if (title.includes("tiếng anh") || title.includes("english")) {
              sci.trackName = "Ngoại ngữ (Tiếng Anh)";
            } else if (title.includes("khtn") || title.includes("lý") || title.includes("hóa") || title.includes("sinh")) {
              sci.trackName = "Khoa học Tự nhiên";
            } else if (title.includes("khxh") || title.includes("sử") || title.includes("địa")) {
              sci.trackName = "Khoa học Xã hội";
            }
          }
        });
      });

      const quantAcc = quant.total > 0 ? Math.round((quant.correct / quant.total) * 100) : 0;
      const qualAcc = qual.total > 0 ? Math.round((qual.correct / qual.total) * 100) : 0;
      const sciAcc = sci.total > 0 ? Math.round((sci.correct / sci.total) * 100) : 0;

      return {
        quant: { ...quant, acc: quantAcc },
        qual: { ...qual, acc: qualAcc },
        sci: { ...sci, acc: sciAcc },
      };
    }

    // Model SVG Chart points from ScoreProgressionChart.tsx
    function computeChartPoints(attempts, targetScore = 110) {
      if (attempts.length === 0) return null;

      const svgWidth = 600;
      const svgHeight = 220;
      const padLeft = 45;
      const padRight = 30;
      const padTop = 25;
      const padBottom = 35;
      const chartW = svgWidth - padLeft - padRight;
      const chartH = svgHeight - padTop - padBottom;

      const chronologicalAttempts = [...attempts]
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        .slice(-10);

      const points = chronologicalAttempts.map((att, idx) => {
        const x = chronologicalAttempts.length === 1
          ? padLeft + chartW / 2
          : padLeft + (idx / (chronologicalAttempts.length - 1)) * chartW;
        const normalizedScore = Math.max(0, Math.min(150, att.score));
        const y = padTop + chartH - (normalizedScore / 150) * chartH;
        return { x, y, score: att.score, date: att.createdAt, title: att.examTitle };
      });

      const polylinePoints = points.map(p => `${p.x},${p.y}`).join(" ");
      const areaPolygonPoints = points.length >= 2
        ? `${points[0].x},${padTop + chartH} ${polylinePoints} ${points[points.length - 1].x},${padTop + chartH}`
        : "";

      const targetY = padTop + chartH - (Math.min(150, Math.max(0, targetScore)) / 150) * chartH;

      let scoreTrend = null;
      if (chronologicalAttempts.length >= 2) {
        const first = chronologicalAttempts[0].score;
        const latest = chronologicalAttempts[chronologicalAttempts.length - 1].score;
        const diff = latest - first;
        scoreTrend = {
          diff,
          isPositive: diff >= 0,
          text: diff >= 0 ? `+${diff.toFixed(1)}đ` : `${diff.toFixed(1)}đ`,
        };
      }

      return { points, polylinePoints, areaPolygonPoints, targetY, scoreTrend };
    }

    // Model Telemetry Banner computations from StudentTelemetryBanner.tsx
    function computeTelemetryMetrics(stats, targetScore = 110) {
      const totalExams = stats.totalExamsTaken;
      const bestScore = stats.highestScore;
      const avgScore = stats.averageScore;
      const totalDurationSec = stats.totalDurationSeconds;

      const gapValue = bestScore > 0 ? bestScore - targetScore : -targetScore;
      const isTargetAchieved = bestScore > 0 && gapValue >= 0;
      const gapFormatted = Math.abs(gapValue).toFixed(1);
      const targetProgressPercent = bestScore > 0 
        ? Math.min(100, Math.round((bestScore / (targetScore || 1)) * 100)) 
        : 0;

      const avgMinutesPerExam = totalExams > 0 && totalDurationSec > 0 
        ? Math.round(totalDurationSec / totalExams / 60) 
        : 0;

      return {
        bestScoreDisplay: bestScore > 0 ? `${bestScore}` : "--",
        avgScoreDisplay: avgScore > 0 ? avgScore.toFixed(1) : "--",
        gapValue,
        isTargetAchieved,
        gapFormatted,
        targetProgressPercent,
        avgMinutesPerExam,
        avgMinutesDisplay: avgMinutesPerExam > 0 ? `${avgMinutesPerExam}` : "Chưa có dữ liệu"
      };
    }

    await t.test("1.1 Cold Start: Zero attempts (attempts = []) produces 0% accuracy without NaN", () => {
      const breakdown = computeSectionBreakdown([]);
      assert.equal(breakdown.quant.total, 0);
      assert.equal(breakdown.quant.correct, 0);
      assert.equal(breakdown.quant.acc, 0);
      assert.equal(Number.isNaN(breakdown.quant.acc), false);

      assert.equal(breakdown.qual.total, 0);
      assert.equal(breakdown.qual.correct, 0);
      assert.equal(breakdown.qual.acc, 0);
      assert.equal(Number.isNaN(breakdown.qual.acc), false);

      assert.equal(breakdown.sci.total, 0);
      assert.equal(breakdown.sci.correct, 0);
      assert.equal(breakdown.sci.acc, 0);
      assert.equal(Number.isNaN(breakdown.sci.acc), false);

      const chart = computeChartPoints([]);
      assert.equal(chart, null, "Chart returns null when attempts = [], triggering honest empty state");

      const tele = computeTelemetryMetrics({
        totalExamsTaken: 0,
        highestScore: 0,
        averageScore: 0,
        totalDurationSeconds: 0,
      });
      assert.equal(tele.bestScoreDisplay, "--");
      assert.equal(tele.avgScoreDisplay, "--");
      assert.equal(tele.avgMinutesDisplay, "Chưa có dữ liệu");
      assert.equal(tele.targetProgressPercent, 0);
      assert.equal(Number.isNaN(tele.targetProgressPercent), false);
    });

    await t.test("1.2 Single Attempt (attempts.length === 1): Centers node, suppresses line & trend", () => {
      const singleAttempt = [{
        id: "att-1",
        userId: "u1",
        examId: "e1",
        examTitle: "Đề Khảo Thí 01",
        score: 95.5,
        maxScore: 150,
        percentage: 63.7,
        sectionScores: [
          { sectionId: "s1", sectionTitle: "Tư duy Định lượng", correctCount: 32, totalQuestions: 50, score: 32 },
          { sectionId: "s2", sectionTitle: "Tư duy Định tính", correctCount: 30, totalQuestions: 50, score: 30 },
          { sectionId: "s3", sectionTitle: "Khoa học Tự nhiên", correctCount: 33, totalQuestions: 50, score: 33 },
        ],
        answers: {},
        durationSeconds: 9800,
        createdAt: "2026-11-01T10:00:00.000Z",
      }];

      const chart = computeChartPoints(singleAttempt, 110);
      assert.ok(chart);
      assert.equal(chart.points.length, 1);
      // Coordinate x should be centered: padLeft (45) + chartW (525) / 2 = 307.5
      assert.equal(chart.points[0].x, 45 + 525 / 2);
      assert.equal(Number.isNaN(chart.points[0].x), false, "X coordinate must not be NaN");
      assert.equal(Number.isNaN(chart.points[0].y), false, "Y coordinate must not be NaN");
      assert.equal(chart.areaPolygonPoints, "", "Polygon points must be empty string for 1 point");
      assert.equal(chart.scoreTrend, null, "scoreTrend must be null when attempts < 2");

      const breakdown = computeSectionBreakdown(singleAttempt);
      assert.equal(breakdown.quant.acc, 64);
      assert.equal(breakdown.qual.acc, 60);
      assert.equal(breakdown.sci.acc, 66);
    });

    await t.test("1.3 Progression over Multiple Attempts (N = 5): Proper sorting, bounding, trend", () => {
      const attempts = [
        { id: "a3", createdAt: "2026-11-03T00:00:00Z", score: 105, examTitle: "Đề 3", sectionScores: [] },
        { id: "a1", createdAt: "2026-11-01T00:00:00Z", score: 85, examTitle: "Đề 1", sectionScores: [] },
        { id: "a5", createdAt: "2026-11-05T00:00:00Z", score: 112, examTitle: "Đề 5", sectionScores: [] },
        { id: "a2", createdAt: "2026-11-02T00:00:00Z", score: 92, examTitle: "Đề 2", sectionScores: [] },
        { id: "a4", createdAt: "2026-11-04T00:00:00Z", score: 98, examTitle: "Đề 4", sectionScores: [] },
      ];

      const chart = computeChartPoints(attempts, 110);
      assert.equal(chart.points.length, 5);
      // Oldest first
      assert.equal(chart.points[0].score, 85);
      assert.equal(chart.points[4].score, 112);

      // Trend
      assert.ok(chart.scoreTrend);
      assert.equal(chart.scoreTrend.isPositive, true);
      assert.equal(chart.scoreTrend.text, "+27.0đ");
      assert.equal(chart.scoreTrend.diff, 27);

      // Verify all points are strictly in SVG viewport bounds
      chart.points.forEach((p, idx) => {
        assert.ok(p.x >= 45 && p.x <= 45 + 525, `Point ${idx} X=${p.x} in bounds`);
        assert.ok(p.y >= 25 && p.y <= 25 + 160, `Point ${idx} Y=${p.y} in bounds`);
      });
      assert.ok(chart.areaPolygonPoints.length > 0, "Area polygon points generated");
    });

    await t.test("1.4 Extreme Score Invariants: score = 0, score = 150, out-of-range clamping", () => {
      const extremeAttempts = [
        { id: "e1", createdAt: "2026-11-01T00:00:00Z", score: 0, examTitle: "Min Score", sectionScores: [] },
        { id: "e2", createdAt: "2026-11-02T00:00:00Z", score: 150, examTitle: "Max Score", sectionScores: [] },
        { id: "e3", createdAt: "2026-11-03T00:00:00Z", score: -20, examTitle: "Negative Score (Dirty)", sectionScores: [] },
        { id: "e4", createdAt: "2026-11-04T00:00:00Z", score: 180, examTitle: "Exceeding Score (Dirty)", sectionScores: [] },
      ];

      const chart = computeChartPoints(extremeAttempts, 110);
      // padTop = 25, chartH = 160 -> Bottom is 25 + 160 = 185, Top is 25
      // score = 0 -> y = 185
      assert.equal(chart.points[0].y, 185, "Score 0 maps to bottom baseline");
      // score = 150 -> y = 25
      assert.equal(chart.points[1].y, 25, "Score 150 maps to top line");
      // score = -20 clamped to 0 -> y = 185
      assert.equal(chart.points[2].y, 185, "Negative score clamped to bottom baseline");
      // score = 180 clamped to 150 -> y = 25
      assert.equal(chart.points[3].y, 25, "Over-150 score clamped to top line");
    });
  });

  // =========================================================================
  // 2. TARGET SCORE CALCULATOR MIN, MAX, BOUNDARIES (0, 75, 90, 110, 150)
  // =========================================================================
  await suite.test("2. TargetScoreCalculator: Min, Max, Boundaries & Input Invariants", async (t) => {

    function getOverallEvaluation(score) {
      if (score < 75) {
        return {
          level: "Dưới ngưỡng sàn",
          benchmark: "Dưới điểm trung bình toàn đợt thi HSA (~76 điểm).",
          targetSchools: "Cần củng cố kiến thức nền tảng để nâng tổng điểm lên trên mốc 80.",
        };
      }
      if (score < 90) {
        return {
          level: "Mức Khá · Đạt chuẩn xét tuyển",
          benchmark: "Thuộc top 30% thí sinh tham gia kỳ thi.",
          targetSchools: "Đủ điều kiện xét tuyển vào nhiều ngành thuộc khối Xã hội, Kinh tế cơ bản, Ngôn ngữ của ĐHQGHN, ĐH Thương mại, ĐH Mở.",
        };
      }
      if (score < 110) {
        return {
          level: "Mức Giỏi · Cạnh tranh cao",
          benchmark: "Thuộc top 10% thí sinh điểm cao nhất.",
          targetSchools: "Cơ hội rộng mở vào các ngành kinh tế, công nghệ trọng điểm của ĐHQGHN (VNU), ĐH Kinh tế Quốc dân (NEU), ĐH Ngoại thương (FTU).",
        };
      }
      return {
        level: "Mức Xuất Sắc · Top 2% Toàn quốc",
        benchmark: "Thuộc nhóm thí sinh xuất sắc nhất kỳ thi.",
        targetSchools: "Đủ năng lực cạnh tranh vào các ngành đào tạo mũi nhọn: Khoa học máy tính ĐHQGHN (UET), Y Dược, Kinh tế đối ngoại.",
      };
    }

    function clampSectionInput(value) {
      if (value === "") return "";
      const parsed = parseInt(value, 10);
      if (isNaN(parsed)) return 0;
      return Math.max(0, Math.min(50, parsed));
    }

    function clampSlider(value) {
      return Math.max(0, Math.min(50, Math.round(value) || 0));
    }

    await t.test("2.1 Overall evaluation thresholds (0, 74, 75, 89, 90, 109, 110, 150)", () => {
      // 0 (Min)
      assert.equal(getOverallEvaluation(0).level, "Dưới ngưỡng sàn");
      // 74 (Below Sàn)
      assert.equal(getOverallEvaluation(74).level, "Dưới ngưỡng sàn");
      // 75 (Sàn boundary)
      assert.equal(getOverallEvaluation(75).level, "Mức Khá · Đạt chuẩn xét tuyển");
      // 89 (Below Khá/Giỏi)
      assert.equal(getOverallEvaluation(89).level, "Mức Khá · Đạt chuẩn xét tuyển");
      // 90 (Khá/Giỏi boundary)
      assert.equal(getOverallEvaluation(90).level, "Mức Giỏi · Cạnh tranh cao");
      // 109 (Below Top)
      assert.equal(getOverallEvaluation(109).level, "Mức Giỏi · Cạnh tranh cao");
      // 110 (Top boundary)
      assert.equal(getOverallEvaluation(110).level, "Mức Xuất Sắc · Top 2% Toàn quốc");
      // 150 (Max)
      assert.equal(getOverallEvaluation(150).level, "Mức Xuất Sắc · Top 2% Toàn quốc");
    });

    await t.test("2.2 Slider and Step clamping invariants (0 <= score <= 50)", () => {
      assert.equal(clampSlider(-10), 0, "Negative slider input clamped to 0");
      assert.equal(clampSlider(0), 0);
      assert.equal(clampSlider(25.4), 25);
      assert.equal(clampSlider(50), 50);
      assert.equal(clampSlider(100), 50, "Excess slider input clamped to 50");
      assert.equal(clampSlider(NaN), 0, "NaN clamped to 0");
      assert.equal(clampSlider(null), 0, "null clamped to 0");
      assert.equal(clampSlider(undefined), 0, "undefined clamped to 0");
    });

    await t.test("2.3 Text input parser handling dirty / adversarial user inputs", () => {
      assert.equal(clampSectionInput(""), "", "Empty string preserved during typing");
      assert.equal(clampSectionInput("0"), 0);
      assert.equal(clampSectionInput("50"), 50);
      assert.equal(clampSectionInput("51"), 50, "51 clamped to 50");
      assert.equal(clampSectionInput("9999"), 50, "9999 clamped to 50");
      assert.equal(clampSectionInput("-5"), 0, "Negative string clamped to 0");
      assert.equal(clampSectionInput("invalid"), 0, "Invalid text falls back to 0");
    });

    await t.test("2.4 Static inspection: No overlapping absolute labels in TargetScoreCalculator", () => {
      const calcPath = path.resolve(__dirname, "../src/components/home/TargetScoreCalculator.tsx");
      const calcContent = fs.readFileSync(calcPath, "utf8");

      // Verify that the old overlapping classes were removed
      assert.equal(
        calcContent.includes("absolute left-[73.3%]"),
        false,
        "TargetScoreCalculator must NOT contain old 'absolute left-[73.3%]' text label"
      );
      assert.equal(
        calcContent.includes("grid-cols-4"),
        true,
        "TargetScoreCalculator uses clean non-overlapping grid-cols-4 layout for milestones"
      );
    });
  });

  // =========================================================================
  // 3. NUMERIC COMMA/DOT PARSING RIGOROUS FUZZING
  // =========================================================================
  await suite.test("3. Numeric Comma / Dot Parsing & Fill-in Tolerance", async (t) => {
    
    await t.test("3.1 Comma as decimal separator matches Dot", () => {
      assert.equal(isAnswerCorrect("12,5", "12.5", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("12.5", "12,5", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("0,25", "0.25", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("-6,5", "-6.5", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("-6,0", "-6", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("0,0", "0", "fill-in-the-blank"), true);
    });

    await t.test("3.2 Mobile typing noise: whitespace & trailing dots", () => {
      assert.equal(isAnswerCorrect(" 12,5 ", "12.5", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("12, 5", "12.5", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("12 . 5", "12.5", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("12.", "12", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("- 6", "-6", "fill-in-the-blank"), true);
      assert.equal(isAnswerCorrect("+ 12.5", "12.5", "fill-in-the-blank"), true);
    });

    await t.test("3.3 Precision boundaries and rejection of wrong values", () => {
      assert.equal(isAnswerCorrect("12.5000001", "12.5", "fill-in-the-blank"), true, "Delta < 1e-6 passes");
      assert.equal(isAnswerCorrect("12.5001", "12.5", "fill-in-the-blank"), false, "Delta > 1e-6 fails");
      assert.equal(isAnswerCorrect("-6", "6", "fill-in-the-blank"), false, "Sign mismatch fails");
      assert.equal(isAnswerCorrect("0", "1", "fill-in-the-blank"), false);
      assert.equal(isAnswerCorrect("", "12", "fill-in-the-blank"), false);
      assert.equal(isAnswerCorrect("   ", "12", "fill-in-the-blank"), false);
      assert.equal(isAnswerCorrect("abc", "12", "fill-in-the-blank"), false);
    });

    await t.test("3.4 Unit typing tolerance & parseFloat behavior confirmation", () => {
      // In Vietnamese exam responses, students may type units like "12cm" or "12m"
      // Confirming parseFloat tolerance:
      assert.equal(isAnswerCorrect("12cm", "12", "fill-in-the-blank"), true, "Trailing unit accepted by parseFloat");
      assert.equal(isAnswerCorrect("12m", "12", "fill-in-the-blank"), true, "Trailing unit accepted by parseFloat");
    });
  });

  // =========================================================================
  // 4. DAILY QUIZ READING PASSAGE VS NO-PASSAGE LAYOUT INVARIANTS
  // =========================================================================
  await suite.test("4. Daily Quiz Reading Passage vs No-Passage Layout & State Transitions", async (t) => {

    const homePath = path.resolve(__dirname, "../src/components/home/CleanTechHomePage.tsx");
    const homeContent = fs.readFileSync(homePath, "utf8");

    await t.test("4.1 Split View condition in CleanTechHomePage.tsx", () => {
      // CleanTechHomePage checks `currentQ.passage ? ( ... Split View ... ) : ( ... Single Column ... )`
      assert.ok(
        homeContent.includes("currentQ.passage ?"),
        "CleanTechHomePage dynamically checks currentQ.passage for Split View"
      );
      assert.ok(
        homeContent.includes("lg:col-span-6"),
        "Split view allocates 2 equal 6-col panels on desktop"
      );
    });

    await t.test("4.2 Surrender action does NOT grant daily streak check-in", () => {
      // In CleanTechHomePage, handleSurrender sets isSurrendered = true, isSubmitted = true,
      // but does NOT call triggerDailyCheckIn()
      const surrenderBlock = homeContent.slice(
        homeContent.indexOf("const handleSurrender ="),
        homeContent.indexOf("const handleReset =")
      );
      assert.equal(
        surrenderBlock.includes("triggerDailyCheckIn"),
        false,
        "handleSurrender MUST NEVER call triggerDailyCheckIn"
      );
    });

    await t.test("4.3 Reset action clears input, options, and submission state", () => {
      const resetBlock = homeContent.slice(
        homeContent.indexOf("const handleReset ="),
        homeContent.indexOf("const isCorrect =")
      );
      assert.ok(resetBlock.includes('setFillValue("")'));
      assert.ok(resetBlock.includes("setSelectedOption(null)"));
      assert.ok(resetBlock.includes("setIsSubmitted(false)"));
      assert.ok(resetBlock.includes("setIsSurrendered(false)"));
    });

    await t.test("4.4 Tab change clears prior answer and submission state", () => {
      const tabChangeBlock = homeContent.slice(
        homeContent.indexOf("const handleTabChange ="),
        homeContent.indexOf("const handleMathSubChange =")
      );
      assert.ok(tabChangeBlock.includes('setFillValue("")'));
      assert.ok(tabChangeBlock.includes("setSelectedOption(null)"));
      assert.ok(tabChangeBlock.includes("setIsSubmitted(false)"));
      assert.ok(tabChangeBlock.includes("setIsSurrendered(false)"));
    });

    await t.test("4.5 Daily questions service includes passage and passageTitle", () => {
      assert.ok(
        dailyQuizServiceContent.includes("passage?: string"),
        "SampleQuestionItem has passage field"
      );
      assert.ok(
        dailyQuizServiceContent.includes("passageTitle?: string"),
        "SampleQuestionItem has passageTitle field"
      );
      assert.ok(
        dailyQuizServiceContent.includes("isOrphanPassageQuestion"),
        "dailyQuizService contains orphan passage filter"
      );
    });
  });

});
