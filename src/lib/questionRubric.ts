export interface QuestionRubricSplit {
  rubric: string | null;
  stem: string;
}

const RUBRIC_PATTERNS: RegExp[] = [
  /^\s*(Mark the letter\s+A,\s*B,\s*C,?\s*or\s*D\s+on your answer sheet to indicate[^\n.?!]*[.?!])\s+/i,
  /^\s*((?:Xác định|Chỉ ra)\s+một\s+từ\s*\/\s*cụm\s+từ\s+(?:SAI|KHÔNG\s+ĐÚNG)[^\n.?!]*[.:])\s*/i,
  /^\s*(Chọn\s+một\s+từ\s*\/\s*cụm\s+từ\s+mà\s+nghĩa\s+của\s+nó\s+KHÔNG\s+cùng\s+nhóm[^\n.?!]*[.:])\s*/i,
  /^\s*(Đọc\s+(?:đoạn\s+trích|văn\s+bản|khổ\s+thơ|đoạn\s+thơ)\s+(?:sau|dưới\s+đây)\s+và\s+trả\s+lời[^\n:]*:)\s*/i,
];

/**
 * Tách dòng chỉ dẫn (rubric) đứng đầu câu hỏi Tiếng Anh / Định tính khỏi phần nội dung đề bài chính.
 */
export function splitQuestionRubricAndStem(rawText: string): QuestionRubricSplit {
  const text = String(rawText || "");
  if (!text.trim()) {
    return { rubric: null, stem: text };
  }

  for (const re of RUBRIC_PATTERNS) {
    const match = text.match(re);
    if (match && match[1]) {
      const rest = text.slice(match[0].length).trim();
      if (rest.length > 0) {
        return {
          rubric: match[1].trim(),
          stem: rest,
        };
      }
    }
  }

  return { rubric: null, stem: text };
}
