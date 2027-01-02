import type { BankQuestion } from "../types/questionBank";

export type BankPoolFilter = "all" | "standard" | "vip";

export interface VipBankSettings {
  allowVipInNormalExams: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export const VIP_SETTINGS_KEY = "vip_bank_settings";

export const DEFAULT_VIP_BANK_SETTINGS: VipBankSettings = {
  allowVipInNormalExams: false,
  updatedAt: "1970-01-01T00:00:00.000Z",
};

type VipCandidate = Pick<BankQuestion, "id"> & {
  isVip?: boolean;
  tier?: string;
};

/**
 * Determine whether a question belongs to the Admin-managed VIP Bank.
 * Respects explicit `isVip: false` so an admin can demote any question (including BVIPK*)
 * back to the standard question bank.
 */
export function isVipQuestion(q: VipCandidate | null | undefined): boolean {
  if (!q) return false;
  if (q.isVip === false) return false;
  if (q.isVip === true) return true;
  if (typeof q.tier === "string" && q.tier.toUpperCase() === "VIP") return true;
  return Boolean(q.id && /^BVIPK/i.test(q.id));
}

export function normalizePoolFilter(raw?: string | null): BankPoolFilter {
  if (raw === "vip" || raw === "standard" || raw === "all") {
    return raw;
  }
  return "all";
}

export function filterQuestionsByPool<T extends VipCandidate>(
  questions: T[],
  pool: BankPoolFilter = "all"
): T[] {
  if (pool === "vip") {
    return questions.filter((q) => isVipQuestion(q));
  }
  if (pool === "standard") {
    return questions.filter((q) => !isVipQuestion(q));
  }
  return questions;
}

/**
 * Filter candidate pool when assembling normal exams or targeted drills.
 * - `explicitIncludeVip === true` overrides the global setting (e.g., admin-generated VIP exam).
 * - `explicitIncludeVip === false` always excludes VIP questions.
 * - `undefined` follows `settings.allowVipInNormalExams`.
 */
export function filterExamPoolByVipPolicy<T extends VipCandidate>(
  questions: T[],
  settings: Pick<VipBankSettings, "allowVipInNormalExams">,
  explicitIncludeVip?: boolean
): T[] {
  const allowVip =
    explicitIncludeVip !== undefined
      ? explicitIncludeVip
      : Boolean(settings.allowVipInNormalExams);
  if (allowVip) {
    return questions;
  }
  return questions.filter((q) => !isVipQuestion(q));
}

export function parseVipBankSettings(raw: unknown): VipBankSettings {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_VIP_BANK_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    allowVipInNormalExams: Boolean(obj.allowVipInNormalExams),
    updatedAt:
      typeof obj.updatedAt === "string" && obj.updatedAt.trim().length > 0
        ? obj.updatedAt
        : DEFAULT_VIP_BANK_SETTINGS.updatedAt,
    updatedBy: typeof obj.updatedBy === "string" ? obj.updatedBy : undefined,
  };
}
