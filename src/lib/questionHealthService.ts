import { BankQuestion, BankSection } from "@/types/questionBank";
import { detectSubjectMismatch } from "./subjectDetector";
import { isImageEmbeddedInText } from "./latexHelper";
export { validateQuestionConstraints, validateExamAssemblyConstraints, autoRemediateQuestion } from "./examConstraintValidator";

export type HealthIssueType =
  | "EMPTY_OPTIONS"
  | "BARE_LATEX"
  | "CORRUPTED_UNICODE"
  | "UNBALANCED_LATEX"
  | "BROKEN_OPTIONS"
  | "DUPLICATE_OPTIONS"
  | "MISSING_CORRECT_ANSWER"
  | "EMPTY_CONTENT"
  | "DUPLICATE"
  | "SUBJECT_MISMATCH"
  | "MISSING_DIFFICULTY"
  | "POOR_EXPLANATION"
  | "MISSING_SKILL"
  | "MISSING_VISUAL_ASSET"
  | "DUPLICATE_IMAGE_EMBEDDING"
  | "CORRUPTED_HTML_TAGS"
  | "SPLIT_VIETNAMESE_WORDS"
  | "OPTIONS_COUNT_INVALID"
  | "INVALID_SHORT_ANSWER";

export interface HealthIssue {
  type: HealthIssueType;
  message: string;
  severity: "error" | "warning";
  suggestedSubject?: string;
  suggestedSection?: BankSection;
}

export interface QuestionHealthStatus {
  questionId: string;
  isHealthy: boolean;
  qualityScore: number;
  issues: HealthIssue[];
  duplicateOf?: string[];
}

export interface TierHealthEvaluation {
  score: number; // 0 - 100
  passed: boolean;
  issues: HealthIssue[];
}

export interface QuestionTieredHealthReport {
  questionId: string;
  technicalHealth: TierHealthEvaluation;
  contentCompleteness: TierHealthEvaluation;
  pedagogicalReview: TierHealthEvaluation;
  overallScore: number;
}

export interface BankHealthReport {
  totalQuestions: number;
  healthyCount: number;
  errorCount: number;
  duplicateCount: number;
  healthScore: number; // 0 - 100%
  averageQualityScore: number;
  issueBreakdown: Record<HealthIssueType, number>;
  flaggedQuestions: Record<string, QuestionHealthStatus>;
  tieredReportSummary?: {
    technicalHealthAvg: number;
    contentCompletenessAvg: number;
    pedagogicalReviewAvg: number;
  };
}

/**
 * Chuẩn hóa Unicode NFC an toàn và loại bỏ các ký tự điều khiển ẩn không in được
 * Không làm dính các từ tiếng Việt lại với nhau
 */
export function normalizeVietnameseText(text: string): string {
  if (!text) return "";
  let cleaned = text.normalize("NFC");

  // Loại bỏ các ký tự điều khiển vô hình (ngoại trừ xuống dòng \n, \r và tab \t)
  cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\u200B-\u200D\uFEFF]/g, "");

  // Loại bỏ rác OCR như [[], __PAGE_BREAK__
  cleaned = cleaned.replace(/\[\[\]/g, "").replace(/__PAGE_BREAK__/g, "");

  return cleaned.trim();
}

/**
 * Tạo mã vân tay nội dung để phát hiện câu trùng lặp chính xác
 */
export function getQuestionFingerprint(q: BankQuestion): string {
  const normText = (q.text || "")
    .toLowerCase()
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();

  return `${q.section}__${normText}`;
}

/**
 * Tính điểm chất lượng tổng thể của câu hỏi (0 - 100)
 */
