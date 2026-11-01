const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { isAnswerCorrect } = require("../scripts/scoringHelper.js");

// Load CleanTechHomePage source for static inspection of AST & state patterns
const homePath = path.resolve(__dirname, "../src/components/home/CleanTechHomePage.tsx");
const homeContent = fs.readFileSync(homePath, "utf8");

test("Challenger 1 Empirical Adversarial Test Suite", async (suite) => {

  // =========================================================================
  // 1. NUMERIC INPUT VARIATIONS FOR SHORT ANSWER
  // =========================================================================
  await suite.test("1. Numeric Input Variations & Scoring Helper Tolerance", async (t) => {
    await t.test("1.1 Comma, dot, whitespace, and leading zero variations", () => {
      // Standard comma / dot swap
      assert.equal(isAnswerCorrect("2,5", "2.5", "fill-in-the-blank"), true, "2,5 matches 2.5");
      assert.equal(isAnswerCorrect("2.5", "2,5", "fill-in-the-blank"), true, "2.5 matches 2,5");
      assert.equal(isAnswerCorrect(" 2,5 ", "2.5", "fill-in-the-blank"), true, "Padded ' 2,5 ' matches 2.5");
      assert.equal(isAnswerCorrect("2, 5", "2.5", "fill-in-the-blank"), true, "Internal space '2, 5' matches 2.5");
      assert.equal(isAnswerCorrect("2 . 5", "2.5", "fill-in-the-blank"), true, "Internal space '2 . 5' matches 2.5");
      assert.equal(isAnswerCorrect("2.50", "2.5", "fill-in-the-blank"), true, "Trailing zero 2.50 matches 2.5");
      assert.equal(isAnswerCorrect("-6,0", "-6", "fill-in-the-blank"), true, "-6,0 matches -6");
      assert.equal(isAnswerCorrect("-6", "-6.0", "fill-in-the-blank"), true, "-6 matches -6.0");
      assert.equal(isAnswerCorrect("0,75", "0.75", "fill-in-the-blank"), true, "0,75 matches 0.75");
      assert.equal(isAnswerCorrect(".75", "0.75", "fill-in-the-blank"), true, "Leading dot .75 matches 0.75");
      assert.equal(isAnswerCorrect("12.", "12", "fill-in-the-blank"), true, "Trailing dot 12. matches 12");
      assert.equal(isAnswerCorrect("+2.5", "2.5", "fill-in-the-blank"), true, "Explicit plus +2.5 matches 2.5");
      assert.equal(isAnswerCorrect("0", "0.0", "fill-in-the-blank"), true, "0 matches 0.0");
      assert.equal(isAnswerCorrect("0", "-0", "fill-in-the-blank"), true, "0 matches -0");
    });

    await t.test("1.2 Precision tolerance gate (1e-6 boundary)", () => {
      // Delta within 1e-6
      assert.equal(isAnswerCorrect("2.50000001", "2.5", "fill-in-the-blank"), true, "Delta 1e-8 is within tolerance");
      // Delta outside 1e-6
      assert.equal(isAnswerCorrect("2.50001", "2.5", "fill-in-the-blank"), false, "Delta 1e-5 must be rejected");
      assert.equal(isAnswerCorrect("2.5", "2.51", "fill-in-the-blank"), false, "2.5 must not match 2.51");
      assert.equal(isAnswerCorrect("-6", "6", "fill-in-the-blank"), false, "Opposite signs must not match");
    });

    await t.test("1.3 Invalid, empty, or non-numeric inputs", () => {
      assert.equal(isAnswerCorrect("", "-6", "fill-in-the-blank"), false, "Empty string returns false");
      assert.equal(isAnswerCorrect("   ", "-6", "fill-in-the-blank"), false, "Whitespace returns false");
      assert.equal(isAnswerCorrect(undefined, "-6", "fill-in-the-blank"), false, "Undefined returns false");
      assert.equal(isAnswerCorrect(null, "-6", "fill-in-the-blank"), false, "Null returns false");
      assert.equal(isAnswerCorrect("abc", "-6", "fill-in-the-blank"), false, "Alphabetical text returns false");
    });

    await t.test("1.4 Multiple choice option keys normalization", () => {
      assert.equal(isAnswerCorrect("opt-A", "A", "multiple-choice"), true, "opt-A matches A");
      assert.equal(isAnswerCorrect("opt-1-a", "opt-A", "multiple-choice"), true, "opt-1-a matches opt-A");
      assert.equal(isAnswerCorrect("A", "a", "multiple-choice"), true, "A matches a (case insensitive)");
      assert.equal(isAnswerCorrect("B", "C", "multiple-choice"), false, "B does not match C");
    });

    await t.test("1.5 VULNERABILITY AUDIT: Fraction string truncation in parseFloat", () => {
      // In JS, parseFloat("1/3") === 1 and parseFloat("1/4") === 1
      // Because Math.abs(1 - 1) < 1e-6, isAnswerCorrect("1/3", "1/4") returns true!
      const fractionAnomaly1 = isAnswerCorrect("1/3", "1/4", "fill-in-the-blank");
      const fractionAnomaly2 = isAnswerCorrect("2/3", "2/5", "fill-in-the-blank");
      // Documenting this empirical fact:
      assert.equal(fractionAnomaly1, true, "CONFIRMED: parseFloat truncates fraction string at slash, producing false positive for identical numerators");
      assert.equal(fractionAnomaly2, true, "CONFIRMED: parseFloat truncates fraction string at slash");
    });
  });

  // =========================================================================
  // 2. STRESS TEST MCQ SURRENDER & RESET SEQUENCE
  // =========================================================================
  await suite.test("2. MCQ Surrender & Reset State Transition Sequence", async (t) => {
    // Model the exact state machine in CleanTechHomePage
    class DailyQuizStateMachine {
      constructor(currentQ) {
        this.currentQ = currentQ;
        this.activeSubject = "math";
        this.activeMathIndex = 0;
        this.fillValue = "";
        this.selectedOption = null;
        this.isSubmitted = false;
        this.isSurrendered = false;
        this.hasCheckedIn = false;
        this.showCelebration = false;
        this.streakActivity = null;
      }

      handleOptionSelect(optId) {
        if (this.isSubmitted) return;
        this.selectedOption = optId;
        this.isSubmitted = true;
        this.isSurrendered = false;
        if (isAnswerCorrect(optId, this.currentQ.correctAnswer, "multiple-choice")) {
          this.triggerDailyCheckIn();
        }
      }

      handleFillSubmit() {
        if (!this.fillValue.trim()) return;
        this.isSubmitted = true;
        this.isSurrendered = false;
        if (isAnswerCorrect(this.fillValue, this.currentQ.correctAnswer, "fill-in-the-blank")) {
          this.triggerDailyCheckIn();
        }
      }

      handleSurrender() {
        this.isSurrendered = true;
        this.isSubmitted = true;
      }

      handleReset() {
        this.fillValue = "";
        this.selectedOption = null;
        this.isSubmitted = false;
        this.isSurrendered = false;
      }

      handleTabChange(subj) {
        this.activeSubject = subj;
        this.fillValue = "";
        this.selectedOption = null;
        this.isSubmitted = false;
        this.isSurrendered = false;
      }

      handleMathSubChange(idx) {
        this.activeMathIndex = idx;
        this.fillValue = "";
        this.selectedOption = null;
        this.isSubmitted = false;
        this.isSurrendered = false;
      }

      triggerDailyCheckIn() {
        this.hasCheckedIn = true;
        this.showCelebration = true;
      }

      get isCorrect() {
        return this.currentQ.type === "fill-in"
          ? isAnswerCorrect(this.fillValue, this.currentQ.correctAnswer, "fill-in-the-blank")
          : isAnswerCorrect(this.selectedOption || undefined, this.currentQ.correctAnswer, "multiple-choice");
      }

      get bannerType() {
        if (this.isSurrendered) return "surrendered";
        if (this.isCorrect) return "correct";
        return "wrong";
      }

      get areOptionsDisabled() {
        return this.isSubmitted;
      }
    }

    const sampleMCQ = {
      id: "q-math-graph",
      type: "mcq",
      options: [{ id: "A" }, { id: "B" }, { id: "C" }, { id: "D" }],
      correctAnswer: "C",
    };

    await t.test("2.1 Surrender -> Reset -> Re-select Correct sequence clears deadlock", () => {
      const sm = new DailyQuizStateMachine(sampleMCQ);
      assert.equal(sm.isSubmitted, false);
      assert.equal(sm.areOptionsDisabled, false);

      // Step 1: User Surrenders
      sm.handleSurrender();
      assert.equal(sm.isSurrendered, true, "isSurrendered must be true");
      assert.equal(sm.isSubmitted, true, "isSubmitted must be true");
      assert.equal(sm.selectedOption, null, "No option was selected");
      assert.equal(sm.bannerType, "surrendered", "Banner must show surrender guidance");
      assert.equal(sm.hasCheckedIn, false, "Surrendering must NOT grant streak check-in");
      assert.equal(sm.areOptionsDisabled, true, "Options are locked during surrender viewing");

      // Step 2: User clicks 'Làm lại câu này' (Reset)
      sm.handleReset();
      assert.equal(sm.isSubmitted, false, "isSubmitted must be reset to false");
      assert.equal(sm.isSurrendered, false, "isSurrendered must be reset to false");
      assert.equal(sm.selectedOption, null, "selectedOption must be null");
      assert.equal(sm.areOptionsDisabled, false, "Options must be RE-ENABLED (no deadlock)");

      // Step 3: User chooses Correct Answer 'C'
      sm.handleOptionSelect("C");
      assert.equal(sm.isSubmitted, true, "isSubmitted is now true");
      assert.equal(sm.isSurrendered, false, "isSurrendered is false");
      assert.equal(sm.selectedOption, "C", "Selected option is C");
      assert.equal(sm.isCorrect, true, "isCorrect is true");
      assert.equal(sm.bannerType, "correct", "Banner must show Correct result");
      assert.equal(sm.hasCheckedIn, true, "Correct selection triggers daily check-in");
    });

    await t.test("2.2 Select Wrong -> Reset -> Re-select Correct sequence", () => {
      const sm = new DailyQuizStateMachine(sampleMCQ);
      // Select wrong option A
      sm.handleOptionSelect("A");
      assert.equal(sm.isSubmitted, true);
      assert.equal(sm.selectedOption, "A");
      assert.equal(sm.isCorrect, false);
      assert.equal(sm.bannerType, "wrong");
      assert.equal(sm.hasCheckedIn, false);

      // Reset
      sm.handleReset();
      assert.equal(sm.isSubmitted, false);
      assert.equal(sm.selectedOption, null);
      assert.equal(sm.areOptionsDisabled, false);

      // Select correct option C
      sm.handleOptionSelect("C");
      assert.equal(sm.isCorrect, true);
      assert.equal(sm.bannerType, "correct");
      assert.equal(sm.hasCheckedIn, true);
    });

    await t.test("2.3 Tab Switching during Surrender state resets properly", () => {
      const sm = new DailyQuizStateMachine(sampleMCQ);
      sm.handleSurrender();
      assert.equal(sm.isSurrendered, true);

      // Switch tab to literature
      sm.handleTabChange("lit");
      assert.equal(sm.activeSubject, "lit");
      assert.equal(sm.isSubmitted, false, "Switching tab clears submission");
      assert.equal(sm.isSurrendered, false, "Switching tab clears surrender");
      assert.equal(sm.selectedOption, null, "Switching tab clears selection");
      assert.equal(sm.areOptionsDisabled, false, "New tab is immediately interactive");
    });
  });

  // =========================================================================
  // 3. STREAK PERSISTENCE & EVENT BROADCASTING
  // =========================================================================
  await suite.test("3. Streak Persistence & Event Bus Synchronization", async (t) => {
    await t.test("3.1 CleanTechHomePage event listeners and key contract match PROJECT.md", () => {
      // Must use STREAK_STORAGE_KEY
      assert.ok(homeContent.includes("STREAK_STORAGE_KEY"), "Must use STREAK_STORAGE_KEY");
      // Must listen to hsa_streak_updated and storage
      assert.ok(homeContent.includes('window.addEventListener("hsa_streak_updated"'), "Listens to hsa_streak_updated");
      assert.ok(homeContent.includes('window.addEventListener("storage"'), "Listens to storage cross-tab events");
      // Must clean up listeners in unmount return
      assert.ok(homeContent.includes('window.removeEventListener("hsa_streak_updated"'), "Cleans up hsa_streak_updated listener");
      assert.ok(homeContent.includes('window.removeEventListener("storage"'), "Cleans up storage listener");
      // Must dispatch Event
      assert.ok(homeContent.includes('window.dispatchEvent(new Event("hsa_streak_updated"))'), "Dispatches hsa_streak_updated");
    });

    await t.test("3.2 Streak check-in idempotency logic", () => {
      const todayStr = "2026-11-01";
      // Simulate triggerDailyCheckIn logic
      const simulateCheckIn = (existingData) => {
        const currentData = existingData || {
          checkInDates: [],
          streakDays: 0,
          lastCheckInDate: null,
          totalMinutesToday: 0,
          totalQuestionsToday: 0,
          totalCorrectToday: 0,
          lastActiveDate: todayStr,
        };

        const currentDates = currentData.checkInDates || [];
        const isAlreadyCheckedIn = currentDates.includes(todayStr);
        const updatedDates = isAlreadyCheckedIn ? currentDates : [...currentDates, todayStr];

        return {
          ...currentData,
          checkInDates: updatedDates,
          streakDays: isAlreadyCheckedIn ? (currentData.streakDays || 1) : ((currentData.streakDays || 0) + 1),
          lastCheckInDate: todayStr,
          totalMinutesToday: Math.max((currentData.totalMinutesToday || 0) + 5, 5),
          totalQuestionsToday: (currentData.totalQuestionsToday || 0) + 1,
          totalCorrectToday: (currentData.totalCorrectToday || 0) + 1,
          lastActiveDate: todayStr,
        };
      };

      // Day 1 first check-in
      const step1 = simulateCheckIn(null);
      assert.equal(step1.streakDays, 1, "First check-in sets streak to 1");
      assert.deepEqual(step1.checkInDates, [todayStr]);
      assert.equal(step1.totalQuestionsToday, 1);
      assert.equal(step1.totalCorrectToday, 1);

      // Day 1 second check-in (same day idempotent check)
      const step2 = simulateCheckIn(step1);
      assert.equal(step2.streakDays, 1, "Second check-in on SAME DAY must NOT increment streakDays");
      assert.equal(step2.checkInDates.length, 1, "checkInDates must not contain duplicates");
      assert.equal(step2.totalQuestionsToday, 2, "totalQuestionsToday increments");
      assert.equal(step2.totalCorrectToday, 2, "totalCorrectToday increments");
    });
  });

  // =========================================================================
  // 4. EXAM CATALOG FILTERS & EMPTY STATE
  // =========================================================================
  await suite.test("4. Exam Catalog Filters & Empty State Handling", async (t) => {
    // Model the catalog filter and count logic from CleanTechHomePage
    const mockExams = [
      { id: "1", title: "Đề thi Tư duy định lượng số 01", category: "quantitative", durationMinutes: 75, description: "Toán học" },
      { id: "2", title: "Đề thi Tư duy định tính số 01", category: "qualitative", durationMinutes: 60, description: "Ngữ văn" },
      { id: "3", title: "Đề thi Tiếng Anh HSA", category: "english", durationMinutes: 60, description: "Ngoại ngữ" },
      { id: "4", title: "Đề thi Khoa học Tự nhiên", category: "science", durationMinutes: 60, description: "Lí Hóa Sinh" },
      { id: "5", title: "Đề thi HSA Chuẩn Toàn Phần 150 Câu", category: "full", durationMinutes: 195, description: "Tổng hợp" },
      { id: "6", title: "Đề thi Tổng hợp ĐHQGHN Đợt 1", category: "custom", durationMinutes: 195, description: "Thi thử" },
    ];

    const evaluateCatalog = (exams, searchQuery, activeFilter) => {
      let quant = 0, qual = 0, eng = 0, sci = 0, full = 0;

      exams.forEach((e) => {
        const isQuant = e.category === "quantitative" || e.title.toLowerCase().includes("định lượng");
        const isQual = e.category === "qualitative" || e.title.toLowerCase().includes("định tính");
        const isEng = e.category === "english" || e.title.toLowerCase().includes("tiếng anh");
        const isSci = e.category === "science" || e.title.toLowerCase().includes("khoa học");
        const isFull = e.category === "full" || (e.durationMinutes > 60 && !isQuant && !isQual && !isEng && !isSci);

        if (isQuant) quant++;
        if (isQual) qual++;
        if (isEng) eng++;
        if (isSci) sci++;
        if (isFull) full++;
      });

      const filtered = exams.filter((exam) => {
        const matchesSearch =
          exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (exam.description && exam.description.toLowerCase().includes(searchQuery.toLowerCase()));

        if (!matchesSearch) return false;

        if (activeFilter === "all") return true;
        if (activeFilter === "quantitative") {
          return exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
        }
        if (activeFilter === "qualitative") {
          return exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
        }
        if (activeFilter === "english") {
          return exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
        }
        if (activeFilter === "science") {
          return exam.category === "science" || exam.title.toLowerCase().includes("khoa học");
        }
        if (activeFilter === "full") {
          const isQuant = exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
          const isQual = exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
          const isEng = exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
          const isSci = exam.category === "science" || exam.title.toLowerCase().includes("khoa học");
          return exam.category === "full" || (exam.durationMinutes > 60 && !isQuant && !isQual && !isEng && !isSci);
        }
        return true;
      });

      return {
        filteredExams: filtered,
        counts: {
          all: exams.length,
          quantitative: quant,
          qualitative: qual,
          english: eng,
          science: sci,
          full,
        },
      };
    };

    await t.test("4.1 Badge Counts match filtered cards for all category filters", () => {
      const filters = ["all", "quantitative", "qualitative", "english", "science", "full"];
      for (const filter of filters) {
        const res = evaluateCatalog(mockExams, "", filter);
        const expectedCount = filter === "all" ? res.counts.all : res.counts[filter];
        assert.equal(
          res.filteredExams.length,
          expectedCount,
          `Filter '${filter}' card count (${res.filteredExams.length}) must strictly equal badge count (${expectedCount})`
        );
      }
    });

    await t.test("4.2 Special regex characters in search query do not throw errors", () => {
      const specialQueries = ["[abc]", ".*", "(\\d+)", "?!test", "$100", "+", "^start"];
      for (const q of specialQueries) {
        assert.doesNotThrow(() => {
          const res = evaluateCatalog(mockExams, q, "all");
          assert.equal(Array.isArray(res.filteredExams), true);
        }, `Query '${q}' must not throw regex error`);
      }
    });

    await t.test("4.3 Empty search result and clear filter recovery", () => {
      const res = evaluateCatalog(mockExams, "TỪ KHÓA HOÀN TOÀN KHÔNG TỒN TẠI", "all");
      assert.equal(res.filteredExams.length, 0, "No exams match unknown query");

      // Verify that CleanTechHomePage renders empty state with clear action
      assert.ok(homeContent.includes("displayedExams.length === 0"), "Handles 0 exams");
      assert.ok(homeContent.includes("Không tìm thấy đề thi phù hợp"), "Has empty state message");
      assert.ok(homeContent.includes("Xóa bộ lọc tìm kiếm"), "Has reset button");
      assert.ok(homeContent.includes('setSearchQuery("")'), "Resets search query");
      assert.ok(homeContent.includes('setActiveFilter("all")'), "Resets filter to all");
      assert.ok(homeContent.includes("setVisibleCount(12)"), "Resets visible count");
    });
  });
});
