/**
 * HSA Competency-Based Skill Taxonomy Types (Phase 3)
 * Core foundation for diagnostic assessment and targeted practice
 */

export type SkillDomain = "quantitative" | "qualitative" | "science" | "english";

export interface HsaSkill {
  id: string;
  code: string;
  domain: SkillDomain;
  topic: string;
  subtopic?: string;
  name: string;
  description: string;
  level: 1 | 2 | 3 | 4 | 5; // 1: Nhận biết, 2: Thông hiểu, 3: Vận dụng thấp, 4: Vận dụng cao, 5: Phân hóa cực đại
  prerequisites: string[]; // Skill IDs that should be mastered first
  relatedSkills?: string[];
  commonTraps: string[]; // Danh sách các bẫy thường gặp
  solvingStrategy: string; // Chiến thuật tư duy / phương pháp giải tối ưu
  estimatedTimeSec: number; // Thời gian tiêu chuẩn để giải (giây)
  icon?: string;
}

export interface StudentSkillMastery {
  skillId: string;
  skillName: string;
  domain: SkillDomain;
  attemptsCount: number;
  correctCount: number;
  accuracyRate: number; // 0.0 - 1.0
  averageTimeSec: number;
  masteryScore: number; // 0 - 100
  status: "untested" | "struggling" | "developing" | "mastered";
  lastAttemptedAt?: string;
  weakTraps: string[]; // Các bẫy học sinh liên tục mắc phải
}
