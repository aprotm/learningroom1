import fs from "fs";
import path from "path";
import { BankQuestion, BankSection, BankStats, ExamGenerationConfig } from "@/types/questionBank";
import { Exam, Question, Context, Section } from "@/types/exam";
import { saveExam } from "./examService";

const DB_DIR = path.join(process.cwd(), "src", "data", "db");
const QUESTION_BANK_FILE = path.join(DB_DIR, "question_bank.json");
const EXAMS_DATA_DIR = path.join(process.cwd(), "src", "data", "exams");

let questionsCache: Map<string, BankQuestion> = new Map();
let isInitialized = false;

function ensureDbDirectory() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function saveToDisk() {
  try {
    ensureDbDirectory();
    const list = Array.from(questionsCache.values());
    fs.writeFileSync(QUESTION_BANK_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving question bank to disk:", err);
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
  if (sub.includes("văn") || sub.includes("tiếng việt") || sub.includes("định tính") || sub.includes("ngữ văn")) return "qualitative";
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
              const secLower = section.title.toLowerCase();
              if (secLower.includes("định tính") || secLower.includes("văn")) {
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
                  const bankId = `bq-${exam.id}-${q.id}`;
                  if (!questionsCache.has(bankId)) {
                    const ctx = q.contextId ? contextMap.get(q.contextId) : undefined;
                    const isPartOfGroup = Boolean(q.contextId && ctx);

                    questionsCache.set(bankId, {
                      id: bankId,
                      section: inferSection(q.subject, sectionType),
                      subject: q.subject || (sectionType === "quantitative" ? "Toán học" : sectionType === "qualitative" ? "Ngữ văn" : "Khoa học"),
                      type: q.type || (q.options && q.options.length > 0 ? "multiple-choice" : "fill-in-the-blank"),
                      text: q.text,
                      options: q.options,
                      correctAnswerId: q.correctAnswerId || "",
                      explanation: q.explanation,
                      imageUrl: q.imageUrl,
                      contextId: q.contextId,
                      groupId: isPartOfGroup ? `grp_${exam.id}_${q.contextId}` : undefined,
                      isGroup: isPartOfGroup,
                      sharedPassage: ctx ? ctx.text : undefined,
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
 * Initialize Question Bank
 */
export async function initQuestionBank() {
  if (isInitialized) return;
  ensureDbDirectory();

  if (fs.existsSync(QUESTION_BANK_FILE)) {
    try {
      const raw = fs.readFileSync(QUESTION_BANK_FILE, "utf-8");
      const list: BankQuestion[] = JSON.parse(raw);
      questionsCache = new Map(list.map((q) => [q.id, q]));
    } catch (e) {
      console.error("Failed to load question_bank.json:", e);
    }
  }

  if (questionsCache.size < 50) {
    await autoMigrateExistingQuestions();
  }

  isInitialized = true;
}

// Auto init on module load
initQuestionBank();

export const questionBank = {
  /**
   * Get all questions with filtering and search
   */
  async getAllQuestions(filters?: {
    section?: BankSection;
    subject?: string;
    search?: string;
    type?: string; // 'multiple-choice' | 'fill-in-the-blank' | 'group' | 'single'
    limit?: number;
    offset?: number;
  }): Promise<{ questions: BankQuestion[]; total: number }> {
    await initQuestionBank();
    let list = Array.from(questionsCache.values());

    if (filters?.section) {
      list = list.filter((q) => q.section === filters.section);
    }

    if (filters?.subject) {
      const sub = filters.subject.toLowerCase();
      list = list.filter((q) => q.subject && q.subject.toLowerCase().includes(sub));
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
      list = list.filter(
        (q) =>
          q.text.toLowerCase().includes(qStr) ||
          (q.explanation && q.explanation.toLowerCase().includes(qStr)) ||
          (q.subject && q.subject.toLowerCase().includes(qStr)) ||
          (q.sharedPassage && q.sharedPassage.toLowerCase().includes(qStr)) ||
          (q.groupId && q.groupId.toLowerCase().includes(qStr))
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
    return questionsCache.get(id) || null;
  },

  /**
   * Add multiple questions to the central bank
   */
  async addQuestions(
    rawQuestions: Array<Omit<BankQuestion, "id" | "createdAt"> & { id?: string }>
  ): Promise<{ addedCount: number; ids: string[] }> {
    await initQuestionBank();
    const addedIds: string[] = [];

    for (const raw of rawQuestions) {
      const id = raw.id || `bq-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newQ: BankQuestion = {
        ...raw,
        id,
        createdAt: new Date().toISOString(),
      };
      questionsCache.set(id, newQ);
      addedIds.push(id);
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
    };

    questionsCache.set(id, updated);
    saveToDisk();
    return updated;
  },

  /**
   * Delete a question from the bank
   */
  async deleteQuestion(id: string): Promise<boolean> {
    await initQuestionBank();
    const deleted = questionsCache.delete(id);
    if (deleted) {
      saveToDisk();
    }
    return deleted;
  },

  /**
   * Get overall stats of the question bank
   */
  async getStats(): Promise<BankStats> {
    await initQuestionBank();
    const all = Array.from(questionsCache.values());

    const stats: BankStats = {
      total: all.length,
      quantitative: 0,
      qualitative: 0,
      science: 0,
      english: 0,
      groupCount: 0,
      singleCount: 0,
      bySubject: {},
      bySource: {},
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

      if (q.subject) {
        stats.bySubject[q.subject] = (stats.bySubject[q.subject] || 0) + 1;
      }
      if (q.source) {
        stats.bySource[q.source] = (stats.bySource[q.source] || 0) + 1;
      }
    }

    return stats;
  },

  /**
   * Generate a complete Exam with Constrained Block Sampling (Tối đa 2-3 chùm câu hỏi / phần)
   */
  async generateRandomExam(config: ExamGenerationConfig): Promise<Exam> {
    await initQuestionBank();
    const examId = config.id || `exam-gen-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    let currentGlobalQuestionNumber = 1;

    const sections: Section[] = await Promise.all(
      config.sections.map(async (secConfig) => {
        const sectionQuestions = Array.from(questionsCache.values()).filter(
          (q) => q.section === secConfig.sectionType
        );

        // 1. Phân chia thành nhóm Chùm (groups) và nhóm Câu đơn (singles)
        const groupsMap = new Map<string, BankQuestion[]>();
        const singles: BankQuestion[] = [];

        for (const q of sectionQuestions) {
          if (q.groupId && (q.isGroup || q.sharedPassage)) {
            if (!groupsMap.has(q.groupId)) {
              groupsMap.set(q.groupId, []);
            }
            groupsMap.get(q.groupId)!.push(q);
          } else {
            singles.push(q);
          }
        }

        // 2. Thuật toán bốc tối đa 2 đến 3 chùm câu hỏi (maxGroups)
        const maxGroups = secConfig.maxGroups ?? config.maxGroupsPerSection ?? 2;
        const allGroupLists = shuffleArray(Array.from(groupsMap.values()));
        const pickedGroups: BankQuestion[][] = [];
        let totalGroupQuestionsCount = 0;

        for (const grp of allGroupLists) {
          if (pickedGroups.length >= maxGroups) break;
          // Kiểm tra nếu thêm chùm này vẫn không vượt quá tổng số câu của phần
          if (totalGroupQuestionsCount + grp.length <= secConfig.count) {
            // Sắp xếp các câu con theo thứ tự
            grp.sort((a, b) => (a.groupOrder || 0) - (b.groupOrder || 0));
            pickedGroups.push(grp);
            totalGroupQuestionsCount += grp.length;
          }
        }

        // 3. Tính số lượng câu đơn cần bốc bù cho đủ target count
        const neededSingles = Math.max(0, secConfig.count - totalGroupQuestionsCount);
        const shuffledSingles = shuffleArray(singles);
        const pickedSingles = shuffledSingles.slice(0, neededSingles);

        // 4. Nếu vẫn thiếu câu do kho ít câu đơn, lấy thêm từ các nhóm khác
        let finalPickedItems: Array<{ type: "group"; items: BankQuestion[] } | { type: "single"; item: BankQuestion }> = [];

        pickedGroups.forEach((grp) => {
          finalPickedItems.push({ type: "group", items: grp });
        });

        pickedSingles.forEach((s) => {
          finalPickedItems.push({ type: "single", item: s });
        });

        // Xáo trộn vị trí của các Block (Câu đơn và Chùm câu hỏi) để vị trí chùm xuất hiện ngẫu nhiên trong đề
        finalPickedItems = shuffleArray(finalPickedItems);

        // 5. Đóng gói câu hỏi và gán context bài đọc hiểu chung
        const sectionQuestionsList: Question[] = [];
        const sectionContexts: Context[] = [];
        const contextCreatedMap = new Map<string, string>(); // groupId -> contextId

        for (const block of finalPickedItems) {
          if (block.type === "group") {
            const firstQ = block.items[0];
            const grpId = firstQ.groupId || `grp_${Date.now()}`;

            let ctxId = contextCreatedMap.get(grpId);
            if (!ctxId) {
              ctxId = `ctx_${grpId}`;
              contextCreatedMap.set(grpId, ctxId);

              if (firstQ.sharedPassage) {
                sectionContexts.push({
                  id: ctxId,
                  text: firstQ.groupInstruction
                    ? `**${firstQ.groupInstruction}**\n\n${firstQ.sharedPassage}`
                    : firstQ.sharedPassage,
                  imageUrl: firstQ.imageUrl,
                });
              }
            }

            // Gán các câu con liền kề nhau
            for (const q of block.items) {
              sectionQuestionsList.push({
                id: q.id,
                questionNumber: currentGlobalQuestionNumber++,
                text: q.text,
                type: q.type,
                options: q.options,
                correctAnswerId: q.correctAnswerId,
                explanation: q.explanation,
                imageUrl: q.imageUrl,
                contextId: ctxId,
                subject: q.subject,
              });
            }
          } else {
            // Câu đơn
            sectionQuestionsList.push({
              id: block.item.id,
              questionNumber: currentGlobalQuestionNumber++,
              text: block.item.text,
              type: block.item.type,
              options: block.item.options,
              correctAnswerId: block.item.correctAnswerId,
              explanation: block.item.explanation,
              imageUrl: block.item.imageUrl,
              contextId: block.item.contextId,
              subject: block.item.subject,
            });
          }
        }

        return {
          id: secConfig.id,
          title: secConfig.title,
          durationMinutes: secConfig.durationMinutes,
          questions: sectionQuestionsList,
          contexts: sectionContexts.length > 0 ? sectionContexts : undefined,
        };
      })
    );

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
    await saveExam(exam);
    return exam;
  },
};
