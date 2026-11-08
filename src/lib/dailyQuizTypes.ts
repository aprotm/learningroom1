export const HSA_SCIENCE_SUBJECTS = [
  "Vật lí",
  "Hóa học",
  "Sinh học",
  "Lịch sử",
  "Địa lí",
] as const;

export type HsaScienceSubject = (typeof HSA_SCIENCE_SUBJECTS)[number];

export interface SampleQuestionItem {
  id: string;
  badge: string;
  indexInfo: string;
  subjectTab: "math" | "lit" | "science" | "eng" | "phys";
  scienceSubject?: HsaScienceSubject;
  mathIndex?: number;
  type: "mcq" | "fill-in";
  stem: string;
  passage?: string;
  passageTitle?: string;
  instruction?: string;
  hasImage?: boolean;
  imageSrc?: string;
  imageCaption?: string;
  options?: { id: string; label: string; text: string }[];
  correctAnswer: string;
  methodHint: string;
  reason: string;
  steps: string[];
  trapWarning: string;
}

export interface BankQuestionSubset {
  id: string;
  subject?: string;
  section?: string;
  topic?: string;
  type?: string;
  text: string;
  passage?: string;
  passageTitle?: string;
  sharedPassage?: string;
  groupInstruction?: string;
  groupRange?: string;
  isGroup?: boolean;
  contextId?: string;
  options?: Array<{ id?: string; text?: string; key?: string }>;
  correctAnswerId?: string;
  explanation?: string;
  imageUrl?: string | null;
}

/**
 * Curated fallback questions for each HSA Science subject in case the bank file is empty or unreachable.
 */
