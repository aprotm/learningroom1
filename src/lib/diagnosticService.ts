/**
 * Diagnostic Service (Phase 4)
 * Analyzes exam errors, pinpoints competency gaps, and generates targeted drill sessions.
 */
import { HsaSkill } from "@/types/skills";
import { HSA_QUANT_SKILLS, getSkillById, getPrerequisiteTree, inferSkillForQuestion } from "./skillTaxonomy";
import { Question } from "@/types/exam";

export interface DiagnosticWeakSkill {
  skill: HsaSkill;
  wrongCount: number;
  accuracy: number; // 0.0 - 1.0
  commonTraps: string[];
  suggestedAction: string;
}

export interface PrerequisiteGap {
  prerequisiteSkill: HsaSkill;
  blockingSkills: string[];
}

export interface DiagnosticReport {
  totalAnalyzed: number;
  totalErrors: number;
  weakSkills: DiagnosticWeakSkill[];
  prerequisiteGaps: PrerequisiteGap[];
  recommendedDrill: {
    skillIds: string[];
    recommendedCount: number;
    focusSummary: string;
  };
}

export interface TargetedPracticeSession {
  id: string;
  title: string;
  targetSkills: string[];
  durationMinutes: number;
  questions: Question[];
}

export const diagnosticService = {
  /**
   * Phân tích các câu sai từ bài thi để chẩn đoán điểm nghẽn năng lực (Root Cause Gap)
   */
  analyzeMistakes(
    wrongQuestions: Array<{
      id: string;
      skillId?: string;
      subject?: string;
      text: string;
      userAnswerId?: string;
      correctAnswerId?: string;
    }>
  ): DiagnosticReport {
    const totalErrors = wrongQuestions.length;
    if (totalErrors === 0) {
      return {
        totalAnalyzed: 0,
        totalErrors: 0,
        weakSkills: [],
        prerequisiteGaps: [],
        recommendedDrill: {
          skillIds: [],
          recommendedCount: 0,
          focusSummary: "Tuyệt vời! Bạn không có câu sai nào trong bài thi này.",
        },
      };
    }

    // 1. Phân loại từng câu sai vào Skill tương ứng
    const skillCountMap = new Map<string, number>();

    for (const q of wrongQuestions) {
      let sId = q.skillId;
      if (!sId) {
        sId = inferSkillForQuestion({ text: q.text, subject: q.subject });
      }
      if (!sId) {
        const sub = (q.subject || "").toLowerCase();
        if (sub.includes("văn") || sub.includes("tiếng việt") || sub.includes("định tính")) {
          sId = "QUAL_READING_COMPREHENSION";
        } else if (sub.includes("lý") || sub.includes("vật lý")) {
          sId = "SCI_PHYSICS";
        } else if (sub.includes("hóa") || sub.includes("hóa học")) {
          sId = "SCI_CHEMISTRY";
        } else if (sub.includes("sinh") || sub.includes("sinh học")) {
          sId = "SCI_BIOLOGY";
        } else if (sub.includes("sử") || sub.includes("lịch sử")) {
          sId = "SCI_HISTORY";
        } else if (sub.includes("địa") || sub.includes("địa lý") || sub.includes("địa lí")) {
          sId = "SCI_GEOGRAPHY";
        } else if (sub.includes("anh") || sub.includes("english")) {
          sId = "ENG_GRAMMAR_VOCAB";
        } else {
          sId = "QUANT_FUNC_MONOTONICITY";
        }
      }

      skillCountMap.set(sId, (skillCountMap.get(sId) || 0) + 1);
    }

    // 2. Xây dựng danh sách kỹ năng yếu nhất (sắp xếp giảm dần theo số câu sai)
    const weakSkills: DiagnosticWeakSkill[] = [];
    const identifiedSkillIds: string[] = [];

    Array.from(skillCountMap.entries())
      .sort((a, b) => b[1] - a[1])
      .forEach(([skillId, count]) => {
        const skill = getSkillById(skillId) || HSA_QUANT_SKILLS[0];
        identifiedSkillIds.push(skillId);
        weakSkills.push({
          skill,
          wrongCount: count,
          accuracy: Math.max(0, Math.round((1 - count / Math.max(count, 5)) * 100) / 100),
          commonTraps: skill.commonTraps,
          suggestedAction: skill.solvingStrategy,
        });
      });

    // 3. Phân tích lỗ hổng kiến thức tiền đề (Prerequisite Gaps)
    const prerequisiteGaps: PrerequisiteGap[] = [];
    const gapTracker = new Map<string, string[]>();

    for (const weak of weakSkills) {
      const prereqs = getPrerequisiteTree(weak.skill.id);
      for (const pre of prereqs) {
        if (!gapTracker.has(pre.id)) {
          gapTracker.set(pre.id, []);
        }
        gapTracker.get(pre.id)!.push(weak.skill.name);
      }
    }

    for (const [preId, blockingNames] of gapTracker.entries()) {
      const preSkill = getSkillById(preId);
      if (preSkill) {
        prerequisiteGaps.push({
          prerequisiteSkill: preSkill,
          blockingSkills: blockingNames,
        });
      }
    }

    // 4. Lập kế hoạch luyện tập trọng tâm
    const topWeakSkillIds = weakSkills.slice(0, 3).map((w) => w.skill.id);
    const topSkillNames = weakSkills.slice(0, 3).map((w) => w.skill.name);

    return {
      totalAnalyzed: totalErrors,
      totalErrors,
      weakSkills,
      prerequisiteGaps,
      recommendedDrill: {
        skillIds: topWeakSkillIds,
        recommendedCount: Math.min(15, Math.max(5, topWeakSkillIds.length * 3)),
        focusSummary: `Tập trung khắc phục 3 chuyên đề: ${topSkillNames.join(", ")}`,
      },
    };
  },
};
