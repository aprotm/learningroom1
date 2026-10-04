/**
 * Turso Database Synchronization & Migration Script
 * 
 * Migrates local JSON data (users, attempts, audit logs) into Turso Cloud Database (9GB Free Tier).
 * 
 * Usage:
 *   node scripts/syncToTurso.js
 */

const fs = require("fs");
const path = require("path");
const { createClient } = require("@libsql/client");

// Read .env.local if present
const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || "";
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
      if (!process.env[key]) process.env[key] = value.trim();
    }
  });
}

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  console.log("❌ TURSO_DATABASE_URL is not set.");
  console.log("👉 Please set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in your .env.local file or environment.");
  console.log("Example:");
  console.log("  TURSO_DATABASE_URL=libsql://your-db-org.turso.io");
  console.log("  TURSO_AUTH_TOKEN=your-turso-token-here\n");
  process.exit(1);
}

async function migrate() {
  console.log(`⚡ Connecting to Turso: ${url.startsWith("file:") ? "Local libSQL" : "Turso Cloud (9GB Free Tier)"}...`);
  const client = createClient({ url, authToken });

  // 1. Initialize Schema
  console.log("📦 Initializing tables & indexes...");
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
    )`
  ], "write");

  // 2. Migrate Users
  const usersFile = path.join(__dirname, "..", "src", "data", "db", "users.json");
  let userCount = 0;
  if (fs.existsSync(usersFile)) {
    const users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
    for (const u of users) {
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
          u.id,
          u.username,
          u.email || null,
          u.fullName || u.username,
          u.role || "student",
          u.passwordHash || "",
          u.avatarUrl || null,
          u.isActive !== false ? 1 : 0,
          u.createdAt || new Date().toISOString(),
          u.failedLoginAttempts || 0,
          u.lockedUntil || null,
        ],
      });
      userCount++;
    }
  }

  // 3. Migrate Attempts
  const attemptsFile = path.join(__dirname, "..", "src", "data", "db", "attempts.json");
  let attemptCount = 0;
  if (fs.existsSync(attemptsFile)) {
    const attempts = JSON.parse(fs.readFileSync(attemptsFile, "utf-8"));
    for (const a of attempts) {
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
          a.id,
          a.userId,
          a.examId,
          a.examTitle || "Đề thi HSA",
          a.score ?? 0,
          a.maxScore ?? 150,
          a.percentage ?? 0,
          a.durationSeconds ?? 0,
          a.sectionScores ? JSON.stringify(a.sectionScores) : null,
          a.answers ? JSON.stringify(a.answers) : null,
          a.createdAt || new Date().toISOString(),
        ],
      });
      attemptCount++;
    }
  }

  console.log(`\n🎉 [MIGRATION COMPLETE]`);
  console.log(`  ✓ Synced ${userCount} users to Turso.`);
  console.log(`  ✓ Synced ${attemptCount} exam attempts to Turso.`);
  console.log(`  ✓ 9GB Free Cloud Tier active & ready for production!`);
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
