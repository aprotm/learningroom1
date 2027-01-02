import fs from "fs";
import path from "path";
import {
  BankQuestion,
  BankSection,
  BankStats,
  ExamGenerationConfig,
  QuestionDifficulty,
  QuestionType,
  ValidationStatus,
} from "@/types/questionBank";
import { Exam, Question, Context, Section } from "@/types/exam";
import { saveExam } from "./examService";
import { firestore, isFirebaseConfigured } from "./firebase";
import { calculateQualityScore } from "./questionHealthService";
import { validateQuestionConstraints, validateExamAssemblyConstraints, autoRemediateQuestion } from "./examConstraintValidator";
import { resolveQuestionTopic } from "./classifierService";
import { tursoDb, isTursoActive } from "./turso";
import { deriveQuestionValidationStatus } from "./hsiSolutionAdapter";
import {
  partitionClustersAndSingles,
  pickStratifiedQuestions,
  renumberExamSections,
  resolveContextImageUrl,
  selectQuestionsForScienceSubject,
} from "./examAssembler";
import {
  BankPoolFilter,
  filterExamPoolByVipPolicy,
  filterQuestionsByPool,
  isVipQuestion,
} from "./vipBankPolicy";
import { getVipBankSettings } from "./vipSettingsService";
import {
  ensureQuestionBankLoaded,
  getAllCachedQuestions,
  getCachedQuestion,
  getLocalWriteEpoch,
  getQuestionsCacheMap,
  invalidateQuestionBankCache,
  recordLocalDelete,
  recordLocalMutation,
  TursoOverrideRow,
} from "./questionBankCache";

export { invalidateQuestionBankCache };

const DB_DIR = path.join(process.cwd(), "src", "data", "db");
const QUESTION_BANK_FILE = path.join(DB_DIR, "question_bank.json");
const EXAMS_DATA_DIR = path.join(process.cwd(), "src", "data", "exams");

const questionsCache = getQuestionsCacheMap();

function ensureDbDirectory() {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
  } catch (err) {
    // Read-only filesystem in serverless environments (e.g., Vercel)
  }
}

