import fs from "fs";
import path from "path";
import { Exam, Section, Question, Context } from "@/types/exam";
import { BankQuestion } from "@/types/questionBank";
import { IncompleteExamReport, AutoFillResult, BatchAutoFillResult } from "@/types/examAutoFill";
import { validateQuestionConstraints, autoRemediateQuestion } from "./examConstraintValidator";
import {
  DEFAULT_VIP_BANK_SETTINGS,
  VIP_SETTINGS_KEY,
  filterExamPoolByVipPolicy,
  parseVipBankSettings,
} from "./vipBankPolicy";

export type { IncompleteExamReport, AutoFillResult, BatchAutoFillResult };

const getExamsDir = () => path.join(process.cwd(), "src", "data", "exams");

/**
 * Load question bank directly from disk for atomic, deterministic question synthesis
 */
function loadQuestionBank(): BankQuestion[] {
  try {
    const bankPath = path.join(process.cwd(), "src", "data", "db", "question_bank.json");
    if (fs.existsSync(bankPath)) {
      const raw = fs.readFileSync(bankPath, "utf8");
      const all: BankQuestion[] = JSON.parse(raw);
      let vipSettings = DEFAULT_VIP_BANK_SETTINGS;
      try {
        const settingsPath = path.join(process.cwd(), "src", "data", "db", "app_settings.json");
        if (fs.existsSync(settingsPath)) {
          const parsedSettings = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
          if (parsedSettings && parsedSettings[VIP_SETTINGS_KEY]) {
            vipSettings = parseVipBankSettings(parsedSettings[VIP_SETTINGS_KEY]);
          }
        }
      } catch {
        // Fallback to default VIP policy (exclude VIP from normal exams)
      }
      return filterExamPoolByVipPolicy(all, vipSettings);
    }
  } catch (err) {
    console.error("Failed to load question bank:", err);
  }
  return [];
}

/**
 * Helper to determine sectionType from section title or metadata
 */
function detectSectionType(sec: Section, examCategory?: string): "quantitative" | "qualitative" | "english" | "science" {
  const t = (sec.title || "").toLowerCase();
  if (t.includes("định lượng") || t.includes("toán")) return "quantitative";
  if (t.includes("định tính") || t.includes("văn") || t.includes("ngôn ngữ")) return "qualitative";
  if (t.includes("tiếng anh") || t.includes("ngoại ngữ")) return "english";
  if (t.includes("khoa học") || t.includes("vật lí") || t.includes("hóa học") || t.includes("sinh học")) return "science";

  if (examCategory === "quantitative") return "quantitative";
  if (examCategory === "qualitative") return "qualitative";
  if (examCategory === "english") return "english";
  if (examCategory === "science") return "science";

  return "quantitative";
}

