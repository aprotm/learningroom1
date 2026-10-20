import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { User, ExamAttempt, AuditLog, UserRole, SectionScoreSummary } from "@/types/user";
import { QuestionPsychometrics, QuestionReport, ReportStatus, ReportIssueType } from "@/types/questionBank";
import { firestore, isFirebaseConfigured } from "./firebase";
import { tursoDb, isTursoActive, StoredUser } from "./turso";

// File storage path for local fallback database
const DB_DIR = path.join(process.cwd(), "src", "data", "db");
const USERS_FILE = path.join(DB_DIR, "users.json");
const ATTEMPTS_FILE = path.join(DB_DIR, "attempts.json");
const RATE_LIMITS_FILE = path.join(DB_DIR, "rate_limits.json");
const AUDIT_LOGS_FILE = path.join(DB_DIR, "audit_logs.json");
const QUESTION_STATS_FILE = path.join(DB_DIR, "question_stats.json");
const QUESTION_REPORTS_FILE = path.join(DB_DIR, "question_reports.json");

interface RateLimitRecord {
  key: string;
  attempts: number;
  firstAttemptAt: number;
  lockedUntil?: number;
}

// In-memory cache for ultra-fast response
let usersCache: Map<string, StoredUser> = new Map();
let attemptsCache: ExamAttempt[] = [];
const rateLimitsCache: Map<string, RateLimitRecord> = new Map();
let auditLogsCache: AuditLog[] = [];
let questionStatsCache: Map<string, QuestionPsychometrics> = new Map();
let questionReportsCache: QuestionReport[] = [];
let isInitialized = false;

function ensureDbDirectory() {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
  } catch (err) {
    // Read-only filesystem in serverless environments
  }
}

async function saveUser(user: StoredUser) {
  usersCache.set(user.id, user);

  // If Turso Cloud (9GB Free Tier) is active
  if (isTursoActive()) {
    try {
      await tursoDb.saveUser(user);
    } catch (err) {
      console.error("Turso user save error:", err);
    }
  }

  // If Firebase Firestore is active
  if (firestore) {
    try {
      await firestore.collection("users").doc(user.id).set(user, { merge: true });
    } catch (err) {
      console.error("Firestore user save error:", err);
    }
  }

  // Local fallback (only if not on serverless read-only filesystem)
  if (!process.env.VERCEL) {
    try {
      ensureDbDirectory();
      const data = Array.from(usersCache.values());
      fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2), "utf-8");
    } catch (err) {}
  }
}

async function saveAttempt(attempt: ExamAttempt) {
  attemptsCache.unshift(attempt);

  // If Turso Cloud (9GB Free Tier) is active
  if (isTursoActive()) {
    tursoDb.saveAttempt(attempt).catch((err) => {
      console.error("Turso attempt save error:", err);
    });
  }

  // If Firebase Firestore is active
  if (firestore) {
    firestore.collection("attempts").doc(attempt.id).set(attempt).catch((err: any) => {
      console.error("Firestore attempt save error:", err);
    });
  }

  // Local fallback - non-blocking async file write
  try {
    ensureDbDirectory();
    fs.promises.writeFile(ATTEMPTS_FILE, JSON.stringify(attemptsCache, null, 2), "utf-8").catch(() => {});
  } catch (err) {}
}

async function saveAuditLog(log: AuditLog) {
  auditLogsCache.unshift(log);

  // If Turso Cloud (9GB Free Tier) is active
  if (isTursoActive()) {
    try {
      await tursoDb.saveAuditLog(log);
    } catch (err) {
      console.error("Turso audit log save error:", err);
    }
  }

  // If Firebase Firestore is active
  if (firestore) {
    try {
      await firestore.collection("audit_logs").doc(log.id).set(log);
    } catch (err) {
      console.error("Firestore audit log error:", err);
    }
  }

  // Local fallback
  try {
    ensureDbDirectory();
    fs.promises.writeFile(AUDIT_LOGS_FILE, JSON.stringify(auditLogsCache.slice(0, 1000), null, 2), "utf-8").catch(() => {});
  } catch (err) {}
}

