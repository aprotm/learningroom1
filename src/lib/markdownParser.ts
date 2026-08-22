export interface ParsedSingleQuestion {
  id: string;
  number: number;
  content: string;
  options: Array<{ key: string; text: string }>;
  correct_option: string;
  explanation: string;
}

export interface ParsedQuestionGroup {
  type: "group";
  group_id: string;
  group_range: string;
  group_instruction: string;
  shared_passage: string;
  questions: ParsedSingleQuestion[];
}

export interface ParsedSingleBlock {
  type: "single";
  data: ParsedSingleQuestion;
}

export type ParsedExamBlock = ParsedQuestionGroup | ParsedSingleBlock;

/**
 * Tự động phân giải đáp án đúng sang ID chuẩn (opt-A, opt-B, opt-C, opt-D)
 * Xử lý tất cả trường hợp: "C", "opt-C", "C. Unspoilt", "(C)", hoặc text "Unspoilt"
 */
export function resolveCorrectAnswerId(
  rawAnswer?: string,
  options?: Array<{ id: string; text: string }>
): string {
  if (!rawAnswer) return "";
  const trimmed = rawAnswer.trim();
  if (!options || options.length === 0) return trimmed;

  // 1. Khớp trực tiếp với option.id (ví dụ: "opt-C")
  const directMatch = options.find(
    (o) => o.id.toLowerCase() === trimmed.toLowerCase() || o.id.toLowerCase() === `opt-${trimmed.toLowerCase()}`
  );
  if (directMatch) return directMatch.id;

  // 2. Khớp theo ký tự chữ cái A, B, C, D (ví dụ: "C", "(C)", "C.")
  const keyOnlyMatch = trimmed.match(/^[(\[]?([A-D])[)\].:]?$/i);
  if (keyOnlyMatch) {
    const key = keyOnlyMatch[1].toUpperCase();
    const opt = options.find((o) => o.id.toUpperCase() === `OPT-${key}`);
    if (opt) return opt.id;
  }

  // 3. Khớp tiền tố (ví dụ: "C. Unspoilt" -> "opt-C")
  const prefixMatch = trimmed.match(/^[(\[]?([A-D])[)\].:\s-]+/i);
  if (prefixMatch) {
    const pKey = prefixMatch[1].toUpperCase();
    const pOpt = options.find((o) => o.id.toUpperCase() === `OPT-${pKey}`);
    if (pOpt) return pOpt.id;
  }

  // 4. Khớp theo nội dung văn bản của phương án (ví dụ: rawAnswer = "Unspoilt", khớp với opt có text "Unspoilt")
  const cleanStr = (s: string) =>
    (s || "")
      .toLowerCase()
      .replace(/\(\d+\)/g, "") // Bỏ (1), (2)
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”]/g, "")
      .trim();

  const normRaw = cleanStr(trimmed);
  if (normRaw.length > 0) {
    const textMatch = options.find((o) => {
      const normOpt = cleanStr(o.text);
      return normOpt === normRaw || normOpt.includes(normRaw) || normRaw.includes(normOpt);
    });
    if (textMatch) return textMatch.id;
  }

  return trimmed.startsWith("opt-") ? trimmed : `opt-${trimmed}`;
}

/**
 * Parse 1 câu hỏi con hoặc 1 câu hỏi đơn từ text markdown
 */
