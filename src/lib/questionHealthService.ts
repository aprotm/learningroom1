import { BankQuestion } from "@/types/questionBank";
import { questionBank } from "./questionBankService";

export type HealthIssueType =
  | "CORRUPTED_UNICODE"
  | "UNBALANCED_LATEX"
  | "BROKEN_OPTIONS"
  | "MISSING_CORRECT_ANSWER"
  | "EMPTY_CONTENT"
  | "DUPLICATE"
  | "SUBJECT_MISMATCH";

export interface HealthIssue {
  type: HealthIssueType;
  message: string;
  severity: "error" | "warning";
  suggestedSubject?: string;
  suggestedSection?: "quantitative" | "qualitative" | "science" | "english";
}


export interface QuestionHealthStatus {
  questionId: string;
  isHealthy: boolean;
  issues: HealthIssue[];
  duplicateOf?: string[];
}

export interface BankHealthReport {
  totalQuestions: number;
  healthyCount: number;
  errorCount: number;
  duplicateCount: number;
  healthScore: number; // 0 - 100%
  issueBreakdown: Record<HealthIssueType, number>;
  flaggedQuestions: Record<string, QuestionHealthStatus>;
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
 * Thuật toán phát hiện câu hỏi bị gán nhầm môn học (Subject Mismatch Detection)
 */
export function detectSubjectMismatch(q: BankQuestion): {
  suggestedSubject: string;
  suggestedSection: "quantitative" | "qualitative" | "science" | "english";
  reason: string;
} | null {
  const qText = (q.text || "").trim();
  if (qText.length < 15) return null;

  const lowerText = qText.toLowerCase();
  const allText = `${qText} ${q.options?.map((o) => o.text).join(" ") || ""}`.toLowerCase();

  const curSection = q.section;
  const curSubject = q.subject || "";

  // 1. Math check: Kiểm tra câu hỏi Toán học
  const mathKeywords = [
    "hàm số", "đạo hàm", "tích phân", "nguyên hàm", "vectơ", "vecto", "oxz", "oxyz",
    "khối chóp", "lăng trụ", "thể tích khối", "bất phương trình", "nghiệm của phương trình",
    "cực trị", "tiệm cận", "đồng biến", "nghịch biến", "tập xác định", "nhị thức newton",
    "cấp số cộng", "cấp số nhân", "tọa độ không gian", "tam giác vuông", "đường tròn"
  ];
  const hasFormulas = qText.includes("$") || qText.includes("\\frac") || qText.includes("\\sqrt") || qText.includes("\\int") || qText.includes("\\dfrac");
  const mathHits = mathKeywords.filter((k) => allText.includes(k));

  if (curSection !== "quantitative") {
    if (mathHits.length >= 2 || (hasFormulas && mathHits.length >= 1)) {
      return {
        suggestedSubject: "Toán học",
        suggestedSection: "quantitative",
        reason: `Chứa công thức toán & từ khóa chuyên ngành (${mathHits.slice(0, 2).join(", ") || "công thức LaTeX"})`,
      };
    }
  }

  // 2. English check: Kiểm tra câu hỏi Tiếng Anh
  const engWordsCount = (lowerText.match(/\b(the|and|in|of|to|is|that|for|as|was|with|on|at|by|from|this|which|statement|passage|author|according|meaning|blank|sentence|following)\b/g) || []).length;
  const viDiacriticsCount = (lowerText.match(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/g) || []).length;

  if (curSection !== "english" && engWordsCount >= 8 && viDiacriticsCount < 3) {
    return {
      suggestedSubject: "Tiếng Anh",
      suggestedSection: "english",
      reason: `Nội dung đề bài hoàn toàn bằng tiếng Anh (${engWordsCount} từ khóa)`,
    };
  }

  // 3. Literature check: Kiểm tra câu hỏi Ngữ văn
  const litKeywords = [
    "tác phẩm", "tác giả", "đoạn trích", "nhà thơ", "thơ lục bát", "thể thơ",
    "phương thức biểu đạt", "biện pháp tu từ", "biện pháp nghệ thuật", "nội dung chính của đoạn",
    "hình tượng nhân vật", "cảm xúc của nhân vật"
  ];
  const litHits = litKeywords.filter((k) => lowerText.includes(k));

  if (curSection !== "qualitative" && litHits.length >= 2 && mathHits.length === 0 && !hasFormulas) {
    return {
      suggestedSubject: "Ngữ văn",
      suggestedSection: "qualitative",
      reason: `Chứa từ khóa văn học đặc trưng (${litHits.slice(0, 2).join(", ")})`,
    };
  }

  // 4. Khoa học: Cross-subject check giữa Lý, Hóa, Sinh, Sử, Địa
  const physKeywords = ["dao động điều hòa", "con lắc lò xo", "con lắc đơn", "bước sóng", "giao thoa sóng", "quang điện", "hạt nhân nguyên tử", "phóng xạ", "từ trường", "suất điện động"];
  const chemKeywords = ["este", "axit", "bazơ", "ancol", "anđehit", "kim loại kiềm", "dung dịch", "kết tủa", "phản ứng oxi hóa", "nồng độ mol", "chất béo", "polime", "peptit"];
  const histKeywords = ["chiến dịch", "khởi nghĩa", "kháng chiến", "thực dân", "hiệp định", "đảng cộng sản", "cách mạng tháng tám", "phong kiến"];
  const geoKeywords = ["khí hậu gió mùa", "đồng bằng sông hồng", "đồng bằng sông cửu long", "địa hình cacxtơ", "vùng kinh tế trọng điểm", "khoáng sản", "cơ cấu kinh tế"];

  if (curSubject === "Vật lí" && chemKeywords.filter((k) => lowerText.includes(k)).length >= 2) {
    return { suggestedSubject: "Hóa học", suggestedSection: "science", reason: "Chứa từ khóa Hóa học" };
  }
  if (curSubject === "Hóa học" && physKeywords.filter((k) => lowerText.includes(k)).length >= 2) {
    return { suggestedSubject: "Vật lí", suggestedSection: "science", reason: "Chứa từ khóa Vật lí" };
  }
  if (curSubject === "Lịch sử" && geoKeywords.filter((k) => lowerText.includes(k)).length >= 2) {
    return { suggestedSubject: "Địa lí", suggestedSection: "science", reason: "Chứa từ khóa Địa lí" };
  }
  if (curSubject === "Địa lí" && histKeywords.filter((k) => lowerText.includes(k)).length >= 2) {
    return { suggestedSubject: "Lịch sử", suggestedSection: "science", reason: "Chứa từ khóa Lịch sử" };
  }

  return null;
}

/**
 * Kiểm tra các lỗi OCR và dữ liệu thực sự của 1 câu hỏi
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

  // 2. Kiểm tra ký tự lạ / Unicode rác thực sự (\uFFFD hoặc surrogate pairs bị hỏng)
  if (text && (text.includes("\uFFFD") || /[\uD800-\uDFFF]/.test(text))) {
    issues.push({
      type: "CORRUPTED_UNICODE",
      message: "Phát hiện ký tự rác Unicode không xác định (\\uFFFD)",
      severity: "error",
    });
  }

  // 3. Kiểm tra công thức LaTeX chưa đóng dấu $ (lẻ dấu $ không escape)
  if (text) {
    const rawMatches = text.match(/(?<!\\)\$/g);
    if (rawMatches && rawMatches.length % 2 !== 0) {
      issues.push({
        type: "UNBALANCED_LATEX",
        message: "Công thức toán LaTeX chưa đóng dấu $ (lẻ dấu $)",
        severity: "error",
      });
    }
  }

  // 4. Kiểm tra phương án trắc nghiệm
  if (q.type === "multiple-choice") {
    if (!q.options || q.options.length < 2) {
      issues.push({
        type: "BROKEN_OPTIONS",
        message: "Câu trắc nghiệm có ít hơn 2 phương án lựa chọn",
        severity: "error",
      });
    } else {
      const hasEmptyOption = q.options.some((o) => !o.text || o.text.trim().length === 0);
      if (hasEmptyOption) {
        issues.push({
          type: "BROKEN_OPTIONS",
          message: "Có phương án lựa chọn bị rỗng nội dung",
          severity: "error",
        });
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

  return issues;
}


export const questionHealthService = {
  /**
   * Quét toàn bộ Ngân Hàng Câu Hỏi và trả về báo cáo sức khỏe chi tiết
   */
  async getHealthReport(): Promise<BankHealthReport> {
    const { questions } = await questionBank.getAllQuestions({ limit: 10000 });
    const flaggedQuestions: Record<string, QuestionHealthStatus> = {};

    const issueBreakdown: Record<HealthIssueType, number> = {
      CORRUPTED_UNICODE: 0,
      UNBALANCED_LATEX: 0,
      BROKEN_OPTIONS: 0,
      MISSING_CORRECT_ANSWER: 0,
      EMPTY_CONTENT: 0,
      DUPLICATE: 0,
      SUBJECT_MISMATCH: 0,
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
          if (!flaggedQuestions[q.id]) {
            flaggedQuestions[q.id] = {
              questionId: q.id,
              isHealthy: false,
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

    // 2. Kiểm tra lỗi OCR và rỗng nội dung trên từng câu
    let errorCount = 0;

    for (const q of questions) {
      const issues = lintQuestion(q);
      if (issues.length > 0) {
        if (!flaggedQuestions[q.id]) {
          flaggedQuestions[q.id] = {
            questionId: q.id,
            isHealthy: false,
            issues,
          };
        } else {
          flaggedQuestions[q.id].issues.push(...issues);
        }

        issues.forEach((iss) => {
          issueBreakdown[iss.type]++;
        });

        errorCount++;
      }
    }

    const totalQuestions = questions.length;
    const unhealthyTotal = Object.keys(flaggedQuestions).length;
    const healthyCount = Math.max(0, totalQuestions - unhealthyTotal);
    const healthScore = totalQuestions > 0 ? Math.round((healthyCount / totalQuestions) * 100) : 100;

    return {
      totalQuestions,
      healthyCount,
      errorCount,
      duplicateCount,
      healthScore,
      issueBreakdown,
      flaggedQuestions,
    };
  },

  /**
   * Tự động loại bỏ các câu hỏi rỗng hoặc không hợp lệ khỏi Ngân hàng đề
   */
  async purgeEmptyQuestions(): Promise<{ purgedCount: number; remainingTotal: number }> {
    const { questions } = await questionBank.getAllQuestions({ limit: 10000 });
    let purgedCount = 0;

    for (const q of questions) {
      const text = (q.text || "").trim();
      const isTooShort = text.length < 5;
      const isBrokenMcq = q.type === "multiple-choice" && (!q.options || q.options.length < 2);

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

    for (const [, group] of fingerprintMap.entries()) {
      if (group.length > 1) {
        group.sort((a, b) => {
          let scoreA = (a.imageUrl ? 5 : 0) + (a.isGroup ? 4 : 0) + (a.explanation ? 3 : 0);
          let scoreB = (b.imageUrl ? 5 : 0) + (b.isGroup ? 4 : 0) + (b.explanation ? 3 : 0);
          return scoreB - scoreA;
        });

        const toDelete = group.slice(1);
        for (const redundant of toDelete) {
          await questionBank.deleteQuestion(redundant.id);
          removedDuplicatesCount++;
        }
      }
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
