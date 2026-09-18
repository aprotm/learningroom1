/**
 * Learning Intelligence Service (Phase 6)
 * Real-time student telemetry analysis, HSA score prediction, and exam readiness estimation.
 */
import { QuestionTelemetry, StudentLearningIntelligence, SkillMasteryStatus } from "@/types/intelligence";
import { HSA_QUANT_SKILLS, getSkillById } from "./skillTaxonomy";

export const learningIntelligence = {
  /**
   * Tính toán báo cáo trí tuệ học tập toàn diện cho học sinh
   */
  computeIntelligence(
    userId: string,
    telemetries: QuestionTelemetry[]
  ): StudentLearningIntelligence {
    const totalQuestions = telemetries.length;
    if (totalQuestions === 0) {
      return {
        userId,
        totalAttempts: 0,
        totalQuestionsAnswered: 0,
        overallAccuracy: 0,
        predictedHsaScore: { min: 45, max: 65, mostLikely: 55 },
        readinessIndex: 0,
        pacingSummary: {
          averageTimePerQuestionSec: 0,
          rushCount: 0,
          slowCount: 0,
          pacingHealth: "optimal",
        },
        skillBreakdown: [],
        priorityRecommendations: [
          "Bắt đầu luyện tập đề thi thử đầu tiên để hệ thống kích hoạt chẩn đoán năng lực!",
        ],
      };
    }

    // 1. Phân tích độ chính xác tổng thể & thời gian
    const correctCount = telemetries.filter((t) => t.isCorrect).length;
    const overallAccuracy = Math.round((correctCount / totalQuestions) * 100);

    const totalTime = telemetries.reduce((acc, t) => acc + t.timeSpentSec, 0);
    const avgTime = Math.round(totalTime / totalQuestions);

    const rushCount = telemetries.filter((t) => t.isGuessing).length;
    const slowCount = telemetries.filter((t) => t.isBoggedDown).length;

    let pacingHealth: "optimal" | "too_fast" | "too_slow" | "erratic" = "optimal";
    if (rushCount > totalQuestions * 0.3) pacingHealth = "too_fast";
    else if (slowCount > totalQuestions * 0.3) pacingHealth = "too_slow";
    else if (rushCount > totalQuestions * 0.2 && slowCount > totalQuestions * 0.2) pacingHealth = "erratic";

    // 2. Phân tích năng lực theo từng Skill
    const skillStatsMap = new Map<
      string,
      { total: number; correct: number; totalTime: number; traps: Set<string> }
    >();

    for (const t of telemetries) {
      const sId = t.skillId || "QUANT_FUNC_MONOTONICITY";
      if (!skillStatsMap.has(sId)) {
        skillStatsMap.set(sId, { total: 0, correct: 0, totalTime: 0, traps: new Set() });
      }
      const stat = skillStatsMap.get(sId)!;
      stat.total++;
      if (t.isCorrect) stat.correct++;
      stat.totalTime += t.timeSpentSec;
    }

    const skillBreakdown: SkillMasteryStatus[] = [];
    const strugglingSkills: string[] = [];

    for (const [skillId, stat] of skillStatsMap.entries()) {
      const skill = getSkillById(skillId) || HSA_QUANT_SKILLS[0];
      const acc = stat.total > 0 ? stat.correct / stat.total : 0;

      let masteryLevel: "untested" | "struggling" | "developing" | "mastered" = "developing";
      if (acc < 0.55 || stat.total - stat.correct >= 3) {
        masteryLevel = "struggling";
        strugglingSkills.push(skill.name);
      } else if (acc >= 0.8 && stat.total >= 3) {
        masteryLevel = "mastered";
      }

      skillBreakdown.push({
        skillId,
        skillName: skill.name,
        topic: skill.topic,
        domain: skill.domain,
        attemptsCount: stat.total,
        correctCount: stat.correct,
        accuracy: Math.round(acc * 100) / 100,
        averageTimeSec: Math.round(stat.totalTime / stat.total),
        masteryLevel,
        identifiedTraps: skill.commonTraps.slice(0, 2),
      });
    }

    // 3. Dự đoán điểm thi HSA (Thang 150)
    // Baseline: accuracy * 150, có chiết khấu nếu làm bài quá ẩu (rush)
    let rawScoreEstimate = (overallAccuracy / 100) * 150;
    if (pacingHealth === "too_fast") rawScoreEstimate *= 0.92; // Phạt do đoán mò
    const mostLikely = Math.max(30, Math.min(150, Math.round(rawScoreEstimate)));
    const minScore = Math.max(20, mostLikely - 8);
    const maxScore = Math.min(150, mostLikely + 8);

    // 4. Chỉ số sẵn sàng (Readiness Index: 0 - 100%)
    const testedSkillsRatio = Math.min(1, skillBreakdown.length / Math.max(1, HSA_QUANT_SKILLS.length));
    const accuracyFactor = overallAccuracy / 100;
    const pacingFactor = pacingHealth === "optimal" ? 1.0 : 0.85;

    const readinessIndex = Math.round((accuracyFactor * 0.5 + testedSkillsRatio * 0.3 + pacingFactor * 0.2) * 100);

    // 5. Đề xuất ưu tiên hàng đầu
    const priorityRecommendations: string[] = [];
    if (strugglingSkills.length > 0) {
      priorityRecommendations.push(
        `Khắc phục ngay điểm nghẽn tại các chuyên đề: ${strugglingSkills.slice(0, 2).join(", ")}.`
      );
    }
    if (pacingHealth === "too_fast") {
      priorityRecommendations.push(
        "Bạn đang làm quá vội ở nhiều câu (< 15s). Hãy dành ít nhất 45s để đọc kỹ đề và loại trừ bẫy!"
      );
    } else if (pacingHealth === "too_slow") {
      priorityRecommendations.push(
        "Tốc độ giải trung bình đang bị chậm. Rèn luyện kỹ năng bấm máy Casio để tiết kiệm 30-40% thời gian."
      );
    } else {
      priorityRecommendations.push(
        "Tốc độ phân bổ thời gian của bạn rất tối ưu. Tiếp tục duy trì phong độ!"
      );
    }

    return {
      userId,
      totalAttempts: Math.max(1, Math.round(totalQuestions / 15)),
      totalQuestionsAnswered: totalQuestions,
      overallAccuracy,
      predictedHsaScore: {
        min: minScore,
        max: maxScore,
        mostLikely,
      },
      readinessIndex,
      pacingSummary: {
        averageTimePerQuestionSec: avgTime,
        rushCount,
        slowCount,
        pacingHealth,
      },
      skillBreakdown,
      priorityRecommendations,
    };
  },
};
