import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export interface ExamSessionRecord {
  token: string;
  examId: string;
  examTitle: string;
  userId?: string;
  candidateCode: string;
  candidateName: string;
  roomCode: string;
  status: "in_progress" | "submitted" | "expired";
  startedAt: string;
  submittedAt?: string;
  attemptId?: string;
  score?: number;
  maxScore?: number;
  sectionIndex?: number;
}

// In-memory global store to survive warm lambdas / dev hot reloads
const globalStore = (globalThis as any).__hsa_exam_sessions || new Map<string, ExamSessionRecord>();
(globalThis as any).__hsa_exam_sessions = globalStore;

const SESSIONS_DIR = path.join(process.cwd(), ".data", "sessions");

async function ensureDir() {
  try {
    await fs.mkdir(SESSIONS_DIR, { recursive: true });
  } catch {
    // ignore
  }
}

/**
 * Checks if a string has the format of an ephemeral session token
 */
export function isSessionToken(id: string): boolean {
  if (!id) return false;
  const clean = id.trim().toLowerCase();
  return clean.startsWith("ses_") || clean.startsWith("ses-");
}

/**
 * Generates an opaque, human-readable session token
 * e.g. ses_hsa_a7f92b1c4e8d
 */
export function generateSessionToken(prefix = "ses_hsa"): string {
  const randomHex = crypto.randomBytes(6).toString("hex");
  return `${prefix}_${randomHex}`;
}

/**
 * Generates a realistic Candidate Identification Code (Số Báo Danh)
 * e.g. HSA-2026-8842
 */
export function generateCandidateCode(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `HSA-2026-${randomNum}`;
}

/**
 * Create a new ephemeral exam session
 */
export async function createExamSession(params: {
  examId: string;
  examTitle: string;
  userId?: string;
  candidateName?: string;
  candidateCode?: string;
  roomCode?: string;
}): Promise<ExamSessionRecord> {
  await ensureDir();
  const token = generateSessionToken();
  const session: ExamSessionRecord = {
    token,
    examId: params.examId,
    examTitle: params.examTitle,
    userId: params.userId,
    candidateCode: params.candidateCode || generateCandidateCode(),
    candidateName: params.candidateName || (params.userId ? "Thí sinh Khảo thí" : "Thí sinh Tự do"),
    roomCode: params.roomCode || "Phòng máy CBT #04 · Trạm thi Hà Nội",
    status: "in_progress",
    startedAt: new Date().toISOString(),
  };

  globalStore.set(token, session);

  try {
    const filePath = path.join(SESSIONS_DIR, `${token}.json`);
    await fs.writeFile(filePath, JSON.stringify(session, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to persist exam session to disk:", err);
  }

  return session;
}

/**
 * Retrieve an exam session by its token
 */
export async function getExamSession(token: string): Promise<ExamSessionRecord | null> {
  const cleanToken = token.trim();
  if (globalStore.has(cleanToken)) {
    return globalStore.get(cleanToken)!;
  }

  await ensureDir();
  try {
    const filePath = path.join(SESSIONS_DIR, `${cleanToken}.json`);
    const content = await fs.readFile(filePath, "utf-8");
    const session: ExamSessionRecord = JSON.parse(content);
    globalStore.set(cleanToken, session);
    return session;
  } catch {
    return null;
  }
}

/**
 * Complete an exam session (Mark as submitted, set score and attempt ID, lock re-entry)
 */
export async function completeExamSession(
  token: string,
  data: {
    attemptId?: string;
    score?: number;
    maxScore?: number;
  }
): Promise<ExamSessionRecord | null> {
  const session = await getExamSession(token);
  if (!session) return null;

  session.status = "submitted";
  session.submittedAt = new Date().toISOString();
  session.attemptId = data.attemptId || session.attemptId;
  session.score = data.score;
  session.maxScore = data.maxScore;

  globalStore.set(token, session);

  await ensureDir();
  try {
    const filePath = path.join(SESSIONS_DIR, `${token}.json`);
    await fs.writeFile(filePath, JSON.stringify(session, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to update completed session on disk:", err);
  }

  return session;
}
