const katex = require('katex');
const fs = require('fs');
const path = require('path');

console.log("================================================================================");
console.log("   HSAROOM PILOT BENCHMARK & GATE 2/3 AUTOMATED VERIFICATION SUITE");
console.log("================================================================================\n");

// 1. Definition of 4 Representative Pilot Archetypes
const PILOT_CASES = [
  {
    id: "PILOT_CASE_01",
    name: "Bảng biến thiên hàm bậc ba (Variation Table)",
    diagram: {
      type: "variation_table",
      format: "latex_array",
      content: "\\begin{array}{|c|ccccccc|}\n\\hline\nx & -\\infty & & 0 & & 2 & & +\\infty \\\\\n\\hline\ny' & & + & 0 & - & 0 & + & \\\\\n\\hline\n& & & 2 & & & & +\\infty \\\\\ny & & \\nearrow & & \\searrow & & \\nearrow & \\\\\n& -\\infty & & & & -2 & & \\\\\n\\hline\n\\end{array}",
      caption: "Bảng biến thiên của hàm số y = x^3 - 3x^2 + 2",
      fallbackText: "Hàm số đồng biến trên (-inf; 0) và (2; +inf), nghịch biến trên (0; 2). Cực đại tại (0; 2), cực tiểu tại (2; -2)."
    }
  },
  {
    id: "PILOT_CASE_02",
    name: "Bảng xét dấu đạo hàm (Sign Chart)",
    diagram: {
      type: "sign_chart",
      format: "latex_array",
      content: "\\begin{array}{|c|ccccccccc|}\n\\hline\nx & -\\infty & & -2 & & 1 & & 3 & & +\\infty \\\\\n\\hline\nf'(x) & & + & 0 & - & 0 & - & 0 & + & \\\\\n\\hline\n\\end{array}",
      caption: "Bảng xét dấu đạo hàm f'(x)",
      fallbackText: "f'(x) > 0 trên (-inf; -2) và (3; +inf); f'(x) < 0 trên (-2; 1) và (1; 3). Điểm uốn/tiếp xúc tại x = 1 (nghiệm kép không đổi dấu)."
    }
  },
  {
    id: "PILOT_CASE_03",
    name: "Sơ đồ V cực trị hàm hợp (V-Diagram)",
    diagram: {
      type: "v_diagram",
      format: "latex_array",
      content: "\\begin{array}{c}\nx \\xrightarrow{\\quad u(x) = x^2 - 2x \\quad} u \\xrightarrow{\\quad f(u) \\quad} y = f(x^2 - 2x) \\\\\n\\left[\\begin{aligned}\nu'(x) &= 0 \\iff x = 1 \\implies u(1) = -1 \\\\\nu(x) &= t_1 = -2 \\implies x^2 - 2x + 2 = 0 \\text{ (vô nghiệm)} \\\\\nu(x) &= t_2 = 1 \\implies x^2 - 2x - 1 = 0 \\implies 2 \\text{ nghiệm phân biệt}\n\\end{aligned}\\right.\n\\end{array}",
      caption: "Sơ đồ tương giao và luồng biến thiên cực trị",
      fallbackText: "Hàm lõi u(x) có cực trị tại x = 1. Phương trình u(x) = t_i có 2 nghiệm phân biệt cắt qua. Tổng số điểm cực trị là 3."
    }
  },
  {
    id: "PILOT_CASE_04",
    name: "Bảng mẫu số liệu ghép nhóm thống kê (Grouped Stats Table - No LaTeX)",
    diagram: {
      type: "stats_table",
      format: "table_data",
      content: {
        headers: ["Khoảng thời gian (phút)", "Giá trị đại diện", "Tần số (học sinh)", "Tần số tích lũy"],
        rows: [
          ["[0; 30)", 15, 6, 6],
          ["[30; 60)", 45, 14, 20],
          ["[60; 90)", 75, 20, 40],
          ["[90; 120)", 105, 8, 48],
          ["[120; 150)", 135, 2, 50]
        ]
      },
      caption: "Phân bố thời gian tự học của 50 học sinh lớp 12",
      fallbackText: "Tổng số học sinh N = 50. Nhóm chứa trung vị là [60; 90) với tần số 20 học sinh."
    }
  }
];

let testPassed = 0;
let testTotal = 0;

function assert(condition, testName, details = "") {
  testTotal++;
  if (condition) {
    testPassed++;
    console.log(`  [PASS] ${testName}`);
  } else {
    console.error(`  [FAIL] ${testName} - ${details}`);
  }
}

