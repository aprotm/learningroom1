import fs from "fs";
import path from "path";
import { BankQuestion, BankSection } from "@/types/questionBank";
import { Question } from "@/types/exam";

export interface TaxonomyTopicConfig {
  topic: string;
  subtopics: string[];
  keywords: string[];
}

export interface TaxonomyConfig {
  taxonomy: Record<string, TaxonomyTopicConfig[]>;
}

export interface ClassificationMappingItem {
  questionId: string;
  examId: string;
  subject: string;
  topic: string;
}

const PROJECT_DATA_DIR = path.join(process.cwd(), "src", "data");
const LOCAL_TOOL_DIR = path.join("E:", "testcapture", "HSA_CLASSIFIER_TOOL");

function resolveClassifierFilePath(fileName: string): string {
  const projectPath = path.join(PROJECT_DATA_DIR, fileName);
  if (fs.existsSync(projectPath)) return projectPath;
  const localToolPath = path.join(LOCAL_TOOL_DIR, fileName);
  if (fs.existsSync(localToolPath)) return localToolPath;
  return projectPath;
}

const MAPPING_TSV_PATH = resolveClassifierFilePath("classification_mapping.tsv");
const TAXONOMY_CONFIG_PATH = resolveClassifierFilePath("taxonomy_config.json");

let cachedMapping: Map<string, ClassificationMappingItem> | null = null;
let cachedTaxonomy: TaxonomyConfig | null = null;

/**
 * Load taxonomy config JSON with fallback
 */
export function getTaxonomyConfig(): TaxonomyConfig {
  if (cachedTaxonomy) return cachedTaxonomy;

  try {
    if (fs.existsSync(TAXONOMY_CONFIG_PATH)) {
      const raw = fs.readFileSync(TAXONOMY_CONFIG_PATH, "utf-8");
      cachedTaxonomy = JSON.parse(raw);
      return cachedTaxonomy!;
    }
  } catch (err) {
    console.warn("Could not read taxonomy_config.json from tool directory:", err);
  }

  // Fallback defaults if file is not found
  cachedTaxonomy = {
    taxonomy: {
      "Tư duy định lượng": [
        { topic: "Hàm số và Đồ thị", subtopics: ["Khảo sát hàm số", "Cực trị"], keywords: ["hàm số", "cực trị", "tiệm cận", "đạo hàm", "bảng biến thiên", "f(x)"] },
        { topic: "Mũ và Logarit", subtopics: ["Phương trình mũ", "Logarit"], keywords: ["logarit", "log", "ln", "mũ", "2^x", "e^x"] },
        { topic: "Nguyên hàm và Tích phân", subtopics: ["Tích phân"], keywords: ["tích phân", "nguyên hàm", "\\int"] },
        { topic: "Số phức", subtopics: ["Số phức"], keywords: ["số phức", "phần thực", "phần ảo", "mô đun", "|z|"] },
        { topic: "Hình học không gian", subtopics: ["Khối đa diện", "Thể tích"], keywords: ["hình chóp", "lăng trụ", "khối chóp", "thể tích", "hình nón", "hình trụ", "hình cầu"] },
        { topic: "Tọa độ Oxyz", subtopics: ["Mặt phẳng", "Đường thẳng"], keywords: ["oxyz", "hệ tọa độ", "mặt phẳng", "đường thẳng d", "vectơ"] },
        { topic: "Tổ hợp và Xác suất", subtopics: ["Xác suất", "Đếm"], keywords: ["xác suất", "tổ hợp", "chỉnh hợp", "hoán vị", "chọn ngẫu nhiên"] },
        { topic: "Thống kê", subtopics: ["Trung vị", "Phương sai"], keywords: ["trung vị", "phương sai", "độ lệch chuẩn", "tần số"] },
        { topic: "Cấp số cộng và Cấp số nhân", subtopics: ["CSC", "CSN"], keywords: ["cấp số cộng", "cấp số nhân", "công sai", "công bội"] },
      ],
      "Tư duy định tính": [
        { topic: "Ngôn ngữ tiếng Việt", subtopics: ["Từ loại", "Tu từ"], keywords: ["biện pháp tu từ", "ẩn dụ", "hoán dụ", "lỗi logic", "từ Hán Việt"] },
        { topic: "Đọc hiểu văn bản", subtopics: ["Ý chính", "Suy luận"], keywords: ["đọc đoạn trích", "đọc văn bản", "ý chính", "phương thức biểu đạt"] },
        { topic: "Văn học Việt Nam", subtopics: ["Tác giả", "Tác phẩm"], keywords: ["tác giả", "tác phẩm", "bài thơ", "truyện ngắn", "truyện kiều"] },
      ],
      "Khoa học": [
        { topic: "Vật lý", subtopics: ["Dao động", "Sóng"], keywords: ["dao động", "con lắc", "mạch dao động", "sóng cơ", "sóng ánh sáng", "điện xoay chiều"] },
        { topic: "Hóa học", subtopics: ["Hữu cơ", "Vô cơ"], keywords: ["phản ứng", "dung dịch", "kết tủa", "este", "axit", "ancol", "mol"] },
        { topic: "Sinh học", subtopics: ["Di truyền", "Sinh thái"], keywords: ["adn", "arn", "gen", "đột biến", "nhiễm sắc thể", "quần thể", "hệ sinh thái"] },
        { topic: "Lịch sử", subtopics: ["Lịch sử"], keywords: ["chiến tranh", "cách mạng", "hiệp định", "chiến dịch", "thực dân", "đảng"] },
        { topic: "Địa lý", subtopics: ["Địa lý"], keywords: ["khí hậu", "địa hình", "dân số", "vùng kinh tế", "nông nghiệp", "công nghiệp"] },
      ],
      "Tiếng Anh": [
        { topic: "Grammar", subtopics: ["Tenses", "Passive"], keywords: ["is", "are", "do", "does", "have", "has", "if", "unless", "who", "which"] },
        { topic: "Vocabulary", subtopics: ["Synonyms", "Antonyms"], keywords: ["closest in meaning", "opposite in meaning", "synonym", "antonym"] },
        { topic: "Reading Comprehension", subtopics: ["Passage"], keywords: ["read the following passage", "according to the passage", "mainly about"] },
        { topic: "Pronunciation & Stress", subtopics: ["Stress"], keywords: ["pronounced differently", "primary stress", "stress pattern"] },
      ]
    }
  };
  return cachedTaxonomy!;
}