async function saveQuestionStats(stats: QuestionPsychometrics) {
  questionStatsCache.set(stats.questionId, stats);

  if (isTursoActive()) {
    tursoDb.saveQuestionStats(stats).catch((err) => {
      console.error("Turso question stats save error:", err);
    });
  }

  // Local fallback
  try {
    ensureDbDirectory();
    const data = Object.fromEntries(questionStatsCache.entries());
    fs.promises.writeFile(QUESTION_STATS_FILE, JSON.stringify(data, null, 2), "utf-8").catch(() => {});
  } catch (err) {}
}

async function saveQuestionStatsBatch(statsList: QuestionPsychometrics[]) {
  if (isTursoActive()) {
    tursoDb.saveQuestionStatsBatch(statsList).catch((err) => {
      console.error("Turso question stats batch save error:", err);
    });
  }

  // Local fallback - batch write ONCE to disk asynchronously
  try {
    ensureDbDirectory();
    const data = Object.fromEntries(questionStatsCache.entries());
    fs.promises.writeFile(QUESTION_STATS_FILE, JSON.stringify(data, null, 2), "utf-8").catch(() => {});
  } catch (err) {}
}

async function saveQuestionReport(report: QuestionReport) {
  const existingIdx = questionReportsCache.findIndex((r) => r.id === report.id);
  if (existingIdx >= 0) {
    questionReportsCache[existingIdx] = report;
  } else {
    questionReportsCache.unshift(report);
  }

  if (isTursoActive()) {
    try {
      await tursoDb.saveQuestionReport(report);
    } catch (err) {
      console.error("Turso question report save error:", err);
    }
  }

  // Local fallback
  try {
    ensureDbDirectory();
    fs.writeFileSync(QUESTION_REPORTS_FILE, JSON.stringify(questionReportsCache.slice(0, 1000), null, 2), "utf-8");
  } catch (err) {}
}

/**
 * Initialize Database and seed default secure Admin if not exists
 */
