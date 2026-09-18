/**
 * Test Suite: HSA Quantitative Skill System (Phase 3)
 */
const assert = require("assert");

const HSA_QUANT_SKILLS = [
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
      "Quên xét điều kiện xác định của hàm phân thức",
    ],
    solvingStrategy: "Tìm TXĐ, tính y', giải nghiệm y'=0, lập bảng xét dấu đạo hàm.",
    estimatedTimeSec: 60,
  },
  {
    id: "QUANT_FUNC_EXTREMA",
    code: "HSA_MATH_02",
    domain: "quantitative",
    topic: "Hàm số & Đồ thị",
    subtopic: "Cực trị",
    name: "Tìm cực trị của hàm số và điểm cực trị của đồ thị",
    description: "Nhận biết và tính toán cực đại, cực tiểu.",
    level: 2,
    prerequisites: ["QUANT_FUNC_MONOTONICITY"],
    commonTraps: [
      "Nhầm giữa 'giá trị cực trị' (y) và 'điểm cực trị của hàm số' (x)",
      "Đồ thị hàm số y=f'(x) nhưng lại nhìn nhầm thành đồ thị y=f(x)",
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
    description: "Xác định GTLN, GTNN của hàm đa thức, lượng giác, phân thức trên miền đóng.",
    level: 2,
    prerequisites: ["QUANT_FUNC_EXTREMA"],
    commonTraps: [
      "Quên so sánh giá trị tại hai đầu mút đoạn [a; b]",
      "Sử dụng Casio Table bước nhảy (Step) quá lớn làm sót điểm cực trị thực sự",
    ],
    solvingStrategy: "Tính đạo hàm, lấy các nghiệm thuộc [a; b], tính giá trị tại các nghiệm và hai đầu mút rồi so sánh.",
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
      "Nhầm điểm giao với trục hoành của f'(x) thành cực trị của f'(x)",
      "Quên nhân thêm hệ số u'(x) khi tính đạo hàm của hàm hợp",
    ],
    solvingStrategy: "Viết biểu thức đạo hàm g'(x), xét dấu từng thừa số hoặc vẽ trục xét dấu bội chẵn/bội lẻ.",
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
      "Nghiệm của mẫu số làm triệt tiêu với tử số không còn là tiệm cận đứng",
      "Quên tính giới hạn khi x -> -inf với hàm chứa dấu căn bậc hai",
    ],
    solvingStrategy: "Bấm máy tính lim với x = +-10^10 (ngang) và x = x0 +- 10^-6 (đứng).",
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
      "Quên đặt điều kiện biểu thức dưới dấu logarit phải dương",
      "Bất phương trình có cơ số 0 < a < 1 nhưng quên đảo chiều bất đẳng thức",
    ],
    solvingStrategy: "Đặt điều kiện xác định trước tiên! Quy về cùng cơ số hoặc đặt ẩn phụ.",
    estimatedTimeSec: 80,
  },
  {
    id: "QUANT_INTEGRAL_BASIC",
    code: "HSA_MATH_07",
    domain: "quantitative",
    topic: "Tích phân & Ứng dụng",
    subtopic: "Nguyên hàm - Tích phân cơ bản",
    name: "Tính nguyên hàm và tích phân bằng định nghĩa, đổi biến và từng phần",
    description: "Áp dụng bảng nguyên hàm cơ bản, phương pháp đổi biến số u(x) và tích phân từng phần.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Quên đổi cận khi dùng phương pháp đổi biến số trong tích phân",
      "Sai dấu trong công thức tích phân từng phần",
    ],
    solvingStrategy: "Nhất lô, nhì đa, tam lượng, tứ mũ.",
    estimatedTimeSec: 90,
  },
  {
    id: "QUANT_INTEGRAL_AREA_VOLUME",
    code: "HSA_MATH_08",
    domain: "quantitative",
    topic: "Tích phân & Ứng dụng",
    subtopic: "Ứng dụng hình học",
    name: "Tính diện tích hình phẳng và thể tích khối tròn xoay",
    description: "Xác định công thức diện tích S = int |f(x) - g(x)| dx và thể tích V = pi int f^2(x) dx.",
    level: 3,
    prerequisites: ["QUANT_INTEGRAL_BASIC"],
    commonTraps: [
      "Quên nhân pi trong công thức thể tích tròn xoay",
      "Quên lấy dấu trị tuyệt đối khi hai đồ thị cắt nhau tại nhiều điểm",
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
    ],
    solvingStrategy: "Xác định rõ điểm đi qua và vectơ định hướng.",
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
      "Góc giữa đường và mặt dùng hàm sin, góc giữa 2 mặt phẳng dùng hàm cos",
    ],
    solvingStrategy: "Áp dụng chính xác công thức tọa độ. Casio Vector mode tính tích có hướng.",
    estimatedTimeSec: 110,
  },
  {
    id: "QUANT_OXYZ_SPHERE",
    code: "HSA_MATH_11",
    domain: "quantitative",
    topic: "Hình học Oxyz",
    subtopic: "Mặt cầu",
    name: "Phương trình mặt cầu và bài toán tương giao với mặt phẳng, đường thẳng",
    description: "Tìm tâm, bán kính mặt cầu (S), lập phương trình mặt cầu tiếp xúc mặt phẳng.",
    level: 3,
    prerequisites: ["QUANT_OXYZ_BASIC", "QUANT_OXYZ_DISTANCE_ANGLE"],
    commonTraps: [
      "Quên dấu trừ trước d trong R = sqrt(a^2+b^2+c^2 - d)",
    ],
    solvingStrategy: "R^2 = d^2 + r^2",
    estimatedTimeSec: 100,
  },
  {
    id: "QUANT_COMBINATORICS",
    code: "HSA_MATH_12",
    domain: "quantitative",
    topic: "Xác suất & Tổ hợp",
    subtopic: "Tổ hợp - Chỉnh hợp",
    name: "Quy tắc đếm, hoán vị, chỉnh hợp, tổ hợp và nhị thức Newton",
    description: "Phân biệt A_n^k và C_n^k.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Dùng nhầm tổ hợp thay vì chỉnh hợp",
      "Đếm trùng lặp",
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
    description: "P(A) = 1 - P(A_bar).",
    level: 3,
    prerequisites: ["QUANT_COMBINATORICS"],
    commonTraps: [
      "Quên dùng biến cố đối khi gặp 'có ít nhất một'",
    ],
    solvingStrategy: "Biến cố đối khi có 'ít nhất 1'.",
    estimatedTimeSec: 90,
  },
  {
    id: "QUANT_PROGRESSIONS",
    code: "HSA_MATH_14",
    domain: "quantitative",
    topic: "Dãy số & Cấp số",
    subtopic: "Cấp số cộng & Cấp số nhân",
    name: "Số hạng tổng quát và tổng n số hạng của CSC, CSN",
    description: "Công thức CSC, CSN, bài toán tài chính.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Nhầm số số hạng là n-1 thay vì n",
    ],
    solvingStrategy: "Xác định u1 và công sai d hoặc công bội q.",
    estimatedTimeSec: 75,
  },
  {
    id: "QUANT_CASIO_SPEED",
    code: "HSA_MATH_15",
    domain: "quantitative",
    topic: "Kỹ năng Casio & Tối ưu thời gian",
    subtopic: "Bấm máy & Loại trừ",
    name: "Kỹ năng Casio tốc độ cao và ước lượng loại trừ nghiệm vô lý",
    description: "Table, Solve, tích phân số, giải hệ nhanh.",
    level: 2,
    prerequisites: [],
    commonTraps: [
      "Máy đang ở chế độ Deg thay vì Rad",
    ],
    solvingStrategy: "Kiểm tra góc Radian. Thử giá trị đặc biệt.",
    estimatedTimeSec: 45,
  },
];

