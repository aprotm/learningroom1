/**
 * HSA Exam Constraint & Guardrail Validator Engine
 * 
 * Implements strict, machine-checkable quality and structural constraints
 * for Question Extraction, Authoring, and Exam Assembly (Trích đề, Soạn đề & Ghép đề).
 * 
 * References:
 * - Quy chuẩn Cấu trúc Đề thi ĐGNL ĐHQGHN (HSA)
 * - Quy chuẩn Lời giải Đề thi HSA (Chuẩn Sư phạm Thực chiến)
 */

import { Question, Option, Exam, Section } from "@/types/exam";
import { BankQuestion } from "@/types/questionBank";
import { isImageEmbeddedInText, healUnclosedDelimiters, detectBareLatex } from "./latexHelper";

export interface ConstraintViolation {
  code: string;
  field: "text" | "options" | "correctAnswerId" | "explanation" | "imageUrl" | "structure" | "meta";
  message: string;
  severity: "blocking" | "warning";
  autoFixable: boolean;
}

export interface QuestionConstraintResult {
  valid: boolean;
  questionId: string;
  violations: ConstraintViolation[];
  blockingErrors: string[];
  warnings: string[];
  canBeAssembled: boolean;
}

export interface ExamAssemblyConstraintResult {
  valid: boolean;
  examId: string;
  totalQuestions: number;
  expectedQuestions: number;
  violations: ConstraintViolation[];
  blockingErrors: string[];
  warnings: string[];
  sectionBreakdown: {
    sectionId: string;
    sectionTitle: string;
    questionCount: number;
    mcqCount: number;
    shortAnswerCount: number;
    clusterCount: number;
    durationMinutes: number;
    isCompliant: boolean;
  }[];
}

// ---------------------------------------------------------------------------
// 1. QUESTION EXTRACTION & AUTHORING CONSTRAINTS (Trích đề & Soạn đề)
// ---------------------------------------------------------------------------

/**
 * Validates an individual question against all HSA authoring & extraction constraints.
 */
