/**
 * HSA Comprehensive Competency Taxonomy Registry (Phase 3 & Expansion)
 * Maps competencies across Quantitative, Qualitative, Science, and English.
 */
import { HsaSkill } from "@/types/skills";

export const HSA_ALL_SKILLS: HsaSkill[] = [
  // ==========================================
  // 1. TƯ DUY ĐỊNH LƯỢNG (HSA Quantitative)
  // ==========================================
  {
    id: "QUANT_FUNC_MONOTONICITY",
    code: "HSA_MATH_01",
    domain: "quantitative",
    topic: "Hàm số & Đồ thị",
    subtopic: "Tính đơn điệu",
    name: "Xét tính đồng biến, nghịch biến của hàm số",
    description: "Xác định khoảng đồng biến, nghịch biến của hàm số qua bảng biến thiên, đồ thị hoặc đạo hàm.",
    level: 1,
    prerequisites: [],
    commonTraps: [
      "Nhầm lẫn giữa dấu phẩy (,) và kí hiệu hợp (\\cup) khi kết luận khoảng đồng biến",
      "Quên xét điều kiện xác định của hàm phân thức $y = \\frac{ax+b}{cx+d}$",
    ],
    solvingStrategy: "Tìm TXĐ, tính $y'$, giải nghiệm $y'=0$, lập bảng xét dấu đạo hàm.",
    estimatedTimeSec: 60,
  },
  {
    id: "QUANT_FUNC_EXTREMA",
    code: "HSA_MATH_02",
    domain: "quantitative",
    topic: "Hàm số & Đồ thị",
    subtopic: "Cực trị",
    name: "Tìm cực trị của hàm số và điểm cực trị của đồ thị",
    description: "Nhận biết và tính toán cực đại, cực tiểu, phân biệt điểm cực trị của hàm số vs điểm cực trị của đồ thị.",
    level: 2,
    prerequisites: ["QUANT_FUNC_MONOTONICITY"],
    commonTraps: [
      "Nhầm giữa 'giá trị cực trị' ($y$) và 'điểm cực trị của hàm số' ($x$)",
      "Đồ thị hàm số $y=f'(x)$ nhưng lại nhìn nhầm thành đồ thị $y=f(x)$",
    ],
    solvingStrategy: "Đổi dấu của đạo hàm từ dương sang âm là cực đại, từ âm sang dương là cực tiểu.",
    estimatedTimeSec: 75,
  },
  {
    id: "QUANT_FUNC_MINMAX",
    code: "HSA_MATH_03",
    domain: "quantitative",
    topic: "Hàm số & Đồ thị",
    subtopic: "Giá trị lớn nhất, nhỏ nhất",
    name: "Tìm Max - Min của hàm số trên đoạn và trên tập xác định",
    description: "Xác định GTLN, GTNN của hàm đa thức, lượng giác, phân thức trên miền đóng $[a; b]$.",
    level: 2,
    prerequisites: ["QUANT_FUNC_EXTREMA"],
    commonTraps: [
      "Quên so sánh giá trị tại hai đầu mút đoạn $[a; b]$",
      "Sử dụng Casio Table bước nhảy (Step) quá lớn làm sót điểm cực trị thực sự",
    ],
    solvingStrategy: "Tính đạo hàm, lấy các nghiệm thuộc $[a; b]$, tính giá trị tại các nghiệm và hai đầu mút rồi so sánh.",
    estimatedTimeSec: 75,
  },
  {
    id: "QUANT_FUNC_DERIV_GRAPH",
    code: "HSA_MATH_04",
    domain: "quantitative",
    topic: "Hàm số & Đồ thị",
    subtopic: "Đồ thị đạo hàm & Hàm hợp",
    name: "Đọc đồ thị đạo hàm f'(x) và khảo sát hàm hợp g(x) = f(u(x))",
    description: "Phân tích đồ thị của hàm số đạo hàm bậc nhất để suy ra đơn điệu, cực trị của hàm liên kết hoặc hàm hợp.",
    level: 4,
    prerequisites: ["QUANT_FUNC_EXTREMA"],
    commonTraps: [
      "Nhầm điểm giao với trục hoành của $f'(x)$ thành cực trị của $f'(x)$ thay vì cực trị của $f(x)$",
      "Quên nhân thêm hệ số $u'(x)$ khi tính đạo hàm của hàm hợp $g'(x) = u'(x) \\cdot f'(u(x))$",
    ],
    solvingStrategy: "Viết biểu thức đạo hàm $g'(x)$, xét dấu từng thừa số hoặc vẽ trục xét dấu bội chẵn/bội lẻ.",
    estimatedTimeSec: 120,
  },
  {
    id: "QUANT_FUNC_ASYMPTOTE",
    code: "HSA_MATH_05",
    domain: "quantitative",
    topic: "Hàm số & Đồ thị",
    subtopic: "Đường tiệm cận",
    name: "Xác định đường tiệm cận đứng, tiệm cận ngang và tiệm cận xiên",
    description: "Tìm số lượng đường tiệm cận của đồ thị hàm phân thức chứa căn hoặc đa thức.",
    level: 2,
    prerequisites: ["QUANT_FUNC_MONOTONICITY"],
    commonTraps: [
      "Nghiệm của mẫu số làm triệt tiêu với tử số (nghiệm kép hoặc nghiệm đơn) không còn là tiệm cận đứng",
      "Quên tính giới hạn khi $x \\to -\\infty$ với hàm chứa dấu căn bậc hai",
    ],
    solvingStrategy: "Bấm máy tính $\\lim$ với $x = \\pm 10^{10}$ (ngang) và $x = x_0 \\pm 10^{-6}$ (đứng).",
    estimatedTimeSec: 75,
  },
  {
    id: "QUANT_EXP_LOG_EQUATION",
    code: "HSA_MATH_06",
    domain: "quantitative",
    topic: "Mũ & Logarit",
    subtopic: "Phương trình - Bất phương trình",
    name: "Giải phương trình, bất phương trình mũ và logarit",
    description: "Đưa về cùng cơ số, đặt ẩn phụ, hoặc đánh giá phương trình mũ - logarit.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Quên đặt điều kiện biểu thức dưới dấu logarit phải dương ($f(x) > 0$)",
      "Bất phương trình có cơ số $0 < a < 1$ nhưng quên đảo chiều bất đẳng thức",
    ],
    solvingStrategy: "Đặt điều kiện xác định trước tiên! Quy về cùng cơ số hoặc đặt ẩn phụ $t = a^x$ ($t > 0$).",
    estimatedTimeSec: 80,
  },
  {
    id: "QUANT_INTEGRAL_BASIC",
    code: "HSA_MATH_07",
    domain: "quantitative",
    topic: "Tích phân & Ứng dụng",
    subtopic: "Nguyên hàm - Tích phân cơ bản",
    name: "Tính nguyên hàm và tích phân bằng định nghĩa, đổi biến và từng phần",
    description: "Áp dụng bảng nguyên hàm cơ bản, phương pháp đổi biến số $u(x)$ và tích phân từng phần $\\int u dv$.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Quên đổi cận khi dùng phương pháp đổi biến số trong tích phân",
      "Sai dấu trong công thức tích phân từng phần: $\\int u dv = uv - \\int v du$",
    ],
    solvingStrategy: "Ưu tiên thứ tự chọn $u$ trong tích phân từng phần: 'Nhất lô, nhì đa, tam lượng, tứ mũ'.",
    estimatedTimeSec: 90,
  },
  {
    id: "QUANT_INTEGRAL_AREA_VOLUME",
    code: "HSA_MATH_08",
    domain: "quantitative",
    topic: "Tích phân & Ứng dụng",
    subtopic: "Ứng dụng hình học",
    name: "Tính diện tích hình phẳng và thể tích khối tròn xoay",
    description: "Xác định công thức diện tích $S = \\int |f(x) - g(x)| dx$ và thể tích $V = \\pi \\int f^2(x) dx$.",
    level: 3,
    prerequisites: ["QUANT_INTEGRAL_BASIC"],
    commonTraps: [
      "Quên nhân $\\pi$ trong công thức thể tích tròn xoay $V = \\pi \\int [f(x)]^2 dx$",
      "Quên lấy dấu trị tuyệt đối khi hai đồ thị cắt nhau tại nhiều điểm trong đoạn tính diện tích",
    ],
    solvingStrategy: "Tìm hoành độ giao điểm, phác thảo hình dạng tương đối hoặc chia khoảng phá trị tuyệt đối.",
    estimatedTimeSec: 100,
  },
  {
    id: "QUANT_OXYZ_BASIC",
    code: "HSA_MATH_09",
    domain: "quantitative",
    topic: "Hình học Oxyz",
    subtopic: "Tọa độ điểm & Vectơ",
    name: "Tọa độ vectơ, điểm, phương trình mặt phẳng và đường thẳng cơ bản",
    description: "Xác định vectơ chỉ phương, vectơ pháp tuyến, viết phương trình đường thẳng và mặt phẳng.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Nhầm lẫn giữa vectơ pháp tuyến của mặt phẳng và vectơ chỉ phương của đường thẳng",
      "Quên đổi dấu khi chuyển từ dạng chính tắc $\\frac{x-x_0}{a}$ sang tọa độ điểm đi qua $(x_0; y_0; z_0)$",
    ],
    solvingStrategy: "Xác định rõ yếu tố đi qua (điểm) và yếu tố định hướng (VTPT hoặc VTCP).",
    estimatedTimeSec: 75,
  },
  {
    id: "QUANT_OXYZ_DISTANCE_ANGLE",
    code: "HSA_MATH_10",
    domain: "quantitative",
    topic: "Hình học Oxyz",
    subtopic: "Góc & Khoảng cách",
    name: "Tính góc và khoảng cách trong không gian Oxyz",
    description: "Khoảng cách từ điểm đến mặt phẳng, khoảng cách giữa 2 đường chéo nhau, góc giữa đường và mặt.",
    level: 3,
    prerequisites: ["QUANT_OXYZ_BASIC"],
    commonTraps: [
      "Góc giữa đường thẳng và mặt phẳng dùng hàm $\\sin$, góc giữa 2 mặt phẳng dùng hàm $\\cos$",
    ],
    solvingStrategy: "Áp dụng chính xác công thức tọa độ. Tận dụng Casio Vector mode.",
    estimatedTimeSec: 110,
  },
  {
    id: "QUANT_OXYZ_SPHERE",
    code: "HSA_MATH_11",
    domain: "quantitative",
    topic: "Hình học Oxyz",
    subtopic: "Mặt cầu",
    name: "Phương trình mặt cầu và bài toán tương giao với mặt phẳng, đường thẳng",
    description: "Tìm tâm, bán kính mặt cầu $(S)$, lập phương trình mặt cầu tiếp xúc mặt phẳng hoặc cắt mặt phẳng tạo đường tròn.",
    level: 3,
    prerequisites: ["QUANT_OXYZ_BASIC", "QUANT_OXYZ_DISTANCE_ANGLE"],
    commonTraps: [
      "Phương trình tổng quát $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ có $R = \\sqrt{a^2+b^2+c^2-d}$, hay quên dấu trừ trước $d$",
    ],
    solvingStrategy: "$R^2 = d^2 + r^2$.",
    estimatedTimeSec: 100,
  },
  {
    id: "QUANT_COMBINATORICS",
    code: "HSA_MATH_12",
    domain: "quantitative",
    topic: "Xác suất & Tổ hợp",
    subtopic: "Tổ hợp - Chỉnh hợp",
    name: "Quy tắc đếm, hoán vị, chỉnh hợp, tổ hợp và nhị thức Newton",
    description: "Phân biệt khi nào dùng $A_n^k$ (có thứ tự) và khi nào dùng $C_n^k$ (không phân biệt thứ tự).",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Dùng nhầm tổ hợp $C_n^k$ thay vì chỉnh hợp $A_n^k$",
    ],
    solvingStrategy: "Có thứ tự -> Chỉnh hợp; Không thứ tự -> Tổ hợp.",
    estimatedTimeSec: 85,
  },
  {
    id: "QUANT_PROBABILITY",
    code: "HSA_MATH_13",
    domain: "quantitative",
    topic: "Xác suất & Tổ hợp",
    subtopic: "Xác suất cổ điển & biến cố đối",
    name: "Tính xác suất biến cố và phương pháp biến cố đối",
    description: "Tính không gian mẫu $n(\\Omega)$, số kết quả thuận lợi $n(A)$, và $P(A) = 1 - P(\\bar{A})$.",
    level: 3,
    prerequisites: ["QUANT_COMBINATORICS"],
    commonTraps: [
      "Quên dùng biến cố đối khi gặp cụm từ 'có ít nhất một'",
    ],
    solvingStrategy: "Khi có 'ít nhất 1', ưu tiên biến cố đối $P(A) = 1 - P(\\bar{A})$.",
    estimatedTimeSec: 90,
  },
  {
    id: "QUANT_PROGRESSIONS",
    code: "HSA_MATH_14",
    domain: "quantitative",
    topic: "Dãy số & Cấp số",
    subtopic: "Cấp số cộng & Cấp số nhân",
    name: "Số hạng tổng quát và tổng n số hạng của CSC, CSN",
    description: "Công thức $u_n = u_1 + (n-1)d$, $S_n = \\frac{n(u_1+u_n)}{2}$, $u_n = u_1 \\cdot q^{n-1}$.",
    level: 2,
    prerequisites: [],
    commonTraps: ["Nhầm số số hạng là $n-1$ thay vì $n$"],
    solvingStrategy: "Xác định rõ $u_1$ và công sai $d$ hoặc công bội $q$.",
    estimatedTimeSec: 75,
  },
  {
    id: "QUANT_CASIO_SPEED",
    code: "HSA_MATH_15",
    domain: "quantitative",
    topic: "Kỹ năng Casio & Tối ưu thời gian",
    subtopic: "Bấm máy & Loại trừ",
    name: "Kỹ năng Casio tốc độ cao và ước lượng loại trừ nghiệm vô lý",
    description: "Sử dụng Table, Solve, tích phân số, giải hệ nhanh để tiết kiệm thời gian.",
    level: 2,
    prerequisites: [],
    commonTraps: ["Máy đang ở chế độ Deg nhưng đề bài cho góc Radian"],
    solvingStrategy: "Luôn kiểm tra góc Radian. Thử các giá trị đặc biệt hoặc thay ngược 4 đáp án.",
    estimatedTimeSec: 45,
  },

  // ==========================================
  // 2. TƯ DUY ĐỊNH TÍNH (HSA Qualitative / Ngữ văn)
  // ==========================================
  {
    id: "QUAL_READING_COMPREHENSION",
    code: "HSA_LIT_01",
    domain: "qualitative",
    topic: "Đọc hiểu Ngữ liệu",
    name: "Đọc hiểu văn bản văn học và văn bản thông tin",
    description: "Xác định nội dung chính, phong cách ngôn ngữ, phương thức biểu đạt và thông điệp văn bản.",
    level: 2,
    prerequisites: [],
    commonTraps: ["Suy diễn quá đà không dựa trên chi tiết trong văn bản"],
    solvingStrategy: "Đọc lướt nắm ý chính, đối chiếu trực tiếp từ khóa từ câu hỏi vào ngữ liệu.",
    estimatedTimeSec: 70,
  },
  {
    id: "QUAL_RHETORIC_DEVICES",
    code: "HSA_LIT_02",
    domain: "qualitative",
    topic: "Tiếng Việt & Tu từ",
    name: "Nhận biết và phân tích tác dụng của biện pháp tu từ",
    description: "So sánh, ẩn dụ, hoán dụ, điệp từ, nói quá, nói giảm nói tránh trong ngữ cảnh.",
    level: 2,
    prerequisites: ["QUAL_READING_COMPREHENSION"],
    commonTraps: ["Nhầm lẫn giữa ẩn dụ (dựa trên nét tương đồng) và hoán dụ (dựa trên nét tương cận)"],
    solvingStrategy: "Xác định từ ngữ mang nghĩa chuyển và mối liên hệ giữa cái được biểu đạt và cái biểu đạt.",
    estimatedTimeSec: 60,
  },
  {
    id: "QUAL_GRAMMAR_SYNTAX",
    code: "HSA_LIT_03",
    domain: "qualitative",
    topic: "Ngữ pháp & Lỗi diễn đạt",
    name: "Phát hiện và sửa lỗi câu, dùng từ, logic tiếng Việt",
    description: "Phát hiện câu thiếu chủ ngữ - vị ngữ, câu sai logic, lỗi kết hợp từ không chuẩn.",
    level: 3,
    prerequisites: [],
    commonTraps: ["Nhầm lẫn thành phần trạng ngữ đứng đầu câu thành chủ ngữ"],
    solvingStrategy: "Phân tích cấu trúc ngữ pháp C - V của câu, kiểm tra quan hệ ngữ nghĩa giữa các vế.",
    estimatedTimeSec: 65,
  },

  // ==========================================
  // 3. PHẦN KHOA HỌC (HSA Science / Lý - Hóa - Sinh - Sử - Địa)
  // ==========================================
  {
    id: "SCI_PHYSICS",
    code: "HSA_SCI_PHYS",
    domain: "science",
    topic: "Vật lí",
    name: "Kiến thức Vật lí đại cương và thực nghiệm",
    description: "Dao động cơ, sóng cơ, dòng điện xoay chiều, sóng ánh sáng và vật lí hạt nhân.",
    level: 3,
    prerequisites: [],
    commonTraps: ["Sai lệch đơn vị đo (cm vs m, ms vs s)"],
    solvingStrategy: "Đổi đơn vị chuẩn SI trước khi thay số vào công thức.",
    estimatedTimeSec: 80,
  },
  {
    id: "SCI_CHEMISTRY",
    code: "HSA_SCI_CHEM",
    domain: "science",
    topic: "Hóa học",
    name: "Kiến thức Hóa học vô cơ và hữu cơ thực tiễn",
    description: "Phản ứng oxi hóa - khử, polime, este - lipit, kim loại kiềm, nhôm, sắt.",
    level: 3,
    prerequisites: [],
    commonTraps: ["Quên cân bằng số electron nhường - nhận trong định luật bảo toàn e"],
    solvingStrategy: "Bảo toàn khối lượng, bảo toàn electron và bảo toàn nguyên tố.",
    estimatedTimeSec: 80,
  },
  {
    id: "SCI_BIOLOGY",
    code: "HSA_SCI_BIO",
    domain: "science",
    topic: "Sinh học",
    name: "Di truyền, biến dị, tiến hóa và sinh thái học",
    description: "Cơ chế di truyền cấp phân tử, quy luật Menđen, phả hệ và cân bằng hệ sinh thái.",
    level: 3,
    prerequisites: [],
    commonTraps: ["Nhầm giữa tần số alen và thành phần kiểu gen"],
    solvingStrategy: "Viết sơ đồ lai, sử dụng công thức quần thể ngẫu phối Hardy-Weinberg.",
    estimatedTimeSec: 75,
  },
  {
    id: "SCI_HISTORY",
    code: "HSA_SCI_HIST",
    domain: "science",
    topic: "Lịch sử",
    name: "Lịch sử Việt Nam và Lịch sử thế giới cận - hiện đại",
    description: "Cách mạng tháng Tám 1945, hai cuộc kháng chiến chống Pháp - Mỹ, quan hệ quốc tế.",
    level: 2,
    prerequisites: [],
    commonTraps: ["Nhầm lẫn mốc thời gian và ý nghĩa quyết định của các chiến dịch"],
    solvingStrategy: "Nhớ theo sơ đồ tiến trình lịch sử và nguyên nhân - kết quả - ý nghĩa.",
    estimatedTimeSec: 60,
  },
  {
    id: "SCI_GEOGRAPHY",
    code: "HSA_SCI_GEO",
    domain: "science",
    topic: "Địa lí",
    name: "Địa lí tự nhiên, dân cư và kinh tế các vùng Việt Nam",
    description: "Khí hậu nhiệt đới ẩm gió mùa, chuyển dịch cơ cấu kinh tế, thế mạnh kinh tế vùng.",
    level: 2,
    prerequisites: [],
    commonTraps: ["Đọc nhầm biểu đồ hoặc Atlat Địa lí"],
    solvingStrategy: "Bám sát từ khóa vùng kinh tế và các thế mạnh tự nhiên.",
    estimatedTimeSec: 60,
  },

  // ==========================================
  // 4. TIẾNG ANH (HSA English)
  // ==========================================
  {
    id: "ENG_GRAMMAR_VOCAB",
    code: "HSA_ENG_01",
    domain: "english",
    topic: "Tiếng Anh",
    name: "Ngữ pháp, từ vựng và đọc hiểu tiếng Anh chuẩn HSA",
    description: "Thì của động từ, mệnh đề quan hệ, câu điều kiện, cấu trúc đảo ngữ, từ đồng nghĩa/trái nghĩa.",
    level: 2,
    prerequisites: [],
    commonTraps: ["Nhầm lẫn thì quá khứ hoàn thành và quá khứ đơn trong mệnh đề chỉ thời gian"],
    solvingStrategy: "Xác định từ khóa thời gian (signals) và cấu trúc câu chủ vị trước khi chọn đáp án.",
    estimatedTimeSec: 50,
  },
];

