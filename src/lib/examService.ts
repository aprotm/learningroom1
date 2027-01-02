import fs from "fs/promises";
import path from "path";
import os from "os";
import { Exam, ExamSummary, ExamCategory } from "@/types/exam";
import { normalizeExamIntegrity } from "./examAssembler";
import { firestore, isFirebaseConfigured } from "./firebase";
import { tursoDb, isTursoActive } from "./turso";

const EXAMS_DIR = path.join(process.cwd(), "src", "data", "exams");
const ARCHIVE_EXAMS_DIR = path.join(process.cwd(), "src", "data", "exams_archive");
const TMP_EXAMS_DIR = path.join(os.tmpdir(), "hsa_exams");

// Global memory cache persistent across serverless invocations in the same container
const globalCache = (globalThis as any).__examDetailCache || new Map<string, Exam>();
(globalThis as any).__examDetailCache = globalCache;

let cachedExamSummaries: ExamSummary[] | null = (globalThis as any).__cachedExamSummaries || null;
let tursoOverridesLoaded = false;

async function ensureDir(dirPath: string) {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch {
    // Already exists or ignore
  }
}

export function invalidateExamCache() {
  cachedExamSummaries = null;
  (globalThis as any).__cachedExamSummaries = null;
  tursoOverridesLoaded = false;
}

async function ensureTursoOverrides() {
  if (tursoOverridesLoaded || !isTursoActive()) return;
  try {
    const overrides = await tursoDb.getAllExamOverrides();
    for (const ov of overrides) {
      if (ov.isDeleted) {
        globalCache.set(ov.id, { __deleted: true } as any);
        globalCache.set(ov.id.toLowerCase(), { __deleted: true } as any);
      } else if (ov.data) {
        const exam = normalizeExamIntegrity(ov.data as Exam);
        globalCache.set(exam.id, exam);
        globalCache.set(exam.id.toLowerCase(), exam);
      }
    }
    tursoOverridesLoaded = true;
  } catch (err) {
    console.error("Failed to load Turso exam overrides:", err);
  }
}

function applyTursoOverridesToSummaries(
  summaries: ExamSummary[],
  overrides: { id: string; data: any | null; isDeleted: boolean }[]
): ExamSummary[] {
  let list = [...summaries];
  for (const ov of overrides) {
    if (ov.isDeleted) {
      list = list.filter((s) => s.id !== ov.id && s.id.toLowerCase() !== ov.id.toLowerCase());
    } else if (ov.data) {
      const exam = ov.data as Exam;
      const summary = createExamSummary(exam);
      const existingIdx = list.findIndex(
        (s) => s.id === exam.id || s.id.toLowerCase() === exam.id.toLowerCase()
      );
      if (existingIdx >= 0) {
        list[existingIdx] = summary;
      } else {
        list.unshift(summary);
      }
    }
  }
  return list;
}

function createExamSummary(exam: Exam): ExamSummary {
  const totalQuestions = exam.totalQuestions || 
    exam.sections.reduce((acc, s) => acc + (s.questions?.length || 0), 0);

  return {
    id: exam.id,
    title: exam.title,
    description: exam.description,
    category: (exam.category as ExamCategory) || "full",
    durationMinutes: exam.durationMinutes,
    totalQuestions,
    sectionsCount: exam.sections.length,
    isPublished: exam.isPublished ?? true,
    createdAt: exam.createdAt || new Date().toISOString(),
  };
}