export const BUILTIN_SCIENCE_FALLBACKS: Record<HsaScienceSubject, SampleQuestionItem> = {
  "Vật lí": {
    id: "builtin-sci-phys",
    badge: "Phần 3: Khoa Học",
    indexInfo: "Môn: Vật lí · Hiện tượng Cảm ứng điện từ · Trắc nghiệm 4 lựa chọn",
    subjectTab: "science",
    scienceSubject: "Vật lí",
    type: "mcq",
    stem: "Cách làm nào dưới đây có thể tạo ra dòng điện cảm ứng trong một cuộn dây dẫn kín?",
    hasImage: false,
    options: [
      { id: "A", label: "A", text: "Nối hai cực của một quả pin vào hai đầu cuộn dây dẫn." },
      { id: "B", label: "B", text: "Nối hai cực của một nam châm vào hai đầu cuộn dây dẫn." },
      { id: "C", label: "C", text: "Đưa một cực của ắc quy từ ngoài vào trong lòng cuộn dây dẫn kín." },
      { id: "D", label: "D", text: "Đưa một cực của thanh nam châm từ ngoài vào trong lòng cuộn dây dẫn kín." },
    ],
    correctAnswer: "D",
    methodHint: "Dòng điện cảm ứng chỉ sinh ra khi từ thông qua mạch kín có sự biến thiên theo thời gian (hiện tượng cảm ứng điện từ Faraday).",
    reason: "Theo định luật cảm ứng điện từ Faraday, dòng điện cảm ứng chỉ sinh ra khi có sự biến thiên từ thông qua diện tích mạch kín.",
    steps: [
      "Khi đưa một cực nam châm lại gần hoặc ra xa lòng cuộn dây, số đường sức từ xuyên qua tiết diện cuộn dây biến thiên, làm phát sinh dòng điện cảm ứng.",
      "Pin và ắc quy chỉ cung cấp dòng điện một chiều thông qua mạch dẫn nối trực tiếp.",
    ],
    trapWarning: "Học sinh thường nhầm giữa dòng điện một chiều (nguồn điện hóa học) và hiện tượng cảm ứng điện từ (cần sự biến thiên từ thông).",
  },
  "Hóa học": {
    id: "builtin-sci-chem",
    badge: "Phần 3: Khoa Học",
    indexInfo: "Môn: Hóa học · Cân bằng hóa học & Chuyển dịch · Trắc nghiệm 4 lựa chọn",
    subjectTab: "science",
    scienceSubject: "Hóa học",
    type: "mcq",
    stem: "Cho cân bằng hóa học sau trong bình kín: $\\text{N}_2\\text{(k)} + 3\\text{H}_2\\text{(k)} \\rightleftharpoons 2\\text{NH}_3\\text{(k)}, \\; \\Delta H < 0$. Yếu tố nào sau đây làm cân bằng chuyển dịch theo chiều thuận?",
    hasImage: false,
    options: [
      { id: "A", label: "A", text: "Tăng nhiệt độ của hệ phản ứng." },
      { id: "B", label: "B", text: "Tăng áp suất chung của hệ phản ứng." },
      { id: "C", label: "C", text: "Giảm nồng độ khí nitơ ($\\text{N}_2$)." },
      { id: "D", label: "D", text: "Thêm chất xúc tác bột sắt." },
    ],
    correctAnswer: "B",
    methodHint: "Áp dụng nguyên lí chuyển dịch cân bằng Le Chatelier: Khi tăng áp suất, cân bằng chuyển dịch theo chiều làm giảm số mol khí.",
    reason: "Phản ứng thuận có $\\Delta n = 2 - (1 + 3) = -2 < 0$ (làm giảm số mol khí). Do đó, tăng áp suất làm cân bằng chuyển dịch theo chiều thuận.",
    steps: [
      "Vế trái có $1 + 3 = 4$ mol khí, vế phải có $2$ mol khí. Chiều thuận làm giảm số phân tử khí.",
      "Theo nguyên lí Le Chatelier, tăng áp suất thì hệ tự điều chỉnh dịch chuyển sang chiều làm giảm áp suất (chiều thuận).",
      "Phản ứng tỏa nhiệt ($\\Delta H < 0$), nên tăng nhiệt độ sẽ làm cân bằng chuyển dịch theo chiều nghịch.",
      "Chất xúc tác chỉ làm tăng tốc độ đạt tới trạng thái cân bằng, không làm chuyển dịch cân bằng.",
    ],
    trapWarning: "Học sinh dễ nhầm lẫn tác dụng của chất xúc tác với sự chuyển dịch vị trí cân bằng.",
  },
  "Sinh học": {
    id: "builtin-sci-bio",
    badge: "Phần 3: Khoa Học",
    indexInfo: "Môn: Sinh học · Sinh học tế bào & Di truyền · Trắc nghiệm 4 lựa chọn",
    subjectTab: "science",
    scienceSubject: "Sinh học",
    type: "mcq",
    stem: "Trong phân tử ADN mạch kép theo mô hình Watson - Crick, số lượng liên kết hiđrô hình thành giữa bazơ nitơ loại Guanin (G) và loại Xitôzin (X) là bao nhiêu?",
    hasImage: false,
    options: [
      { id: "A", label: "A", text: "1 liên kết" },
      { id: "B", label: "B", text: "2 liên kết" },
      { id: "C", label: "C", text: "3 liên kết" },
      { id: "D", label: "D", text: "4 liên kết" },
    ],
    correctAnswer: "C",
    methodHint: "Nguyên tắc bổ sung giữa các bazơ nitơ: A liên kết với T bằng 2 liên kết hiđrô, G liên kết với X bằng 3 liên kết hiđrô.",
    reason: "Giữa Guanin và Xitôzin có 3 vị trí tạo liên kết hiđrô đối diện nhau, đảm bảo tính bền vững của chuỗi xoắn kép ADN.",
    steps: [
      "Theo nguyên tắc bổ sung: $A = T$ (2 liên kết hiđrô), $G \\equiv X$ (3 liên kết hiđrô).",
      "Do đó, giữa G và X có đúng 3 liên kết hiđrô.",
    ],
    trapWarning: "Học sinh dễ nhầm giữa cặp A - T (2 liên kết) và cặp G - X (3 liên kết).",
  },
  "Lịch sử": {
    id: "builtin-sci-hist",
    badge: "Phần 3: Khoa Học",
    indexInfo: "Môn: Lịch sử · Lịch sử Việt Nam hiện đại · Trắc nghiệm 4 lựa chọn",
    subjectTab: "science",
    scienceSubject: "Lịch sử",
    type: "mcq",
    stem: "Sự kiện lịch sử nào đánh dấu bước ngoặt quyết định của phong trào cách mạng Việt Nam, chấm dứt thời kỳ khủng hoảng sâu sắc về đường lối cứu nước và giai cấp lãnh đạo đầu thế kỷ XX?",
    hasImage: false,
    options: [
      { id: "A", label: "A", text: "Khởi nghĩa Yên Bái thất bại (1930)." },
      { id: "B", label: "B", text: "Đảng Cộng sản Việt Nam thành lập (đầu năm 1930)." },
      { id: "C", label: "C", text: "Phong trào Xô viết Nghệ - Tĩnh bùng nổ (1930 - 1931)." },
      { id: "D", label: "D", text: "Hội Việt Nam Cách mạng Thanh niên ra đời (1925)." },
    ],
    correctAnswer: "B",
    methodHint: "Nhận diện sự kiện bước ngoặt giải quyết triệt để cuộc khủng hoảng lãnh đạo cách mạng Việt Nam đầu thế kỷ XX.",
    reason: "Việc thành lập Đảng Cộng sản Việt Nam đầu năm 1930 đã thống nhất các tổ chức cộng sản, xác định đường lối cách mạng đúng đắn dưới sự lãnh đạo của giai cấp công nhân.",
    steps: [
      "Từ cuối thế kỷ XIX đến đầu thế kỷ XX, các phong trào Cần Vương, Đông Du, Duy Tân đều thất bại do khủng hoảng đường lối.",
      "Mùa xuân năm 1930, Nguyễn Ái Quốc chủ trì Hội nghị hợp nhất thành lập Đảng Cộng sản Việt Nam với Cương lĩnh chính trị đầu tiên.",
      "Sự kiện này chấm dứt hoàn toàn sự bế tắc về tổ chức và con đường giải phóng dân tộc.",
    ],
    trapWarning: "Tránh chọn phong trào 1930 - 1931 vì đây là cuộc tập dượt đầu tiên sau khi Đảng ra đời, không phải sự kiện mở đầu bước ngoặt.",
  },
  "Địa lí": {
    id: "builtin-sci-geo",
    badge: "Phần 3: Khoa Học",
    indexInfo: "Môn: Địa lí · Địa lí tự nhiên Việt Nam · Trắc nghiệm 4 lựa chọn",
    subjectTab: "science",
    scienceSubject: "Địa lí",
    type: "mcq",
    stem: "Đặc điểm nổi bật nhất của địa hình bờ biển vùng Nam Trung Bộ nước ta là gì?",
    hasImage: false,
    options: [
      { id: "A", label: "A", text: "Bờ biển thấp phẳng, bãi triều rộng lớn thích hợp nuôi trồng thủy sản." },
      { id: "B", label: "B", text: "Khúc khuỷu, nhiều vũng vịnh sâu kín gió và bãi cát sạch ven biển." },
      { id: "C", label: "C", text: "Rừng ngập mặn phát triển dày đặc trên các bãi bồi cửa sông lớn." },
      { id: "D", label: "D", text: "Địa hình bờ biển đơn điệu, ít đầm phá và không có đảo ven bờ." },
    ],
    correctAnswer: "B",
    methodHint: "Địa hình Nam Trung Bộ có dãy Trường Sơn Nam đâm ngang sát biển tạo nên bờ biển mài mòn khúc khuỷu, nhiều vũng vịnh nước sâu.",
    reason: "Do núi ăn sát ra biển, bờ biển Nam Trung Bộ khúc khuỷu với nhiều vịnh sâu như Cam Ranh, Vân Phong, Dung Quất, rất thuận lợi xây dựng cảng biển nước sâu.",
    steps: [
      "Các nhánh núi của Trường Sơn Nam đâm ra biển tạo nên các mũi đá, đảo, bán đảo và vịnh biển kín gió.",
      "Bờ biển đầm lầy, rừng ngập mặn rộng là đặc trưng nổi bật của vùng đồng bằng sông Cửu Long.",
    ],
    trapWarning: "Học sinh dễ nhầm đặc điểm bãi triều bùn ngập mặn ở Nam Bộ với bờ biển vũng vịnh nước sâu ở Nam Trung Bộ.",
  },
};