export const HSA_QUANT_SKILLS = HSA_ALL_SKILLS;

/**
 * Skill Registry Lookup Map
 */
const skillMap = new Map<string, HsaSkill>(HSA_ALL_SKILLS.map((s) => [s.id, s]));

export function getSkillById(id: string): HsaSkill | undefined {
  return skillMap.get(id);
}

export function getAllSkills(): HsaSkill[] {
  return HSA_ALL_SKILLS;
}

export function getSkillsByTopic(topic: string): HsaSkill[] {
  return HSA_ALL_SKILLS.filter((s) => s.topic.toLowerCase().includes(topic.toLowerCase()));
}

/**
 * Lấy toàn bộ cây kỹ năng tiền đề (Prerequisites DAG)
 */
export function getPrerequisiteTree(skillId: string): HsaSkill[] {
  const result: HsaSkill[] = [];
  const visited = new Set<string>();

  function traverse(id: string) {
    if (visited.has(id)) return;
    visited.add(id);

    const skill = skillMap.get(id);
    if (!skill) return;

    for (const preId of skill.prerequisites) {
      traverse(preId);
      const preSkill = skillMap.get(preId);
      if (preSkill && !result.some((s) => s.id === preSkill.id)) {
        result.push(preSkill);
      }
    }
  }

  traverse(skillId);
  return result;
}