export async function getAllExams(): Promise<ExamSummary[]> {
  if (cachedExamSummaries && cachedExamSummaries.length > 0) {
    return cachedExamSummaries;
  }

  let summaries: ExamSummary[] = [];

  // 1. Check Local Filesystem FIRST (Instant local disk read)
  if (!process.env.VERCEL) {
    await ensureDir(EXAMS_DIR);
  }

  try {
    const files = await fs.readdir(EXAMS_DIR).catch(() => [] as string[]);
    const jsonFiles = files.filter(file => file.endsWith(".json") && !file.includes(".backup."));

    if (jsonFiles.length > 0) {
      const readTasks = jsonFiles.map(async (file) => {
        try {
          const filePath = path.join(EXAMS_DIR, file);
          const fileContent = await fs.readFile(filePath, "utf-8");
          const exam: Exam = normalizeExamIntegrity(JSON.parse(fileContent));
          globalCache.set(exam.id, exam);
          return createExamSummary(exam);
        } catch (err) {
          console.error(`Error reading exam file ${file}:`, err);
          return null;
        }
      });
      const results = await Promise.all(readTasks);
      summaries = results.filter(Boolean) as ExamSummary[];
    }
  } catch (error) {
    console.error("Error reading exams directory:", error);
  }

  // 2. Fallback to Firebase Firestore if local disk has no exams
  if (summaries.length === 0 && firestore) {
    try {
      const snap = await firestore.collection("exams").get();
      if (!snap.empty) {
        snap.forEach((doc: any) => {
          const exam = doc.data() as Exam;
          globalCache.set(exam.id, exam);
          summaries.push(createExamSummary(exam));
        });
      }
    } catch (e) {
      console.error("Failed to load exams from Firestore:", e);
    }
  }

  // 3. Apply Turso Cloud Overrides (Authoritative remote store)
  if (isTursoActive()) {
    try {
      const overrides = await tursoDb.getAllExamOverrides();
      for (const ov of overrides) {
        if (ov.isDeleted) {
          globalCache.set(ov.id, { __deleted: true } as any);
          globalCache.set(ov.id.toLowerCase(), { __deleted: true } as any);
        } else if (ov.data) {
          const exam = ov.data as Exam;
          globalCache.set(exam.id, exam);
          globalCache.set(exam.id.toLowerCase(), exam);
        }
      }
      tursoOverridesLoaded = true;
      summaries = applyTursoOverridesToSummaries(summaries, overrides);
    } catch (err) {
      console.error("Failed to load exam overrides from Turso:", err);
    }
  }

  // Sort: Full exams first, then by title
  summaries.sort((a, b) => {
    if (a.category === "full" && b.category !== "full") return -1;
    if (a.category !== "full" && b.category === "full") return 1;
    return a.title.localeCompare(b.title);
  });

  cachedExamSummaries = summaries;
  (globalThis as any).__cachedExamSummaries = summaries;
  return summaries;
}

/**
 * Get an exam by its unique ID with multi-tier fallback (Memory -> Firestore -> Disk -> /tmp -> On-the-fly generation)
 */
