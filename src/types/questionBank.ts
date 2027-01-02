import { Context, Option, ExamCategory, DiagramPayload } from "./exam";
import { HsiSolution, HsiVerificationStatus } from "./hsiSolution";

export type BankSection = "quantitative" | "qualitative" | "science" | "english";
export type QuestionType = "multiple-choice" | "fill-in-the-blank";
export type QuestionDifficulty = 1 | 2 | 3 | 4 | 5; // 1: Nhận biết, 2: Thông hiểu, 3: Vận dụng thấp, 4: Vận dụng cao, 5: Phân hóa cực đại
export type HsaRelevance = "exact" | "high" | "moderate" | "low";
export type DistractorQuality = "optimal" | "acceptable" | "needs_review";
export type ValidationStatus = "draft" | "validated" | "flagged" | "rejected" | "unverified" | "needs_review";
export type ReviewStatus = "pending" | "approved" | "needs_revision";

export interface BankQuestion {
  id: string;
  section: BankSection;
  sectionId?: string;
  subject?: string;
  topic?: string;
  type: QuestionType;
  text: string;
  options?: Option[];
  correctAnswerId: string;
  explanation?: string;
  imageUrl?: string;
  keyImageUrl?: string;
  diagram?: DiagramPayload;
  context?: Context;

  contextId?: string;

  // Question Group Properties (Chùm câu hỏi)
  groupId?: string;
  groupInstruction?: string;
  groupRange?: string;
  groupOrder?: number;
  groupTotal?: number;
  isGroup?: boolean;
  sharedPassage?: string;

  // Question Quality & Taxonomy (Phase 2)
  difficulty?: QuestionDifficulty;
  skillId?: string;
  secondarySkills?: string[];
  hsaRelevance?: HsaRelevance;
  distractorQuality?: DistractorQuality;
  solvingTimeSec?: number;
  validationStatus?: ValidationStatus;
  reviewStatus?: ReviewStatus;
  hsi_solution?: HsiSolution | null;
  hsiSolution?: HsiSolution | null;
  verificationStatus?: HsiVerificationStatus | string;
  version?: number;
  qualityScore?: number; // 0 - 100
  errorPatterns?: string[];
  updatedAt?: string;

  // Psychometrics & Item Analysis (Admin Only)
  psychometrics?: QuestionPsychometrics;

  // VIP Question Bank Metadata (Admin Managed)
  isVip?: boolean;
  tier?: "VIP" | "STANDARD" | string;
  vipBadge?: string;
  vipEffect?: string;
  needsOcrReview?: boolean;

  source?: string;
  createdAt: string;
}

export interface QuestionPsychometrics {
  questionId: string;
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  difficultyIndex: number; // P-value = correctCount / totalAttempts (0.0 to 1.0)
  discriminationIndex?: number;
  avgTimeSeconds?: number;
  lastCalculatedAt: string;
}

export type ReportIssueType =
  | "WRONG_QUESTION"
  | "WRONG_ANSWER"
  | "LATEX_OR_IMAGE_ERROR"
  | "AMBIGUOUS"
  | "OTHER";

export type ReportStatus = "PENDING" | "IN_REVIEW" | "RESOLVED" | "REJECTED";

export interface QuestionReport {
  id: string;
  questionId: string;
  examId: string;
  examTitle?: string;
  studentId: string;
  studentName?: string;
  issueType: ReportIssueType;
  description: string;
  questionSnippet?: string;
  status: ReportStatus;
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface ExamSectionConfig {
  id: string;
  title: string;
  sectionType: BankSection;
  count: number;
  durationMinutes?: number;
  minGroups?: number; // Tối thiểu số chùm câu hỏi cho phần này (mặc định ít nhất 2-3)
  maxGroups?: number; // Tối đa số chùm câu hỏi cho phần này (mặc định 2-3)
  subjects?: string[]; // Danh sách môn cụ thể (ví dụ môn Khoa học: Vật lí, Hóa học, Sinh học...)
  exactMcqCount?: number; // Số câu trắc nghiệm chính xác (ví dụ 35 câu cho phần Định lượng)
  exactFibCount?: number; // Số câu điền đáp án chính xác (ví dụ 15 câu cho phần Định lượng)
}

export interface ExamGenerationConfig {
  id?: string;
  title: string;
  category: ExamCategory;
  durationMinutes: number;
  sections: ExamSectionConfig[];
  maxGroupsPerSection?: number;
  includeVip?: boolean;
}

export interface HealthIssue {
  type: string;
  message: string;
  severity: "error" | "warning";
  suggestedSubject?: string;
  suggestedSection?: BankSection;
}

export interface QuestionHealthStatus {
  questionId: string;
  isHealthy: boolean;
  issues: HealthIssue[];
  duplicateOf?: string[];
}

export interface BankHealthReport {
  totalQuestions: number;
  healthyCount: number;
  errorCount: number;
  duplicateCount: number;
  healthScore: number;
  issueBreakdown: Record<string, number>;
  flaggedQuestions: Record<string, QuestionHealthStatus>;
}

export interface BankStats {
  total: number;
  vipCount: number;
  standardCount: number;
  quantitative: number;
  qualitative: number;
  science: number;
  english: number;
  groupCount: number;
  singleCount: number;
  bySubject: Record<string, number>;
  bySource: Record<string, number>;
  byTopic?: Record<string, number>;
}
