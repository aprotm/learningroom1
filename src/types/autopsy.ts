/**
 * HSA Exam Autopsy™ Types
 * Định nghĩa cấu trúc dữ liệu Telemetry hành vi làm bài và báo cáo giải phẫu tử huyệt tư duy.
 */

export type FailureArchetype =
  | "TRAP_DISTRACTOR"   // Dính bẫy gài sẵn của đề thi ĐHQGHN
  | "TIME_ASYMMETRY"    // Nghẽn nhịp độ thời gian (Time Sink hoặc Panic Rush)
  | "DOUBT_HESITATION"  // Dao động tâm lý (đổi từ đúng sang sai hoặc đổi >= 3 lần)
  | "FOUNDATIONAL_GAP"; // Hổng kiến thức cốt lõi theo đồ thị năng lực DAG

export interface QuestionTelemetry {
  questionId: string;
  timeSpentSeconds: number;
  answerChanges: string[];     // Thứ tự các phương án học sinh đã bấm: ["a", "b", "c"]
  initialAnswer?: string;
  finalAnswer?: string;
  switchedCorrectToWrong?: boolean;
  revisitCount: number;
  flagged?: boolean;
}

export interface AutopsyFinding {
  questionId: string;
  questionNumber: number;
  subject: string;
  text: string;
  archetype: FailureArchetype;
  severity: "critical" | "warning" | "advisory";
  title: string;
  diagnosis: string;
  evidence: {
    timeSpent: number;
    benchmarkTime: number;
    selectedAnswer: string;
    correctAnswer: string;
    trapExplanation?: string;
    answerTrail?: string[];
  };
  antidoteSkillId: string;
  antidoteAvailable: boolean;
}

export interface ExamAutopsyReport {
  examId: string;
  attemptId: string;
  totalQuestions: number;
  totalTimeSeconds: number;
  pacingSummary: {
    averageTimePerQuestion: number;
    timeSinkCount: number;      // Số câu tốn > 2x thời gian chuẩn mà vẫn làm sai
    rushCount: number;          // Số câu làm quá vội (< 15s) ở cuối phần
    timeWastedSeconds: number;  // Tổng số giây bị thiêu rụi vô ích vào các câu sai nặng
  };
  hesitationSummary: {
    switchedCorrectToWrongCount: number;
    totalSwitches: number;
  };
  findings: AutopsyFinding[];
  trapDistribution: Record<string, number>;
}

export interface MicroAntidoteQuestion {
  id: string;
  text: string;
  options: Array<{ id: string; text: string }>;
  correctAnswerId: string;
  explanation: string;
  trapWarning?: string;
  skillId: string;
}