export async function getExamById(id: string): Promise<Exam | null> {
  const sanitizedId = (id || "").trim().toLowerCase();
  if (!sanitizedId || !/^[a-zA-Z0-9_-]+$/.test(sanitizedId)) {
    return null;
  }
  await ensureTursoOverrides();

  // 1. Check Global Memory Cache (skip in dev so local JSON edits apply immediately)
  if (process.env.NODE_ENV === "production") {
    if (globalCache.has(sanitizedId)) {
      const cached = globalCache.get(sanitizedId);
      if ((cached as any)?.__deleted) return null;
      return cached || null;
    }
    if (globalCache.has(id)) {
      const cached = globalCache.get(id);
      if ((cached as any)?.__deleted) return null;
      return cached || null;
    }
  }

  // Helper to register exam into cache under all key variations
  const setCache = (rawExam: Exam): Exam => {
    const e = normalizeExamIntegrity(rawExam);
    globalCache.set(sanitizedId, e);
    globalCache.set(id, e);
    globalCache.set(e.id, e);
    globalCache.set(e.id.toLowerCase(), e);
    return e;
  };

  // 2. Check Static Exam Files in src/data/exams (Fast local disk)
  try {
    const examsResolved = path.resolve(EXAMS_DIR);
    const filePath = path.resolve(examsResolved, `${sanitizedId}.json`);
    if (filePath.startsWith(examsResolved + path.sep)) {
      const fileContent = await fs.readFile(filePath, "utf-8");
      return setCache(JSON.parse(fileContent) as Exam);
    }
  } catch {
    // Not found in static files, fallback to remote
  }

  // 2b. Check Static Archive Files in src/data/exams_archive (Archived Exams fallback)
  try {
    const archiveResolved = path.resolve(ARCHIVE_EXAMS_DIR);
    const archiveFilePath = path.resolve(archiveResolved, `${sanitizedId}.json`);
    if (archiveFilePath.startsWith(archiveResolved + path.sep)) {
      const fileContent = await fs.readFile(archiveFilePath, "utf-8");
      return setCache(JSON.parse(fileContent) as Exam);
    }
  } catch {
    // Not found in archive
  }

  // 3. Check Firestore
  if (firestore) {
    try {
      const docSnap = await firestore.collection("exams").doc(sanitizedId).get();
      if (docSnap.exists) {
        return setCache(docSnap.data() as Exam);
      }
    } catch (e) {
      console.error(`Firestore getExamById error for ${sanitizedId}:`, e);
    }
  }

  // 4. Check /tmp Directory (For Serverless runtime files)
  try {
    const tmpFilePath = path.join(TMP_EXAMS_DIR, `${sanitizedId}.json`);
    const tmpContent = await fs.readFile(tmpFilePath, "utf-8");
    return setCache(JSON.parse(tmpContent) as Exam);
  } catch {
    // Not found in tmp
  }

  // 5. On-the-fly Dynamic Generation Fallback for Vercel Serverless
  if (
    sanitizedId.startsWith("hsa-full-") ||
    sanitizedId.startsWith("hsa-random-") ||
    sanitizedId.startsWith("hsa-math-") ||
    sanitizedId.startsWith("hsa-lit-") ||
    sanitizedId.startsWith("hsa-eng-") ||
    sanitizedId.startsWith("hsa-sci-") ||
    sanitizedId.startsWith("dinh-luong-") ||
    sanitizedId.startsWith("dinh-tinh-") ||
    sanitizedId.startsWith("khoa-hoc-")
  ) {
    try {
      const { questionBank } = await import("./questionBankService");
      
      let config: any;
      if (sanitizedId.includes("-en-") || sanitizedId.includes("-english")) {
        config = {
          id: sanitizedId,
          title: "Đề Thi ĐGNL Chuẩn HSA (Phần 3: Tiếng Anh)",
          category: "full",
          durationMinutes: 195,
          maxGroupsPerSection: 2,
          sections: [
            { id: "sec-1", title: "Phần 1: Tư duy định lượng (Toán học)", sectionType: "quantitative", count: 50, durationMinutes: 75 },
            { id: "sec-2", title: "Phần 2: Tư duy định tính (Ngữ văn)", sectionType: "qualitative", count: 50, durationMinutes: 60 },
            { id: "sec-3", title: "Phần 3 (Tự chọn): Tiếng Anh", sectionType: "english", count: 50, durationMinutes: 60 },
          ],
        };
      } else if (sanitizedId.includes("-nat-") || sanitizedId.includes("-natural")) {
        config = {
          id: sanitizedId,
          title: "Đề Thi ĐGNL Chuẩn HSA (Phần 3: KHTN)",
          category: "full",
          durationMinutes: 195,
          maxGroupsPerSection: 2,
          sections: [
            { id: "sec-1", title: "Phần 1: Tư duy định lượng (Toán học)", sectionType: "quantitative", count: 50, durationMinutes: 75 },
            { id: "sec-2", title: "Phần 2: Tư duy định tính (Ngữ văn)", sectionType: "qualitative", count: 50, durationMinutes: 60 },
            { id: "sec-3", title: "Phần 3 (Tự chọn): Vật lý, Hóa học, Sinh học", sectionType: "science", count: 50, durationMinutes: 60 },
          ],
        };
      } else if (sanitizedId.includes("-soc-") || sanitizedId.includes("-social")) {
        config = {
          id: sanitizedId,
          title: "Đề Thi ĐGNL Chuẩn HSA (Phần 3: KHXH)",
          category: "full",
          durationMinutes: 195,
          maxGroupsPerSection: 2,
          sections: [
            { id: "sec-1", title: "Phần 1: Tư duy định lượng (Toán học)", sectionType: "quantitative", count: 50, durationMinutes: 75 },
            { id: "sec-2", title: "Phần 2: Tư duy định tính (Ngữ văn)", sectionType: "qualitative", count: 50, durationMinutes: 60 },
            { id: "sec-3", title: "Phần 3 (Tự chọn): Sinh học, Lịch sử, Địa lí", sectionType: "science", count: 50, durationMinutes: 60 },
          ],
        };
      } else if (sanitizedId.startsWith("hsa-math-") || sanitizedId.startsWith("dinh-luong-")) {
        config = {
          id: sanitizedId,
          title: "Đề Luyện Tư Duy Định Lượng (Toán học)",
          category: "quantitative",
          durationMinutes: 75,
          sections: [
            { id: "sec-1", title: "Tư duy định lượng (Toán học)", sectionType: "quantitative", count: 50, durationMinutes: 75 },
          ],
        };
      } else if (sanitizedId.startsWith("hsa-lit-") || sanitizedId.startsWith("dinh-tinh-")) {
        config = {
          id: sanitizedId,
          title: "Đề Luyện Tư Duy Định Tính (Ngữ văn)",
          category: "qualitative",
          durationMinutes: 60,
          sections: [
            { id: "sec-1", title: "Tư duy định tính (Ngữ văn)", sectionType: "qualitative", count: 50, durationMinutes: 60 },
          ],
        };
      } else if (sanitizedId.startsWith("hsa-eng-")) {
        config = {
          id: sanitizedId,
          title: "Đề Luyện Tiếng Anh HSA",
          category: "english",
          durationMinutes: 60,
          sections: [
            { id: "sec-1", title: "Tiếng Anh", sectionType: "english", count: 50, durationMinutes: 60 },
          ],
        };
      } else {
        config = {
          id: sanitizedId,
          title: "Đề Luyện Khoa Học HSA",
          category: "science",
          durationMinutes: 60,
          sections: [
            { id: "sec-1", title: "Khoa học Tự nhiên & Xã hội", sectionType: "science", count: 50, durationMinutes: 60 },
          ],
        };
      }

      const generatedExam = await questionBank.generateAndPublishExam(config);
      globalCache.set(generatedExam.id, generatedExam);
      return generatedExam;
    } catch (e) {
      console.error("Error dynamically generating exam on fallback:", e);
    }
  }

  return null;
}

