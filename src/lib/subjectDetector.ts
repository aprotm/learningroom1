import { BankQuestion, BankSection } from "@/types/questionBank";

export interface SubjectMismatchResult {
  suggestedSubject: string;
  suggestedSection: BankSection;
  reason: string;
}

/**
 * Thuật toán phát hiện câu hỏi bị gán nhầm môn học (Subject Mismatch Detection)
 * Pure utility function - An toàn cho cả Client và Server (Không phụ thuộc Firebase/Node built-ins)
 */
export function detectSubjectMismatch(q: BankQuestion): SubjectMismatchResult | null {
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
