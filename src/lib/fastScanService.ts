export interface FastScanQuestion {
  id: string;
  section: "Toán học" | "Ngữ văn" | "Khoa học & Tiếng Anh";
  topic: string;
  type: "fill-in" | "mcq";
  stem: string;
  hasImage?: boolean;
  imageSrc?: string;
  imageCaption?: string;
  options?: {
    id: string;
    label: string;
    text: string;
  }[];
  correctAnswer: string;
  explanation: string;
  gapCategory: string; // Tên lỗ hổng năng lực nếu làm sai
}

export interface FastScanResult {
  score: number; // 0 - 10
  totalQuestions: number;
  projectedScoreRange: [number, number]; // [78, 85] / 150
  competencyTier: "Xuất sắc (Top 1%)" | "Khá giỏi (Top 15%)" | "Đạt chuẩn cơ sở" | "Cần bồi dưỡng nền tảng";
  identifiedGaps: string[];
  durationSeconds: number;
  questionDetails: {
    questionId: string;
    studentAnswer: string;
    isCorrect: boolean;
    correctAnswer: string;
    gapCategory: string;
  }[];
}

export const FAST_SCAN_QUESTIONS: FastScanQuestion[] = [
  {
    id: "fs-01",
    section: "Toán học",
    topic: "Hình học không gian Oxyz",
    type: "fill-in",
    stem: "Cho hình chóp $S.ABC$ có đáy là tam giác đều, $SA$ vuông góc với đáy. Thiết lập hệ trục tọa độ $Oxyz$ như hình vẽ, khi đó điểm $N \\in SA$ sao cho $SN = 2NA$ và tọa độ $N\\left(0; 2\\sqrt{3}; 1\\right)$. Biết rằng tọa độ vectơ $\\overrightarrow{SB}$ là $\\left(a; b\\sqrt{3}; c\\right)$. Giá trị biểu thức $T = a - b + 2c$ bằng bao nhiêu?",
    hasImage: true,
    imageSrc: "/Images/fig_cau_0035_stem_0_133247.png",
    imageCaption: "Khối chóp $S.ABC$ gắn hệ trục tọa độ $Oxyz$",
    correctAnswer: "-6",
    explanation: "Do $Ox \\perp Oy$ mà $A \\in Oy \\implies O$ là trung điểm $BC$. Ta có $OA = 2\\sqrt{3} \\implies BC = 4 \\implies B(-2; 0; 0)$. $SA = 3 \\implies S(0; 2\\sqrt{3}; 3) \\implies \\overrightarrow{SB} = (-2; -2\\sqrt{3}; -3) \\implies T = -2 - (-2) + 2(-3) = -6$.",
    gapCategory: "Tọa độ hóa hình không gian Oxyz"
  },
  {
    id: "fs-02",
    section: "Toán học",
    topic: "Khảo sát hàm số & Đồ thị",
    type: "mcq",
    stem: "Biết hàm số $y = \\frac{x + a}{x + 1}$ ($a$ là số thực cho trước, $a \\neq 1$) có đồ thị như trong hình bên. Mệnh đề nào dưới đây đúng?",
    hasImage: true,
    imageSrc: "/Images/fig_cau_0008_stem_0_431f8e.png",
    imageCaption: "Đồ thị hàm phân thức $y = \\frac{x + a}{x + 1}$",
    options: [
      { id: "A", label: "A", text: "$y' < 0, \\forall x \\in \\mathbb{R}$." },
      { id: "B", label: "B", text: "$y' > 0, \\forall x \\neq -1$." },
      { id: "C", label: "C", text: "$y' < 0, \\forall x \\neq -1$." },
      { id: "D", label: "D", text: "$y' > 0, \\forall x \\in \\mathbb{R}$." }
    ],
    correctAnswer: "C",
    explanation: "Đồ thị hàm số đi xuống từ trái qua phải trên từng khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$. Do tập xác định $D = \\mathbb{R} \\setminus \\{-1\\}$, ta có $y' < 0, \\forall x \\neq -1$.",
    gapCategory: "Tập xác định & Tính đơn điệu của hàm phân thức"
  },
  {
    id: "fs-03",
    section: "Toán học",
    topic: "Nguyên hàm & Tích phân",
    type: "mcq",
    stem: "Cho hàm số $f(x)$ liên tục trên $\\mathbb{R}$ thỏa mãn $\\int_0^2 f(x)\\,dx = 6$ và $\\int_2^5 f(x)\\,dx = 4$. Giá trị của tích phân $\\int_0^5 \\left[2f(x) - 3\\right]\\,dx$ bằng bao nhiêu?",
    options: [
      { id: "A", label: "A", text: "5" },
      { id: "B", label: "B", text: "15" },
      { id: "C", label: "C", text: "10" },
      { id: "D", label: "D", text: "20" }
    ],
    correctAnswer: "A",
    explanation: "Ta có $\\int_0^5 f(x)\\,dx = \\int_0^2 f(x)\\,dx + \\int_2^5 f(x)\\,dx = 6 + 4 = 10$. Do đó $\\int_0^5 [2f(x) - 3]\\,dx = 2(10) - 3(5 - 0) = 20 - 15 = 5$.",
    gapCategory: "Tính chất cơ bản của tích phân"
  },
  {
    id: "fs-04",
    section: "Toán học",
    topic: "Xác suất & Tổ hợp",
    type: "mcq",
    stem: "Một hộp chứa 5 quả cầu màu đỏ và 7 quả cầu màu xanh có kích thước giống nhau. Chọn ngẫu nhiên 3 quả cầu từ hộp. Xác suất để chọn được ít nhất 1 quả cầu màu đỏ là:",
    options: [
      { id: "A", label: "A", text: "$\\frac{37}{44}$" },
      { id: "B", label: "B", text: "$\\frac{7}{44}$" },
      { id: "C", label: "C", text: "$\\frac{5}{12}$" },
      { id: "D", label: "D", text: "$\\frac{1}{22}$" }
    ],
    correctAnswer: "A",
    explanation: "Số phần tử không gian mẫu: $n(\\Omega) = C_{12}^3 = 220$. Biến cố đối $\\overline{A}$: 'Không có quả cầu đỏ nào' (cả 3 quả đều xanh), suy ra $n(\\overline{A}) = C_7^3 = 35$. Xác suất: $P(A) = 1 - \\frac{35}{220} = 1 - \\frac{7}{44} = \\frac{37}{44}$.",
    gapCategory: "Xác suất biến cố đối"
  },
  {
    id: "fs-05",
    section: "Ngữ văn",
    topic: "Trường từ vựng & Ngữ nghĩa",
    type: "mcq",
    stem: "Chọn một từ/cụm từ mà nghĩa của nó **KHÔNG** cùng nhóm với các từ/cụm từ còn lại sau đây:",
    options: [
      { id: "A", label: "A", text: "Tài trợ." },
      { id: "B", label: "B", text: "Giúp đỡ." },
      { id: "C", label: "C", text: "Doanh thu." },
      { id: "D", label: "D", text: "Chi phí." }
    ],
    correctAnswer: "B",
    explanation: "Các từ 'tài trợ', 'doanh thu', 'chi phí' thuộc trường nghĩa kinh tế - tài chính doanh nghiệp. 'Giúp đỡ' thuộc quan hệ xã hội thông thường.",
    gapCategory: "Phân biệt trường nghĩa từ ngữ kinh tế - xã hội"
  },
  {
    id: "fs-06",
    section: "Ngữ văn",
    topic: "Phát hiện lỗi ngữ pháp & Diễn đạt",
    type: "mcq",
    stem: "Xác định câu mắc lỗi ngữ pháp hoặc lỗi diễn đạt logic trong các câu sau:",
    options: [
      { id: "A", label: "A", text: "Qua tác phẩm cho thấy tinh thần bất khuất của dân tộc Việt Nam." },
      { id: "B", label: "B", text: "Tác phẩm thể hiện tinh thần yêu nước sâu sắc của nhân dân ta." },
      { id: "C", label: "C", text: "Hình tượng người lính được khắc họa chân thực và sinh động." },
      { id: "D", label: "D", text: "Bài thơ là khúc ca hào hùng về tình yêu quê hương đất nước." }
    ],
    correctAnswer: "A",
    explanation: "Câu A thiếu chủ ngữ ngữ pháp (lỗi dùng trạng ngữ 'Qua tác phẩm' đứng đầu làm câu thiếu thành phần chính). Phải sửa lại: 'Tác phẩm cho thấy...' hoặc 'Qua tác phẩm, tác giả đã cho thấy...'.",
    gapCategory: "Lỗi câu thiếu thành phần nòng cốt"
  },
  {
    id: "fs-07",
    section: "Ngữ văn",
    topic: "Đọc hiểu văn bản thông tin",
    type: "mcq",
    stem: "Đọc đoạn văn sau và xác định luận điểm cốt lõi:\n\n*\"Nền kinh tế tuần hoàn không chỉ đơn thuần là việc tái chế rác thải, mà là sự thay đổi toàn diện từ khâu thiết kế sản phẩm, khai thác nguyên liệu nhằm kéo dài tối đa vòng đời vật liệu và triệt tiêu chất thải ngay tại nguồn phát sinh.\"*\n\nQuan điểm chính của tác giả là gì?",
    options: [
      { id: "A", label: "A", text: "Kinh tế tuần hoàn đồng nghĩa với hoạt động tái chế chất thải." },
      { id: "B", label: "B", text: "Kinh tế tuần hoàn là cuộc tái cơ cấu từ thiết kế đến sử dụng nhằm triệt tiêu chất thải." },
      { id: "C", label: "C", text: "Thiết kế sản phẩm là khâu duy nhất quyết định sự phát triển bền vững." },
      { id: "D", label: "D", text: "Khai thác nguyên liệu cần phải giảm bớt chi phí sản xuất." }
    ],
    correctAnswer: "B",
    explanation: "Đoạn văn khẳng định kinh tế tuần hoàn là sự thay đổi toàn diện (từ thiết kế đến khai thác) nhằm kéo dài vòng đời vật liệu và triệt tiêu chất thải ngay tại nguồn.",
    gapCategory: "Kỹ năng nắm bắt luận điểm chính văn bản thông tin"
  },
  {
    id: "fs-08",
    section: "Khoa học & Tiếng Anh",
    topic: "Vật lí - Hiện tượng cảm ứng điện từ",
    type: "mcq",
    stem: "Cách làm nào dưới đây có thể tạo ra dòng điện cảm ứng trong một cuộn dây dẫn kín?",
    options: [
      { id: "A", label: "A", text: "Nối hai cực của một quả pin vào hai đầu cuộn dây dẫn." },
      { id: "B", label: "B", text: "Nối hai cực của một nam châm vào hai đầu cuộn dây dẫn." },
      { id: "C", label: "C", text: "Đưa một cực của ắc quy từ ngoài vào trong lòng cuộn dây dẫn kín." },
      { id: "D", label: "D", text: "Đưa một cực của thanh nam châm từ ngoài vào trong lòng cuộn dây dẫn kín." }
    ],
    correctAnswer: "D",
    explanation: "Dòng điện cảm ứng xuất hiện trong mạch kín khi có sự biến thiên từ thông qua mạch. Chuyển động của nam châm làm thay đổi số đường sức từ qua cuộn dây.",
    gapCategory: "Quy luật cảm ứng điện từ Faraday"
  },
  {
    id: "fs-09",
    section: "Khoa học & Tiếng Anh",
    topic: "Hóa học - Tốc độ phản ứng & Cân bằng",
    type: "mcq",
    stem: "Cho cân bằng hóa học sau trong bình kín: $\\text{N}_2(k) + 3\\text{H}_2(k) \\rightleftharpoons 2\\text{NH}_3(k) \\quad (\\Delta H < 0)$. Để cân bằng chuyển dịch theo chiều thuận (tạo thêm $\\text{NH}_3$), cần thực hiện biện pháp nào sau đây?",
    options: [
      { id: "A", label: "A", text: "Tăng nhiệt độ của hệ phản ứng." },
      { id: "B", label: "B", text: "Tăng áp suất chung của hệ phản ứng." },
      { id: "C", label: "C", text: "Giảm nồng độ khí $\\text{N}_2$." },
      { id: "D", label: "D", text: "Tăng thể tích của bình phản ứng." }
    ],
    correctAnswer: "B",
    explanation: "Phản ứng thuận làm giảm số mol khí (từ 4 mol thành 2 mol). Theo nguyên lý Le Chatelier, khi tăng áp suất, cân bằng sẽ chuyển dịch theo chiều làm giảm số mol khí (chiều thuận).",
    gapCategory: "Nguyên lý chuyển dịch cân bằng Le Chatelier"
  },
  {
    id: "fs-10",
    section: "Khoa học & Tiếng Anh",
    topic: "Tiếng Anh - Đọc hiểu suy luận",
    type: "mcq",
    stem: "Read the excerpt and determine the valid inference:\n\n*\"Although renewable energy has seen exponential growth, fossil fuels still account for over 70% of global energy consumption due to existing infrastructure inertia.\"*\n\nWhat can be inferred from the sentence?",
    options: [
      { id: "A", label: "A", text: "Renewable energy has completely replaced traditional fuels." },
      { id: "B", label: "B", text: "Transitioning away from fossil fuels faces structural obstacles." },
      { id: "C", label: "C", text: "Infrastructure plays no role in global energy adoption." },
      { id: "D", label: "D", text: "Governments have halted renewable energy investments." }
    ],
    correctAnswer: "B",
    explanation: "Cụm 'infrastructure inertia' chỉ sức ì của hạ tầng có sẵn, chứng minh quá trình chuyển đổi năng lượng gặp rào cản mang tính cấu trúc (structural obstacles).",
    gapCategory: "Kỹ năng suy luận ngữ cảnh tiếng Anh học thuật"
  }
];

