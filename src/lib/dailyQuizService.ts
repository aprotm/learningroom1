import fs from "fs";
import path from "path";
import {
  HSA_SCIENCE_SUBJECTS,
  HsaScienceSubject,
  SampleQuestionItem,
  BankQuestionSubset,
  BUILTIN_SCIENCE_FALLBACKS,
  getCalendarDayNumber,
  getScheduledScienceSubject,
  getScienceSubjectWithFallback,
} from "./dailyQuizTypes";

export * from "./dailyQuizTypes";

let cachedQuestionBank: BankQuestionSubset[] | null = null;

export function loadQuestionBankFromDisk(): BankQuestionSubset[] {
  if (cachedQuestionBank) return cachedQuestionBank;
  try {
    const filePath = path.join(process.cwd(), "src", "data", "db", "question_bank.json");
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      cachedQuestionBank = JSON.parse(raw);
      return cachedQuestionBank || [];
    }
  } catch (err) {
    console.error("Failed to load question_bank.json from disk:", err);
  }
  return [];
}

/**
 * Maps a bank question item into the presentation-friendly SampleQuestionItem.
 */
export function mapBankQuestionToSampleItem(
  q: BankQuestionSubset,
  subjectTab: "math" | "lit" | "science" | "eng",
  scienceSubject?: HsaScienceSubject
): SampleQuestionItem {
  const letters = ["A", "B", "C", "D", "E", "F"];
  let correctLetter = "A";

  const options = (q.options || []).map((opt, idx) => {
    const label = opt.key || letters[idx] || String(idx + 1);
    if (
      (opt.id && opt.id === q.correctAnswerId) ||
      (opt.key && opt.key === q.correctAnswerId) ||
      (opt.text && opt.text.trim() === String(q.correctAnswerId || "").trim())
    ) {
      correctLetter = label;
    }
    return {
      id: label,
      label,
      text: opt.text || "",
    };
  });

  if (q.correctAnswerId && /^[A-F]$/i.test(q.correctAnswerId.trim())) {
    correctLetter = q.correctAnswerId.trim().toUpperCase();
  }

  // Parse structured explanation if available
  const rawExpl = q.explanation || "";
  let methodHint = "Vận dụng kiến thức lý thuyết chuẩn hóa và suy luận logic.";
  let reason = rawExpl || "Căn cứ vào dữ kiện đề bài và kiến thức trọng tâm để xác định phương án đúng.";
  const steps: string[] = [];

  const methodMatch = rawExpl.match(/\*\*Phương pháp:\*\*([\s\S]*?)(?=\*\*Lời giải chi tiết:\*\*|\*\*Kết luận:\*\*|$)/);
  if (methodMatch) {
    const m = methodMatch[1].trim();
    if (m) methodHint = m.replace(/^[-*•]\s*/, "");
  }

  const detailMatch = rawExpl.match(/\*\*Lời giải chi tiết:\*\*([\s\S]*?)(?=\*\*Kết luận:\*\*|$)/);
  if (detailMatch) {
    const lines = detailMatch[1].split("\n").map((l) => l.trim()).filter(Boolean);
    for (const l of lines) {
      steps.push(l.replace(/^[-*•]\s*/, ""));
    }
    if (steps.length > 0) {
      reason = steps.join(" ");
    }
  }

  const badge =
    subjectTab === "math"
      ? "Phần 1: Tư Duy Định Lượng"
      : subjectTab === "lit"
      ? "Phần 2: Tư Duy Định Tính"
      : subjectTab === "eng"
      ? "Phần 3: Ngoại Ngữ"
      : "Phần 3: Khoa Học";

  const indexInfo = scienceSubject
    ? `Môn: ${scienceSubject} · ${q.topic || "Kiểm tra kiến thức"} · Trắc nghiệm 4 lựa chọn`
    : `Chủ đề: ${q.topic || "Chuẩn kiến thức HSA"} · Trắc nghiệm 4 lựa chọn`;

  return {
    id: q.id,
    badge,
    indexInfo,
    subjectTab,
    scienceSubject,
    type: "mcq",
    stem: q.text,
    hasImage: !!q.imageUrl,
    imageSrc: q.imageUrl || undefined,
    imageCaption: q.imageUrl ? "Hình vẽ minh họa cho câu hỏi" : undefined,
    options,
    correctAnswer: correctLetter,
    methodHint,
    reason,
    steps: steps.length > 0 ? steps : [reason],
    trapWarning: "Đọc kĩ giả thiết và các bẫy khái niệm hoặc dấu hiệu phủ định trong câu hỏi.",
  };
}

/**
 * Deterministically resolves the daily Science question with circular fallback.
 */