/**
 * Load fast mapping TSV (classification_mapping.tsv)
 */
export function getClassificationMapping(): Map<string, ClassificationMappingItem> {
  if (cachedMapping) return cachedMapping;

  cachedMapping = new Map();

  try {
    if (fs.existsSync(MAPPING_TSV_PATH)) {
      const content = fs.readFileSync(MAPPING_TSV_PATH, "utf-8");
      const lines = content.split("\n");
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const [questionId, examId, subject, topic] = line.split("\t");
        if (questionId && topic && topic !== "Unknown") {
          cachedMapping.set(questionId.trim(), {
            questionId: questionId.trim(),
            examId: (examId || "").trim(),
            subject: (subject || "").trim(),
            topic: topic.trim(),
          });
        }
      }
    }
  } catch (err) {
    console.warn("Could not load classification_mapping.tsv:", err);
  }

  return cachedMapping;
}

/**
 * Classify a question text via regex / keywords heuristic
 */
export function classifyByKeywords(
  text: string,
  section?: BankSection | string,
  subject?: string
): string {
  const taxonomy = getTaxonomyConfig().taxonomy;
  const lower = (text || "").toLowerCase();

  let targetCategories: string[] = [];
  if (section === "quantitative" || (subject && subject.toLowerCase().includes("toán"))) {
    targetCategories = ["Tư duy định lượng"];
  } else if (section === "qualitative" || (subject && subject.toLowerCase().includes("văn"))) {
    targetCategories = ["Tư duy định tính"];
  } else if (section === "english" || (subject && subject.toLowerCase().includes("anh"))) {
    targetCategories = ["Tiếng Anh"];
  } else if (section === "science") {
    targetCategories = ["Khoa học"];
  } else {
    targetCategories = Object.keys(taxonomy);
  }

  let bestTopic: string | null = null;
  let maxScore = 0;

  for (const cat of targetCategories) {
    const topicList = taxonomy[cat] || [];
    for (const t of topicList) {
      let score = 0;
      for (const kw of t.keywords) {
        if (lower.includes(kw.toLowerCase())) score++;
      }
      if (score > maxScore) {
        maxScore = score;
        bestTopic = t.topic;
      }
    }
  }

  if (bestTopic) return bestTopic;

  // Sane fallback
  if (section === "quantitative") return "Hàm số và Đồ thị";
  if (section === "qualitative") return "Đọc hiểu văn bản";
  if (section === "english") return "Grammar";
  if (section === "science") return subject || "Khoa học";
  return "Kiến thức chung";
}

/**
 * Resolve topic for a question:
 * 1. Checks fast TSV mapping by question id or numeric suffix
 * 2. If missing, applies regex/keywords classifier
 */
export function resolveQuestionTopic(
  id: string,
  text: string,
  section?: BankSection | string,
  subject?: string,
  explanation?: string
): string {
  const mapping = getClassificationMapping();

  // Direct ID check
  if (mapping.has(id)) {
    return mapping.get(id)!.topic;
  }

  // Check numeric tail (e.g. bq-md-De_0001-234139 -> 234139)
  const numMatch = id.match(/\d+$/);
  if (numMatch && mapping.has(numMatch[0])) {
    return mapping.get(numMatch[0])!.topic;
  }

  // Fallback to keyword classifier
  return classifyByKeywords(`${text} ${explanation || ""}`, section, subject);
}

/**
 * Synchronize and apply topic metadata to an array of BankQuestions or exam Questions
 */
export function syncTopicsToQuestions<T extends BankQuestion | Question>(
  questions: T[]
): { updatedCount: number; list: T[] } {
  let updatedCount = 0;
  const list = questions.map((q) => {
    const existingTopic = (q as any).topic;
    if (existingTopic && existingTopic !== "Unknown") {
      return q;
    }

    const resolved = resolveQuestionTopic(
      q.id,
      q.text,
      (q as any).section,
      q.subject,
      q.explanation
    );

    if (resolved) {
      updatedCount++;
      return {
        ...q,
        topic: resolved,
      };
    }
    return q;
  });

  return { updatedCount, list };
}

/**
 * Get distribution stats of topics across a list of questions
 */
export function getTopicDistribution(questions: Array<{ topic?: string }>): Record<string, number> {
  const dist: Record<string, number> = {};
  for (const q of questions) {
    const t = q.topic || "Chưa phân loại";
    dist[t] = (dist[t] || 0) + 1;
  }
  return dist;
}
