import fs from "fs/promises";
import path from "path";
import { Exam, ExamSummary, ExamCategory } from "@/types/exam";

const EXAMS_DIR = path.join(process.cwd(), "src", "data", "exams");

// In-memory cache for fast read operations
let cachedExamSummaries: ExamSummary[] | null = null;
const examDetailCache = new Map<string, Exam>();

/**
 * Ensures the exams directory exists.
 */
async function ensureDir() {
  try {
    await fs.mkdir(EXAMS_DIR, { recursive: true });
  } catch (error) {
    // Already exists or ignore
  }
}

/**
 * Invalidate in-memory caches when exams are created/updated/deleted.
 */
export function invalidateExamCache() {
  cachedExamSummaries = null;
  examDetailCache.clear();
}

/**
 * Calculate summary metadata from an Exam object.
 */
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

/**
 * Get all available exams as lightweight summaries.
 */
export async function getAllExams(): Promise<ExamSummary[]> {
  if (cachedExamSummaries && cachedExamSummaries.length > 0) {
    return cachedExamSummaries;
  }

  await ensureDir();

  try {
    const files = await fs.readdir(EXAMS_DIR);
    const jsonFiles = files.filter(file => file.endsWith(".json"));

    const summaries: ExamSummary[] = [];

    for (const file of jsonFiles) {
      try {
        const filePath = path.join(EXAMS_DIR, file);
        const fileContent = await fs.readFile(filePath, "utf-8");
        const exam: Exam = JSON.parse(fileContent);
        
        examDetailCache.set(exam.id, exam);
        summaries.push(createExamSummary(exam));
      } catch (err) {
        console.error(`Error reading exam file ${file}:`, err);
      }
    }

    // Sort: Full exams first, then by title
    summaries.sort((a, b) => {
      if (a.category === "full" && b.category !== "full") return -1;
      if (a.category !== "full" && b.category === "full") return 1;
      return a.title.localeCompare(b.title);
    });

    cachedExamSummaries = summaries;
    return summaries;
  } catch (error) {
    console.error("Error reading exams directory:", error);
    return [];
  }
}

/**
 * Get an exam by its unique ID.
 */
export async function getExamById(id: string): Promise<Exam | null> {
  if (examDetailCache.has(id)) {
    return examDetailCache.get(id) || null;
  }

  await ensureDir();

  try {
    const files = await fs.readdir(EXAMS_DIR);
    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      const filePath = path.join(EXAMS_DIR, file);
      const fileContent = await fs.readFile(filePath, "utf-8");
      const exam: Exam = JSON.parse(fileContent);
      if (exam.id === id) {
        examDetailCache.set(exam.id, exam);
        return exam;
      }
    }
  } catch (error) {
    console.error(`Error loading exam with id ${id}:`, error);
  }

  return null;
}

/**
 * Get exams by category (full, quantitative, qualitative, science, english).
 */
export async function getExamsByCategory(category?: ExamCategory): Promise<ExamSummary[]> {
  const all = await getAllExams();
  if (!category) return all;
  return all.filter(e => e.category === category);
}

/**
 * Save or update an exam to file storage.
 */
export async function saveExam(exam: Exam): Promise<boolean> {
  await ensureDir();

  try {
    const sanitizedId = exam.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    exam.id = sanitizedId;
    
    // Auto calculate total questions if missing
    exam.totalQuestions = exam.sections.reduce((acc, s) => acc + (s.questions?.length || 0), 0);
    exam.createdAt = exam.createdAt || new Date().toISOString();

    const fileName = `${sanitizedId}.json`;
    const filePath = path.join(EXAMS_DIR, fileName);

    await fs.writeFile(filePath, JSON.stringify(exam, null, 2), "utf-8");
    invalidateExamCache();
    return true;
  } catch (error) {
    console.error("Error saving exam:", error);
    return false;
  }
}

/**
 * Delete an exam by ID.
 */
export async function deleteExam(id: string): Promise<boolean> {
  await ensureDir();

  try {
    const files = await fs.readdir(EXAMS_DIR);
    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      const filePath = path.join(EXAMS_DIR, file);
      const fileContent = await fs.readFile(filePath, "utf-8");
      const exam: Exam = JSON.parse(fileContent);
      if (exam.id === id) {
        await fs.unlink(filePath);
        invalidateExamCache();
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error(`Error deleting exam ${id}:`, error);
    return false;
  }
}