export async function initDatabase() {
  if (isInitialized) return;
  ensureDbDirectory();

  // 1. Load from Local Files first (Fast local disk read)
  if (fs.existsSync(USERS_FILE)) {
    try {
      const raw = fs.readFileSync(USERS_FILE, "utf-8");
      const list: StoredUser[] = JSON.parse(raw);
      usersCache = new Map(list.map((u) => [u.id, u]));
    } catch (e) {}
  }

  if (fs.existsSync(ATTEMPTS_FILE)) {
    try {
      const raw = fs.readFileSync(ATTEMPTS_FILE, "utf-8");
      attemptsCache = JSON.parse(raw);
    } catch (e) {}
  }

  if (fs.existsSync(AUDIT_LOGS_FILE)) {
    try {
      const raw = fs.readFileSync(AUDIT_LOGS_FILE, "utf-8");
      auditLogsCache = JSON.parse(raw);
    } catch (e) {}
  }

  if (fs.existsSync(QUESTION_STATS_FILE)) {
    try {
      const raw = fs.readFileSync(QUESTION_STATS_FILE, "utf-8");
      const obj = JSON.parse(raw);
      questionStatsCache = new Map(Object.entries(obj));
    } catch (e) {}
  }

  if (fs.existsSync(QUESTION_REPORTS_FILE)) {
    try {
      const raw = fs.readFileSync(QUESTION_REPORTS_FILE, "utf-8");
      questionReportsCache = JSON.parse(raw);
    } catch (e) {}
  }

  // 2. Try Loading from Turso (9GB Free Tier) if Turso is active (authoritative remote store)
  if (isTursoActive()) {
    try {
      const tursoUsers = await tursoDb.getAllUsers();
      if (tursoUsers.length > 0) {
        for (const u of tursoUsers) {
          usersCache.set(u.id, u);
        }
      }

      const tursoAttempts = await tursoDb.getAllAttempts(200);
      if (tursoAttempts.length > 0) {
        const existingAttemptIds = new Set(attemptsCache.map((a) => a.id));
        for (const att of tursoAttempts) {
          if (!existingAttemptIds.has(att.id)) {
            attemptsCache.push(att);
            existingAttemptIds.add(att.id);
          }
        }
      }

      if (questionStatsCache.size === 0) {
        const statsMap = await tursoDb.getAllQuestionStats();
        if (Object.keys(statsMap).length > 0) {
          questionStatsCache = new Map(Object.entries(statsMap));
        }
      }

      const reports = await tursoDb.getAllQuestionReports(300);
      if (reports.length > 0) {
        const existingReportIds = new Set(questionReportsCache.map((r) => r.id));
        for (const r of reports) {
          if (!existingReportIds.has(r.id)) {
            questionReportsCache.push(r);
            existingReportIds.add(r.id);
          }
        }
      }
    } catch (e) {
      console.error("Failed to load initial data from Turso:", e);
    }
  }

  // 3. Try Loading from Firebase Firestore only if still empty and Firestore is active
  if (usersCache.size === 0 && firestore) {
    try {
      const usersSnap = await firestore.collection("users").get();
      if (!usersSnap.empty) {
        usersSnap.forEach((doc: any) => {
          const u = doc.data() as StoredUser;
          usersCache.set(u.id, u);
        });
      }

      const attemptsSnap = await firestore.collection("attempts").orderBy("createdAt", "desc").limit(200).get().catch(() => null);
      if (attemptsSnap && !attemptsSnap.empty) {
        attemptsCache = attemptsSnap.docs.map((doc: any) => doc.data() as ExamAttempt);
      }
    } catch (e) {
      console.error("Failed to load initial data from Firestore:", e);
    }
  }

  // Check if Admin exists, if not, create default secure Admin with Bcrypt salt 12
  const adminExists = Array.from(usersCache.values()).some((u) => u.role === "admin");
  if (!adminExists) {
    const adminPasswordHash = await bcrypt.hash("Admin@HSA2026!", 12);
    const defaultAdmin: StoredUser = {
      id: "usr-admin-master",
      username: "admin",
      email: "admin@hsa.edu.vn",
      fullName: "Quản Trị Viên Hệ Thống",
      role: "admin",
      passwordHash: adminPasswordHash,
      isActive: true,
      createdAt: new Date().toISOString(),
      failedLoginAttempts: 0,
    };
    await saveUser(defaultAdmin);
    console.log("[SECURITY] Default Master Admin seeded successfully.");
  }

  isInitialized = true;
}

// Ensure DB is initialized on module load
if (!process.env.VERCEL) {
  initDatabase().catch(() => {});
}

