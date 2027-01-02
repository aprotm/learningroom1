import { HsaSkill } from "@/types/skills";
import { BankQuestion, BankSection } from "@/types/questionBank";
import { getSkillById } from "./skillTaxonomy";
import { questionBank } from "./questionBankService";
import { pickStratifiedQuestions } from "./examAssembler";
import { filterExamPoolByVipPolicy } from "./vipBankPolicy";
import { getVipBankSettings } from "./vipSettingsService";

export interface TargetedPracticeOptions {
  section?: BankSection;
  seenQuestionIds?: string[];
}

/**
 * Server-only service for generating targeted practice drills
 */
export async function generateTargetedPractice(
  targetSkillIds: string[],
  count: number = 10,
  options: TargetedPracticeOptions = {}
): Promise<{
  id: string;
  title: string;
  targetSkills: HsaSkill[];
  questions: BankQuestion[];
}> {
  const section = options.section ?? "quantitative";
  const [{ questions: rawQuestions }, vipSettings] = await Promise.all([
    questionBank.getAllQuestions({
      section,
      limit: 5000,
    }),
    getVipBankSettings(),
  ]);
  const allQuestions = filterExamPoolByVipPolicy(rawQuestions, vipSettings);

  const targetSet = new Set(targetSkillIds);
  const usedIds = new Set<string>();
  const seenIds = new Set<string>(options.seenQuestionIds ?? []);

  const matchedCandidates = allQuestions.filter(
    (q) => (q.skillId && targetSet.has(q.skillId)) || targetSkillIds.length === 0
  );

  const selectedQuestions = pickStratifiedQuestions(matchedCandidates, count, {
    usedIds,
    seenIds,
    maxPerTopic: Math.max(2, Math.ceil(count / 3)),
  });

  if (selectedQuestions.length < count) {
    const backfill = pickStratifiedQuestions(allQuestions, count - selectedQuestions.length, {
      usedIds,
      seenIds,
      maxPerTopic: Math.max(2, Math.ceil(count / 3)),
    });
    selectedQuestions.push(...backfill);
  }

  const skillsMetadata = targetSkillIds
    .map((id) => getSkillById(id))
    .filter((s): s is HsaSkill => Boolean(s));

  const defaultTitle =
    section === "qualitative"
      ? "Tư duy định tính"
      : section === "english"
      ? "Tiếng Anh"
      : section === "science"
      ? "Khoa học"
      : "Tư duy định lượng";

  return {
    id: `drill-${Date.now()}`,
    title: `Luyện tập trọng tâm: ${skillsMetadata.map((s) => s.name).slice(0, 2).join(" & ") || defaultTitle}`,
    targetSkills: skillsMetadata,
    questions: selectedQuestions,
  };
}