/**
 * Deterministically compute the calendar day number (UTC days since epoch).
 * Same calendar date (YYYY-MM-DD) always yields the exact same integer.
 */
export function getCalendarDayNumber(dateInput: Date | string = new Date()): number {
  let y: number;
  let m: number;
  let d: number;
  if (typeof dateInput === "string") {
    const match = dateInput.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      y = parseInt(match[1], 10);
      m = parseInt(match[2], 10) - 1;
      d = parseInt(match[3], 10);
    } else {
      const dt = new Date(dateInput);
      y = dt.getFullYear();
      m = dt.getMonth();
      d = dt.getDate();
    }
  } else {
    y = dateInput.getFullYear();
    m = dateInput.getMonth();
    d = dateInput.getDate();
  }
  return Math.floor(Date.UTC(y, m, d) / (1000 * 60 * 60 * 24));
}

/**
 * Deterministic calendar date-to-subject rotation across the 5 HSA Science subjects:
 * Vật lí -> Hóa học -> Sinh học -> Lịch sử -> Địa lí -> (repeat)
 */
export function getScheduledScienceSubject(dateInput: Date | string = new Date()): HsaScienceSubject {
  const dayNumber = getCalendarDayNumber(dateInput);
  const index = ((dayNumber % HSA_SCIENCE_SUBJECTS.length) + HSA_SCIENCE_SUBJECTS.length) % HSA_SCIENCE_SUBJECTS.length;
  return HSA_SCIENCE_SUBJECTS[index];
}