export function getDailyScienceQuestion(
  dateInput: Date | string = new Date(),
  customBank?: BankQuestionSubset[]
): SampleQuestionItem {
  const bank = customBank !== undefined ? customBank : loadQuestionBankFromDisk();
  const dayNumber = getCalendarDayNumber(dateInput);
  const fallbackInfo = getScienceSubjectWithFallback(dateInput, bank);
  const activeSciSubject = fallbackInfo.subject;

  const sciCandidates = bank.filter(
    (q) =>
      q.subject &&
      q.subject.trim().toLowerCase() === activeSciSubject.trim().toLowerCase() &&
      !q.imageUrl
  );

  if (sciCandidates.length > 0) {
    const chosen = sciCandidates[Math.abs(dayNumber) % sciCandidates.length];
    return mapBankQuestionToSampleItem(chosen, "science", activeSciSubject);
  }

  return BUILTIN_SCIENCE_FALLBACKS[activeSciSubject];
}

/**
 * Deterministically selects the daily quiz questions for all 4 HSA tabs:
 * 1. Toán (Part 1)
 * 2. Ngữ văn (Part 2)
 * 3. Khoa học (Part 3 - Tuyến B1 with deterministic 5-subject rotation and fallback)
 * 4. Tiếng Anh (Part 3 - Tuyến B2)
 */
export function getDailyQuizQuestions(dateInput: Date | string = new Date()): Record<
  "math" | "lit" | "science" | "eng",
  SampleQuestionItem
