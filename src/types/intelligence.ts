/**
 * Learning Intelligence & Student Telemetry Types (Phase 6)
 */
import { SkillDomain } from "./skills";

export interface QuestionTelemetry {
  questionId: string;
  skillId?: string;
  timeSpentSec: number;
  expectedTimeSec: number;
  isCorrect: boolean;
  selectedOptionId?: string;
  isGuessing: boolean; // time < 15s
  isBoggedDown: boolean; // time > expected * 2
}

export interface SkillMasteryStatus {
  skillId: string;
  skillName: string;
  topic: string;
  domain: SkillDomain;
  attemptsCount: number;
  correctCount: number;
  accuracy: number; // 0.0 - 1.0
  averageTimeSec: number;
  masteryLevel: "untested" | "struggling" | "developing" | "mastered";
  identifiedTraps: string[];
}

export interface StudentLearningIntelligence {
  userId: string;
  totalAttempts: number;
  totalQuestionsAnswered: number;
  overallAccuracy: number;
  predictedHsaScore: {
    min: number;
    max: number;
    mostLikely: number;
  };
  readinessIndex: number; // 0 - 100%
  pacingSummary: {
    averageTimePerQuestionSec: number;
    rushCount: number; // < 15s
    slowCount: number; // > 180s
    pacingHealth: "optimal" | "too_fast" | "too_slow" | "erratic";
  };
  skillBreakdown: SkillMasteryStatus[];
  priorityRecommendations: string[];
}