export async function getExamsByCategory(category?: ExamCategory): Promise<ExamSummary[]> {
  const all = await getAllExams();
  if (!category) return all;
  return all.filter(e => e.category === category);
}

export async function saveExam(exam: Exam): Promise<boolean> {
  const sanitizedId = exam.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-");
  exam.id = sanitizedId;
  exam.totalQuestions = exam.sections.reduce((acc, s) => acc + (s.questions?.length || 0), 0);
  exam.createdAt = exam.createdAt || new Date().toISOString();

  // Save to Memory Cache
  globalCache.set(sanitizedId, exam);
  globalCache.set(exam.id, exam);
  invalidateExamCache();

  // Save to Turso Cloud (9GB Free Tier)
  if (isTursoActive()) {
    try {
      await tursoDb.saveExamOverride(sanitizedId, exam, false);
    } catch (err) {
      console.error("Turso saveExam error:", err);
    }
  }

  // If Firebase Firestore is active, save to Firestore
  if (firestore) {
    try {
      await firestore.collection("exams").doc(sanitizedId).set(exam, { merge: true });
    } catch (err) {
      console.error("Firestore saveExam error:", err);
    }
  }

  // Try saving to EXAMS_DIR (for local dev)
  try {
    await ensureDir(EXAMS_DIR);
    const fileName = `${sanitizedId}.json`;
    const filePath = path.join(EXAMS_DIR, fileName);
    await fs.writeFile(filePath, JSON.stringify(exam, null, 2), "utf-8");
    return true;
  } catch (error) {
    // If read-only filesystem (Vercel Serverless), save to /tmp/hsa_exams
    try {
      await ensureDir(TMP_EXAMS_DIR);
      const tmpPath = path.join(TMP_EXAMS_DIR, `${sanitizedId}.json`);
      await fs.writeFile(tmpPath, JSON.stringify(exam, null, 2), "utf-8");
      return true;
    } catch (tmpErr) {
      return true;
    }
  }
}

export async function deleteExam(id: string): Promise<boolean> {
  const sanitizedId = (id || "").trim().toLowerCase();
  if (!sanitizedId || !/^[a-zA-Z0-9_-]+$/.test(sanitizedId)) {
    return false;
  }
  globalCache.set(sanitizedId, { __deleted: true } as any);
  globalCache.set(id, { __deleted: true } as any);
  invalidateExamCache();

  if (isTursoActive()) {
    try {
      await tursoDb.saveExamOverride(sanitizedId, null, true);
    } catch (err) {
      console.error("Turso deleteExam error:", err);
    }
  }

  if (firestore) {
    try {
      await firestore.collection("exams").doc(sanitizedId).delete();
    } catch (err) {
      console.error("Firestore deleteExam error:", err);
    }
  }

  try {
    const examsResolved = path.resolve(EXAMS_DIR);
    const filePath = path.resolve(examsResolved, `${sanitizedId}.json`);
    if (filePath.startsWith(examsResolved + path.sep)) {
      await fs.unlink(filePath);
      return true;
    }
  } catch {
    try {
      const tmpResolved = path.resolve(TMP_EXAMS_DIR);
      const tmpPath = path.resolve(tmpResolved, `${sanitizedId}.json`);
      if (tmpPath.startsWith(tmpResolved + path.sep)) {
        await fs.unlink(tmpPath);
        return true;
      }
    } catch {
      return true;
    }
  }
  return false;
}

/**
 * Sanitize an Exam object before sending to client for test taking.
 * Strips correctAnswerId, explanation, hsi_solution, hsiSolution, keyImageUrl, and psychometrics to prevent answer leakage and test bias (Level 2 Defense).
 */
export function sanitizeExamForClient(exam: Exam): Exam {
  return {
    ...exam,
    sections: exam.sections.map((section) => {
      const activeQuestions = section.questions
        .filter((q) => !q.is_quarantined)
        .map((q, idx) => {
          const {
            correctAnswerId,
            explanation,
            keyImageUrl,
            hsi_solution,
            hsiSolution,
            solution,
            verificationStatus,
            ...safeQuestion
          } = q as any;
          delete safeQuestion.psychometrics;
          delete safeQuestion.hsi_solution;
          delete safeQuestion.hsiSolution;
          safeQuestion.questionNumber = idx + 1;
          return safeQuestion;
        });

      return {
        ...section,
        questions: activeQuestions,
      };
    }),
  };
}