export function evaluateFastScan(
  answers: Record<string, string>,
  durationSeconds: number
): FastScanResult {
  let score = 0;
  const gaps: string[] = [];
  const questionDetails = FAST_SCAN_QUESTIONS.map((q) => {
    const studentAns = (answers[q.id] || "").trim();
    const isCorrect = studentAns.toLowerCase() === q.correctAnswer.toLowerCase();
    if (isCorrect) {
      score++;
    } else {
      gaps.push(q.gapCategory);
    }
    return {
      questionId: q.id,
      studentAnswer: studentAns,
      isCorrect,
      correctAnswer: q.correctAnswer,
      gapCategory: q.gapCategory,
    };
  });

  // Calculate projected range on 150-point HSA scale
  let projectedRange: [number, number];
  let tier: FastScanResult["competencyTier"];

  if (score >= 9) {
    projectedRange = [108, 125];
    tier = "Xuất sắc (Top 1%)";
  } else if (score >= 7) {
    projectedRange = [92, 107];
    tier = "Khá giỏi (Top 15%)";
  } else if (score >= 5) {
    projectedRange = [78, 91];
    tier = "Đạt chuẩn cơ sở";
  } else {
    projectedRange = [58, 77];
    tier = "Cần bồi dưỡng nền tảng";
  }

  // Deduplicate and select top 2 key gaps
  const uniqueGaps = Array.from(new Set(gaps)).slice(0, 2);
  if (uniqueGaps.length === 0) {
    uniqueGaps.push("Tối ưu hóa thời gian giải câu phân loại cao 90 giây");
  }

  return {
    score,
    totalQuestions: FAST_SCAN_QUESTIONS.length,
    projectedScoreRange: projectedRange,
    competencyTier: tier,
    identifiedGaps: uniqueGaps,
    durationSeconds,
    questionDetails,
  };
}