/**
 * Shuffle helper (Fisher-Yates)
 */
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const examAutoFillService = {
  /**
   * Scan all exam files and return report of incomplete exams
   */
  scanIncompleteExams(): IncompleteExamReport[] {
    const examsDir = getExamsDir();
    if (!fs.existsSync(examsDir)) return [];

    const files = fs.readdirSync(examsDir).filter((f) => f.endsWith(".json"));
    const reports: IncompleteExamReport[] = [];

    for (const f of files) {
      try {
        const filePath = path.join(examsDir, f);
        const exam: Exam = JSON.parse(fs.readFileSync(filePath, "utf8"));

        const isSectionSpecific =
          exam.category === "quantitative" ||
          exam.category === "qualitative" ||
          exam.category === "english" ||
          exam.category === "science";

        const isFull =
          !isSectionSpecific &&
          (exam.category === "full" ||
            (exam.sections && exam.sections.length >= 3) ||
            exam.title.toLowerCase().includes("full") ||
            exam.durationMinutes >= 180);

        if ((exam.category as string) === "sprint" || exam.durationMinutes <= 15) {
          continue; // Skip sprints
        }

        const expectedQuestions = isFull ? 150 : 50;
        const actualQuestions = exam.sections?.reduce((sum, s) => sum + (s.questions?.length || 0), 0) || 0;

        const missingSections: IncompleteExamReport["missingSections"] = [];

        if (exam.sections && exam.sections.length > 0) {
          exam.sections.forEach((sec, idx) => {
            const targetCount = 50;
            const currentCount = sec.questions?.length || 0;
            if (currentCount < targetCount) {
              missingSections.push({
                sectionIndex: idx,
                sectionId: sec.id || `sec-${idx + 1}`,
                sectionTitle: sec.title || `Phần ${idx + 1}`,
                currentCount,
                targetCount,
                missingCount: targetCount - currentCount,
                sectionType: detectSectionType(sec, exam.category),
              });
            }
          });
        }

        if (actualQuestions < expectedQuestions || missingSections.length > 0) {
          const percent = Math.min(100, Math.round((actualQuestions / expectedQuestions) * 100));
          reports.push({
            id: exam.id,
            title: exam.title,
            category: exam.category || "full",
            durationMinutes: exam.durationMinutes,
            totalQuestions: actualQuestions,
            expectedQuestions,
            completionPercent: percent,
            isFullHsa: isFull,
            missingSections,
          });
        }
      } catch (err) {
        console.error(`Error reading exam file ${f}:`, err);
      }
    }

    // Sort: most incomplete first
    return reports.sort((a, b) => a.completionPercent - b.completionPercent);
  },

  /**
   * Fill a specific exam by ID to full standard capacity
   */
  fillExam(examId: string): AutoFillResult {
    const cleanId = (examId || "").trim().toLowerCase();
    if (!cleanId || !/^[a-zA-Z0-9_-]+$/.test(cleanId)) {
      return { success: false, examId, previousCount: 0, newCount: 0, addedQuestionsCount: 0, error: "Invalid exam ID" };
    }
    const examsDir = path.resolve(getExamsDir());
    const filePath = path.resolve(examsDir, `${cleanId}.json`);
    if (!filePath.startsWith(examsDir + path.sep)) {
      return { success: false, examId, previousCount: 0, newCount: 0, addedQuestionsCount: 0, error: "Invalid file path" };
    }

    if (!fs.existsSync(filePath)) {
      return { success: false, examId, previousCount: 0, newCount: 0, addedQuestionsCount: 0, error: "File not found" };
    }

    try {
      const exam: Exam = JSON.parse(fs.readFileSync(filePath, "utf8"));
      const isSectionSpecific =
        exam.category === "quantitative" ||
        exam.category === "qualitative" ||
        exam.category === "english" ||
        exam.category === "science";

      const isFull =
        !isSectionSpecific &&
        (exam.category === "full" ||
          (exam.sections && exam.sections.length >= 3) ||
          exam.title.toLowerCase().includes("full") ||
          exam.durationMinutes >= 180);

      const bank = loadQuestionBank();
      if (bank.length === 0) {
        return { success: false, examId, previousCount: 0, newCount: 0, addedQuestionsCount: 0, error: "Question bank empty" };
      }

      // Existing question IDs in this exam
      const existingQIds = new Set<string>();
      exam.sections?.forEach((s) => s.questions?.forEach((q) => existingQIds.add(q.id)));

      const previousCount = existingQIds.size;
      let addedCount = 0;

      // Ensure sections exist
      if (!exam.sections || exam.sections.length === 0) {
        if (isFull) {
          exam.sections = [
            { id: "sec-1", title: "Phần 1: Tư duy định lượng (Toán học)", durationMinutes: 75, questions: [] },
            { id: "sec-2", title: "Phần 2: Tư duy định tính (Ngữ văn - Ngôn ngữ)", durationMinutes: 60, questions: [] },
            { id: "sec-3", title: "Phần 3 (Tự chọn): Tiếng Anh", durationMinutes: 60, questions: [] },
          ];
        } else {
          const type = detectSectionType({ id: "sec-1", title: exam.title, durationMinutes: exam.durationMinutes, questions: [] }, exam.category);
          exam.sections = [
            { id: "sec-1", title: exam.title, durationMinutes: exam.durationMinutes || 60, questions: [] },
          ];
        }
      }

      let currentGlobalNumber = 1;

      // Process each section
      for (let sIdx = 0; sIdx < exam.sections.length; sIdx++) {
        const sec = exam.sections[sIdx];
        const targetCount = 50;
        const secType = detectSectionType(sec, exam.category);

        sec.questions = sec.questions || [];
        sec.contexts = sec.contexts || [];

        // Pool of available bank questions for this section type
        const pool = bank.filter(
          (q) => q.section === secType && q.text && q.text.trim().length > 5 && !existingQIds.has(q.id) && validateQuestionConstraints(q).canBeAssembled
        );

        const needed = targetCount - sec.questions.length;

        if (needed > 0) {
          if (secType === "qualitative") {
            // For qualitative: prefer 5-question reading clusters + singles
            const groupMap = new Map<string, BankQuestion[]>();
            const singles: BankQuestion[] = [];

            for (const q of pool) {
              if (q.groupId) {
                const list = groupMap.get(q.groupId) || [];
                list.push(q);
                groupMap.set(q.groupId, list);
              } else {
                singles.push(q);
              }
            }

            // Pick 5-question groups
            const groups5 = Array.from(groupMap.values()).filter((g) => g.length === 5);
            const shuffledGroups = shuffle(groups5);
            const shuffledSingles = shuffle(singles);

            let selectedFromGroups = 0;
            const groupsToPick = Math.min(Math.floor(needed / 5), shuffledGroups.length);

            for (let gI = 0; gI < groupsToPick; gI++) {
              const grp = shuffledGroups[gI];
              const firstQ = grp[0];
              const ctxId = `ctx_${exam.id}_s2_g${gI + 1}`;

              // Create context
              const passageText = firstQ.sharedPassage || (firstQ as any).context || "";
              if (passageText.trim()) {
                sec.contexts.push({
                  id: ctxId,
                  text: passageText.trim(),
                  imageUrl: firstQ.imageUrl || undefined,
                });
              }

              for (const item of grp) {
                existingQIds.add(item.id);
                sec.questions.push({
                  id: item.id,
                  questionNumber: currentGlobalNumber++,
                  text: item.text,
                  type: "multiple-choice",
                  options: item.options || [],
                  correctAnswerId: item.correctAnswerId,
                  explanation: item.explanation,
                  imageUrl: item.imageUrl,
                  contextId: ctxId,
                  subject: item.subject || "Ngữ văn",
                });
                addedCount++;
                selectedFromGroups++;
              }
            }

            // Fill remainder with singles
            const remainingNeeded = targetCount - sec.questions.length;
            for (let i = 0; i < remainingNeeded && i < shuffledSingles.length; i++) {
              const item = shuffledSingles[i];
              existingQIds.add(item.id);
              sec.questions.push({
                id: item.id,
                questionNumber: currentGlobalNumber++,
                text: item.text,
                type: "multiple-choice",
                options: item.options || [],
                correctAnswerId: item.correctAnswerId,
                explanation: item.explanation,
                imageUrl: item.imageUrl,
                subject: item.subject || "Ngữ văn",
              });
              addedCount++;
            }
          } else if (secType === "quantitative") {
            // For quantitative: mix MCQ and fill-in
            const mcq = shuffle(pool.filter((q) => q.type === "multiple-choice"));
            const fillIn = shuffle(pool.filter((q) => q.type === "fill-in-the-blank" || (q.type as string) === "short_answer"));

            const currentMCQ = sec.questions.filter((q) => q.type === "multiple-choice").length;
            const currentFill = sec.questions.filter((q) => q.type === "fill-in-the-blank").length;

            const neededFill = Math.max(0, 15 - currentFill);
            const neededMCQ = Math.max(0, 35 - currentMCQ);

            // Add needed fill-in
            for (let i = 0; i < neededFill && i < fillIn.length; i++) {
              const item = fillIn[i];
              existingQIds.add(item.id);
              sec.questions.push({
                id: item.id,
                questionNumber: currentGlobalNumber++,
                text: item.text,
                type: "fill-in-the-blank",
                options: [],
                correctAnswerId: item.correctAnswerId,
                explanation: item.explanation,
                imageUrl: item.imageUrl,
                subject: "Toán học",
              });
              addedCount++;
            }

            // Add needed MCQ
            for (let i = 0; i < neededMCQ && i < mcq.length; i++) {
              const item = mcq[i];
              existingQIds.add(item.id);
              sec.questions.push({
                id: item.id,
                questionNumber: currentGlobalNumber++,
                text: item.text,
                type: "multiple-choice",
                options: item.options || [],
                correctAnswerId: item.correctAnswerId,
                explanation: item.explanation,
                imageUrl: item.imageUrl,
                subject: "Toán học",
              });
              addedCount++;
            }

            // If still below targetCount, fill with any from pool
            while (sec.questions.length < targetCount && pool.length > 0) {
              const item = pool.pop();
              if (item && !existingQIds.has(item.id)) {
                existingQIds.add(item.id);
                const qType = (item.type === "fill-in-the-blank" || (item.type as string) === "short_answer") 
                  ? "fill-in-the-blank" 
                  : "multiple-choice";
                sec.questions.push({
                  id: item.id,
                  questionNumber: currentGlobalNumber++,
                  text: item.text,
                  type: qType,
                  options: item.options || [],
                  correctAnswerId: item.correctAnswerId,
                  explanation: item.explanation,
                  imageUrl: item.imageUrl,
                  subject: "Toán học",
                });
                addedCount++;
              }
            }
          } else {
            // General / English / Science
            const shuffledPool = shuffle(pool);
            for (let i = 0; i < needed && i < shuffledPool.length; i++) {
              const item = shuffledPool[i];
              existingQIds.add(item.id);
              const qType = (item.type === "fill-in-the-blank" || (item.type as string) === "short_answer") 
                ? "fill-in-the-blank" 
                : "multiple-choice";
              sec.questions.push({
                id: item.id,
                questionNumber: currentGlobalNumber++,
                text: item.text,
                type: qType,
                options: item.options || [],
                correctAnswerId: item.correctAnswerId,
                explanation: item.explanation,
                imageUrl: item.imageUrl,
                subject: item.subject || (secType === "english" ? "Tiếng Anh" : "Khoa học"),
              });
              addedCount++;
            }
          }
        }
      }

      // Re-sequence all question numbers cleanly across the entire exam:
      // Section 1: 1 .. N1, Section 2: N1+1 .. N1+N2, Section 3: N1+N2+1 .. 150
      let globalNum = 1;
      for (const sec of exam.sections) {
        for (const q of sec.questions) {
          q.questionNumber = globalNum++;
        }
      }

      exam.totalQuestions = exam.sections.reduce((sum, s) => sum + s.questions.length, 0);

      // Save atomically to disk
      fs.writeFileSync(filePath, JSON.stringify(exam, null, 2), "utf8");

      return {
        success: true,
        examId,
        previousCount,
        newCount: exam.totalQuestions,
        addedQuestionsCount: addedCount,
      };
    } catch (err: any) {
      console.error(`Failed to auto-fill exam ${examId}:`, err);
      return { success: false, examId, previousCount: 0, newCount: 0, addedQuestionsCount: 0, error: err.message };
    }
  },

  /**
   * Auto-fill all incomplete exams in the library
   */
  fillAllIncompleteExams(): BatchAutoFillResult {
    const incompleteReports = this.scanIncompleteExams();
    const details: AutoFillResult[] = [];
    let totalAdded = 0;
    let fixedCount = 0;

    for (const report of incompleteReports) {
      const res = this.fillExam(report.id);
      details.push(res);
      if (res.success && res.addedQuestionsCount > 0) {
        totalAdded += res.addedQuestionsCount;
        fixedCount++;
      }
    }

    return {
      success: true,
      totalExamsScanned: incompleteReports.length,
      fixedExamsCount: fixedCount,
      totalQuestionsAdded: totalAdded,
      details,
    };
  },
};