> {
  const dayNumber = getCalendarDayNumber(dateInput);
  const bank = loadQuestionBankFromDisk();

  // 1. Math question selection
  const mathCandidates = bank.filter(
    (q) =>
      q.subject?.toLowerCase().includes("toán") ||
      q.section?.toLowerCase().includes("toán") ||
      q.section?.toLowerCase().includes("định lượng")
  );
  let mathItem: SampleQuestionItem;
  if (mathCandidates.length > 0) {
    const chosen = mathCandidates[Math.abs(dayNumber) % mathCandidates.length];
    mathItem = mapBankQuestionToSampleItem(chosen, "math");
  } else {
    mathItem = {
      id: "builtin-math-1",
      badge: "Phần 1: Tư Duy Định Lượng",
      indexInfo: "Câu 08 / 50 · Trắc Nghiệm 4 Lựa Chọn",
      subjectTab: "math",
      type: "mcq",
      stem: "Biết hàm số $y = \\frac{x + a}{x + 1}$ ($a$ là số thực cho trước, $a \\neq 1$) có đồ thị như hình bên. Mệnh đề nào dưới đây đúng?",
      hasImage: true,
      imageSrc: "/Images/fig_cau_0008_stem_0_431f8e.png",
      imageCaption: "Hình vẽ minh họa: Đồ thị hàm phân thức bậc nhất trên bậc nhất $y = \\frac{x + a}{x + 1}$",
      options: [
        { id: "A", label: "A", text: "$y' < 0, \\forall x \\in \\mathbb{R}$." },
        { id: "B", label: "B", text: "$y' > 0, \\forall x \\neq -1$." },
        { id: "C", label: "C", text: "$y' < 0, \\forall x \\neq -1$." },
        { id: "D", label: "D", text: "$y' > 0, \\forall x \\in \\mathbb{R}$." },
      ],
      correctAnswer: "C",
      methodHint: "Quan sát hướng đi xuống của hai nhánh đồ thị trên từng khoảng xác định. Lưu ý loại trừ giá trị gián đoạn tại tiệm cận đứng $x = -1$.",
      reason: "Quan sát hướng đi của đồ thị: Trên từng khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$, đồ thị hàm số đều đi xuống từ trái sang phải, suy ra hàm số nghịch biến trên từng khoảng xác định.",
      steps: [
        "Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{-1\\}$.",
        "Đạo hàm: $y' = \\frac{1 - a}{(x + 1)^2}$.",
        "Vì đồ thị luôn dốc xuống từ trái sang phải trên từng nhánh nên $y' < 0, \\forall x \\neq -1$.",
      ],
      trapWarning: "Học sinh thường nhầm lẫn khi ghi $y' < 0, \\forall x \\in \\mathbb{R}$. Cần nhớ hàm phân thức không xác định tại $x = -1$.",
    };
  }

  // 2. Literature question selection
  const litCandidates = bank.filter(
    (q) =>
      q.subject?.toLowerCase().includes("văn") ||
      q.subject?.toLowerCase().includes("ngữ văn") ||
      q.section?.toLowerCase().includes("định tính")
  );
  let litItem: SampleQuestionItem;
  if (litCandidates.length > 0) {
    const chosen = litCandidates[Math.abs(dayNumber) % litCandidates.length];
    litItem = mapBankQuestionToSampleItem(chosen, "lit");
  } else {
    litItem = {
      id: "builtin-lit-1",
      badge: "Phần 2: Tư Duy Định Tính",
      indexInfo: "Câu 05 / 50 · Lỗi Diễn Đạt Từ Vựng",
      subjectTab: "lit",
      type: "mcq",
      stem: "Chọn một từ/cụm từ thích hợp nhất để điền vào chỗ trống trong câu sau: *\"Chính phủ đã quyết định ban hành gói cứu trợ kinh tế khẩn cấp nhằm ______ cho các doanh nghiệp vừa và nhỏ bị ảnh hưởng nặng nề bởi thiên tai.\"*",
      hasImage: false,
      options: [
        { id: "A", label: "A", text: "tài trợ" },
        { id: "B", label: "B", text: "giúp đỡ" },
        { id: "C", label: "C", text: "hỗ trợ" },
        { id: "D", label: "D", text: "viện trợ" },
      ],
      correctAnswer: "C",
      methodHint: "Phân biệt sắc thái biểu cảm và phạm vi sử dụng của các từ đồng nghĩa/gần nghĩa trong văn bản hành chính công vụ.",
      reason: "Trong văn bản quản lý nhà nước và chính sách kinh tế công vụ, 'hỗ trợ' là thuật ngữ chính xác nhất biểu thị sự can thiệp trợ lực có mục tiêu.",
      steps: [
        "Từ 'tài trợ' thường gắn với cấp vốn không hoàn lại cho dự án, sự kiện hoặc nghiên cứu cụ thể.",
        "Từ 'viện trợ' dùng cho quan hệ ngoại giao giữa các quốc gia hoặc tổ chức quốc tế lớn.",
        "Từ 'giúp đỡ' mang sắc thái quan hệ xã hội thông thường.",
        "Do đó, 'hỗ trợ' chuẩn mực nhất trong văn cảnh kinh tế chính phủ.",
      ],
      trapWarning: "Học sinh dễ nhầm 'tài trợ' và 'giúp đỡ' là hoàn toàn tương đương mà bỏ qua tính chất tài chính đặc thù của văn bản kinh tế.",
    };
  }

  // 3. Science question selection (Deterministic rotation across 5 subjects with fallback)
  const fallbackInfo = getScienceSubjectWithFallback(dateInput, bank);
  const activeSciSubject = fallbackInfo.subject;

  const sciCandidates = bank.filter(
    (q) =>
      q.subject &&
      q.subject.trim().toLowerCase() === activeSciSubject.trim().toLowerCase() &&
      !q.imageUrl // Ensure daily quiz questions don't require missing images
  );

  let sciItem: SampleQuestionItem;
  if (sciCandidates.length > 0) {
    const chosen = sciCandidates[Math.abs(dayNumber) % sciCandidates.length];
    sciItem = mapBankQuestionToSampleItem(chosen, "science", activeSciSubject);
  } else {
    // Serve high quality built-in curated question for that subject
    sciItem = BUILTIN_SCIENCE_FALLBACKS[activeSciSubject];
  }

  // 4. English question selection
  const engCandidates = bank.filter(
    (q) =>
      q.subject?.toLowerCase().includes("tiếng anh") ||
      q.subject?.toLowerCase().includes("anh") ||
      q.section?.toLowerCase().includes("ngoại ngữ")
  );
  let engItem: SampleQuestionItem;
  if (engCandidates.length > 0) {
    const chosen = engCandidates[Math.abs(dayNumber) % engCandidates.length];
    engItem = mapBankQuestionToSampleItem(chosen, "eng");
  } else {
    engItem = {
      id: "builtin-eng-1",
      badge: "Phần 3: Ngoại Ngữ",
      indexInfo: "Câu 18 / 50 · Trắc Nghiệm Đọc Hiểu",
      subjectTab: "eng",
      type: "mcq",
      stem: "Read the sentence and determine the valid inference:\n\n*\"Although renewable energy has seen exponential growth, fossil fuels still account for over 70% of global energy consumption due to existing infrastructure inertia.\"*\n\nWhat can be inferred from the sentence?",
      hasImage: false,
      options: [
        { id: "A", label: "A", text: "Renewable energy has completely replaced fossil fuels in modern power grids." },
        { id: "B", label: "B", text: "Fossil fuels remain dominant primarily because established systems are slow to change." },
        { id: "C", label: "C", text: "Exponential growth in renewable energy has significantly reduced total global energy consumption." },
        { id: "D", label: "D", text: "Existing infrastructure has been completely updated to accommodate renewable energy sources." },
      ],
      correctAnswer: "B",
      methodHint: "Identify paraphrasing and valid deductive reasoning while eliminating absolute assertions.",
      reason: "'Existing infrastructure inertia' directly equates to established systems being slow and resistant to change, explaining why fossil fuels still account for over 70%.",
      steps: [
        "The passage states fossil fuels still account for over 70% due to 'infrastructure inertia'.",
        "Option B accurately paraphrases 'inertia' as being slow to change.",
        "Options A, C, D make extreme ungrounded assumptions contradicting the text.",
      ],
      trapWarning: "Students often get distracted by 'exponential growth' and prematurely pick A, assuming complete replacement.",
    };
  }

  return {
    math: mathItem,
    lit: litItem,
    science: sciItem,
    eng: engItem,
  };
}