const skillMap = new Map(HSA_QUANT_SKILLS.map((s) => [s.id, s]));

function getSkillById(id) {
  return skillMap.get(id);
}

function getPrerequisiteTree(skillId) {
  const result = [];
  const visited = new Set();

  function traverse(id) {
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

function inferSkillForQuestion(q) {
  const text = (q.text || "").toLowerCase();

  if (text.includes("oxzy") || text.includes("oxyz") || text.includes("mặt cầu") || text.includes("mặt phẳng") || text.includes("vectơ") || text.includes("tọa độ")) {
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

console.log("Running Phase 3 HSA Skill Taxonomy Test Suite...\n");

// Test 1: Registry Integrity - All skills have valid properties
assert(HSA_QUANT_SKILLS.length >= 10, `Expected at least 10 skills, got ${HSA_QUANT_SKILLS.length}`);
for (const skill of HSA_QUANT_SKILLS) {
  assert(skill.id, "Skill must have id");
  assert(skill.name, `Skill ${skill.id} must have name`);
  assert(skill.level >= 1 && skill.level <= 5, `Skill ${skill.id} level must be 1-5`);
  assert(Array.isArray(skill.commonTraps) && skill.commonTraps.length > 0, `Skill ${skill.id} must have traps`);
  assert(skill.solvingStrategy, `Skill ${skill.id} must have solvingStrategy`);
}
console.log(`✓ Test 1 Passed: ${HSA_QUANT_SKILLS.length} skills verified with complete competency metadata`);

// Test 2: DAG Check - Prerequisite tree has NO circular dependencies
for (const skill of HSA_QUANT_SKILLS) {
  for (const preId of skill.prerequisites) {
    assert(skillMap.has(preId), `Prerequisite ${preId} of ${skill.id} must exist in registry`);
  }
}

function checkCycles(skillId, visited = new Set(), recStack = new Set()) {
  visited.add(skillId);
  recStack.add(skillId);

  const skill = skillMap.get(skillId);
  if (skill) {
    for (const preId of skill.prerequisites) {
      if (!visited.has(preId)) {
        if (checkCycles(preId, visited, recStack)) return true;
      } else if (recStack.has(preId)) {
        return true;
      }
    }
  }

  recStack.delete(skillId);
  return false;
}

for (const skill of HSA_QUANT_SKILLS) {
  assert(!checkCycles(skill.id), `Circular dependency detected starting from ${skill.id}`);
}
console.log("✓ Test 2 Passed: Prerequisites graph is a strictly valid Directed Acyclic Graph (0 cycles)");

// Test 3: Prerequisite Tree Resolution
const prereqs = getPrerequisiteTree("QUANT_OXYZ_SPHERE");
assert(prereqs.some((p) => p.id === "QUANT_OXYZ_BASIC"), "QUANT_OXYZ_SPHERE should require QUANT_OXYZ_BASIC");
console.log(`✓ Test 3 Passed: Prerequisite resolution works (${prereqs.map((p) => p.id).join(" -> ")})`);

// Test 4: Heuristic Auto-Tagging
const testQuestions = [
  { text: "Tìm điểm cực tiểu của hàm số $y = x^3 - 3x + 2$.", expected: "QUANT_FUNC_EXTREMA" },
  { text: "Trong không gian Oxyz, cho mặt cầu (S): $(x-1)^2 + (y+2)^2 + z^2 = 9$.", expected: "QUANT_OXYZ_SPHERE" },
  { text: "Tính diện tích hình phẳng giới hạn bởi đồ thị $y = x^2$ và $y = 2x$.", expected: "QUANT_INTEGRAL_AREA_VOLUME" },
  { text: "Một hộp chứa 5 viên bi đỏ và 4 viên bi xanh. Lấy ngẫu nhiên 3 viên bi. Tính xác suất để...", expected: "QUANT_PROBABILITY" },
];

for (const t of testQuestions) {
  const tagged = inferSkillForQuestion(t);
  assert.strictEqual(tagged, t.expected, `Expected ${t.expected} for text "${t.text}", got ${tagged}`);
}
console.log("✓ Test 4 Passed: Heuristic competency tagger accurately identifies HSA math skills");

console.log("\nAll HSA Quantitative Skill System (Phase 3) tests passed successfully!");