/**
 * Determines the active Science subject with safe fallback:
 * If the scheduled Science subject contains 0 questions in the question bank,
 * automatically falls back to the next available subject in the cycle so the quiz card is never empty.
 */
export function getScienceSubjectWithFallback(
  dateInput: Date | string = new Date(),
  bankQuestions?: Array<{ subject?: string }>
): {
  scheduledSubject: HsaScienceSubject;
  subject: HsaScienceSubject;
  fallbackOccurred: boolean;
  attempts: number;
} {
  const scheduledSubject = getScheduledScienceSubject(dateInput);
  const initialIndex = HSA_SCIENCE_SUBJECTS.indexOf(scheduledSubject);

  if (!bankQuestions || bankQuestions.length === 0) {
    return {
      scheduledSubject,
      subject: scheduledSubject,
      fallbackOccurred: false,
      attempts: 0,
    };
  }

  const countBySubject = (subj: string) =>
    bankQuestions.filter((q) => q.subject && q.subject.trim().toLowerCase() === subj.trim().toLowerCase()).length;

  if (countBySubject(scheduledSubject) > 0) {
    return {
      scheduledSubject,
      subject: scheduledSubject,
      fallbackOccurred: false,
      attempts: 0,
    };
  }

  for (let step = 1; step < HSA_SCIENCE_SUBJECTS.length; step++) {
    const candidateIndex = (initialIndex + step) % HSA_SCIENCE_SUBJECTS.length;
    const candidateSubject = HSA_SCIENCE_SUBJECTS[candidateIndex];
    if (countBySubject(candidateSubject) > 0) {
      return {
        scheduledSubject,
        subject: candidateSubject,
        fallbackOccurred: true,
        attempts: step,
      };
    }
  }

  return {
    scheduledSubject,
    subject: scheduledSubject,
    fallbackOccurred: true,
    attempts: HSA_SCIENCE_SUBJECTS.length,
  };
}
