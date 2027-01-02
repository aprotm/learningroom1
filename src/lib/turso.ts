import { createClient, Client } from "@libsql/client";
import { User, ExamAttempt, AuditLog } from "@/types/user";
import { QuestionPsychometrics, QuestionReport, ReportIssueType, ReportStatus } from "@/types/questionBank";

export interface StoredUser extends User {
  passwordHash: string;
}

let tursoClient: Client | null = null;
let isTursoConfigured = false;
let schemaInitialized = false;

const DEFAULT_TURSO_URL = "libsql://hsaroom-aprotm.aws-ap-northeast-1.turso.io";
// SEC-001: Removed hardcoded DEFAULT_TURSO_TOKEN. Tokens must be passed via environment variables.


/**
 * Get or initialize the Turso / libSQL Client
 * Supports both Turso Cloud (libsql://... with 9GB Free) and local SQLite (file:...)
 */
export function getTursoClient(): Client | null {
  if (tursoClient) return tursoClient;

  const url = process.env.TURSO_DATABASE_URL || DEFAULT_TURSO_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url || (url.startsWith("libsql://") && !authToken)) {
    return null;
  }

  try {
    tursoClient = createClient({
      url,
      authToken: authToken || undefined,
    });
    isTursoConfigured = true;
    const isCloud = url.startsWith("libsql://");
    console.log(
      `⚡ [TURSO] Connected to ${isCloud ? "Turso Cloud (9GB Free Tier)" : "Local libSQL database"}`
    );
    return tursoClient;
  } catch (err) {
    console.error("❌ [TURSO] Failed to initialize Turso client:", err);
    return null;
  }
}

export function isTursoActive(): boolean {
  return Boolean(process.env.TURSO_AUTH_TOKEN && (process.env.TURSO_DATABASE_URL || DEFAULT_TURSO_URL));
}

/**
 * Auto-create tables & indexes in Turso / libSQL
 */
