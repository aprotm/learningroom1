import { HsaSkill } from "@/types/skills";
import { BankQuestion } from "@/types/questionBank";
import { getSkillById } from "./skillTaxonomy";
import { questionBank } from "./questionBankService";

/**
 * Server-only service for generating targeted practice drills
 */
export async function generateTargetedPractice(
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

  let matched = allQuestions.filter(
    (q) => (q.skillId && targetSet.has(q.skillId)) || targetSkillIds.length === 0
  );

  if (matched.length < count) {
    const remaining = allQuestions.filter((q) => !matched.some((m) => m.id === q.id));
    matched = [...matched, ...remaining.slice(0, count - matched.length)];
  }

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
}
