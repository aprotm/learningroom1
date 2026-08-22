import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { User, ExamAttempt, AuditLog, UserRole } from "@/types/user";

// File storage path for persistent database
const DB_DIR = path.join(process.cwd(), "src", "data", "db");
const USERS_FILE = path.join(DB_DIR, "users.json");
const ATTEMPTS_FILE = path.join(DB_DIR, "attempts.json");
const RATE_LIMITS_FILE = path.join(DB_DIR, "rate_limits.json");
const AUDIT_LOGS_FILE = path.join(DB_DIR, "audit_logs.json");

interface StoredUser extends User {
  passwordHash: string;
}

interface RateLimitRecord {
  key: string;
  attempts: number;
  firstAttemptAt: number;
  lockedUntil?: number;
}

// In-memory cache for ultra-fast response
let usersCache: Map<string, StoredUser> = new Map();
let attemptsCache: ExamAttempt[] = [];
let rateLimitsCache: Map<string, RateLimitRecord> = new Map();
let auditLogsCache: AuditLog[] = [];
let isInitialized = false;

function ensureDbDirectory() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function saveUsersToDisk() {
  try {
    ensureDbDirectory();
    const data = Array.from(usersCache.values());
    fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving users to disk:", err);
  }
}

function saveAttemptsToDisk() {
  try {
    ensureDbDirectory();
    fs.writeFileSync(ATTEMPTS_FILE, JSON.stringify(attemptsCache, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving attempts to disk:", err);
  }
}

function saveAuditLogsToDisk() {
  try {
    ensureDbDirectory();
    fs.writeFileSync(AUDIT_LOGS_FILE, JSON.stringify(auditLogsCache.slice(0, 1000), null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving audit logs to disk:", err);
  }
}

/**
 * Initialize Database and seed default secure Admin if not exists
 */
export async function initDatabase() {
  if (isInitialized) return;
  ensureDbDirectory();

  // Load Users
  if (fs.existsSync(USERS_FILE)) {
    try {
      const raw = fs.readFileSync(USERS_FILE, "utf-8");
      const list: StoredUser[] = JSON.parse(raw);
      usersCache = new Map(list.map((u) => [u.id, u]));
    } catch (e) {
      console.error("Failed to load users DB:", e);
    }
  }

  // Load Attempts
  if (fs.existsSync(ATTEMPTS_FILE)) {
    try {
      const raw = fs.readFileSync(ATTEMPTS_FILE, "utf-8");
      attemptsCache = JSON.parse(raw);
    } catch (e) {
      console.error("Failed to load attempts DB:", e);
    }
  }

  // Load Audit Logs
  if (fs.existsSync(AUDIT_LOGS_FILE)) {
    try {
      const raw = fs.readFileSync(AUDIT_LOGS_FILE, "utf-8");
      auditLogsCache = JSON.parse(raw);
    } catch (e) {
      console.error("Failed to load audit logs DB:", e);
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
    usersCache.set(defaultAdmin.id, defaultAdmin);
    saveUsersToDisk();
    console.log("[SECURITY] Default Master Admin seeded successfully.");
  }

  isInitialized = true;
}

// Ensure DB is initialized on module load
initDatabase();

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
      password: string;
      fullName: string;
      role?: UserRole;
    }): Promise<User> {
      await initDatabase();
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(data.password, salt);

      const newUser: StoredUser = {
        id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        username: data.username.trim().toLowerCase(),
        email: data.email.trim().toLowerCase(),
        fullName: data.fullName.trim(),
        role: data.role || "student",
        passwordHash,
        isActive: true,
        createdAt: new Date().toISOString(),
        failedLoginAttempts: 0,
      };

      usersCache.set(newUser.id, newUser);
      saveUsersToDisk();

      // Return public user without password hash
      const { passwordHash: _, ...publicUser } = newUser;
      return publicUser;
    },

    async updatePassword(userId: string, newPassword: string):Promise<boolean> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (!user) return false;

      const salt = await bcrypt.genSalt(12);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
      user.failedLoginAttempts = 0;
      user.lockedUntil = undefined;
      usersCache.set(userId, user);
      saveUsersToDisk();
      return true;
    },

    async recordLoginSuccess(userId: string): Promise<void> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (user) {
        user.lastLoginAt = new Date().toISOString();
        user.failedLoginAttempts = 0;
        user.lockedUntil = undefined;
        usersCache.set(userId, user);
        saveUsersToDisk();
      }
    },

    async recordLoginFailure(userId: string): Promise<number> {
      await initDatabase();
      const user = usersCache.get(userId);
      if (!user) return 0;

      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= 5) {
        // Lock account for 15 minutes
        user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      }
      usersCache.set(userId, user);
      saveUsersToDisk();
      return user.failedLoginAttempts;
    },

    async getAllStudents(): Promise<User[]> {
      await initDatabase();
      return Array.from(usersCache.values())
        .filter((u) => u.role === "student")
        .map(({ passwordHash: _, ...user }) => user);
    },
  },

  // EXAM ATTEMPTS & PROGRESS TRACKING
  attempts: {
    async create(attempt: Omit<ExamAttempt, "id" | "createdAt">): Promise<ExamAttempt> {
      await initDatabase();
      const newAttempt: ExamAttempt = {
        ...attempt,
        id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      attemptsCache.unshift(newAttempt);
      saveAttemptsToDisk();
      return newAttempt;
    },

    async getByUserId(userId: string): Promise<ExamAttempt[]> {
      await initDatabase();
      return attemptsCache.filter((a) => a.userId === userId);
    },

    async getById(id: string): Promise<ExamAttempt | null> {
      await initDatabase();
      return attemptsCache.find((a) => a.id === id) || null;
    },

    async getUserStats(userId: string) {
      await initDatabase();
      const userAttempts = attemptsCache.filter((a) => a.userId === userId);
      if (userAttempts.length === 0) {
        return {
          totalExamsTaken: 0,
          averageScore: 0,
          highestScore: 0,
          totalDurationSeconds: 0,
        };
      }

      const totalScore = userAttempts.reduce((acc, curr) => acc + curr.score, 0);
      const highestScore = Math.max(...userAttempts.map((a) => a.score));
      const totalDuration = userAttempts.reduce((acc, curr) => acc + (curr.durationSeconds || 0), 0);

      return {
        totalExamsTaken: userAttempts.length,
        averageScore: Math.round((totalScore / userAttempts.length) * 10) / 10,
        highestScore,
        totalDurationSeconds: totalDuration,
      };
    },

    async getLeaderboard(limit = 10) {
      await initDatabase();
      // Group by user, get their highest score
      const userBestMap = new Map<string, { user: User; bestScore: number; examTitle: string; createdAt: string }>();

      for (const attempt of attemptsCache) {
        const user = usersCache.get(attempt.userId);
        if (!user || user.role === "admin") continue;

        const existing = userBestMap.get(attempt.userId);
        if (!existing || attempt.score > existing.bestScore) {
          const { passwordHash: _, ...publicUser } = user;
          userBestMap.set(attempt.userId, {
            user: publicUser,
            bestScore: attempt.score,
            examTitle: attempt.examTitle,
            createdAt: attempt.createdAt,
          });
        }
      }

      return Array.from(userBestMap.values())
        .sort((a, b) => b.bestScore - a.bestScore)
        .slice(0, limit);
    },
  },

  // SECURITY RATE LIMITING (Anti Brute-force)
  rateLimit: {
    check(key: string, maxAttempts = 5, windowMs = 15 * 60 * 1000): { allowed: boolean; retryAfterSeconds: number } {
      const now = Date.now();
      const record = rateLimitsCache.get(key);

      if (!record) {
        return { allowed: true, retryAfterSeconds: 0 };
      }

      // Check if locked
      if (record.lockedUntil && record.lockedUntil > now) {
        const remaining = Math.ceil((record.lockedUntil - now) / 1000);
        return { allowed: false, retryAfterSeconds: remaining };
      }

      // Reset window if expired
      if (now - record.firstAttemptAt > windowMs) {
        rateLimitsCache.delete(key);
        return { allowed: true, retryAfterSeconds: 0 };
      }

      if (record.attempts >= maxAttempts) {
        record.lockedUntil = now + windowMs;
        rateLimitsCache.set(key, record);
        return { allowed: false, retryAfterSeconds: Math.ceil(windowMs / 1000) };
      }

      return { allowed: true, retryAfterSeconds: 0 };
    },

    recordFailure(key: string, maxAttempts = 5, windowMs = 15 * 60 * 1000): void {
      const now = Date.now();
      const record = rateLimitsCache.get(key) || { key, attempts: 0, firstAttemptAt: now };

      record.attempts += 1;
      if (record.attempts >= maxAttempts) {
        record.lockedUntil = now + windowMs;
      }
      rateLimitsCache.set(key, record);
    },

    reset(key: string): void {
      rateLimitsCache.delete(key);
    },
  },

  // AUDIT LOGGING
  audit: {
    async log(data: Omit<AuditLog, "id" | "createdAt">): Promise<void> {
      await initDatabase();
      const newLog: AuditLog = {
        ...data,
        id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      auditLogsCache.unshift(newLog);
      saveAuditLogsToDisk();
    },

    async getRecentLogs(limit = 50): Promise<AuditLog[]> {
      await initDatabase();
      return auditLogsCache.slice(0, limit);
    },
  },
};
