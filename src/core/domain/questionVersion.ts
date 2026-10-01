/**
 * Domain Types: Question Versioning, Stimulus Cluster, Option Image, & Immutable Attempt Snapshot
 * HSA Master Admin Control Plane & Core Domain
 * Spec v2.0 Compliant (MUST-3, MUST-4, MUST-8)
 */

export interface OptionImage {
  url: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface QuestionOption {
  id: string; // e.g. "A", "B", "C", "D" hoặc "opt-1-a"
  text: string;
  image?: OptionImage;
}

/**
 * MUST-3: Thực thể Chùm Câu Hỏi (Stimulus Cluster)
 * Cho câu 48-50 chung dữ kiện (ngữ liệu văn học, bài toán thực tế, đồ thị/thí nghiệm KHTN/KHXH)
 */
export interface StimulusCluster {
  id: string; // e.g. "cluster_hsa_quant_48_50"
  title?: string;
  stimulus: string; // Văn bản ngữ liệu, bảng số liệu Markdown, LaTeX
  imageUrl?: string;
  questionIds: string[]; // Danh sách ID các câu hỏi thành phần thuộc chùm
  subject: "quantitative" | "qualitative" | "science_natural" | "science_social" | "english";
  metadata?: Record<string, unknown>;
}

/**
 * MUST-4: Luật Chấm Câu Điền Đáp Số (Fill-In Numeric Rule)
 * Chuẩn hóa phân số ("43/8"), số thập phân ("1,68" / "1.68"), dung sai, đơn vị
 */
export interface FillInRule {
  canonicalAnswer: string; // e.g. "43/8" hoặc "1.68" hoặc "45"
  acceptedEquivalents?: string[]; // e.g. ["5.375", "43/8"]
  tolerance?: number; // e.g. 0.01 hoặc 1e-4
  unit?: string; // e.g. "m/s", "cm", "%"
  allowFractionDecimalEquivalence?: boolean; // Mặc định true
}

export interface QuestionVersionRecord {
  id: string; // e.g. "q_version_Q1042_v2"
  questionId: string;
  version: number;
  text: string;
  type: "multiple-choice" | "fill-in-the-blank";
  options?: QuestionOption[];
  correctAnswerId: string;
  fillInRule?: FillInRule;
  explanation?: string;
  imageUrl?: string;
  stimulusId?: string; // ID của StimulusCluster nếu câu hỏi nằm trong chùm (MUST-3)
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
  fillInRule?: FillInRule;
  stimulusId?: string;
  isCorrect: boolean;
  scoreAwarded: number;
  frozenAt: string;
}

/**
 * MUST-8: Bản ghi Phúc khảo / Chấm lại Cộng thêm (Additive Score Revision)
 * Tuyệt đối không ghi đè snapshot cũ mà lưu dưới dạng revision log
 */
export interface ScoreRevision {
  id: string; // e.g. "rev_attempt_xxx_v2"
  attemptId: string;
  examId: string;
  previousScore: number;
  revisedScore: number;
  delta: number;
  regradedAt: string;
  actorId: string;
  reason: string;
  questionId: string;
  questionVersion: number;
  details?: Record<string, unknown>;
}
