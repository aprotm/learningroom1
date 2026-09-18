/**
 * HSA Quantitative Skill Taxonomy Registry (Phase 3)
 * Maps competencies, dependencies, traps, and solving strategies.
 */
import { HsaSkill } from "@/types/skills";
import { BankQuestion } from "@/types/questionBank";

export const HSA_QUANT_SKILLS: HsaSkill[] = [
  // 1. Hàm số & Đồ thị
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

  // 2. Mũ & Logarit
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

  // 3. Tích phân & Ứng dụng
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

  // 4. Hình học không gian & Oxyz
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
    solvingStrategy: "Xác định rõ yếu tố đi qua (điểm) và yếu tố định hướng (VTPT hoặc VTCP). Tích có hướng để tìm vectơ vuông góc chung.",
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
      "Góc giữa đường thẳng và mặt phẳng dùng hàm $\\sin$, trong khi góc giữa 2 mặt phẳng hoặc 2 đường thẳng dùng hàm $\\cos$",
      "Sai công thức khoảng cách giữa 2 đường thẳng chéo nhau: $d = \\frac{|[\\vec{u}_1, \\vec{u}_2] \\cdot \\vec{AB}|}{|[\\vec{u}_1, \\vec{u}_2]|}$",
    ],
    solvingStrategy: "Áp dụng chính xác công thức tọa độ. Tận dụng Casio Vector mode (Menu 5 trên 580VNX/880BTG) để tính tích có hướng.",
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
    solvingStrategy: "Mối liên hệ tương giao: $R^2 = d^2 + r^2$ trong đó $d$ là khoảng cách từ tâm mặt cầu đến mặt phẳng, $r$ là bán kính đường tròn giao tuyến.",
    estimatedTimeSec: 100,
  },

  // 5. Xác suất - Thống kê - Tổ hợp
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
      "Dùng nhầm tổ hợp $C_n^k$ thay vì chỉnh hợp $A_n^k$ trong bài toán xếp hàng hoặc lập số tự nhiên",
      "Đếm trùng lặp (double counting) khi phân chia trường hợp không rời nhau",
    ],
    solvingStrategy: "Tư duy: Nếu hoán đổi vị trí mà sinh ra kết quả mới thì dùng Chỉnh hợp; nếu hoán đổi vị trí kết quả không đổi thì dùng Tổ hợp.",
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
      "Quên dùng biến cố đối khi gặp cụm từ 'có ít nhất một', dẫn đến chia quá nhiều trường hợp phức tạp",
      "Tính sai số phần tử của không gian mẫu $\\Omega$",
    ],
    solvingStrategy: "Khi đề bài hỏi 'có ít nhất 1', 90% nên sử dụng biến cố đối $\\bar{A}$ để tính nhanh: $P(A) = 1 - P(\\bar{A})$.",
    estimatedTimeSec: 90,
  },

  // 6. Dãy số & Cấp số & Toán thực tế
  {
    id: "QUANT_PROGRESSIONS",
    code: "HSA_MATH_14",
    domain: "quantitative",
    topic: "Dãy số & Cấp số",
    subtopic: "Cấp số cộng & Cấp số nhân",
    name: "Số hạng tổng quát và tổng n số hạng của CSC, CSN",
    description: "Công thức $u_n = u_1 + (n-1)d$, $S_n = \\frac{n(u_1+u_n)}{2}$, $u_n = u_1 \\cdot q^{n-1}$, bài toán tài chính/lãi suất.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Nhầm số số hạng là $n-1$ thay vì $n$",
      "Áp dụng sai công thức lãi kép định kỳ vs gửi tiền đều đặn hàng tháng",
    ],
    solvingStrategy: "Xác định rõ $u_1$ và công sai $d$ hoặc công bội $q$. Dùng công thức tổng $S_n$ chính xác.",
    estimatedTimeSec: 75,
  },

  // 7. Kỹ năng Casio & Ước lượng
  {
    id: "QUANT_CASIO_SPEED",
    code: "HSA_MATH_15",
    domain: "quantitative",
    topic: "Kỹ năng Casio & Tối ưu thời gian",
    subtopic: "Bấm máy & Loại trừ",
    name: "Kỹ năng Casio tốc độ cao và ước lượng loại trừ nghiệm vô lý",
    description: "Sử dụng Table (Menu 8), Solve (Shift Solve), tích phân số, giải hệ nhanh để tiết kiệm 50% thời gian thi.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Máy đang ở chế độ Deg nhưng đề bài cho góc Radian làm sai toàn bộ kết quả lượng giác",
      "Shift Solve chỉ tìm được 1 nghiệm gần điểm đoán và bỏ sót nghiệm cần tìm",
    ],
    solvingStrategy: "Luôn kiểm tra góc Radian trước khi bấm. Thử các giá trị đặc biệt $x = 0, 1, 2$ hoặc thay ngược 4 đáp án.",
    estimatedTimeSec: 45,
  },
];

