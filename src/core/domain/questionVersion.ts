/**
 * Domain Types: Question Versioning & Immutable Attempt Snapshot
 * HSA Master Admin Control Plane
 */

export interface QuestionVersionRecord {
  id: string; // e.g. "q_version_Q1042_v2"
  questionId: string;
  version: number;
  text: string;
  type: "multiple-choice" | "fill-in-the-blank";
  options?: { id: string; text: string }[];
  correctAnswerId: string;
  explanation?: string;
  imageUrl?: string;
  subject?: string;
  skillIds?: string[];
  updatedBy: string;
  updatedAt: string;
  changeReason: string;
}

/**
 * Snapshot bất biến lưu trong Attempt của học sinh:
 * Bất kể Question gốc bị sửa thế nào ở ngân hàng câu hỏi,
 * attempt cũ vẫn giữ nguyên đúng version và nội dung tại thời điểm làm bài.
 */
export interface AttemptQuestionSnapshot {
  questionId: string;
  questionVersion: number;
  evaluatedAnswer: string;
  correctAnswerId: string;
  isCorrect: boolean;
  scoreAwarded: number;
  frozenAt: string;
}