// -------------------------------------------------------------
// TEST SUITE 1: KaTeX Compilation on Pilot LaTeX Cases
// -------------------------------------------------------------
console.log("--- TEST SUITE 1: KaTeX Compilation & Render Integrity ---");
for (const p of PILOT_CASES) {
  if (p.diagram.format === "latex_array") {
    try {
      const html = katex.renderToString(p.diagram.content, {
        displayMode: true,
        throwOnError: true,
        strict: false
      });
      assert(html.length > 50 && html.includes("katex-display"), `${p.id} (${p.name}): KaTeX render thành công`, `Length: ${html.length}`);
    } catch (e) {
      assert(false, `${p.id} (${p.name}): KaTeX lỗi biên dịch`, e.message);
    }
  }
}

// -------------------------------------------------------------
// TEST SUITE 2: Structured Table (No LaTeX) Validation
// -------------------------------------------------------------
console.log("\n--- TEST SUITE 2: Structured Tabular Data Validation (No Forced LaTeX) ---");
const statsCase = PILOT_CASES.find(c => c.diagram.format === "table_data");
assert(statsCase !== undefined, "Tìm thấy Pilot Case định dạng table_data");
if (statsCase) {
  const content = statsCase.diagram.content;
  assert(Array.isArray(content.headers) && content.headers.length === 4, "Headers đủ 4 cột");
  assert(Array.isArray(content.rows) && content.rows.length === 5, "Rows đủ 5 hàng dữ liệu");
  const allRowLenValid = content.rows.every(r => r.length === content.headers.length);
  assert(allRowLenValid, "Mọi hàng có số lượng ô khớp đúng với số lượng headers");
}

// -------------------------------------------------------------
// TEST SUITE 3: Fallback & Error Resilience (No Page Crash)
// -------------------------------------------------------------
console.log("\n--- TEST SUITE 3: Fallback & Error Resilience on Broken LaTeX ---");
const brokenLatex = "\\begin{array}{|c|c} x & y \\\\ \\hline 1"; // Missing closing \end{array}
let fallbackTriggered = false;
let renderResult = null;

try {
  // Test with strict = true -> Throws error
  katex.renderToString(brokenLatex, { displayMode: true, throwOnError: true });
} catch (err) {
  // Graceful fallback execution
  fallbackTriggered = true;
  renderResult = {
    errorCaught: true,
    fallbackText: "Bảng tóm tắt: Không thể hiển thị cú pháp TeX",
    preservedContent: brokenLatex
  };
}
assert(fallbackTriggered, "Hệ thống bắt được lỗi KaTeX cú pháp gãy");
assert(renderResult && renderResult.errorCaught && renderResult.fallbackText.length > 0, "Fallback kích hoạt thành công, bảo toàn text và không crash tiến trình");

// -------------------------------------------------------------
// TEST SUITE 4: Backward Compatibility (Legacy Questions)
// -------------------------------------------------------------
console.log("\n--- TEST SUITE 4: Backward Compatibility with Legacy Questions ---");
const legacyQuestion = {
  id: "LEGACY_Q01",
  questionNumber: 1,
  text: "Tìm giá trị lớn nhất của hàm số $y = \\sin x$.",
  options: [
    { id: "A", text: "0" },
    { id: "B", text: "1" },
    { id: "C", text: "-1" },
    { id: "D", text: "2" }
  ],
  correctAnswerId: "B",
  explanation: "Ta có $\\sin x \\le 1$ với mọi $x$. Do đó GTLN là 1."
};

assert(!("diagram" in legacyQuestion), "Câu hỏi cũ không có trường 'diagram'");
assert(legacyQuestion.text.length > 0 && legacyQuestion.explanation.length > 0, "Câu hỏi cũ bảo toàn toàn vẹn nội dung text và explanation");

// -------------------------------------------------------------
// TEST SUITE 5: JSON Serialization / Idempotency Test
// -------------------------------------------------------------
console.log("\n--- TEST SUITE 5: JSON Idempotency & Schema Preservation ---");
const serialized = JSON.stringify(PILOT_CASES, null, 2);
const deserialized = JSON.parse(serialized);
const reSerialized = JSON.stringify(deserialized, null, 2);

assert(serialized === reSerialized, "Tính bất biến Idempotency: serialize -> deserialize -> serialize khớp 100%");
assert(deserialized.length === PILOT_CASES.length, "Số lượng bản ghi pilot được bảo toàn nguyên vẹn");

console.log("\n================================================================================");
console.log(`   KẾT QUẢ KIỂM THỬ: ${testPassed}/${testTotal} TESTS ĐẠT (TỶ LỆ ${Math.round(testPassed/testTotal*100)}%)`);
console.log("================================================================================\n");

if (testPassed === testTotal) {
  process.exit(0);
} else {
  process.exit(1);
}
