/**
 * Scoring helper utilities (Node.js export for automated tests & backend scripts)
 */
function isAnswerCorrect(userAns, correctAns, type) {
  if (!userAns || !correctAns) return false;
  const u = userAns.trim();
  const c = correctAns.trim();
  if (u === "" || c === "") return false;

  if (u.toLowerCase() === c.toLowerCase()) return true;

  const cleanKey = (s) => s.replace(/^opt-(?:\d+-)?/i, "").toUpperCase();
  if (cleanKey(u) === cleanKey(c)) return true;

  if (type === "fill-in-the-blank" || type === "short_answer" || (!u.startsWith("opt-") && !c.startsWith("opt-"))) {
    const cleanNum = (str) => str.replace(/\s+/g, "").replace(/\.$/, "").replace(",", ".");
    const numU = parseFloat(cleanNum(u));
    const numC = parseFloat(cleanNum(c));
    if (!isNaN(numU) && !isNaN(numC) && Math.abs(numU - numC) < 1e-6) {
      return true;
    }
  }

  return false;
}

module.exports = { isAnswerCorrect };
