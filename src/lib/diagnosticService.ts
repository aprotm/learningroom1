/**
 * Diagnostic Service (Phase 4)
 * Analyzes exam errors, pinpoints competency gaps, and generates targeted drill sessions.
 */
import { HsaSkill } from "@/types/skills";
import { BankQuestion } from "@/types/questionBank";
import { HSA_QUANT_SKILLS, getSkillById, getPrerequisiteTree, inferSkillForQuestion } from "./skillTaxonomy";
import { questionBank } from "./questionBankService";
import { sanitizeExamForClient } from "./examService";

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
  questions: ReturnType<typeof sanitizeExamForClient>["sections"][0]["questions"];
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
        sId = "QUANT_FUNC_MONOTONICITY"; // fallback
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

  /**
   * Tạo đề luyện tập trọng tâm tức thì (Targeted Practice Drill) dựa trên chẩn đoán
   */
  async generateTargetedPractice(
    targetSkillIds: string[],
    count: number = 10
  ): Promise<{
    id: string;
    title: string;
    targetSkills: HsaSkill[];
    questions: BankQuestion[];
  }> {
    const { questions: allQuestions } = await questionBank.getAllQuestions({
      section: "quantitative",
      limit: 1000,
    });

    const targetSet = new Set(targetSkillIds);

    // Lọc các câu hỏi khớp với kỹ năng đích
    let matched = allQuestions.filter(
      (q) => (q.skillId && targetSet.has(q.skillId)) || targetSkillIds.length === 0
    );

    // Nếu không đủ câu khớp chính xác, bổ sung các câu định lượng chất lượng cao
    if (matched.length < count) {
      const remaining = allQuestions.filter((q) => !matched.some((m) => m.id === q.id));
      matched = [...matched, ...remaining.slice(0, count - matched.length)];
    }

    // Lấy đúng số lượng mong muốn
    const selectedQuestions = matched.slice(0, count);

    const skillsMetadata = targetSkillIds
      .map((id) => getSkillById(id))
      .filter((s): s is HsaSkill => Boolean(s));

    return {
      id: `drill-${Date.now()}`,
      title: `Luyện tập trọng tâm: ${skillsMetadata.map((s) => s.name).slice(0, 2).join(" & ") || "Tư duy định lượng"}`,
      targetSkills: skillsMetadata,
      questions: selectedQuestions,
    };
  },
};