/**
 * Heuristic tagger: Tự động phân tích nội dung câu hỏi và môn học để gán mã kỹ năng năng lực HSA
 */
export function inferSkillForQuestion(q: { text: string; subject?: string }): string | undefined {
  const text = (q.text || "").toLowerCase();
  const sub = (q.subject || "").toLowerCase();

  // 1. Phân loại theo Môn học trước (Subject-first dispatch)
  if (sub.includes("văn") || sub.includes("tiếng việt") || sub.includes("định tính") || sub.includes("van-hoc") || sub.includes("van")) {
    if (text.includes("tu từ") || text.includes("hoán dụ") || text.includes("ẩn dụ") || text.includes("so sánh") || text.includes("nhân hóa")) {
      return "QUAL_RHETORIC_DEVICES";
    }
    if (text.includes("lỗi") || text.includes("sai ngữ pháp") || text.includes("câu nào sau đây đúng") || text.includes("câu nào sau đây sai")) {
      return "QUAL_GRAMMAR_SYNTAX";
    }
    return "QUAL_READING_COMPREHENSION";
  }

  if (sub.includes("lý") || sub.includes("vật lý")) return "SCI_PHYSICS";
  if (sub.includes("hóa") || sub.includes("hóa học")) return "SCI_CHEMISTRY";
  if (sub.includes("sinh") || sub.includes("sinh học")) return "SCI_BIOLOGY";
  if (sub.includes("sử") || sub.includes("lịch sử")) return "SCI_HISTORY";
  if (sub.includes("địa") || sub.includes("địa lí") || sub.includes("địa lý")) return "SCI_GEOGRAPHY";
  if (sub.includes("anh") || sub.includes("english")) return "ENG_GRAMMAR_VOCAB";

  // 2. Phân loại Toán học / Định lượng
  if (
    text.includes("oxzy") ||
    text.includes("oxyz") ||
    text.includes("mặt cầu") ||
    text.includes("mặt phẳng") ||
    text.includes("vectơ") ||
    text.includes("tọa độ")
  ) {
    if (text.includes("mặt cầu") || text.includes("bán kính r")) return "QUANT_OXYZ_SPHERE";
    if (text.includes("khoảng cách") || text.includes("góc")) return "QUANT_OXYZ_DISTANCE_ANGLE";
    return "QUANT_OXYZ_BASIC";
  }

  if (
    text.includes("tích phân") ||
    text.includes("nguyên hàm") ||
    text.includes("\\int") ||
    text.includes("diện tích hình phẳng") ||
    text.includes("tròn xoay")
  ) {
    if (text.includes("diện tích") || text.includes("thể tích") || text.includes("tròn xoay")) return "QUANT_INTEGRAL_AREA_VOLUME";
    return "QUANT_INTEGRAL_BASIC";
  }

  if (text.includes("xác suất") || text.includes("biến cố")) return "QUANT_PROBABILITY";
  if (text.includes("chỉnh hợp") || text.includes("tổ hợp") || text.includes("có bao nhiêu cách") || text.includes("chọn ngẫu nhiên")) return "QUANT_COMBINATORICS";

  if (text.includes("log") || text.includes("ln") || text.includes("mũ") || text.includes("e^") || /2\^x|3\^x|10\^x/.test(text)) {
    return "QUANT_EXP_LOG_EQUATION";
  }

  if (text.includes("cấp số cộng") || text.includes("cấp số nhân") || text.includes("lãi suất") || text.includes("dãy số")) {
    return "QUANT_PROGRESSIONS";
  }

  if (text.includes("f'(x)") || text.includes("đồ thị hàm số y = f'(x)") || text.includes("hàm số g(x) = f(")) return "QUANT_FUNC_DERIV_GRAPH";
  if (text.includes("giá trị lớn nhất") || text.includes("giá trị nhỏ nhất") || text.includes("max") || text.includes("min")) return "QUANT_FUNC_MINMAX";
  if (text.includes("cực đại") || text.includes("cực tiểu") || text.includes("cực trị")) return "QUANT_FUNC_EXTREMA";
  if (text.includes("tiệm cận đứng") || text.includes("tiệm cận ngang") || text.includes("tiệm cận")) return "QUANT_FUNC_ASYMPTOTE";
  if (text.includes("đồng biến") || text.includes("nghịch biến") || text.includes("đơn điệu")) return "QUANT_FUNC_MONOTONICITY";

  return undefined;
}
