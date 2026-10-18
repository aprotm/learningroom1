/**
 * Scoring helper utilities (Pure functions, usable on both Client and Server)
 */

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