/**
 * Skill Registry Lookup Map
 */
const skillMap = new Map<string, HsaSkill>(HSA_QUANT_SKILLS.map((s) => [s.id, s]));

export function getSkillById(id: string): HsaSkill | undefined {
  return skillMap.get(id);
}

export function getAllSkills(): HsaSkill[] {
  return HSA_QUANT_SKILLS;
}

export function getSkillsByTopic(topic: string): HsaSkill[] {
  return HSA_QUANT_SKILLS.filter((s) => s.topic.toLowerCase().includes(topic.toLowerCase()));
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
 * Heuristic tagger: Tự động phân tích nội dung câu hỏi để gán mã kỹ năng năng lực HSA
 */
export function inferSkillForQuestion(q: { text: string; subject?: string }): string | undefined {
  const text = (q.text || "").toLowerCase();

  // 1. Oxyz
  if (text.includes("oxzy") || text.includes("oxyz") || text.includes("mặt cầu") || text.includes("mặt phẳng") || text.includes("vectơ") || text.includes("tọa độ")) {
    if (text.includes("mặt cầu") || text.includes("bán kính r")) return "QUANT_OXYZ_SPHERE";
    if (text.includes("khoảng cách") || text.includes("góc")) return "QUANT_OXYZ_DISTANCE_ANGLE";
    return "QUANT_OXYZ_BASIC";
  }

  // 2. Tích phân & diện tích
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

  // 3. Xác suất & tổ hợp
  if (text.includes("xác suất") || text.includes("biến cố")) return "QUANT_PROBABILITY";
  if (text.includes("chỉnh hợp") || text.includes("tổ hợp") || text.includes("có bao nhiêu cách") || text.includes("chọn ngẫu nhiên")) return "QUANT_COMBINATORICS";

  // 4. Mũ & logarit
  if (text.includes("log") || text.includes("ln") || text.includes("mũ") || text.includes("e^") || /2\^x|3\^x|10\^x/.test(text)) {
    return "QUANT_EXP_LOG_EQUATION";
  }

  // 5. Cấp số & tài chính
  if (text.includes("cấp số cộng") || text.includes("cấp số nhân") || text.includes("lãi suất") || text.includes("dãy số")) {
    return "QUANT_PROGRESSIONS";
  }

  // 6. Hàm số & Đồ thị
  if (text.includes("f'(x)") || text.includes("đồ thị hàm số y = f'(x)") || text.includes("hàm số g(x) = f(")) return "QUANT_FUNC_DERIV_GRAPH";
  if (text.includes("giá trị lớn nhất") || text.includes("giá trị nhỏ nhất") || text.includes("max") || text.includes("min")) return "QUANT_FUNC_MINMAX";
  if (text.includes("cực đại") || text.includes("cực tiểu") || text.includes("cực trị")) return "QUANT_FUNC_EXTREMA";
  if (text.includes("tiệm cận đứng") || text.includes("tiệm cận ngang") || text.includes("tiệm cận")) return "QUANT_FUNC_ASYMPTOTE";
  if (text.includes("đồng biến") || text.includes("nghịch biến") || text.includes("đơn điệu")) return "QUANT_FUNC_MONOTONICITY";

  return undefined;
}