export const db = {
  // USER OPERATIONS
  users: {
    async findById(id: string): Promise<StoredUser | null> {
      await initDatabase();
      return usersCache.get(id) || null;
    },

    async findByUsername(username: string): Promise<StoredUser | null> {
      await initDatabase();
      const normalized = username.trim().toLowerCase();
      for (const u of usersCache.values()) {
        if (u.username.toLowerCase() === normalized) return u;
      }
      return null;
    },

    async findByEmail(email: string): Promise<StoredUser | null> {
      await initDatabase();
      const normalized = email.trim().toLowerCase();
      for (const u of usersCache.values()) {
        if (u.email.toLowerCase() === normalized) return u;
      }
      return null;
    },

    async create(data: {
      username: string;
      email: string;
      password?: string;
      fullName: string;
      role?: UserRole;
      avatarUrl?: string;
    }): Promise<User> {
      await initDatabase();
      const rawPassword = data.password || Math.random().toString(36).repeat(3);
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(rawPassword, salt);

      const newUser: StoredUser = {
        id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        username: data.username.trim().toLowerCase(),
        email: data.email.trim().toLowerCase(),
        fullName: data.fullName.trim(),
        role: data.role || "student",
        avatarUrl: data.avatarUrl,
        passwordHash,
        isActive: true,
        createdAt: new Date().toISOString(),
        failedLoginAttempts: 0,
      };

      await saveUser(newUser);

      // Return public user without password hash
      const { passwordHash: _, ...publicUser } = newUser;
      return publicUser;
    },

    async updatePassword(userId: string, newPassword: string): Promise<boolean> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (!user) return false;

      const salt = await bcrypt.genSalt(12);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
      user.failedLoginAttempts = 0;
      user.lockedUntil = undefined;
      await saveUser(user);
      return true;
    },

    async recordLoginSuccess(userId: string): Promise<void> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (user) {
        user.failedLoginAttempts = 0;
        user.lockedUntil = undefined;
        user.lastLoginAt = new Date().toISOString();
        await saveUser(user);
      }
    },

    async recordLoginFailure(userId: string): Promise<number> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (!user) return 1;

      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

      // Lock account if failed 5 times in a row for 30 minutes
      if (user.failedLoginAttempts >= 5) {
        user.lockedUntil = new Date(Date.now() + 30 * 60 * 1000).toISOString();
      }

      await saveUser(user);
      return user.failedLoginAttempts;
    },

    async getAll(): Promise<User[]> {
      await initDatabase();
      return Array.from(usersCache.values()).map(({ passwordHash, ...u }) => u);
    },

    async update(userId: string, updates: Partial<StoredUser>): Promise<boolean> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (!user) return false;
      Object.assign(user, updates);
      await saveUser(user);
      return true;
    },

    async updateAvatar(userId: string, avatarUrl: string): Promise<boolean> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (!user) return false;
      user.avatarUrl = avatarUrl;
      await saveUser(user);
      return true;
    },
  },

  // EXAM ATTEMPT & SCORE OPERATIONS
  attempts: {
    async create(data: Omit<ExamAttempt, "id" | "createdAt"> & { id?: string; createdAt?: string }): Promise<ExamAttempt> {
      await initDatabase();
      const newAttempt: ExamAttempt = {
        id: data.id || `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        userId: data.userId,
        examId: data.examId,
        examTitle: data.examTitle,
        score: data.score,
        maxScore: data.maxScore,
        percentage: data.percentage,
        sectionScores: data.sectionScores,
        answers: data.answers,
        durationSeconds: data.durationSeconds,
        createdAt: data.createdAt || new Date().toISOString(),
      };
      await saveAttempt(newAttempt);
      return newAttempt;
    },

    async findById(attemptId: string): Promise<ExamAttempt | null> {
      await initDatabase();
      return attemptsCache.find((a) => a.id === attemptId) || null;
    },

    async findByUserId(userId: string): Promise<ExamAttempt[]> {
      await initDatabase();
      return attemptsCache.filter((a) => a.userId === userId);
    },

    async getByUserId(userId: string): Promise<ExamAttempt[]> {
      return this.findByUserId(userId);
    },

    async getUserStats(userId: string) {
      await initDatabase();
      const userAttempts = attemptsCache.filter((a) => a.userId === userId);
      const totalExamsTaken = userAttempts.length;
      const averageScore = totalExamsTaken > 0
        ? Math.round(userAttempts.reduce((acc, a) => acc + (a.score || 0), 0) / totalExamsTaken)
        : 0;
      const highestScore = totalExamsTaken > 0
        ? Math.max(...userAttempts.map((a) => a.score || 0))
        : 0;
      const totalTimeSpentSeconds = userAttempts.reduce((acc, a) => acc + (a.durationSeconds || 0), 0);

      return {
        totalExamsTaken,
        averageScore,
        highestScore,
        totalTimeSpentSeconds,
        totalDurationSeconds: totalTimeSpentSeconds,
      };
    },

    async getLeaderboard(limit = 10): Promise<Array<{ user: { id: string; username: string; fullName: string }; bestScore: number; totalAttempts: number }>> {
      await initDatabase();
      const userMap = new Map<string, { user: { id: string; username: string; fullName: string }; bestScore: number; totalAttempts: number }>();

      for (const att of attemptsCache) {
        const user = usersCache.get(att.userId);
        const existing = userMap.get(att.userId) || {
          user: {
            id: att.userId,
            username: user?.username || "student",
            fullName: user?.fullName || "Thí sinh HSA",
          },
          bestScore: 0,
          totalAttempts: 0,
        };

        existing.totalAttempts++;
        if (att.score > existing.bestScore) {
          existing.bestScore = att.score;
        }
        userMap.set(att.userId, existing);
      }

      return Array.from(userMap.values())
        .sort((a, b) => b.bestScore - a.bestScore)
        .slice(0, limit);
    },

    async getAll(): Promise<ExamAttempt[]> {
      await initDatabase();
      return attemptsCache;
    },
  },

  // RATE LIMITING
  rateLimit: {
    check(key: string, limit = 5, windowMs = 15 * 60 * 1000): { allowed: boolean; retryAfterSeconds: number } {
      const now = Date.now();
      let record = rateLimitsCache.get(key);

      if (!record || now - record.firstAttemptAt > windowMs) {
        record = { key, attempts: 0, firstAttemptAt: now };
        rateLimitsCache.set(key, record);
      }

      if (record.lockedUntil && now < record.lockedUntil) {
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil((record.lockedUntil - now) / 1000),
        };
      }

      if (record.attempts >= limit) {
        record.lockedUntil = now + windowMs;
        rateLimitsCache.set(key, record);
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil(windowMs / 1000),
        };
      }

      return { allowed: true, retryAfterSeconds: 0 };
    },

    consume(key: string, limit = 10, windowMs = 60 * 1000): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
      const now = Date.now();
      let record = rateLimitsCache.get(key);

      if (!record || now - record.firstAttemptAt > windowMs) {
        record = { key, attempts: 1, firstAttemptAt: now };
        rateLimitsCache.set(key, record);
        return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
      }

      if (record.lockedUntil && now < record.lockedUntil) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil((record.lockedUntil - now) / 1000),
        };
      }

      record.attempts += 1;
      if (record.attempts > limit) {
        record.lockedUntil = now + windowMs;
        rateLimitsCache.set(key, record);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(windowMs / 1000),
        };
      }

      rateLimitsCache.set(key, record);
      return { allowed: true, remaining: limit - record.attempts, retryAfterSeconds: 0 };
    },

    recordFailure(key: string) {
      const record = rateLimitsCache.get(key) || {
        key,
        attempts: 0,
        firstAttemptAt: Date.now(),
      };
      record.attempts += 1;
      rateLimitsCache.set(key, record);
    },

    reset(key: string) {
      rateLimitsCache.delete(key);
    },
  },

  // SECURITY AUDIT LOGGING
  audit: {
    async log(data: {
      userId?: string;
      username?: string;
      action: string;
      details?: string;
      ipAddress?: string;
      status: "SUCCESS" | "FAILED" | "SECURITY_BLOCKED";
    }): Promise<void> {
      const log: AuditLog = {
        id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        createdAt: new Date().toISOString(),
        ...data,
      };
      await saveAuditLog(log);
    },

    async getRecent(limit = 100): Promise<AuditLog[]> {
      await initDatabase();
      return auditLogsCache.slice(0, limit);
    },
  },

  // ITEM ANALYSIS & QUESTION PSYCHOMETRICS (ADMIN ONLY)
  questionStats: {
    async getStats(questionId: string): Promise<QuestionPsychometrics | null> {
      await initDatabase();
      return questionStatsCache.get(questionId) || null;
    },

    async getAll(): Promise<Record<string, QuestionPsychometrics>> {
      await initDatabase();
      return Object.fromEntries(questionStatsCache.entries());
    },

    async setStats(stats: QuestionPsychometrics): Promise<void> {
      await initDatabase();
      await saveQuestionStats(stats);
    },

    async recordAttemptResults(
      results: Array<{ questionId: string; isCorrect: boolean; isSkipped: boolean; timeSeconds?: number }>
    ): Promise<void> {
      await initDatabase();
      const updatedList: QuestionPsychometrics[] = [];

      for (const res of results) {
        const current = questionStatsCache.get(res.questionId) || {
          questionId: res.questionId,
          totalAttempts: 0,
          correctCount: 0,
          incorrectCount: 0,
          skippedCount: 0,
          difficultyIndex: 0,
          avgTimeSeconds: undefined,
          lastCalculatedAt: new Date().toISOString(),
        };

        current.totalAttempts += 1;
        if (res.isSkipped) {
          current.skippedCount += 1;
        } else if (res.isCorrect) {
          current.correctCount += 1;
        } else {
          current.incorrectCount += 1;
        }

        current.difficultyIndex = current.totalAttempts > 0
          ? Number((current.correctCount / current.totalAttempts).toFixed(4))
          : 0;

        if (res.timeSeconds !== undefined && res.timeSeconds > 0) {
          const prevAvg = current.avgTimeSeconds || res.timeSeconds;
          current.avgTimeSeconds = Number(
            ((prevAvg * (current.totalAttempts - 1) + res.timeSeconds) / current.totalAttempts).toFixed(1)
          );
        }

        current.lastCalculatedAt = new Date().toISOString();
        questionStatsCache.set(res.questionId, current);
        updatedList.push(current);
      }

      await saveQuestionStatsBatch(updatedList);
    },
  },

  // IN-EXAM QUESTION REPORTING & SUPPORT TICKETS
  questionReports: {
    async create(
      data: Omit<QuestionReport, "id" | "createdAt" | "status"> & { id?: string; status?: ReportStatus; createdAt?: string }
    ): Promise<QuestionReport> {
      await initDatabase();
      const newReport: QuestionReport = {
        id: data.id || `rep-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        questionId: data.questionId,
        examId: data.examId,
        examTitle: data.examTitle,
        studentId: data.studentId,
        studentName: data.studentName,
        issueType: data.issueType,
        description: data.description,
        questionSnippet: data.questionSnippet,
        status: data.status || "PENDING",
        resolutionNotes: data.resolutionNotes,
        createdAt: data.createdAt || new Date().toISOString(),
      };
      await saveQuestionReport(newReport);
      return newReport;
    },

    async getAll(filters?: { status?: ReportStatus; issueType?: ReportIssueType }): Promise<QuestionReport[]> {
      await initDatabase();
      let list = [...questionReportsCache];
      if (filters?.status) {
        list = list.filter((r) => r.status === filters.status);
      }
      if (filters?.issueType) {
        list = list.filter((r) => r.issueType === filters.issueType);
      }
      return list;
    },

    async findById(id: string): Promise<QuestionReport | null> {
      await initDatabase();
      return questionReportsCache.find((r) => r.id === id) || null;
    },

    async updateStatus(id: string, status: ReportStatus, notes?: string, questionSnippet?: string): Promise<boolean> {
      await initDatabase();
      const report = questionReportsCache.find((r) => r.id === id);
      if (!report) return false;
      report.status = status;
      if (notes) report.resolutionNotes = notes;
      if (questionSnippet) report.questionSnippet = questionSnippet;
      if (status === "RESOLVED" || status === "REJECTED") {
        report.resolvedAt = new Date().toISOString();
      }
      await saveQuestionReport(report);
      return true;
    },

    async getPendingCount(): Promise<number> {
      await initDatabase();
      return questionReportsCache.filter((r) => r.status === "PENDING").length;
    },
  },
};