export function parseSingleQuestionBlock(text: string, headingPrefix = "###"): ParsedSingleQuestion | null {
  const regex = new RegExp(`^${headingPrefix}\\s+Câu\\s+(\\d+)(?:\\s+\\[ID:\\s*([^\\]]+)\\])?`, "m");
  const headerMatch = text.match(regex);
  if (!headerMatch) return null;

  const number = parseInt(headerMatch[1], 10);
  const id = headerMatch[2] || "";

  // Bỏ dòng tiêu đề
  const contentAfterHeader = text.replace(regex, "").trim();

  // Tách đáp án đúng và lời giải
  let content = contentAfterHeader;
  let explanation = "";
  let correctOption = "";

  const explSplit = content.split(/\*Lời giải chi tiết:\*\s*\n?/);
  if (explSplit.length > 1) {
    content = explSplit[0];
    explanation = explSplit[1].trim();
  }

  const ansMatch = content.match(/\*\*Đáp án đúng:\*\*\s*`([^`]+)`/);
  if (ansMatch) {
    correctOption = ansMatch[1].trim();
    content = content.replace(ansMatch[0], "").trim();
  }

  // Tách các phương án A, B, C, D
  const options: Array<{ key: string; text: string }> = [];
  const optionRegex = /-\s+\*\*([A-D])\.\*\*\s+(.*)/g;
  let optMatch;
  while ((optMatch = optionRegex.exec(content)) !== null) {
    options.push({
      key: optMatch[1],
      text: optMatch[2].trim(),
    });
  }

  // Xóa các dòng phương án để lấy đề bài sạch
  const cleanContent = content.replace(/-\s+\*\*([A-D])\.\*\*\s+.*(\n|$)/g, "").trim();

  return {
    id,
    number,
    content: cleanContent,
    options,
    correct_option: correctOption,
    explanation,
  };
}

/**
 * Parse nội dung file _Bank.md thành danh sách các Block (single hoặc group)
 * theo chuẩn đặc tả HUONG_DAN_PARSER_MARKDOWN_CHO_WEB.md
 * Tự động chuẩn hóa dấu xuống dòng Windows (\r\n) và Linux (\n)
 */
export function parseExamMarkdown(mdContent: string): ParsedExamBlock[] {
  const blocks: ParsedExamBlock[] = [];

  // Chuẩn hóa \r\n thành \n
  const normalized = mdContent.replace(/\r\n/g, "\n");

  // Tách các khối phân cách bằng '---'
  const rawSections = normalized.split(/\n\s*---\s*\n/);

  for (const section of rawSections) {
    let trimmed = section.trim();
    if (!trimmed) continue;

    // Bỏ qua tiêu đề chính cấp 1 (# Tiêu Đề) ở đầu khối nếu có
    trimmed = trimmed.replace(/^#\s+[^\n]+\n+/, "").trim();
    if (!trimmed) continue;

    // 1. KIỂM TRA NẾU LÀ CHÙM CÂU HỎI (:::question-group)
    const groupMatch = trimmed.match(/:::question-group(?:\s+\[(.*?)\])?\s*\n([\s\S]*?)(?:\n\s*:::|$)/);
    if (groupMatch) {
      const metaStr = groupMatch[1] || ""; // id=grp_... range=11-15
      const groupBody = groupMatch[2];

      const idMatch = metaStr.match(/id=([^\s\]]+)/);
      const rangeMatch = metaStr.match(/range=([^\s\]]+)/);

      // Tách phần chỉ dẫn và đoạn văn đọc hiểu (blockquote '>')
      const passageLines: string[] = [];
      const nonPassageLines: string[] = [];
      const lines = groupBody.split("\n");

      let inPassage = false;
      let instruction = "";

      for (const line of lines) {
        if (line.trim().startsWith(">")) {
          inPassage = true;
          passageLines.push(line.replace(/^\s*>\s?/, ""));
        } else if (!inPassage && line.trim().startsWith("**") && line.trim().endsWith("**")) {
          instruction = line.trim().replace(/^\*\*|\*\*$/g, "");
        } else {
          nonPassageLines.push(line);
        }
      }

      const passage = passageLines.join("\n").trim();
      const questionsText = nonPassageLines.join("\n");

      // Tách các câu hỏi con bắt đầu bằng '#### Câu'
      const rawSubQuestions = questionsText.split(/(?=####\s+Câu\s+\d+)/);
      const subQuestions: ParsedSingleQuestion[] = [];

      for (const rawSub of rawSubQuestions) {
        if (!rawSub.trim()) continue;
        const qObj = parseSingleQuestionBlock(rawSub, "####");
        if (qObj) {
          subQuestions.push(qObj);
        }
      }

      blocks.push({
        type: "group",
        group_id: idMatch ? idMatch[1] : `grp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        group_range: rangeMatch ? rangeMatch[1] : "",
        group_instruction: instruction,
        shared_passage: passage,
        questions: subQuestions,
      });
    } else if (trimmed.includes("### Câu")) {
      // 2. CÂU HỎI ĐƠN LẺ
      const qObj = parseSingleQuestionBlock(trimmed, "###");
      if (qObj) {
        blocks.push({
          type: "single",
          data: qObj,
        });
      }
    }
  }

  return blocks;
}