export async function initTursoSchema(client: Client): Promise<void> {
  if (schemaInitialized) return;
  try {
    await client.batch([
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT,
        fullName TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        passwordHash TEXT NOT NULL,
        avatarUrl TEXT,
        isActive INTEGER DEFAULT 1,
        createdAt TEXT NOT NULL,
        failedLoginAttempts INTEGER DEFAULT 0,
        lockedUntil TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS attempts (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        examId TEXT NOT NULL,
        examTitle TEXT NOT NULL,
        score REAL NOT NULL,
        maxScore REAL NOT NULL,
        percentage REAL NOT NULL,
        durationSeconds INTEGER NOT NULL,
        sectionScores TEXT,
        answers TEXT,
        createdAt TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_attempts_userId ON attempts(userId)`,
      `CREATE INDEX IF NOT EXISTS idx_attempts_createdAt ON attempts(createdAt DESC)`,
      `CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        userId TEXT,
        action TEXT NOT NULL,
        details TEXT,
        ip TEXT,
        createdAt TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS question_stats (
        questionId TEXT PRIMARY KEY,
        totalAttempts INTEGER NOT NULL DEFAULT 0,
        correctCount INTEGER NOT NULL DEFAULT 0,
        incorrectCount INTEGER NOT NULL DEFAULT 0,
        skippedCount INTEGER NOT NULL DEFAULT 0,
        difficultyIndex REAL NOT NULL DEFAULT 0.0,
        discriminationIndex REAL,
        avgTimeSeconds REAL,
        lastCalculatedAt TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_question_stats_difficulty ON question_stats(difficultyIndex)`,
      `CREATE TABLE IF NOT EXISTS question_reports (
        id TEXT PRIMARY KEY,
        questionId TEXT NOT NULL,
        examId TEXT NOT NULL,
        examTitle TEXT,
        studentId TEXT NOT NULL,
        studentName TEXT,
        issueType TEXT NOT NULL,
        description TEXT NOT NULL,
        questionSnippet TEXT,
        status TEXT NOT NULL DEFAULT 'PENDING',
        resolutionNotes TEXT,
        createdAt TEXT NOT NULL,
        resolvedAt TEXT
      )`,
      `CREATE INDEX IF NOT EXISTS idx_question_reports_status ON question_reports(status)`,
      `CREATE INDEX IF NOT EXISTS idx_question_reports_questionId ON question_reports(questionId)`,
      `CREATE INDEX IF NOT EXISTS idx_question_reports_createdAt ON question_reports(createdAt DESC)`,
      `CREATE TABLE IF NOT EXISTS question_overrides (
        id TEXT PRIMARY KEY,
        data TEXT,
        isDeleted INTEGER DEFAULT 0,
        updatedAt TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_question_overrides_updatedAt ON question_overrides(updatedAt)`,
      `CREATE TABLE IF NOT EXISTS exam_overrides (
        id TEXT PRIMARY KEY,
        data TEXT,
        isDeleted INTEGER DEFAULT 0,
        updatedAt TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS studio_questions (
        id TEXT PRIMARY KEY,
        num_id INTEGER NOT NULL DEFAULT 999999,
        book TEXT NOT NULL,
        subject TEXT NOT NULL,
        status TEXT NOT NULL,
        category TEXT,
        category_name TEXT,
        subcategory TEXT,
        subcategory_title TEXT,
        passage TEXT,
        question TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'trắc nghiệm',
        options TEXT,
        answer TEXT,
        solution TEXT,
        images TEXT,
        solution_images TEXT,
        existing_answer_hint TEXT,
        is_flagged INTEGER DEFAULT 0,
        raw_data TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_studio_book_subj_stat ON studio_questions(book, subject, status)`,
      `CREATE INDEX IF NOT EXISTS idx_studio_status ON studio_questions(status)`,
      `CREATE INDEX IF NOT EXISTS idx_studio_num_id ON studio_questions(num_id)`
    ], "write");
    schemaInitialized = true;
    console.log("⚡ [TURSO] Schema verified: users, attempts, audit_logs, question_stats, question_reports, studio_questions ready.");
  } catch (err) {
    console.error("❌ [TURSO] Schema initialization error:", err);
  }
}

/**
 * Turso Database Operations Adapter
 */
export const tursoDb = {
  async saveUser(user: StoredUser): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await initTursoSchema(client);

    try {
      await client.execute({
        sql: `INSERT INTO users (id, username, email, fullName, role, passwordHash, avatarUrl, isActive, createdAt, failedLoginAttempts, lockedUntil)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                username = excluded.username,
                email = excluded.email,
                fullName = excluded.fullName,
                role = excluded.role,
                passwordHash = excluded.passwordHash,
                avatarUrl = excluded.avatarUrl,
                isActive = excluded.isActive,
                failedLoginAttempts = excluded.failedLoginAttempts,
                lockedUntil = excluded.lockedUntil`,
        args: [
          user.id,
          user.username,
          user.email || null,
          user.fullName || user.username,
          user.role || "student",
          user.passwordHash || "",
          user.avatarUrl || null,
          user.isActive !== false ? 1 : 0,
          user.createdAt || new Date().toISOString(),
          user.failedLoginAttempts || 0,
          user.lockedUntil || null,
        ],
      });
    } catch (err) {
      console.error("❌ [TURSO] Error saving user:", err);
    }
  },

  async getAllUsers(): Promise<StoredUser[]> {
    const client = getTursoClient();
    if (!client) return [];
    await initTursoSchema(client);

    try {
      const rs = await client.execute("SELECT * FROM users");
      return rs.rows.map((row) => ({
        id: String(row.id),
        username: String(row.username),
        email: row.email ? String(row.email) : "",
        fullName: String(row.fullName),
        role: String(row.role) as any,
        passwordHash: String(row.passwordHash),
        avatarUrl: row.avatarUrl ? String(row.avatarUrl) : undefined,
        isActive: Boolean(row.isActive),
        createdAt: String(row.createdAt),
        failedLoginAttempts: Number(row.failedLoginAttempts || 0),
        lockedUntil: row.lockedUntil ? String(row.lockedUntil) : undefined,
      }));
    } catch (err) {
      console.error("❌ [TURSO] Error loading users:", err);
      return [];
    }
  },

  async saveAttempt(attempt: ExamAttempt): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await initTursoSchema(client);

    try {
      await client.execute({
        sql: `INSERT INTO attempts (id, userId, examId, examTitle, score, maxScore, percentage, durationSeconds, sectionScores, answers, createdAt)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                score = excluded.score,
                percentage = excluded.percentage,
                durationSeconds = excluded.durationSeconds,
                sectionScores = excluded.sectionScores,
                answers = excluded.answers`,
        args: [
          attempt.id,
          attempt.userId,
          attempt.examId,
          attempt.examTitle || "Đề thi HSA",
          attempt.score ?? 0,
          attempt.maxScore ?? 150,
          attempt.percentage ?? 0,
          attempt.durationSeconds ?? 0,
          attempt.sectionScores ? JSON.stringify(attempt.sectionScores) : null,
          attempt.answers ? JSON.stringify(attempt.answers) : null,
          attempt.createdAt || new Date().toISOString(),
        ],
      });
    } catch (err) {
      console.error("❌ [TURSO] Error saving attempt:", err);
    }
  },

  async getAllAttempts(limit: number = 200): Promise<ExamAttempt[]> {
    const client = getTursoClient();
    if (!client) return [];
    await initTursoSchema(client);

    try {
      const rs = await client.execute({
        sql: "SELECT * FROM attempts ORDER BY createdAt DESC LIMIT ?",
        args: [limit],
      });

      return rs.rows.map((row) => ({
        id: String(row.id),
        userId: String(row.userId),
        examId: String(row.examId),
        examTitle: String(row.examTitle),
        score: Number(row.score),
        maxScore: Number(row.maxScore),
        percentage: Number(row.percentage),
        durationSeconds: Number(row.durationSeconds),
        sectionScores: row.sectionScores ? JSON.parse(String(row.sectionScores)) : [],
        answers: row.answers ? JSON.parse(String(row.answers)) : {},
        createdAt: String(row.createdAt),
      }));
    } catch (err) {
      console.error("❌ [TURSO] Error loading attempts:", err);
      return [];
    }
  },

  async saveAuditLog(log: AuditLog): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await initTursoSchema(client);

    try {
      await client.execute({
        sql: `INSERT INTO audit_logs (id, userId, action, details, ip, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
        args: [
          log.id,
          log.userId || null,
          log.action,
          log.details ? JSON.stringify(log.details) : null,
          log.ipAddress || null,
          log.createdAt || new Date().toISOString(),
        ],
      });
    } catch (err) {
      console.error("❌ [TURSO] Error saving audit log:", err);
    }
  },

  async saveQuestionStats(stats: QuestionPsychometrics): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await initTursoSchema(client);

    try {
      await client.execute({
        sql: `INSERT INTO question_stats (questionId, totalAttempts, correctCount, incorrectCount, skippedCount, difficultyIndex, discriminationIndex, avgTimeSeconds, lastCalculatedAt)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(questionId) DO UPDATE SET
                totalAttempts = excluded.totalAttempts,
                correctCount = excluded.correctCount,
                incorrectCount = excluded.incorrectCount,
                skippedCount = excluded.skippedCount,
                difficultyIndex = excluded.difficultyIndex,
                discriminationIndex = excluded.discriminationIndex,
                avgTimeSeconds = excluded.avgTimeSeconds,
                lastCalculatedAt = excluded.lastCalculatedAt`,
        args: [
          stats.questionId,
          stats.totalAttempts,
          stats.correctCount,
          stats.incorrectCount,
          stats.skippedCount,
          stats.difficultyIndex,
          stats.discriminationIndex ?? null,
          stats.avgTimeSeconds ?? null,
          stats.lastCalculatedAt || new Date().toISOString(),
        ],
      });
    } catch (err) {
      console.error("❌ [TURSO] Error saving question stats:", err);
    }
  },

  async saveQuestionStatsBatch(statsList: QuestionPsychometrics[]): Promise<void> {
    const client = getTursoClient();
    if (!client || statsList.length === 0) return;
    await initTursoSchema(client);

    try {
      const statements = statsList.map((stats) => ({
        sql: `INSERT INTO question_stats (questionId, totalAttempts, correctCount, incorrectCount, skippedCount, difficultyIndex, discriminationIndex, avgTimeSeconds, lastCalculatedAt)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(questionId) DO UPDATE SET
                totalAttempts = excluded.totalAttempts,
                correctCount = excluded.correctCount,
                incorrectCount = excluded.incorrectCount,
                skippedCount = excluded.skippedCount,
                difficultyIndex = excluded.difficultyIndex,
                discriminationIndex = excluded.discriminationIndex,
                avgTimeSeconds = excluded.avgTimeSeconds,
                lastCalculatedAt = excluded.lastCalculatedAt`,
        args: [
          stats.questionId,
          stats.totalAttempts,
          stats.correctCount,
          stats.incorrectCount,
          stats.skippedCount,
          stats.difficultyIndex,
          stats.discriminationIndex ?? null,
          stats.avgTimeSeconds ?? null,
          stats.lastCalculatedAt || new Date().toISOString(),
        ],
      }));

      // Execute in chunks of 50 via client.batch in single HTTP transactions
      for (let i = 0; i < statements.length; i += 50) {
        const chunk = statements.slice(i, i + 50);
        await client.batch(chunk, "write");
      }
    } catch (err) {
      console.error("❌ [TURSO] Error saving question stats batch:", err);
    }
  },

  async getAllQuestionStats(): Promise<Record<string, QuestionPsychometrics>> {
    const client = getTursoClient();
    if (!client) return {};
    await initTursoSchema(client);

    try {
      const rs = await client.execute("SELECT * FROM question_stats");
      const result: Record<string, QuestionPsychometrics> = {};
      for (const row of rs.rows) {
        const qId = String(row.questionId);
        result[qId] = {
          questionId: qId,
          totalAttempts: Number(row.totalAttempts || 0),
          correctCount: Number(row.correctCount || 0),
          incorrectCount: Number(row.incorrectCount || 0),
          skippedCount: Number(row.skippedCount || 0),
          difficultyIndex: Number(row.difficultyIndex || 0),
          discriminationIndex: row.discriminationIndex !== null ? Number(row.discriminationIndex) : undefined,
          avgTimeSeconds: row.avgTimeSeconds !== null ? Number(row.avgTimeSeconds) : undefined,
          lastCalculatedAt: String(row.lastCalculatedAt || ""),
        };
      }
      return result;
    } catch (err) {
      console.error("❌ [TURSO] Error loading question stats:", err);
      return {};
    }
  },

  async saveQuestionReport(report: QuestionReport): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await initTursoSchema(client);

    try {
      await client.execute({
        sql: `INSERT INTO question_reports (id, questionId, examId, examTitle, studentId, studentName, issueType, description, questionSnippet, status, resolutionNotes, createdAt, resolvedAt)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                status = excluded.status,
                resolutionNotes = excluded.resolutionNotes,
                questionSnippet = excluded.questionSnippet,
                resolvedAt = excluded.resolvedAt`,
        args: [
          report.id,
          report.questionId,
          report.examId,
          report.examTitle || null,
          report.studentId,
          report.studentName || null,
          report.issueType,
          report.description,
          report.questionSnippet || null,
          report.status,
          report.resolutionNotes || null,
          report.createdAt || new Date().toISOString(),
          report.resolvedAt || null,
        ],
      });
    } catch (err) {
      console.error("❌ [TURSO] Error saving question report:", err);
    }
  },

  async getAllQuestionReports(limit: number = 300): Promise<QuestionReport[]> {
    const client = getTursoClient();
    if (!client) return [];
    await initTursoSchema(client);

    try {
      const rs = await client.execute({
        sql: "SELECT * FROM question_reports ORDER BY createdAt DESC LIMIT ?",
        args: [limit],
      });
      return rs.rows.map((row) => ({
        id: String(row.id),
        questionId: String(row.questionId),
        examId: String(row.examId),
        examTitle: row.examTitle ? String(row.examTitle) : undefined,
        studentId: String(row.studentId),
        studentName: row.studentName ? String(row.studentName) : undefined,
        issueType: String(row.issueType) as ReportIssueType,
        description: String(row.description),
        questionSnippet: row.questionSnippet ? String(row.questionSnippet) : undefined,
        status: String(row.status) as ReportStatus,
        resolutionNotes: row.resolutionNotes ? String(row.resolutionNotes) : undefined,
        createdAt: String(row.createdAt),
        resolvedAt: row.resolvedAt ? String(row.resolvedAt) : undefined,
      }));
    } catch (err) {
      console.error("❌ [TURSO] Error loading question reports:", err);
      return [];
    }
  },

  async updateQuestionReportStatus(id: string, status: ReportStatus, notes?: string): Promise<boolean> {
    const client = getTursoClient();
    if (!client) return false;
    await initTursoSchema(client);

    try {
      const now = new Date().toISOString();
      await client.execute({
        sql: `UPDATE question_reports SET status = ?, resolutionNotes = COALESCE(?, resolutionNotes), resolvedAt = ? WHERE id = ?`,
        args: [status, notes || null, status === "RESOLVED" || status === "REJECTED" ? now : null, id],
      });
      return true;
    } catch (err) {
      console.error("❌ [TURSO] Error updating question report status:", err);
      return false;
    }
  },

  async saveQuestionOverride(id: string, data: any | null, isDeleted: boolean): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await initTursoSchema(client);

    try {
      const now = new Date().toISOString();
      await client.execute({
        sql: `INSERT INTO question_overrides (id, data, isDeleted, updatedAt)
              VALUES (?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                data = excluded.data,
                isDeleted = excluded.isDeleted,
                updatedAt = excluded.updatedAt`,
        args: [id, data ? JSON.stringify(data) : null, isDeleted ? 1 : 0, now],
      });
    } catch (err) {
      console.error("❌ [TURSO] Error saving question override:", err);
    }
  },

  async getAllQuestionOverrides(): Promise<{ id: string; data: any | null; isDeleted: boolean; updatedAt: string }[]> {
    const client = getTursoClient();
    if (!client) return [];
    await initTursoSchema(client);

    try {
      const rs = await client.execute("SELECT id, data, isDeleted, updatedAt FROM question_overrides");
      return rs.rows.map((row) => ({
        id: String(row.id),
        data: row.data ? JSON.parse(String(row.data)) : null,
        isDeleted: Number(row.isDeleted) === 1,
        updatedAt: row.updatedAt ? String(row.updatedAt) : "",
      }));
    } catch (err) {
      console.error("❌ [TURSO] Error loading question overrides:", err);
      return [];
    }
  },

  async getQuestionOverridesSince(
    sinceIso: string
  ): Promise<{ id: string; data: any | null; isDeleted: boolean; updatedAt: string }[]> {
    const client = getTursoClient();
    if (!client) return [];
    await initTursoSchema(client);

    try {
      const rs = await client.execute({
        sql: "SELECT id, data, isDeleted, updatedAt FROM question_overrides WHERE updatedAt >= ? ORDER BY updatedAt ASC",
        args: [sinceIso],
      });
      return rs.rows.map((row) => ({
        id: String(row.id),
        data: row.data ? JSON.parse(String(row.data)) : null,
        isDeleted: Number(row.isDeleted) === 1,
        updatedAt: row.updatedAt ? String(row.updatedAt) : "",
      }));
    } catch (err) {
      console.error("❌ [TURSO] Error loading incremental question overrides:", err);
      return [];
    }
  },

  async saveExamOverride(id: string, data: any | null, isDeleted: boolean): Promise<void> {
    const client = getTursoClient();
    if (!client) return;
    await initTursoSchema(client);

    try {
      const now = new Date().toISOString();
      await client.execute({
        sql: `INSERT INTO exam_overrides (id, data, isDeleted, updatedAt)
              VALUES (?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                data = excluded.data,
                isDeleted = excluded.isDeleted,
                updatedAt = excluded.updatedAt`,
        args: [id, data ? JSON.stringify(data) : null, isDeleted ? 1 : 0, now],
      });
    } catch (err) {
      console.error("❌ [TURSO] Error saving exam override:", err);
    }
  },

  async getAllExamOverrides(): Promise<{ id: string; data: any | null; isDeleted: boolean }[]> {
    const client = getTursoClient();
    if (!client) return [];
    await initTursoSchema(client);

    try {
      const rs = await client.execute("SELECT id, data, isDeleted FROM exam_overrides");
      return rs.rows.map((row) => ({
        id: String(row.id),
        data: row.data ? JSON.parse(String(row.data)) : null,
        isDeleted: Number(row.isDeleted) === 1,
      }));
    } catch (err) {
      console.error("❌ [TURSO] Error loading exam overrides:", err);
      return [];
    }
  },

  async getAppSetting<T = unknown>(key: string): Promise<T | null> {
    const client = getTursoClient();
    if (!client) return null;
    await initTursoSchema(client);

    try {
      const rs = await client.execute({
        sql: "SELECT value FROM app_settings WHERE key = ? LIMIT 1",
        args: [key],
      });
      if (rs.rows.length === 0 || !rs.rows[0].value) return null;
      return JSON.parse(String(rs.rows[0].value)) as T;
    } catch (err) {
      console.error(`❌ [TURSO] Error reading app_setting(${key}):`, err);
      return null;
    }
  },

  async setAppSetting(key: string, value: unknown): Promise<boolean> {
    const client = getTursoClient();
    if (!client) return false;
    await initTursoSchema(client);

    try {
      const now = new Date().toISOString();
      await client.execute({
        sql: `INSERT INTO app_settings (key, value, updatedAt)
              VALUES (?, ?, ?)
              ON CONFLICT(key) DO UPDATE SET
                value = excluded.value,
                updatedAt = excluded.updatedAt`,
        args: [key, JSON.stringify(value), now],
      });
      return true;
    } catch (err) {
      console.error(`❌ [TURSO] Error saving app_setting(${key}):`, err);
      return false;
    }
  },
};