function saveToDisk() {
  // If running in a read-only environment like Vercel serverless, skip writing to disk
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return;
  }

  try {
    ensureDbDirectory();
    const list = Array.from(questionsCache.values());
    fs.writeFileSync(QUESTION_BANK_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch (err) {
    console.warn("Notice: Question bank cannot be saved to disk (read-only environment):", err);
  }
}

/**
 * Fisher-Yates Shuffle Algorithm for unbiased random sampling
 */
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Helper to auto-categorize section from question metadata or content
 */
function inferSection(subject?: string, defaultSection: BankSection = "quantitative"): BankSection {
  if (!subject) return defaultSection;
  const sub = subject.toLowerCase();
  if (sub.includes("toán") || sub.includes("định lượng") || sub.includes("math")) return "quantitative";
  if (sub.includes("văn") || sub.includes("tiếng việt") || sub.includes("định tính") || sub.includes("ngữ văn") || sub.includes("van-hoc")) return "qualitative";
  if (sub.includes("lý") || sub.includes("hóa") || sub.includes("sinh") || sub.includes("sử") || sub.includes("địa") || sub.includes("khoa học")) return "science";
  if (sub.includes("anh") || sub.includes("english")) return "english";
  return defaultSection;
}

/**
 * Migrate questions from existing sample exam files in src/data/exams/
 */
async function autoMigrateExistingQuestions() {
  try {
    if (fs.existsSync(EXAMS_DATA_DIR)) {
      const examFiles = fs.readdirSync(EXAMS_DATA_DIR).filter((f) => f.endsWith(".json"));
      for (const file of examFiles) {
        try {
          const raw = fs.readFileSync(path.join(EXAMS_DATA_DIR, file), "utf-8");
          const exam: Exam = JSON.parse(raw);
          if (exam.sections && Array.isArray(exam.sections)) {
            for (const section of exam.sections) {
              let sectionType: BankSection = "quantitative";
              const secLower = (section.id + " " + ((section as any).sectionId || "") + " " + section.title).toLowerCase();
              if (secLower.includes("định tính") || secLower.includes("văn") || secLower.includes("dinh-tinh") || exam.category === "qualitative") {
                sectionType = "qualitative";
              } else if (secLower.includes("khoa học")) {
                sectionType = "science";
              } else if (secLower.includes("tiếng anh") || exam.category === "english") {
                sectionType = "english";
              }

              // Build context lookup if section has contexts
              const contextMap = new Map<string, Context>();
              if (section.contexts && Array.isArray(section.contexts)) {
                section.contexts.forEach((c) => contextMap.set(c.id, c));
              }

              if (section.questions && Array.isArray(section.questions)) {
                for (const q of section.questions) {
                  const bankId = q.id.startsWith("bq-")
                    ? q.id
                    : q.id.startsWith(`${exam.id}-`)
                    ? `bq-${q.id}`
                    : `bq-${exam.id}-${q.id}`;
                  if (!questionsCache.has(bankId)) {
                    const ctx = q.contextId ? contextMap.get(q.contextId) : undefined;
                    const isPartOfGroup = Boolean(q.contextId && ctx);

                    questionsCache.set(bankId, {
                      id: bankId,
                      section: inferSection(q.subject, sectionType),
                      sectionId: (section as any).sectionId || (sectionType === "qualitative" ? "dinh-tinh" : undefined),
                      subject: q.subject || (sectionType === "quantitative" ? "Toán học" : sectionType === "qualitative" ? "van-hoc" : "Khoa học"),
                      type: ((q.type === "short_answer" ? "fill-in-the-blank" : q.type) || (q.options && q.options.length > 0 ? "multiple-choice" : "fill-in-the-blank")) as QuestionType,
                      text: q.text,
                      options: q.options,
                      correctAnswerId: q.correctAnswerId || "",
                      explanation: q.explanation,
                      imageUrl: q.imageUrl,
                      contextId: q.contextId,
                      groupId: isPartOfGroup ? `grp_${exam.id}_${q.contextId}` : undefined,
                      isGroup: isPartOfGroup,
                      sharedPassage: ctx ? ctx.text : undefined,
                      validationStatus: deriveQuestionValidationStatus(q as any, "unverified"),
                      hsi_solution: (q as any).hsi_solution ?? (q as any).hsiSolution,
                      source: exam.title,
                      createdAt: new Date().toISOString(),
                    });
                  }
                }
              }
            }
          }
        } catch (e) {
          console.error(`Error reading exam file ${file}:`, e);
        }
      }
    }

    saveToDisk();
    console.log(`[QUESTION BANK] Seeded/Migrated ${questionsCache.size} total questions into Central Bank.`);
  } catch (err) {
    console.error("Migration error in QuestionBank:", err);
  }
}

/**
 * Initialize Question Bank & perform TTL-based incremental Turso sync
 */
export async function initQuestionBank(options?: { forceRefresh?: boolean }) {
  await ensureQuestionBankLoaded(
    {
      loadInitialSeed: async () => {
        ensureDbDirectory();
        const seedMap = new Map<string, BankQuestion>();

        // 1. Try loading from Firestore if available
        if (firestore) {
          try {
            const snap = await firestore.collection("questions").get();
            if (!snap.empty) {
              snap.forEach((doc: any) => {
                const q = doc.data() as BankQuestion;
                seedMap.set(q.id, q);
              });
              console.log(`[QUESTION BANK] Loaded ${seedMap.size} questions from Cloud Firestore.`);
            }
          } catch (e) {
            console.error("Failed to load questions from Firestore:", e);
          }
        }

        // 2. Load from local JSON if Firestore is empty or unavailable
        if (seedMap.size === 0 && fs.existsSync(QUESTION_BANK_FILE)) {
          try {
            const raw = fs.readFileSync(QUESTION_BANK_FILE, "utf-8");
            const list: BankQuestion[] = JSON.parse(raw);
            for (const q of list) {
              const cloned: BankQuestion = { ...q };
              if (!cloned.topic || cloned.topic === "Unknown") {
                cloned.topic = resolveQuestionTopic(
                  cloned.id,
                  cloned.text,
                  cloned.section,
                  cloned.subject,
                  cloned.explanation
                );
              }
              cloned.validationStatus = deriveQuestionValidationStatus(cloned, "unverified");
              seedMap.set(cloned.id, cloned);
            }
          } catch (e) {
            console.error("Failed to load question_bank.json:", e);
          }
        }

        return Array.from(seedMap.values());
      },
      fetchAllOverrides: async () => {
        if (!isTursoActive()) return [];
        try {
          const overrides = await tursoDb.getAllQuestionOverrides();
          if (overrides.length > 0) {
            console.log(`⚡ [QUESTION BANK] Hydrated ${overrides.length} question overrides from Turso Cloud.`);
          }
          return overrides as TursoOverrideRow[];
        } catch (err) {
          console.error("Failed to load question overrides from Turso:", err);
          return [];
        }
      },
      fetchOverridesSince: async (sinceIso: string) => {
        if (!isTursoActive()) return [];
        try {
          const overrides = await tursoDb.getQuestionOverridesSince(sinceIso);
          return overrides as TursoOverrideRow[];
        } catch (err) {
          console.error("Failed to load incremental question overrides from Turso:", err);
          return [];
        }
      },
      runAutoMigration: async () => {
        // Only run migration on initial boot if not on Vercel and seed is small
        if (questionsCache.size < 50 && !process.env.VERCEL) {
          await autoMigrateExistingQuestions();
        }
      },
    },
    { forceRefresh: options?.forceRefresh }
  );
}

// Auto init on module load (safe non-blocking)
if (!process.env.VERCEL) {
  initQuestionBank().catch(() => {});
}

export const questionBank = {
  /**
   * Get all questions with filtering and search
   */
  async getAllQuestions(filters?: {
    section?: BankSection;
    subject?: string;
    topic?: string;
    search?: string;
    type?: string; // 'multiple-choice' | 'fill-in-the-blank' | 'group' | 'single'
    pool?: BankPoolFilter; // 'all' | 'standard' | 'vip'
    difficulty?: QuestionDifficulty;
    skillId?: string;
    validationStatus?: ValidationStatus;
    minQualityScore?: number;
    limit?: number;
    offset?: number;
    includeExplanationInSearch?: boolean;
  }): Promise<{ questions: BankQuestion[]; total: number }> {
    await initQuestionBank();
    let list = getAllCachedQuestions();

    if (filters?.pool && filters.pool !== "all") {
      list = filterQuestionsByPool(list, filters.pool);
    }

    if (filters?.section) {
      list = list.filter((q) => q.section === filters.section);
    }

    if (filters?.subject) {
      const sub = filters.subject.toLowerCase();
      list = list.filter((q) => q.subject && q.subject.toLowerCase().includes(sub));
    }

    if (filters?.topic) {
      const top = filters.topic.toLowerCase().trim();
      list = list.filter((q) => q.topic && q.topic.toLowerCase().includes(top));
    }

    if (filters?.difficulty) {
      list = list.filter((q) => q.difficulty === filters.difficulty);
    }

    if (filters?.skillId) {
      list = list.filter(
        (q) => q.skillId === filters.skillId || (q.secondarySkills && q.secondarySkills.includes(filters.skillId!))
      );
    }

    if (filters?.validationStatus) {
      list = list.filter(
        (q) => deriveQuestionValidationStatus(q, "unverified") === filters.validationStatus
      );
    }

    if (filters?.minQualityScore !== undefined) {
      list = list.filter((q) => (q.qualityScore ?? 100) >= filters.minQualityScore!);
    }

    if (filters?.type) {
      if (filters.type === "group") {
        list = list.filter((q) => q.isGroup === true || Boolean(q.groupId));
      } else if (filters.type === "single") {
        list = list.filter((q) => !q.isGroup && !q.groupId);
      } else {
        list = list.filter((q) => q.type === filters.type);
      }
    }

    if (filters?.search) {
      const qStr = filters.search.toLowerCase().trim();
      const includeExpl = filters?.includeExplanationInSearch ?? true;
      list = list.filter(
        (q) =>
          q.id.toLowerCase().includes(qStr) ||
          q.text.toLowerCase().includes(qStr) ||
          (includeExpl && q.explanation && q.explanation.toLowerCase().includes(qStr)) ||
          (q.subject && q.subject.toLowerCase().includes(qStr)) ||
          (q.sharedPassage && q.sharedPassage.toLowerCase().includes(qStr)) ||
          (q.groupId && q.groupId.toLowerCase().includes(qStr)) ||
          (q.skillId && q.skillId.toLowerCase().includes(qStr))
      );
    }

    const total = list.length;
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 100;
    const paginated = list.slice(offset, offset + limit);

    return { questions: paginated, total };
  },

  /**
   * Get single question by ID
   */
  async getQuestionById(id: string): Promise<BankQuestion | null> {
    await initQuestionBank();
    return getCachedQuestion(id) || null;
  },

  /**
   * Add multiple questions to the central bank
   */
  async addQuestions(
    rawQuestions: Array<Omit<BankQuestion, "id" | "createdAt"> & { id?: string }>
  ): Promise<{ addedCount: number; ids: string[] }> {
    await initQuestionBank();
    const addedIds: string[] = [];

    // Batch write to Firestore if available
    const batch = firestore ? firestore.batch() : null;

    for (const raw of rawQuestions) {
      const anyRaw = raw as any;
      const resolvedImageUrl =
        raw.imageUrl ||
        (Array.isArray(anyRaw._images) && anyRaw._images.length > 0 ? anyRaw._images[0] : undefined);
      const resolvedKeyImageUrl =
        raw.keyImageUrl ||
        (Array.isArray(anyRaw._solution_images) && anyRaw._solution_images.length > 0
          ? anyRaw._solution_images[0]
          : undefined);

      const id = raw.id || `bq-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newQ: BankQuestion = {
        ...raw,
        id,
        imageUrl: resolvedImageUrl,
        keyImageUrl: resolvedKeyImageUrl,
        validationStatus: deriveQuestionValidationStatus(raw as any, "unverified"),
        version: raw.version || 1,
        createdAt: new Date().toISOString(),
      };

      if (newQ.qualityScore === undefined) {
        newQ.qualityScore = calculateQualityScore(newQ);
      }

      const preWriteEpoch = recordLocalMutation(id, newQ);
      addedIds.push(id);

      if (batch && firestore) {
        const docRef = firestore.collection("questions").doc(id);
        batch.set(docRef, newQ, { merge: true });
      }

      if (isTursoActive()) {
        tursoDb
          .saveQuestionOverride(id, newQ, false)
          .then(() => {
            if (getLocalWriteEpoch(id) === preWriteEpoch) {
              recordLocalMutation(id, newQ);
            }
          })
          .catch((err) => {
            console.error("Turso saveQuestionOverride error:", err);
          });
      }
    }

    if (batch) {
      try {
        await batch.commit();
      } catch (err) {
        console.error("Firestore batch commit error:", err);
      }
    }

    saveToDisk();
    return { addedCount: addedIds.length, ids: addedIds };
  },

  /**
   * Update an existing question in the bank
   */
  async updateQuestion(id: string, updates: Partial<BankQuestion>): Promise<BankQuestion | null> {
    await initQuestionBank();
    const existing = questionsCache.get(id);
    if (!existing) return null;

    const updated: BankQuestion = {
      ...existing,
      ...updates,
      id,
      version: (existing.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };
    updated.validationStatus = deriveQuestionValidationStatus(updated, "unverified");

    // Explicitly delete images when cleared/set to null or empty string
    if ("imageUrl" in updates && (!updates.imageUrl || updates.imageUrl === "")) {
      delete (updated as any).imageUrl;
      if (updated.text) {
        updated.text = updated.text
          .replace(/!\[[\s\S]*?\]\([^)]+\)\s*/gi, "")
          .replace(/<img[^>]*\/?>\s*/gi, "")
          .trim();
      }
    }
    if ("keyImageUrl" in updates && (!updates.keyImageUrl || updates.keyImageUrl === "")) {
      delete (updated as any).keyImageUrl;
    }

    updated.qualityScore = calculateQualityScore(updated);

    const preWriteEpoch = recordLocalMutation(id, updated);

    if (isTursoActive()) {
      try {
        await tursoDb.saveQuestionOverride(id, updated, false);
        if (getLocalWriteEpoch(id) === preWriteEpoch) {
          recordLocalMutation(id, updated);
        }
      } catch (err) {
        console.error("Turso updateQuestion error:", err);
      }
    }

    if (firestore) {
      try {
        await firestore.collection("questions").doc(id).set(updated, { merge: true });
      } catch (err) {
        console.error("Firestore updateQuestion error:", err);
      }
    }

    saveToDisk();

    // Sync update to corresponding static exam JSON file if this question is part of an exam
    try {
      const examsDir = path.join(process.cwd(), "src", "data", "exams");
      if (fs.existsSync(examsDir)) {
        const files = fs.readdirSync(examsDir);
        for (const file of files) {
          if (!file.endsWith(".json")) continue;
          const examFilePath = path.join(examsDir, file);
          let modified = false;
          try {
            const examContent = JSON.parse(fs.readFileSync(examFilePath, "utf-8"));
            if (examContent.sections && Array.isArray(examContent.sections)) {
              for (const sec of examContent.sections) {
                if (sec.questions && Array.isArray(sec.questions)) {
                  for (let i = 0; i < sec.questions.length; i++) {
                    if (sec.questions[i].id === id) {
                      sec.questions[i] = {
                        ...sec.questions[i],
                        ...updated,
                      };
                      if (!updated.imageUrl) {
                        delete sec.questions[i].imageUrl;
                      }
                      if (!updated.keyImageUrl) {
                        delete sec.questions[i].keyImageUrl;
                      }
                      modified = true;
                    }
                  }
                }
              }
            }
            if (modified) {
              fs.writeFileSync(examFilePath, JSON.stringify(examContent, null, 2), "utf-8");
            }
          } catch {}
        }
      }
    } catch (err) {
      console.warn("Exam sync error in updateQuestion:", err);
    }
    return updated;
  },

  /**
   * Delete a question from the bank
   */
  async deleteQuestion(id: string): Promise<boolean> {
    await initQuestionBank();
    const hadItem = Boolean(getCachedQuestion(id));
    recordLocalDelete(id);

    if (isTursoActive()) {
      try {
        await tursoDb.saveQuestionOverride(id, null, true);
      } catch (err) {
        console.error("Turso deleteQuestion error:", err);
      }
    }

    if (firestore) {
      try {
        await firestore.collection("questions").doc(id).delete();
      } catch (err) {
        console.error("Firestore deleteQuestion error:", err);
      }
    }

    if (hadItem) {
      saveToDisk();
    }
    return hadItem;
  },

  /**
   * Delete multiple questions from the bank (batch operation for performance)
   */
  async deleteQuestions(ids: string[]): Promise<number> {
    await initQuestionBank();
    let deletedCount = 0;

    for (const id of ids) {
      if (getCachedQuestion(id)) {
        deletedCount++;
      }
      recordLocalDelete(id);
    }

    if (isTursoActive() && ids.length > 0) {
      try {
        for (const id of ids) {
          await tursoDb.saveQuestionOverride(id, null, true);
        }
      } catch (err) {
        console.error("Turso batch deleteQuestions error:", err);
      }
    }

    if (firestore && ids.length > 0) {
      try {
        // Firestore batch delete limits to 500 per batch
        const batches = [];
        for (let i = 0; i < ids.length; i += 500) {
          const batch = firestore.batch();
          const chunk = ids.slice(i, i + 500);
          for (const id of chunk) {
            const ref = firestore.collection("questions").doc(id);
            batch.delete(ref);
          }
          batches.push(batch.commit());
        }
        await Promise.all(batches);
      } catch (err) {
        console.error("Firestore batch deleteQuestions error:", err);
      }
    }

    if (deletedCount > 0) {
      saveToDisk();
    }
    return deletedCount;
  },

  /**
   * Xóa toàn bộ các câu hỏi đã import vào (bộ câu hỏi thô OCR chưa hoàn thiện)
   */
  async purgeImportedQuestions(): Promise<{ purgedCount: number; remainingTotal: number }> {
    await initQuestionBank();
    let purgedCount = 0;
    const all = Array.from(questionsCache.values());

    for (const q of all) {
      const isOcr = q.id && q.id.startsWith("bq-ocr-");
      const isBankFile = q.source && q.source.endsWith("Bank.json");
      if (isOcr || isBankFile) {
        recordLocalDelete(q.id);
        purgedCount++;
        if (firestore) {
          try {
            await firestore.collection("questions").doc(q.id).delete();
          } catch {}
        }
      }
    }

    if (purgedCount > 0) {
      saveToDisk();
    }
    return { purgedCount, remainingTotal: questionsCache.size };
  },

  /**
   * Get overall stats of the question bank
   */
  async getStats(pool: BankPoolFilter = "all"): Promise<BankStats> {
    await initQuestionBank();
    const allUnfiltered = Array.from(questionsCache.values());
    let vipCount = 0;
    for (const q of allUnfiltered) {
      if (isVipQuestion(q)) vipCount++;
    }
    const standardCount = allUnfiltered.length - vipCount;
    const all = pool === "all" ? allUnfiltered : filterQuestionsByPool(allUnfiltered, pool);

    const stats: BankStats = {
      total: all.length,
      vipCount,
      standardCount,
      quantitative: 0,
      qualitative: 0,
      science: 0,
      english: 0,
      groupCount: 0,
      singleCount: 0,
      bySubject: {},
      bySource: {},
      byTopic: {},
    };

    for (const q of all) {
      if (q.section === "quantitative") stats.quantitative++;
      else if (q.section === "qualitative") stats.qualitative++;
      else if (q.section === "science") stats.science++;
      else if (q.section === "english") stats.english++;

      if (q.isGroup || q.groupId) {
        stats.groupCount++;
      } else {
        stats.singleCount++;
      }

      const subj = q.subject || "Khác";
      stats.bySubject[subj] = (stats.bySubject[subj] || 0) + 1;

      const src = q.source || "Mặc định";
      stats.bySource[src] = (stats.bySource[src] || 0) + 1;

      const top = q.topic || "Chưa phân loại";
      stats.byTopic![top] = (stats.byTopic![top] || 0) + 1;
    }

    return stats;
  },

  /**
   * Generate an Exam dynamically with guaranteed HSA structure
   */
  async generateRandomExam(config: ExamGenerationConfig): Promise<Exam> {
    await initQuestionBank();
    const vipSettings = await getVipBankSettings();
    const allQuestions = filterExamPoolByVipPolicy(
      Array.from(questionsCache.values()),
      vipSettings,
      config.includeVip
    );

    const examId = config.id || `hsa-random-${Date.now()}`;
    const usedIds = new Set<string>();
    const rawSeenIds = (config as ExamGenerationConfig & { seenQuestionIds?: string[] }).seenQuestionIds;
    const seenIds = new Set<string>(Array.isArray(rawSeenIds) ? rawSeenIds : []);

    const toExamQuestion = (
      item: BankQuestion,
      forcedType?: "multiple-choice" | "fill-in-the-blank",
      contextId?: string
    ): Question => ({
      id: item.id,
      questionNumber: 0, // Assigned deterministically by renumberExamSections
      text: item.text,
      type:
        forcedType ??
        (item.type === "fill-in-the-blank" || (item as { type: string }).type === "short_answer"
          ? "fill-in-the-blank"
          : "multiple-choice"),
      options: item.options,
      correctAnswerId: item.correctAnswerId,
      explanation: item.explanation,
      imageUrl: item.imageUrl,
      keyImageUrl: item.keyImageUrl,
      contextId,
      subject: item.subject,
      ...(item.isVip !== undefined ? { isVip: item.isVip } : {}),
    });

    const buildContext = (grp: BankQuestion[], defaultInstruction: string): { ctxId: string; context: Context } => {
      const firstQ = grp[0];
      const grpId = firstQ.groupId || `grp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const ctxId = `ctx_${grpId}`;
      let contextText = firstQ.sharedPassage?.trim() || "";
      const instruction = firstQ.groupInstruction?.trim();
      if (instruction && instruction !== contextText && !contextText.startsWith(instruction)) {
        contextText = `**${instruction}**\n\n${contextText}`;
      }
      return {
        ctxId,
        context: {
          id: ctxId,
          text: contextText || defaultInstruction,
          imageUrl: resolveContextImageUrl(firstQ),
        },
      };
    };

    const assembledSections: Section[] = [];

    for (const secConfig of config.sections) {
      // Lọc an toàn & dùng trực tiếp bản đã tự động sửa lỗi định dạng KaTeX/HTML
      const pool: BankQuestion[] = [];
      for (const rawQ of allQuestions) {
        if (rawQ.section !== secConfig.sectionType) continue;
        if (usedIds.has(rawQ.id)) continue;
        if (!validateQuestionConstraints(rawQ).canBeAssembled) continue;
        pool.push(autoRemediateQuestion(rawQ) as BankQuestion);
      }

      // 1. QUANTITATIVE (Toán học & Xử lý số liệu: 35 MCQ + 15 Điền số ngắn, có tự bù nếu thiếu pool)
      if (secConfig.sectionType === "quantitative" && (secConfig.count === 50 || secConfig.exactFibCount !== undefined)) {
        const exactFib = secConfig.exactFibCount ?? 15;
        const exactMcq = secConfig.exactMcqCount ?? Math.max(0, secConfig.count - exactFib);

        const fibCandidates = pool.filter(
          (q) => q.type === "fill-in-the-blank" || (q as { type: string }).type === "short_answer"
        );
        const mcqCandidates = pool.filter((q) => q.type === "multiple-choice");

        const pickedFib = pickStratifiedQuestions(fibCandidates, exactFib, {
          usedIds,
          seenIds,
          maxPerTopic: 3,
        });
        const pickedMcq = pickStratifiedQuestions(mcqCandidates, exactMcq, {
          usedIds,
          seenIds,
          maxPerTopic: 5,
        });

        const sectionQuestionsList: Question[] = [
          ...pickedMcq.map((item) => toExamQuestion(item, "multiple-choice")),
          ...pickedFib.map((item) => toExamQuestion(item, "fill-in-the-blank")),
        ];

        // Tự bù nếu một loại câu hỏi thiếu hụt so với chỉ tiêu
        const deficit = secConfig.count - sectionQuestionsList.length;
        if (deficit > 0) {
          const backfill = pickStratifiedQuestions(pool, deficit, { usedIds, seenIds, maxPerTopic: 6 });
          for (const item of backfill) {
            sectionQuestionsList.push(toExamQuestion(item));
          }
        }

        assembledSections.push({
          id: secConfig.id,
          title: secConfig.title,
          durationMinutes: secConfig.durationMinutes ?? 75,
          questions: sectionQuestionsList,
        });
        continue;
      }

      // 2. QUALITATIVE (Văn học - Tiếng Việt: 5 chùm x 5 câu = 25 câu + 25 câu đơn)
      if (secConfig.sectionType === "qualitative" && secConfig.count === 50) {
        const { validGroups, singles } = partitionClustersAndSingles(pool, [5]);
        const pickedGroups = shuffleArray(validGroups).slice(0, 5);
        pickedGroups.forEach((grp) => grp.forEach((q) => usedIds.add(q.id)));

        const singlesNeeded = secConfig.count - pickedGroups.reduce((sum, g) => sum + g.length, 0);
        const pickedSingles = pickStratifiedQuestions(singles, singlesNeeded, {
          usedIds,
          seenIds,
          maxPerTopic: 5,
        });

        const sectionQuestionsList: Question[] = pickedSingles.map((item) =>
          toExamQuestion(item, "multiple-choice")
        );
        const sectionContexts: Context[] = [];

        for (const grp of pickedGroups) {
          const { ctxId, context } = buildContext(
            grp,
            "Đọc kĩ đoạn văn bản sau và trả lời các câu hỏi liên quan:"
          );
          sectionContexts.push(context);
          for (const q of grp) {
            sectionQuestionsList.push(toExamQuestion(q, "multiple-choice", ctxId));
          }
        }

        assembledSections.push({
          id: secConfig.id,
          title: secConfig.title,
          durationMinutes: secConfig.durationMinutes ?? 60,
          questions: sectionQuestionsList,
          contexts: sectionContexts.length > 0 ? sectionContexts : undefined,
        });
        continue;
      }

      // 3. SCIENCE (Khoa học: 3 môn chia 17/17/16 = 50 câu, ưu tiên giữ chùm 3 câu & >= 1 câu điền số/môn Tự nhiên)
      if (secConfig.sectionType === "science" && secConfig.subjects && secConfig.subjects.length > 0) {
        const numSubs = secConfig.subjects.length;
        const targetCounts =
          numSubs === 3
            ? [17, 17, 16]
            : Array(numSubs).fill(Math.floor(secConfig.count / numSubs));

        const sectionQuestionsList: Question[] = [];
        const sectionContexts: Context[] = [];

        secConfig.subjects.forEach((subKey, idx) => {
          const quota = targetCounts[idx] || 16;
          const result = selectQuestionsForScienceSubject(pool, subKey, quota, { usedIds, seenIds });

          for (const q of result.singles) {
            sectionQuestionsList.push(toExamQuestion(q));
          }
          for (const grp of result.groups) {
            const { ctxId, context } = buildContext(
              grp,
              "Dựa vào thông tin, thí nghiệm hoặc số liệu dưới đây để trả lời các câu hỏi:"
            );
            sectionContexts.push(context);
            for (const q of grp) {
              sectionQuestionsList.push(toExamQuestion(q, undefined, ctxId));
            }
          }
        });

        const deficit = secConfig.count - sectionQuestionsList.length;
        if (deficit > 0) {
          const backfill = pickStratifiedQuestions(pool, deficit, { usedIds, seenIds, maxPerTopic: 6 });
          for (const item of backfill) {
            sectionQuestionsList.push(toExamQuestion(item));
          }
        }

        assembledSections.push({
          id: secConfig.id,
          title: secConfig.title,
          durationMinutes: secConfig.durationMinutes ?? 60,
          questions: sectionQuestionsList,
          contexts: sectionContexts.length > 0 ? sectionContexts : undefined,
        });
        continue;
      }

      // 4. ENGLISH (Tiếng Anh: 3 bài đọc x 5 câu = 15 câu + 35 câu đơn = 50 câu)
      if (secConfig.sectionType === "english" && secConfig.count === 50) {
        const { validGroups, singles } = partitionClustersAndSingles(pool, [5]);
        const pickedGroups = shuffleArray(validGroups).slice(0, 3);
        pickedGroups.forEach((grp) => grp.forEach((q) => usedIds.add(q.id)));

        const singlesNeeded = secConfig.count - pickedGroups.reduce((sum, g) => sum + g.length, 0);
        const pickedSingles = pickStratifiedQuestions(singles, singlesNeeded, {
          usedIds,
          seenIds,
          maxPerTopic: 6,
        });

        const sectionQuestionsList: Question[] = pickedSingles.map((item) =>
          toExamQuestion(item, "multiple-choice")
        );
        const sectionContexts: Context[] = [];

        for (const grp of pickedGroups) {
          const { ctxId, context } = buildContext(
            grp,
            "Read the following passage and answer the questions that follow:"
          );
          sectionContexts.push(context);
          for (const q of grp) {
            sectionQuestionsList.push(toExamQuestion(q, "multiple-choice", ctxId));
          }
        }

        assembledSections.push({
          id: secConfig.id,
          title: secConfig.title,
          durationMinutes: secConfig.durationMinutes ?? 60,
          questions: sectionQuestionsList,
          contexts: sectionContexts.length > 0 ? sectionContexts : undefined,
        });
        continue;
      }

      // 5. GENERAL FALLBACK SELECTION (giữ chùm hợp lệ, giải tán chùm lỗi có ghép ngữ liệu)
      const allowedSizes = secConfig.id === "section-1" || secConfig.sectionType === "science" ? [2, 3] : [2, 3, 4, 5];
      const { validGroups, singles } = partitionClustersAndSingles(pool, allowedSizes);
      const shuffledGroups = shuffleArray(validGroups);

      const minGroupsRequired = Math.max(secConfig.minGroups ?? 2, 2);
      const maxGroupsAllowed = Math.max(minGroupsRequired, secConfig.maxGroups ?? 3);
      let selectedGroupQuestionsCount = 0;
      const selectedGroups: BankQuestion[][] = [];

      for (const grp of shuffledGroups) {
        if (selectedGroups.length >= maxGroupsAllowed) break;
        if (selectedGroupQuestionsCount + grp.length <= secConfig.count) {
          selectedGroups.push(grp);
          grp.forEach((q) => usedIds.add(q.id));
          selectedGroupQuestionsCount += grp.length;
        }
      }

      const remainingSinglesNeeded = secConfig.count - selectedGroupQuestionsCount;
      const selectedSingles = pickStratifiedQuestions(singles, remainingSinglesNeeded, {
        usedIds,
        seenIds,
      });

      const blocks: Array<
        | { type: "group"; items: BankQuestion[] }
        | { type: "single"; item: BankQuestion }
      > = [
        ...selectedGroups.map((grp) => ({ type: "group" as const, items: grp })),
        ...selectedSingles.map((item) => ({ type: "single" as const, item })),
      ];

      const finalPickedItems = shuffleArray(blocks);
      const sectionQuestionsList: Question[] = [];
      const sectionContexts: Context[] = [];

      for (const block of finalPickedItems) {
        if (block.type === "group") {
          const { ctxId, context } = buildContext(
            block.items,
            "Dựa vào thông tin dưới đây để trả lời các câu hỏi:"
          );
          sectionContexts.push(context);
          for (const q of block.items) {
            sectionQuestionsList.push(toExamQuestion(q, undefined, ctxId));
          }
        } else {
          sectionQuestionsList.push(toExamQuestion(block.item));
        }
      }

      assembledSections.push({
        id: secConfig.id,
        title: secConfig.title,
        durationMinutes: secConfig.durationMinutes ?? 60,
        questions: sectionQuestionsList,
        contexts: sectionContexts.length > 0 ? sectionContexts : undefined,
      });
    }

    const sections = renumberExamSections(assembledSections);
    const totalQuestions = sections.reduce((acc, s) => acc + s.questions.length, 0);

    const fullExam: Exam = {
      id: examId,
      title: config.title,
      description: `Đề thi được sinh tự động từ Ngân Hàng Câu Hỏi Tập Trung HSA (${totalQuestions} câu hỏi, tối đa 2-3 chùm câu hỏi/phần).`,
      category: config.category,
      durationMinutes: config.durationMinutes,
      totalQuestions,
      isPublished: true,
      sections,
    };

    return fullExam;
  },

  /**
   * Generate and immediately publish to active exams
   */
  async generateAndPublishExam(config: ExamGenerationConfig): Promise<Exam> {
    const exam = await this.generateRandomExam(config);
    const validation = validateExamAssemblyConstraints(exam);
    if (!validation.valid) {
      console.warn("[EXAM_ASSEMBLY_CONSTRAINT_VIOLATION]:", validation.blockingErrors);
    }
    await saveExam(exam);
    return exam;
  },
};