export function validateQuestionConstraints(
  q: Question | BankQuestion
): QuestionConstraintResult {
  const violations: ConstraintViolation[] = [];
  const id = q.id || "unassigned";

  // Check quarantine status
  if ((q as Question).is_quarantined) {
    violations.push({
      code: "QUARANTINED_QUESTION",
      field: "meta",
      message: `Câu hỏi đang ở trạng thái cách ly (${(q as Question).quarantine_reason || "Cần rà soát"}), không được phép đưa vào đề thi`,
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 1. Stem Text Validation
  const text = (q.text || "").trim();
  if (!text || text.length < 5) {
    violations.push({
      code: "EMPTY_STEM",
      field: "text",
      message: "Đề bài bị rỗng hoặc quá ngắn (< 5 ký tự)",
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 1b. Visual Integrity Guard (cô lập câu nhắc tới biểu đồ/hình vẽ nhưng thiếu ảnh)
  const hasVisualAsset =
    Boolean(q.imageUrl && String(q.imageUrl).trim()) ||
    /!\[.*?\]\([^)]+\)|<img\s|<svg\b/i.test(text) ||
    (Array.isArray((q as Question).figures) && ((q as Question).figures?.length || 0) > 0);
  if (
    !hasVisualAsset &&
    /(?:biểu đồ sau|biểu đồ dưới đây|hình vẽ sau|hình vẽ dưới đây|hình bên|hình sau|đồ thị sau|đồ thị dưới đây)/i.test(text)
  ) {
    violations.push({
      code: "MISSING_REFERENCED_VISUAL",
      field: "imageUrl",
      message: "Đề bài dẫn chiếu hình vẽ/biểu đồ nhưng thiếu tệp ảnh minh họa (cần cô lập)",
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 1c. Passage Integrity Guard (cô lập câu đọc hiểu thiếu ngữ liệu/contextId hoặc thuộc 14 chùm mất gốc)
  const SOURCE_MISSING_PASSAGE_CLUSTER_RE =
    /^(?:bq-)?dinh-tinh-(?:0?3-q(?:2[6-9]|30)|12-q2[1-5]|23-q(?:3[6-9]|40)|40-q(?:1[6-9]|20|3[6-9]|40)|51-q(?:3[6-9]|40)|54-q(?:2[6-9]|30)|55-q2[1-5]|57-q(?:3[6-9]|40)|58-q3[1-5]|60-q2[1-5]|66-q(?:3[6-9]|40)|69-q(?:1[6-9]|20)|70-q(?:3[6-9]|40))$/i;
  if (SOURCE_MISSING_PASSAGE_CLUSTER_RE.test(id)) {
    violations.push({
      code: "QUARANTINED_MISSING_SOURCE_PASSAGE",
      field: "structure",
      message: `Câu hỏi ${id} thuộc danh sách 14 chùm đọc hiểu thiếu ngữ liệu gốc, đã cô lập khỏi hệ thống ghép đề`,
      severity: "blocking",
      autoFixable: false,
    });
  }

  const hasPassageRef =
    Boolean((q as Question).contextId && String((q as Question).contextId).trim()) ||
    Boolean((q as BankQuestion).sharedPassage && String((q as BankQuestion).sharedPassage).trim().length > 40);
  if (
    !hasPassageRef &&
    text.length < 260 &&
    /(?:theo đoạn trích|trong đoạn trích|đoạn trích trên|văn bản trên|bài đọc trên)/i.test(text)
  ) {
    violations.push({
      code: "MISSING_REFERENCED_PASSAGE",
      field: "structure",
      message: "Câu hỏi đọc hiểu dẫn chiếu đoạn trích/văn bản nhưng thiếu ngữ liệu đính kèm (cần cô lập)",
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 2. LaTeX Delimiter Parity (Odd dollar count check)
  const checkDollarParity = (content: string, fieldName: "text" | "options" | "explanation", label: string) => {
    if (!content) return;
    const stripped = content.replace(/\$\$/g, "");
    const rawMatches = stripped.match(/(?<!\\)\$/g);
    if (rawMatches && rawMatches.length % 2 !== 0) {
      violations.push({
        code: "UNBALANCED_LATEX_DELIMITERS",
        field: fieldName,
        message: `${label} bị lẻ dấu '$' (chưa đóng công thức KaTeX), sẽ gây lỗi đảo phân cực delimiter`,
        severity: "blocking",
        autoFixable: true,
      });
    }
  };

  checkDollarParity(text, "text", "Đề bài");

  // Check bare LaTeX outside math delimiters
  if (detectBareLatex(text)) {
    violations.push({
      code: "BARE_LATEX_COMMANDS",
      field: "text",
      message: "Đề bài chứa ký hiệu LaTeX trần (\\frac, \\sqrt,...) chưa được bao quanh bởi dấu $",
      severity: "blocking",
      autoFixable: true,
    });
  }

  // Check malformed \r\right or ight) escape defects (Group 1 defect)
  const rightEscapeRegex = /(?:\\r\\right|\r\\?right|(?<!\\r)(?<!r)ight(?=[)\]}|.]))/i;
  if (rightEscapeRegex.test(text)) {
    violations.push({
      code: "MALFORMED_RIGHT_DELIMITER",
      field: "text",
      message: "Đề bài chứa lỗi escape KaTeX: '\\r\\right)' hoặc 'ight)', gây vỡ KaTeX hiển thị chữ đỏ",
      severity: "blocking",
      autoFixable: true,
    });
  }

  // Check nested single $ inside display math $$...$$ (Group 1 defect)
  const hasNestedDollar = (str: string) => {
    if (!str || !str.includes("$$")) return false;
    const blocks = str.match(/\$\$[\s\S]+?\$\$/g);
    if (!blocks) return false;
    return blocks.some((b) => /(?<!\\)\$/.test(b.slice(2, -2)));
  };

  if (hasNestedDollar(text)) {
    violations.push({
      code: "NESTED_LATEX_DELIMITERS",
      field: "text",
      message: "Phát hiện dấu '$' đơn lẻ bị lồng bên trong khối '$$...$$', làm vỡ bộ phân tích KaTeX",
      severity: "blocking",
      autoFixable: true,
    });
  }

  // Check unclosed LaTeX environments
  const beginMatches = text.match(/\\begin\{([a-zA-Z*]+)\}/g) || [];
  const endMatches = text.match(/\\end\{([a-zA-Z*]+)\}/g) || [];
  if (beginMatches.length !== endMatches.length) {
    violations.push({
      code: "UNCLOSED_LATEX_ENVIRONMENT",
      field: "text",
      message: `Môi trường LaTeX chưa đóng mở cân xứng (${beginMatches.length} \\begin vs ${endMatches.length} \\end)`,
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 3. Corrupted HTML formatting tags (<u >, </u >, etc.)
  const malformedTagRegex = /<\s+(\/)?\s*(u|b|i|strong|em|mark)|<(\/)?(u|b|i|strong|em|mark)\s+>/i;
  if (malformedTagRegex.test(text)) {
    violations.push({
      code: "MALFORMED_HTML_TAGS",
      field: "text",
      message: "Phát hiện thẻ HTML có khoảng trắng lỗi (ví dụ: <u >, </u >), có thể gây vỡ giao diện",
      severity: "blocking",
      autoFixable: true,
    });
  }

  // 4. Split Vietnamese syllables from clumsy OCR
  const splitVnRegex = /\b([a-zA-Z])\s+([àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ][a-zA-Z]*)\b/i;
  if (splitVnRegex.test(text)) {
    violations.push({
      code: "SPLIT_VIETNAMESE_SYLLABLES",
      field: "text",
      message: "Phát hiện chữ tiếng Việt bị tách rời dấu/nguyên âm do lỗi OCR (ví dụ: 't ổ', 'v ề', 'v ới', 'di ễn')",
      severity: "warning",
      autoFixable: true,
    });
  }

  // 5. Image Duplicate / Déjà-vu Embedding Check
  if (q.imageUrl && isImageEmbeddedInText(text, q.imageUrl)) {
    violations.push({
      code: "DUPLICATE_IMAGE_DECLARATION",
      field: "imageUrl",
      message: "Ảnh minh họa bị khai báo trùng (đã nhúng trong Markdown văn bản nhưng vẫn gán thêm imageUrl riêng)",
      severity: "warning",
      autoFixable: true,
    });
  }

  // Missing visual asset detection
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
    violations.push({
      code: "MISSING_REQUIRED_IMAGE",
      field: "imageUrl",
      message: "Đề bài có nhắc đến hình vẽ, đồ thị hoặc bảng biến thiên nhưng chưa có hình ảnh minh họa đính kèm",
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 6. Multiple-Choice Options Constraints
  const isMcq = q.type === "multiple-choice" || !q.type;
  if (isMcq) {
    const opts = q.options || [];

    // Exactly 4 options constraint per HSA standard
    if (opts.length !== 4) {
      violations.push({
        code: "MCQ_OPTIONS_COUNT_INVALID",
        field: "options",
        message: `Đề thi HSA chuẩn hóa yêu cầu đúng 4 phương án A, B, C, D (hiện có ${opts.length} phương án)`,
        severity: opts.length < 2 ? "blocking" : "blocking",
        autoFixable: false,
      });
    }

    // Option non-empty and delimiter check
    const seenTexts = new Set<string>();
    opts.forEach((opt, idx) => {
      const optLabel = String.fromCharCode(65 + idx);
      const optText = (opt.text || "").trim();

      if (!optText && !opt.imageUrl) {
        violations.push({
          code: "EMPTY_OPTION_CONTENT",
          field: "options",
          message: `Phương án ${optLabel} bị rỗng nội dung`,
          severity: "blocking",
          autoFixable: false,
        });
      }

      checkDollarParity(optText, "options", `Phương án ${optLabel}`);

      if (rightEscapeRegex.test(optText)) {
        violations.push({
          code: "MALFORMED_RIGHT_DELIMITER",
          field: "options",
          message: `Phương án ${optLabel} chứa lỗi escape KaTeX: '\\r\\right)' hoặc 'ight)'`,
          severity: "blocking",
          autoFixable: true,
        });
      }

      if (detectBareLatex(optText)) {
        violations.push({
          code: "BARE_LATEX_COMMANDS",
          field: "options",
          message: `Phương án ${optLabel} chứa ký hiệu LaTeX trần chưa được bọc bởi dấu $`,
          severity: "blocking",
          autoFixable: true,
        });
      }

      if (malformedTagRegex.test(optText)) {
        violations.push({
          code: "MALFORMED_HTML_IN_OPTION",
          field: "options",
          message: `Phương án ${optLabel} chứa thẻ HTML có khoảng trắng lỗi (<u >, </u >)`,
          severity: "blocking",
          autoFixable: true,
        });
      }

      const norm = optText.toLowerCase();
      if (norm && seenTexts.has(norm)) {
        violations.push({
          code: "DUPLICATE_OPTIONS",
          field: "options",
          message: `Phương án trắc nghiệm bị trùng lặp nội dung: "${optText}"`,
          severity: "blocking",
          autoFixable: false,
        });
      }
      if (norm) seenTexts.add(norm);
    });

    // Correct Answer Match Constraint
    const ans = String(q.correctAnswerId || "").trim();
    if (!ans) {
      violations.push({
        code: "MISSING_CORRECT_ANSWER",
        field: "correctAnswerId",
        message: "Chưa thiết lập đáp án đúng cho câu trắc nghiệm",
        severity: "blocking",
        autoFixable: false,
      });
    } else {
      const validIds = new Set(opts.map((o) => o.id));
      const validLabels = new Set(["A", "B", "C", "D", "a", "b", "c", "d"]);
      const matchesOption = validIds.has(ans) || validLabels.has(ans) || opts.some((o) => (o.text || "").trim() === ans);
      if (!matchesOption) {
        violations.push({
          code: "CORRECT_ANSWER_MISMATCH",
          field: "correctAnswerId",
          message: `Đáp án đúng "${ans}" không khớp với bất kỳ phương án nào trong 4 lựa chọn A, B, C, D`,
          severity: "blocking",
          autoFixable: false,
        });
      }
    }
  }

  // 7. Short Answer / Fill-in-the-blank Constraints
  const isShortAnswer = q.type === "fill-in-the-blank" || q.type === "short_answer" || (q as any).type === "fill-in";
  if (isShortAnswer) {
    const ans = String(q.correctAnswerId || "").trim();
    if (!ans) {
      violations.push({
        code: "MISSING_SHORT_ANSWER",
        field: "correctAnswerId",
        message: "Chưa thiết lập đáp án cho câu hỏi điền số ngắn",
        severity: "blocking",
        autoFixable: false,
      });
    } else {
      // HSA short-answer numeric / fraction constraint
      const isNumericOrFraction = /^-?\d+(?:[.,]\d+)?(?:\/\d+)?$/.test(ans);
      if (!isNumericOrFraction) {
        violations.push({
          code: "INVALID_SHORT_ANSWER_FORMAT",
          field: "correctAnswerId",
          message: `Đáp án điền khuyết HSA phải là số nguyên, số thập phân hoặc phân số tối giản (nhận được: "${ans}")`,
          severity: "warning",
          autoFixable: false,
        });
      }
    }
  }

  // 8. Group Instruction & Passage Structure Constraints (Group 2 defect)
  const gi = (q as any).groupInstruction;
  if (gi && typeof gi === "string") {
    if (gi.includes("\n\n") || gi.length > 250) {
      violations.push({
        code: "PASSAGE_IN_GROUP_INSTRUCTION",
        field: "structure",
        message: "Trường groupInstruction chứa cả bài đọc (> 250 ký tự hoặc nhiều đoạn) thay vì câu chỉ dẫn 1 dòng",
        severity: "blocking",
        autoFixable: false,
      });
    }
  }

  const passageTitle = (q as any).passageTitle;
  if (passageTitle && typeof passageTitle === "string" && passageTitle.length > 80) {
    violations.push({
      code: "PASSAGE_TITLE_TOO_LONG",
      field: "structure",
      message: `passageTitle dài ${passageTitle.length} ký tự (vượt ngưỡng 80 ký tự), có nguy cơ vỡ layout tiêu đề`,
      severity: "warning",
      autoFixable: false,
    });
  }

  // Orphan Passage Question Constraint (Group 2 defect)
  const passageRefRegex = /(?:đoạn trích|văn bản trên|bài thơ trên|theo tác giả trong đoạn|đoạn \(\d+\))/i;
  if (passageRefRegex.test(text)) {
    const hasSharedPassage = Boolean((q as any).sharedPassage || (q as any).passage || (q as any).contextId);
    const hasLongGi = gi && typeof gi === "string" && gi.length > 50;
    if (!hasSharedPassage && !hasLongGi) {
      violations.push({
        code: "ORPHAN_PASSAGE_QUESTION",
        field: "text",
        message: "Câu hỏi tham chiếu đoạn trích/văn bản nhưng thiếu sharedPassage/passage đính kèm (câu hỏi mồ côi)",
        severity: "blocking",
        autoFixable: false,
      });
    }
  }

  // 9. Explanation Validation
  if (q.explanation) {
    checkDollarParity(q.explanation, "explanation", "Lời giải chi tiết");
    if (rightEscapeRegex.test(q.explanation)) {
      violations.push({
        code: "MALFORMED_RIGHT_DELIMITER",
        field: "explanation",
        message: "Lời giải chứa lỗi escape KaTeX: '\\r\\right)' hoặc 'ight)'",
        severity: "blocking",
        autoFixable: true,
      });
    }
    if (hasNestedDollar(q.explanation)) {
      violations.push({
        code: "NESTED_LATEX_DELIMITERS",
        field: "explanation",
        message: "Lời giải có dấu '$' đơn lẻ bị lồng bên trong khối '$$...$$'",
        severity: "blocking",
        autoFixable: true,
      });
    }
  }

  const blockingErrors = violations.filter((v) => v.severity === "blocking").map((v) => `[${v.code}] ${v.message}`);
  const warnings = violations.filter((v) => v.severity === "warning").map((v) => `[${v.code}] ${v.message}`);

  return {
    valid: blockingErrors.length === 0,
    questionId: id,
    violations,
    blockingErrors,
    warnings,
    canBeAssembled: blockingErrors.length === 0,
  };
}

/**
 * Automatically self-heals and normalizes auto-fixable defects in a question.
 */
export function autoRemediateQuestion<T extends Question | BankQuestion>(q: T): T {
  const clone = JSON.parse(JSON.stringify(q)) as T;

  // 1. Heal unclosed delimiters and TeX escapes in text
  if (typeof clone.text === "string" && clone.text) {
    let t = healUnclosedDelimiters(clone.text);
    // Fix TeX escape defects (\r\right and ight)
    t = t.replace(/(?:\\r|\r)\\?right/g, "\\right");
    t = t.replace(/(?<!r)ight([)\]}|.])/g, "\\right$1");
    // Normalize nested $ inside $$...$$
    t = t.replace(/\$\$([\s\S]*?)\$\$/g, (_m, inner) => "$$" + inner.replace(/(?<!\\)\$/g, "") + "$$");
    // Normalize image paths
    t = t.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, "![$1](/Images/$2)");
    // Normalize malformed HTML tag whitespace
    t = t.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>");
    t = t.replace(/<\s*br\s*\/?\s*>/gi, "<br/>");
    // Normalize split syllables (e.g. "t ổ chức" -> "tổ chức")
    t = t.replace(/\b([a-zA-Z])\s+([àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ][a-zA-Z]*)\b/gi, "$1$2");
    clone.text = t;
  }

  // 2. Heal options
  if (Array.isArray(clone.options)) {
    for (const opt of clone.options) {
      if (typeof opt.text === "string" && opt.text) {
        let ot = healUnclosedDelimiters(opt.text);
        ot = ot.replace(/(?:\\r|\r)\\?right/g, "\\right");
        ot = ot.replace(/(?<!r)ight([)\]}|.])/g, "\\right$1");
        ot = ot.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>");
        ot = ot.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, "![$1](/Images/$2)");
        // Auto-wrap bare LaTeX in options if not already wrapped
        if (detectBareLatex(ot) && !ot.includes("$")) {
          ot = `$${ot}$`;
        }
        opt.text = ot;
      }
      if (typeof opt.imageUrl === "string" && opt.imageUrl.startsWith("Images/")) {
        opt.imageUrl = "/" + opt.imageUrl;
      }
    }
  }

  // 3. Heal image path and eliminate duplicate markdown embedding
  if (typeof clone.imageUrl === "string" && clone.imageUrl) {
    if (clone.imageUrl.startsWith("Images/")) {
      clone.imageUrl = "/" + clone.imageUrl;
    }
    // If text already has markdown image, avoid double declaration
    if (isImageEmbeddedInText(clone.text, clone.imageUrl)) {
      // Keep imageUrl normalized with leading slash
      if (!clone.imageUrl.startsWith("/")) {
        clone.imageUrl = "/" + clone.imageUrl;
      }
    }
  }

  // 4. Heal explanation
  if (typeof (clone as any).explanation === "string" && (clone as any).explanation) {
    let exp = healUnclosedDelimiters((clone as any).explanation);
    exp = exp.replace(/(?:\\r|\r)\\?right/g, "\\right");
    exp = exp.replace(/(?<!r)ight([)\]}|.])/g, "\\right$1");
    exp = exp.replace(/\$\$([\s\S]*?)\$\$/g, (_m, inner) => "$$" + inner.replace(/(?<!\\)\$/g, "") + "$$");
    exp = exp.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, "![$1](/Images/$2)");
    exp = exp.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>");
    (clone as any).explanation = exp;
  }

  return clone;
}

// ---------------------------------------------------------------------------
// 2. EXAM ASSEMBLY CONSTRAINTS (Ghép đề)
// ---------------------------------------------------------------------------

/**
 * Validates an assembled exam against all official HSA matrix and quality constraints.
 */
export function validateExamAssemblyConstraints(exam: Exam): ExamAssemblyConstraintResult {
  const violations: ConstraintViolation[] = [];
  const examId = exam.id || "unassigned";

  const isFull =
    exam.category === "full" ||
    (exam.sections && exam.sections.length >= 3) ||
    (exam.title || "").toLowerCase().includes("full") ||
    exam.durationMinutes >= 180;

  const expectedQuestions = isFull ? 150 : 50;
  const sections = exam.sections || [];
  const totalQuestions = sections.reduce((sum, s) => sum + (s.questions?.length || 0), 0);

  // 1. Overall Question Count Constraint
  if (totalQuestions !== expectedQuestions) {
    violations.push({
      code: "EXAM_QUESTION_COUNT_MISMATCH",
      field: "structure",
      message: `Tổng số câu hỏi không đúng chuẩn HSA (Yêu cầu: ${expectedQuestions} câu, hiện có: ${totalQuestions} câu)`,
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 2. Duration Constraint
  const expectedDuration = isFull ? 195 : 60;
  if (isFull && exam.durationMinutes < 195) {
    violations.push({
      code: "EXAM_DURATION_INSUFFICIENT",
      field: "structure",
      message: `Thời lượng đề thi toàn phần HSA phải là 195 phút (hiện tại: ${exam.durationMinutes} phút)`,
      severity: "blocking",
      autoFixable: false,
    });
  }

  // 3. Section Breakdown and Matrix Compliance
  const seenQuestionIds = new Set<string>();
  const seenFingerprints = new Set<string>();
  const sectionBreakdown: ExamAssemblyConstraintResult["sectionBreakdown"] = [];

  sections.forEach((sec, sIdx) => {
    const secQuestions = sec.questions || [];
    const secTitle = sec.title || `Phần ${sIdx + 1}`;
    let mcqCount = 0;
    let shortAnswerCount = 0;
    let clusterCount = sec.contexts?.length || 0;

    secQuestions.forEach((q) => {
      // Question Duplication Check
      if (seenQuestionIds.has(q.id)) {
        violations.push({
          code: "DUPLICATE_QUESTION_ID_IN_EXAM",
          field: "structure",
          message: `Câu hỏi ID '${q.id}' bị trùng lặp trong đề thi`,
          severity: "blocking",
          autoFixable: false,
        });
      }
      seenQuestionIds.add(q.id);

      const fp = (q.text || "").slice(0, 80).toLowerCase().replace(/\s+/g, " ").trim();
      if (fp && fp.length > 20 && seenFingerprints.has(fp)) {
        violations.push({
          code: "DUPLICATE_QUESTION_CONTENT_IN_EXAM",
          field: "structure",
          message: `Phát hiện câu hỏi có nội dung bị trùng lặp: "${fp.slice(0, 40)}..."`,
          severity: "blocking",
          autoFixable: false,
        });
      }
      if (fp) seenFingerprints.add(fp);

      // Validate question quality constraints
      const qCheck = validateQuestionConstraints(q);
      if (!qCheck.valid) {
        qCheck.blockingErrors.forEach((err) => {
          violations.push({
            code: "DEFECTIVE_QUESTION_IN_EXAM",
            field: "structure",
            message: `Câu hỏi ${q.questionNumber || q.id} không đạt chuẩn: ${err}`,
            severity: "blocking",
            autoFixable: false,
          });
        });
      }

      if (q.type === "fill-in-the-blank" || q.type === "short_answer" || (q as any).type === "fill-in") {
        shortAnswerCount++;
      } else {
        mcqCount++;
      }
    });

    const isQuantitative = sIdx === 0 || secTitle.toLowerCase().includes("định lượng") || secTitle.toLowerCase().includes("toán");
    const isQualitative = sIdx === 1 || secTitle.toLowerCase().includes("định tính") || secTitle.toLowerCase().includes("ngữ văn");

    let isCompliant = true;

    // Section 1: 35 MCQ + 15 Short Answer Rule & 75 Mins Timer
    if (isQuantitative && (isFull || exam.category === "quantitative")) {
      if (secQuestions.length === 50 && (shortAnswerCount !== 15 || mcqCount !== 35)) {
        violations.push({
          code: "QUANTITATIVE_RATIO_MISMATCH",
          field: "structure",
          message: `Phần 1 (Định lượng) bắt buộc đúng 35 câu trắc nghiệm + 15 câu điền số (Hiện có: ${mcqCount} MCQ, ${shortAnswerCount} Điền số)`,
          severity: "blocking",
          autoFixable: false,
        });
        isCompliant = false;
      }
      if (sec.durationMinutes !== 75) {
        violations.push({
          code: "SECTION_1_TIMER_INVALID",
          field: "structure",
          message: `Phần 1 (Định lượng) phải có đồng hồ độc lập 75 phút (Hiện tại: ${sec.durationMinutes} phút)`,
          severity: "blocking",
          autoFixable: false,
        });
        isCompliant = false;
      }
    }

    // Section 2: 50 Questions, 60 minutes
    if (isQualitative && isFull) {
      if (secQuestions.length !== 50) {
        violations.push({
          code: "QUALITATIVE_COUNT_MISMATCH",
          field: "structure",
          message: `Phần 2 (Định tính) bắt buộc đúng 50 câu hỏi (Hiện có: ${secQuestions.length} câu)`,
          severity: "blocking",
          autoFixable: false,
        });
        isCompliant = false;
      }
      if (sec.durationMinutes !== 60) {
        violations.push({
          code: "SECTION_2_TIMER_INVALID",
          field: "structure",
          message: `Phần 2 (Định tính) phải có đồng hồ độc lập 60 phút (Hiện tại: ${sec.durationMinutes} phút)`,
          severity: "blocking",
          autoFixable: false,
        });
        isCompliant = false;
      }
    }

    sectionBreakdown.push({
      sectionId: sec.id || `sec-${sIdx + 1}`,
      sectionTitle: secTitle,
      questionCount: secQuestions.length,
      mcqCount,
      shortAnswerCount,
      clusterCount,
      durationMinutes: sec.durationMinutes || 60,
      isCompliant,
    });
  });

  const blockingErrors = violations.filter((v) => v.severity === "blocking").map((v) => `[${v.code}] ${v.message}`);
  const warnings = violations.filter((v) => v.severity === "warning").map((v) => `[${v.code}] ${v.message}`);

  return {
    valid: blockingErrors.length === 0,
    examId,
    totalQuestions,
    expectedQuestions,
    violations,
    blockingErrors,
    warnings,
    sectionBreakdown,
  };
}
