import { z } from "zod";

/**
 * Zod Contract for Exam Submission (Server-side scoring input)
 */
export const SubmitExamSchema = z.object({
  examId: z.string().min(1, "examId is required"),
  answers: z.record(z.string(), z.string()).default({}),
  durationSeconds: z.number().int().nonnegative().default(0),
  telemetry: z.record(z.string(), z.any()).optional(),
});

export type SubmitExamInput = z.infer<typeof SubmitExamSchema>;

/**
 * Supported Practice Modes in HSA Master platform
 */
export const PracticeModeSchema = z.enum([
  "full-group-1",
  "full-group-2",
  "full-group-3",
  "full-english",
  "full-science",
  "full-natural",
  "full-social",
  "quantitative",
  "qualitative",
  "english",
  "science",
  "science-3",
  "science-natural",
  "science-social",
  "sprint-15",
  "quick-sprint",
  "group-passage",
  "reading-30",
]);

export type PracticeMode = z.infer<typeof PracticeModeSchema>;

/**
 * Zod Contract for Start Practice Request
 */
export const StartPracticeSchema = z.object({
  mode: z.string().min(1).default("full-group-1"),
  subjects: z.array(z.string()).optional(),
});

export type StartPracticeInput = z.infer<typeof StartPracticeSchema>;

/**
 * Quarantine Reasons
 */
export const QuarantineReasonSchema = z.enum([
  "missing_figure",
  "katex_error",
  "pending_review",
  "manual_review",
]);

export type QuarantineReason = z.infer<typeof QuarantineReasonSchema>;

/**
 * Zod Contract for Quarantine Actions in Admin Studio
 */
export const QuarantineActionSchema = z.object({
  action: z.enum(["quarantine", "unquarantine"]),
  questionId: z.string().min(1, "questionId is required"),
  reason: QuarantineReasonSchema.optional(),
  imageUrl: z.string().optional(),
  text: z.string().optional(),
  explanation: z.string().optional(),
  notes: z.string().optional(),
});

export type QuarantineActionInput = z.infer<typeof QuarantineActionSchema>;

/**
 * Zod Contract for Daily Quiz Check-In / Activity Sync
 */
export const DailyQuizCheckInSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must follow YYYY-MM-DD format").optional(),
  subject: z.string().min(1).optional(),
  questionId: z.string().min(1).optional(),
  isCorrect: z.boolean().default(true),
  timeSpentSeconds: z.number().nonnegative().optional(),
  streakDays: z.number().int().nonnegative().optional(),
});

export type DailyQuizCheckInInput = z.infer<typeof DailyQuizCheckInSchema>;

/**
 * Safe parse validation helpers with typed return signatures
 */
export function validateSubmitExam(payload: unknown) {
  return SubmitExamSchema.safeParse(payload);
}

export function validateStartPractice(payload: unknown) {
  return StartPracticeSchema.safeParse(payload);
}

export function validateQuarantineAction(payload: unknown) {
  return QuarantineActionSchema.safeParse(payload);
}

export function validateDailyQuizCheckIn(payload: unknown) {
  return DailyQuizCheckInSchema.safeParse(payload);
}
