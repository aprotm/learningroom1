/**
 * Scoring helper utilities (Pure functions, usable on both Client and Server)
 */

export interface QuestionValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates multiple-choice options:
 * 1. Checks that option IDs are unique.
 * 2. Checks that correctAnswerId belongs to the option IDs.
 */
export function validateQuestionOptions(q: {
  id?: string;
  type?: string;
  options?: Array<{ id: string; text?: string }>;
  correctAnswerId?: string;
}): QuestionValidationResult {
  const errors: string[] = [];
  const type = q.type || "multiple-choice";

  if (type === "multiple-choice" || type === "mcq") {
    if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
      errors.push(`Question ${q.id || "unknown"}: Multiple-choice question must have at least 2 options.`);
    } else {
      const seenIds = new Set<string>();
      for (const opt of q.options) {
        if (!opt.id) {
          errors.push(`Question ${q.id || "unknown"}: Option is missing 'id'.`);
        } else if (seenIds.has(opt.id)) {
          errors.push(`Question ${q.id || "unknown"}: Duplicate option ID detected: '${opt.id}'.`);
        } else {
          seenIds.add(opt.id);
        }
      }

      if (!q.correctAnswerId || q.correctAnswerId.trim() === "") {
        errors.push(`Question ${q.id || "unknown"}: Missing 'correctAnswerId'.`);
      } else {
        const hasMatchingOption = q.options.some((opt) => opt.id === q.correctAnswerId);
        if (!hasMatchingOption) {
          errors.push(
            `Question ${q.id || "unknown"}: correctAnswerId '${q.correctAnswerId}' does not belong to any option ID in [${Array.from(seenIds).join(", ")}].`
          );
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function isAnswerCorrect(
  userAns: string | undefined,
  correctAns: string | undefined,
  type?: string
): boolean {
  if (!userAns || !correctAns) return false;
  const u = userAns.trim();
  const c = correctAns.trim();
  if (u === "" || c === "") return false;

  // Direct match
  if (u.toLowerCase() === c.toLowerCase()) return true;

  // Normalize option key (e.g. "opt-A" vs "A", "opt-1-a" vs "opt-A")
  const cleanKey = (s: string) => s.replace(/^opt-(?:\d+-)?/i, "").toUpperCase();
  if (cleanKey(u) === cleanKey(c)) return true;

  // Fill in the blank: Numeric normalization (12.5 vs 12,5 or 120.0 vs 120, handling mobile spacing and trailing dots)
  if (type === "fill-in-the-blank" || type === "short_answer" || (!u.startsWith("opt-") && !c.startsWith("opt-"))) {
    const cleanNum = (str: string) => str.replace(/\s+/g, "").replace(/\.$/, "").replace(",", ".");
    const numU = parseFloat(cleanNum(u));
    const numC = parseFloat(cleanNum(c));
    if (!isNaN(numU) && !isNaN(numC) && Math.abs(numU - numC) < 1e-6) {
      return true;
    }
  }

  return false;
}
