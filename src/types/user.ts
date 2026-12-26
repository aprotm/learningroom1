export type UserRole =
  | "admin"
  | "super_admin"
  | "content_editor"
  | "academic_reviewer"
  | "operations_manager"
  | "student";

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  failedLoginAttempts: number;
  lockedUntil?: string;
}

export interface UserSession {
  userId: string;
  id?: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface SectionScoreSummary {
  sectionId: string;
  sectionTitle: string;
  correctCount: number;
  totalQuestions: number;
  score: number;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  examId: string;
  examTitle: string;
  score: number; // scaled e.g. /150 or raw
  maxScore: number;
  percentage: number;
  sectionScores: SectionScoreSummary[];
  answers: Record<string, string>;
  durationSeconds: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string;
  username?: string;
  action: string;
  ipAddress?: string;
  details?: string;
  status: "SUCCESS" | "FAILED" | "SECURITY_BLOCKED";
  createdAt: string;
}