export function calculateQualityScore(q: BankQuestion): number {
  let score = 100;
  const text = (q.text || "").trim();

  // 1. Độ đầy đủ và độ dài đề bài
  if (!text || text.length < 10) score -= 30;
  else if (text.length < 25) score -= 15;

  // 2. Ký tự lạ hoặc LaTeX hỏng
  if (text && (text.includes("\uFFFD") || /[\uD800-\uDFFF]/.test(text))) score -= 25;
  if (text) {
    const rawMatches = text.match(/(?<!\\)\$/g);
    if (rawMatches && rawMatches.length % 2 !== 0) score -= 25;
  }

  // 3. Phương án trắc nghiệm
  if (q.type === "multiple-choice") {
    if (!q.options || q.options.length < 2) {
      score -= 30;
    } else {
      if (q.options.length < 4) score -= 10; // Chuẩn HSA là 4 phương án A, B, C, D
      const uniqueTexts = new Set(q.options.map((o) => (o.text || "").trim().toLowerCase()));
      if (uniqueTexts.size < q.options.length) score -= 20; // Trùng phương án
    }
    if (!q.correctAnswerId || q.correctAnswerId.trim() === "") score -= 35;
  } else {
    if (!q.correctAnswerId || q.correctAnswerId.trim() === "") score -= 35;
  }

  // 4. Siêu dữ liệu chất lượng (Difficulty & Skill)
  if (!q.difficulty) score -= 10;
  if (q.section === "quantitative" && !q.skillId) score -= 10;

  // 5. Lời giải chi tiết
  if (!q.explanation || q.explanation.trim().length < 15) {
    score -= q.difficulty && q.difficulty >= 3 ? 20 : 10;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

export { detectBareLatex } from "./latexHelper";
import { detectBareLatex } from "./latexHelper";

/**
 * Kiểm tra các lỗi OCR, cấu trúc và tiêu chuẩn chất lượng của 1 câu hỏi
 */
export function lintQuestion(q: BankQuestion): HealthIssue[] {
  const issues: HealthIssue[] = [];
  const text = (q.text || "").trim();

  // 1. Kiểm tra rỗng đề bài / thiếu nội dung
  if (!text || text.length < 5) {
    issues.push({
      type: "EMPTY_CONTENT",
      message: "Nội dung câu hỏi bị rỗng hoặc quá ngắn (< 5 ký tự)",
      severity: "error",
    });
  }

  // 2. Kiểm tra ký tự lạ / Unicode rác thực sự
  if (text && (text.includes("\uFFFD") || /[\uD800-\uDFFF]/.test(text))) {
    issues.push({
      type: "CORRUPTED_UNICODE",
      message: "Phát hiện ký tự rác Unicode không xác định (\\uFFFD)",
      severity: "error",
    });
  }

  // 3. Kiểm tra công thức LaTeX chưa đóng dấu $ (ở đề bài, phương án hoặc lời giải)
  const checkDelimiters = (str: string, fieldName: string) => {
    if (!str) return;
    const stripped = str.replace(/\$\$/g, "");
    const rawMatches = stripped.match(/(?<!\\)\$/g);
    if (rawMatches && rawMatches.length % 2 !== 0) {
      issues.push({
        type: "UNBALANCED_LATEX",
        message: `${fieldName} chưa đóng dấu $ (lẻ dấu $), gây lỗi đảo phân cực KaTeX`,
        severity: "error",
      });
    }
  };
  checkDelimiters(text, "Đề bài");
  if (Array.isArray(q.options)) {
    q.options.forEach((opt, idx) => {
      checkDelimiters(opt.text || "", `Phương án ${String.fromCharCode(65 + idx)}`);
    });
  }
  if (q.explanation) {
    checkDelimiters(q.explanation, "Lời giải chi tiết");
  }

  // 3b. Kiểm tra thẻ HTML dị dạng có khoảng trắng (<u >, </u >)
  const malformedTagRegex = /<\s+(\/)?\s*(u|b|i|strong|em|mark)|<(\/)?(u|b|i|strong|em|mark)\s+>/i;
  if (malformedTagRegex.test(text) || (Array.isArray(q.options) && q.options.some(o => malformedTagRegex.test(o.text || "")))) {
    issues.push({
      type: "CORRUPTED_HTML_TAGS",
      message: "Phát hiện thẻ HTML có khoảng trắng lỗi (<u >, </u >), có thể gây vỡ font hoặc mất chữ",
      severity: "error",
    });
  }

  // 3c. Kiểm tra chữ tiếng Việt bị tách rời dấu/nguyên âm
  const splitVnRegex = /\b([a-zA-Z])\s+([àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ][a-zA-Z]*)\b/i;
  if (splitVnRegex.test(text)) {
    issues.push({
      type: "SPLIT_VIETNAMESE_WORDS",
      message: "Phát hiện chữ tiếng Việt bị tách rời dấu do lỗi OCR (ví dụ: 't ổ', 'v ề', 'v ới', 'di ễn')",
      severity: "warning",
    });
  }

  // 3d. Kiểm tra khai báo ảnh trùng lặp (Déjà-vu image embedding)
  if (q.imageUrl && isImageEmbeddedInText(text, q.imageUrl)) {
    issues.push({
      type: "DUPLICATE_IMAGE_EMBEDDING",
      message: "Ảnh minh họa bị khai báo 2 lần (vừa nhúng trong Markdown đề bài, vừa có imageUrl riêng)",
      severity: "warning",
    });
  }

  // Kiểm tra LaTeX trần ở đề bài, lời giải hoặc phương án
  const hasBareLatex =
    detectBareLatex(text) ||
    detectBareLatex(q.explanation || "") ||
    Boolean(q.options && q.options.some((o) => detectBareLatex(o.text || "")));

  if (hasBareLatex) {
    issues.push({
      type: "BARE_LATEX",
      message: "Phát hiện ký hiệu LaTeX trần (\\frac, \\sqrt, \\ln,...) chưa được bao quanh bởi dấu $",
      severity: "error",
    });
  }

  // 4. Kiểm tra phương án trắc nghiệm
  if (q.type === "multiple-choice" || !q.type) {
    if (!q.options || q.options.length < 2) {
      issues.push({
        type: "BROKEN_OPTIONS",
        message: "Câu trắc nghiệm có ít hơn 2 phương án lựa chọn",
        severity: "error",
      });
    } else {
      if (q.options.length !== 4) {
        issues.push({
          type: "OPTIONS_COUNT_INVALID",
          message: `Chuẩn HSA bắt buộc đúng 4 phương án A, B, C, D (hiện có ${q.options.length} phương án)`,
          severity: "error",
        });
      }
      const hasEmptyOption = q.options.some((o) => !o.text || o.text.trim().length === 0);
      if (hasEmptyOption) {
        issues.push({
          type: "EMPTY_OPTIONS",
          message: "Phương án lựa chọn bị rỗng nội dung chữ (khuyết đáp án)",
          severity: "error",
        });
      }

      // Kiểm tra phương án trùng nhau
      const seen = new Set<string>();
      for (const opt of q.options) {
        const norm = (opt.text || "").trim().toLowerCase();
        if (norm && seen.has(norm)) {
          issues.push({
            type: "DUPLICATE_OPTIONS",
            message: `Các phương án trắc nghiệm bị trùng lặp nội dung: "${opt.text}"`,
            severity: "error",
          });
          break;
        }
        seen.add(norm);
      }

      // Kiểm tra đáp án đúng có được thiết lập không
      if (!q.correctAnswerId || q.correctAnswerId.trim() === "") {
        issues.push({
          type: "MISSING_CORRECT_ANSWER",
          message: "Chưa thiết lập đáp án đúng cho câu hỏi này",
          severity: "warning",
        });
      }
    }
  }

  // 5. Kiểm tra phát hiện gán nhầm môn học (Subject Mismatch Detection)
  const mismatch = detectSubjectMismatch(q);
  if (mismatch) {
    issues.push({
      type: "SUBJECT_MISMATCH",
      message: `Nghi vấn sai môn: ${mismatch.reason}. Đề xuất: ${mismatch.suggestedSubject}`,
      severity: "warning",
      suggestedSubject: mismatch.suggestedSubject,
      suggestedSection: mismatch.suggestedSection,
    });
  }

  // 6. Kiểm tra độ khó chuẩn HSA
  if (!q.difficulty) {
    issues.push({
      type: "MISSING_DIFFICULTY",
      message: "Câu hỏi chưa được gán độ khó (1-5)",
      severity: "warning",
    });
  }

  // 7. Kiểm tra lời giải cho các câu hỏi vận dụng
  if (q.difficulty && q.difficulty >= 3 && (!q.explanation || q.explanation.trim().length < 15)) {
    issues.push({
      type: "POOR_EXPLANATION",
      message: "Câu hỏi vận dụng (cấp độ 3+) cần có lời giải chi tiết và phương pháp giải",
      severity: "warning",
    });
  }

  // 8. Kiểm tra phân loại kỹ năng cho phần Định lượng
  if (q.section === "quantitative" && !q.skillId) {
    issues.push({
      type: "MISSING_SKILL",
      message: "Câu hỏi Tư duy định lượng chưa được gán mã kỹ năng năng lực HSA",
      severity: "warning",
    });
  }

  // 9. Kiểm tra phát hiện thiếu hình ảnh minh họa (Missing Visual Assets)
  const lowerText = text.toLowerCase();
  const visualKeywords = [
    "như hình vẽ",
    "hình vẽ bên",
    "cho hình vẽ",
    "đồ thị bên",
    "hình bên là đồ thị",
    "bảng biến thiên như sau",
    "bảng xét dấu như sau",
    "sơ đồ bên",
    "biểu đồ bên",
  ];
  const mentionsVisual = visualKeywords.some((kw) => lowerText.includes(kw));
  const hasImage = Boolean(q.imageUrl) || text.includes("![") || (q.options && q.options.some((o) => o.imageUrl || (o.text && o.text.includes("!["))));

  if (mentionsVisual && !hasImage) {
    issues.push({
      type: "MISSING_VISUAL_ASSET",
      message: "Đề bài có nhắc đến hình vẽ, đồ thị hoặc bảng biến thiên nhưng chưa có hình ảnh minh họa đính kèm",
      severity: "warning",
    });
  }

  return issues;
}

/**
 * Phân loại kết quả kiểm tra chất lượng theo 3 tầng chuẩn Control Plane:
 * 1. Technical Health (Cú pháp LaTeX, Unicode, Định dạng JSON, Ảnh)
 * 2. Content Completeness (Đầy đủ đáp án, phương án, kỹ năng, độ khó, lời giải)
 * 3. Pedagogical Review (Phù hợp môn học, cân bằng phương án nhiễu, chuẩn mực sư phạm)
 */
export function lintQuestion3Tier(q: BankQuestion): QuestionTieredHealthReport {
  const allIssues = lintQuestion(q);

  const techIssueTypes: HealthIssueType[] = [
    "EMPTY_CONTENT",
    "CORRUPTED_UNICODE",
    "UNBALANCED_LATEX",
    "BARE_LATEX",
    "BROKEN_OPTIONS",
    "EMPTY_OPTIONS",
    "MISSING_VISUAL_ASSET",
  ];

  const completenessIssueTypes: HealthIssueType[] = [
    "MISSING_CORRECT_ANSWER",
    "DUPLICATE_OPTIONS",
    "MISSING_DIFFICULTY",
    "MISSING_SKILL",
    "POOR_EXPLANATION",
    "DUPLICATE",
  ];

  const pedagogicalIssueTypes: HealthIssueType[] = [
    "SUBJECT_MISMATCH",
  ];

  const techIssues = allIssues.filter((i) => techIssueTypes.includes(i.type));
  const completenessIssues = allIssues.filter((i) => completenessIssueTypes.includes(i.type));
  const pedagogicalIssues = allIssues.filter((i) => pedagogicalIssueTypes.includes(i.type));

  // Kiểm tra tính cân đối phương án nhiễu (Pedagogical check)
  if (q.type === "multiple-choice" && q.options && q.options.length >= 4) {
    const lengths = q.options.map((o) => (o.text || "").length);
    const maxLen = Math.max(...lengths);
    const minLen = Math.min(...lengths);
    if (minLen > 0 && maxLen > minLen * 5) {
      pedagogicalIssues.push({
        type: "SUBJECT_MISMATCH", // mapped to pedagogical warning
        message: "Độ dài giữa các phương án quá chênh lệch (> 5 lần), dễ gây lộ đáp án dài nhất",
        severity: "warning",
      });
    }
  }

  const calcScore = (issues: HealthIssue[]) => {
    let s = 100;
    for (const iss of issues) {
      s -= iss.severity === "error" ? 25 : 10;
    }
    return Math.max(0, Math.min(100, s));
  };

  const techScore = calcScore(techIssues);
  const compScore = calcScore(completenessIssues);
  const pedScore = calcScore(pedagogicalIssues);
  const overall = Math.round(techScore * 0.4 + compScore * 0.35 + pedScore * 0.25);

  return {
    questionId: q.id,
    technicalHealth: {
      score: techScore,
      passed: techIssues.filter((i) => i.severity === "error").length === 0,
      issues: techIssues,
    },
    contentCompleteness: {
      score: compScore,
      passed: completenessIssues.filter((i) => i.severity === "error").length === 0,
      issues: completenessIssues,
    },
    pedagogicalReview: {
      score: pedScore,
      passed: pedagogicalIssues.filter((i) => i.severity === "error").length === 0,
      issues: pedagogicalIssues,
    },
    overallScore: overall,
  };
}

export const questionHealthService = {
  /**
   * Quét toàn bộ Ngân Hàng Câu Hỏi và trả về báo cáo sức khỏe chi tiết
   */
  async getHealthReport(): Promise<BankHealthReport> {
    const { questionBank } = await import("./questionBankService");
    const { questions } = await questionBank.getAllQuestions({ limit: 10000 });
    const flaggedQuestions: Record<string, QuestionHealthStatus> = {};

    const issueBreakdown: Record<HealthIssueType, number> = {
      EMPTY_OPTIONS: 0,
      BARE_LATEX: 0,
      CORRUPTED_UNICODE: 0,
      UNBALANCED_LATEX: 0,
      BROKEN_OPTIONS: 0,
      DUPLICATE_OPTIONS: 0,
      MISSING_CORRECT_ANSWER: 0,
      EMPTY_CONTENT: 0,
      DUPLICATE: 0,
      SUBJECT_MISMATCH: 0,
      MISSING_DIFFICULTY: 0,
      POOR_EXPLANATION: 0,
      MISSING_SKILL: 0,
      MISSING_VISUAL_ASSET: 0,
      DUPLICATE_IMAGE_EMBEDDING: 0,
      CORRUPTED_HTML_TAGS: 0,
      SPLIT_VIETNAMESE_WORDS: 0,
      OPTIONS_COUNT_INVALID: 0,
      INVALID_SHORT_ANSWER: 0,
    };

    // 1. Kiểm tra câu trùng lặp
    const fingerprintMap = new Map<string, BankQuestion[]>();
    for (const q of questions) {
      const fp = getQuestionFingerprint(q);
      if (!fingerprintMap.has(fp)) {
        fingerprintMap.set(fp, []);
      }
      fingerprintMap.get(fp)!.push(q);
    }

    let duplicateCount = 0;

    fingerprintMap.forEach((group) => {
      if (group.length > 1) {
        duplicateCount += group.length - 1;
        const allIds = group.map((q) => q.id);
        group.forEach((q) => {
          const otherIds = allIds.filter((id) => id !== q.id);
          const qScore = calculateQualityScore(q);
          if (!flaggedQuestions[q.id]) {
            flaggedQuestions[q.id] = {
              questionId: q.id,
              isHealthy: false,
              qualityScore: qScore,
              issues: [],
              duplicateOf: otherIds,
            };
          } else {
            flaggedQuestions[q.id].duplicateOf = otherIds;
          }
          flaggedQuestions[q.id].issues.push({
            type: "DUPLICATE",
            message: `Trùng lặp nội dung với ${otherIds.length} câu hỏi khác [${otherIds.join(", ")}]`,
            severity: "warning",
          });
          issueBreakdown.DUPLICATE++;
        });
      }
    });

    // 2. Kiểm tra lỗi chất lượng trên từng câu
    let errorCount = 0;
    let totalScore = 0;

    for (const q of questions) {
      const issues = lintQuestion(q);
      const qScore = calculateQualityScore(q);
      totalScore += qScore;

      if (issues.length > 0) {
        if (!flaggedQuestions[q.id]) {
          flaggedQuestions[q.id] = {
            questionId: q.id,
            isHealthy: issues.every((i) => i.severity === "warning"),
            qualityScore: qScore,
            issues,
          };
        } else {
          flaggedQuestions[q.id].issues.push(...issues);
        }

        issues.forEach((iss) => {
          issueBreakdown[iss.type]++;
        });

        if (issues.some((i) => i.severity === "error")) {
          errorCount++;
        }
      }
    }

    const totalQuestions = questions.length;
    const unhealthyTotal = Object.keys(flaggedQuestions).filter(
      (id) => flaggedQuestions[id].issues.some((i) => i.severity === "error")
    ).length;
    const healthyCount = Math.max(0, totalQuestions - unhealthyTotal);
    const healthScore = totalQuestions > 0 ? Math.round((healthyCount / totalQuestions) * 100) : 100;
    const averageQualityScore = totalQuestions > 0 ? Math.round(totalScore / totalQuestions) : 100;

    return {
      totalQuestions,
      healthyCount,
      errorCount,
      duplicateCount,
      healthScore,
      averageQualityScore,
      issueBreakdown,
      flaggedQuestions,
    };
  },

  /**
   * Tự động loại bỏ các câu hỏi rỗng hoặc không hợp lệ khỏi Ngân hàng đề
   */
  async purgeEmptyQuestions(): Promise<{ purgedCount: number; remainingTotal: number }> {
    const { questionBank } = await import("./questionBankService");
    const { questions } = await questionBank.getAllQuestions({ limit: 10000 });
    let purgedCount = 0;

    for (const q of questions) {
      const text = (q.text || "").trim();
      const isTooShort = text.length < 5;
      const isBrokenMcq =
        q.type === "multiple-choice" &&
        (!q.options ||
          q.options.length < 2 ||
          q.options.some((o) => !o.text || o.text.trim().length === 0));

      if (isTooShort || isBrokenMcq) {
        await questionBank.deleteQuestion(q.id);
        purgedCount++;
      }
    }

    const { total } = await questionBank.getAllQuestions({ limit: 1 });
    return { purgedCount, remainingTotal: total };
  },

  /**
   * Tự động dọn dẹp và chuẩn hóa toàn bộ Ngân hàng câu hỏi (1-Click Clean)
   */
  async autoCleanAndFixBank(): Promise<{
    fixedAccentsCount: number;
    removedDuplicatesCount: number;
    purgedEmptyCount: number;
    remainingTotal: number;
  }> {
    const { questionBank } = await import("./questionBankService");
    const { questions } = await questionBank.getAllQuestions({ limit: 10000 });
    let fixedAccentsCount = 0;
    let removedDuplicatesCount = 0;

    // 1. Chuẩn hóa text an toàn
    for (const q of questions) {
      const cleanedText = normalizeVietnameseText(q.text);
      const cleanedExpl = q.explanation ? normalizeVietnameseText(q.explanation) : q.explanation;
      const cleanedPassage = q.sharedPassage ? normalizeVietnameseText(q.sharedPassage) : q.sharedPassage;

      let changed = false;
      if (cleanedText !== q.text || cleanedExpl !== q.explanation || cleanedPassage !== q.sharedPassage) {
        changed = true;
        fixedAccentsCount++;
      }

      let cleanedOptions = q.options;
      if (q.options && q.options.length > 0) {
        cleanedOptions = q.options.map((opt) => {
          const cOpt = normalizeVietnameseText(opt.text);
          if (cOpt !== opt.text) changed = true;
          return { ...opt, text: cOpt };
        });
      }

      if (changed) {
        await questionBank.updateQuestion(q.id, {
          text: cleanedText,
          explanation: cleanedExpl,
          sharedPassage: cleanedPassage,
          options: cleanedOptions,
        });
      }
    }

    // 2. Loại bỏ các câu hỏi rỗng/bị lỗi
    const { purgedCount } = await this.purgeEmptyQuestions();

    // 3. Phát hiện và loại bỏ các câu trùng lặp (giữ lại bản ghi đầy đủ nhất)
    const { questions: updatedQuestions } = await questionBank.getAllQuestions({ limit: 10000 });
    const fingerprintMap = new Map<string, BankQuestion[]>();

    for (const q of updatedQuestions) {
      const fp = getQuestionFingerprint(q);
      if (!fingerprintMap.has(fp)) {
        fingerprintMap.set(fp, []);
      }
      fingerprintMap.get(fp)!.push(q);
    }

    const idsToDelete: string[] = [];

    for (const [, group] of fingerprintMap.entries()) {
      if (group.length > 1) {
        group.sort((a, b) => {
          const getScore = (q: BankQuestion) => {
            let s = calculateQualityScore(q);
            const report = lintQuestion3Tier(q);
            
            // Penalize missing images and broken latex heavily
            if (report.technicalHealth.issues.some((i) => i.type === "MISSING_VISUAL_ASSET")) s -= 50;
            if (report.technicalHealth.issues.some((i) => i.type === "BARE_LATEX")) s -= 30;
            
            // Reward existing assets and explanations
            if (q.imageUrl) s += 20;
            if (q.isGroup) s += 10;
            if (q.explanation && q.explanation.length > 20) s += 15;
            
            return s;
          };
          return getScore(b) - getScore(a);
        });

        const toDelete = group.slice(1);
        for (const redundant of toDelete) {
          idsToDelete.push(redundant.id);
        }
      }
    }

    if (idsToDelete.length > 0) {
      removedDuplicatesCount += await questionBank.deleteQuestions(idsToDelete);
    }

    const { total } = await questionBank.getAllQuestions({ limit: 1 });

    return {
      fixedAccentsCount,
      removedDuplicatesCount,
      purgedEmptyCount: purgedCount,
      remainingTotal: total,
    };
  },
};
