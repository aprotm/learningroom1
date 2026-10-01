import { FillInRule } from "../domain/questionVersion";

export interface FillInEvaluation {
  isCorrect: boolean;
  normalizedInput: string;
  normalizedCanonical: string;
  matchedBy: 
    | "EXACT_STRING" 
    | "ACCEPTED_EQUIVALENT" 
    | "NUMERIC_EXACT" 
    | "FRACTION_EQUIVALENCE" 
    | "WITHIN_TOLERANCE" 
    | "NONE";
  details: string;
}

/**
 * Service: Fill-In-The-Blank Numeric Normalizer & Two-Pass Scoring Engine
 * Spec v2.0 (MUST-4):
 * Giải quyết dứt điểm các ca: "43/8" vs "5.375", "1,68" vs "1.68", "45 cm" vs "45",
 * phân số tối giản, dung sai làm tròn, tránh chấm sai im lặng.
 */
export class FillInNormalizer {
  private static readonly DEFAULT_TOLERANCE = 1e-4;

  /**
   * Loại bỏ ký tự thừa, chuẩn hóa dấu phẩy thập phân và đơn vị
   */
  public static cleanInput(raw: string, unit?: string): string {
    if (!raw || typeof raw !== "string") return "";

    let cleaned = raw.trim();

    // Bỏ thẻ LaTeX nếu thí sinh gõ $...$ hoặc \(...\)
    cleaned = cleaned.replace(/^\$+|\$+$/g, "");
    cleaned = cleaned.replace(/^\\\(|\\\)$/g, "");

    // Loại bỏ đơn vị nếu được chỉ định
    if (unit) {
      const unitPattern = new RegExp(`\\s*${unit.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\s*$`, "i");
      cleaned = cleaned.replace(unitPattern, "");
    } else {
      // Loại bỏ các đơn vị phổ biến trong đề thi HSA (cm, m, km, m/s, kg, g, s, %, rad, độ)
      cleaned = cleaned.replace(/\s*(cm|m\/s|km\/h|m|km|kg|g|s|%|rad|độ|do|V|A|W|J|N)\s*$/i, "");
    }

    // Chuẩn hóa dấu phẩy Việt Nam "1,68" -> "1.68" (trừ khi là dạng tọa độ hoặc danh sách)
    if (!cleaned.includes(" ") && !cleaned.includes(";") && (cleaned.match(/,/g) || []).length === 1) {
      cleaned = cleaned.replace(",", ".");
    }

    return cleaned.trim();
  }

  /**
   * Phân tích chuỗi thành số thực (Hỗ trợ số nguyên, số thập phân và phân số a/b)
   */
  public static parseNumericOrFraction(str: string): number | null {
    if (!str) return null;
    const s = str.trim();

    // Phân số a/b hoặc -a/b (ví dụ: "43/8", "-3/4")
    const fracMatch = s.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);
    if (fracMatch) {
      const numerator = parseInt(fracMatch[1], 10);
      const denominator = parseInt(fracMatch[2], 10);
      if (denominator === 0) return null;
      return numerator / denominator;
    }

    // Số thập phân hoặc số nguyên thông thường
    const num = parseFloat(s);
    if (!isNaN(num) && isFinite(num)) {
      return num;
    }

    return null;
  }

  /**
   * Động cơ chấm 2 vòng (Two-Pass Scoring Engine)
   * Vòng 1: Đối soát chuỗi trực tiếp & danh sách tương đương
   * Vòng 2: Phân tích số học, phân số và dung sai làm tròn
   */
  public static evaluate(userInput: string, rule: FillInRule | string): FillInEvaluation {
    const config: FillInRule = typeof rule === "string" ? { canonicalAnswer: rule } : rule;
    const canonical = config.canonicalAnswer || "";
    const tolerance = config.tolerance !== undefined ? config.tolerance : this.DEFAULT_TOLERANCE;
    const allowFractionDecimal = config.allowFractionDecimalEquivalence !== false;

    const cleanUser = this.cleanInput(userInput, config.unit);
    const cleanCanonical = this.cleanInput(canonical, config.unit);

    // ==========================================
    // PASS 1: DIRECT STRING & EQUIVALENT MATCH
    // ==========================================
    if (cleanUser.toLowerCase() === cleanCanonical.toLowerCase()) {
      return {
        isCorrect: true,
        normalizedInput: cleanUser,
        normalizedCanonical: cleanCanonical,
        matchedBy: "EXACT_STRING",
        details: "Khớp chuỗi văn bản chính xác 100%",
      };
    }

    // Kiểm tra danh sách các phương án tương đương được định nghĩa sẵn
    if (Array.isArray(config.acceptedEquivalents)) {
      for (const eq of config.acceptedEquivalents) {
        const cleanEq = this.cleanInput(eq, config.unit);
        if (cleanUser.toLowerCase() === cleanEq.toLowerCase()) {
          return {
            isCorrect: true,
            normalizedInput: cleanUser,
            normalizedCanonical: cleanCanonical,
            matchedBy: "ACCEPTED_EQUIVALENT",
            details: `Khớp với đáp án tương đương được chấp nhận: "${eq}"`,
          };
        }
      }
    }

    // ==========================================
    // PASS 2: CANONICAL MATH & NUMERICAL EQUIVALENCY
    // ==========================================
    const userVal = this.parseNumericOrFraction(cleanUser);
    const canonicalVal = this.parseNumericOrFraction(cleanCanonical);

    if (userVal !== null && canonicalVal !== null) {
      const diff = Math.abs(userVal - canonicalVal);

      // 1. Phân số và số thập phân tương đương tuyệt đối ("43/8" vs 5.375)
      if (allowFractionDecimal && diff < 1e-9) {
        const isFractionInvolved = cleanUser.includes("/") || cleanCanonical.includes("/");
        return {
          isCorrect: true,
          normalizedInput: cleanUser,
          normalizedCanonical: cleanCanonical,
          matchedBy: isFractionInvolved ? "FRACTION_EQUIVALENCE" : "NUMERIC_EXACT",
          details: isFractionInvolved 
            ? `Khớp giá trị toán học giữa phân số và số thập phân: ${userVal} = ${canonicalVal}`
            : `Khớp chính xác giá trị số học: ${userVal}`,
        };
      }

      // 2. Chấp nhận dung sai làm tròn (Rounding tolerance)
      if (diff <= tolerance) {
        return {
          isCorrect: true,
          normalizedInput: cleanUser,
          normalizedCanonical: cleanCanonical,
          matchedBy: "WITHIN_TOLERANCE",
          details: `Khớp trong phạm vi dung sai cho phép (sai số ${diff.toFixed(6)} <= ${tolerance})`,
        };
      }
    }

    // Không khớp sau cả 2 vòng
    return {
      isCorrect: false,
      normalizedInput: cleanUser,
      normalizedCanonical: cleanCanonical,
      matchedBy: "NONE",
      details: `Không khớp đáp án (Thí sinh: "${cleanUser}", Chuẩn: "${cleanCanonical}")`,
    };
  }
}
